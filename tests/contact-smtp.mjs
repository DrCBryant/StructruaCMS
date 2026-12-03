import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from 'node:tls';

const php = process.env.PHP_EXECUTABLE || 'php';
const phpArgs = JSON.parse(process.env.STRUCTURA_PHP_ARGS || '[]');
const directory = await mkdtemp(join(tmpdir(), 'structura-smtp-'));
try {
  const config = join(directory, 'openssl.cnf');
  const certFile = join(directory, 'certificate.pem');
  const keyFile = join(directory, 'key.pem');
  await writeFile(config, '[req]\ndistinguished_name = dn\n[dn]\n[extensions]\nsubjectAltName = IP:127.0.0.1\nbasicConstraints = critical,CA:TRUE\n');
  execFileSync(php, [...phpArgs, '-r', `
    $options = ['config' => $argv[1], 'private_key_bits' => 2048, 'x509_extensions' => 'extensions'];
    $key = openssl_pkey_new($options);
    $csr = openssl_csr_new(['commonName' => '127.0.0.1'], $key, $options);
    $certificate = openssl_csr_sign($csr, null, $key, 1, $options);
    if (!openssl_x509_export_to_file($certificate, $argv[2]) || !openssl_pkey_export_to_file($key, $argv[3], null, $options)) exit(1);
  `, config, certFile, keyFile]);
  const received = [];
  const relay = createServer({ cert: await readFile(certFile), key: await readFile(keyFile) }, client => {
    client.setEncoding('utf8');
    client.write('220 local.test ESMTP\r\n');
    let pending = '';
    let message = null;
    client.on('data', data => {
      pending += data;
      for (let end; (end = pending.indexOf('\r\n')) !== -1;) {
        const line = pending.slice(0, end);
        pending = pending.slice(end + 2);
        if (message !== null && line === '.') {
          received.push(message.join('\n'));
          message = null;
          client.write('250 Accepted\r\n');
        } else if (message !== null) {
          message.push(line);
        } else if (line.startsWith('EHLO ')) {
          client.write('250 local.test\r\n');
        } else if (line.startsWith('MAIL FROM:') || line.startsWith('RCPT TO:')) {
          client.write('250 OK\r\n');
        } else if (line === 'DATA') {
          message = [];
          client.write('354 Send message\r\n');
        } else if (line === 'QUIT') {
          client.end('221 Goodbye\r\n');
        } else {
          client.write('500 Unexpected command\r\n');
        }
      }
    });
    client.on('error', () => {});
  });
  relay.listen(0, '127.0.0.1');
  await once(relay, 'listening');
  try {
    const child = spawn(php, [...phpArgs, '-d', 'openssl.cafile=' + certFile, '-r', `
      require 'core/ContactDelivery.php';
      if (!ContactDelivery::available()) exit(2);
      ContactDelivery::notify('team@example.test', ['form' => 'Contact', 'name' => 'Local tester',
        'email' => 'visitor@example.test', 'message' => 'Delivered through TLS',
        'answers' => [['label' => 'Topic', 'value' => 'Testing']]]);
    `], {
      env: { ...process.env, STRUCTURA_SMTP_HOST: '127.0.0.1', STRUCTURA_SMTP_PORT: String(relay.address().port),
        STRUCTURA_SMTP_TLS: 'smtps', STRUCTURA_SMTP_FROM: 'website@example.test', STRUCTURA_SMTP_USERNAME: '', STRUCTURA_SMTP_PASSWORD: '' },
      stdio: ['ignore', 'ignore', 'pipe'],
    });
    let stderr = '';
    child.stderr.on('data', data => { stderr += data; });
    const [code] = await once(child, 'close');
    assert.equal(code, 0, stderr);
    assert.equal(received.length, 1, stderr);
    assert.match(received[0], /To: team@example\.test/);
    assert.match(received[0], /Reply-To: visitor@example\.test/);
    assert.match(received[0], /Delivered through TLS/);
    assert.match(received[0], /Topic: Testing/);
    console.log('Contact SMTP delivery passed with a verified local TLS certificate.');
  } finally {
    relay.close();
  }
} finally {
  await rm(directory, { recursive: true, force: true });
}
