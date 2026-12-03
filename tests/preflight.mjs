import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const php = process.env.PHP_EXECUTABLE || 'php';
const privateStorage = await mkdtemp(join(tmpdir(), 'structura-preflight-'));
const publicRoot = resolve('public');

async function expectPreflightError(phpArgs, storage, message) {
  const listener = createServer().listen(0, '127.0.0.1');
  await once(listener, 'listening');
  const { port } = listener.address();
  await new Promise((done, reject) => listener.close(error => error ? reject(error) : done()));
  const processHandle = spawn(php, [...phpArgs, '-S', '127.0.0.1:' + port, '-t', publicRoot], {
    env: { ...process.env, STRUCTURA_STORAGE: storage },
    stdio: 'ignore',
  });
  const closed = once(processHandle, 'close');
  try {
    let response;
    for (let attempt = 0; attempt < 40; attempt++) {
      try {
        response = await fetch('http://127.0.0.1:' + port + '/index.php');
        break;
      } catch {
        if (processHandle.exitCode !== null) break;
        await delay(50);
      }
    }
    assert.equal(response?.status, 503);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    const html = await response.text();
    assert.match(html, message);
    assert.doesNotMatch(html, /name="password"/);
    assert.ok(!html.includes(storage));
  } finally {
    processHandle.kill();
    await closed;
  }
}

try {
  await expectPreflightError(['-d', 'disable_functions=session_start'], privateStorage, /Enable PHP sessions/);
  await expectPreflightError([], join(publicRoot, 'unsafe-test-storage'), /Storage must be outside the document root/);
  console.log('Installer preflight rejection checks passed.');
} finally {
  await rm(privateStorage, { recursive: true, force: true });
}
