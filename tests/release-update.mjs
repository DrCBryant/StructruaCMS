import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { generateKeyPairSync, sign } from 'node:crypto';
import { once } from 'node:events';
import { cp, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const php = process.env.PHP_EXECUTABLE || 'php';
const phpArgs = JSON.parse(process.env.STRUCTURA_PHP_ARGS || '[]');
const archive = resolve(process.argv[2] || 'dist/structura-cms-0.1.0-beta.5.zip');
const temporary = await mkdtemp(join(tmpdir(), 'structura-update-'));
let server;
let closed;
try {
  const app = join(temporary, 'public_html');
  await mkdir(app);
  for (const directory of ['public', 'core', 'blocks', 'themes', 'plugins']) {
    await cp(resolve(directory), join(app, directory), { recursive: true });
  }
  const themeFolder = join(app, 'themes', 'local-paper');
  await cp(join(app, 'themes', 'paper'), themeFolder, { recursive: true });
  await writeFile(join(themeFolder, 'theme.json'), JSON.stringify({
    id: 'local-paper', name: 'Local Paper', version: '1.0.0', minStructura: '0.1.0-beta.4', maxStructura: '0.1.0',
  }));
  const pluginFolder = join(app, 'plugins', 'local-notice');
  await mkdir(pluginFolder);
  const notice = await readFile(join(app, 'plugins', 'notice', 'plugin.php'), 'utf8');
  await writeFile(join(pluginFolder, 'plugin.php'), notice.replace('notice/notice', 'local-notice/notice'));
  await writeFile(join(pluginFolder, 'plugin.json'), JSON.stringify({
    id: 'local-notice', name: 'Local Notice', version: '1.0.0', minPhp: '8.2.0', maxStructura: '0.1.0-beta.4',
  }));
  const installedVersion = join(app, 'VERSION');
  await writeFile(installedVersion, '0.1.0-beta.4\n');
  const { publicKey, privateKey } = generateKeyPairSync('ed25519');
  const rawPublicKey = Buffer.from(publicKey.export({ format: 'jwk' }).x, 'base64url');
  const seed = Buffer.from(privateKey.export({ format: 'jwk' }).d, 'base64url');
  const signingKey = join(temporary, 'release.key');
  await writeFile(signingKey, Buffer.concat([seed, rawPublicKey]).toString('base64'), { mode: 0o600 });
  const manifest = execFileSync(php, [...phpArgs, 'scripts/sign-release.php', archive, signingKey], { encoding: 'utf8' });
  const payload = JSON.parse(Buffer.from(JSON.parse(manifest).payload, 'base64').toString());
  const packageBytes = await readFile(archive);

  const reservation = createServer().listen(0, '127.0.0.1');
  await once(reservation, 'listening');
  const { port } = reservation.address();
  await new Promise((done, reject) => reservation.close(error => error ? reject(error) : done()));
  server = spawn(php, [...phpArgs, '-S', '127.0.0.1:' + port, '-t', join(app, 'public')], {
    env: { ...process.env, STRUCTURA_STORAGE: join(temporary, 'storage'),
      STRUCTURA_RELEASE_PUBLIC_KEY: rawPublicKey.toString('base64') },
    stdio: 'ignore',
  });
  closed = once(server, 'close');
  const base = 'http://127.0.0.1:' + port + '/index.php';
  const backup = '?route=backups';
  const admin = '?route=admin';
  const password = 'release-verifier-test-password';
  let cookie = '';
  let csrf = '';
  async function request(path, fields) {
    const body = fields instanceof FormData ? fields : fields && new URLSearchParams({ csrf, ...fields });
    const response = await fetch(base + path, {
      method: fields ? 'POST' : 'GET', headers: cookie ? { cookie } : {}, redirect: 'manual', body,
    });
    cookie = response.headers.get('set-cookie')?.split(';')[0] ?? cookie;
    if (response.headers.get('content-type') === 'application/gzip') {
      return { status: response.status, headers: response.headers, bytes: Buffer.from(await response.arrayBuffer()) };
    }
    const text = await response.text();
    csrf = text.match(/name="csrf" value="([^"]+)"/)?.[1] ?? csrf;
    return { status: response.status, headers: response.headers, text };
  }
  for (let attempt = 0; attempt < 50; attempt++) {
    try { await request(''); break; } catch { await delay(100); }
  }
  assert.equal((await request('', { title: 'Update verifier test', password })).status, 303);
  assert.doesNotMatch((await request(backup)).text, /Verify update/);
  await request(admin);
  assert.equal((await request(admin, { action: 'login', username: 'admin', password })).status, 303);
  assert.match((await request(backup)).text, /name="releaseManifest"/);
  const users = '?route=users';
  const userVersion = (await request(users)).text.match(/name="version" value="(\d+)"/)?.[1];
  assert.ok(userVersion);
  assert.equal((await request(users, { action: 'create', version: userVersion, username: 'operator',
    role: 'administrator', password })).status, 303);
  const ownerSession = { cookie, csrf };
  cookie = '';
  csrf = '';
  await request(admin);
  assert.equal((await request(admin, { action: 'login', username: 'operator', password })).status, 303);
  await request(admin);
  assert.equal((await request(backup, { action: 'verify-update' })).status, 403);
  assert.equal((await request(backup, { action: 'pre-update-backup' })).status, 403);
  ({ cookie, csrf } = ownerSession);
  assert.equal((await request('?route=themes', { action: 'activate', current: 'default', theme: 'local-paper' })).status, 303);
  const plugins = '?route=plugins';
  assert.equal((await request(plugins, { action: 'activate', plugin: 'notice', version: '0' })).status, 303);
  assert.equal((await request(plugins, { action: 'activate', plugin: 'local-notice', version: '1' })).status, 303);
  const sitePath = join(temporary, 'storage', 'site.json');
  const siteBefore = await readFile(sitePath);

  const verify = (manifestText, bytes = packageBytes, token = csrf, action = 'verify-update') => {
    const form = new FormData();
    form.set('action', action);
    form.set('csrf', token);
    form.set('releaseZip', new Blob([bytes]), 'release.zip');
    form.set('releaseManifest', new Blob([manifestText]), 'release.json');
    return request(backup, form);
  };
  function signed(changes, key = privateKey) {
    const bytes = Buffer.from(JSON.stringify({ ...payload, ...changes }));
    return JSON.stringify({ payload: bytes.toString('base64'), signature: sign(null, bytes, key).toString('base64') });
  }
  assert.equal((await verify(manifest, packageBytes, 'invalid')).status, 403);
  assert.equal((await verify('{}')).status, 422);
  assert.match((await verify(signed({}, generateKeyPairSync('ed25519').privateKey))).text, /signature could not be verified/);
  const changedZip = Buffer.from(packageBytes);
  changedZip[0] ^= 1;
  for (const [candidate, bytes, message] of [
    [manifest, changedZip, /ZIP does not match/],
    [signed({ version: '0.1.0-beta.3' }), packageBytes, /Choose a newer release/],
    [signed({ version: '0.1.0-beta.6' }), packageBytes, /ZIP version does not match/],
    [signed({ minimumPhp: '999.0.0' }), packageBytes, /newer PHP version/],
    [signed({ storageSchema: 2 }), packageBytes, /different storage schema/],
  ]) {
    const response = await verify(candidate, bytes);
    assert.equal(response.status, 422);
    assert.match(response.text, message);
  }
  const result = await verify(manifest);
  assert.equal(result.status, 200);
  assert.match(result.text, /Verified release 0\.1\.0-beta\.5 for manual installation/);
  assert.ok(result.text.includes(payload.sha256));
  assert.match(result.text, /Theme local-paper<\/th><td>Installed<\/td><td>Within the declared version range/);
  assert.match(result.text, /Plugin local-notice<\/th><td>Installed<\/td><td>Declares support through Structura 0\.1\.0-beta\.4/);
  assert.match(result.text, /Plugin notice<\/th><td>Release ZIP<\/td><td>No Structura version range declared/);
  assert.equal(await readFile(installedVersion, 'utf8'), '0.1.0-beta.4\n');
  assert.deepEqual(await readFile(sitePath), siteBefore);
  assert.match((await request('')).text, /Update verifier test/);

  const page = { title: 'Update checkpoint', slug: 'update-checkpoint', body: 'Content before update' };
  const published = await request(admin, { ...page, version: '0', action: 'publish' });
  assert.equal(published.status, 303);
  const edit = new URL(published.headers.get('location'), base).search;
  assert.match(result.text, /Verify and download pre-update backup/);
  assert.equal((await verify(manifest, packageBytes, 'invalid', 'pre-update-backup')).status, 403);
  const rejected = await verify(manifest, changedZip, csrf, 'pre-update-backup');
  assert.equal(rejected.status, 422);
  assert.match(rejected.text, /ZIP does not match/);
  const checkpoint = await verify(manifest, packageBytes, csrf, 'pre-update-backup');
  assert.equal(checkpoint.status, 200);
  assert.match(checkpoint.headers.get('content-disposition'), /attachment; filename="structura-pre-update-0\.1\.0-beta\.4-/);
  assert.equal(checkpoint.headers.get('cache-control'), 'no-store');
  assert.equal(Number(checkpoint.headers.get('content-length')), checkpoint.bytes.length);
  assert.deepEqual(await readFile(sitePath), siteBefore);
  assert.equal(await readFile(installedVersion, 'utf8'), '0.1.0-beta.4\n');
  assert.ok(!(await readdir(join(temporary, 'storage'))).some(name => name.startsWith('.backup-')));

  const checkpointFile = join(temporary, 'checkpoint.tar.gz');
  await writeFile(checkpointFile, checkpoint.bytes);
  const metadata = JSON.parse(execFileSync(php, [...phpArgs, '-r',
    '$archive = new PharData($argv[1]); echo $archive["manifest.json"]->getContent();', checkpointFile], { encoding: 'utf8' }));
  assert.deepEqual(metadata.preUpdate, {
    installedVersion: '0.1.0-beta.4', targetVersion: payload.version, releaseSha256: payload.sha256,
  });
  assert.equal((await request(edit, { ...page, body: 'Content after update', version: '1', action: 'publish' })).status, 303);
  assert.match((await request('?page=update-checkpoint')).text, /Content after update/);
  const restore = new FormData();
  restore.set('action', 'restore');
  restore.set('confirm', 'yes');
  restore.set('csrf', csrf);
  restore.set('backup', new Blob([checkpoint.bytes]), 'checkpoint.tar.gz');
  assert.equal((await request(backup, restore)).status, 303);
  assert.match((await request('?page=update-checkpoint')).text, /Content before update/);
  console.log('Signed release verification, compatible snapshot, and pre-update backup recovery passed.');
} finally {
  if (server) {
    server.kill();
    await closed;
  }
  await rm(temporary, { recursive: true, force: true });
}
