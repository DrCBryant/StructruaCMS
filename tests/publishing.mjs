import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, mkdtemp, readFile, readdir, rename, rm, rmdir, writeFile } from 'node:fs/promises';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { gzipSync, gunzipSync } from 'node:zlib';
import { createHash, randomUUID } from 'node:crypto';

const reservation = createServer().listen(0, '127.0.0.1');
await once(reservation, 'listening');
const { port } = reservation.address();
await new Promise((resolve, reject) => reservation.close(error => error ? reject(error) : resolve()));
const storage = await mkdtemp(join(tmpdir(), 'structura-http-'));
const php = process.env.PHP_EXECUTABLE || 'php';
const phpArgs = JSON.parse(process.env.STRUCTURA_PHP_ARGS || '[]');
const hasFileinfo = execFileSync(php, [...phpArgs, '-r', 'echo (int) extension_loaded("fileinfo");']).toString() === '1';
const hasGd = execFileSync(php, [...phpArgs, '-r', 'echo (int) extension_loaded("gd");']).toString() === '1';
const server = spawn(php, [...phpArgs, '-S', '127.0.0.1:' + port, '-t', 'public'], {
  env: { ...process.env, STRUCTURA_STORAGE: storage, STRUCTURA_SMTP_HOST: '' },
  stdio: ['ignore', 'ignore', 'pipe'],
});
let log = '';
server.stderr.setEncoding('utf8').on('data', chunk => { log += chunk; });
const closed = new Promise(resolve => server.once('close', resolve));
server.on('error', error => { log += String(error); });

const base = 'http://127.0.0.1:' + port + '/';
let cookie = '';
let csrf = '';
const futurePublication = new Date(Date.now() + 86_400_000).toISOString().slice(0, 16);
const publishingJob = () => execFileSync(php, [...phpArgs, 'core/maintenance.php', 'publish-due'], {
  env: { ...process.env, STRUCTURA_STORAGE: storage }, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
});

async function makeScheduleDue(location) {
  const id = new URL(location, base).searchParams.get('id');
  const file = join(storage, 'pages', id + '.json');
  const page = JSON.parse(await readFile(file, 'utf8'));
  assert.ok(page.publishAt > Date.now() / 1000);
  // Advance the persisted fixture past its deadline without delaying the integration suite.
  page.publishAt = Math.floor(Date.now() / 1000) - 60;
  await writeFile(file, JSON.stringify(page));
}

async function request(path = 'index.php', form, anonymous = false) {
  const response = await fetch(new URL(path, base), {
    redirect: 'manual',
    headers: !anonymous && cookie ? { cookie } : {},
    method: form ? 'POST' : 'GET',
    body: form ? new URLSearchParams({ csrf, ...form }) : undefined,
  });
  const body = await response.text();
  if (!anonymous) {
    cookie = response.headers.get('set-cookie')?.split(';')[0] ?? cookie;
    csrf = body.match(/name="csrf" value="([^"]+)"/)?.[1] ?? csrf;
  }
  return { status: response.status, location: response.headers.get('location'), robots: response.headers.get('x-robots-tag'), body };
}
async function importLibraryFile(path, bytes, fields) {
  const form = new FormData();
  for (const [key, value] of Object.entries({ csrf, ...fields })) form.set(key, value);
  form.set('libraryFile', new Blob([bytes], { type: 'application/json' }), 'library.json');
  return fetch(new URL(path, base), { method: 'POST', body: form, headers: { cookie }, redirect: 'manual' });
}

async function restoreUpload(path, bytes, fields = {}) {
  const form = new FormData();
  form.set('csrf', csrf);
  for (const [key, value] of Object.entries(fields)) form.set(key, value);
  form.set('backup', new Blob([bytes], { type: 'application/gzip' }), 'site.tar.gz');
  const response = await fetch(new URL(path, base), { method: 'POST', body: form, headers: { cookie }, redirect: 'manual' });
  const body = await response.text();
  cookie = response.headers.get('set-cookie')?.split(';')[0] ?? cookie;
  csrf = body.match(/name="csrf" value="([^"]+)"/)?.[1] ?? csrf;
  return { status: response.status, location: response.headers.get('location'), body };
}

try {
  let response;
  for (let attempt = 0; attempt < 40; attempt++) {
    try { response = await request(); break; } catch { await delay(50); }
  }
  assert.equal(response?.status, 200);
  assert.match(response.body, /Set up Structura CMS/);
  assert.match(response.body, /PHP requirements and private storage checks passed/);
  assert.match(response.body, /Backup and recovery available/);
  assert.ok(!(await readdir(storage)).some(name => name.startsWith('.setup-check-')));
  const admin = 'index.php?route=admin';
  const password = 'test-password-with-entropy';
  assert.equal((await request('index.php', { title: 'Test Site', password, csrf: 'bad' })).status, 403);
  assert.equal((await request('index.php', { title: 'Test Site', password })).status, 303);
  assert.equal((await request('storage/site.json')).status, 404);
  assert.equal((await request('core/Store.php')).status, 404);
  const home = await request();
  assert.match(home.body, /Welcome to your new site/);
  assert.match(home.body, /search=/);
  const searchHome = await request('index.php?search=Welcome');
  assert.equal(searchHome.status, 200);
  assert.equal(searchHome.robots, 'noindex');
  assert.match(searchHome.body, /Home/);
  assert.equal((await request('index.php?search=' + 'x'.repeat(201))).status, 400);
  assert.equal((await request('index.php?search=Welcome&p=0')).status, 400);
  assert.equal((await request('index.php?search=Welcome&p=2')).status, 404);
  const homeFile = join(storage, 'pages', '00000000000000000000000000000001.json');
  const storedHome = JSON.parse(await readFile(homeFile, 'utf8'));
  storedHome.draft.layout.rows = [{
    id: 'row', columns: [{
      id: 'column', width: 100, blocks: [{
        id: 'heading', type: 'core/heading', version: 1, attributes: { text: 'Layout heading', level: 3 },
      }],
    }],
  }];
  storedHome.published = storedHome.draft;
  await writeFile(homeFile, JSON.stringify(storedHome));
  const withLayout = await fetch(new URL('index.php', base));
  const policy = withLayout.headers.get('content-security-policy');
  const nonce = policy?.match(/'nonce-([^']+)'/)?.[1];
  assert.ok(nonce);
  const layoutMarkup = await withLayout.text();
  assert.ok(layoutMarkup.includes('<style nonce="' + nonce + '">'));
  assert.match(layoutMarkup, /<h3>Layout heading<\/h3>/);
  assert.equal((await request('index.php', { title: 'Second installation', password })).status, 405);
  const login = await request(admin);
  assert.match(login.body, /Sign in/);
  const precedingCookie = cookie;
  assert.equal((await request(admin, { action: 'login', password })).status, 303);
  assert.notEqual(cookie, precedingCookie);
  await request(admin);
  const usersRoute = 'index.php?route=users';
  const accountPassword = 'editor-password-long-enough';
  const viewerPassword = 'viewer-password-long-enough';
  assert.doesNotMatch((await request(usersRoute, undefined, true)).body, /Create account/);
  assert.equal((await request(usersRoute, { action: 'create', version: '0', username: 'editor1', role: 'editor', password: accountPassword, csrf: 'bad' })).status, 403);
  assert.equal((await request(usersRoute, { action: 'create', version: '0', username: 'admin', role: 'editor', password: accountPassword })).status, 422);
  assert.equal((await request(usersRoute, { action: 'create', version: '0', username: 'editor1', role: 'owner', password: accountPassword })).status, 422);
  assert.equal((await request(usersRoute, { action: 'create', version: '0', username: 'editor1', role: 'editor', password: accountPassword })).status, 303);
  assert.equal((await request(usersRoute, { action: 'create', version: '0', username: 'viewer1', role: 'viewer', password: viewerPassword })).status, 422);
  assert.equal((await request(usersRoute, { action: 'create', version: '1', username: 'viewer1', role: 'viewer', password: viewerPassword })).status, 303);
  assert.doesNotMatch((await request(usersRoute)).body, /editor-password-long-enough|viewer-password-long-enough|\$2[aby]\$/);
  function separateClient() {
    let clientCookie = '', clientCsrf = '';
    return async (path, form) => {
      const response = await fetch(new URL(path, base), { redirect: 'manual', headers: clientCookie ? { cookie: clientCookie } : {},
        method: form ? 'POST' : 'GET', body: form ? new URLSearchParams({ csrf: clientCsrf, ...form }) : undefined });
      const body = await response.text();
      clientCookie = response.headers.get('set-cookie')?.split(';')[0] ?? clientCookie;
      clientCsrf = body.match(/name="csrf" value="([^"]+)"/)?.[1] ?? clientCsrf;
      return { status: response.status, body, location: response.headers.get('location') };
    };
  }
  const editorClient = separateClient();
  const viewerClient = separateClient();
  const unknownClient = separateClient();
  await unknownClient(admin);
  assert.equal((await unknownClient(admin, { action: 'login', username: 'nonexistent', password })).status, 200);
  assert.match((await unknownClient(admin)).body, /Sign in/);
  await editorClient(admin);
  assert.equal((await editorClient(admin, { action: 'login', username: 'editor1', password: accountPassword })).status, 303);
  const editorDashboard = await editorClient(admin);
  assert.match(editorDashboard.body, /New page/);
  assert.doesNotMatch(editorDashboard.body, /route=users|route=plugins|route=backups|route=design/);
  for (const route of ['users', 'plugins', 'themes', 'design', 'widgets', 'backups', 'backup-download', 'submissions', 'redirects']) {
    assert.equal((await editorClient('index.php?route=' + route)).status, 403, route);
  }
  assert.equal((await editorClient(admin, { action: 'set-homepage', version: '1' })).status, 403);
  const editorPage = await editorClient(admin, { action: 'publish', version: '0', title: 'Editor page', slug: 'editor-page' });
  assert.equal(editorPage.status, 303);
  assert.match((await request('index.php?page=editor-page')).body, /Editor page/);
  await viewerClient(admin);
  assert.equal((await viewerClient(admin, { action: 'login', username: 'viewer1', password: viewerPassword })).status, 303);
  const viewerDashboard = await viewerClient(admin);
  assert.match(viewerDashboard.body, /Preview Editor page/);
  assert.doesNotMatch(viewerDashboard.body, /New page|Save draft|Publish/);
  assert.equal((await viewerClient('index.php?route=preview&id=00000000000000000000000000000001')).status, 200);
  assert.equal((await viewerClient(admin, { action: 'publish', version: '0', title: 'Forbidden', slug: 'forbidden' })).status, 403);
  assert.equal((await viewerClient('index.php?route=media')).status, 403);
  assert.equal((await viewerClient(usersRoute)).status, 403);
  assert.equal((await viewerClient('index.php?route=backup-download')).status, 403);
  assert.equal((await request(usersRoute, { action: 'update', version: '2', username: 'editor1', role: 'viewer' })).status, 303);
  assert.match((await editorClient(admin)).body, /Sign in/);
  assert.equal((await editorClient(admin, { action: 'login', username: 'editor1', password: accountPassword })).status, 303);
  assert.doesNotMatch((await editorClient(admin)).body, /New page/);
  assert.equal((await request(usersRoute, { action: 'update', version: '3', username: 'editor1', role: 'editor', password: 'replacement-password-long' })).status, 303);
  assert.match((await editorClient(admin)).body, /Sign in/);
  assert.equal((await editorClient(admin, { action: 'login', username: 'editor1', password: accountPassword })).status, 200);
  assert.equal((await editorClient(admin, { action: 'login', username: 'editor1', password: 'replacement-password-long' })).status, 303);
  assert.match((await editorClient(admin)).body, /New page/);
  assert.equal((await request(usersRoute, { action: 'delete', version: '4', username: 'viewer1' })).status, 422);
  assert.equal((await request(usersRoute, { action: 'delete', version: '4', username: 'viewer1', confirm: 'yes' })).status, 303);
  assert.equal((await request(usersRoute, { action: 'create', version: '5', username: 'viewer1', role: 'viewer', password: viewerPassword })).status, 303);
  assert.match((await viewerClient(admin)).body, /Sign in/);
  assert.equal((await viewerClient(admin, { action: 'login', username: 'viewer1', password: viewerPassword })).status, 303);
  assert.equal((await request(editorPage.location, { action: 'delete', version: '1', confirm: 'yes' })).status, 303);
  const authorPassword = 'author-password-long-enough';
  assert.equal((await request(usersRoute, { action: 'create', version: '6', username: 'author1', role: 'author', password: authorPassword })).status, 303);
  assert.equal((await request(usersRoute, { action: 'create', version: '7', username: 'author2', role: 'author', password: authorPassword })).status, 303);
  const authorSite = JSON.parse(await readFile(join(storage, 'site.json'), 'utf8'));
  const firstAuthorId = authorSite.users.author1.id;
  const secondAuthorId = authorSite.users.author2.id;
  const secretPage = await request(admin, { action: 'save', version: '0', title: 'Other private draft', slug: 'other-private', body: 'private editor content' });
  assert.equal(secretPage.status, 303);
  const secretId = new URL(secretPage.location, base).searchParams.get('id');
  const authorClient = separateClient();
  const otherAuthorClient = separateClient();
  await authorClient(admin);
  assert.equal((await authorClient(admin, { action: 'login', username: 'author1', password: authorPassword })).status, 303);
  const authorDashboard = await authorClient(admin);
  assert.match(authorDashboard.body, /My pages/);
  assert.doesNotMatch(authorDashboard.body, /Other private draft|other-private|route=users|route=layouts|route=media/);
  assert.equal((await authorClient(secretPage.location)).status, 403);
  assert.equal((await authorClient('index.php?route=preview&id=' + secretId)).status, 403);
  const previewPayload = { action: 'preview-layout', title: 'Unsaved <title>', body: 'Unsaved preview body', template: 'default', layout: JSON.stringify({ rows: [] }) };
  assert.equal((await authorClient(secretPage.location, previewPayload)).status, 403);
  assert.equal((await viewerClient(admin, previewPayload)).status, 403);
  assert.equal((await request(admin, { ...previewPayload, csrf: 'bad' })).status, 403);
  const newLivePreview = await authorClient(admin, previewPayload);
  assert.equal(newLivePreview.status, 200);
  assert.match(newLivePreview.body, /Unsaved &lt;title&gt;/);
  assert.match(newLivePreview.body, /Unsaved preview body/);
  assert.equal((await authorClient(admin, { ...previewPayload, layout: '{invalid' })).status, 422);
  assert.equal((await authorClient(secretPage.location, { action: 'save', version: '1', title: 'Take over', slug: 'other-private' })).status, 403);
  assert.equal((await authorClient(admin, { action: 'publish', version: '0', title: 'Forbidden post', slug: 'forbidden-author' })).status, 403);
  assert.equal((await authorClient(admin, { action: 'save', version: '0', title: 'Forbidden child', slug: 'forbidden-child', parent: secretId })).status, 403);
  const authorPage = await authorClient(admin, { action: 'save', version: '0', title: 'Author draft', slug: 'author-draft', body: 'First draft' });
  assert.equal(authorPage.status, 303);
  const authorPageId = new URL(authorPage.location, base).searchParams.get('id');
  const authorEdit = await authorClient(authorPage.location);
  assert.match(authorEdit.body, /First draft/);
  assert.doesNotMatch(authorEdit.body, /value="publish"|Page author|Save draft layout to library/);
  assert.equal((await authorClient('index.php?route=preview&id=' + authorPageId)).status, 200);
  assert.equal((await authorClient(authorPage.location, previewPayload)).status, 200);
  assert.doesNotMatch((await authorClient('index.php?route=preview&id=' + authorPageId)).body, /Unsaved preview body/);
  assert.equal((await authorClient(authorPage.location, { action: 'save', version: '1', title: 'Author draft', slug: 'author-draft', body: 'Edited privately' })).status, 303);
  assert.equal((await request('index.php?page=author-draft')).status, 404);
  await otherAuthorClient(admin);
  assert.equal((await otherAuthorClient(admin, { action: 'login', username: 'author2', password: authorPassword })).status, 303);
  assert.doesNotMatch((await otherAuthorClient(admin)).body, /Author draft|Other private draft/);
  assert.equal((await otherAuthorClient(authorPage.location)).status, 403);
  assert.equal((await editorClient(secretPage.location, { action: 'assign-author', version: '1', authorId: 'bad' })).status, 422);
  assert.equal((await editorClient(secretPage.location, { action: 'assign-author', version: '1', authorId: firstAuthorId })).status, 303);
  assert.equal((await authorClient(secretPage.location)).status, 200);
  assert.equal((await editorClient(secretPage.location, { action: 'assign-author', version: '1', authorId: secondAuthorId })).status, 422);
  assert.equal((await editorClient(secretPage.location, { action: 'assign-author', version: '2', authorId: secondAuthorId })).status, 303);
  assert.equal((await authorClient(secretPage.location)).status, 403);
  assert.equal((await otherAuthorClient(secretPage.location)).status, 200);
  assert.equal((await request(usersRoute, { action: 'delete', version: '8', username: 'author2', confirm: 'yes' })).status, 303);
  assert.equal((await request(usersRoute, { action: 'create', version: '9', username: 'author2', role: 'author', password: authorPassword })).status, 303);
  assert.match((await otherAuthorClient(admin)).body, /Sign in/);
  assert.equal((await otherAuthorClient(admin, { action: 'login', username: 'author2', password: authorPassword })).status, 303);
  assert.equal((await otherAuthorClient(secretPage.location)).status, 403);
  assert.equal((await editorClient(secretPage.location, { action: 'assign-author', version: '3', authorId: firstAuthorId })).status, 303);
  assert.equal((await authorClient(secretPage.location)).status, 200);

  const editor = await request(admin);
  const themesRoute = 'index.php?route=themes';
  assert.doesNotMatch((await request(themesRoute, undefined, true)).body, /Activate Paper/);
  assert.match((await request(themesRoute)).body, /Activate Paper/);
  assert.equal((await request(themesRoute, { action: 'activate', current: 'default', theme: 'paper', csrf: 'bad' })).status, 403);
  assert.equal((await request(themesRoute, { action: 'activate', current: 'default', theme: '../paper' })).status, 422);
  const homeBeforeTheme = await readFile(homeFile);
  assert.equal((await request(themesRoute, { action: 'activate', current: 'default', theme: 'paper' })).status, 303);
  assert.deepEqual(await readFile(homeFile), homeBeforeTheme);
  assert.match((await request()).body, /theme-paper\.css/);
  assert.doesNotMatch((await request(admin)).body, /theme-paper\.css/);
  assert.equal((await request(themesRoute, { action: 'activate', current: 'default', theme: 'default' })).status, 422);
  assert.equal((await request(themesRoute, { action: 'activate', current: 'paper', theme: 'default' })).status, 303);
  assert.doesNotMatch((await request()).body, /theme-paper\.css/);

  if (execFileSync(php, [...phpArgs, '-r', 'echo (int) extension_loaded("zip");']).toString() === '1') {
    const packageFile = join(storage, 'theme-fixture.zip');
    const makePackage = async (id, includeFooter) => {
      await rm(packageFile, { force: true });
      execFileSync(php, [...phpArgs, '-r', `
        $zip = new ZipArchive();
        if ($zip->open($argv[1], ZipArchive::CREATE) !== true) exit(1);
        $zip->addFromString('theme.json', json_encode(['id' => $argv[2], 'name' => 'Installed test theme', 'version' => '1.0.0', 'templates' => ['feature' => 'Feature page']]));
        $zip->addFromString('templates/feature.php', '<main>Feature template: <?= escape($page["title"]) ?></main>');
        $zip->addFromString('page.php', '<?php require __DIR__ . "/parts/message.php";');
        $zip->addFromString('parts/message.php', '<main>Package template rendered</main>');
        $zip->addFromString('header.php', '');
        if ($argv[3] === 'yes') $zip->addFromString('footer.php', '');
        if (!$zip->close()) exit(1);
      `, packageFile, id, includeFooter ? 'yes' : 'no']);
      return readFile(packageFile);
    };
    const install = async (bytes, token = csrf) => {
      const form = new FormData();
      form.set('csrf', token);
      form.set('action', 'install');
      form.set('package', new Blob([bytes], { type: 'application/zip' }), 'theme.zip');
      const response = await fetch(new URL(themesRoute, base), { method: 'POST', headers: { cookie }, body: form, redirect: 'manual' });
      return { status: response.status, body: await response.text() };
    };
    assert.match((await request(themesRoute)).body, /Install theme/);
    assert.equal((await install(await makePackage('incomplete', false))).status, 422);
    assert.deepEqual(await readdir(join(storage, 'theme-packages')), []);
    const themePackage = await makePackage('installed-test', true);
    assert.equal((await install(themePackage, 'bad')).status, 403);
    assert.equal((await install(themePackage)).status, 303);
    const duplicate = await install(themePackage);
    assert.equal(duplicate.status, 422);
    assert.match(duplicate.body, /already installed/);
    assert.equal((await install(await makePackage('paper', true))).status, 422);
    assert.match((await request(themesRoute)).body, /Installed test theme/);
    assert.doesNotMatch((await request()).body, /Package template rendered/);
    assert.equal((await request(themesRoute, { action: 'activate', current: 'default', theme: 'installed-test' })).status, 303);
    assert.match((await request()).body, /Package template rendered/);
    const featureTemplate = 'installed-test:feature';
    const featurePage = 'index.php?page=theme-feature-test';
    const featureForm = { title: 'Theme feature test', slug: 'theme-feature-test', template: featureTemplate };
    assert.match((await request(admin)).body, /value="installed-test:feature"[^>]*>Feature page/);
    assert.equal((await request(admin, { ...featureForm, action: 'publish', version: '0', template: 'installed-test:missing' })).status, 422);
    const liveFeature = await request(admin, { ...featureForm, action: 'preview-layout', layout: JSON.stringify({ rows: [] }) });
    assert.equal(liveFeature.status, 200);
    assert.match(liveFeature.body, /Feature template: Theme feature test/);
    const createdFeature = await request(admin, { ...featureForm, action: 'publish', version: '0' });
    assert.equal(createdFeature.status, 303);
    assert.match((await request(featurePage)).body, /Feature template: Theme feature test/);
    assert.match((await request(createdFeature.location.replace('route=admin', 'route=preview'))).body, /Feature template: Theme feature test/);

    assert.equal((await request(themesRoute, { action: 'remove', current: 'installed-test', theme: 'installed-test' })).status, 422);
    assert.equal((await request('theme-packages/installed-test/parts/message.php')).status, 404);
    assert.equal((await request(themesRoute, { action: 'activate', current: 'installed-test', theme: 'default' })).status, 303);
    const featureFallback = (await request(featurePage)).body;
    assert.match(featureFallback, /Theme feature test/);
    assert.doesNotMatch(featureFallback, /Feature template:/);
    assert.match((await request(createdFeature.location)).body, /Unavailable template \(installed-test:feature\)/);
    assert.equal((await request(createdFeature.location, { ...featureForm, action: 'save', version: '1' })).status, 303);
    assert.equal((await request(admin, { ...featureForm, slug: 'unavailable-feature-test', action: 'save', version: '0' })).status, 422);
    assert.equal((await request(themesRoute, { action: 'activate', current: 'default', theme: 'installed-test' })).status, 303);
    assert.match((await request(featurePage)).body, /Feature template: Theme feature test/);
    assert.equal((await request(themesRoute, { action: 'activate', current: 'installed-test', theme: 'default' })).status, 303);
    assert.match((await request(themesRoute)).body, /Remove Installed test theme/);
    assert.equal((await request(themesRoute, { action: 'remove', current: 'default', theme: 'paper' })).status, 422);
    assert.equal((await request(themesRoute, { action: 'remove', current: 'installed-test', theme: 'installed-test' })).status, 422);
    assert.equal((await request(themesRoute, { action: 'remove', current: 'default', theme: 'installed-test', csrf: 'bad' })).status, 403);
    assert.equal((await request(themesRoute, { action: 'remove', current: 'default', theme: 'installed-test' })).status, 303);
    assert.deepEqual(await readdir(join(storage, 'theme-packages')), []);
    assert.doesNotMatch((await request(themesRoute)).body, /Installed test theme/);
    assert.equal((await request(themesRoute, { action: 'activate', current: 'default', theme: 'installed-test' })).status, 422);
    assert.match((await request(featurePage)).body, /Theme feature test/);
    assert.equal((await request(createdFeature.location, { action: 'delete', version: '2', confirm: 'yes' })).status, 303);
    await rm(packageFile);
  } else {
    assert.match((await request(themesRoute)).body, /Enable the PHP ZIP extension/);
  }

  const designRoute = 'index.php?route=design';
  const designCss = 'index.php?design-css=1';
  const designVersion = async () => (await request(designRoute)).body.match(/name="version" value="(\d+)"/)[1];
  const designValues = { background: '#f1f2f3', text: '#152637', link: '#163b72', bar: '#123456', font: 'serif' };
  assert.doesNotMatch((await request(designRoute, undefined, true)).body, /Site design/);
  assert.match((await request()).body, /design-css=1/);
  assert.doesNotMatch((await request(admin)).body, /design-css=1/);
  assert.equal((await request(designCss)).body, '');
  assert.equal((await request(designRoute, { action: 'save', version: '0', ...designValues, csrf: 'bad' })).status, 403);
  assert.equal((await request(designRoute, { action: 'save', version: '0', ...designValues, bar: '#fff;body{display:none}' })).status, 422);
  assert.equal((await request(designRoute, { action: 'save', version: '0', ...designValues, font: 'url(evil)' })).status, 422);
  assert.equal((await request(designRoute, { action: 'save', version: '0', ...designValues, layoutGap: 'url(evil)' })).status, 422);
  assert.equal((await request(designRoute, { action: 'save', version: '0', ...designValues })).status, 303);
  const cssResponse = await fetch(new URL(designCss, base));
  assert.match(cssResponse.headers.get('content-type'), /text\/css/);
  assert.match(await cssResponse.text(), /--site-bar:#123456/);
  assert.equal((await request(designRoute, { action: 'save', version: '0', ...designValues })).status, 422);
  assert.equal((await request(designRoute, { action: 'reset', version: '1' })).status, 303);
  assert.equal((await request(designCss)).body, '');
  const themeDesignRoute = designRoute + '&scope=theme';
  assert.equal((await request(themesRoute, { action: 'activate', current: 'default', theme: 'paper' })).status, 303);
  assert.match((await request(themeDesignRoute)).body, /name="theme" value="paper"/);
  const themeDesignVersion = await designVersion();
  const themeDesign = { action: 'save', version: themeDesignVersion, theme: 'paper', ...designValues, layoutGap: 'Compact' };
  assert.equal((await request(themeDesignRoute, { ...themeDesign, theme: 'default' })).status, 422);
  assert.equal((await request(themeDesignRoute, { ...themeDesign, layoutGap: 'invalid' })).status, 422);
  assert.equal((await request(themeDesignRoute, { ...themeDesign, csrf: 'bad' })).status, 403);
  assert.equal((await request(themeDesignRoute, themeDesign)).status, 303);
  assert.match((await request(designCss)).body, /--site-bar:#123456/);
  assert.equal((await request(themesRoute, { action: 'activate', current: 'paper', theme: 'default' })).status, 303);
  assert.equal((await request(designCss)).body, '');
  assert.equal((await request(themesRoute, { action: 'activate', current: 'default', theme: 'paper' })).status, 303);
  assert.match((await request(designCss)).body, /--site-bar:#123456/);
  assert.equal((await request(themeDesignRoute, { action: 'reset', version: await designVersion(), theme: 'paper' })).status, 303);
  assert.equal((await request(designCss)).body, '');
  assert.equal((await request(themesRoute, { action: 'activate', current: 'paper', theme: 'default' })).status, 303);
  const siteFile = join(storage, 'site.json');
  const missingThemeSite = JSON.parse(await readFile(siteFile, 'utf8'));
  missingThemeSite.theme = 'uninstalled-theme';
  await writeFile(siteFile, JSON.stringify(missingThemeSite));
  assert.doesNotMatch((await request()).body, /theme-paper\.css/);
  assert.match((await request(themesRoute)).body, /selected theme is unavailable/);
  assert.equal((await request(themesRoute, { action: 'activate', current: 'uninstalled-theme', theme: 'default' })).status, 303);
  const legacySite = JSON.parse(await readFile(siteFile, 'utf8'));
  const legacyId = 'cccccccccccccccccccccccccccccccc';
  legacySite.collections = { legacy: { title: 'Legacy articles', version: 1, extensionData: { marker: 'preserve me' }, entries: {
    [legacyId]: { version: 2, extensionData: { marker: 'preserve entry' }, draft: { title: 'Legacy draft', body: 'Unpublished changes' },
      published: { title: 'Legacy article', body: 'Preserved public text' },
      revisions: { 1: { title: 'Legacy revision', body: 'Earlier text' } } },
  } } };
  await writeFile(siteFile, JSON.stringify(legacySite));
  assert.match((await request('index.php?collection=legacy&entry=' + legacyId)).body, /Preserved public text/);
  const legacyDownload = await fetch(new URL('index.php?route=backup-download', base), { headers: { cookie }, redirect: 'manual' });
  assert.equal(legacyDownload.status, 200);
  const legacyBackup = Buffer.from(await legacyDownload.arrayBuffer());
  const collectionsAdmin = 'index.php?route=collections';
  assert.equal((await request(collectionsAdmin, { action: 'create', slug: 'news', title: 'News' }, true)).status, 403);
  assert.equal((await request(collectionsAdmin, { action: 'create', slug: '../bad', title: 'Bad' })).status, 422);
  assert.equal((await request(collectionsAdmin, { action: 'create', slug: 'news', title: 'News' })).status, 303);
  assert.equal((await request(collectionsAdmin, { action: 'create', slug: '2026', title: 'Year' })).status, 303);
  const numericAdmin = collectionsAdmin + '&collection=2026';
  const numericId = 'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb';
  assert.equal((await request(numericAdmin, { action: 'publish-entry', id: numericId, version: '0', title: 'Annual report', body: 'Yearly summary' })).status, 303);
  assert.match((await request('index.php?collection=2026&entry=' + numericId)).body, /Yearly summary/);
  assert.match((await request('index.php?search=Yearly%20summary')).body, /Annual report/);
  assert.equal((await request(numericAdmin, { action: 'delete-entry', id: numericId, version: '1', confirm: 'yes' })).status, 303);
  assert.equal((await request(numericAdmin, { action: 'delete-collection', version: '3', confirm: 'yes' })).status, 303);
  const migratedSite = JSON.parse(await readFile(siteFile, 'utf8'));
  assert.equal(migratedSite.collectionStorage, 1);
  assert.equal('collections' in migratedSite, false);
  assert.equal((await readdir(join(storage, 'collection-entries'))).length, 1);
  const legacyMetadata = createHash('sha256').update('legacy').digest('hex').slice(0, 32) + '.json';
  assert.equal(JSON.parse(await readFile(join(storage, 'collections', legacyMetadata), 'utf8')).collection.extensionData.marker, 'preserve me');
  const [legacyEntryFile] = await readdir(join(storage, 'collection-entries'));
  assert.equal(JSON.parse(await readFile(join(storage, 'collection-entries', legacyEntryFile), 'utf8')).entry.extensionData.marker, 'preserve entry');
  assert.match((await request('index.php?collection=legacy&entry=' + legacyId)).body, /Preserved public text/);
  assert.match((await request('index.php?route=collection-preview&collection=legacy&entry=' + legacyId)).body, /Unpublished changes/);
  assert.equal((await request(collectionsAdmin, { action: 'create', slug: 'events', title: 'Events' })).status, 303);
  const eventsAdmin = collectionsAdmin + '&collection=events';
  assert.equal((await request(eventsAdmin, { action: 'add-field', version: '1', fieldKey: 'venue', fieldLabel: 'Venue', fieldType: 'text' }, true)).status, 403);
  assert.equal((await request(eventsAdmin, { action: 'add-field', version: '1', fieldKey: 'bad[key]', fieldLabel: 'Invalid', fieldType: 'text' })).status, 422);
  assert.equal((await request(eventsAdmin, { action: 'add-field', version: '1', fieldKey: 'venue', fieldLabel: 'Venue', fieldType: 'text' })).status, 303);
  assert.equal((await request(eventsAdmin, { action: 'add-field', version: '1', fieldKey: 'details', fieldLabel: 'Details', fieldType: 'textarea' })).status, 422);
  assert.equal((await request(eventsAdmin, { action: 'add-field', version: '2', fieldKey: 'venue', fieldLabel: 'Duplicate', fieldType: 'text' })).status, 422);
  assert.match((await request(eventsAdmin)).body, /name="fields\[venue\]"/);
  const eventId = 'dddddddddddddddddddddddddddddddd';
  const eventUrl = 'index.php?collection=events&entry=' + eventId;
  const eventPreview = 'index.php?route=collection-preview&collection=events&entry=' + eventId;
  assert.equal((await request(eventsAdmin, { action: 'publish-entry', id: eventId, version: '0', title: 'Gathering', body: 'Join us', 'fields[venue]': 'Main Hall' })).status, 422);
  assert.equal((await request(eventsAdmin, { action: 'publish-entry', id: eventId, version: '0', fieldVersion: '1', title: 'Gathering', 'fields[venue]': 'x'.repeat(1001) })).status, 422);
  assert.equal((await request(eventsAdmin, { action: 'publish-entry', id: eventId, version: '0', fieldVersion: '1', title: 'Gathering', 'fields[venue]': 'Hall', 'fields[unknown]': 'Injected' })).status, 422);
  assert.equal((await request(eventsAdmin, { action: 'publish-entry', id: eventId, version: '0', fieldVersion: '1', title: 'Gathering', 'fields[venue][]': 'Nested' })).status, 422);
  assert.equal((await request(eventsAdmin, { action: 'publish-entry', id: eventId, version: '0', fieldVersion: '1', title: 'Gathering', body: 'Join us', 'fields[venue]': '<Main Hall>' })).status, 303);
  assert.match((await request(eventUrl)).body, /&lt;Main Hall&gt;/);
  assert.match((await request('index.php?search=Main%20Hall')).body, /Gathering/);
  assert.equal((await request(eventsAdmin, { action: 'save-entry', id: eventId, version: '1', fieldVersion: '1', title: 'Gathering', body: 'Join us', 'fields[venue]': 'Secret venue' })).status, 303);
  assert.match((await request(eventPreview)).body, /Secret venue/);
  assert.doesNotMatch((await request(eventUrl)).body, /Secret venue/);
  assert.doesNotMatch((await request('index.php?search=Secret%20venue')).body, /Gathering/);
  assert.equal((await request(eventsAdmin, { action: 'add-field', version: '4', fieldKey: 'details', fieldLabel: 'Details', fieldType: 'textarea' })).status, 303);
  assert.equal((await request(eventsAdmin, { action: 'save-entry', id: eventId, version: '2', fieldVersion: '1', title: 'Gathering', body: 'Join us', 'fields[venue]': 'Stale' })).status, 422);
  assert.equal((await request(eventsAdmin, { action: 'save-entry', id: eventId, version: '2', fieldVersion: '2', title: 'Gathering', body: 'Join us', 'fields[venue]': 'Secret venue', 'fields[details]': 'Private details' })).status, 303);
  assert.match((await request(eventPreview)).body, /Private details/);
  assert.equal((await request(eventsAdmin, { action: 'restore-entry', id: eventId, version: '3', revision: '1' })).status, 303);
  assert.match((await request(eventPreview)).body, /&lt;Main Hall&gt;/);
  assert.doesNotMatch((await request(eventPreview)).body, /Private details/);
  assert.equal((await request(collectionsAdmin, { action: 'create', slug: 'projects', title: 'Projects' })).status, 303);
  const projectsAdmin = collectionsAdmin + '&collection=projects';
  assert.equal((await request(projectsAdmin, { action: 'add-field', version: '1', fieldKey: 'budget', fieldLabel: 'Budget', fieldType: 'number' })).status, 303);
  assert.equal((await request(projectsAdmin, { action: 'add-field', version: '2', fieldKey: 'due', fieldLabel: 'Due date', fieldType: 'date' })).status, 303);
  assert.equal((await request(projectsAdmin, { action: 'add-field', version: '3', fieldKey: 'website', fieldLabel: 'Website', fieldType: 'url' })).status, 303);
  const projectId = 'ffffffffffffffffffffffffffffffff';
  const projectUrl = 'index.php?collection=projects&entry=' + projectId;
  const projectPreview = 'index.php?route=collection-preview&collection=projects&entry=' + projectId;
  const project = { action: 'publish-entry', id: projectId, version: '0', fieldVersion: '3', title: 'Renovation', body: 'Project', 'fields[budget]': '1250.50', 'fields[due]': '2028-02-29', 'fields[website]': 'https://example.test/info?a=1&b=2' };
  assert.equal((await request(projectsAdmin, project, true)).status, 403);
  assert.equal((await request(projectsAdmin, { ...project, 'fields[budget]': '1e9' })).status, 422);
  assert.equal((await request(projectsAdmin, { ...project, 'fields[budget]': '1234567890123' })).status, 422);
  assert.equal((await request(projectsAdmin, { ...project, 'fields[due]': '2027-02-29' })).status, 422);
  assert.equal((await request(projectsAdmin, { ...project, 'fields[website]': 'javascript:alert(1)' })).status, 422);
  assert.equal((await request(projectsAdmin, project)).status, 303);
  const projectPublic = (await request(projectUrl)).body;
  assert.match(projectPublic, /<dt>Budget<\/dt><dd class="copy">1250\.50<\/dd>/);
  assert.match(projectPublic, /<time datetime="2028-02-29">2028-02-29<\/time>/);
  assert.match(projectPublic, /href="https:\/\/example\.test\/info\?a=1&amp;b=2"/);
  assert.equal((await request(projectsAdmin, { ...project, action: 'save-entry', version: '1', 'fields[budget]': '2000', 'fields[due]': '', 'fields[website]': '/private-draft' })).status, 303);
  assert.match((await request(projectPreview)).body, /2000/);
  assert.doesNotMatch((await request(projectUrl)).body, /private-draft/);
  assert.equal((await request(projectsAdmin, { action: 'restore-entry', id: projectId, version: '2', revision: '1' })).status, 303);
  assert.match((await request(projectPreview)).body, /1250\.50/);
  assert.equal((await request(collectionsAdmin, { action: 'create', slug: 'people', title: 'People' })).status, 303);
  assert.equal((await request(collectionsAdmin, { action: 'create', slug: 'bookings', title: 'Bookings' })).status, 303);
  const peopleAdmin = collectionsAdmin + '&collection=people';
  const bookingsAdmin = collectionsAdmin + '&collection=bookings';
  const personId = 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa';
  const bookingId = 'cccccccccccccccccccccccccccccccc';
  assert.equal((await request(bookingsAdmin, { action: 'add-field', version: '1', fieldKey: 'person', fieldLabel: 'Person', fieldType: 'relationship', fieldTarget: 'missing' })).status, 422);
  assert.equal((await request(bookingsAdmin, { action: 'add-field', version: '1', fieldKey: 'person', fieldLabel: 'Person', fieldType: 'relationship', fieldTarget: 'people' }, true)).status, 403);
  assert.equal((await request(bookingsAdmin, { action: 'add-field', version: '1', fieldKey: 'person', fieldLabel: 'Person', fieldType: 'relationship', fieldTarget: 'people' })).status, 303);
  assert.equal((await request(peopleAdmin, { action: 'add-field', version: '1', fieldKey: 'booking', fieldLabel: 'Booking', fieldType: 'relationship', fieldTarget: 'bookings' })).status, 422);
  assert.equal((await request(peopleAdmin, { action: 'add-field', version: '1', fieldKey: 'self', fieldLabel: 'Self', fieldType: 'relationship', fieldTarget: 'people' })).status, 422);
  assert.equal((await request(peopleAdmin, { action: 'save-entry', id: personId, version: '0', title: 'Private Person', body: 'Secret' })).status, 303);
  const booking = { action: 'publish-entry', id: bookingId, version: '0', fieldVersion: '1', title: 'Booking', body: 'Appointment', 'fields[person]': personId };
  assert.equal((await request(bookingsAdmin, { ...booking, 'fields[person]': 'dddddddddddddddddddddddddddddddd' })).status, 422);
  assert.equal((await request(bookingsAdmin, booking)).status, 303);
  const bookingUrl = 'index.php?collection=bookings&entry=' + bookingId;
  const bookingPreview = 'index.php?route=collection-preview&collection=bookings&entry=' + bookingId;
  assert.doesNotMatch((await request(bookingUrl)).body, /Private Person|Person<\/dt>/);
  assert.doesNotMatch((await request('index.php?search=Private%20Person')).body, /Booking/);
  assert.equal((await request(peopleAdmin, { action: 'publish-entry', id: personId, version: '1', title: 'Public Person', body: 'Published profile' })).status, 303);
  assert.match((await request(bookingUrl)).body, /Person<\/dt><dd class="copy"><a href="[^"]*collection=people&amp;entry=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa">Public Person<\/a>/);
  assert.match((await request('index.php?search=Public%20Person')).body, /Booking/);
  assert.equal((await request(peopleAdmin, { action: 'save-entry', id: personId, version: '2', title: 'Unpublished rename', body: 'Secret' })).status, 303);
  assert.doesNotMatch((await request(bookingUrl)).body, /Unpublished rename/);
  assert.equal((await request(peopleAdmin, { action: 'delete-entry', id: personId, version: '3', confirm: 'yes' })).status, 422);
  assert.equal((await request(peopleAdmin, { action: 'unpublish-entry', id: personId, version: '3' })).status, 303);
  assert.doesNotMatch((await request(bookingUrl)).body, /Public Person|Unpublished rename/);
  assert.equal((await request(peopleAdmin, { action: 'publish-entry', id: personId, version: '4', title: 'Public Person', body: 'Published profile' })).status, 303);
  assert.equal((await request(bookingsAdmin, { ...booking, action: 'save-entry', version: '1', 'fields[person]': '' })).status, 303);
  assert.doesNotMatch((await request(bookingPreview)).body, /Public Person/);
  assert.equal((await request(peopleAdmin, { action: 'delete-entry', id: personId, version: '5', confirm: 'yes' })).status, 422);
  assert.equal((await request(bookingsAdmin, { action: 'restore-entry', id: bookingId, version: '2', revision: '1' })).status, 303);
  assert.match((await request(bookingPreview)).body, /Public Person/);


  assert.equal((await request(collectionsAdmin, { action: 'create', slug: 'field-options', title: 'Field options' })).status, 303);
  const fieldOptionsAdmin = collectionsAdmin + '&collection=field-options';
  assert.equal((await viewerClient(fieldOptionsAdmin, { action: 'add-field', version: '1', fieldKey: 'available', fieldLabel: 'Available', fieldType: 'boolean' })).status, 403);
  assert.equal((await request(fieldOptionsAdmin, { action: 'add-field', version: '1', fieldKey: 'available', fieldLabel: 'Available', fieldType: 'boolean' })).status, 303);
  const fieldOptionId = 'acacacacacacacacacacacacacacacac';
  const fieldOption = { action: 'publish-entry', id: fieldOptionId, version: '0', fieldVersion: '1', title: 'A resource', body: 'Details', 'fields[available]': 'yes' };
  assert.equal((await request(fieldOptionsAdmin, { ...fieldOption, 'fields[available]': 'true' })).status, 422);
  assert.equal((await request(fieldOptionsAdmin, fieldOption)).status, 303);
  const fieldOptionUrl = 'index.php?collection=field-options&entry=' + fieldOptionId;
  const fieldOptionPreview = 'index.php?route=collection-preview&collection=field-options&entry=' + fieldOptionId;
  assert.match((await request(fieldOptionUrl)).body, /<dt>Available<\/dt><dd class="copy">Yes<\/dd>/);
  assert.equal((await request(fieldOptionsAdmin, { action: 'rename-field', version: '2', fieldKey: 'available', fieldLabel: 'Open' })).status, 422);
  assert.equal((await request(fieldOptionsAdmin, { action: 'rename-field', version: '3', fieldKey: 'available', fieldLabel: '' })).status, 422);
  assert.equal((await request(fieldOptionsAdmin, { action: 'rename-field', version: '3', fieldKey: 'missing', fieldLabel: 'Open' })).status, 422);
  assert.equal((await request(fieldOptionsAdmin, { action: 'rename-field', version: '3', fieldKey: 'available', fieldLabel: 'Open', csrf: 'bad' })).status, 403);
  assert.equal((await request(fieldOptionsAdmin, { action: 'rename-field', version: '3', fieldKey: 'available', fieldLabel: 'Open' })).status, 303);
  assert.match((await request(fieldOptionUrl)).body, /<dt>Open<\/dt><dd class="copy">Yes<\/dd>/);
  assert.equal((await request(fieldOptionsAdmin, { ...fieldOption, action: 'save-entry', version: '1', 'fields[available]': 'no' })).status, 422);
  assert.equal((await request(fieldOptionsAdmin, { ...fieldOption, action: 'save-entry', version: '1', fieldVersion: '2', 'fields[available]': 'no' })).status, 303);
  assert.match((await request(fieldOptionPreview)).body, /<dt>Open<\/dt><dd class="copy">No<\/dd>/);
  assert.match((await request(fieldOptionUrl)).body, /<dt>Open<\/dt><dd class="copy">Yes<\/dd>/);
  assert.equal((await request(fieldOptionsAdmin, { action: 'restore-entry', id: fieldOptionId, version: '2', revision: '1' })).status, 303);
  assert.match((await request(fieldOptionPreview)).body, /<dt>Open<\/dt><dd class="copy">Yes<\/dd>/);
  assert.equal((await request(fieldOptionsAdmin, { ...fieldOption, action: 'save-entry', version: '3', fieldVersion: '2', 'fields[available]': '' })).status, 303);
  assert.doesNotMatch((await request(fieldOptionPreview)).body, /<dt>Open<\/dt>/);
  assert.equal((await request(collectionsAdmin, { action: 'create', slug: 'filter-protection', title: 'Filter protection' })).status, 303);
  const filterAdmin = collectionsAdmin + '&collection=filter-protection';
  assert.equal((await request(filterAdmin, { action: 'add-category', version: '1', categoryKey: 'topic', categoryLabel: 'Topic' })).status, 303);
  const innerFilterLayout = { rows: [{ id: 'inner-row', columns: [{ id: 'inner-col', width: 100, blocks: [
    { id: 'filtered', type: 'core/blog', version: 1, attributes: { collection: 'filter-protection', category: 'topic' } },
  ] }] }] };
  const filterLayout = { rows: [{ id: 'outer-row', columns: [{ id: 'outer-col', width: 100, blocks: [
    { id: 'embedded', type: 'core/layout-builder', version: 1, attributes: { layout: innerFilterLayout } },
  ] }] }] };
  const filterPageForm = { action: 'save', version: '0', title: 'Filtered content', slug: 'filter-protection-page', layout: JSON.stringify(filterLayout) };
  const filterPage = await request(admin, filterPageForm);
  assert.equal(filterPage.status, 303);
  const deleteFiltered = { action: 'delete-category', version: '2', categoryKey: 'topic', confirm: 'yes' };
  const blockedFilter = await request(filterAdmin, deleteFiltered);
  assert.equal(blockedFilter.status, 422);
  assert.match(blockedFilter.body, /Category is used by a saved widget filter/);
  assert.equal((await request(filterPage.location, { ...filterPageForm, version: '1', layout: JSON.stringify({ rows: [] }) })).status, 303);
  assert.equal((await request(filterAdmin, deleteFiltered)).status, 422);
  assert.equal((await request(filterPage.location, { action: 'delete', version: '2', confirm: 'yes' })).status, 303);
  assert.equal((await request(filterAdmin, deleteFiltered)).status, 303);
  assert.equal((await request(collectionsAdmin, { action: 'create', slug: 'category-management', title: 'Category management' })).status, 303);
  const categoryAdmin = collectionsAdmin + '&collection=category-management';
  assert.equal((await viewerClient(categoryAdmin, { action: 'add-category', version: '1', categoryKey: 'alpha', categoryLabel: 'Alpha' })).status, 403);
  assert.equal((await request(categoryAdmin, { action: 'add-category', version: '1', categoryKey: 'alpha', categoryLabel: 'Alpha' })).status, 303);
  assert.equal((await request(categoryAdmin, { action: 'add-category', version: '2', categoryKey: 'beta', categoryLabel: 'Beta' })).status, 303);
  const managedCategoryEntryId = 'abababababababababababababababab';
  const managedCategoryEntry = { action: 'publish-entry', id: managedCategoryEntryId, version: '0', categoryVersion: '2', title: 'Category story', body: 'Content', 'categories[]': 'alpha' };
  assert.equal((await request(categoryAdmin, managedCategoryEntry)).status, 303);
  assert.equal((await request(categoryAdmin, { action: 'rename-category', version: '4', categoryKey: 'alpha', categoryLabel: '' })).status, 422);
  assert.equal((await request(categoryAdmin, { action: 'rename-category', version: '3', categoryKey: 'alpha', categoryLabel: 'Outdated' })).status, 422);
  assert.equal((await request(categoryAdmin, { action: 'rename-category', version: '4', categoryKey: 'alpha', categoryLabel: 'Alpha & Friends', csrf: 'bad' })).status, 403);
  assert.equal((await request(categoryAdmin, { action: 'rename-category', version: '4', categoryKey: 'alpha', categoryLabel: 'Alpha & Friends' })).status, 303);
  assert.match((await request('index.php?collection=category-management&category=alpha')).body, /Alpha &amp; Friends/);
  assert.equal((await request(categoryAdmin, { action: 'delete-category', version: '5', categoryKey: 'alpha', confirm: 'yes' })).status, 422);
  assert.equal((await request(categoryAdmin, { ...managedCategoryEntry, action: 'save-entry', version: '1', categoryVersion: '2' })).status, 422);
  const categoryDraft = { ...managedCategoryEntry, action: 'save-entry', version: '1', categoryVersion: '3' };
  delete categoryDraft['categories[]'];
  assert.equal((await request(categoryAdmin, categoryDraft)).status, 303);
  assert.equal((await request(categoryAdmin, { action: 'delete-category', version: '6', categoryKey: 'alpha', confirm: 'yes' })).status, 422);
  assert.equal((await request(categoryAdmin, { action: 'unpublish-entry', id: managedCategoryEntryId, version: '2' })).status, 303);
  assert.equal((await request(categoryAdmin, { action: 'delete-category', version: '7', categoryKey: 'alpha', confirm: 'yes' })).status, 422);
  assert.equal((await request(categoryAdmin, { action: 'delete-entry', id: managedCategoryEntryId, version: '3', confirm: 'yes' })).status, 303);
  assert.equal((await request(categoryAdmin, { action: 'delete-category', version: '8', categoryKey: 'alpha', confirm: 'yes' })).status, 303);
  assert.equal((await request('index.php?collection=category-management&category=alpha')).status, 404);
  assert.equal((await request(categoryAdmin, { action: 'add-category', version: '9', categoryKey: 'gamma', categoryLabel: 'Gamma' })).status, 303);
  assert.equal((await request(categoryAdmin, { action: 'save-entry', version: '0', categoryVersion: '2', title: 'Stale entry', body: '' })).status, 422);
  assert.equal((await request(categoryAdmin, { action: 'delete-category', version: '10', categoryKey: 'beta' })).status, 422);
  assert.equal((await request(categoryAdmin, { action: 'delete-category', version: '10', categoryKey: 'beta', confirm: 'yes' })).status, 303);
  assert.match((await request(categoryAdmin)).body, /name="categoryVersion" value="6"/);
  const typedCollection = collectionsAdmin + '&collection=type-changes';
  assert.equal((await request(collectionsAdmin, { action: 'create', slug: 'type-changes', title: 'Type changes' })).status, 303);
  assert.equal((await request(typedCollection, { action: 'add-field', version: '1', fieldKey: 'amount', fieldLabel: 'Amount', fieldType: 'text' })).status, 303);
  const typedEntry = { action: 'publish-entry', id: 'abababababababababababababababab', version: '0', fieldVersion: '1',
    title: 'Typed entry', body: '', 'fields[amount]': '21' };
  assert.equal((await request(typedCollection, typedEntry)).status, 303);
  const typeChange = { action: 'change-field-type', version: '3', fieldKey: 'amount', fieldType: 'number', confirm: 'yes' };
  assert.equal((await request(typedCollection, { ...typeChange, fieldType: 'date' })).status, 422);
  assert.equal((await request(typedCollection, { ...typeChange, confirm: '' })).status, 422);
  assert.equal((await request(typedCollection, typeChange)).status, 303);
  assert.match((await request(typedCollection)).body, /type="number" name="fields\[amount\]"[^>]*value="21"/);
  assert.match((await request('index.php?collection=type-changes&entry=' + typedEntry.id)).body, /<dd class="copy">21<\/dd>/);
  assert.equal((await request(typedCollection, { ...typedEntry, action: 'save-entry', version: '1' })).status, 422);
  assert.equal((await request(typedCollection, { action: 'delete-entry', id: typedEntry.id, version: '1', confirm: 'yes' })).status, 303);
  assert.equal((await request(typedCollection, { action: 'delete-collection', version: '5', confirm: 'yes' })).status, 303);
  const scopedCollection = collectionsAdmin + '&collection=editor-scope';
  assert.equal((await request(collectionsAdmin, { action: 'create', slug: 'editor-scope', title: 'Editorial scope test' })).status, 303);
  const scopedEntry = { action: 'publish-entry', version: '0', id: 'acacacacacacacacacacacacacacacac', title: 'Scoped entry', body: 'Published version' };
  assert.equal((await editorClient(scopedCollection, scopedEntry)).status, 303);
  const setScope = { action: 'set-collection-editors', version: '2', editorScope: 'selected' };
  assert.equal((await editorClient(scopedCollection, setScope)).status, 403);
  assert.equal((await request(scopedCollection, { ...setScope, 'editors[]': 'ffffffffffffffffffffffffffffffff' })).status, 422);
  assert.equal((await request(scopedCollection, setScope)).status, 303);
  assert.doesNotMatch((await editorClient(collectionsAdmin)).body, /Editorial scope test/);
  assert.equal((await editorClient(scopedCollection)).status, 403);
  assert.equal((await editorClient(scopedCollection, { ...scopedEntry, action: 'save-entry', version: '1' })).status, 403);
  const scopedPreview = 'index.php?route=collection-preview&collection=editor-scope&entry=' + scopedEntry.id;
  assert.equal((await editorClient(scopedPreview)).status, 403);
  assert.match((await request('index.php?collection=editor-scope&entry=' + scopedEntry.id)).body, /Published version/);
  const editorId = JSON.parse(await readFile(siteFile, 'utf8')).users.editor1.id;
  assert.equal((await request(scopedCollection, { ...setScope, version: '3', 'editors[]': editorId })).status, 303);
  assert.equal((await editorClient(scopedPreview)).status, 200);
  assert.match((await editorClient(scopedCollection)).body, /Scoped entry/);
  assert.equal((await request(scopedCollection, { action: 'delete-entry', id: scopedEntry.id, version: '1', confirm: 'yes' })).status, 303);
  assert.equal((await request(scopedCollection, { action: 'delete-collection', version: '5', confirm: 'yes' })).status, 303);
  const hierarchy = collectionsAdmin + '&collection=category-tree';
  assert.equal((await request(collectionsAdmin, { action: 'create', slug: 'category-tree', title: 'Category tree' })).status, 303);
  assert.equal((await request(hierarchy, { action: 'add-category', version: '1', categoryKey: 'parent', categoryLabel: 'Parent' })).status, 303);
  assert.equal((await request(hierarchy, { action: 'add-category', version: '2', categoryKey: 'child', categoryLabel: 'Child' })).status, 303);
  const moveChild = { action: 'move-category', version: '3', categoryKey: 'child', categoryParent: 'parent' };
  assert.equal((await request(hierarchy, { ...moveChild, categoryParent: 'missing' })).status, 422);
  assert.equal((await request(hierarchy, moveChild)).status, 303);
  assert.match((await request(hierarchy)).body, /Parent \/ Child/);
  assert.equal((await request(hierarchy, { ...moveChild, version: '4', categoryKey: 'parent', categoryParent: 'child' })).status, 422);
  assert.equal((await request(hierarchy, { action: 'delete-category', version: '4', categoryKey: 'parent', confirm: 'yes' })).status, 422);
  const childEntry = { action: 'publish-entry', id: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa', version: '0', categoryVersion: '3', title: 'Child story', body: '', 'categories[]': 'child' };
  assert.equal((await request(hierarchy, childEntry)).status, 303);
  const parentArchive = 'index.php?collection=category-tree&category=parent';
  assert.match((await request(parentArchive)).body, /Child story/);
  assert.equal((await request(hierarchy, { ...moveChild, version: '5', categoryParent: '' })).status, 303);
  assert.doesNotMatch((await request(parentArchive)).body, /Child story/);
  assert.match((await request('index.php?collection=category-tree&category=child')).body, /Child story/);
  assert.equal((await request(hierarchy, { action: 'delete-entry', id: childEntry.id, version: '1', confirm: 'yes' })).status, 303);
  assert.equal((await request(hierarchy, { action: 'delete-collection', version: '7', confirm: 'yes' })).status, 303);

  assert.equal((await request(collectionsAdmin, { action: 'create', slug: 'articles', title: 'Articles' })).status, 303);
  const articlesAdmin = collectionsAdmin + '&collection=articles';
  assert.equal((await request(articlesAdmin, { action: 'add-category', version: '1', categoryKey: 'community', categoryLabel: 'Community' }, true)).status, 403);
  assert.equal((await request(articlesAdmin, { action: 'add-category', version: '1', categoryKey: '../bad', categoryLabel: 'Bad' })).status, 422);
  assert.equal((await request(articlesAdmin, { action: 'add-category', version: '1', categoryKey: 'community', categoryLabel: 'Community' })).status, 303);
  assert.equal((await request(articlesAdmin, { action: 'add-category', version: '1', categoryKey: 'private', categoryLabel: 'Private' })).status, 422);
  assert.equal((await request(articlesAdmin, { action: 'add-category', version: '2', categoryKey: 'private', categoryLabel: 'Private' })).status, 303);
  const articleId = 'eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee';
  const articleUrl = 'index.php?collection=articles&entry=' + articleId;
  const articlePreview = 'index.php?route=collection-preview&collection=articles&entry=' + articleId;
  const article = { action: 'publish-entry', id: articleId, version: '0', categoryVersion: '2', title: 'Community story', body: 'Published article' };
  assert.equal((await request(articlesAdmin, { ...article, categoryVersion: '1', 'categories[]': 'community' })).status, 422);
  assert.equal((await request(articlesAdmin, { ...article, 'categories[]': 'unknown' })).status, 422);
  assert.equal((await request(articlesAdmin, { ...article, 'categories[0]': 'community', 'categories[1]': 'community' })).status, 422);
  assert.equal((await request(articlesAdmin, { ...article, 'categories[]': 'community' })).status, 303);
  assert.match((await request(articleUrl)).body, /category=community/);
  assert.match((await request('index.php?collection=articles&category=community')).body, /Community story/);
  assert.doesNotMatch((await request('index.php?collection=articles&category=private')).body, /Community story/);
  assert.equal((await request('index.php?collection=articles&category=missing')).status, 404);
  assert.equal((await request(articlesAdmin, { ...article, action: 'save-entry', version: '1', 'categories[]': 'private' })).status, 303);
  assert.match((await request(articlePreview)).body, /category=private/);
  const taxonomyLayout = JSON.stringify({ rows: [{ id: 'tax-row', columns: [{ id: 'tax-col', width: 100, blocks: [
    { id: 'tax', type: 'core/taxonomy', version: 1, attributes: { collection: 'articles', heading: '<Topics>', showCounts: 'yes' } },
  ] }] }] });
  assert.equal((await request(admin, { action: 'publish', version: '0', title: 'Topics', slug: 'topics', layout: taxonomyLayout }, true)).status, 403);
  assert.equal((await request(admin, { action: 'publish', version: '0', title: 'Bad topics', slug: 'bad-topics', layout: taxonomyLayout.replace('\"showCounts\":\"yes\"', '\"showCounts\":\"invalid\"') })).status, 422);
  const taxonomyPage = await request(admin, { action: 'publish', version: '0', title: 'Topics', slug: 'topics', layout: taxonomyLayout });
  assert.equal(taxonomyPage.status, 303);
  let taxonomyPublic = (await request('index.php?page=topics')).body;
  assert.match(taxonomyPublic, /&lt;Topics&gt;/);
  assert.match(taxonomyPublic, /category=community[^>]*>Community<\/a> \(1\)/);
  assert.doesNotMatch(taxonomyPublic, /category=private/);
  const showEmptyLayout = JSON.stringify({ rows: [{ id: 'tax-row', columns: [{ id: 'tax-col', width: 100, blocks: [
    { id: 'tax', type: 'core/taxonomy', version: 1, attributes: { collection: 'articles', showCounts: 'yes', showEmpty: 'yes' } },
  ] }] }] });
  assert.equal((await request(taxonomyPage.location, { action: 'save', version: '1', title: 'Topics', slug: 'topics', layout: showEmptyLayout })).status, 303);
  assert.match((await request('index.php?route=preview&id=' + new URL(taxonomyPage.location, base).searchParams.get('id'))).body, /category=private[^>]*>Private<\/a> \(0\)/);
  taxonomyPublic = (await request('index.php?page=topics')).body;
  assert.doesNotMatch(taxonomyPublic, /category=private/);
  assert.doesNotMatch((await request(articleUrl)).body, /category=private/);
  assert.doesNotMatch((await request('index.php?collection=articles&category=private')).body, /Community story/);
  assert.equal((await request(articlesAdmin, { action: 'restore-entry', id: articleId, version: '2', revision: '1' })).status, 303);
  assert.match((await request(articlePreview)).body, /category=community/);
  const secondArticleId = 'dddddddddddddddddddddddddddddddd';
  assert.equal((await request(articlesAdmin, { action: 'publish-entry', id: secondArticleId, version: '0', categoryVersion: '2', title: 'A second story', body: 'Another published article', 'categories[]': 'private' })).status, 303);
  const blogLayout = JSON.stringify({ rows: [{ id: 'blog-row', columns: [{ id: 'blog-col', width: 100, blocks: [
    { id: 'blog', type: 'core/blog', version: 1, attributes: { collection: 'articles', category: 'community', heading: 'Community updates' } },
    { id: 'sorted', type: 'core/collection-list', version: 1, attributes: { collection: 'articles', heading: 'All articles', order: 'title-asc' } },
    { id: 'carousel', type: 'core/post-carousel', version: 1, attributes: { collection: 'articles', category: 'private', label: 'Private category carousel' } },
    { id: 'recent', type: 'core/recent-posts', version: 1, attributes: { collection: 'articles', heading: 'Recent articles' } },
  ] }] }] });
  assert.equal((await request(admin, { action: 'publish', version: '0', title: 'Blog page', slug: 'blog-page', layout: blogLayout }, true)).status, 403);
  const blogPage = await request(admin, { action: 'publish', version: '0', title: 'Blog page', slug: 'blog-page', layout: blogLayout });
  assert.equal(blogPage.status, 303);
  const blogPublic = (await request('index.php?page=blog-page')).body;
  const blogSection = blogPublic.match(/<section class="widget-blog">[\s\S]*?<\/section>/)?.[0];
  assert.match(blogSection, /Community updates[\s\S]*Community story[\s\S]*Published article/);
  assert.doesNotMatch(blogSection, /A second story|Private update/);
  const sortedSection = blogPublic.match(/<section class="widget-collection-list">[\s\S]*?<\/section>/)?.[0];
  assert.match(sortedSection, /A second story[\s\S]*Community story/);
  assert.match(blogPublic, /Private category carousel[\s\S]*A second story/);
  const recentSection = blogPublic.match(/<section class="widget-recent-posts">[\s\S]*?<\/section>/)?.[0];
  assert.match(recentSection, /Recent articles[\s\S]*A second story[\s\S]*Community story/);
  assert.match(recentSection, /<time datetime="\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{6}Z">\d{4}-\d{2}-\d{2}<\/time>/);

  assert.equal((await request(admin, { action: 'publish', version: '0', title: 'Invalid blog', slug: 'invalid-blog', layout: blogLayout.replace('"order":"title-asc"', '"order":"invalid"') })).status, 422);
  assert.equal((await request(collectionsAdmin, { action: 'create', slug: 'archive-test', title: 'Archive test' })).status, 303);
  const archiveAdmin = collectionsAdmin + '&collection=archive-test';
  assert.equal((await request(archiveAdmin, { action: 'add-category', version: '1', categoryKey: 'odd', categoryLabel: 'Odd stories' })).status, 303);
  const setArchive = { action: 'set-archive-size', version: '2', archivePageSize: '2' };
  assert.equal((await request(archiveAdmin, setArchive, true)).status, 403);
  assert.equal((await request(archiveAdmin, { ...setArchive, csrf: 'bad' })).status, 403);
  for (const badSize of ['0', '51', '1.5', 'abc']) assert.equal((await request(archiveAdmin, { ...setArchive, archivePageSize: badSize })).status, 422);
  assert.equal((await request(archiveAdmin, setArchive)).status, 303);
  assert.equal((await request(archiveAdmin, setArchive)).status, 422);
  for (let index = 1; index <= 7; index++) {
    const entry = { action: index === 7 ? 'save-entry' : 'publish-entry', id: index.toString(16).padStart(32, '0'), version: '0', categoryVersion: '1', title: 'Archive story ' + index, body: 'Archive content' };
    if (index % 2 === 1) entry['categories[]'] = 'odd';
    assert.equal((await request(archiveAdmin, entry)).status, 303);
  }
  const archiveUrl = 'index.php?collection=archive-test';
  const archiveFirst = (await request(archiveUrl)).body;
  assert.match(archiveFirst, /Archive story 1[\s\S]*Archive story 2/);
  assert.doesNotMatch(archiveFirst, /Archive story [34567]/);
  assert.match(archiveFirst, /collection=archive-test&amp;p=2[^>]*>Next/);
  const archiveSecond = (await request(archiveUrl + '&p=2')).body;
  assert.match(archiveSecond, /Archive story 3[\s\S]*Archive story 4/);
  assert.doesNotMatch(archiveSecond, /Archive story [12567]/);
  assert.match(archiveSecond, /Page 2 of 3/);
  const categoryFirst = (await request(archiveUrl + '&category=odd')).body;
  assert.match(categoryFirst, /Archive story 1[\s\S]*Archive story 3/);
  assert.match(categoryFirst, /collection=archive-test&amp;category=odd&amp;p=2[^>]*>Next/);
  const categorySecond = (await request(archiveUrl + '&category=odd&p=2')).body;
  assert.match(categorySecond, /Archive story 5/);
  assert.doesNotMatch(categorySecond, /Archive story [123467]/);
  assert.equal((await request(archiveUrl + '&p=0')).status, 400);
  assert.equal((await request(archiveUrl + '&p[]=2')).status, 400);
  assert.equal((await request(archiveUrl + '&p=4')).status, 404);
  assert.equal((await request(archiveUrl + '&category=odd&p=3')).status, 404);
  const newsAdmin = collectionsAdmin + '&collection=news';
  assert.equal((await request(newsAdmin, { action: 'rename-collection', version: '1', title: 'Newsroom' })).status, 303);
  assert.equal((await request(newsAdmin, { action: 'rename-collection', version: '1', title: 'Stale' })).status, 422);
  assert.match((await request('index.php?collection=news')).body, /Newsroom/);
  assert.equal((await request(collectionsAdmin, { action: 'create', slug: 'empty', title: 'Empty' })).status, 303);
  const emptyAdmin = collectionsAdmin + '&collection=empty';
  assert.equal((await request(emptyAdmin, { action: 'delete-collection', version: '1' })).status, 422);
  assert.equal((await request(emptyAdmin, { action: 'delete-collection', version: '1', confirm: 'yes' })).status, 303);
  assert.equal((await request('index.php?collection=empty')).status, 404);
  assert.equal((await request(newsAdmin, { action: 'save-entry', version: '0', title: 'Private draft', body: 'private' })).status, 303);
  assert.equal((await request(newsAdmin, { action: 'delete-collection', version: '3', confirm: 'yes' })).status, 422);
  assert.doesNotMatch((await request('index.php?collection=news')).body, /Private draft/);
  assert.equal((await request(newsAdmin, { action: 'publish-entry', version: '0', title: 'Published story', body: 'Public content' })).status, 303);
  const news = await request('index.php?collection=news');
  assert.match(news.body, /Published story/);
  const collectionLayout = JSON.stringify({ rows: [{ id: 'r', columns: [{ id: 'c', width: 100, blocks: [
    { id: 'list', type: 'core/collection-list', version: 1, attributes: { collection: 'news', heading: 'Latest news' } },
  ] }] }] });
  const collectionPage = await request(admin, { action: 'publish', version: '0', title: 'News index', slug: 'news-index', layout: collectionLayout });
  assert.equal(collectionPage.status, 303);
  const collectionMarkup = (await request('index.php?page=news-index')).body;
  assert.match(collectionMarkup, /Latest news[\s\S]*Published story/);
  assert.doesNotMatch(collectionMarkup, /Private draft/);
  const entryUrl = news.body.match(/href="([^"]*entry=[a-f0-9]{32})"/)[1].replaceAll('&amp;', '&');
  const newsEntryId = new URL(entryUrl, base).searchParams.get('entry');
  assert.match((await request(entryUrl)).body, /Public content/);
  assert.match((await request('index.php?search=Public%20content')).body, /Published story/);
  assert.doesNotMatch((await request('index.php?search=Private%20draft')).body, /Private draft<\/a>/);
  assert.equal((await request(newsAdmin, { action: 'save-entry', id: newsEntryId, version: '1', title: 'Edited draft', body: 'Private update' })).status, 303);
  assert.equal((await request(newsAdmin, { action: 'publish-entry', id: newsEntryId, version: '1', title: 'Stale', body: 'Stale' })).status, 422);
  assert.match((await request(entryUrl)).body, /Public content/);
  assert.doesNotMatch((await request(entryUrl)).body, /Private update/);
  const collectionPreview = 'index.php?route=collection-preview&collection=news&entry=' + newsEntryId;
  assert.equal((await request(collectionPreview, undefined, true)).status, 403);
  assert.match((await request(collectionPreview)).body, /Private update/);
  const revisionPage = await request(newsAdmin);
  assert.match(revisionPage.body, /Restore as draft/);
  const revisionId = 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa';
  assert.equal((await request(newsAdmin, { action: 'save-entry', id: revisionId, version: '0', title: 'First revision', body: 'Original' })).status, 303);
  assert.equal((await request(newsAdmin, { action: 'publish-entry', id: revisionId, version: '1', title: 'Second revision', body: 'Published version' })).status, 303);
  assert.equal((await request(newsAdmin, { action: 'restore-entry', id: revisionId, version: '1', revision: '1' })).status, 422);
  assert.equal((await request(newsAdmin, { action: 'restore-entry', id: revisionId, version: '2', revision: '1' })).status, 303);
  assert.match((await request('index.php?route=collection-preview&collection=news&entry=' + revisionId)).body, /Original/);
  assert.match((await request('index.php?collection=news&entry=' + revisionId)).body, /Published version/);
  const postCarouselLayout = JSON.stringify({ rows: [{ id: 'post-row', columns: [{ id: 'post-column', width: 100, blocks: [
    { id: 'posts', type: 'core/post-carousel', version: 1, attributes: { collection: 'news', label: 'News carousel', limit: 5 } },
  ] }] }] });
  const postCarouselForm = { title: 'News carousel page', slug: 'news-carousel', version: '0', layout: postCarouselLayout, action: 'publish' };
  assert.equal((await request(admin, postCarouselForm, true)).status, 403);
  const postCarouselPage = await request(admin, postCarouselForm);
  assert.equal(postCarouselPage.status, 303);
  const carouselPublic = (await request('index.php?page=news-carousel')).body;
  assert.match(carouselPublic, /aria-label="News carousel"/);
  assert.match(carouselPublic, /Published story[\s\S]*Public content[\s\S]*Second revision/);
  assert.doesNotMatch(carouselPublic, /Private draft|Private update|Original/);
  assert.match(carouselPublic, /widget-slider\.js/);
  assert.equal((await request(collectionPreview)).robots, 'noindex, nofollow');
  assert.doesNotMatch((await request('index.php?search=Private%20update')).body, /Published story/);
  assert.equal((await request(newsAdmin, { action: 'unpublish-entry', id: newsEntryId, version: '1' })).status, 422);
  assert.equal((await request(newsAdmin, { action: 'delete-entry', id: newsEntryId, version: '2' })).status, 422);
  assert.equal((await request(newsAdmin, { action: 'unpublish-entry', id: newsEntryId, version: '2' })).status, 303);
  assert.equal((await request(entryUrl)).status, 404);
  assert.doesNotMatch((await request('index.php?page=news-carousel')).body, /Published story|Public content/);
  assert.doesNotMatch((await request('index.php?search=Public%20content')).body, /Published story/);
  assert.equal((await request(newsAdmin, { action: 'publish-entry', id: newsEntryId, version: '3', title: 'Published story', body: 'Public content' })).status, 303);
  assert.equal((await request(newsAdmin, { action: 'save-entry', id: newsEntryId, version: '4', title: 'Edited draft', body: 'Private update' })).status, 303);
  assert.match(editor.body, /New page/);
  assert.match(editor.body, /Page template <select name="template">/);
  const templateForm = { title: 'Campaign', slug: 'campaign', action: 'publish', version: '0' };
  assert.equal((await request(admin, { ...templateForm, template: '../other' })).status, 422);
  const campaign = await request(admin, templateForm);
  assert.equal(campaign.status, 303);
  assert.equal(editor.robots, 'noindex, nofollow');
  assert.equal((await request(campaign.location.replace('route=admin','route=preview'))).robots, 'noindex, nofollow');
  assert.equal((await request(campaign.location, { ...templateForm, version: '1', indexing: 'invalid' })).status, 422);
  for (const canonical of ['/relative', 'https://user@example.test/path', 'https://example.test/#section', 'ftp://example.test/']) {
    assert.equal((await request(campaign.location, { ...templateForm, version: '1', canonical })).status, 422);
  }
  const canonical = 'https://example.test/campaign?a=1&b=2';
  const canonicalLink = '<link rel="canonical" href="https://example.test/campaign?a=1&amp;b=2">';
  const sharingImage = 'https://example.test/campaign.jpg';
  assert.equal((await request(campaign.location, { ...templateForm, version: '1', sharingImage: '/relative.jpg' })).status, 422);
  assert.equal((await request(campaign.location, { ...templateForm, action: 'save', version: '1', template: 'full-width', indexing: 'exclude', canonical, sharingImage })).status, 303);
  const imageTag = '<meta property="og:image" content="' + sharingImage + '">';
  assert.ok((await request(campaign.location.replace('route=admin','route=preview'))).body.includes(imageTag));
  assert.ok(!(await request('index.php?page=campaign')).body.includes(imageTag));
  assert.ok((await request(campaign.location.replace('route=admin','route=preview'))).body.includes(canonicalLink));
  assert.doesNotMatch((await request('index.php?page=campaign')).body, /rel="canonical"/);
  assert.equal((await request('index.php?page=campaign')).robots, null);
  assert.match((await request(campaign.location.replace('route=admin','route=preview'))).body, /class="page-full-width"/);
  assert.match((await request('index.php?page=campaign')).body, /aria-label="Site navigation"/);
  assert.equal((await request(campaign.location, { ...templateForm, version: '2' })).status, 303);
  assert.equal((await request('index.php?page=campaign')).robots, 'noindex');
  assert.doesNotMatch((await request('index.php?search=Campaign')).body, /href="\.\/index.php\?page=campaign"/);
  assert.ok((await request('index.php?page=campaign')).body.includes(canonicalLink));
  const shared = (await request('index.php?page=campaign')).body;
  const structured = markup => JSON.parse(markup.match(/<script type="application\/ld\+json">([^<]*)<\/script>/)[1]);
  assert.deepEqual(structured(shared), {
    '@context': 'https://schema.org', '@type': 'WebPage', name: 'Campaign', url: canonical, image: sharingImage,
  });
  assert.doesNotMatch(editor.body, /application\/ld\+json/);
  assert.doesNotMatch((await request('index.php?page=missing-structured-page')).body, /application\/ld\+json/);
  const hostileTitle = 'Example </script> title';
  const structuredDraft = await request(campaign.location, { ...templateForm, action: 'save', version: '3', seoTitle: hostileTitle });
  assert.equal(structuredDraft.status, 303);
  assert.equal(structured((await request(campaign.location.replace('route=admin','route=preview'))).body).name, hostileTitle);
  assert.equal(structured((await request('index.php?page=campaign')).body).name, 'Campaign');
  const set404 = { action: 'set-404', version: '4' };
  assert.equal((await request(campaign.location, { ...set404, csrf: 'bad' })).status, 403);
  assert.equal((await request(campaign.location, set404)).status, 303);
  const customMissing = await request('index.php?page=absent');
  assert.equal(customMissing.status, 404);
  assert.equal(customMissing.robots, 'noindex');
  assert.match(customMissing.body, /<h1>Campaign<\/h1>/);
  assert.doesNotMatch(customMissing.body, /application\/ld\+json|rel="canonical"|Example &lt;/);
  assert.equal((await request(campaign.location, { action: 'archive', version: '4' })).status, 422);
  assert.equal((await request(campaign.location, { action: 'clear-404', version: '4' })).status, 303);
  assert.match((await request('index.php?page=absent')).body, /<h1>Page not found<\/h1>/);
  assert.ok(shared.includes(imageTag));
  assert.match(shared, /property="og:title" content="Campaign"/);
  assert.match(shared, /property="og:url" content="https:\/\/example.test\/campaign\?a=1&amp;b=2"/);
  assert.doesNotMatch((await request('index.php?page=campaign')).body, /aria-label="Site navigation"/);
  assert.match(editor.body, /id="layout-editor"/);
  assert.match(editor.body, /sortable-1\.15\.6\.min\.js/);
  const sortable = await request('assets/vendor/sortable-1.15.6.min.js');
  assert.equal(sortable.status, 200);
  assert.match(sortable.body, /Sortable 1\.15\.6/);
  assert.match(editor.body, /core\/heading/);
  const searchWidgetLayout = JSON.stringify({ rows: [{ id: 'searchrow', columns: [{ id: 'searchcolumn', width: 100, blocks: [
    { id: 'searchwidget', type: 'core/search', version: 1, attributes: { label: 'Find pages', button: 'Go' } },
  ] }] }] });
  const searchWidget = await request(admin, { title: 'Search page', slug: 'search-page', version: '0', action: 'publish', layout: searchWidgetLayout });
  assert.equal(searchWidget.status, 303);
  const searchWidgetPage = await request('index.php?page=search-page');
  assert.match(searchWidgetPage.body, /<form class="widget-search" method="get" action="\.\/index.php"><label>Find pages<input type="search" name="search" maxlength="200"><\/label><button type="submit">Go<\/button>/);
  assert.match((await request('index.php?search=Welcome')).body, /Home/);
  const numericLayout = JSON.stringify({ rows: [{ id: 'numbers-row', columns: [{ id: 'numbers-col', width: 100, blocks: [
    { id: 'progress', type: 'core/progress-bar', version: 1, attributes: { label: '<Funding>', value: 75 } },
    { id: 'statistics', type: 'core/statistics', version: 1, attributes: { heading: 'Results', items: [{ label: '<Members>', value: 1234, suffix: '+' }] } },
  ] }] }] });
  const numericPage = { action: 'publish', version: '0', slug: 'numeric-page', title: 'Numbers', layout: numericLayout };
  assert.equal((await request(admin, numericPage, true)).status, 403);
  for (const value of ['-1', '101', '1.5', '"75"']) {
    assert.equal((await request(admin, { ...numericPage, layout: numericLayout.replace('"value":75', '"value":' + value) })).status, 422);
  }
  assert.equal((await request(admin, { ...numericPage, layout: numericLayout.replace('"value":1234', '"value":1000000001') })).status, 422);
  assert.equal((await request(admin, numericPage)).status, 303);
  const numericPublic = (await request('index.php?page=numeric-page')).body;
  assert.match(numericPublic, /<label>&lt;Funding&gt; <progress value="75" max="100">75%<\/progress><\/label>/);
  assert.match(numericPublic, /<dt>&lt;Members&gt;<\/dt><dd>1234\+<\/dd>/);
  const audioLayout = JSON.stringify({ rows: [{ id: 'audio-row', columns: [{ id: 'audio-col', width: 100, blocks: [
    { id: 'audio', type: 'core/audio', version: 1, attributes: { source: '/files/recording.wav', title: '<Recording>', transcript: '/files/transcript.txt', loop: 'yes', preload: 'none' } },
    { id: 'download', type: 'core/file-download', version: 1, attributes: { source: '/files/handout.pdf', label: '<Handout>' } },
  ] }] }] });
  const audioPage = { action: 'publish', version: '0', slug: 'audio-page', title: 'Audio page', layout: audioLayout };
  assert.equal((await request(admin, audioPage, true)).status, 403);
  assert.equal((await request(admin, { ...audioPage, layout: audioLayout.replace('/files/recording.wav', '//evil.test/sound.wav') })).status, 422);
  assert.equal((await request(admin, { ...audioPage, layout: audioLayout.replace('/files/handout.pdf', '/files/%2e%2e/secret') })).status, 422);
  assert.equal((await request(admin, { ...audioPage, layout: audioLayout.replace('"preload":"none"', '"preload":"invalid"') })).status, 422);
  assert.equal((await request(admin, audioPage)).status, 303);
  const audioPublic = (await request('index.php?page=audio-page')).body;
  assert.match(audioPublic, /<audio controls preload="none" aria-label="&lt;Recording&gt;" loop><source src="\/files\/recording.wav">/);
  assert.match(audioPublic, /href="\/files\/transcript.txt">Transcript/);
  assert.match(audioPublic, /href="\/files\/handout.pdf" download>&lt;Handout&gt;/);
  const videoBlock = { id: 'film', type: 'core/video', version: 1, attributes: {
    source: '/films/tour.mp4', captions: '/films/tour.vtt', title: 'Campus tour', loop: 'yes',
  } };
  const film = { action: 'publish', version: '0', slug: 'tour-film', title: 'Tour film',
    layout: JSON.stringify({ rows: [{ id: 'r', columns: [{ id: 'c', width: 100, blocks: [videoBlock] }] }] }) };
  assert.equal((await request(admin, { ...film, layout: film.layout.replace('/films/tour.mp4', '//other.test/tour.mp4') })).status, 422);
  assert.equal((await request(admin, { ...film, layout: film.layout.replace('/films/tour.mp4', '//other.test/tour.mp4#fragment') })).status, 422);
  const relativeFilm = { ...film, slug: 'relative-film', layout: film.layout.replace('/films/tour.mp4', './films/tour.mp4').replace('/films/tour.vtt', './films/tour.vtt') };
  assert.equal((await request(admin, { ...film, layout: film.layout.replace('/films/tour.mp4', './%2e%2e/tour.mp4') })).status, 422);
  assert.equal((await request(admin, { ...film, layout: film.layout.replace('/films/tour.mp4', './%2e%2e%5ctour.mp4') })).status, 422);
  assert.equal((await request(admin, relativeFilm)).status, 303);
  assert.match((await request('index.php?page=relative-film')).body, /src="\.\/films\/tour.mp4"/);
  assert.equal((await request(admin, film)).status, 303);
  const videoPage = await fetch(new URL('index.php?page=tour-film', base));
  assert.match(videoPage.headers.get('content-security-policy'), /media-src 'self'/);
  assert.match(await videoPage.text(), /<video[^>]*controls[^>]* loop><source src="\/films\/tour.mp4"><track kind="captions" default src="\/films\/tour.vtt" srclang="en" label="English">/);
  const externalLayout = { rows: [{ id: 'r', columns: [{ id: 'c', width: 100, blocks: [
    { id: 'youtube', type: 'core/video', version: 1, attributes: { provider: 'youtube', videoId: 'M7lc1UVf-VE', title: '<Tour>', autoplay: 'yes', loop: 'yes' } },
    { id: 'vimeo', type: 'core/video', version: 1, attributes: { provider: 'vimeo', videoId: '76979871', vimeoHash: '913052c8ff', title: 'Vimeo tour', aspectRatio: '1:1' } },
  ] }] }] };
  const externalFilm = { ...film, slug: 'external-film', layout: JSON.stringify(externalLayout) };
  for (const [provider, id, hash] of [['youtube', 'M7lc1UVf-VE@evil', ''], ['youtube', 'short', ''], ['vimeo', '1/evil', ''], ['vimeo', '123', '../evil']]) {
    const bad = structuredClone(externalLayout);
    Object.assign(bad.rows[0].columns[0].blocks[0].attributes, { provider, videoId: id, vimeoHash: hash });
    assert.equal((await request(admin, { ...externalFilm, layout: JSON.stringify(bad) })).status, 422);
  }
  const externalPage = await request(admin, externalFilm);
  assert.equal(externalPage.status, 303);
  const externalResponse = await fetch(new URL('index.php?page=external-film', base));
  assert.match(externalResponse.headers.get('content-security-policy'), /frame-src https:\/\/www\.youtube-nocookie\.com https:\/\/player\.vimeo\.com/);
  const externalMarkup = await externalResponse.text();
  assert.match(externalMarkup, /data-title="&lt;Tour&gt;"/);
  assert.match(externalMarkup, /youtube-nocookie\.com\/embed\/M7lc1UVf-VE\?autoplay=1&amp;mute=1&amp;loop=1&amp;playlist=M7lc1UVf-VE/);
  assert.match(externalMarkup, /player\.vimeo\.com\/video\/76979871\?h=913052c8ff/);
  assert.match(externalMarkup, /href="https:\/\/vimeo\.com\/76979871\/913052c8ff"/);
  assert.doesNotMatch(externalMarkup, /<iframe/);
  assert.match(externalMarkup, /widget-external-video\.js/);
  assert.match(videoPage.headers.get('content-security-policy'), /frame-src 'none'/);
  const customDefault = JSON.parse(film.layout);
  Object.assign(customDefault.rows[0].columns[0].blocks[0].attributes, { captionLanguageTag: 'ja-JP', captionLabel: '日本語' });
  assert.equal((await request(admin, { ...film, slug: 'custom-default-caption', layout: JSON.stringify(customDefault) })).status, 303);
  assert.match((await request('index.php?page=custom-default-caption')).body, /<track kind="captions" default[^>]*srclang="ja-JP" label="日本語">/);
  customDefault.rows[0].columns[0].blocks[0].attributes.captionLanguageTag = 'invalid tag';
  assert.equal((await request(admin, { ...film, slug: 'invalid-default-caption', layout: JSON.stringify(customDefault) })).status, 422);
  const alternateLayout = JSON.parse(film.layout);
  alternateLayout.rows[0].columns[0].blocks[0].attributes.sources = [
    { path: '/films/tour.webm', mime: 'video/webm' },
  ];
  alternateLayout.rows[0].columns[0].blocks[0].attributes.captionTracks = [{ path: '/films/spanish.vtt', language: 'es' }];
  const alternateFilm = { ...film, slug: 'alternate-film', layout: JSON.stringify(alternateLayout) };
  assert.equal((await request(admin, alternateFilm)).status, 303);
  assert.match((await request('index.php?page=alternate-film')).body, /<source src="\/films\/tour.webm" type="video\/webm">/);
  assert.match((await request('index.php?page=alternate-film')).body, /<track kind="captions" src="\/films\/spanish.vtt" srclang="es" label="Spanish">/);
  alternateLayout.rows[0].columns[0].blocks[0].attributes.captionTracks[0] = {
    path: '/films/japanese.vtt', languageTag: 'ja-JP', label: '日本語',
  };
  assert.equal((await request(admin, { ...alternateFilm, slug: 'japanese-film', layout: JSON.stringify(alternateLayout) })).status, 303);
  assert.match((await request('index.php?page=japanese-film')).body, /srclang="ja-JP" label="日本語"/);
  alternateLayout.rows[0].columns[0].blocks[0].attributes.captionTracks[0].languageTag = 'bad tag';
  assert.equal((await request(admin, { ...alternateFilm, slug: 'invalid-language', layout: JSON.stringify(alternateLayout) })).status, 422);
  alternateLayout.rows[0].columns[0].blocks[0].attributes.captionTracks[0].languageTag = 'ja-JP';
  alternateLayout.rows[0].columns[0].blocks[0].attributes.sources[0].path = '//other.test/video.webm';
  assert.equal((await request(admin, { ...alternateFilm, slug: 'invalid-source', layout: JSON.stringify(alternateLayout) })).status, 422);
  const autoplayFilm = { ...film, slug: 'autoplay-film', layout: film.layout.replace('"loop":"yes"', '"loop":"yes","autoplay":"yes","preload":"none"') };
  assert.equal((await request(admin, autoplayFilm)).status, 303);
  assert.match((await request('index.php?page=autoplay-film')).body, /preload="none"[^>]* loop muted autoplay>/);
  assert.equal((await request(admin, { ...autoplayFilm, slug: 'invalid-preload', layout: autoplayFilm.layout.replace('"preload":"none"', '"preload":"invalid"') })).status, 422);
  const squareFilm = { ...film, slug: 'square-film', layout: film.layout.replace('"loop":"yes"', '"loop":"yes","aspectRatio":"1:1"') };
  assert.equal((await request(admin, squareFilm)).status, 303);
  assert.match((await request('index.php?page=square-film')).body, /class="widget-video widget-video-square"/);
  assert.equal((await request(admin, { ...squareFilm, slug: 'invalid-ratio', layout: squareFilm.layout.replace('"1:1"', '"9:17"') })).status, 422);
  assert.match(editor.body, /core\/social-links/);
  const socialLayout = JSON.stringify({ rows: [{ id: 'social-row', columns: [{ id: 'social-column', width: 100, blocks: [{
    id: 'social-widget', type: 'core/social-links', version: 1, attributes: { alignment: 'center', style: 'outline', links: [
      { network: 'Instagram', destination: 'https://example.test/studio', label: 'Follow the studio', newWindow: 'yes' },
    ] },
  }] }] }] });
  const socialPage = { version: '0', title: 'Social profiles', slug: 'social-profiles', body: '', parent: '', position: '0',
    navigationVisible: 'yes', seoTitle: '', seoDescription: '', layout: socialLayout, action: 'publish' };
  assert.equal((await request(admin, socialPage, true)).status, 403);
  assert.equal((await request(admin, { ...socialPage, layout: socialLayout.replace('Instagram', 'InvalidNetwork') })).status, 422);
  const socialSaved = await request(admin, socialPage);
  assert.equal(socialSaved.status, 303);
  const socialPublic = await request('index.php?page=social-profiles');
  assert.match(socialPublic.body, /aria-label="Follow the studio" target="_blank" rel="noopener noreferrer">Instagram<\/a>/);
  const iconLayout = JSON.stringify({ rows: [{ id: 'icon-row', columns: [{ id: 'icon-column', width: 100, blocks: [{
    id: 'icon-widget', type: 'core/icon', version: 1, attributes: { icon: 'heart', label: 'Our mission', destination: '/mission', size: 48, alignment: 'center' },
  }] }] }] });
  const iconPage = await request(admin, { version: '0', title: 'Icon catalog', slug: 'icon-catalog', body: '', parent: '',
    position: '0', navigationVisible: 'yes', seoTitle: '', seoDescription: '', layout: iconLayout, action: 'publish' });
  assert.equal(iconPage.status, 303);
  assert.match((await request('index.php?page=icon-catalog')).body,
    /href="\/mission" aria-label="Our mission"><svg[^>]+width="48"[^>]+role="img" aria-label="Our mission"/);
  const redirectsRoute = 'index.php?route=redirects';
  assert.doesNotMatch((await request(redirectsRoute, undefined, true)).body, /Manual redirects/);
  assert.match((await request(redirectsRoute)).body, /Manual redirects/);
  const iconId = new URL(iconPage.location, base).searchParams.get('id');
  const redirectForm = { action: 'save-redirect', source: 'old-campaign/summer-2024', target: iconId };
  assert.equal((await request(redirectsRoute, { ...redirectForm, csrf: 'invalid' })).status, 403);
  assert.equal((await request(redirectsRoute, { ...redirectForm, target: 'invalid' })).status, 422);
  assert.equal((await request(redirectsRoute, { ...redirectForm, source: 'home' })).status, 422);
  assert.equal((await request(redirectsRoute, { ...redirectForm, source: 'a'.repeat(501) })).status, 422);
  assert.equal((await request(redirectsRoute, redirectForm)).status, 303);
  assert.match((await request(redirectsRoute)).body, /\/old-campaign\/summer-2024[\s\S]*\/icon-catalog/);
  const manualRedirect = await request('index.php?page=old-campaign%2Fsummer-2024');
  assert.equal(manualRedirect.status, 301);
  assert.equal(manualRedirect.location, './index.php?page=icon-catalog');
  assert.equal((await request(iconPage.location, { version: '1', title: 'Icon catalog moved', slug: 'icon-catalog-renamed',
    body: '', parent: '', position: '0', navigationVisible: 'yes', seoTitle: '', seoDescription: '', layout: iconLayout, action: 'publish' })).status, 303);
  assert.equal((await request('index.php?page=old-campaign%2Fsummer-2024')).location, './index.php?page=icon-catalog-renamed');
  assert.equal((await request(iconPage.location, { action: 'unpublish', version: '2' })).status, 303);
  assert.match((await request(redirectsRoute)).body, /Destination is unpublished or unavailable/);
  assert.equal((await request('index.php?page=old-campaign%2Fsummer-2024')).status, 404);
  assert.equal((await request(redirectsRoute, { ...redirectForm, action: 'delete-redirect' })).status, 303);
  assert.equal((await request('index.php?page=old-campaign%2Fsummer-2024')).status, 404);
  const reusableRedirect = { action: 'save-redirect', source: 'reusable-path', target: '00000000000000000000000000000001' };
  assert.equal((await request(redirectsRoute, reusableRedirect)).status, 303);
  const reusedPathPage = await request(admin, { version: '0', title: 'Reused path', slug: 'reusable-path', body: 'Current page',
    parent: '', position: '0', navigationVisible: 'yes', seoTitle: '', seoDescription: '', action: 'publish' });
  assert.equal(reusedPathPage.status, 303);
  assert.match((await request('index.php?page=reusable-path')).body, /Current page/);
  assert.equal((await request(redirectsRoute, { ...reusableRedirect, action: 'delete-redirect' })).status, 303);
  const mediaRoute = 'index.php?route=media';
  assert.doesNotMatch((await request(mediaRoute, undefined, true)).body, /Upload image/);
  assert.match((await request(mediaRoute)).body, /Upload image/);
  const png = hasGd
    ? execFileSync(php, [...phpArgs, '-r', 'imagepng(imagecreatetruecolor(800, 400));'])
    : Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aR+0AAAAASUVORK5CYII=', 'base64');
  const upload = (bytes, token = csrf, fields = {}) => {
    const form = new FormData();
    form.set('csrf', token);
    form.set('action', 'upload');
    form.set('title', 'Test PNG');
    form.set('alt', 'Pixel');
    for (const [key, value] of Object.entries(fields)) form.set(key, value);
    form.set('image', new Blob([bytes], { type: 'image/png' }), 'claimed.png');
    return fetch(new URL(mediaRoute, base), { method: 'POST', body: form, headers: { cookie }, redirect: 'manual' });
  };
  const uploadLimits = { action: 'save-upload-limits', version: '0', image: '1', document: '5', audio: '5', video: '5' };
  assert.equal((await editorClient(mediaRoute, uploadLimits)).status, 403);
  assert.equal((await request(mediaRoute, { ...uploadLimits, csrf: 'bad' })).status, 403);
  assert.equal((await request(mediaRoute, { ...uploadLimits, image: '6' })).status, 422);
  assert.equal((await request(mediaRoute, uploadLimits)).status, 303);
  assert.equal((await request(mediaRoute, uploadLimits)).status, 422);
  const oversizedImage = Buffer.concat([png, Buffer.alloc(Math.max(0, 1024 * 1024 + 1 - png.length))]);
  const limitedUpload = await upload(oversizedImage);
  assert.equal(limitedUpload.status, 422);
  assert.match(await limitedUpload.text(), /configured limit for this file type is 1 MiB/);
  assert.match((await request(mediaRoute)).body, /name="image" min="1" max="5" required value="1"/);
  assert.equal((await request(mediaRoute, { ...uploadLimits, version: '1', image: '5' })).status, 303);
  assert.equal((await upload(png, 'bad')).status, 403);
  assert.equal((await upload(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>'))).status, 422);
  assert.equal((await upload(png)).status, 303);
  const mediaId = (await request(mediaRoute)).body.match(/value="\?media=([a-f0-9]{32})"/)?.[1];
  assert.ok(mediaId);
  const mediaResponse = await fetch(new URL('index.php?media=' + mediaId, base));
  assert.equal(mediaResponse.headers.get('content-type'), 'image/png');
  assert.equal(mediaResponse.headers.get('x-content-type-options'), 'nosniff');
  assert.deepEqual(Buffer.from(await mediaResponse.arrayBuffer()), png);
  const variantUrl = 'index.php?media=' + mediaId + '&width=320';
  const thumbnail = await fetch(new URL(variantUrl, base));
  assert.equal(thumbnail.status, hasGd ? 200 : 404);
  if (hasGd) {
    const scaled = Buffer.from(await thumbnail.arrayBuffer());
    assert.equal(scaled.readUInt32BE(16), 320);
    assert.equal(scaled.readUInt32BE(20), 160);
  }
  assert.equal((await request('index.php?media=invalid')).status, 404);
  assert.equal((await upload(png)).status, 303);
  const mediaIds = Array.from((await request(mediaRoute)).body.matchAll(/value="\?media=([a-f0-9]{32})"/g), match => match[1]);
  const unused = mediaIds.find(id => id !== mediaId);
  assert.ok(unused);
  const posterLayout = JSON.parse(film.layout);
  posterLayout.rows[0].columns[0].blocks[0].attributes.poster = '?media=' + unused;
  const posterPage = await request(admin, { ...film, slug: 'poster-check', action: 'save', layout: JSON.stringify(posterLayout) });
  assert.equal(posterPage.status, 303);
  assert.equal((await request(mediaRoute, { action: 'delete', id: unused, confirm: 'yes' })).status, 422);
  const layoutsRoute = 'index.php?route=layouts';
  const libraryVersion = async () => (await request(layoutsRoute)).body.match(/name="libraryVersion" value="(\d+)"/)?.[1] ?? '0';
  const posterId = new URL(posterPage.location, base).searchParams.get('id');
  const savePosterLayout = { action: 'save', page: posterId, pageVersion: '1', libraryVersion: '0', title: 'Poster layout' };
  assert.doesNotMatch((await request(layoutsRoute, undefined, true)).body, /Poster layout/);
  assert.equal((await request(layoutsRoute, { ...savePosterLayout, csrf: 'bad' })).status, 403);
  assert.equal((await request(layoutsRoute, { ...savePosterLayout, pageVersion: '0' })).status, 422);
  assert.equal((await request(layoutsRoute, { ...savePosterLayout, title: 'x'.repeat(201) })).status, 422);
  assert.equal((await request(layoutsRoute, savePosterLayout)).status, 303);
  const posterLibrary = await request(layoutsRoute);
  const posterLayoutId = posterLibrary.body.match(/name="id" value="([a-f0-9]{32})"/)[1];
  assert.equal((await request(layoutsRoute + '&load=' + posterLayoutId)).status, 200);
  assert.doesNotMatch((await request(layoutsRoute + '&load=' + posterLayoutId, undefined, true)).body, new RegExp(unused));
  assert.equal((await request(posterPage.location, { action: 'delete', version: '1', confirm: 'yes' })).status, 303);
  assert.match((await request(mediaRoute)).body, /In use by 1 reusable layout/);
  assert.equal((await request(mediaRoute, { action: 'delete', id: unused, confirm: 'yes' })).status, 422);
  assert.equal((await request(layoutsRoute, { action: 'delete', id: posterLayoutId, libraryVersion: '1' })).status, 422);
  assert.equal((await request(layoutsRoute, { action: 'delete', id: posterLayoutId, libraryVersion: '0', confirm: 'yes' })).status, 422);
  assert.equal((await request(layoutsRoute, { action: 'delete', id: posterLayoutId, libraryVersion: '1', confirm: 'yes' })).status, 303);
  assert.equal((await request(mediaRoute, { action: 'delete', id: unused })).status, 422);
  assert.equal((await request(mediaRoute, { action: 'delete', id: unused, confirm: 'yes' })).status, 303);
  assert.equal((await request('index.php?media=' + unused)).status, 404);
  assert.equal((await upload(png)).status, 303);
  const historicalMedia = Array.from((await request(mediaRoute)).body.matchAll(/value="\?media=([a-f0-9]{32})"/g),
    match => match[1]).find(id => id !== mediaId);
  assert.ok(historicalMedia);
  const historyForm = { title: 'Media history', slug: 'media-history', version: '0', body: '?media=' + historicalMedia };
  const historyPage = await request(admin, { ...historyForm, action: 'save' });
  assert.equal(historyPage.status, 303);
  assert.equal((await request(historyPage.location, { ...historyForm, action: 'save', version: '1', body: '' })).status, 303);
  assert.equal((await request(mediaRoute, { action: 'delete', id: historicalMedia, confirm: 'yes' })).status, 422);
  assert.equal((await request(historyPage.location, { action: 'delete', version: '2', confirm: 'yes' })).status, 303);
  assert.equal((await request(mediaRoute, { action: 'delete', id: historicalMedia, confirm: 'yes' })).status, 303);
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 100 100] >>',
  ];
  let pdfText = '%PDF-1.4\n';
  const offsets = [0];
  for (const [index, object] of objects.entries()) {
    offsets.push(Buffer.byteLength(pdfText));
    pdfText += `${index + 1} 0 obj\n${object}\nendobj\n`;
  }
  const xref = Buffer.byteLength(pdfText);
  pdfText += `xref\n0 ${offsets.length}\n0000000000 65535 f \n`;
  for (const offset of offsets.slice(1)) pdfText += `${String(offset).padStart(10, '0')} 00000 n \n`;
  pdfText += `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  const pdf = Buffer.from(pdfText);
  const uploadPdf = (bytes, token = csrf) => {
    const form = new FormData();
    form.set('csrf', token); form.set('action', 'upload-document'); form.set('title', 'Meeting handout');
    form.set('document', new Blob([bytes], { type: 'application/pdf' }), 'handout.pdf');
    return fetch(new URL(mediaRoute, base), { method: 'POST', body: form, headers: { cookie }, redirect: 'manual' });
  };
  assert.equal((await viewerClient(mediaRoute, { action: 'upload-document', title: 'Forbidden' })).status, 403);
  assert.equal((await uploadPdf(pdf, 'bad')).status, 403);
  assert.equal((await uploadPdf(Buffer.from('<script>alert(1)</script>'))).status, 422);
  assert.equal((await uploadPdf(pdf)).status, 303);
  const pdfMarkup = (await request(mediaRoute)).body;
  const pdfId = pdfMarkup.match(/<h3>Meeting handout<\/h3>[\s\S]*?value="\?media=([a-f0-9]{32})"/)?.[1];
  assert.ok(pdfId);
  const pdfResponse = await fetch(new URL('index.php?media=' + pdfId, base));
  assert.equal(pdfResponse.headers.get('content-type'), 'application/pdf');
  assert.match(pdfResponse.headers.get('content-disposition'), /^attachment/);
  assert.equal(pdfResponse.headers.get('x-content-type-options'), 'nosniff');
  assert.deepEqual(Buffer.from(await pdfResponse.arrayBuffer()), pdf);
  const managedLayout = JSON.stringify({ rows: [{ id: 'file-row', columns: [{ id: 'file-col', width: 100, blocks: [
    { id: 'file', type: 'core/file-download', version: 1, attributes: { source: '?media=' + pdfId, label: 'Handout' } },
  ] }] }] });
  assert.equal((await request(admin, { action: 'publish', version: '0', title: 'Handout', slug: 'handout', layout: managedLayout })).status, 303);
  assert.match((await request('index.php?page=handout')).body, new RegExp('href="\\?media=' + pdfId + '" download'));
  assert.equal((await request(mediaRoute, { action: 'delete', id: pdfId, confirm: 'yes' })).status, 422);
  const managedWav = Buffer.alloc(44 + 16000);
  managedWav.write('RIFF', 0); managedWav.writeUInt32LE(managedWav.length - 8, 4); managedWav.write('WAVEfmt ', 8);
  managedWav.writeUInt32LE(16, 16); managedWav.writeUInt16LE(1, 20); managedWav.writeUInt16LE(1, 22);
  managedWav.writeUInt32LE(8000, 24); managedWav.writeUInt32LE(16000, 28); managedWav.writeUInt16LE(2, 32);
  managedWav.writeUInt16LE(16, 34); managedWav.write('data', 36); managedWav.writeUInt32LE(16000, 40);
  const uploadAudio = (bytes, token = csrf) => {
    const form = new FormData();
    form.set('csrf', token); form.set('action', 'upload-audio'); form.set('title', 'Recorded address');
    form.set('audio', new Blob([bytes], { type: 'audio/wav' }), 'recording.wav');
    return fetch(new URL(mediaRoute, base), { method: 'POST', body: form, headers: { cookie }, redirect: 'manual' });
  };
  assert.equal((await viewerClient(mediaRoute, { action: 'upload-audio', title: 'Forbidden' })).status, 403);
  assert.equal((await uploadAudio(managedWav, 'bad')).status, 403);
  assert.equal((await uploadAudio(managedWav.subarray(0, 100))).status, 422);
  const badFormat = Buffer.from(managedWav); badFormat.writeUInt16LE(3, 20);
  assert.equal((await uploadAudio(badFormat)).status, 422);
  assert.equal((await uploadAudio(managedWav)).status, 303);
  const audioMarkup = (await request(mediaRoute)).body;
  const audioId = audioMarkup.match(/<h3>Recorded address<\/h3>[\s\S]*?value="\?media=([a-f0-9]{32})"/)?.[1];
  assert.ok(audioId);
  const managedAudioResponse = await fetch(new URL('index.php?media=' + audioId, base));
  assert.equal(managedAudioResponse.headers.get('content-type'), 'audio/wav');
  assert.equal(managedAudioResponse.headers.get('x-content-type-options'), 'nosniff');
  assert.deepEqual(Buffer.from(await managedAudioResponse.arrayBuffer()), managedWav);
  const audioUrl = new URL('index.php?media=' + audioId, base);
  for (const [range, start, end] of [['bytes=10-29', 10, 29], ['bytes=100-', 100, managedWav.length - 1],
    ['bytes=-12', managedWav.length - 12, managedWav.length - 1], ['bytes=0-9999999999999999999999999', 0, managedWav.length - 1],
    ['bytes=-9999999999999999999999999', 0, managedWav.length - 1]]) {
    const response = await fetch(audioUrl, { headers: { Range: range } });
    assert.equal(response.status, 206);
    assert.equal(response.headers.get('accept-ranges'), 'bytes');
    assert.equal(response.headers.get('content-range'), `bytes ${start}-${end}/${managedWav.length}`);
    assert.equal(Number(response.headers.get('content-length')), end - start + 1);
    assert.deepEqual(Buffer.from(await response.arrayBuffer()), managedWav.subarray(start, end + 1));
  }
  for (const range of ['bytes=999999999999999999999999-', 'bytes=12-11', 'bytes=-0']) {
    const response = await fetch(audioUrl, { headers: { Range: range } });
    assert.equal(response.status, 416);
    assert.equal(response.headers.get('content-range'), `bytes */${managedWav.length}`);
    assert.equal((await response.arrayBuffer()).byteLength, 0);
  }
  for (const range of ['bytes=0-1,3-4', 'units=0-1', 'bytes=-']) {
    const response = await fetch(audioUrl, { headers: { Range: range } });
    assert.equal(response.status, 200);
    assert.deepEqual(Buffer.from(await response.arrayBuffer()), managedWav);
  }
  const conditionalRange = await fetch(audioUrl, { headers: { Range: 'bytes=0-4', 'If-Range': '"unknown"' } });
  assert.equal(conditionalRange.status, 200);
  assert.equal((await conditionalRange.arrayBuffer()).byteLength, managedWav.length);
  const headRange = await fetch(audioUrl, { method: 'HEAD', headers: { Range: 'bytes=0-4' } });
  assert.equal(headRange.status, 200);
  assert.equal(Number(headRange.headers.get('content-length')), managedWav.length);
  assert.equal((await headRange.arrayBuffer()).byteLength, 0);
  const pdfRange = await fetch(new URL('index.php?media=' + pdfId, base), { headers: { Range: 'bytes=0-7' } });
  assert.equal(pdfRange.status, 206);
  assert.match(pdfRange.headers.get('content-disposition'), /^attachment/);
  assert.deepEqual(Buffer.from(await pdfRange.arrayBuffer()), pdf.subarray(0, 8));
  const managedAudioLayout = audioLayout.replace('/files/recording.wav', '?media=' + audioId);
  assert.equal((await request(admin, { ...audioPage, slug: 'managed-audio', layout: managedAudioLayout })).status, 303);
  assert.match((await request('index.php?page=managed-audio')).body, new RegExp('src="\\?media=' + audioId + '"'));
  assert.equal((await request(mediaRoute, { action: 'delete', id: audioId, confirm: 'yes' })).status, 422);
  // Generated with FFmpeg from a 440 Hz sine wave and encoded with libmp3lame.
  const managedMp3 = await readFile(new URL('./fixtures/playback.mp3', import.meta.url));
  const uploadMp3 = (bytes, name = 'orientation.mp3', type = 'audio/mpeg') => {
    const form = new FormData();
    form.set('csrf', csrf);
    form.set('action', 'upload-audio');
    form.set('title', 'MP3 orientation recording');
    form.set('audio', new Blob([bytes], { type }), name);
    return fetch(new URL(mediaRoute, base), { method: 'POST', body: form, headers: { cookie }, redirect: 'manual' });
  };
  let mp3Url;
  assert.equal((await uploadMp3(Buffer.from('49443303000000000000', 'hex'))).status, 422);
  if (hasFileinfo) {
    assert.equal((await uploadMp3(managedMp3, 'mislabelled.wav', 'audio/wav')).status, 303);
    const audioLibrary = (await request(mediaRoute)).body;
    const mp3Id = audioLibrary.match(/<h3>MP3 orientation recording<\/h3>[\s\S]*?value="\?media=([a-f0-9]{32})"/)?.[1];
    assert.ok(mp3Id);
    mp3Url = new URL('index.php?media=' + mp3Id, base);
    const mp3Range = await fetch(mp3Url, { headers: { Range: 'bytes=0-63' } });
    assert.equal(mp3Range.status, 206);
    assert.equal(mp3Range.headers.get('content-type'), 'audio/mpeg');
    assert.equal(mp3Range.headers.get('x-content-type-options'), 'nosniff');
    assert.deepEqual(Buffer.from(await mp3Range.arrayBuffer()), managedMp3.subarray(0, 64));
    const mp3Layout = audioLayout.replace('/files/recording.wav', '?media=' + mp3Id);
    assert.equal((await request(admin, { ...audioPage, slug: 'managed-mp3', layout: mp3Layout })).status, 303);
    assert.equal((await request(mediaRoute, { action: 'delete', id: mp3Id, confirm: 'yes' })).status, 422);
  } else {
    assert.equal((await uploadMp3(managedMp3)).status, 422);
  }
  const managedWebm = await readFile(new URL('./fixtures/playback.webm', import.meta.url));
  const uploadVideo = (bytes, token = csrf) => {
    const form = new FormData();
    form.set('csrf', token); form.set('action', 'upload-video'); form.set('title', 'Campus recording');
    form.set('video', new Blob([bytes], { type: 'video/webm' }), 'recording.webm');
    return fetch(new URL(mediaRoute, base), { method: 'POST', body: form, headers: { cookie }, redirect: 'manual' });
  };
  assert.equal((await viewerClient(mediaRoute, { action: 'upload-video', title: 'Forbidden' })).status, 403);
  assert.equal((await uploadVideo(managedWebm, 'bad')).status, 403);
  assert.equal((await uploadVideo(Buffer.from('<script>alert(1)</script>'))).status, 422);
  assert.equal((await uploadVideo(managedWebm.subarray(0, 24))).status, 422);
  const invalidWebm = Buffer.from(managedWebm);
  invalidWebm[invalidWebm.indexOf(Buffer.from('webm'))] = 0x78;
  assert.equal((await uploadVideo(invalidWebm)).status, 422);
  assert.equal((await uploadVideo(managedWebm)).status, 303);
  const videoMarkup = (await request(mediaRoute)).body;
  const videoId = videoMarkup.match(/<h3>Campus recording<\/h3>[\s\S]*?value="\?media=([a-f0-9]{32})"/)?.[1];
  assert.ok(videoId);
  const videoResponse = await fetch(new URL('index.php?media=' + videoId, base));
  assert.equal(videoResponse.headers.get('content-type'), 'video/webm');
  assert.equal(videoResponse.headers.get('x-content-type-options'), 'nosniff');
  assert.deepEqual(Buffer.from(await videoResponse.arrayBuffer()), managedWebm);
  const videoRange = await fetch(new URL('index.php?media=' + videoId, base), { headers: { Range: 'bytes=0-15' } });
  assert.equal(videoRange.status, 206);
  assert.deepEqual(Buffer.from(await videoRange.arrayBuffer()), managedWebm.subarray(0, 16));
  assert.equal((await request(admin, { ...film, slug: 'invalid-video-kind', layout: film.layout.replace('/films/tour.mp4', '?media=' + pdfId) })).status, 422);
  const managedVideoLayout = film.layout.replace('/films/tour.mp4', '?media=' + videoId);
  const managedVideoPage = await request(admin, { ...film, slug: 'managed-video', layout: managedVideoLayout });
  assert.equal(managedVideoPage.status, 303);
  assert.match((await request('index.php?page=managed-video')).body, new RegExp('src="\\?media=' + videoId + '"'));
  assert.equal((await request(mediaRoute, { action: 'delete', id: videoId, confirm: 'yes' })).status, 422);
  const managedAdditional = JSON.parse(film.layout);
  managedAdditional.rows[0].columns[0].blocks[0].attributes.sources = [{ path: '?media=' + videoId, mime: 'video/mp4' }];
  assert.equal((await request(admin, { ...film, slug: 'bad-managed-format', layout: JSON.stringify(managedAdditional) })).status, 422);
  managedAdditional.rows[0].columns[0].blocks[0].attributes.sources[0].mime = 'video/webm';
  assert.equal((await request(admin, { ...film, slug: 'managed-additional', layout: JSON.stringify(managedAdditional) })).status, 303);
  // Generated with FFmpeg using a green color source and libx264. The second fixture has AAC audio only.
  const managedMp4 = await readFile(new URL('./fixtures/playback.mp4', import.meta.url));
  const audioOnlyMp4 = await readFile(new URL('./fixtures/audio-only.mp4', import.meta.url));
  const uploadMp4 = (bytes, token = csrf) => {
    const form = new FormData();
    form.set('csrf', token);
    form.set('action', 'upload-video');
    form.set('title', 'MP4 campus video');
    form.set('video', new Blob([bytes], { type: 'video/mp4' }), 'campus.mp4');
    return fetch(new URL(mediaRoute, base), { method: 'POST', body: form, headers: { cookie }, redirect: 'manual' });
  };
  assert.equal((await uploadMp4(managedMp4, 'bad')).status, 403);
  assert.equal((await uploadMp4(audioOnlyMp4)).status, 422);
  assert.equal((await uploadMp4(managedMp4.subarray(0, managedMp4.length - 1))).status, 422);
  let mp4Id;
  if (hasFileinfo) {
    assert.equal((await uploadMp4(managedMp4)).status, 303);
    const media = (await request(mediaRoute)).body;
    mp4Id = media.match(/<h3>MP4 campus video<\/h3>[\s\S]*?value="\?media=([a-f0-9]{32})"/)?.[1];
    assert.ok(mp4Id);
    const mp4Range = await fetch(new URL('index.php?media=' + mp4Id, base), { headers: { Range: 'bytes=0-31' } });
    assert.equal(mp4Range.status, 206);
    assert.equal(mp4Range.headers.get('content-type'), 'video/mp4');
    assert.equal(mp4Range.headers.get('x-content-type-options'), 'nosniff');
    assert.deepEqual(Buffer.from(await mp4Range.arrayBuffer()), managedMp4.subarray(0, 32));
    const layout = JSON.parse(film.layout);
    const attributes = layout.rows[0].columns[0].blocks[0].attributes;
    attributes.source = '';
    attributes.sources = [{ path: '?media=' + mp4Id, mime: 'video/webm' }];
    assert.equal((await request(admin, { ...film, slug: 'managed-mp4', layout: JSON.stringify(layout) })).status, 422);
    attributes.sources[0].mime = 'video/mp4';
    assert.equal((await request(admin, { ...film, slug: 'managed-mp4', layout: JSON.stringify(layout) })).status, 303);
    assert.ok((await request('index.php?page=managed-mp4')).body.includes('<source src="?media=' + mp4Id + '" type="video/mp4">'));
    assert.equal((await request(mediaRoute, { action: 'delete', id: mp4Id, confirm: 'yes' })).status, 422);
  } else {
    assert.equal((await uploadMp4(managedMp4)).status, 422);
  }
  const beforeAvatar = new Set(Array.from((await request(mediaRoute)).body.matchAll(/value="\?media=([a-f0-9]{32})"/g), match => match[1]));
  assert.equal((await upload(png)).status, 303);
  const authorAvatarId = Array.from((await request(mediaRoute)).body.matchAll(/value="\?media=([a-f0-9]{32})"/g), match => match[1]).find(id => !beforeAvatar.has(id));
  assert.ok(authorAvatarId);
  const authorProfileRoute = 'index.php?route=account';
  assert.match((await authorClient(authorProfileRoute)).body, /Author profile/);
  assert.equal((await viewerClient(authorProfileRoute, { action: 'save-profile', profileVersion: '0' })).status, 403);
  const profile = { action: 'save-profile', profileVersion: '0', displayName: 'Author <A>', bio: 'A <private> biography', website: 'https://example.test/author', avatar: '?media=' + authorAvatarId };
  assert.equal((await authorClient(authorProfileRoute, { ...profile, csrf: 'bad' })).status, 403);
  assert.equal((await authorClient(authorProfileRoute, { ...profile, website: 'javascript:alert(1)' })).status, 422);
  assert.equal((await authorClient(authorProfileRoute, { ...profile, avatar: '?media=' + pdfId })).status, 422);
  assert.equal((await authorClient(authorProfileRoute, profile)).status, 303);
  assert.equal((await request(mediaRoute, { action: 'delete', id: authorAvatarId, confirm: 'yes' })).status, 422);
  assert.equal((await request(usersRoute, { action: 'update', version: '10', username: 'author1', role: 'author' })).status, 422);
  const authorBoxLayout = JSON.stringify({ rows: [{ id: 'author-row', columns: [{ id: 'author-column', width: 100, blocks: [
    { id: 'author-box', type: 'core/author-box', version: 1, attributes: {} },
  ] }] }] });
  assert.equal((await editorClient(authorPage.location, { action: 'publish', version: '2', title: 'Author draft', slug: 'author-draft', body: 'Edited privately', layout: authorBoxLayout })).status, 303);
  assert.doesNotMatch((await request('index.php?page=author-draft')).body, /Author &lt;A&gt;|private&gt; biography/);
  assert.equal((await authorClient(authorProfileRoute, { ...profile, profileVersion: '1', public: 'yes' })).status, 303);
  assert.equal((await authorClient(authorProfileRoute, { ...profile, profileVersion: '1', public: 'yes' })).status, 422);
  const authorPublic = (await request('index.php?page=author-draft')).body;
  assert.match(authorPublic, /<aside class="widget-author-box" aria-label="Author">/);
  assert.match(authorPublic, /Author &lt;A&gt;/);
  assert.match(authorPublic, /A &lt;private&gt; biography/);
  assert.match(authorPublic, /href="https:\/\/example\.test\/author"/);
  assert.match(authorPublic, new RegExp('<img src="\\?media=' + authorAvatarId + '" alt=""'));
  assert.equal((await request(mediaRoute, { action: 'delete', id: authorAvatarId, confirm: 'yes' })).status, 422);
  assert.match((await request(mediaRoute)).body, /In use by an author profile/);

  const beforeGalleryImages = new Set(Array.from((await request(mediaRoute)).body.matchAll(/value="\?media=([a-f0-9]{32})"/g), match => match[1]));
  assert.equal((await upload(png)).status, 303);
  const galleryImageId = Array.from((await request(mediaRoute)).body.matchAll(/value="\?media=([a-f0-9]{32})"/g), match => match[1]).find(id => !beforeGalleryImages.has(id));
  assert.ok(galleryImageId);
  assert.equal((await request(collectionsAdmin, { action: 'create', slug: 'gallery-entries', title: 'Gallery entries' })).status, 303);
  const galleryAdmin = collectionsAdmin + '&collection=gallery-entries';
  assert.equal((await request(galleryAdmin, { action: 'add-field', version: '1', fieldKey: 'photo', fieldLabel: 'Photo', fieldType: 'image' })).status, 303);
  const galleryEntryId = '99999999999999999999999999999999';
  const galleryEntryUrl = 'index.php?collection=gallery-entries&entry=' + galleryEntryId;
  const galleryPreview = 'index.php?route=collection-preview&collection=gallery-entries&entry=' + galleryEntryId;
  const galleryEntry = { action: 'publish-entry', id: galleryEntryId, version: '0', fieldVersion: '1', title: 'Gallery item', body: '', 'fields[photo]': '?media=' + galleryImageId };
  assert.equal((await request(galleryAdmin, galleryEntry, true)).status, 403);
  assert.equal((await request(galleryAdmin, { ...galleryEntry, 'fields[photo]': '?media=' + pdfId })).status, 422);
  assert.equal((await request(galleryAdmin, { ...galleryEntry, 'fields[photo]': '?media=00000000000000000000000000000000' })).status, 422);
  assert.equal((await request(galleryAdmin, galleryEntry)).status, 303);
  assert.match((await request(galleryEntryUrl)).body, new RegExp('<img src="\\?media=' + galleryImageId + '" alt="Pixel"'));
  assert.equal((await request(mediaRoute, { action: 'delete', id: galleryImageId, confirm: 'yes' })).status, 422);
  assert.match((await request(mediaRoute)).body, /In use by 1 collection entry or their saved revisions/);
  assert.equal((await request(galleryAdmin, { ...galleryEntry, action: 'save-entry', version: '1', 'fields[photo]': '' })).status, 303);
  assert.doesNotMatch((await request(galleryPreview)).body, new RegExp('\\?media=' + galleryImageId));
  assert.match((await request(galleryEntryUrl)).body, new RegExp('\\?media=' + galleryImageId));
  assert.equal((await request(mediaRoute, { action: 'delete', id: galleryImageId, confirm: 'yes' })).status, 422);
  assert.equal((await request(galleryAdmin, { action: 'unpublish-entry', id: galleryEntryId, version: '2' })).status, 303);
  assert.equal((await request(mediaRoute, { action: 'delete', id: galleryImageId, confirm: 'yes' })).status, 422);
  assert.equal((await request(galleryAdmin, { ...galleryEntry, version: '3' })).status, 303);

  const galleryWidgetsLayout = JSON.stringify({ rows: [{ id: 'gallery-row', columns: [{ id: 'gallery-col', width: 100, blocks: [
    { id: 'gallery-blog', type: 'core/blog', version: 1, attributes: { collection: 'gallery-entries', imageField: 'photo' } },
    { id: 'gallery-recent', type: 'core/recent-posts', version: 1, attributes: { collection: 'gallery-entries', imageField: 'photo' } },
    { id: 'gallery-carousel', type: 'core/post-carousel', version: 1, attributes: { collection: 'gallery-entries', imageField: 'photo' } },
    { id: 'gallery-invalid', type: 'core/blog', version: 1, attributes: { collection: 'gallery-entries', imageField: 'missing', heading: 'Missing field' } },
  ] }] }] });
  const galleryPageForm = { action: 'publish', version: '0', title: 'Gallery widgets', slug: 'gallery-widgets', layout: galleryWidgetsLayout };
  assert.equal((await request(admin, galleryPageForm, true)).status, 403);
  assert.equal((await request(admin, { ...galleryPageForm, layout: galleryWidgetsLayout.replace('"imageField":"photo"', '"imageField":"' + 'x'.repeat(65) + '"') })).status, 422);
  const galleryWidgetsPage = await request(admin, galleryPageForm);
  assert.equal(galleryWidgetsPage.status, 303);
  assert.equal((await request(galleryAdmin, { ...galleryEntry, action: 'save-entry', version: '4', title: 'Private gallery edit', 'fields[photo]': '' })).status, 303);
  assert.equal((await request(galleryAdmin, { ...galleryEntry, action: 'save-entry', id: '88888888888888888888888888888888', title: 'Draft only gallery', 'fields[photo]': '?media=' + galleryImageId })).status, 303);
  const galleryWidgetsPublic = (await request('index.php?page=gallery-widgets')).body;
  assert.equal((galleryWidgetsPublic.match(new RegExp('<img src="\\?media=' + galleryImageId + '" alt="Pixel" loading="lazy">', 'g')) || []).length, 3);
  assert.doesNotMatch(galleryWidgetsPublic, /Private gallery edit|Draft only gallery/);

  const loopLayout = { rows: [{ id: 'loop-row', columns: [{ id: 'loop-column', width: 100, blocks: [
    { id: 'project-loop', type: 'core/post-loop', version: 1, attributes: { collection: 'projects', heading: 'Projects', columns: 2,
      elements: [{ type: 'field', key: 'budget' }, { type: 'title', level: 3 }, { type: 'body' }, { type: 'field', key: 'due', showLabel: 'no' }] } },
    { id: 'gallery-loop', type: 'core/post-loop', version: 1, attributes: { collection: 'gallery-entries', heading: 'Gallery loop',
      elements: [{ type: 'field', key: 'photo', showLabel: 'no' }, { type: 'title' }] } },
    { id: 'booking-loop', type: 'core/post-loop', version: 1, attributes: { collection: 'bookings', heading: 'Bookings',
      elements: [{ type: 'title' }, { type: 'field', key: 'person' }] } },
    { id: 'article-loop', type: 'core/post-loop', version: 1, attributes: { collection: 'articles', category: 'community', heading: 'Community loop' } },
  ] }] }] };
  const loopForm = { action: 'publish', version: '0', title: 'Post loop page', slug: 'post-loop-page', layout: JSON.stringify(loopLayout) };
  assert.equal((await request(admin, loopForm, true)).status, 403);
  const badLoopLayout = structuredClone(loopLayout);
  badLoopLayout.rows[0].columns[0].blocks[0].attributes.elements[0].type = 'html';
  assert.equal((await request(admin, { ...loopForm, layout: JSON.stringify(badLoopLayout) })).status, 422);
  badLoopLayout.rows[0].columns[0].blocks[0].attributes.elements = Array(13).fill({ type: 'title' });
  assert.equal((await request(admin, { ...loopForm, layout: JSON.stringify(badLoopLayout) })).status, 422);
  const loopPage = await request(admin, loopForm);
  assert.equal(loopPage.status, 303);
  const loopPublic = (await request('index.php?page=post-loop-page')).body;
  assert.match(loopPublic, /widget-post-loop-columns-2[\s\S]*<strong>Budget<\/strong>[\s\S]*1250\.50[\s\S]*<h3><a href="[^\"]*collection=projects&amp;entry=[^\"]*">Renovation<\/a><\/h3>[\s\S]*<time datetime="2028-02-29">/);
  assert.match(loopPublic, new RegExp('<img src="\\?media=' + galleryImageId + '" alt="Pixel"'));
  assert.match(loopPublic, /<strong>Person<\/strong>[\s\S]*Public Person<\/a>/);
  assert.match(loopPublic, /Community loop[\s\S]*Community story/);
  assert.doesNotMatch(loopPublic, /Private gallery edit|Draft only gallery|Unpublished rename|A second story/);
  assert.doesNotMatch(galleryWidgetsPublic.match(/<section class="widget-blog"><h2>Missing field<\/h2>[\s\S]*?<\/section>/)[0], /<img/);




  const built = { rows: [{ id: 'row', columns: [
    { id: 'left', width: 60, blocks: [{ ...storedHome.draft.layout.rows[0].columns[0].blocks[0],
      attributes: { text: 'Heading edited in the builder', level: 4 } }] },
    { id: 'right', width: 40, blocks: [{ id: 'copy', type: 'core/text', version: 1,
      attributes: { text: 'Right column' } }, { id: 'picture', type: 'core/image', version: 1,
      attributes: { source: '?media=' + mediaId, alt: 'Library entrance', caption: 'Library & archive', width: 50 } },
      { id: 'questions', type: 'core/accordion', version: 1, attributes: { panels: [
        { heading: 'First question', content: 'First <answer>', initial: 'open' },
        { heading: 'Second question', content: 'Second answer', initial: 'open' },
      ] } },
      { id: 'readers', type: 'core/testimonials', version: 1, attributes: { entries: [
        { name: 'Reader 1', quote: 'Great library', source: '?media=' + mediaId, rating: 4 },
      ] } },
      { id: 'highlights', type: 'core/features', version: 1, attributes: { columns: 3, iconSize: 48, iconContainer: 'circle', alignment: 'center', spacing: 'spacious', items: [
        { heading: 'Browse the catalog', destination: '?page=about', source: '?media=' + mediaId, icon: 'star', newWindow: 'yes', linkImage: 'yes' },
        { heading: 'Borrow materials', description: 'Use your library card.' },
      ] } },
      { id: 'resources', type: 'core/tabs', version: 1, attributes: {
        label: 'Resources', initial: 2, orientation: 'vertical', panels: [
          { heading: 'Directions', content: 'Find the library.' },
          { heading: 'Hours', content: 'Open until five.' },
        ],
      } }] },
  ] }] };
  const builtForm = { title: 'Builder', slug: 'builder', version: '0', layout: JSON.stringify(built) };
  const importCheck = await request(admin, { action: 'validate-layout', layout: builtForm.layout });
  assert.equal(importCheck.status, 200);
  assert.deepEqual(JSON.parse(importCheck.body).layout, built);
  const invalidImport = await request(admin, { action: 'validate-layout', layout: '{"rows":[{}]}' });
  assert.equal(invalidImport.status, 422);
  assert.equal(typeof JSON.parse(invalidImport.body).error, 'string');
  assert.equal((await request(admin, { action: 'validate-layout', layout: builtForm.layout, csrf: 'bad' })).status, 403);
  assert.equal((await request('index.php?page=builder')).status, 404);
  const builtPage = await request(admin, { ...builtForm, action: 'save' });
  assert.equal(builtPage.status, 303);
  const builtPageId = new URL(builtPage.location, base).searchParams.get('id');
  const responsiveLayout = { rows: [{ id: 'responsive-row', columns: [
    { id: 'responsive-left', width: 50, blocks: [{ id: 'responsive-copy', type: 'core/text', version: 1, attributes: { text: 'Responsive sample' } }] },
    { id: 'responsive-right', width: 50, blocks: [] },
  ] }] };
  const responsiveForm = { action: 'publish', version: '0', title: 'Responsive row', slug: 'responsive-row', layout: JSON.stringify(responsiveLayout) };
  const malformedResponsive = structuredClone(responsiveLayout);
  malformedResponsive.rows[0].stackAt = 'phone" onmouseover="alert(1)';
  assert.equal((await request(admin, { ...responsiveForm, layout: JSON.stringify(malformedResponsive) })).status, 422);
  assert.equal((await request(admin, { ...responsiveForm, csrf: 'bad' })).status, 403);
  const badDeviceWeight = structuredClone(responsiveLayout);
  badDeviceWeight.rows[0].columns[0].tabletWidth = 101;
  assert.equal((await request(admin, { ...responsiveForm, layout: JSON.stringify(badDeviceWeight) })).status, 422);
  const malformedSurface = structuredClone(responsiveLayout);
  malformedSurface.rows[0].surface = 'unknown';
  assert.equal((await request(admin, { ...responsiveForm, layout: JSON.stringify(malformedSurface) })).status, 422);
  const responsivePage = await request(admin, responsiveForm);
  assert.equal(responsivePage.status, 303);
  const saveRowPreset = { action: 'save', page: builtPageId, pageVersion: '1', libraryVersion: '2', title: 'Library layout' };
  assert.equal((await request(layoutsRoute, { ...saveRowPreset, row: 'missing-row' })).status, 422);
  assert.equal((await request(layoutsRoute, { ...saveRowPreset, row: built.rows[0].id })).status, 303);
  const savedLibrary = await request(layoutsRoute);
  const libraryId = savedLibrary.body.match(/name="id" value="([a-f0-9]{32})"/)[1];
  assert.deepEqual(JSON.parse((await request(layoutsRoute + '&load=' + libraryId)).body).layout, built);
  const assignRegions = { action: 'set-regions', libraryVersion: await libraryVersion(), header: libraryId, footer: libraryId };
  assert.equal((await editorClient(layoutsRoute, assignRegions)).status, 403);
  assert.equal((await request(layoutsRoute, { ...assignRegions, footer: 'missing' })).status, 422);
  assert.equal((await request(layoutsRoute, assignRegions)).status, 303);
  const withRegions = (await request()).body;
  assert.match(withRegions, /theme-region-header[\s\S]*Right column/);
  assert.match(withRegions, /theme-region-footer[\s\S]*Right column/);
  assert.match((await request('index.php?search=welcome')).body, /theme-region-footer/);
  assert.doesNotMatch((await request(admin)).body, /theme-region-footer/);
  assert.equal((await request(layoutsRoute, { action: 'delete', id: libraryId, libraryVersion: await libraryVersion(), confirm: 'yes' })).status, 422);
  assert.equal((await request(layoutsRoute, { action: 'set-regions', libraryVersion: await libraryVersion() })).status, 303);
  assert.doesNotMatch((await request()).body, /theme-region-footer/);


  const beforeNestedMedia = new Set(Array.from((await request(mediaRoute)).body.matchAll(/value="\?media=([a-f0-9]{32})"/g), match => match[1]));
  assert.equal((await upload(png)).status, 303);
  const nestedMediaId = Array.from((await request(mediaRoute)).body.matchAll(/value="\?media=([a-f0-9]{32})"/g), match => match[1]).find(id => !beforeNestedMedia.has(id));
  assert.ok(nestedMediaId);
  const nestedContent = { rows: [{ id: 'nested-row', columns: [
    { id: 'nested-left', width: 30, blocks: [{ id: 'nested-title', type: 'core/heading', version: 1, attributes: { text: 'Embedded <heading>' } },
      { id: 'nested-image', type: 'core/image', version: 1, attributes: { source: '?media=' + nestedMediaId, alt: 'Nested image' } }] },
    { id: 'nested-right', width: 70, blocks: [{ id: 'nested-tabs', type: 'core/tabs', version: 1, attributes: { label: 'Embedded tabs', panels: [
      { heading: 'First nested', content: 'First content' }, { heading: 'Second nested', content: 'Second content' },
    ] } }] },
  ] }] };
  const nestedPageLayout = { rows: [{ id: 'outer-row', columns: [{ id: 'outer-col', width: 100, blocks: [
    { id: 'embed-one', type: 'core/layout-builder', version: 1, attributes: { layout: nestedContent } },
    { id: 'embed-two', type: 'core/layout-builder', version: 1, attributes: { layout: nestedContent } },
  ] }] }] };
  const nestedForm = { action: 'publish', version: '0', title: 'Nested layouts', slug: 'nested-layouts', layout: JSON.stringify(nestedPageLayout) };
  assert.equal((await request(admin, nestedForm, true)).status, 403);
  for (const forbiddenType of ['core/global-block', 'core/contact-form']) {
    const invalidNested = structuredClone(nestedPageLayout);
    invalidNested.rows[0].columns[0].blocks[0].attributes.layout.rows[0].columns[0].blocks[0].type = forbiddenType;
    assert.equal((await request(admin, { ...nestedForm, layout: JSON.stringify(invalidNested) })).status, 422);
  }
  const wrapLayout = (inner, index) => ({ rows: [{ id: 'row-' + index, columns: [
    { id: 'col-' + index, width: 100, blocks: [{ id: 'host-' + index, type: 'core/layout-builder', version: 1, attributes: { layout: inner } }] },
  ] }] });
  const deepLayout = wrapLayout(wrapLayout(wrapLayout({ rows: [{ id: 'deep-row', columns: [{ id: 'deep-column', width: 100, blocks: [] }] }] }, 3), 2), 1);
  const deepForm = { ...nestedForm, title: 'Deep layout', slug: 'deep-layout' };
  assert.equal((await request(admin, { ...deepForm, layout: JSON.stringify(wrapLayout(deepLayout, 0)) })).status, 422);
  const deepPage = await request(admin, { ...deepForm, layout: JSON.stringify(deepLayout) });
  assert.equal(deepPage.status, 303);
  assert.equal(((await request('index.php?page=deep-layout')).body.match(/class="widget-layout-builder"/g) || []).length, 3);
  const invalidNestedField = structuredClone(nestedPageLayout);
  invalidNestedField.rows[0].columns[0].blocks[0].attributes.layout.rows[0].columns[0].blocks[0].attributes.level = 9;
  assert.equal((await request(admin, { ...nestedForm, layout: JSON.stringify(invalidNestedField) })).status, 422);
  const nestedPage = await request(admin, nestedForm);
  assert.equal(nestedPage.status, 303);
  const nestedResponse = await fetch(new URL('index.php?page=nested-layouts', base));
  assert.match(nestedResponse.headers.get('content-security-policy'), /style-src 'self' 'nonce-/);
  const nestedPublic = await nestedResponse.text();
  assert.equal((nestedPublic.match(/Embedded &lt;heading&gt;/g) || []).length, 2);
  assert.equal((nestedPublic.match(/src="\.\/assets\/widget-tabs\.js"/g) || []).length, 1);
  assert.equal(new Set(Array.from(nestedPublic.matchAll(/id="(widget-tabs-nested-[a-f0-9]+-0-tab)"/g), match => match[1])).size, 2);
  assert.match(nestedPublic, /nested-row-[a-f0-9]+-0\{grid-template-columns:minmax\(0,30fr\) minmax\(0,70fr\)/);
  assert.equal((await request(mediaRoute, { action: 'delete', id: nestedMediaId, confirm: 'yes' })).status, 422);
  assert.match((await request('index.php?search=First%20content')).body, /nested-layouts/);

  const secondSlideLayout = structuredClone(nestedContent);
  secondSlideLayout.rows[0].columns[0].blocks[0].attributes.text = 'Second slide heading';
  const layoutSlider = { rows: [{ id: 'slider-outer-row', columns: [{ id: 'slider-outer-col', width: 100, blocks: [
    { id: 'layout-slider', type: 'core/layout-slider', version: 1, attributes: { label: 'Layout stories', slides: [
      { layout: nestedContent }, { layout: secondSlideLayout },
    ] } },
  ] }] }] };
  const layoutSliderForm = { action: 'publish', version: '0', title: 'Layout slider page', slug: 'layout-slider-page', layout: JSON.stringify(layoutSlider) };
  assert.equal((await request(admin, layoutSliderForm, true)).status, 403);
  const badLayoutSlider = structuredClone(layoutSlider);
  badLayoutSlider.rows[0].columns[0].blocks[0].attributes.slides[0].layout.rows[0].columns[0].blocks[0].type = 'core/layout-slider';
  assert.equal((await request(admin, { ...layoutSliderForm, layout: JSON.stringify(badLayoutSlider) })).status, 422);
  badLayoutSlider.rows[0].columns[0].blocks[0].attributes.slides = Array(21).fill({ layout: { rows: [] } });
  assert.equal((await request(admin, { ...layoutSliderForm, layout: JSON.stringify(badLayoutSlider) })).status, 422);
  const layoutSliderPage = await request(admin, layoutSliderForm);
  assert.equal(layoutSliderPage.status, 303);
  const layoutSliderPublic = (await request('index.php?page=layout-slider-page')).body;
  assert.match(layoutSliderPublic, /aria-label="Layout stories"[\s\S]*Embedded &lt;heading&gt;[\s\S]*Second slide heading/);
  assert.equal(new Set(Array.from(layoutSliderPublic.matchAll(/id="(widget-tabs-nested-[a-f0-9]+-0-tab)"/g), match => match[1])).size, 2);
  assert.equal((layoutSliderPublic.match(/src="\.\/assets\/widget-tabs\.js"/g) || []).length, 1);
  assert.equal((layoutSliderPublic.match(/src="\.\/assets\/widget-slider\.js"/g) || []).length, 1);
  assert.match((await request('index.php?search=Second%20slide%20heading')).body, /layout-slider-page/);

  const mixedCarousel = { rows: [{ id: 'mixed-row', columns: [{ id: 'mixed-col', width: 100, blocks: [
    { id: 'mixed-carousel', type: 'core/anything-carousel', version: 1, attributes: { label: 'Mixed stories', slides: [
      { layout: nestedContent }, { layout: secondSlideLayout },
      { blocks: [{ type: 'paragraph', segments: [{ text: 'Plain carousel slide' }] }] },
    ] } },
  ] }] }] };
  const mixedForm = { action: 'publish', version: '0', title: 'Mixed carousel', slug: 'mixed-carousel', layout: JSON.stringify(mixedCarousel) };
  assert.equal((await request(admin, mixedForm, true)).status, 403);
  const badMixed = structuredClone(mixedCarousel);
  badMixed.rows[0].columns[0].blocks[0].attributes.slides[0].layout.rows[0].columns[0].blocks[0].type = 'core/global-block';
  assert.equal((await request(admin, { ...mixedForm, layout: JSON.stringify(badMixed) })).status, 422);
  const recursiveMixed = structuredClone(nestedPageLayout);
  recursiveMixed.rows[0].columns[0].blocks[0].attributes.layout.rows[0].columns[0].blocks[0] = mixedCarousel.rows[0].columns[0].blocks[0];
  assert.equal((await request(admin, { ...mixedForm, slug: 'nested-mixed', layout: JSON.stringify(recursiveMixed) })).status, 422);
  const mixedPage = await request(admin, mixedForm);
  assert.equal(mixedPage.status, 303);
  const mixedPublic = (await request('index.php?page=mixed-carousel')).body;
  assert.match(mixedPublic, /aria-label="Mixed stories"[\s\S]*Embedded &lt;heading&gt;[\s\S]*Second slide heading[\s\S]*Plain carousel slide/);
  assert.equal(new Set(Array.from(mixedPublic.matchAll(/id="(widget-tabs-nested-[a-f0-9]+-0-tab)"/g), match => match[1])).size, 2);
  assert.equal((mixedPublic.match(/src="\.\/assets\/widget-tabs\.js"/g) || []).length, 1);
  assert.equal((mixedPublic.match(/src="\.\/assets\/widget-slider\.js"/g) || []).length, 1);
  assert.equal((await request(mediaRoute, { action: 'delete', id: nestedMediaId, confirm: 'yes' })).status, 422);
  const entryTemplateLayout = JSON.stringify({ rows: [{ id: 'template-row', columns: [{ id: 'template-col', width: 100, blocks: [
    { id: 'entry-title', type: 'core/entry-title', version: 1, attributes: {} },
    { id: 'entry-body', type: 'core/post-content', version: 1, attributes: {} },
    { id: 'entry-budget', type: 'core/entry-field', version: 1, attributes: { key: 'budget' } },
    { id: 'entry-due', type: 'core/entry-field', version: 1, attributes: { key: 'due', showLabel: 'no' } },
    { id: 'entry-link', type: 'core/entry-field', version: 1, attributes: { key: 'website' } },
    { id: 'entry-photo', type: 'core/entry-field', version: 1, attributes: { key: 'photo' } },
    { id: 'entry-person', type: 'core/entry-field', version: 1, attributes: { key: 'person' } },
  ] }] }] });
  const templateSource = await request(admin, { action: 'save', version: '0', title: 'Entry template source', slug: 'entry-template-source', layout: entryTemplateLayout });
  assert.equal(templateSource.status, 303);
  const templateSourceId = new URL(templateSource.location, base).searchParams.get('id');
  assert.equal((await request(layoutsRoute, { action: 'save', page: templateSourceId, pageVersion: '1', libraryVersion: await libraryVersion(), title: 'Project entry template' })).status, 303);
  const templateId = (await request(layoutsRoute)).body.match(/<h2>Project entry template<\/h2>[\s\S]*?name="id" value="([a-f0-9]{32})"/)?.[1];
  assert.ok(templateId);
  const projectVersion = (await request(projectsAdmin)).body.match(/name="version" value="(\d+)"/)[1];
  const assignTemplate = { action: 'set-entry-layout', version: projectVersion, libraryVersion: await libraryVersion(), layoutId: templateId };
  assert.equal((await request(projectsAdmin, assignTemplate, true)).status, 403);
  assert.equal((await request(projectsAdmin, { ...assignTemplate, layoutId: '00000000000000000000000000000000' })).status, 422);
  assert.equal((await request(projectsAdmin, { ...assignTemplate, libraryVersion: '0' })).status, 422);
  assert.equal((await request(projectsAdmin, assignTemplate)).status, 303);
  assert.equal((await request(projectsAdmin, assignTemplate)).status, 422);
  assert.equal((await request(layoutsRoute, { action: 'delete', id: templateId, libraryVersion: await libraryVersion(), confirm: 'yes' })).status, 422);
  const templatedProject = await fetch(new URL(projectUrl, base));
  assert.match(templatedProject.headers.get('content-security-policy'), /style-src 'self' 'nonce-/);
  const templatedBody = await templatedProject.text();
  assert.match(templatedBody, /<h1>Renovation<\/h1>/);
  assert.match(templatedBody, /<div class="copy">Project<\/div>/);
  assert.match(templatedBody, /<strong>Budget<\/strong> <span class="copy">1250\.50<\/span>/);
  assert.match(templatedBody, /<time datetime="2028-02-29">2028-02-29<\/time>/);
  assert.match(templatedBody, /href="https:\/\/example\.test\/info\?a=1&amp;b=2"/);
  assert.doesNotMatch(templatedBody, /<strong>Due date<\/strong>/);
  assert.match((await request(projectPreview)).body, /1250\.50/);
  for (const collectionAdmin of [galleryAdmin, bookingsAdmin]) {
    const version = (await request(collectionAdmin)).body.match(/name="version" value="(\d+)"/)[1];
    assert.equal((await request(collectionAdmin, { action: 'set-entry-layout', version, libraryVersion: await libraryVersion(), layoutId: templateId })).status, 303);
  }
  assert.match((await request(galleryEntryUrl)).body, new RegExp('<img src="\\?media=' + galleryImageId + '" alt="Pixel"'));
  assert.match((await request(bookingUrl)).body, /Public Person<\/a>/);

  const beforeLoopMedia = new Set(Array.from((await request(mediaRoute)).body.matchAll(/value="\?media=([a-f0-9]{32})"/g), match => match[1]));
  assert.equal((await upload(png)).status, 303);
  const loopTemplateMediaId = Array.from((await request(mediaRoute)).body.matchAll(/value="\?media=([a-f0-9]{32})"/g), match => match[1]).find(id => !beforeLoopMedia.has(id));
  assert.ok(loopTemplateMediaId);
  const loopTemplate = { rows: [{ id: 'loop-template-row', columns: [{ id: 'loop-template-col', width: 100, blocks: [
    { id: 'loop-template-heading', type: 'core/heading', version: 1, attributes: { text: 'Card marker' } },
    { id: 'loop-template-title', type: 'core/entry-title', version: 1, attributes: { level: 3, link: 'yes' } },
    { id: 'loop-template-body', type: 'core/post-content', version: 1, attributes: {} },
    { id: 'loop-template-budget', type: 'core/entry-field', version: 1, attributes: { key: 'budget' } },
    { id: 'loop-template-photo', type: 'core/entry-field', version: 1, attributes: { key: 'photo', showLabel: 'no' } },
    { id: 'loop-template-person', type: 'core/entry-field', version: 1, attributes: { key: 'person' } },
    { id: 'loop-template-image', type: 'core/image', version: 1, attributes: { source: '?media=' + loopTemplateMediaId, alt: 'Template picture' } },
    { id: 'loop-template-tabs', type: 'core/tabs', version: 1, attributes: { label: 'Entry details', panels: [
      { heading: 'Overview', content: 'Overview content' }, { heading: 'More', content: 'More content' },
    ] } },
  ] }] }] };
  const templateLoopLayout = { rows: [{ id: 'template-loop-row', columns: [{ id: 'template-loop-col', width: 100, blocks: [
    { id: 'articles-template-loop', type: 'core/post-loop', version: 1, attributes: { collection: 'articles', heading: 'Article cards', template: loopTemplate } },
    { id: 'projects-template-loop', type: 'core/post-loop', version: 1, attributes: { collection: 'projects', heading: 'Project cards', template: loopTemplate } },
    { id: 'gallery-template-loop', type: 'core/post-loop', version: 1, attributes: { collection: 'gallery-entries', heading: 'Gallery cards', template: loopTemplate } },
    { id: 'bookings-template-loop', type: 'core/post-loop', version: 1, attributes: { collection: 'bookings', heading: 'Booking cards', template: loopTemplate } },
  ] }] }] };
  const templateLoopForm = { action: 'publish', version: '0', title: 'Template loop page', slug: 'template-loop-page', layout: JSON.stringify(templateLoopLayout) };
  assert.equal((await request(admin, templateLoopForm, true)).status, 403);
  const badTemplateLoop = structuredClone(templateLoopLayout);
  badTemplateLoop.rows[0].columns[0].blocks[0].attributes.template.rows[0].columns[0].blocks[0].type = 'core/post-loop';
  assert.equal((await request(admin, { ...templateLoopForm, layout: JSON.stringify(badTemplateLoop) })).status, 422);
  badTemplateLoop.rows[0].columns[0].blocks[0].attributes.template.rows[0].columns[0].blocks[0].type = 'core/global-block';
  assert.equal((await request(admin, { ...templateLoopForm, layout: JSON.stringify(badTemplateLoop) })).status, 422);
  const recursiveEmbed = structuredClone(nestedPageLayout);
  recursiveEmbed.rows[0].columns[0].blocks[0].attributes.layout.rows[0].columns[0].blocks[0] = templateLoopLayout.rows[0].columns[0].blocks[0];
  assert.equal((await request(admin, { ...nestedForm, slug: 'recursive-template', layout: JSON.stringify(recursiveEmbed) })).status, 422);
  const templateLoopPage = await request(admin, templateLoopForm);
  assert.equal(templateLoopPage.status, 303);
  const loopTemplateResponse = await fetch(new URL('index.php?page=template-loop-page', base));
  assert.match(loopTemplateResponse.headers.get('content-security-policy'), /style-src 'self' 'nonce-/);
  const templateLoopPublic = await loopTemplateResponse.text();
  assert.match(templateLoopPublic, /Article cards[\s\S]*<h3><a href="[^\"]*collection=articles&amp;entry=[^\"]*">Community story<\/a><\/h3>/);
  assert.match(templateLoopPublic, /Project cards[\s\S]*<strong>Budget<\/strong>[\s\S]*1250\.50/);
  assert.match(templateLoopPublic, new RegExp('<img src="\\?media=' + galleryImageId + '" alt="Pixel"'));
  assert.match(templateLoopPublic, /Booking cards[\s\S]*<strong>Person<\/strong>[\s\S]*Public Person<\/a>/);
  assert.doesNotMatch(templateLoopPublic, /Private gallery edit|Draft only gallery|Unpublished rename/);
  assert.equal(new Set(Array.from(templateLoopPublic.matchAll(/id="(widget-tabs-nested-[a-f0-9]+-0-tab)"/g), match => match[1])).size, 5);
  assert.equal((templateLoopPublic.match(/src="\.\/assets\/widget-tabs\.js"/g) || []).length, 1);
  assert.equal((await request(mediaRoute, { action: 'delete', id: loopTemplateMediaId, confirm: 'yes' })).status, 422);
  assert.match((await request('index.php?search=Overview%20content')).body, /template-loop-page/);
  assert.equal((await request(peopleAdmin, { action: 'unpublish-entry', id: personId, version: '5' })).status, 303);
  assert.doesNotMatch((await request('index.php?page=template-loop-page')).body, /Public Person/);
  assert.equal((await request(peopleAdmin, { action: 'publish-entry', id: personId, version: '6', title: 'Public Person', body: 'Published profile' })).status, 303);
  const linkedEntryTemplate = JSON.parse(entryTemplateLayout);
  linkedEntryTemplate.rows[0].columns[0].blocks[0].attributes.link = 'yes';
  const linkedTemplateSource = await request(admin, { action: 'save', version: '0', title: 'Linked entry source', slug: 'linked-entry-source', layout: JSON.stringify(linkedEntryTemplate) });
  assert.equal(linkedTemplateSource.status, 303);
  assert.equal((await request(layoutsRoute, { action: 'save', page: new URL(linkedTemplateSource.location, base).searchParams.get('id'),
    pageVersion: '1', libraryVersion: await libraryVersion(), title: 'Linked entry template' })).status, 303);
  const linkedTemplateId = (await request(layoutsRoute)).body.match(/<h2>Linked entry template<\/h2>[\s\S]*?name="id" value="([a-f0-9]{32})"/)?.[1];
  assert.ok(linkedTemplateId);
  const currentProjectVersion = async () => (await request(projectsAdmin)).body.match(/name="version" value="(\d+)"/)[1];
  assert.equal((await request(projectsAdmin, { action: 'set-entry-layout', version: await currentProjectVersion(), libraryVersion: await libraryVersion(), layoutId: linkedTemplateId })).status, 303);
  assert.match((await request(projectUrl)).body, /<h1><a href="[^\"]*collection=projects&amp;entry=[^\"]*">Renovation<\/a><\/h1>/);
  assert.match((await request(projectPreview)).body, /<h1><a href="[^\"]*route=collection-preview&amp;collection=projects&amp;entry=[^\"]*">Renovation<\/a><\/h1>/);
  assert.equal((await request(projectsAdmin, { action: 'set-entry-layout', version: await currentProjectVersion(), libraryVersion: await libraryVersion(), layoutId: templateId })).status, 303);

  assert.match((await request(mediaRoute)).body, /In use by 1 page/);
  assert.equal((await request(mediaRoute, { action: 'delete', id: mediaId, confirm: 'yes' })).status, 422);
  const orphanedLayout = JSON.parse(builtForm.layout);
  orphanedLayout.rows[0].columns[1].blocks[1].attributes.source = '?media=' + unused;
  assert.equal((await request(admin, {
    ...builtForm, action: 'save', layout: JSON.stringify(orphanedLayout),
  })).status, 422);
  assert.equal((await request('index.php?page=builder')).status, 404);
  const builtPreview = builtPage.location.replace('route=admin', 'route=preview');
  assert.equal((await request(builtPreview + '&device=mobile', undefined, true)).status, 403);
  const mobilePreview = await request(builtPreview + '&device=mobile');
  assert.equal(mobilePreview.status, 200);
  assert.match(mobilePreview.body, /class="preview-frame preview-mobile"/);
  assert.match(mobilePreview.body, /title="Mobile draft preview"/);
  const frame = await fetch(new URL(builtPreview + '&frame=yes', base), { headers: { cookie } });
  assert.match(frame.headers.get('content-security-policy'), /frame-ancestors 'self'/);
  assert.match(frame.headers.get('cache-control'), /no-store/);
  assert.match(await frame.text(), /Heading edited in the builder/);
  assert.equal((await request(builtPreview + '&device=invalid')).status, 404);
  assert.match((await request(builtPreview)).body, /<h4>Heading edited in the builder<\/h4>/);
  assert.match((await request(builtPage.location)).body, /Right column/);
  built.rows[0].columns[0].blocks[0].attributes.level = 11;
  assert.equal((await request(builtPage.location, {
    ...builtForm, layout: JSON.stringify(built), action: 'publish', version: '1',
  })).status, 422);
  assert.equal((await request(builtPage.location, {
    ...builtForm, action: 'publish', version: '1',
  })).status, 303);
  const builtPublic = await request('index.php?page=builder');
  assert.match((await request('index.php?search=Right%20column')).body, /page=builder/);
  assert.match(builtPublic.body, /Right column/);
  assert.match(builtPublic.body, /<details name="accordion-questions" open><summary>First question/);
  assert.match(builtPublic.body, /<details name="accordion-questions"><summary>Second question/);
  assert.match(builtPublic.body, /First &lt;answer&gt;/);
  assert.match(builtPublic.body, /<blockquote><p class="copy">Great library/);
  assert.match(builtPublic.body, /4 out of 5/);
  assert.match(builtPublic.body, /<h2 class="widget-feature-heading"><a href="\?page=about" target="_blank" rel="noopener noreferrer">Browse the catalog<\/a><\/h2>/);
  assert.match(builtPublic.body, /widget-feature[\s\S]*?<svg[^>]*aria-hidden="true"/);
  assert.match(builtPublic.body, /widget-feature-icon-circle[\s\S]*?<svg[^>]*width="48"/);
  assert.match(builtPublic.body, /widget-features-align-center widget-features-spacing-spacious/);
  assert.match(builtPublic.body, /class="widget-image-link" href="\?page=about" aria-label="Browse the catalog" target="_blank" rel="noopener noreferrer"/);
  assert.match(builtPublic.body, /widget-image-align-center/);
  assert.match(builtPublic.body, /widget-tabs\.js/);
  assert.match(builtPublic.body, /Find the library\./);
  assert.match(builtPublic.body, /Open until five\./);
  assert.doesNotMatch((await request()).body, /widget-tabs\.js/);
  assert.ok(builtPublic.body.includes('<img src="?media=' + mediaId + '" alt="Library entrance" loading="lazy"'));
  assert.equal(builtPublic.body.includes('&amp;width=320 320w'), hasGd);
  assert.doesNotMatch(builtPublic.body, /image-lightbox\.js/);
  assert.match(builtPublic.body, /<figcaption>Library &amp; archive<\/figcaption>/);
  const invalidImage = JSON.parse(builtForm.layout);
  invalidImage.rows[0].columns[1].blocks[1].attributes.source = 'http://example.test/entrance.png';
  assert.equal((await request(builtPage.location, {
    ...builtForm, action: 'save', version: '2', layout: JSON.stringify(invalidImage),
  })).status, 422);

  const widgets = 'index.php?route=widgets';
  assert.doesNotMatch((await request(widgets, undefined, true)).body, /Search widgets/);
  assert.match((await request(widgets + '&q=heading')).body, /In use: 12 draft instances and 12 published instances/);
  const templateLayout = text => JSON.stringify({ rows: [{ id: 'r', columns: [{ id: 'c', width: 100, blocks: [
    { id: 'heading', type: 'core/heading', version: 1, attributes: { text } },
  ] }] }] });
  const templateSourceA = await request(admin, { action: 'save', version: '0', title: 'Template source A', slug: 'template-source-a', layout: templateLayout('Original template') });
  const templateSourceB = await request(admin, { action: 'save', version: '0', title: 'Template source B', slug: 'template-source-b', layout: templateLayout('Updated template') });
  assert.equal(templateSourceA.status, 303);
  assert.equal(templateSourceB.status, 303);
  const sourceAId = new URL(templateSourceA.location, base).searchParams.get('id');
  const sourceBId = new URL(templateSourceB.location, base).searchParams.get('id');
  assert.equal((await request(layoutsRoute, { action: 'save', page: sourceAId, pageVersion: '1', libraryVersion: await libraryVersion(), title: 'Editable template' })).status, 303);
  const editableLibrary = (await request(layoutsRoute)).body;
  const editableId = editableLibrary.match(/<h2>Editable template<\/h2>[\s\S]*?name="id" value="([a-f0-9]{32})"/)?.[1];
  assert.ok(editableId);
  assert.equal((await request(collectionsAdmin, { action: 'create', slug: 'template-updates', title: 'Template updates' })).status, 303);
  const templateUpdatesAdmin = collectionsAdmin + '&collection=template-updates';
  const templateEntryId = 'adadadadadadadadadadadadadadadad';
  assert.equal((await request(templateUpdatesAdmin, { action: 'publish-entry', version: '0', id: templateEntryId, title: 'Template entry', body: 'Content' })).status, 303);
  assert.equal((await request(templateUpdatesAdmin, { action: 'set-entry-layout', version: '2', libraryVersion: await libraryVersion(), layoutId: editableId })).status, 303);
  const templateEntryUrl = 'index.php?collection=template-updates&entry=' + templateEntryId;
  assert.match((await request(templateEntryUrl)).body, /Original template/);
  const independentTemplateCopy = { rows: [{ id: 'outer', columns: [{ id: 'outer-col', width: 100, blocks: [
    { id: 'copy', type: 'core/layout-builder', version: 1, attributes: { layout: JSON.parse(templateLayout('Original template')) } },
  ] }] }] };
  assert.equal((await request(admin, { action: 'publish', version: '0', title: 'Independent layout', slug: 'independent-layout', layout: JSON.stringify(independentTemplateCopy) })).status, 303);
  const updateTemplate = { action: 'update', id: editableId, libraryVersion: await libraryVersion(), source: sourceBId + ':1', title: 'Editable template', confirm: 'yes' };
  assert.equal((await viewerClient(layoutsRoute, updateTemplate)).status, 403);
  assert.equal((await request(layoutsRoute, { ...updateTemplate, csrf: 'bad' })).status, 403);
  assert.equal((await request(layoutsRoute, { ...updateTemplate, confirm: '' })).status, 422);
  assert.equal((await request(layoutsRoute, { ...updateTemplate, libraryVersion: '0' })).status, 422);
  assert.equal((await request(layoutsRoute, { ...updateTemplate, source: sourceBId + ':0' })).status, 422);
  assert.equal((await request(layoutsRoute, { ...updateTemplate, title: '' })).status, 422);
  assert.equal((await request(layoutsRoute, updateTemplate)).status, 303);
  assert.match((await request(templateEntryUrl)).body, /Updated template/);
  assert.match((await request('index.php?page=independent-layout')).body, /Original template/);
  assert.equal((await request(templateSourceB.location, { action: 'save', version: '1', title: 'Template source B', slug: 'template-source-b', layout: templateLayout('Browser updated template') })).status, 303);
  assert.equal((await request(widgets, { action: 'favorite', widget: 'core/heading', csrf: 'bad' })).status, 403);
  assert.equal((await request(widgets, { action: 'favorite', widget: 'core/nonexistent' })).status, 422);
  assert.equal((await request(widgets, { action: 'favorite', widget: 'core/heading' })).status, 303);
  assert.match((await request(widgets + '&q=heading')).body, /Remove favorite Heading/);
  assert.match((await request(admin)).body, /&quot;favorite&quot;:true/);
  assert.equal((await request(widgets, { action: 'unfavorite', widget: 'core/heading' })).status, 303);
  assert.doesNotMatch((await request(admin)).body, /&quot;favorite&quot;:true/);
  assert.equal((await request(widgets, { action: 'disable', widget: 'core/heading', csrf: 'bad' })).status, 403);
  assert.equal((await request(widgets, { action: 'disable', widget: 'core/heading' })).status, 303);
  assert.match((await request(widgets)).body, /Enable Heading/);
  assert.match((await request(admin)).body, /&quot;disabled&quot;:true/);
  assert.equal((await request(admin, { ...builtForm, action: 'save' })).status, 422);
  assert.equal((await request(builtPage.location, { ...builtForm, action: 'save', version: '2' })).status, 303);
  assert.match((await request('index.php?page=builder')).body, /Heading edited in the builder/);
  assert.equal((await request(admin, { ...nestedForm, slug: 'disabled-nested' })).status, 422);
  assert.equal((await request(admin, { ...layoutSliderForm, slug: 'disabled-layout-slider' })).status, 422);
  assert.equal((await request(admin, { ...mixedForm, slug: 'disabled-mixed' })).status, 422);
  assert.equal((await request(admin, { ...templateLoopForm, slug: 'disabled-template-loop' })).status, 422);
  assert.equal((await request(nestedPage.location, { ...nestedForm, action: 'save', version: '1' })).status, 303);
  assert.equal((await request(widgets, { action: 'enable', widget: 'core/heading' })).status, 303);
  assert.doesNotMatch((await request(admin)).body, /&quot;disabled&quot;:true/);
  const masonryLayout = JSON.stringify({ rows: [{ id: 'masonry-row', columns: [{ id: 'masonry-column', width: 100, blocks: [
    { id: 'masonry', type: 'core/masonry', version: 1, attributes: { columns: 4, spacing: 'wide', images: [
      { source: '?media=' + mediaId, alt: 'Masonry image', caption: 'Collection & archive', lightbox: 'on' },
      { source: '?media=' + mediaId, alt: 'Second image', destination: '/archive' },
    ] } },
  ] }] }] });
  const masonryForm = { title: 'Masonry page', slug: 'masonry-page', version: '0', layout: masonryLayout, action: 'publish' };
  assert.equal((await request(admin, masonryForm, true)).status, 403);
  const masonryPage = await request(admin, masonryForm);
  assert.equal(masonryPage.status, 303);
  const masonryPublic = (await request('index.php?page=masonry-page')).body;
  assert.match(masonryPublic, /widget-masonry-4 widget-masonry-wide/);
  assert.match(masonryPublic, /Collection &amp; archive/);
  assert.match(masonryPublic, /data-image-lightbox/);
  assert.match(masonryPublic, /image-lightbox\.js/);
  assert.match((await request(masonryPage.location)).body, /Simple Masonry Layout/);
  const sliderLayout = JSON.stringify({ rows: [{ id: 'slider-row', columns: [{ id: 'slider-column', width: 100, blocks: [
    { id: 'slider', type: 'core/image-slider', version: 1, attributes: { label: 'Campus photographs', images: [
      { source: '?media=' + mediaId, alt: 'Front entrance', caption: 'First photograph' },
      { source: '?media=' + mediaId, alt: 'Garden', caption: 'Second photograph', lightbox: 'on' },
    ] } },
  ] }] }] });
  const sliderForm = { title: 'Slider page', slug: 'slider-page', version: '0', layout: sliderLayout, action: 'publish' };
  assert.equal((await request(admin, sliderForm, true)).status, 403);
  const sliderPage = await request(admin, sliderForm);
  assert.equal(sliderPage.status, 303);
  const sliderPublic = (await request('index.php?page=slider-page')).body;
  assert.match(sliderPublic, /aria-label="Campus photographs"/);
  assert.match(sliderPublic, /First photograph[\s\S]*Second photograph/);
  assert.match(sliderPublic, /widget-slider\.js/);
  assert.match(sliderPublic, /image-lightbox\.js/);
  const heroLayout = JSON.stringify({ rows: [{ id: 'hero-row', columns: [{ id: 'hero-column', width: 100, blocks: [
    { id: 'hero', type: 'core/hero', version: 1, attributes: { label: 'Featured stories', slides: [
      { source: '?media=' + mediaId, alt: 'Campus', heading: 'Visit our campus', copy: 'Everyone is welcome', buttonLabel: 'Plan a visit', buttonUrl: '/visit' },
      { heading: 'Explore the library', copy: 'Open to all' },
    ] } },
  ] }] }] });
  const heroForm = { title: 'Hero page', slug: 'hero-page', version: '0', layout: heroLayout, action: 'publish' };
  assert.equal((await request(admin, heroForm, true)).status, 403);
  const heroPage = await request(admin, heroForm);
  assert.equal(heroPage.status, 303);
  const heroPublic = (await request('index.php?page=hero-page')).body;
  assert.match(heroPublic, /aria-label="Featured stories"/);
  assert.match(heroPublic, /Visit our campus[\s\S]*href="\/visit"[\s\S]*Explore the library/);
  assert.match(heroPublic, /widget-slider\.js/);
  const anythingLayout = { rows: [{ id: 'anything-row', columns: [{ id: 'anything-column', width: 100, blocks: [
    { id: 'anything', type: 'core/anything-carousel', version: 1, attributes: { label: 'Community stories', slides: [
      { blocks: [{ type: 'heading2', segments: [{ text: 'First <story>', format: 'bold' }] },
        { type: 'paragraph', segments: [{ text: 'Read more', link: '/community' }] }] },
      { blocks: [{ type: 'paragraph', segments: [{ text: 'Second story', format: 'italic' }] }] },
      { blocks: [] },
    ] } },
  ] }] }] };
  const anythingForm = { title: 'Community carousel', slug: 'community-carousel', version: '0', layout: JSON.stringify(anythingLayout), action: 'publish' };
  assert.equal((await request(admin, anythingForm, true)).status, 403);
  const badAnything = structuredClone(anythingLayout);
  badAnything.rows[0].columns[0].blocks[0].attributes.slides[0].blocks[1].segments[0].link = 'javascript:alert(1)';
  assert.equal((await request(admin, { ...anythingForm, layout: JSON.stringify(badAnything) })).status, 422);
  const tooManySlides = structuredClone(anythingLayout);
  tooManySlides.rows[0].columns[0].blocks[0].attributes.slides = Array(21).fill({ blocks: [] });
  assert.equal((await request(admin, { ...anythingForm, layout: JSON.stringify(tooManySlides) })).status, 422);
  const anythingPage = await request(admin, anythingForm);
  assert.equal(anythingPage.status, 303);
  const anythingPublic = (await request('index.php?page=community-carousel')).body;
  assert.match(anythingPublic, /aria-label="Community stories"/);
  assert.match(anythingPublic, /<strong>First &lt;story&gt;<\/strong>[\s\S]*href="\/community"[\s\S]*<em>Second story<\/em>/);
  assert.equal((anythingPublic.match(/data-slide role=/g) || []).length, 2);
  assert.match(anythingPublic, /widget-slider\.js/);
  let autoSliderPage;
  for (const [name, form] of [['image', sliderForm], ['hero', heroForm], ['layout', layoutSliderForm], ['anything', anythingForm], ['post', postCarouselForm]]) {
    const layout = JSON.parse(form.layout);
    const attributes = layout.rows[0].columns[0].blocks[0].attributes;
    attributes.autoplay = 'yes';
    attributes.interval = 3;
    const payload = { ...form, slug: 'auto-' + name, layout: JSON.stringify(layout) };
    assert.equal((await request(admin, payload, true)).status, 403);
    for (const badValue of [2, 61, '3']) {
      attributes.interval = badValue;
      assert.equal((await request(admin, { ...payload, layout: JSON.stringify(layout) })).status, 422);
    }
    attributes.interval = 3;
    const result = await request(admin, { ...payload, layout: JSON.stringify(layout) });
    assert.equal(result.status, 303);
    if (name === 'image') autoSliderPage = result;
    const markup = (await request('index.php?page=auto-' + name)).body;
    assert.match(markup, /data-autoplay="yes" data-interval="3"/);
    assert.match(markup, /data-slider-rotation/);
  }
  const mapUrl = 'https://www.openstreetmap.org/export/embed.html?bbox=-1%2C50%2C1%2C52&layer=mapnik&marker=51%2C0';
  const mapLayout = JSON.stringify({ rows: [{ id: 'map-row', columns: [{ id: 'map-column', width: 100, blocks: [
    { id: 'map', type: 'core/map', version: 1, attributes: { source: mapUrl, title: 'Campus map' } },
  ] }] }] });
  const mapForm = { title: 'Map page', slug: 'map-page', version: '0', layout: mapLayout, action: 'publish' };
  assert.equal((await request(admin, mapForm, true)).status, 403);
  assert.equal((await request(admin, { ...mapForm, layout: mapLayout.replace('www.openstreetmap.org', 'evil.example') })).status, 422);
  const mapPage = await request(admin, mapForm);
  assert.equal(mapPage.status, 303);
  const mapResponse = await fetch(new URL('index.php?page=map-page', base));
  assert.match(mapResponse.headers.get('content-security-policy'), /frame-src https:\/\/www\.openstreetmap\.org/);
  const mapMarkup = await mapResponse.text();
  assert.match(mapMarkup, /data-map-load hidden/);
  assert.doesNotMatch(mapMarkup, /<iframe/);
  const googleMapUrl = 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2471.1356128109287!2d0.46728361606282975!3d51.73055487967229!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x78ed18f8c3b1b0cd!2zNTHCsDQzJzUwLjgiTiAwwrAyOCcxMC4yIkU!5e0!3m2!1sen!2suk!4v1668157845687!5m2!1sen!2suk';
  const googleLayout = JSON.stringify({ rows: [{ id: 'google-row', columns: [{ id: 'google-column', width: 100, blocks: [
    { id: 'google-map', type: 'core/google-map', version: 1, attributes: { source: googleMapUrl, title: 'Campus <Google>' } },
  ] }] }] });
  const googleForm = { title: 'Google map', slug: 'google-map-page', version: '0', layout: googleLayout, action: 'publish' };
  assert.equal((await request(admin, googleForm, true)).status, 403);
  for (const bad of [googleMapUrl.replace('www.google.com', 'evil.example'), googleMapUrl.replace('https:', 'http:'),
    googleMapUrl.replace('www.google.com', 'www.google.com.evil.example'), googleMapUrl + '&next=https://evil.example',
    googleMapUrl.replace('/maps/embed?', '/maps/other?'), googleMapUrl + '%ZZ', googleMapUrl + '#fragment']) {
    assert.equal((await request(admin, { ...googleForm, layout: googleLayout.replace(googleMapUrl, bad) })).status, 422);
  }
  const googlePage = await request(admin, googleForm);
  assert.equal(googlePage.status, 303);
  const googleResponse = await fetch(new URL('index.php?page=google-map-page', base));
  assert.match(googleResponse.headers.get('content-security-policy'), /frame-src https:\/\/www\.google\.com/);
  assert.doesNotMatch(googleResponse.headers.get('content-security-policy'), /openstreetmap/);
  const googleMarkup = await googleResponse.text();
  assert.match(googleMarkup, /data-title="Campus &lt;Google&gt;"/);
  assert.match(googleMarkup, /widget-google-map\.js/);
  assert.doesNotMatch(googleMarkup, /<iframe/);
  const mixedMaps = JSON.parse(mapLayout);
  mixedMaps.rows[0].columns[0].blocks.push(JSON.parse(googleLayout).rows[0].columns[0].blocks[0]);
  assert.equal((await request(admin, { ...mapForm, slug: 'mixed-maps', layout: JSON.stringify(mixedMaps) })).status, 303);
  const mixedPolicy = (await fetch(new URL('index.php?page=mixed-maps', base))).headers.get('content-security-policy');
  assert.match(mixedPolicy, /https:\/\/www\.openstreetmap\.org/);
  assert.match(mixedPolicy, /https:\/\/www\.google\.com/);
  const noMapResponse = await fetch(new URL('index.php?page=builder', base));
  assert.match(noMapResponse.headers.get('content-security-policy'), /frame-src 'none'/);
  const globalRoute = 'index.php?route=global-blocks';
  assert.equal((await authorClient(globalRoute)).status, 403);
  assert.equal((await viewerClient(globalRoute)).status, 403);
  assert.equal((await authorClient(globalRoute, { action: 'create', version: '0', title: 'Forbidden', source: '' })).status, 403);
  const globalSourceLayout = JSON.stringify({ rows: [{ id: 'global-row', columns: [{ id: 'global-col', width: 100, blocks: [
    { id: 'shared-heading', type: 'core/heading', version: 1, attributes: { text: 'Shared original', level: 3 } },
    { id: 'shared-contact', type: 'core/contact-form', version: 1, attributes: { heading: 'Shared contact', button: 'Contact shared team' } },
    { id: 'shared-tabs', type: 'core/tabs', version: 1, attributes: { label: 'Shared tabs', panels: [{ heading: 'First', content: 'First panel' }, { heading: 'Second', content: 'Second panel' }] } },
  ] }] }] });
  const globalSourceForm = { action: 'save', version: '0', title: 'Global source', slug: 'global-source', layout: globalSourceLayout };
  const globalSourcePage = await request(admin, globalSourceForm);
  assert.equal(globalSourcePage.status, 303);
  const globalSourceId = new URL(globalSourcePage.location, base).searchParams.get('id');
  const globalVersion = async () => (await request(globalRoute)).body.match(/name="version" value="(\d+)"/)[1];
  const createGlobal = { action: 'create', version: '0', title: 'Shared heading', source: globalSourceId + ':1:shared-heading' };
  assert.equal((await request(globalRoute, { ...createGlobal, csrf: 'bad' })).status, 403);
  assert.equal((await request(globalRoute, { ...createGlobal, source: globalSourceId + ':0:shared-heading' })).status, 422);
  assert.equal((await request(globalRoute, createGlobal)).status, 303);
  assert.equal((await request(globalRoute, createGlobal)).status, 422);
  const globalId = (await request(globalRoute)).body.match(/<h2>Shared heading<\/h2>[\s\S]*?name="id" value="([a-f0-9]{32})"/)?.[1];
  assert.ok(globalId);
  const sharedLayout = JSON.stringify({ rows: [{ id: 'shared-row', columns: [{ id: 'shared-col', width: 100, blocks: [
    { id: 'global-instance', type: 'core/global-block', version: 1, attributes: { reference: globalId } },
  ] }] }] });
  assert.equal((await authorClient(admin, { action: 'save', version: '0', title: 'Forbidden shared', slug: 'forbidden-shared', layout: sharedLayout })).status, 403);
  assert.doesNotMatch((await authorClient(admin)).body, /Shared heading/);
  const sharedHost = await request(admin, { action: 'publish', version: '0', title: 'Shared host one', slug: 'shared-one', layout: sharedLayout });
  assert.equal(sharedHost.status, 303);
  assert.equal((await request(admin, { action: 'publish', version: '0', title: 'Shared host two', slug: 'shared-two', layout: sharedLayout })).status, 303);
  assert.match((await request('index.php?page=shared-one')).body, /Shared original/);
  assert.match((await request('index.php?page=shared-two')).body, /Shared original/);
  assert.equal((await request(globalRoute, { action: 'delete', id: globalId, version: await globalVersion(), confirm: 'yes' })).status, 422);
  assert.equal((await request(globalRoute, { action: 'update', id: globalId, version: await globalVersion(), title: 'Shared heading', source: new URL(sharedHost.location, base).searchParams.get('id') + ':1:global-instance' })).status, 422);
  const updatedSource = globalSourceLayout.replace('Shared original', 'Shared updated');
  assert.equal((await request(globalSourcePage.location, { ...globalSourceForm, version: '1', layout: updatedSource })).status, 303);
  assert.equal((await request(globalRoute, { action: 'update', id: globalId, version: await globalVersion(), title: 'Shared heading', source: globalSourceId + ':2:shared-heading' })).status, 303);
  assert.match((await request('index.php?page=shared-one')).body, /Shared updated/);
  assert.match((await request('index.php?page=shared-two')).body, /Shared updated/);
  assert.match((await request('index.php?search=Shared%20updated')).body, /Shared host one/);
  assert.equal((await request(globalRoute, { action: 'create', version: await globalVersion(), title: 'Revision-only block', source: globalSourceId + ':2:shared-heading' })).status, 303);
  const revisionGlobalId = (await request(globalRoute)).body.match(/<h2>Revision-only block<\/h2>[\s\S]*?name="id" value="([a-f0-9]{32})"/)?.[1];
  assert.ok(revisionGlobalId);
  const revisionLayout = sharedLayout.replace(globalId, revisionGlobalId);
  const revisionHost = await request(admin, { action: 'save', version: '0', title: 'Revision-only host', slug: 'revision-global', layout: revisionLayout });
  assert.equal(revisionHost.status, 303);
  assert.equal((await request(revisionHost.location, { action: 'save', version: '1', title: 'Revision-only host', slug: 'revision-global', layout: '{"rows":[]}' })).status, 303);
  assert.equal((await request(globalRoute, { action: 'delete', id: revisionGlobalId, version: await globalVersion(), confirm: 'yes' })).status, 422);
  assert.equal((await request(revisionHost.location, { action: 'delete', version: '2', confirm: 'yes' })).status, 303);
  assert.equal((await request(globalRoute, { action: 'delete', id: revisionGlobalId, version: await globalVersion(), confirm: 'yes' })).status, 303);

  assert.equal((await request(globalRoute, { action: 'create', version: await globalVersion(), title: 'Shared contact', source: globalSourceId + ':2:shared-contact' })).status, 303);
  const globalContactId = (await request(globalRoute)).body.match(/<h2>Shared contact<\/h2>[\s\S]*?name="id" value="([a-f0-9]{32})"/)?.[1];
  assert.ok(globalContactId);
  const sharedContactLayout = sharedLayout.replace(globalId, globalContactId).replace('global-instance', 'shared-form-instance');
  const sharedContactHost = await request(admin, { action: 'publish', version: '0', title: 'Shared contact page', slug: 'shared-contact-page', layout: sharedContactLayout });
  assert.equal(sharedContactHost.status, 303);
  const sharedContactPageId = new URL(sharedContactHost.location, base).searchParams.get('id');
  assert.match((await request('index.php?page=shared-contact-page')).body, /Contact shared team/);
  const sharedContactRoute = 'index.php?route=contact-form&page=' + sharedContactPageId + '&widget=shared-form-instance';
  const globalVisitor = separateClient();
  const contactGet = await globalVisitor(sharedContactRoute);
  assert.equal(contactGet.status, 200);
  const globalNonce = contactGet.body.match(/name="nonce" value="([^"]+)"/)[1];
  const legacySubmissionId = '77777777777777777777777777777777';
  const legacyInboxSite = JSON.parse(await readFile(siteFile, 'utf8'));
  legacyInboxSite.formSubmissions = [{ id: legacySubmissionId, created: 1700000000, page: sharedContactPageId,
    widget: 'shared-form-instance', form: 'Old form', name: 'Legacy visitor', email: 'legacy@example.test', message: 'Preserved legacy message' }];
  await writeFile(siteFile, JSON.stringify(legacyInboxSite));
  assert.match((await request('index.php?route=submissions')).body, /Preserved legacy message/);
  const legacyInboxDownload = await fetch(new URL('index.php?route=backup-download', base), { headers: { cookie }, redirect: 'manual' });
  assert.equal(legacyInboxDownload.status, 200);
  const legacyInboxBackup = Buffer.from(await legacyInboxDownload.arrayBuffer());
  const globalSubmit = await globalVisitor(sharedContactRoute, { nonce: globalNonce, name: 'Global visitor', email: 'global@example.test', message: 'Global form works' });
  assert.equal(globalSubmit.status, 200);
  assert.match(globalSubmit.body, /Your message was received/);
  const migratedInboxSite = JSON.parse(await readFile(siteFile, 'utf8'));
  assert.equal(migratedInboxSite.submissionStorage, 1);
  assert.equal('formSubmissions' in migratedInboxSite, false);
  assert.equal((await readdir(join(storage, 'submissions'))).length, 2);
  assert.equal(JSON.parse(await readFile(join(storage, 'submissions', legacySubmissionId + '.json'), 'utf8')).submission.message, 'Preserved legacy message');
  assert.equal((await request('submissions/' + legacySubmissionId + '.json')).status, 404);
  assert.equal((await request(globalRoute, { action: 'create', version: await globalVersion(), title: 'Shared tabs', source: globalSourceId + ':2:shared-tabs' })).status, 303);
  const globalTabsId = (await request(globalRoute)).body.match(/<h2>Shared tabs<\/h2>[\s\S]*?name="id" value="([a-f0-9]{32})"/)?.[1];
  assert.ok(globalTabsId);
  const twiceLayout = JSON.stringify({ rows: [{ id: 'twice-row', columns: [{ id: 'twice-col', width: 100, blocks: [
    { id: 'global-tabs-one', type: 'core/global-block', version: 1, attributes: { reference: globalTabsId } },
    { id: 'global-tabs-two', type: 'core/global-block', version: 1, attributes: { reference: globalTabsId } },
  ] }] }] });
  assert.equal((await request(admin, { action: 'publish', version: '0', title: 'Shared tabs page', slug: 'shared-tabs-page', layout: twiceLayout })).status, 303);
  const twiceBody = (await request('index.php?page=shared-tabs-page')).body;
  assert.match(twiceBody, /widget-tabs-global-tabs-one-0-tab/);
  assert.match(twiceBody, /widget-tabs-global-tabs-two-0-tab/);
  assert.equal((twiceBody.match(/src="\.\/assets\/widget-tabs\.js"/g) ?? []).length, 1);
  const beforeGlobalImage = new Set(Array.from((await request(mediaRoute)).body.matchAll(/value="\?media=([a-f0-9]{32})"/g), match => match[1]));
  assert.equal((await upload(png)).status, 303);
  const globalImageId = Array.from((await request(mediaRoute)).body.matchAll(/value="\?media=([a-f0-9]{32})"/g), match => match[1]).find(id => !beforeGlobalImage.has(id));
  assert.ok(globalImageId);
  const imageSourceLayout = JSON.stringify({ rows: [{ id: 'image-row', columns: [{ id: 'image-col', width: 100, blocks: [
    { id: 'shared-image', type: 'core/image', version: 1, attributes: { source: '?media=' + globalImageId } },
  ] }] }] });
  const imageSource = await request(admin, { action: 'save', version: '0', title: 'Shared image source', slug: 'shared-image-source', layout: imageSourceLayout });
  assert.equal(imageSource.status, 303);
  const imageSourceId = new URL(imageSource.location, base).searchParams.get('id');
  assert.equal((await request(globalRoute, { action: 'create', version: await globalVersion(), title: 'Shared image', source: imageSourceId + ':1:shared-image' })).status, 303);
  assert.equal((await request(imageSource.location, { action: 'delete', version: '1', confirm: 'yes' })).status, 303);
  assert.equal((await request(mediaRoute, { action: 'delete', id: globalImageId, confirm: 'yes' })).status, 422);
  assert.match((await request(mediaRoute)).body, /In use by a global block/);
  const presetsRoute = 'index.php?route=block-presets';
  assert.equal((await authorClient(presetsRoute)).status, 403);
  assert.equal((await viewerClient(presetsRoute)).status, 403);
  assert.equal((await authorClient(presetsRoute, { action: 'create', version: '0', title: 'Forbidden' })).status, 403);
  const presetVersion = async () => (await request(presetsRoute)).body.match(/name="version" value="(\d+)"/)[1];
  const createPreset = { action: 'create', version: '0', title: 'Shared heading preset', source: globalSourceId + ':2:shared-heading' };
  assert.equal((await request(presetsRoute, { ...createPreset, csrf: 'bad' })).status, 403);
  assert.equal((await request(presetsRoute, { ...createPreset, source: globalSourceId + ':1:shared-heading' })).status, 422);
  assert.equal((await request(presetsRoute, createPreset)).status, 303);
  assert.equal((await request(presetsRoute, createPreset)).status, 422);
  const presetId = (await request(presetsRoute)).body.match(/<h2>Shared heading preset<\/h2>[\s\S]*?name="id" value="([a-f0-9]{32})"/)?.[1];
  assert.ok(presetId);
  assert.equal((await authorClient(presetsRoute + '&load=' + presetId)).status, 403);
  const savedPreset = JSON.parse((await request(presetsRoute + '&load=' + presetId)).body).block;
  assert.equal(savedPreset.attributes.text, 'Shared updated');
  savedPreset.id = 'independent-copy';
  const independentLayout = JSON.stringify({ rows: [{ id: 'preset-row', columns: [{ id: 'preset-col', width: 100, blocks: [savedPreset] }] }] });
  assert.equal((await request(admin, { action: 'publish', version: '0', title: 'Independent preset page', slug: 'independent-preset', layout: independentLayout })).status, 303);
  const revisedPresetSource = updatedSource.replace('Shared updated', 'Preset revised');
  assert.equal((await request(globalSourcePage.location, { ...globalSourceForm, version: '2', layout: revisedPresetSource })).status, 303);
  assert.equal((await request(presetsRoute, { action: 'update', id: presetId, version: await presetVersion(), title: 'Shared heading preset', source: globalSourceId + ':3:shared-heading' })).status, 303);
  assert.equal(JSON.parse((await request(presetsRoute + '&load=' + presetId)).body).block.attributes.text, 'Preset revised');
  assert.match((await request('index.php?page=independent-preset')).body, /Shared updated/);
  assert.doesNotMatch((await request('index.php?page=independent-preset')).body, /Preset revised/);
  for (const [kind, route, id, versionField, readVersion, contentKey] of [
    ['layout', layoutsRoute, libraryId, 'libraryVersion', libraryVersion, 'layout'],
    ['preset', presetsRoute, presetId, 'version', presetVersion, 'block'],
  ]) {
    const exportUrl = route + '&export=' + id;
    assert.equal((await authorClient(exportUrl)).status, 403);
    assert.equal((await viewerClient(exportUrl)).status, 403);
    assert.equal((await authorClient(route, { action: 'import' })).status, 403);
    assert.equal((await request(route + '&export=' + '0'.repeat(32))).status, 404);
    const exported = await fetch(new URL(exportUrl, base), { headers: { cookie } });
    assert.equal(exported.status, 200);
    assert.equal(exported.headers.get('content-disposition'), 'attachment; filename="structura-' + kind + '.json"');
    assert.equal(exported.headers.get('cache-control'), 'no-store');
    const document = await exported.json();
    assert.equal(document.schemaVersion, 1);
    assert.equal(document.kind, kind);
    assert.deepEqual(document.item[contentKey], JSON.parse((await request(route + '&load=' + id)).body)[contentKey]);
    const version = await readVersion();
    const fields = { action: 'import', [versionField]: version };
    const broken = structuredClone(document);
    const widget = kind === 'layout' ? broken.item.layout.rows[0].columns[0].blocks[0] : broken.item.block;
    widget.version = 999;
    assert.equal((await importLibraryFile(route, JSON.stringify(broken), fields)).status, 422);
    assert.equal((await importLibraryFile(route, ' '.repeat(502001), fields)).status, 422);
    assert.equal((await importLibraryFile(route, '{', fields)).status, 422);
    assert.equal((await importLibraryFile(route, JSON.stringify({ ...document, schemaVersion: 2 }), fields)).status, 422);
    assert.equal((await importLibraryFile(route, JSON.stringify(document), { ...fields, csrf: 'bad' })).status, 403);
    assert.equal(await readVersion(), version);
    document.item.title = 'Imported ' + kind;
    assert.equal((await importLibraryFile(route, JSON.stringify(document), fields)).status, 303);
    const screen = await request(route);
    const importedId = screen.body.match(new RegExp('>Imported ' + kind + '</h2>[\\s\\S]*?name="id" value="([a-f0-9]{32})"'))?.[1];
    assert.ok(importedId && importedId !== id);
    assert.deepEqual(JSON.parse((await request(route + '&load=' + importedId)).body)[contentKey], document.item[contentKey]);
    assert.equal((await importLibraryFile(route, JSON.stringify(document), fields)).status, 422);
  }
  const beforePresetImages = new Set(Array.from((await request(mediaRoute)).body.matchAll(/value="\?media=([a-f0-9]{32})"/g), match => match[1]));
  assert.equal((await upload(png)).status, 303);
  const presetImageId = Array.from((await request(mediaRoute)).body.matchAll(/value="\?media=([a-f0-9]{32})"/g), match => match[1]).find(id => !beforePresetImages.has(id));
  assert.ok(presetImageId);
  const presetImageLayout = imageSourceLayout.replace(globalImageId, presetImageId);
  const presetImageSource = await request(admin, { action: 'save', version: '0', title: 'Preset image source', slug: 'preset-image-source', layout: presetImageLayout });
  assert.equal(presetImageSource.status, 303);
  const presetImageSourceId = new URL(presetImageSource.location, base).searchParams.get('id');
  assert.equal((await request(presetsRoute, { action: 'create', version: await presetVersion(), title: 'Image preset', source: presetImageSourceId + ':1:shared-image' })).status, 303);
  assert.equal((await request(presetImageSource.location, { action: 'delete', version: '1', confirm: 'yes' })).status, 303);
  assert.equal((await request(mediaRoute, { action: 'delete', id: presetImageId, confirm: 'yes' })).status, 422);
  assert.match((await request(mediaRoute)).body, /In use by a block preset/);



  const contactLayout = JSON.stringify({ rows: [{ id: 'contact-row', columns: [{ id: 'contact-column', width: 100, blocks: [
    { id: 'contact-widget', type: 'core/contact-form', version: 1, attributes: { heading: 'Talk to us', button: 'Contact our team' } },
  ] }] }] });
  const contactForm = { title: 'Contact page', slug: 'contact-page', version: '0', layout: contactLayout, action: 'publish' };
  const contactPage = await request(admin, contactForm);
  assert.equal(contactPage.status, 303);
  const contactPageId = new URL(contactPage.location, base).searchParams.get('id');
  const contactRoute = 'index.php?route=contact-form&page=' + contactPageId + '&widget=contact-widget';
  assert.match((await request('index.php?page=contact-page')).body, /Contact our team/);
  assert.equal((await request('index.php?route=contact-form&page=' + contactPageId + '&widget=missing')).status, 404);
  assert.doesNotMatch((await request('index.php?route=submissions', undefined, true)).body, /Contact submissions/);
  const contactPageMarkup = await request(contactRoute);
  assert.match(contactPageMarkup.body, /<title>Contact · Test Site<\/title>/);
  assert.match((await request('index.php?route=submissions')).body, /<title>Submissions · Test Site<\/title>/);
  const contactNonce = contactPageMarkup.body.match(/name="nonce" value="([^"]+)"/)[1];
  const contactFields = { nonce: contactNonce, name: 'A Reader', email: 'reader@example.test', message: '<Hello> from a visitor' };
  assert.equal((await request(contactRoute, { ...contactFields, csrf: 'invalid' })).status, 403);
  assert.equal((await request(contactRoute, { ...contactFields, email: 'not an address' })).status, 422);
  assert.equal((await request(contactRoute, { ...contactFields, website: 'spam' })).status, 422);
  const siteBeforeSubmission = await readFile(siteFile, 'utf8');
  const submittedContact = await request(contactRoute, contactFields);
  assert.equal(await readFile(siteFile, 'utf8'), siteBeforeSubmission);
  assert.equal(submittedContact.status, 200);
  assert.match(submittedContact.body, /Your message was received/);
  assert.equal((await request(contactRoute, contactFields)).status, 422);
  const inbox = await request('index.php?route=submissions');
  assert.match(inbox.body, /reader@example\.test/);
  assert.match(inbox.body, /&lt;Hello&gt; from a visitor/);
  const submissionId = inbox.body.match(/name="id" value="([a-f0-9]{32})"/)[1];
  assert.equal((await request('index.php?route=submissions', { action: 'delete', id: submissionId })).status, 422);
  assert.equal((await request('index.php?route=submissions', { action: 'delete', id: submissionId, confirm: 'yes', csrf: 'bad' })).status, 403);
  const customContactLayout = { rows: [{ id: 'custom-row', columns: [{ id: 'custom-col', width: 100, blocks: [
    { id: 'custom-contact', type: 'core/contact-form', version: 1, attributes: { heading: 'Registration', fields: [
      { label: 'Organization', type: 'text', required: 'yes' },
      { label: 'Session', type: 'select', required: 'yes', options: 'Morning\nAfternoon' },
      { label: 'Additional email', type: 'email' },
      { label: 'Notes', type: 'textarea' },
      { label: 'Agree to terms', type: 'checkbox', required: 'yes' },
    ] } },
  ] }] }] };
  const customContactForm = { action: 'publish', version: '0', title: 'Registration page', slug: 'registration-page', layout: JSON.stringify(customContactLayout) };
  assert.equal((await request(admin, customContactForm, true)).status, 403);
  const badContactLayout = structuredClone(customContactLayout);
  badContactLayout.rows[0].columns[0].blocks[0].attributes.fields[1].options = 'Morning\nMorning';
  assert.equal((await request(admin, { ...customContactForm, layout: JSON.stringify(badContactLayout) })).status, 422);
  badContactLayout.rows[0].columns[0].blocks[0].attributes.fields[1].options = 'Morning';
  badContactLayout.rows[0].columns[0].blocks[0].attributes.fields[1].label = 'Organization';
  assert.equal((await request(admin, { ...customContactForm, layout: JSON.stringify(badContactLayout) })).status, 422);
  const customContactPage = await request(admin, customContactForm);
  assert.equal(customContactPage.status, 303);
  const customContactId = new URL(customContactPage.location, base).searchParams.get('id');
  const customContactRoute = 'index.php?route=contact-form&page=' + customContactId + '&widget=custom-contact';
  const customVisitor = separateClient();
  const customGet = await customVisitor(customContactRoute);
  const customNonce = customGet.body.match(/name="nonce" value="([^"]+)"/)[1];
  const customVersion = customGet.body.match(/name="fieldsVersion" value="([^"]+)"/)[1];
  assert.match(customGet.body, /Organization[\s\S]*Session[\s\S]*Morning[\s\S]*Afternoon/);
  const customAnswers = { nonce: customNonce, fieldsVersion: customVersion, name: 'Visitor', email: 'visitor@example.test', message: 'Registration request',
    extra_0: 'Example <School>', extra_1: 'Morning', extra_2: 'other@example.test', extra_3: 'Please help <me>', extra_4: 'yes' };
  assert.equal((await customVisitor(customContactRoute, { ...customAnswers, extra_0: '' })).status, 422);
  assert.equal((await customVisitor(customContactRoute, { ...customAnswers, extra_1: 'Evening' })).status, 422);
  assert.equal((await customVisitor(customContactRoute, { ...customAnswers, extra_2: 'invalid' })).status, 422);
  assert.equal((await customVisitor(customContactRoute, { ...customAnswers, extra_4: '' })).status, 422);
  assert.equal((await customVisitor(customContactRoute, { ...customAnswers, extra_0: 'x'.repeat(201) })).status, 422);
  assert.equal((await customVisitor(customContactRoute, customAnswers)).status, 200);
  const customInbox = (await request('index.php?route=submissions')).body;
  assert.match(customInbox, /<dt>Organization<\/dt><dd class="copy">Example &lt;School&gt;<\/dd>/);
  assert.match(customInbox, /<dt>Notes<\/dt><dd class="copy">Please help &lt;me&gt;<\/dd>/);
  const formulaVisitor = separateClient();
  const formulaGet = await formulaVisitor(customContactRoute);
  const formulaNonce = formulaGet.body.match(/name="nonce" value="([^"]+)"/)[1];
  const formulaVersion = formulaGet.body.match(/name="fieldsVersion" value="([^"]+)"/)[1];
  assert.equal((await formulaVisitor(customContactRoute, { ...customAnswers, nonce: formulaNonce, fieldsVersion: formulaVersion,
    name: '=1+2', message: 'Line one, "quoted"\nLine two', extra_0: '+cmd', extra_3: '@unsafe' })).status, 200);
  const submissionRoute = 'index.php?route=submissions';
  assert.equal((await editorClient(submissionRoute, { action: 'export', format: 'json' })).status, 403);
  assert.equal((await viewerClient(submissionRoute, { action: 'export', format: 'csv' })).status, 403);
  assert.equal((await request(submissionRoute, { action: 'export', format: 'json', csrf: 'bad' })).status, 403);
  assert.equal((await request(submissionRoute, { action: 'export', format: 'xml' })).status, 422);
  const downloadSubmissions = format => fetch(new URL(submissionRoute, base), { method: 'POST', headers: { cookie },
    body: new URLSearchParams({ csrf, action: 'export', format }) });
  const jsonExport = await downloadSubmissions('json');
  assert.equal(jsonExport.status, 200);
  assert.match(jsonExport.headers.get('content-type'), /^application\/json/);
  assert.match(jsonExport.headers.get('content-disposition'), /attachment; filename="structura-submissions.json"/);
  assert.equal(jsonExport.headers.get('cache-control'), 'no-store');
  const exported = await jsonExport.json();
  assert.equal(exported.schemaVersion, 1);
  assert.ok(exported.submissions.some(item => item.id === legacySubmissionId && item.message === 'Preserved legacy message'));
  const formulaSubmission = exported.submissions.find(item => item.name === '=1+2');
  assert.equal(formulaSubmission.answers[0].value, '+cmd');
  assert.equal(formulaSubmission.answers[3].value, '@unsafe');
  const csvExport = await downloadSubmissions('csv');
  assert.equal(csvExport.status, 200);
  assert.match(csvExport.headers.get('content-type'), /^text\/csv/);
  assert.match(csvExport.headers.get('content-disposition'), /attachment; filename="structura-submissions.csv"/);
  assert.equal(csvExport.headers.get('cache-control'), 'no-store');
  const csv = await csvExport.text();
  const records = [];
  let row = [], cell = '', quoted = false;
  for (let i = 0; i < csv.length; i++) {
    const char = csv[i];
    if (quoted && char === '"' && csv[i + 1] === '"') { cell += '"'; i++; }
    else if (char === '"') quoted = !quoted;
    else if (!quoted && char === ',') { row.push(cell); cell = ''; }
    else if (!quoted && char === '\r' && csv[i + 1] === '\n') { row.push(cell); records.push(row); row = []; cell = ''; i++; }
    else cell += char;
  }
  assert.equal(quoted, false);
  const columns = records[0];
  const formulaRow = records.find(record => record[0] === formulaSubmission.id);
  assert.equal(formulaRow[columns.indexOf('name')], "'=1+2");
  assert.equal(formulaRow[columns.indexOf('message')], 'Line one, "quoted"\nLine two');
  assert.equal(formulaRow[columns.indexOf('answer_1_label')], 'Organization');
  assert.equal(formulaRow[columns.indexOf('answer_1_value')], "'+cmd");
  assert.equal(formulaRow[columns.indexOf('answer_4_value')], "'@unsafe");
  const staleCustomGet = await customVisitor(customContactRoute);
  const staleCustomNonce = staleCustomGet.body.match(/name="nonce" value="([^"]+)"/)[1];
  const updatedContactLayout = structuredClone(customContactLayout);
  updatedContactLayout.rows[0].columns[0].blocks[0].attributes.fields[0].label = 'Affiliation';
  assert.equal((await request(customContactPage.location, { ...customContactForm, version: '1', layout: JSON.stringify(updatedContactLayout) })).status, 303);
  assert.equal((await customVisitor(customContactRoute, { ...customAnswers, nonce: staleCustomNonce })).status, 422);
  assert.match((await request('index.php?route=submissions')).body, /<dt>Organization<\/dt>/);
  const pluginsRoute = 'index.php?route=plugins';
  const pluginVersion = async () => (await request(pluginsRoute)).body.match(/name="version" value="(\d+)"/)[1];
  assert.doesNotMatch((await request(pluginsRoute, undefined, true)).body, /Activate Notice/);
  assert.match((await request(pluginsRoute)).body, /Activate Notice/);
  assert.equal((await request(pluginsRoute, { action: 'activate', version: '0', plugin: 'notice', csrf: 'bad' })).status, 403);
  assert.equal((await request(pluginsRoute, { action: 'activate', version: '0', plugin: '../notice' })).status, 422);
  assert.equal((await request(pluginsRoute, { action: 'activate', version: '0', plugin: 'missing' })).status, 422);
  const brokenPluginId = 'test-' + randomUUID().replaceAll('-', '');
  const brokenPluginDir = join('plugins', brokenPluginId);
  await mkdir(brokenPluginDir);
  try {
    const manifestPath = join(brokenPluginDir, 'plugin.json');
    const entryPath = join(brokenPluginDir, 'plugin.php');
    await writeFile(entryPath, '<?php return static function ($registry): void { throw new RuntimeException("intentional test failure"); };');
    await writeFile(manifestPath, JSON.stringify({ id: brokenPluginId, name: 'Test plugin', version: '1.0.0', minPhp: '99.0.0' }));
    assert.match((await request(pluginsRoute)).body, /Incompatible with this PHP version/);
    assert.equal((await request(pluginsRoute, { action: 'activate', version: '0', plugin: brokenPluginId })).status, 422);
    await writeFile(manifestPath, JSON.stringify({ id: brokenPluginId, name: 'Test plugin', version: '1.0.0', minPhp: '8.2.0' }));
    assert.equal((await request(pluginsRoute, { action: 'activate', version: '0', plugin: brokenPluginId })).status, 422);
    assert.equal(await pluginVersion(), '0');
  } finally {
    await rm(join(brokenPluginDir, 'plugin.php'), { force: true });
    await rm(join(brokenPluginDir, 'plugin.json'), { force: true });
    await rmdir(brokenPluginDir);
  }
  assert.equal((await request(pluginsRoute, { action: 'activate', version: '0', plugin: 'notice' })).status, 303);
  assert.equal((await request(pluginsRoute, { action: 'deactivate', version: '0', plugin: 'notice' })).status, 422);
  assert.match((await request('index.php?route=widgets&q=notice')).body, /Notice/);
  const pluginLayout = JSON.stringify({ rows: [{ id: 'plugin-row', columns: [{ id: 'plugin-column', width: 100, blocks: [
    { id: 'plugin-widget', type: 'notice/notice', version: 1, attributes: { title: 'Library notice', message: '<Open today>', tone: 'success' } },
  ] }] }] });
  const pluginPage = await request(admin, { title: 'Plugin page', slug: 'plugin-page', version: '0', layout: pluginLayout, action: 'publish' });
  assert.equal(pluginPage.status, 303);
  assert.match((await request('index.php?page=plugin-page')).body, /widget-notice-success[\s\S]*&lt;Open today&gt;/);
  assert.match((await request('index.php?search=Open%20today')).body, /plugin-page/);
  assert.equal((await request(pluginsRoute, { action: 'deactivate', version: '1', plugin: 'notice' })).status, 303);
  assert.doesNotMatch((await request('index.php?page=plugin-page')).body, /Open today/);
  assert.match((await request(pluginPage.location.replace('route=admin', 'route=preview'))).body, /Unavailable widget: notice\/notice/);
  assert.equal((await request(pluginsRoute, { action: 'activate', version: '2', plugin: 'notice' })).status, 303);
  assert.match((await request('index.php?page=plugin-page')).body, /&lt;Open today&gt;/);
  assert.match((await request(pluginsRoute)).body, /Notice label override/);
  const fieldCollection = 'index.php?route=collections&collection=notice-field-test';
  assert.equal((await request('index.php?route=collections', { action: 'create', slug: 'notice-field-test', title: 'Notice field test' })).status, 303);
  assert.match((await request(fieldCollection)).body, /value="notice\/priority">Notice priority/);
  assert.equal((await request(fieldCollection, { action: 'add-field', version: '1', fieldType: 'notice/priority', fieldLabel: 'Priority', fieldKey: 'priority' })).status, 303);
  assert.match((await request(fieldCollection)).body, /name="fields\[priority\]"[\s\S]*Important notice/);
  const priorityEntry = { action: 'publish-entry', version: '0', fieldVersion: '1', title: 'Priority entry', body: 'Entry body', 'fields[priority]': 'important' };
  assert.equal((await request(fieldCollection, { ...priorityEntry, 'fields[priority]': 'unknown' })).status, 422);
  assert.equal((await request(fieldCollection, priorityEntry)).status, 303);
  const priorityId = (await request(fieldCollection)).body.match(/name="id" value="([a-f0-9]{32})"/)[1];
  const priorityUrl = 'index.php?collection=notice-field-test&entry=' + priorityId;
  assert.match((await request(priorityUrl)).body, /Important notice/);
  const removePriority = { action: 'delete-field', version: '3', fieldKey: 'priority', confirm: 'yes' };
  assert.equal((await request(fieldCollection, removePriority)).status, 422);
  assert.equal((await request(fieldCollection, { action: 'add-field', version: '3', fieldType: 'text', fieldLabel: 'Unused', fieldKey: 'unused' })).status, 303);
  assert.equal((await request(fieldCollection, { action: 'delete-field', version: '4', fieldKey: 'unused' })).status, 422);
  assert.equal((await request(fieldCollection, { action: 'delete-field', version: '3', fieldKey: 'unused', confirm: 'yes' })).status, 422);
  assert.equal((await request(fieldCollection, { action: 'delete-field', version: '4', fieldKey: 'unused', confirm: 'yes' })).status, 303);
  assert.doesNotMatch((await request(fieldCollection)).body, /Rename Unused/);

  const noticeScreen = 'index.php?route=plugin-screen&plugin=notice';
  assert.match((await request(admin)).body, /Plugin screens[\s\S]*Notice widget/);
  assert.match((await editorClient(admin)).body, /Plugin screens[\s\S]*Notice widget/);
  assert.doesNotMatch((await request(noticeScreen, undefined, true)).body, /Published notice label/);
  assert.equal((await viewerClient(noticeScreen)).status, 403);
  assert.equal((await editorClient(noticeScreen)).status, 200);
  assert.equal((await request(noticeScreen, { action: 'save' })).status, 403);
  assert.equal((await request(noticeScreen)).robots, 'noindex, nofollow');

  const settingsVersion = await pluginVersion();
  const noticeSettings = { action: 'save-settings', plugin: 'notice', version: settingsVersion, 'settings[label]': 'Site <bulletin>' };
  assert.equal((await request(pluginsRoute, { ...noticeSettings, csrf: 'bad' })).status, 403);
  assert.equal((await request(pluginsRoute, { ...noticeSettings, 'settings[other]': 'Unexpected' })).status, 422);
  assert.equal((await request(pluginsRoute, { ...noticeSettings, 'settings[label]': 'a'.repeat(501) })).status, 422);
  assert.equal((await request(pluginsRoute, noticeSettings)).status, 303);
  assert.equal((await request(pluginsRoute, noticeSettings)).status, 422);
  assert.match((await request(pluginsRoute)).body, /value="Site &lt;bulletin&gt;"/);
  assert.match((await request('index.php?page=plugin-page')).body, /Site &lt;bulletin&gt;/);
  assert.match((await editorClient(noticeScreen)).body, /<dd>Site &lt;bulletin&gt;<\/dd>/);

  assert.equal((await request(pluginsRoute, { action: 'deactivate', plugin: 'notice', version: await pluginVersion() })).status, 303);
  assert.equal((await editorClient(noticeScreen)).status, 404);
  assert.match((await request(priorityUrl)).body, /Important notice/);
  assert.doesNotMatch((await request(fieldCollection)).body, /value="notice\/priority">Notice priority/);
  assert.equal((await request(fieldCollection, { action: 'add-field', version: '5', fieldType: 'notice/priority', fieldLabel: 'New priority', fieldKey: 'other' })).status, 422);
  assert.equal((await request(fieldCollection, { ...priorityEntry, id: priorityId, version: '1', fieldVersion: '3', 'fields[priority]': 'routine' })).status, 303);
  assert.match((await request(priorityUrl)).body, /Routine/);
  assert.equal((await request(fieldCollection, { action: 'delete-entry', id: priorityId, version: '2', confirm: 'yes' })).status, 303);
  assert.equal((await request(fieldCollection, { action: 'delete-collection', version: '7', confirm: 'yes' })).status, 303);

  assert.doesNotMatch((await editorClient(admin)).body, /route=plugin-screen/);

  assert.equal((await request(pluginsRoute, { action: 'activate', plugin: 'notice', version: await pluginVersion() })).status, 303);
  assert.match((await request('index.php?page=plugin-page')).body, /Site &lt;bulletin&gt;/);
  assert.equal((await request(pluginsRoute, { ...noticeSettings, version: await pluginVersion(), 'settings[label]': '' })).status, 303);
  assert.match((await request('index.php?page=plugin-page')).body, /<strong>Success<\/strong>/);

  if (execFileSync(php, [...phpArgs, '-r', 'echo (int) extension_loaded("zip");']).toString() === '1') {
    const archivePath = join(storage, 'plugin-fixture.zip');
    const makePlugin = async (minPhp, id = 'packaged-notice', minNotice = '1.0.0') => {
      await rm(archivePath, { force: true });
      execFileSync(php, [...phpArgs, '-r', `
        $zip = new ZipArchive();
        if ($zip->open($argv[1], ZipArchive::CREATE) !== true) exit(1);
        $zip->addFromString('plugin.json', json_encode(['id' => $argv[2], 'name' => 'Packaged Notice', 'version' => '1.0.0', 'minPhp' => $argv[3], 'requires' => $argv[2] === 'notice' ? [] : ['notice' => $argv[4]], 'settings' => ['label' => ['label' => 'Packaged label', 'default' => '']], 'migrationVersion' => 2, 'admin' => ['role' => 'administrator', 'label' => 'Packaged management']]));
        $zip->addFromString('plugin.php', '<?php return require __DIR__ . "/parts/notice.php";');
        $zip->addFromString('admin.php', '<?php return static fn (array $s): string => "<p>Packaged administration</p>";');
        $zip->addFromString('parts/notice.php', str_replace("notice/notice", "packaged-notice/notice", file_get_contents("plugins/notice/plugin.php")));
        $zip->addFromString('migrations.php', $argv[2] === 'broken-migration'
          ? '<?php return [1 => static fn (array $s): array => ["label" => "Partial"], 2 => static fn (): array => throw new RuntimeException("Broken migration")];'
          : '<?php return [1 => static fn (array $s): array => ["label" => "Migrated"], 2 => static fn (array $s): array => ["label" => $s["label"] . " label"]];');
        if (!$zip->close()) exit(1);
      `, archivePath, id, minPhp, minNotice]);
      return readFile(archivePath);
    };
    const version = await pluginVersion();
    const installPlugin = (bytes, token = csrf) => {
      const form = new FormData();
      form.set('csrf', token);
      form.set('action', 'install');
      form.set('version', version);
      form.set('package', new Blob([bytes], { type: 'application/zip' }), 'plugin.zip');
      return fetch(new URL(pluginsRoute, base), { method: 'POST', headers: { cookie }, body: form, redirect: 'manual' });
    };
    assert.match((await request(pluginsRoute)).body, /Install plugin/);
    assert.equal((await installPlugin(await makePlugin('99.0.0'))).status, 422);
    assert.deepEqual(await readdir(join(storage, 'plugin-packages')), []);
    const pluginPackage = await makePlugin('8.2.0');
    assert.equal((await installPlugin(pluginPackage, 'bad')).status, 403);
    assert.equal((await installPlugin(pluginPackage)).status, 303);
    assert.equal((await installPlugin(pluginPackage)).status, 422);
    assert.equal((await installPlugin(await makePlugin('8.2.0', 'notice'))).status, 422);
    assert.equal((await request('plugin-packages/packaged-notice/plugin.php')).status, 404);
    const changePlugin = async (action, plugin = 'packaged-notice') => request(pluginsRoute, { action, version: await pluginVersion(), plugin });
    assert.match((await request(pluginsRoute)).body, /Activate Packaged Notice/);
    assert.match((await request(pluginsRoute)).body, /notice 1\.0\.0 or newer/);
    assert.equal((await changePlugin('deactivate', 'notice')).status, 303);
    const missingDependency = await changePlugin('activate');
    assert.equal(missingDependency.status, 422);
    assert.match(missingDependency.body, /Requires active plugin notice version 1\.0\.0 or newer/);
    assert.equal((await changePlugin('activate', 'notice')).status, 303);

    assert.equal((await changePlugin('activate')).status, 303);
    const packagedScreen = 'index.php?route=plugin-screen&plugin=packaged-notice';
    assert.match((await request(packagedScreen)).body, /Packaged administration/);
    assert.equal((await editorClient(packagedScreen)).status, 404);
    assert.doesNotMatch((await editorClient(admin)).body, /Packaged management/);

    assert.equal((await changePlugin('remove')).status, 422);
    const blockedDeactivation = await changePlugin('deactivate', 'notice');
    assert.equal(blockedDeactivation.status, 422);
    assert.match(blockedDeactivation.body, /Deactivate dependent plugin Packaged Notice first/);

    const packagedPage = await request(admin, { action: 'publish', version: '0', title: 'Packaged widget', slug: 'packaged-widget',
      layout: pluginLayout.replace('notice/notice', 'packaged-notice/notice') });
    assert.equal(packagedPage.status, 303);
    assert.match((await request('index.php?page=packaged-widget')).body, /&lt;Open today&gt;/);
    assert.match((await request('index.php?page=packaged-widget')).body, /Migrated label/);
    const pendingSite = JSON.parse(await readFile(siteFile, 'utf8'));
    assert.equal(pendingSite.pluginMigrationVersions['packaged-notice'], 2);
    pendingSite.pluginMigrationVersions['packaged-notice'] = 1;
    pendingSite.pluginSettings['packaged-notice'].label = 'Earlier';
    await writeFile(siteFile, JSON.stringify(pendingSite));
    assert.doesNotMatch((await request('index.php?page=packaged-widget')).body, /Open today/);
    assert.match((await request(pluginsRoute)).body, /Apply Packaged Notice migrations/);
    assert.equal((await changePlugin('migrate')).status, 303);
    assert.match((await request('index.php?page=packaged-widget')).body, /Earlier label/);
    assert.equal((await changePlugin('migrate')).status, 422);

    assert.equal((await changePlugin('deactivate')).status, 303);
    assert.equal((await changePlugin('remove', 'notice')).status, 422);
    assert.match((await request(pluginsRoute)).body, /Remove Packaged Notice/);
    assert.equal((await changePlugin('remove')).status, 303);
    assert.deepEqual(await readdir(join(storage, 'plugin-packages')), []);
    assert.doesNotMatch((await request('index.php?page=packaged-widget')).body, /Open today/);
    assert.match((await request(packagedPage.location.replace('route=admin', 'route=preview'))).body, /Unavailable widget: packaged-notice\/notice/);
    assert.equal((await request(packagedPage.location, { action: 'delete', version: '1', confirm: 'yes' })).status, 303);
    const tooNewDependency = await makePlugin('8.2.0', 'new-notice', '99.0.0');
    const unmetForm = new FormData();
    unmetForm.set('csrf', csrf);
    unmetForm.set('action', 'install');
    unmetForm.set('version', await pluginVersion());
    unmetForm.set('package', new Blob([tooNewDependency], { type: 'application/zip' }), 'plugin.zip');
    const installedUnmet = await fetch(new URL(pluginsRoute, base), { method: 'POST', headers: { cookie }, body: unmetForm, redirect: 'manual' });
    assert.equal(installedUnmet.status, 303);
    const unmetVersion = await changePlugin('activate', 'new-notice');
    assert.equal(unmetVersion.status, 422);
    assert.match(unmetVersion.body, /version 99\.0\.0 or newer/);
    assert.equal((await changePlugin('remove', 'new-notice')).status, 303);
    const brokenMigration = await makePlugin('8.2.0', 'broken-migration');
    unmetForm.set('version', await pluginVersion());
    unmetForm.set('package', new Blob([brokenMigration], { type: 'application/zip' }), 'plugin.zip');
    assert.equal((await fetch(new URL(pluginsRoute, base), { method: 'POST', headers: { cookie }, body: unmetForm, redirect: 'manual' })).status, 303);
    const beforeFailedMigration = await readFile(siteFile);
    const failedMigration = await changePlugin('activate', 'broken-migration');
    assert.equal(failedMigration.status, 422);
    assert.match(failedMigration.body, /Plugin migration failed/);
    assert.deepEqual(await readFile(siteFile), beforeFailedMigration);
    assert.equal((await changePlugin('remove', 'broken-migration')).status, 303);


    await rm(archivePath);
  } else {
    assert.match((await request(pluginsRoute)).body, /Enable the PHP ZIP extension/);
  }
  const hookPluginId = 'hooks-' + randomUUID().replaceAll('-', '');
  const hookPluginDir = join('plugins', hookPluginId);
  await mkdir(hookPluginDir);
  try {
    const manifestPath = join(hookPluginDir, 'plugin.json');
    const entryPath = join(hookPluginDir, 'plugin.php');
    await writeFile(manifestPath, JSON.stringify({ id: hookPluginId, name: 'Hook test', version: '1.0.0', minPhp: '8.2.0' }));
    await writeFile(entryPath, `<?php
      return static function (BlockRegistry $registry, Hooks $hooks): void {
        $hooks->on('page.beforePublish', static function (string $id, array $snapshot): void {
          if ($snapshot['title'] === 'Hook blocked') throw new DomainException('Publication blocked by hook.');
        });
        $hooks->on('block.rendered', static function (string $markup, array $block, array $values): string {
          return $block['type'] === 'core/heading' && $values['text'] === 'Layout heading'
            ? $markup . '<span data-hook-marker>Hook applied</span>' : $markup;
        });
      };`);
    assert.equal((await request(pluginsRoute, { action: 'activate', version: await pluginVersion(), plugin: hookPluginId })).status, 303);
    assert.match((await request()).body, /data-hook-marker>Hook applied/);
    const deniedPublish = await request(admin, { title: 'Hook blocked', slug: 'hook-blocked', version: '0', action: 'publish' });
    assert.equal(deniedPublish.status, 422);
    assert.match(deniedPublish.body, /Publication blocked by hook/);
    assert.equal((await request('index.php?page=hook-blocked')).status, 404);
    const permittedDraft = await request(admin, { title: 'Hook blocked', slug: 'hook-blocked', version: '0', action: 'save' });
    assert.equal(permittedDraft.status, 303);
    assert.equal((await request(permittedDraft.location, { action: 'schedule', version: '1', publishAt: futurePublication })).status, 303);
    await makeScheduleDue(permittedDraft.location);
    assert.throws(publishingJob, error => error.status === 1 && error.stderr.includes('Publication blocked by hook.'));
    assert.match((await request(permittedDraft.location)).body, /Awaiting scheduled publication/);
    assert.equal((await request('index.php?page=hook-blocked')).status, 404);
    assert.equal((await request(pluginsRoute, { action: 'deactivate', version: await pluginVersion(), plugin: hookPluginId })).status, 303);
    assert.doesNotMatch((await request()).body, /data-hook-marker/);
    assert.match(publishingJob(), /Published 1 page/);
    assert.equal((await request('index.php?page=hook-blocked')).status, 200);
  } finally {
    await rm(join(hookPluginDir, 'plugin.php'), { force: true });
    await rm(join(hookPluginDir, 'plugin.json'), { force: true });
    await rmdir(hookPluginDir);
  }
  const scheduledPlugin = 'scheduler-' + randomUUID().replaceAll('-', '');
  const scheduledPluginRoot = join('plugins', scheduledPlugin);
  const jobLog = join(storage, 'test-plugin-job.log');
  const gate = join(storage, 'test-plugin-job.gate');
  const stateFile = join(storage, 'plugin-schedule.json');
  const pluginJobArgs = [...phpArgs, 'core/maintenance.php', 'plugin-jobs'];
  const pluginJobEnv = { ...process.env, STRUCTURA_STORAGE: storage, TEST_JOB_LOG: jobLog, TEST_JOB_GATE: gate };
  const runPluginJobs = localEnv => execFileSync(php, pluginJobArgs, {
    env: { ...pluginJobEnv, ...localEnv }, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 15000,
  });
  await mkdir(scheduledPluginRoot);
  try {
    const manifest = {
      id: scheduledPlugin, name: 'Scheduled test plugin', version: '1.0.0', minPhp: '8.2.0',
      settings: { label: { default: 'default', label: 'Label' } },
      scheduledJobs: { refresh: { label: 'Refresh scheduled report', interval: 60 }, audit: { label: 'Audit scheduled report', interval: 60 } },
    };
    await writeFile(join(scheduledPluginRoot, 'plugin.json'), JSON.stringify(manifest));
    await writeFile(join(scheduledPluginRoot, 'plugin.php'), '<?php return static function (BlockRegistry $registry): void {};');
    assert.doesNotMatch((await request(pluginsRoute)).body, /Scheduled test plugin/);
    await writeFile(join(scheduledPluginRoot, 'schedule.php'), `<?php
      return [
        'refresh' => static function (array $settings, string $invocation): void {
          file_put_contents(getenv('TEST_JOB_LOG'), 'refresh:' . $settings['label'] . ':' . $invocation . "\\n", FILE_APPEND);
          if (getenv('TEST_JOB_HOLD')) {
            $deadline = microtime(true) + 12;
            while (!file_exists(getenv('TEST_JOB_GATE'))) {
              if (microtime(true) >= $deadline) throw new RuntimeException('Test gate was not released.');
              usleep(25000);
            }
          }
          if (getenv('TEST_JOB_FAIL')) throw new RuntimeException('Test job failure');
        },
        'audit' => static function (array $settings, string $invocation): void {
          file_put_contents(getenv('TEST_JOB_LOG'), 'audit:' . $settings['label'] . ':' . $invocation . "\\n", FILE_APPEND);
        },
      ];`);
    assert.match((await request(pluginsRoute)).body, /Refresh scheduled report · Paused/);
    assert.match(runPluginJobs(), /Completed 0 scheduled/);
    assert.equal((await request(pluginsRoute, { action: 'activate', version: await pluginVersion(), plugin: scheduledPlugin })).status, 303);
    assert.equal((await request(pluginsRoute, { action: 'save-settings', version: await pluginVersion(), plugin: scheduledPlugin,
      'settings[label]': 'configured' })).status, 303);
    assert.match((await request(pluginsRoute)).body, /Refresh scheduled report · Awaiting first run/);
    assert.equal((await editorClient(pluginsRoute)).status, 403);
    assert.throws(() => runPluginJobs({ TEST_JOB_FAIL: '1' }), error => error.status === 1
      && error.stderr.includes(scheduledPlugin + '/refresh') && error.stdout.includes('Completed 1 scheduled'));
    assert.match((await request(pluginsRoute)).body, /Refresh scheduled report · Last attempt failed/);
    assert.match((await request(pluginsRoute)).body, /Audit scheduled report · Last completed/);
    assert.match(runPluginJobs(), /Completed 0 scheduled/);
    const firstResult = JSON.parse(await readFile(stateFile, 'utf8'));
    const refresh = firstResult.jobs[scheduledPlugin + '/refresh'];
    // Make the failed operation eligible without waiting out its production interval.
    refresh.at -= 61;
    await writeFile(stateFile, JSON.stringify(firstResult));
    const child = spawn(php, pluginJobArgs, { env: { ...pluginJobEnv, TEST_JOB_HOLD: '1' }, stdio: 'ignore' });
    const childExit = once(child, 'exit');
    try {
      const deadline = Date.now() + 10000;
      while ((await readFile(jobLog, 'utf8')).trim().split('\n').length < 3) {
        assert.ok(Date.now() < deadline, 'The retry callback did not start');
        await delay(30);
      }
      assert.match(runPluginJobs(), /already running/);
      assert.match((await request(pluginsRoute)).body, /Refresh scheduled report · Last attempt started/);
      assert.equal((await request(pluginsRoute, { action: 'deactivate', version: await pluginVersion(), plugin: scheduledPlugin })).status, 303);
    } finally {
      await writeFile(gate, 'continue');
      assert.deepEqual(await childExit, [0, null]);
    }
    const operations = (await readFile(jobLog, 'utf8')).trim().split('\n');
    assert.deepEqual(operations, [
      'refresh:configured:' + refresh.invocation,
      'audit:configured:' + firstResult.jobs[scheduledPlugin + '/audit'].invocation,
      'refresh:configured:' + refresh.invocation,
    ]);
    assert.match((await request(pluginsRoute)).body, /Refresh scheduled report · Paused/);
    assert.match(runPluginJobs(), /Completed 0 scheduled/);
    assert.deepEqual(JSON.parse(await readFile(stateFile, 'utf8')).jobs, []);
    assert.equal((await request('core/maintenance.php', undefined, true)).status, 404);
  } finally {
    await rm(scheduledPluginRoot, { recursive: true, force: true });
  }
  const richLayout = { rows: [{ id: 'rich-row', columns: [{ id: 'rich-column', width: 100, blocks: [
    { id: 'rich', type: 'core/editor', version: 1, attributes: { blocks: [
      { type: 'heading2', segments: [{ text: 'Our <mission>', format: 'bold' }] },
      { type: 'paragraph', segments: [{ text: 'Read ' }, { text: 'our story', format: 'italic', link: '/story' }] },
      { type: 'bullet', segments: [{ text: 'First goal' }] },
      { type: 'bullet', segments: [{ text: 'Second goal' }] },
    ] } },
  ] }] }] };
  const richForm = { title: 'Rich page', slug: 'rich-page', version: '0', layout: JSON.stringify(richLayout), action: 'publish' };
  assert.equal((await request(admin, richForm, true)).status, 403);
  const badRichLayout = structuredClone(richLayout);
  badRichLayout.rows[0].columns[0].blocks[0].attributes.blocks[1].segments[1].link = 'javascript:alert(1)';
  assert.equal((await request(admin, { ...richForm, layout: JSON.stringify(badRichLayout) })).status, 422);
  const richPage = await request(admin, richForm);
  assert.equal(richPage.status, 303);
  const imageIdsBeforeInline = new Set(Array.from((await request(mediaRoute)).body.matchAll(/value="\?media=([a-f0-9]{32})"/g), match => match[1]));
  assert.equal((await upload(png)).status, 303);
  const inlineImageId = Array.from((await request(mediaRoute)).body.matchAll(/value="\?media=([a-f0-9]{32})"/g), match => match[1]).find(id => !imageIdsBeforeInline.has(id));
  assert.ok(inlineImageId);
  const inlineLayout = structuredClone(richLayout);
  inlineLayout.rows[0].columns[0].blocks[0].attributes.blocks[1].segments.push({ image: '?media=' + inlineImageId, alt: 'Picture <alt>', link: '/gallery' });
  const inlineForm = { ...richForm, title: 'Inline image page', slug: 'inline-image-page', layout: JSON.stringify(inlineLayout) };
  const inlineBad = structuredClone(inlineLayout);
  inlineBad.rows[0].columns[0].blocks[0].attributes.blocks[1].segments.at(-1).text = 'Hidden text';
  assert.equal((await request(admin, { ...inlineForm, layout: JSON.stringify(inlineBad) })).status, 422);
  inlineBad.rows[0].columns[0].blocks[0].attributes.blocks[1].segments[2] = { image: 'javascript:alert(1)', alt: 'Bad' };
  assert.equal((await request(admin, { ...inlineForm, layout: JSON.stringify(inlineBad) })).status, 422);
  inlineBad.rows[0].columns[0].blocks[0].attributes.blocks[1].segments[2] = { image: '?media=' + pdfId, alt: 'Not an image' };
  assert.equal((await request(admin, { ...inlineForm, layout: JSON.stringify(inlineBad) })).status, 422);
  const inlinePage = await request(admin, inlineForm);
  assert.equal(inlinePage.status, 303);
  const inlineMarkup = (await request('index.php?page=inline-image-page')).body;
  assert.match(inlineMarkup, new RegExp('<a href="/gallery"><img src="\\?media=' + inlineImageId + '" alt="Picture &lt;alt&gt;"'));
  assert.equal((await request(mediaRoute, { action: 'delete', id: inlineImageId, confirm: 'yes' })).status, 422);
  const tableLayout = structuredClone(richLayout);
  tableLayout.rows[0].columns[0].blocks[0].attributes.blocks = [{ type: 'table', rows: [
    { cells: [{ header: 'yes', segments: [{ text: 'Name', format: 'bold' }] }, { header: 'yes', segments: [{ text: 'Photo' }] }] },
    { cells: [{ segments: [{ text: 'Ada', link: '/ada' }] }, { segments: [{ image: '?media=' + inlineImageId, alt: 'Portrait' }] }] },
  ] }];
  const tableForm = { ...richForm, title: 'Table editor page', slug: 'table-editor-page', layout: JSON.stringify(tableLayout) };
  assert.equal((await request(admin, tableForm, true)).status, 403);
  const invalidTable = structuredClone(tableLayout);
  invalidTable.rows[0].columns[0].blocks[0].attributes.blocks[0].rows[1].cells.pop();
  assert.equal((await request(admin, { ...tableForm, layout: JSON.stringify(invalidTable) })).status, 422);
  const invalidTableImage = structuredClone(tableLayout);
  invalidTableImage.rows[0].columns[0].blocks[0].attributes.blocks[0].rows[1].cells[1].segments[0].image = '?media=' + pdfId;
  assert.equal((await request(admin, { ...tableForm, layout: JSON.stringify(invalidTableImage) })).status, 422);
  const invalidParagraphImage = structuredClone(tableLayout);
  invalidParagraphImage.rows[0].columns[0].blocks[0].attributes.blocks[0].rows[1].cells[1].paragraphs = [
    { segments: [{ image: '?media=' + pdfId, alt: 'Document' }] },
  ];
  assert.equal((await request(admin, { ...tableForm, layout: JSON.stringify(invalidParagraphImage) })).status, 422);
  const invalidInlineAudio = structuredClone(tableLayout);
  invalidInlineAudio.rows[0].columns[0].blocks[0].attributes.blocks[0].rows[1].cells[1].segments = [{ audio: '?media=' + pdfId }];
  assert.equal((await request(admin, { ...tableForm, layout: JSON.stringify(invalidInlineAudio) })).status, 422);
  const invalidInlineVideo = structuredClone(invalidInlineAudio);
  invalidInlineVideo.rows[0].columns[0].blocks[0].attributes.blocks[0].rows[1].cells[1].segments = [{ video: '?media=' + audioId }];
  assert.equal((await request(admin, { ...tableForm, layout: JSON.stringify(invalidInlineVideo) })).status, 422);
  const tablePage = await request(admin, tableForm);
  assert.equal(tablePage.status, 303);
  const tablePublic = (await request('index.php?page=table-editor-page')).body;
  assert.match(tablePublic, /<table><tbody><tr><th scope="col"><strong>Name<\/strong><\/th><th scope="col">Photo<\/th><\/tr>/);
  assert.match(tablePublic, /<td><a href="\/ada">Ada<\/a><\/td><td><img[^>]+alt="Portrait"/);
  const legacyExtraLayout = structuredClone(richLayout);
  legacyExtraLayout.rows[0].columns[0].blocks[0].attributes.blocks[0].rows = 'legacy opaque data';
  const legacyExtraPage = await request(admin, { ...richForm, title: 'Legacy editor data', slug: 'legacy-editor-data', layout: JSON.stringify(legacyExtraLayout), action: 'save' });
  assert.equal(legacyExtraPage.status, 303);
  assert.match((await request(legacyExtraPage.location)).body, /legacy opaque data/);
  const inlineCarousel = { rows: [{ id: 'r', columns: [{ id: 'c', width: 100, blocks: [{
    id: 'carousel', type: 'core/anything-carousel', version: 1, attributes: { slides: [{ blocks: [
      { type: 'paragraph', segments: [{ image: '?media=' + inlineImageId, alt: 'Carousel image' }] },
    ] }] },
  }] }] }] };
  const inlineCarouselForm = { ...richForm, title: 'Inline carousel', slug: 'inline-carousel', layout: JSON.stringify(inlineCarousel) };
  const invalidInlineCarousel = structuredClone(inlineCarousel);
  invalidInlineCarousel.rows[0].columns[0].blocks[0].attributes.slides[0].blocks[0].segments[0].text = 'Conflicting text';
  assert.equal((await request(admin, { ...inlineCarouselForm, layout: JSON.stringify(invalidInlineCarousel) })).status, 422);
  assert.equal((await request(admin, inlineCarouselForm)).status, 303);
  assert.match((await request('index.php?page=inline-carousel')).body, /alt="Carousel image"/);
  const visualPage = await request(admin, { ...richForm, title: 'Visual editor page', slug: 'visual-editor-page' });
  assert.equal(visualPage.status, 303);
  const richPublic = (await request('index.php?page=rich-page')).body;
  assert.match(richPublic, /<h2 class="copy"><strong>Our &lt;mission&gt;<\/strong><\/h2>/);
  assert.match(richPublic, /Read <a href="\/story"><em>our story<\/em><\/a>/);
  assert.match(richPublic, /<ul><li class="copy">First goal<\/li><li class="copy">Second goal<\/li><\/ul>/);
  assert.match((await request('index.php?search=Second%20goal')).body, /rich-page/);
  const form = { title: 'About', slug: 'about', body: '<b>Original draft</b>', navigationVisible: 'yes', version: '0' };
  const created = await request(admin, { ...form, action: 'save' });
  assert.equal(created.status, 303);
  const edit = created.location;
  const id = new URL(edit, base).searchParams.get('id');
  const preview = 'index.php?route=preview&id=' + id;
  const publicPage = 'index.php?page=about';
  assert.equal((await request(publicPage)).status, 404);
  assert.equal((await request(preview, undefined, true)).status, 403);
  assert.equal((await request(edit, { action: 'set-homepage', version: '1' })).status, 422);
  const ownPreview = await request(preview);
  assert.equal(ownPreview.status, 200);
  assert.match(ownPreview.body, /&lt;b&gt;Original draft&lt;\/b&gt;/);
  assert.equal((await request(edit, { ...form, action: 'publish' })).status, 422);
  assert.equal((await request(edit, { ...form, action: 'publish', version: '1' })).status, 303);

  const child = await request(admin, {
    action: 'publish', title: 'Team', slug: 'team', parent: id, body: 'Child page', seoTitle: 'Meet the team', seoDescription: 'People & projects', version: '0',
  });
  assert.equal(child.status, 303);
  const childId = new URL(child.location, base).searchParams.get('id');
  const publishedChild = await request('index.php?page=about%2Fteam');
  assert.match(publishedChild.body, /Child page/);
  assert.equal((await request(child.location, { action: 'set-homepage', version: '1' })).status, 303);
  assert.match((await request()).body, /Child page/);
  assert.match((await request('index.php?page=home')).body, /Welcome to your new site/);
  assert.equal((await request(child.location, { action: 'archive', version: '1' })).status, 422);
  assert.equal((await request(child.location, { action: 'delete', confirm: 'yes', version: '1' })).status, 422);
  const originalHome = admin + '&id=00000000000000000000000000000001';
  assert.equal((await request(originalHome, { action: 'set-homepage', version: '1' })).status, 303);
  assert.match((await request()).body, /Welcome to your new site/);
  assert.match(publishedChild.body, /<title>Meet the team · Test Site<\/title>/);
  assert.match(publishedChild.body, /name="description" content="People &amp; projects"/);
  assert.doesNotMatch((await request()).body, /about%2Fteam/);
  assert.match((await request()).body, /page=about/);
  const duplicate = await request(child.location, { action: 'duplicate', version: '1' });
  assert.equal(duplicate.status, 303);
  const duplicateId = new URL(duplicate.location, base).searchParams.get('id');
  assert.notEqual(duplicateId, childId);
  assert.match((await request('index.php?route=preview&id=' + duplicateId)).body, /Child page/);
  assert.doesNotMatch((await request()).body, /team-/);
  assert.equal((await request(duplicate.location, { action: 'delete', version: '1', confirm: 'yes' })).status, 303);
  assert.equal((await request(edit, { ...form, action: 'save', parent: childId, version: '2' })).status, 422);
  assert.equal((await request(edit, { action: 'unpublish', version: '2' })).status, 422);
  assert.equal((await request(edit, { action: 'archive', version: '2' })).status, 422);
  assert.equal((await request(edit, { ...form, action: 'save', position: '-1', version: '2' })).status, 422);
  const first = await request(admin, {
    ...form, action: 'publish', title: 'First', slug: 'z-first', position: '0',
  });
  assert.equal(first.status, 303);
  const second = await request(admin, {
    ...form, action: 'publish', title: 'Second', slug: 'a-second', position: '10',
  });
  assert.equal(second.status, 303);
  const ordered = (await request()).body;
  assert.match(ordered, /page=z-first[\s\S]*page=a-second/);
  assert.equal((await request(first.location, {
    ...form, action: 'save', title: 'First', slug: 'z-first', position: '20', version: '1',
  })).status, 303);
  assert.match((await request()).body, /page=z-first[\s\S]*page=a-second/);
  assert.equal((await request(first.location, {
    ...form, action: 'publish', title: 'First', slug: 'z-first', position: '20', version: '2',
  })).status, 303);
  assert.match((await request()).body, /page=a-second[\s\S]*page=z-first/);
  assert.equal((await request(first.location, { action: 'archive', version: '3' })).status, 303);
  assert.equal((await request('index.php?page=z-first')).status, 404);
  assert.match((await request(first.location)).body, /First \(archived\)/);
  assert.equal((await request(first.location, { ...form, action: 'publish', version: '4' })).status, 422);
  assert.equal((await request(first.location, { action: 'unarchive', version: '4' })).status, 303);
  assert.equal((await request('index.php?page=z-first')).status, 404);
  assert.equal((await request(admin, { ...form, action: 'save' })).status, 422);

  assert.equal((await request(edit, { ...form, body: 'Private revision', action: 'save', version: '2' })).status, 303);
  assert.doesNotMatch((await request(publicPage)).body, /Private revision/);
  assert.match((await request(preview)).body, /Private revision/);
  assert.equal((await request(edit, { action: 'restore', revision: '2', version: '3' })).status, 303);
  assert.match((await request(preview)).body, /Original draft/);
  assert.equal((await request(edit, { action: 'delete', version: '4', confirm: 'yes' })).status, 422);
  assert.equal((await request(child.location, { action: 'delete', version: '1', confirm: 'yes' })).status, 303);
  assert.equal((await request(edit, { action: 'unpublish', version: '4' })).status, 303);
  assert.equal((await request(publicPage)).status, 404);
  const legacyChild = await request(admin, {
    ...form, action: 'publish', title: 'Archive link', slug: 'legacy-child',
    parent: new URL(second.location, base).searchParams.get('id'),
  });
  assert.equal(legacyChild.status, 303);
  const renamedSecond = { ...form, title: 'Second', slug: 'retitled', position: '10', version: '1' };
  assert.equal((await request(second.location, { ...renamedSecond, action: 'save' })).status, 303);
  assert.equal((await request('index.php?page=a-second')).status, 200);
  assert.equal((await request(second.location, { ...renamedSecond, action: 'publish', version: '2' })).status, 303);
  const oldParentUrl = await request('index.php?page=a-second');
  assert.equal(oldParentUrl.status, 301);
  assert.equal(oldParentUrl.location, './index.php?page=retitled');
  const oldChildUrl = await request('index.php?page=a-second%2Flegacy-child');
  assert.equal(oldChildUrl.status, 301);
  assert.equal(oldChildUrl.location, './index.php?page=retitled%2Flegacy-child');
  assert.equal((await request(legacyChild.location, { action: 'unpublish', version: '1' })).status, 303);
  assert.equal((await request('index.php?page=a-second%2Flegacy-child')).status, 404);
  assert.equal((await request(admin, { ...form, slug: 'a-second', action: 'publish' })).status, 303);
  assert.equal((await request('index.php?page=a-second')).status, 200);
  const orderA = await request(admin, { action: 'publish', title: 'Order A', slug: 'order-a', version: '0', position: '990000', navigationVisible: 'yes' });
  assert.equal(orderA.status, 303);
  const orderAId = new URL(orderA.location, base).searchParams.get('id');
  const orderB = await request(admin, { action: 'publish', title: 'Order B', slug: 'order-b', version: '0', position: '990010', navigationVisible: 'yes' });
  assert.equal(orderB.status, 303);
  const orderBId = new URL(orderB.location, base).searchParams.get('id');
  const pageTree = await request(admin);
  assert.match(pageTree.body, new RegExp('data-page-id="' + orderAId + '" data-page-version="1"'));
  assert.match(pageTree.body, /name="action" value="move-page"/);
  assert.match((await request('assets/page-tree.js')).body, /reorder-pages/);
  assert.equal((await request(admin, { action: 'move-page', pageId: orderBId, version: '1',
    neighborId: orderAId, neighborVersion: '1', direction: 'up', csrf: 'invalid' })).status, 403);
  assert.equal((await request(admin, { action: 'move-page', pageId: orderBId, version: '1',
    neighborId: orderAId, neighborVersion: '1', direction: 'up' }, true)).status, 403);
  const moveUp = { action: 'move-page', pageId: orderBId, version: '1',
    neighborId: orderAId, neighborVersion: '1', direction: 'up' };
  assert.equal((await request(admin, moveUp)).status, 303);
  const reordered = await request();
  assert.ok(reordered.body.indexOf('page=order-b') < reordered.body.indexOf('page=order-a'));
  const staleMove = await request(orderA.location, moveUp);
  assert.equal(staleMove.status, 422);
  assert.match(staleMove.body, /role="alert">A page changed/);
  const editorVersion = /<form id="page-draft"[^>]*>[\s\S]*?name="version" value="(\d+)">/;
  assert.equal(staleMove.body.match(editorVersion)[1], (await request(orderA.location)).body.match(editorVersion)[1]);
  const invalidOrder = await request(admin, { action: 'reorder-pages', parent: '', order: '[]', versions: '{}' });
  assert.equal(invalidOrder.status, 422);
  if (process.env.STRUCTURA_PLAYWRIGHT) {
    const { chromium } = await import(process.env.STRUCTURA_PLAYWRIGHT);
    const browser = await chromium.launch({ executablePath: process.env.STRUCTURA_CHROMIUM || undefined });
    try {
      const context = await browser.newContext({ viewport: { width: 1280, height: 2000 } });
      const separator = cookie.indexOf('=');
      await context.addCookies([{ name: cookie.slice(0, separator), value: cookie.slice(separator + 1), url: base }]);
      const editorPage = await context.newPage();
      const closeInspector = async () => {
        const done = editorPage.getByRole('dialog').getByRole('button', { name: 'Done', exact: true });
        if (await done.isVisible()) {
          await done.click();
          await editorPage.locator('dialog[open]').waitFor({ state: 'hidden' });
        }
      };
      const openInspector = async (trigger, name) => {
        await closeInspector();
        await trigger.click();
        return editorPage.getByRole('dialog', { name, exact: true });
      };
      const openWidget = async (name, scope = editorPage, index = 0) => {
        const card = scope.getByRole('group', { name, exact: true }).nth(index);
        return openInspector(card.getByRole('button', { name: 'Edit widget', exact: true }), name);
      };
      const menu = async name => {
        await closeInspector();
        const summary = editorPage.locator('#layout-editor summary').filter({ hasText: new RegExp('^' + name + '$') });
        if (!await summary.evaluate(node => node.closest('details').open)) await summary.press('Enter');
      };
      const historyStep = async direction => {
        await menu('History');
        await editorPage.getByRole('button', { name: direction + ' layout change' }).click();
      };
      const addBuilderRow = async () => {
        await menu('Add Row');
        await editorPage.locator('[data-add-row]').click();
      };
      const fixtureDir = await mkdtemp(join('public', 'video-test-' + randomUUID() + '-'));
      const fixturePath = '/' + fixtureDir.split(/[/\\]/).at(-1);
      try {
        await editorPage.goto(new URL('index.php?page=managed-video', base).href);
        await editorPage.locator('video').evaluate(video => { video.muted = true; return video.play(); });
        await editorPage.waitForFunction(() => document.querySelector('video').currentTime > 0.2, null, { timeout: 5000 });
        await editorPage.goto(new URL(managedVideoPage.location, base).href);
        const managedVideoEditor = await openWidget('Video Player');
        assert.equal(await managedVideoEditor.getByLabel('Choose from Media').first().inputValue(), '?media=' + videoId);
        const managedSources = managedVideoEditor.getByRole('group', { name: 'Additional video sources' });
        await managedSources.getByRole('button', { name: 'Add item', exact: true }).click();
        await managedSources.getByLabel('Choose from Media').selectOption('?media=' + videoId);
        assert.equal(await managedSources.getByLabel('Video format').inputValue(), 'video/webm');
        if (mp4Id) {
          await managedSources.getByLabel('Choose from Media').selectOption('?media=' + mp4Id);
          assert.equal(await managedSources.getByLabel('Video format').inputValue(), 'video/mp4');
          await editorPage.goto(new URL('index.php?page=managed-mp4', base).href);
          const player = editorPage.locator('video');
          await player.evaluate(video => { video.muted = true; return video.play(); });
          await editorPage.waitForFunction(() => document.querySelector('video').currentTime > 0.2, null, { timeout: 5000 });
        }
        await editorPage.goto(new URL('index.php?page=managed-audio', base).href);
        await editorPage.locator('audio').evaluate(audio => audio.play());
        await editorPage.waitForFunction(() => document.querySelector('audio').currentTime > 0.2, null, { timeout: 5000 });
        await editorPage.locator('audio').evaluate(audio => { audio.pause(); audio.currentTime = 0.7; });
        await editorPage.waitForFunction(() => Math.abs(document.querySelector('audio').currentTime - 0.7) < 0.05, null, { timeout: 5000 });

        if (mp3Url) {
          await editorPage.goto(new URL('index.php?page=managed-mp3', base).href);
          await editorPage.locator('audio').evaluate(audio => { audio.muted = true; return audio.play(); });
          await editorPage.waitForFunction(() => document.querySelector('audio').currentTime > 0.2, null, { timeout: 5000 });
        }

        const wav = Buffer.alloc(44 + 16000);
        wav.write('RIFF', 0); wav.writeUInt32LE(wav.length - 8, 4); wav.write('WAVEfmt ', 8);
        wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22);
        wav.writeUInt32LE(8000, 24); wav.writeUInt32LE(16000, 28); wav.writeUInt16LE(2, 32);
        wav.writeUInt16LE(16, 34); wav.write('data', 36); wav.writeUInt32LE(16000, 40);
        await writeFile(join(fixtureDir, 'recording.wav'), wav);
        await writeFile(join(fixtureDir, 'handout.txt'), 'Handout contents');
        const realAudio = audioLayout.replace('/files/recording.wav', fixturePath + '/recording.wav')
          .replace('/files/handout.pdf', fixturePath + '/handout.txt');
        assert.equal((await request(admin, { ...audioPage, slug: 'audio-playback', layout: realAudio })).status, 303);
        await editorPage.goto(new URL('index.php?page=audio-playback', base).href);
        await editorPage.locator('audio').evaluate(audio => audio.play());
        await editorPage.waitForFunction(() => document.querySelector('audio').currentTime > 0.2, null, { timeout: 5000 });
        const handout = await fetch(new URL(fixturePath + '/handout.txt', base));
        assert.equal(await handout.text(), 'Handout contents');
        assert.equal(await editorPage.locator('.widget-file-download a').getAttribute('download'), '');
        // Generated with ffmpeg -f lavfi -i color=c=green:s=32x32:r=12:d=1 -c:v libvpx -an playback.webm.
        await writeFile(join(fixtureDir, 'tour.webm'), await readFile(new URL('./fixtures/playback.webm', import.meta.url)));
        await writeFile(join(fixtureDir, 'tour.vtt'), 'WEBVTT\n\n00:00:00.000 --> 00:00:01.000\nCampus tour\n');
        await writeFile(join(fixtureDir, 'spanish.vtt'), 'WEBVTT\n\n00:00:00.000 --> 00:00:01.000\nVisita\n');
        const playbackLayout = film.layout.replace('/films/tour.mp4', fixturePath + '/tour.webm')
          .replace('/films/tour.vtt', fixturePath + '/tour.vtt');
        const multilingualLayout = JSON.parse(playbackLayout);
        multilingualLayout.rows[0].columns[0].blocks[0].attributes.captionTracks = [
          { path: fixturePath + '/spanish.vtt', language: 'es' },
        ];
        const onlyAdditional = structuredClone(multilingualLayout);
        onlyAdditional.rows[0].columns[0].blocks[0].attributes.captions = '';
        assert.equal((await request(admin, { ...film, slug: 'video-single-caption', layout: JSON.stringify(onlyAdditional) })).status, 303);
        await editorPage.goto(new URL('index.php?page=video-single-caption', base).href);
        assert.equal(await editorPage.locator('track').getAttribute('default'), '');
        await editorPage.waitForFunction(() => {
          const track = document.querySelector('video').textTracks[0];
          return track.mode === 'showing' && track.cues?.[0]?.text === 'Visita';
        }, null, { timeout: 5000 });
        assert.equal((await request(admin, { ...film, slug: 'video-captions', layout: JSON.stringify(multilingualLayout) })).status, 303);
        await editorPage.goto(new URL('index.php?page=video-captions', base).href);
        await editorPage.locator('video').evaluate(video => { video.textTracks[1].mode = 'showing'; });
        await editorPage.waitForFunction(() => {
          const track = document.querySelector('video').textTracks[1];
          return track.label === 'Spanish' && track.cues?.[0]?.text === 'Visita';
        }, null, { timeout: 5000 });
        const fallbackLayout = JSON.parse(playbackLayout);
        const fallbackVideo = fallbackLayout.rows[0].columns[0].blocks[0].attributes;
        fallbackVideo.source = fixturePath + '/missing.mp4';
        fallbackVideo.sources = [{ path: fixturePath + '/tour.webm', mime: 'video/webm' }];
        assert.equal((await request(admin, { ...film, slug: 'video-fallback', layout: JSON.stringify(fallbackLayout) })).status, 303);
        await editorPage.goto(new URL('index.php?page=video-fallback', base).href);
        await editorPage.locator('video').evaluate(video => {
          video.muted = true;
          video.play().catch(() => {});
        });
        await editorPage.waitForFunction(() => {
          const video = document.querySelector('video');
          return video.currentSrc.endsWith('/tour.webm') && video.currentTime > 0.2;
        }, null, { timeout: 5000 });
        assert.equal((await request(admin, { ...film, slug: 'video-playback', layout: playbackLayout })).status, 303);
        await editorPage.goto(new URL('index.php?page=video-playback', base).href);
        await editorPage.locator('video').evaluate(video => {
          video.muted = true;
          video.play().catch(() => {});
        });
        await editorPage.waitForFunction(() => {
          const video = document.querySelector('video');
          return video.currentTime > 0.2 && video.textTracks[0]?.cues?.[0]?.text === 'Campus tour'
            && video.textTracks[0]?.label === 'English';
        }, null, { timeout: 5000 }).catch(async error => {
          const playback = await editorPage.locator('video').evaluate(video => ({
            time: video.currentTime, error: video.error?.message, trackState: video.querySelector('track').readyState,
          }));
          throw new Error(JSON.stringify(playback), { cause: error });
        });
        const squarePlayback = playbackLayout.replace('"loop":"yes"', '"loop":"yes","aspectRatio":"1:1"');
        assert.equal((await request(admin, { ...film, slug: 'square-playback', layout: squarePlayback })).status, 303);
        await editorPage.goto(new URL('index.php?page=square-playback', base).href);
        await editorPage.locator('video').evaluate(video => new Promise(resolve => {
          if (video.readyState >= 1) resolve();
          else video.addEventListener('loadedmetadata', resolve, { once: true });
        }));
        const squareDimensions = await editorPage.locator('video').boundingBox();
        assert.ok(Math.abs(squareDimensions.width / squareDimensions.height - 1) < 0.02);
        await editorPage.setViewportSize({ width: 375, height: 800 });
        const mobileSquare = await editorPage.locator('video').boundingBox();
        assert.ok(Math.abs(mobileSquare.width / mobileSquare.height - 1) < 0.02);
        await editorPage.setViewportSize({ width: 1280, height: 2000 });
        for (const [slug, ratio, expected] of [['wide-playback', '16:9', 16 / 9], ['standard-playback', '4:3', 4 / 3]]) {
          const ratioLayout = playbackLayout.replace('"loop":"yes"', '"loop":"yes","aspectRatio":"' + ratio + '"');
          assert.equal((await request(admin, { ...film, slug, layout: ratioLayout })).status, 303);
          await editorPage.goto(new URL('index.php?page=' + slug, base).href);
          await editorPage.locator('video').evaluate(video => new Promise(resolve => {
            if (video.readyState >= 1) resolve();
            else video.addEventListener('loadedmetadata', resolve, { once: true });
          }));
          const dimensions = await editorPage.locator('video').boundingBox();
          assert.ok(Math.abs(dimensions.width / dimensions.height - expected) < 0.02, ratio);
        }
        const autoPlayback = playbackLayout.replace('"loop":"yes"', '"loop":"yes","autoplay":"yes"');
        assert.equal((await request(admin, { ...film, slug: 'video-autoplay-check', layout: autoPlayback })).status, 303);
        const autoplayContext = await browser.newContext();
        try {
          const autoplayPage = await autoplayContext.newPage();
          await autoplayPage.goto(new URL('index.php?page=video-autoplay-check', base).href);
          await autoplayPage.waitForFunction(() => {
            const video = document.querySelector('video');
            return video.autoplay && video.muted && video.currentTime > 0.2;
          }, null, { timeout: 5000 });
        } finally {
          await autoplayContext.close();
        }
      } finally {
        await editorPage.goto('about:blank');
        await rm(join(fixtureDir, 'tour.webm'), { force: true });
        await rm(join(fixtureDir, 'tour.vtt'), { force: true });
        await rm(join(fixtureDir, 'spanish.vtt'), { force: true });
        await rm(join(fixtureDir, 'recording.wav'), { force: true });
        await rm(join(fixtureDir, 'handout.txt'), { force: true });
        await rmdir(fixtureDir);
      }
      await editorPage.goto(new URL(pluginsRoute, base).href);
      await editorPage.getByRole('button', { name: 'Deactivate Notice' }).click();
      assert.doesNotMatch((await request('index.php?page=plugin-page')).body, /Open today/);
      await editorPage.getByRole('button', { name: 'Activate Notice' }).click();
      assert.match((await request('index.php?page=plugin-page')).body, /&lt;Open today&gt;/);
      await editorPage.goto(new URL(admin, base).href);
      await editorPage.goto(new URL('index.php?page=nested-layouts', base).href);
      const embeddedInstances = editorPage.locator('.widget-layout-builder');
      assert.equal(await embeddedInstances.count(), 2);
      const firstNestedTabs = embeddedInstances.first().getByRole('tablist', { name: 'Embedded tabs' });
      await firstNestedTabs.getByRole('tab', { name: 'Second nested' }).click();
      assert.equal(await embeddedInstances.first().getByText('Second content').isVisible(), true);
      assert.equal(await embeddedInstances.nth(1).getByText('First content').isVisible(), true);
      await editorPage.goto(new URL('index.php?page=template-loop-page', base).href);
      const firstEntryCard = editorPage.locator('.widget-post-loop').first().locator('article').first();
      await firstEntryCard.getByRole('tab', { name: 'More' }).click();
      assert.equal(await firstEntryCard.getByText('More content').isVisible(), true);
      const secondEntryCard = editorPage.locator('.widget-post-loop').first().locator('article').nth(1);
      assert.equal(await secondEntryCard.getByText('Overview content').isVisible(), true);
      await editorPage.goto(new URL(templateLoopPage.location, base).href);
      const loopTemplateEditor = await openWidget('Post Loop');
      await loopTemplateEditor.getByLabel('Reusable layout to embed').selectOption(templateId);
      await loopTemplateEditor.getByRole('button', { name: 'Copy reusable layout' }).click();
      await editorPage.waitForFunction(() => document.querySelector('input[name="layout"]').value.includes('entry-budget'));
      await closeInspector();
      await editorPage.getByRole('button', { name: 'Save draft', exact: true }).click();
      assert.doesNotMatch((await request(templateLoopPage.location.replace('route=admin', 'route=preview'))).body.match(/<section class="widget-post-loop">[\s\S]*?<\/section>/)[0], /Template picture/);
      assert.match((await request('index.php?page=template-loop-page')).body, /Template picture/);
      await editorPage.goto(new URL('index.php?page=mixed-carousel', base).href);
      const mixedRegion = editorPage.getByRole('region', { name: 'Mixed stories' });
      assert.equal(await mixedRegion.getByRole('heading', { name: 'Embedded <heading>' }).isVisible(), true);
      await mixedRegion.getByRole('button', { name: 'Next slide' }).click();
      assert.equal(await mixedRegion.getByRole('heading', { name: 'Second slide heading' }).isVisible(), true);
      const mixedSecond = mixedRegion.locator(':scope > [data-slide]').nth(1);
      await mixedSecond.getByRole('tab', { name: 'Second nested' }).click();
      assert.equal(await mixedSecond.getByText('Second content').isVisible(), true);
      await mixedRegion.getByRole('button', { name: 'Next slide' }).click();
      assert.equal(await mixedRegion.getByText('Plain carousel slide').isVisible(), true);
      const mixedNoScript = await browser.newContext({ javaScriptEnabled: false });
      try {
        const page = await mixedNoScript.newPage();
        await page.goto(new URL('index.php?page=mixed-carousel', base).href);
        assert.equal(await page.getByRole('heading', { name: 'Embedded <heading>' }).isVisible(), true);
        assert.equal(await page.getByRole('heading', { name: 'Second slide heading' }).isVisible(), true);
        assert.equal(await page.getByText('Plain carousel slide').isVisible(), true);
      } finally { await mixedNoScript.close(); }
      await editorPage.goto(new URL(mixedPage.location, base).href);
      const mixedEditor = await openWidget('Anything Carousel');
      const mixedSecondEditor = mixedEditor.getByRole('group', { name: 'Slides', exact: true }).getByRole('group', { name: 'Item 2', exact: true });
      await mixedSecondEditor.getByLabel('Reusable layout to embed').selectOption(libraryId);
      await mixedSecondEditor.getByRole('button', { name: 'Copy reusable layout' }).click();
      await editorPage.waitForFunction(() => document.querySelector('input[name="layout"]').value.includes('Heading edited in the builder'));
      await closeInspector();
      await editorPage.getByRole('button', { name: 'Save draft', exact: true }).click();
      assert.match((await request(mixedPage.location.replace('route=admin', 'route=preview'))).body, /Heading edited in the builder/);
      assert.doesNotMatch((await request('index.php?page=mixed-carousel')).body, /Heading edited in the builder/);
      await editorPage.goto(new URL('index.php?page=layout-slider-page', base).href);
      const layoutCarousel = editorPage.getByRole('region', { name: 'Layout stories' });
      assert.equal(await layoutCarousel.getByRole('heading', { name: 'Embedded <heading>' }).isVisible(), true);
      await layoutCarousel.getByRole('button', { name: 'Next slide' }).click();
      assert.equal(await layoutCarousel.getByRole('heading', { name: 'Second slide heading' }).isVisible(), true);
      const activeSlide = layoutCarousel.locator(':scope > [data-slide]').nth(1);
      await activeSlide.getByRole('tab', { name: 'Second nested' }).click();
      assert.equal(await activeSlide.getByText('Second content').isVisible(), true);
      const noScriptLayoutSlider = await browser.newContext({ javaScriptEnabled: false });
      try {
        const page = await noScriptLayoutSlider.newPage();
        await page.goto(new URL('index.php?page=layout-slider-page', base).href);
        assert.equal(await page.getByRole('heading', { name: 'Embedded <heading>' }).isVisible(), true);
        assert.equal(await page.getByRole('heading', { name: 'Second slide heading' }).isVisible(), true);
      } finally { await noScriptLayoutSlider.close(); }
      await editorPage.goto(new URL(layoutSliderPage.location, base).href);
      const layoutSliderEditor = await openWidget('Layout Slider');
      const firstLayoutSlide = layoutSliderEditor.getByRole('group', { name: 'Slides', exact: true }).getByRole('group', { name: 'Item 1', exact: true });
      await firstLayoutSlide.getByLabel('Reusable layout to embed').selectOption(libraryId);
      await firstLayoutSlide.getByRole('button', { name: 'Copy reusable layout' }).click();
      await firstLayoutSlide.getByText('1 embedded rows').waitFor();
      await editorPage.waitForFunction(() => document.querySelector('input[name="layout"]').value.includes('Heading edited in the builder'));
      await closeInspector();
      await editorPage.getByRole('button', { name: 'Save draft', exact: true }).click();
      assert.match((await request(layoutSliderPage.location.replace('route=admin', 'route=preview'))).body, /Heading edited in the builder/);
      assert.doesNotMatch((await request('index.php?page=layout-slider-page')).body, /Heading edited in the builder/);
      await editorPage.goto(new URL(deepPage.location, base).href);
      for (let level = 0; level < 3; level++) {
        const inspector = await openWidget('Layout Builder');
        await inspector.getByRole('button', { name: 'Edit embedded layout' }).click();
      }
      await editorPage.getByRole('button', { name: 'Add Widget', exact: true }).click();
      assert.equal(await editorPage.locator('.widget-inserter option[value="core/layout-builder"]').count(), 0);
      await closeInspector();
      await editorPage.getByRole('button', { name: 'Back to parent layout' }).click();
      const parentInspector = await openWidget('Layout Builder');
      assert.equal(await parentInspector.getByRole('button', { name: 'Edit embedded layout' }).count(), 1);
      await editorPage.goto(new URL(nestedPage.location, base).href);
      await editorPage.getByRole('button', { name: 'Live Editor', exact: true }).click();
      const nestedFrame = editorPage.frameLocator('iframe[title="Live layout preview"]');
      await nestedFrame.locator('button[data-preview-edit="embed-two/nested-title"]').click();
      await editorPage.getByRole('dialog', { name: 'Heading' }).getByLabel('Heading text').fill('Edited second nested copy');
      await nestedFrame.getByRole('heading', { name: 'Edited second nested copy', exact: true }).waitFor();
      assert.equal(await nestedFrame.getByRole('heading', { name: 'Embedded <heading>', exact: true }).count(), 1);
      await historyStep('Undo');
      await editorPage.getByRole('button', { name: 'Live Editor', exact: true }).click();

      const nestedEditor = await openWidget('Layout Builder');
      await nestedEditor.getByLabel('Reusable layout to embed').selectOption(libraryId);
      await nestedEditor.getByRole('button', { name: 'Copy reusable layout' }).click();
      await nestedEditor.getByText('1 embedded rows').waitFor();
      await editorPage.waitForFunction(() => document.querySelector('input[name="layout"]').value.includes('Heading edited in the builder'));
      await (await openWidget('Layout Builder')).getByRole('button', { name: 'Edit embedded layout' }).click();
      await addBuilderRow();
      assert.equal(await editorPage.getByRole('button', { name: 'Back to page layout' }).isVisible(), true);
      assert.equal(await editorPage.locator('[data-rows] > fieldset').count(), 2);
      const embeddedNewRow = editorPage.locator('[data-rows] > fieldset').nth(1);
      const rowInspector = await openInspector(embeddedNewRow.getByRole('button', { name: 'Row settings', exact: true }), 'Row 2');
      await rowInspector.getByRole('button', { name: 'Add column', exact: true }).click();
      const embeddedWidths = async () => JSON.parse(await editorPage.locator('input[name=layout]').inputValue())
        .rows[0].columns.flatMap(column => column.blocks).find(block => block.type === 'core/layout-builder')
        .attributes.layout.rows[1].columns.map(column => column.width);
      assert.deepEqual(await embeddedWidths(), [50, 50]);
      const resize = embeddedNewRow.getByRole('slider', { name: 'Resize columns 1 and 2' });
      await resize.press('ArrowRight');
      assert.deepEqual(await embeddedWidths(), [51, 49]);
      await resize.press('ArrowLeft');
      assert.deepEqual(await embeddedWidths(), [50, 50]);
      const columnSettings = embeddedNewRow.getByRole('button', { name: 'Column settings', exact: true });
      let columnInspector = await openInspector(columnSettings.first(), 'Column 1');
      await columnInspector.getByLabel('Width (%)').fill('60');
      columnInspector = await openInspector(columnSettings.last(), 'Column 2');
      await columnInspector.getByLabel('Width (%)').fill('40');
      await columnInspector.getByRole('button', { name: 'Remove empty column' }).click();
      assert.deepEqual(await embeddedWidths(), [100]);
      await embeddedNewRow.getByRole('button', { name: '+ Add widget', exact: true }).click();
      const embeddedWidgetSelector = editorPage.getByRole('dialog', { name: 'Add widget' }).locator('.widget-inserter select').first();
      assert.equal(await embeddedWidgetSelector.locator('option[value="core/layout-builder"]').count(), 1);
      assert.equal(await embeddedWidgetSelector.locator('option[value="core/contact-form"]').count(), 0);
      await embeddedWidgetSelector.selectOption('core/heading');
      await editorPage.getByRole('dialog', { name: 'Add widget' }).getByRole('button', { name: 'Add widget', exact: true }).click();
      await (await openWidget('Heading', embeddedNewRow)).getByRole('button', { name: 'Duplicate widget' }).click();
      assert.equal(await embeddedNewRow.getByRole('button', { name: 'Edit widget', exact: true }).count(), 2);
      await (await openWidget('Heading', embeddedNewRow, 1)).getByRole('button', { name: 'Remove widget' }).click();
      assert.equal(await embeddedNewRow.getByRole('button', { name: 'Edit widget', exact: true }).count(), 1);
      await (await openWidget('Heading', embeddedNewRow)).getByLabel('Heading text').fill('Direct embedded edit');
      await historyStep('Undo');
      await (await openWidget('Layout Builder')).getByRole('button', { name: 'Edit embedded layout' }).click();
      assert.equal(await (await openWidget('Heading', embeddedNewRow)).getByLabel('Heading text').inputValue(), '');
      await historyStep('Redo');
      await (await openWidget('Layout Builder')).getByRole('button', { name: 'Edit embedded layout' }).click();
      assert.equal(await (await openWidget('Heading', embeddedNewRow)).getByLabel('Heading text').inputValue(), 'Direct embedded edit');
      await closeInspector();
      await editorPage.getByRole('button', { name: 'Back to page layout' }).click();
      await closeInspector();
      await editorPage.getByRole('button', { name: 'Save draft', exact: true }).click();
      const editedNestedDraft = (await request(nestedPage.location.replace('route=admin', 'route=preview'))).body;
      assert.match(editedNestedDraft, /Heading edited in the builder/);
      assert.match(editedNestedDraft, /Direct embedded edit/);
      assert.doesNotMatch((await request('index.php?page=nested-layouts')).body, /Direct embedded edit|Heading edited in the builder/);
      await editorPage.locator('[data-autosave]').check();
      await (await openWidget('Layout Builder')).getByRole('button', { name: 'Edit embedded layout' }).click();
      await (await openWidget('Heading', embeddedNewRow)).getByLabel('Heading text').fill('Autosaved embedded heading');
      await editorPage.getByText('Layout saved to draft', { exact: true }).waitFor();
      await editorPage.reload();
      await (await openWidget('Layout Builder')).getByRole('button', { name: 'Edit embedded layout' }).click();
      assert.equal(await (await openWidget('Heading', embeddedNewRow)).getByLabel('Heading text').inputValue(), 'Autosaved embedded heading');
      assert.doesNotMatch((await request('index.php?page=nested-layouts')).body, /Autosaved embedded heading/);

      await editorPage.goto(new URL(admin, base).href);
      await menu('Prebuilt Layouts');
      await editorPage.locator('[data-reusable-layout]').selectOption(libraryId);
      await addBuilderRow();
      await editorPage.getByRole('button', { name: 'Insert saved row', exact: true }).click();
      await editorPage.getByText('Row inserted. Save the draft to keep it.').waitFor();
      const insertedRows = JSON.parse(await editorPage.locator('input[name=layout]').inputValue()).rows;
      assert.equal(insertedRows.length, 2);
      assert.notEqual(insertedRows[1].id, built.rows[0].id);
      assert.equal(insertedRows[1].columns.length, built.rows[0].columns.length);
      await historyStep('Undo');
      assert.equal(JSON.parse(await editorPage.locator('input[name=layout]').inputValue()).rows.length, 1);
      await editorPage.reload();
      await menu('Prebuilt Layouts');
      await editorPage.locator('[data-reusable-layout]').selectOption(libraryId);
      await editorPage.getByRole('button', { name: 'Replace with reusable layout' }).click();
      await editorPage.getByText('Layout replaced. Save the draft to keep it.').waitFor();
      const reusedLayout = JSON.parse(await editorPage.locator('input[name=layout]').inputValue());
      assert.notEqual(reusedLayout.rows[0].id, built.rows[0].id);
      assert.notEqual(reusedLayout.rows[0].columns[0].blocks[0].id, built.rows[0].columns[0].blocks[0].id);
      await historyStep('Undo');
      assert.equal(JSON.parse(await editorPage.locator('input[name=layout]').inputValue()).rows.length, 0);
      await historyStep('Redo');
      await editorPage.getByRole('button', { name: 'Page Settings', exact: true }).click();
      await editorPage.locator('input[name=title]').fill('Reused page');
      await editorPage.locator('input[name=slug]').fill('reused-page');
      await editorPage.getByRole('button', { name: 'Publish', exact: true }).click();
      assert.match((await request('index.php?page=reused-page')).body, /Right column/);
      await editorPage.goto(new URL(usersRoute, base).href);
      const createUser = editorPage.locator('form').filter({ has: editorPage.getByRole('button', { name: 'Create account' }) });
      await createUser.getByLabel('Username').fill('browseruser');
      await createUser.getByLabel('Role').selectOption('viewer');
      await createUser.getByLabel('Password', { exact: true }).fill('browser-user-password-long');
      await createUser.getByRole('button', { name: 'Create account' }).click();
      await editorPage.getByRole('heading', { name: 'browseruser', exact: true }).waitFor();
      assert.equal(await editorPage.getByRole('heading', { name: 'browseruser', exact: true }).isVisible(), true);
      const accountVersion = (await request(usersRoute)).body.match(/name="version" value="(\d+)"/)[1];
      assert.equal((await request(usersRoute, { action: 'delete', version: accountVersion, username: 'browseruser', confirm: 'yes' })).status, 303);
      await editorPage.goto(new URL(pluginPage.location, base).href);
      const pluginWidget = await openWidget('Notice');
      await pluginWidget.getByLabel('Notice message').fill('Private plugin draft');
      await closeInspector();
      await editorPage.getByRole('button', { name: 'Save draft', exact: true }).click();
      assert.match((await request(pluginPage.location.replace('route=admin', 'route=preview'))).body, /Private plugin draft/);
      assert.doesNotMatch((await request('index.php?page=plugin-page')).body, /Private plugin draft/);
      await editorPage.goto(new URL(designRoute, base).href);
      await editorPage.getByLabel('Background color').fill(designValues.background);
      await editorPage.getByLabel('Text color').fill(designValues.text);
      await editorPage.getByLabel('Link color').fill(designValues.link);
      await editorPage.getByLabel('Header color').fill(designValues.bar);
      await editorPage.getByLabel('Font').selectOption('serif');
      await editorPage.getByLabel('Text size').selectOption('Large');
      await editorPage.getByLabel('Layout gap', { exact: true }).selectOption('Spacious');
      await editorPage.getByLabel('Phone layout gap').selectOption('Compact');
      await editorPage.getByLabel('Panel corners').selectOption('Rounded');
      await editorPage.getByLabel('Panel shadow').selectOption('Soft');
      await editorPage.getByRole('button', { name: 'Save design' }).click();
      await editorPage.goto(new URL('index.php?page=rich-page', base).href);
      assert.equal(await editorPage.locator('body').evaluate(node => getComputedStyle(node).backgroundColor), 'rgb(241, 242, 243)');
      assert.equal(await editorPage.locator('body').evaluate(node => getComputedStyle(node).color), 'rgb(21, 38, 55)');
      assert.match(await editorPage.locator('body').evaluate(node => getComputedStyle(node).fontFamily), /Georgia/);
      assert.equal(await editorPage.locator('body').evaluate(node => getComputedStyle(node).fontSize), '18px');
      assert.equal(await editorPage.locator('main.panel').evaluate(node => getComputedStyle(node).borderRadius), '16px');
      assert.notEqual(await editorPage.locator('main.panel').evaluate(node => getComputedStyle(node).boxShadow), 'none');
      await editorPage.setViewportSize({ width: 1200, height: 800 });
      assert.equal(await editorPage.locator('.layout-row').first().evaluate(node => getComputedStyle(node).gap), '32px');
      await editorPage.setViewportSize({ width: 375, height: 800 });
      assert.equal(await editorPage.locator('.layout-row').first().evaluate(node => getComputedStyle(node).gap), '8px');
      await editorPage.setViewportSize({ width: 1280, height: 2000 });
      assert.equal(await editorPage.locator('.bar').evaluate(node => getComputedStyle(node).backgroundColor), 'rgb(18, 52, 86)');
      assert.equal((await request(themesRoute, { action: 'activate', current: 'default', theme: 'paper' })).status, 303);
      await editorPage.goto(new URL('index.php?page=rich-page', base).href);
      assert.equal(await editorPage.locator('.bar').evaluate(node => getComputedStyle(node).backgroundColor), 'rgb(18, 52, 86)');
      assert.equal((await request(designRoute, { action: 'reset', version: await designVersion() })).status, 303);
      await editorPage.reload();
      assert.equal(await editorPage.locator('.bar').evaluate(node => getComputedStyle(node).backgroundColor), 'rgb(23, 50, 77)');
      assert.equal(await editorPage.getByRole('heading', { name: 'Rich page' }).isVisible(), true);
      assert.equal((await request(themesRoute, { action: 'activate', current: 'paper', theme: 'default' })).status, 303);
      await editorPage.goto(new URL(richPage.location, base).href);
      const richWidget = await openWidget('Editor');
      const richParagraph = richWidget.getByRole('group', { name: 'Content blocks', exact: true }).getByRole('group', { name: 'Item 2', exact: true });
      const richSegments = richParagraph.getByRole('group', { name: 'Text segments', exact: true });
      await richSegments.getByRole('button', { name: 'Add item', exact: true }).click();
      const newSegment = richSegments.getByRole('group', { name: 'Item 3', exact: true });
      await newSegment.getByLabel('Segment text').fill(' Private update');
      await newSegment.getByLabel('Emphasis').selectOption('bold');
      await closeInspector();
      await editorPage.getByRole('button', { name: 'Save draft', exact: true }).click();
      const richPreview = richPage.location.replace('route=admin', 'route=preview');
      assert.match((await request(richPreview)).body, /<strong> Private update<\/strong>/);
      assert.doesNotMatch((await request('index.php?page=rich-page')).body, /Private update/);
      await editorPage.goto(new URL(visualPage.location, base).href);
      const visualWidget = await openWidget('Editor');
      await visualWidget.getByRole('button', { name: 'Edit visually' }).click();
      const visualText = visualWidget.getByRole('textbox', { name: 'Visual text editor' });
      await visualText.waitFor();
      assert.equal(await visualText.locator('h2 strong').textContent(), 'Our <mission>');
      assert.equal(await visualText.locator('a').getAttribute('href'), '/story');
      assert.equal(await visualText.locator('ul li').count(), 2);
      await visualText.locator('ul li').last().click();
      await editorPage.keyboard.press('End');
      await editorPage.keyboard.press('Enter');
      await editorPage.keyboard.type('visual addition');
      await visualWidget.getByRole('button', { name: 'Align center', exact: true }).click();
      const alignedBlock = visualText.locator('.rich-align-center').filter({ hasText: 'visual addition' });
      assert.equal(await alignedBlock.evaluate(node => getComputedStyle(node).textAlign), 'center');

      await editorPage.keyboard.press('Control+Shift+ArrowLeft');
      await visualWidget.getByRole('button', { name: 'Bold', exact: true }).click();
      await visualWidget.getByRole('button', { name: 'Underline', exact: true }).click();
      await visualWidget.getByRole('button', { name: 'Strikethrough', exact: true }).click();
      await visualWidget.getByLabel('Visual text color').selectOption('navy');
      await visualWidget.getByLabel('Link destination', { exact: true }).fill('javascript:alert(1)');
      await visualWidget.getByRole('button', { name: 'Set link' }).click();
      assert.equal(await visualWidget.getByText('Enter a valid site path or HTTP(S) URL.').isVisible(), true);
      await visualWidget.getByLabel('Link destination', { exact: true }).fill('/contact');
      await visualWidget.getByRole('button', { name: 'Set link' }).click();
      await visualText.locator('ul li').last().click();
      await editorPage.keyboard.press('End');
      await visualWidget.getByLabel('Choose inline image from Media').selectOption('?media=' + inlineImageId);
      assert.equal(await visualWidget.getByLabel('Visual image alternative text', { exact: true }).inputValue(), 'Pixel');
      await visualWidget.getByLabel('Visual image alternative text', { exact: true }).fill('Visual <image>');
      await visualWidget.getByRole('button', { name: 'Insert image' }).click();
      assert.equal(await visualText.locator('img[src]').count(), 1);
      await visualWidget.getByLabel('Choose inline audio from Media').selectOption('?media=' + audioId);
      await visualWidget.getByRole('button', { name: 'Insert audio', exact: true }).click();
      assert.equal(await visualText.locator('audio').getAttribute('src'), '?media=' + audioId);
      await visualWidget.getByLabel('Choose inline video from Media').selectOption('?media=' + videoId);
      await visualWidget.getByRole('button', { name: 'Insert video', exact: true }).click();
      assert.equal(await visualText.locator('video').getAttribute('src'), '?media=' + videoId);
      await visualWidget.getByRole('button', { name: 'Use structured controls' }).click();
      const visualSavedLayout = await editorPage.locator('input[name="layout"]').inputValue();
      assert.match(visualSavedLayout, /visual /);
      assert.match(visualSavedLayout, /addition/);
      await historyStep('Undo');
      assert.notEqual(await editorPage.locator('input[name="layout"]').inputValue(), visualSavedLayout);
      await historyStep('Redo');
      assert.equal(await editorPage.locator('input[name="layout"]').inputValue(), visualSavedLayout);
      await closeInspector();
      await editorPage.getByRole('button', { name: 'Save draft', exact: true }).click();
      const visualPreview = visualPage.location.replace('route=admin', 'route=preview');
      const visualDraft = (await request(visualPreview)).body;
      assert.match(visualDraft, /class="copy rich-align-center">visual <a href="\/contact"><span class="rich-color-navy"><s><u><strong>addition<\/strong><\/u><\/s><\/span><\/a>/);
      assert.ok(visualDraft.includes('aria-label="Audio clip" src="?media=' + audioId + '"'));
      assert.ok(visualDraft.includes('aria-label="Video clip" src="?media=' + videoId + '"'));
      assert.match(visualDraft, /<strong>Our &lt;mission&gt;<\/strong>/);
      assert.match(visualDraft, /<a href="\/story"><em>our story<\/em><\/a>/);
      assert.match(visualDraft, new RegExp('<img src="\\?media=' + inlineImageId + '" alt="Visual &lt;image&gt;"'));
      assert.doesNotMatch((await request('index.php?page=visual-editor-page')).body, /visual addition/);
      await closeInspector();
      await editorPage.getByRole('button', { name: 'Publish', exact: true }).click();
      assert.match((await request('index.php?page=visual-editor-page')).body, /class="copy rich-align-center">visual <a href="\/contact"><span class="rich-color-navy"><s><u><strong>addition<\/strong><\/u><\/s><\/span><\/a>/);
      await editorPage.goto(new URL(visualPage.location, base).href);
      await (await openWidget('Editor')).getByRole('button', { name: 'Edit visually' }).click();
      assert.equal(await editorPage.getByRole('textbox', { name: 'Visual text editor' }).locator('img[src]').getAttribute('alt'), 'Visual <image>');
      await editorPage.goto(new URL(tablePage.location, base).href);
      const tableWidget = await openWidget('Editor');
      await tableWidget.getByRole('button', { name: 'Edit visually' }).click();
      const visualTable = tableWidget.getByRole('textbox', { name: 'Visual text editor' });
      await visualTable.locator('table').waitFor();
      assert.equal(await visualTable.locator('tr').count(), 2);
      assert.equal(await visualTable.locator('th').count(), 2);
      assert.equal(await visualTable.locator('img[src]').getAttribute('alt'), 'Portrait');
      await visualTable.locator('td').first().click();
      await tableWidget.getByRole('button', { name: 'Add table row' }).click();
      assert.equal(await visualTable.locator('tr').count(), 3);
      await tableWidget.getByRole('button', { name: 'Add table column' }).click();
      assert.equal(await visualTable.locator('tr').first().locator('th,td').count(), 3);
      const emptyCells = visualTable.locator('tr').last().locator('td');
      await emptyCells.nth(0).click();
      await editorPage.keyboard.type('First cell paragraph');
      await emptyCells.nth(1).click();
      await editorPage.keyboard.type('Second cell paragraph');
      await emptyCells.nth(0).click();
      await emptyCells.nth(1).click({ modifiers: ['Shift'] });
      await tableWidget.getByRole('button', { name: 'Merge cells', exact: true }).click();
      assert.equal(await visualTable.locator('td[colspan="2"]').count(), 1);
      await tableWidget.getByRole('button', { name: 'Split cell', exact: true }).click();
      assert.equal(await visualTable.locator('td[colspan="2"]').count(), 0);
      await emptyCells.nth(0).click();
      await emptyCells.nth(1).click({ modifiers: ['Shift'] });
      await tableWidget.getByRole('button', { name: 'Merge cells', exact: true }).click();

      await tableWidget.getByRole('button', { name: 'Use structured controls' }).click();
      await closeInspector();
      await editorPage.getByRole('button', { name: 'Save draft', exact: true }).click();
      const tablePreview = tablePage.location.replace('route=admin', 'route=preview');
      assert.equal(((await request(tablePreview)).body.match(/<tr>/g) || []).length, 3);
      assert.match((await request(tablePreview)).body, /<td colspan="2">/);
      assert.match((await request(tablePreview)).body, /<p>First cell paragraph<\/p><p class="rich-align-start">Second cell paragraph<\/p>/);
      assert.equal(((await request('index.php?page=table-editor-page')).body.match(/<tr>/g) || []).length, 2);
      await closeInspector();
      await editorPage.getByRole('button', { name: 'Publish', exact: true }).click();
      assert.equal(((await request('index.php?page=table-editor-page')).body.match(/<tr>/g) || []).length, 3);
      await editorPage.goto(new URL(responsivePage.location, base).href);
      await editorPage.getByRole('button', { name: 'Live Editor', exact: true }).click();
      const openRowSettings = () => openInspector(
        editorPage.getByRole('button', { name: 'Row settings', exact: true }).first(), 'Row 1');
      const liveFrame = editorPage.frameLocator('iframe[title="Live layout preview"]');
      await liveFrame.getByRole('heading', { name: 'Responsive row' }).waitFor();
      await editorPage.getByRole('button', { name: 'Page Settings', exact: true }).click();
      await editorPage.getByRole('textbox', { name: 'Title', exact: true }).fill('Unsaved live title');
      await editorPage.getByRole('button', { name: 'Page Builder', exact: true }).click();
      await liveFrame.getByRole('heading', { name: 'Unsaved live title' }).waitFor();
      await liveFrame.getByRole('button', { name: 'Edit Text', exact: true }).click();
      await editorPage.getByRole('dialog', { name: 'Text', exact: true }).getByLabel('Text', { exact: true }).fill('Changed from preview');
      await liveFrame.getByText('Changed from preview', { exact: true }).waitFor();
      await historyStep('Undo');
      await liveFrame.getByText('Responsive sample', { exact: true }).waitFor();
      assert.doesNotMatch((await request('index.php?page=responsive-row')).body, /data-preview-edit|Changed from preview/);

      assert.doesNotMatch((await request('index.php?page=responsive-row')).body, /Unsaved live title/);
      await editorPage.getByLabel('Preview width').selectOption('mobile');
      assert.equal(await editorPage.locator('iframe[title="Live layout preview"]').evaluate(node => Math.round(node.getBoundingClientRect().width)), 375);
      await (await openRowSettings()).getByLabel('Stack columns at').selectOption('never');
      await liveFrame.locator('.layout-stack-never').waitFor({ state: 'attached' });
      assert.equal(await liveFrame.locator('.layout-row').first().evaluate(node => getComputedStyle(node).gridTemplateColumns.split(' ').length), 2);
      await historyStep('Undo');
      await liveFrame.locator('.layout-stack-never').waitFor({ state: 'detached' });
      await editorPage.getByRole('button', { name: 'Page Settings', exact: true }).click();
      await editorPage.getByRole('textbox', { name: 'Title', exact: true }).fill('Responsive row');
      await editorPage.getByRole('button', { name: 'Page Builder', exact: true }).click();
      await editorPage.getByRole('button', { name: 'Live Editor', exact: true }).click();
      const rowSettings = await openRowSettings();
      assert.equal(await rowSettings.getByLabel('Stack columns at').inputValue(), 'phone');
      await rowSettings.getByLabel('Stack columns at').selectOption('tablet');
      await closeInspector();
      await editorPage.getByRole('button', { name: 'Save draft', exact: true }).click();
      assert.doesNotMatch((await request('index.php?page=responsive-row')).body, /layout-stack-tablet/);
      await editorPage.goto(new URL(responsivePage.location.replace('route=admin', 'route=preview'), base).href);
      const responsiveRow = editorPage.locator('.layout-row').first();
      const responsiveColumns = () => responsiveRow.evaluate(node => getComputedStyle(node).gridTemplateColumns.split(' ').length);
      await editorPage.setViewportSize({ width: 800, height: 800 });
      assert.equal(await responsiveColumns(), 1);
      await editorPage.setViewportSize({ width: 1200, height: 800 });
      assert.equal(await responsiveColumns(), 2);
      await editorPage.goto(new URL(responsivePage.location, base).href);
      assert.equal(await (await openRowSettings()).getByLabel('Stack columns at').inputValue(), 'tablet');
      await (await openRowSettings()).getByLabel('Stack columns at').selectOption('never');
      await historyStep('Undo');
      assert.equal(await (await openRowSettings()).getByLabel('Stack columns at').inputValue(), 'tablet');
      await historyStep('Redo');
      assert.equal(await (await openRowSettings()).getByLabel('Stack columns at').inputValue(), 'never');
      await closeInspector();
      await editorPage.getByRole('button', { name: 'Publish', exact: true }).click();
      await editorPage.goto(new URL('index.php?page=responsive-row', base).href);
      await editorPage.setViewportSize({ width: 375, height: 800 });
      assert.equal(await editorPage.locator('.layout-row').first().evaluate(node => getComputedStyle(node).gridTemplateColumns.split(' ').length), 2);
      await editorPage.goto(new URL(responsivePage.location, base).href);
      const openColumnSettings = (id, number) => openInspector(
        editorPage.locator('#layout-' + id).getByRole('button', { name: 'Column settings', exact: true }), 'Column ' + number);
      const leftSettings = await openColumnSettings('responsive-left', 1);
      await leftSettings.getByLabel('Tablet column weight').fill('75');
      await leftSettings.getByLabel('Tablet visual order').fill('3');
      const rightSettings = await openColumnSettings('responsive-right', 2);
      await rightSettings.getByLabel('Tablet column weight').fill('25');
      await rightSettings.getByLabel('Device visibility').selectOption('phone');
      const textSettings = await openWidget('Text');
      await textSettings.getByLabel('Device visibility').selectOption('tablet');
      await textSettings.getByLabel('Design surface').selectOption('panel');
      await closeInspector();
      await editorPage.getByRole('button', { name: 'Publish', exact: true }).click();
      await editorPage.goto(new URL('index.php?page=responsive-row', base).href);
      await editorPage.setViewportSize({ width: 375, height: 800 });
      assert.equal(await editorPage.locator('.layout-row').first().evaluate(node => getComputedStyle(node).gridTemplateColumns.split(' ').length), 1);
      assert.equal(await editorPage.getByText('Responsive sample', { exact: true }).isVisible(), true);
      const widgetSurface = editorPage.locator('.layout-widget.layout-surface-panel').filter({ hasText: 'Responsive sample' });
      assert.equal(await widgetSurface.evaluate(node => getComputedStyle(node).paddingTop), '16px');
      await editorPage.setViewportSize({ width: 800, height: 800 });
      assert.equal(await editorPage.getByText('Responsive sample', { exact: true }).isVisible(), false);
      const visualOrder = await editorPage.locator('.layout-row').first().locator(':scope > .layout-column').evaluateAll(nodes =>
        nodes.map(node => getComputedStyle(node).order));
      assert.deepEqual(visualOrder, ['2', '1']);
      const measuredWeights = await editorPage.locator('.layout-row').first().evaluate(node =>
        getComputedStyle(node).gridTemplateColumns.split(' ').map(parseFloat));
      assert.ok(Math.abs(measuredWeights[1] / measuredWeights[0] - 3) < 0.03);
      await editorPage.setViewportSize({ width: 1280, height: 800 });
      const desktopWeights = await editorPage.locator('.layout-row').first().evaluate(node =>
        getComputedStyle(node).gridTemplateColumns.split(' ').map(parseFloat));
      assert.ok(Math.abs(desktopWeights[0] / desktopWeights[1] - 1) < 0.03);

      await editorPage.setViewportSize({ width: 1280, height: 2000 });
      await editorPage.goto(new URL(tablePage.location, base).href);
      await (await openWidget('Editor')).getByRole('button', { name: 'Edit visually' }).click();
      await editorPage.getByRole('textbox', { name: 'Visual text editor' }).locator('table').waitFor();
      assert.equal(await editorPage.getByRole('textbox', { name: 'Visual text editor' }).locator('tr').count(), 3);
      await editorPage.goto(new URL(legacyExtraPage.location, base).href);
      const legacyEditor = await openWidget('Editor');
      await legacyEditor.getByRole('button', { name: 'Edit visually' }).click();
      assert.equal(await legacyEditor.getByText('This content cannot yet be edited visually. Use the structured controls.').isVisible(), true);
      assert.match(await editorPage.locator('input[name="layout"]').inputValue(), /legacy opaque data/);
      await editorPage.goto(new URL(articlesAdmin, base).href);
      await editorPage.getByLabel('Category name').fill('Arts');
      await editorPage.getByLabel('Category slug').fill('arts');
      await editorPage.getByRole('button', { name: 'Add category' }).click();
      const articleForm = editorPage.locator('form').filter({ has: editorPage.locator('input[name="id"][value="' + articleId + '"]') }).filter({ has: editorPage.getByRole('button', { name: 'Save draft' }) });
      await articleForm.getByLabel('Arts').check();
      await articleForm.getByRole('button', { name: 'Save draft' }).click();
      assert.match((await request(articlePreview)).body, /category=arts/);
      assert.doesNotMatch((await request(articleUrl)).body, /category=arts/);
      await editorPage.goto(new URL(eventsAdmin, base).href);
      await editorPage.getByLabel('Field label').fill('Speaker');
      await editorPage.getByLabel('Field key').fill('speaker');
      await editorPage.getByRole('button', { name: 'Add field' }).click();
      const eventForm = editorPage.locator('form').filter({ has: editorPage.locator('input[name="id"][value="' + eventId + '"]') }).filter({ has: editorPage.getByRole('button', { name: 'Save draft' }) });
      await eventForm.getByLabel('Speaker').fill('Dr. Example');
      await eventForm.getByRole('button', { name: 'Save draft' }).click();
      assert.match((await request(eventPreview)).body, /Dr\. Example/);
      assert.doesNotMatch((await request(eventUrl)).body, /Dr\. Example/);
      await editorPage.goto(new URL(projectsAdmin, base).href);
      assert.equal(await editorPage.getByLabel('Entry template', { exact: true }).inputValue(), templateId);
      const projectForm = editorPage.locator('form').filter({ has: editorPage.locator('input[name="id"][value="' + projectId + '"]') }).filter({ has: editorPage.getByRole('button', { name: 'Save draft' }) });
      await projectForm.getByLabel('Budget', { exact: true }).fill('1450.75');
      await projectForm.getByLabel('Due date', { exact: true }).fill('2028-03-01');
      await projectForm.getByLabel('Website', { exact: true }).fill('/project');
      await projectForm.getByRole('button', { name: 'Save draft' }).click();
      assert.match((await request(projectPreview)).body, process.env.STRUCTURA_PLAYWRIGHT ? /1450\.75/ : /1250\.50/);
      assert.doesNotMatch((await request(projectUrl)).body, /1450\.75/);
      await editorPage.goto(new URL(bookingsAdmin, base).href);
      const bookingForm = editorPage.locator('form').filter({ has: editorPage.locator('input[name="id"][value="' + bookingId + '"]') }).filter({ has: editorPage.getByRole('button', { name: 'Save draft' }) });
      assert.equal(await bookingForm.getByLabel('Person', { exact: true }).inputValue(), personId);
      await bookingForm.getByLabel('Person', { exact: true }).selectOption('');
      await bookingForm.getByRole('button', { name: 'Save draft' }).click();
      assert.doesNotMatch((await request(bookingPreview)).body, /Public Person/);
      assert.match((await request(bookingUrl)).body, /Public Person/);
      await editorPage.goto(new URL(galleryWidgetsPage.location, base).href);
      const galleryBlogWidget = await openWidget('Blog');
      assert.equal(await galleryBlogWidget.getByLabel('Image field key (optional)').inputValue(), 'photo');
      await galleryBlogWidget.getByLabel('Image field key (optional)').fill('missing');
      await closeInspector();
      await editorPage.getByRole('button', { name: 'Save draft', exact: true }).click();
      assert.doesNotMatch((await request(galleryWidgetsPage.location.replace('route=admin', 'route=preview'))).body.match(/<section class="widget-blog">[\s\S]*?<\/section>/)[0], /<img/);
      assert.match((await request('index.php?page=gallery-widgets')).body, new RegExp('\\?media=' + galleryImageId));
      const loopViewport = editorPage.viewportSize();
      await editorPage.setViewportSize({ width: 1200, height: 800 });
      await editorPage.goto(new URL('index.php?page=post-loop-page', base).href);
      const loopGrid = editorPage.locator('.widget-post-loop-grid').first();
      assert.equal(await loopGrid.evaluate(node => getComputedStyle(node).gridTemplateColumns.split(' ').length), 2);
      await editorPage.setViewportSize({ width: 390, height: 800 });
      assert.equal(await loopGrid.evaluate(node => getComputedStyle(node).gridTemplateColumns.split(' ').length), 1);
      await editorPage.setViewportSize(loopViewport);
      await editorPage.goto(new URL(loopPage.location, base).href);
      const postLoopEditor = await openWidget('Post Loop');
      assert.equal(await postLoopEditor.getByLabel('Collection slug').inputValue(), 'projects');
      assert.equal(await postLoopEditor.getByLabel('Columns').inputValue(), '2');
      await postLoopEditor.getByLabel('Collection field key').first().fill('website');
      await closeInspector();
      await editorPage.getByRole('button', { name: 'Save draft', exact: true }).click();
      const loopPreview = (await request(loopPage.location.replace('route=admin', 'route=preview'))).body;
      assert.match(loopPreview, /<strong>Website<\/strong>/);
      assert.match((await request('index.php?page=post-loop-page')).body, /<strong>Budget<\/strong>/);
      await editorPage.goto(new URL(galleryAdmin, base).href);
      const galleryEntryForm = editorPage.locator('form').filter({ has: editorPage.locator('input[name="id"][value="' + galleryEntryId + '"]') }).filter({ has: editorPage.getByRole('button', { name: 'Save draft' }) });
      await galleryEntryForm.getByLabel('Photo', { exact: true }).selectOption('?media=' + galleryImageId);
      await galleryEntryForm.getByRole('button', { name: 'Save draft' }).click();
      assert.match((await request(galleryPreview)).body, new RegExp('\\?media=' + galleryImageId));
      await editorPage.goto(new URL(fieldOptionsAdmin, base).href);
      const booleanEntry = editorPage.locator('form').filter({ has: editorPage.locator('input[name="id"][value="' + fieldOptionId + '"]') }).filter({ has: editorPage.getByRole('button', { name: 'Save draft' }) });
      assert.equal(await booleanEntry.getByLabel('Open', { exact: true }).inputValue(), '');
      await booleanEntry.getByLabel('Open', { exact: true }).selectOption('no');
      await booleanEntry.getByRole('button', { name: 'Save draft' }).click();
      assert.match((await request(fieldOptionPreview)).body, /<dt>Open<\/dt><dd class="copy">No<\/dd>/);
      await editorPage.getByLabel('Rename Open').fill('Available now');
      await editorPage.getByRole('button', { name: 'Rename field' }).click();
      assert.match((await request(fieldOptionUrl)).body, /<dt>Available now<\/dt><dd class="copy">Yes<\/dd>/);
      await editorPage.goto(new URL(layoutsRoute, base).href);
      const editableSection = editorPage.locator('section').filter({ has: editorPage.getByRole('heading', { name: 'Editable template', exact: true }) });
      const sourceOptions = await editableSection.getByLabel('Saved page draft').locator('option').evaluateAll(options => options.map(option => option.value));
      const currentSource = sourceOptions.find(value => value.startsWith(sourceBId + ':'));
      assert.ok(currentSource);
      await editableSection.getByLabel('Saved page draft').selectOption(currentSource);
      await editableSection.getByLabel('Confirm update; assigned collection templates change immediately').check();
      await editableSection.getByRole('button', { name: 'Update Editable template' }).click();
      assert.match((await request(templateEntryUrl)).body, /Browser updated template/);
      assert.match((await request('index.php?page=independent-layout')).body, /Original template/);
      await editorPage.goto(new URL(categoryAdmin, base).href);
      const categorySection = editorPage.locator('section').filter({ has: editorPage.getByRole('heading', { name: 'Gamma (gamma)' }) });
      await categorySection.getByLabel('Rename Gamma').fill('Gamma revised');
      await categorySection.getByRole('button', { name: 'Rename category' }).click();
      assert.equal(await editorPage.getByRole('heading', { name: 'Gamma revised (gamma)' }).isVisible(), true);
      await editorPage.goto(new URL(archiveAdmin, base).href);
      await editorPage.getByLabel('Entries per archive page').fill('3');
      await editorPage.getByRole('button', { name: 'Save page size' }).click();
      assert.equal(await editorPage.getByLabel('Entries per archive page').inputValue(), '3');
      await editorPage.getByLabel('Entries per archive page').fill('2');
      await editorPage.getByRole('button', { name: 'Save page size' }).click();
      await editorPage.goto(new URL(archiveUrl + '&category=odd', base).href);
      await editorPage.getByRole('navigation', { name: 'Collection archive pages' }).getByRole('link', { name: 'Next' }).click();
      assert.match(editorPage.url(), /category=odd&p=2/);
      assert.match(await editorPage.locator('main').innerText(), /Archive story 5/);
      await editorPage.goto(new URL(globalRoute, base).href);
      const globalCreateForm = editorPage.locator('form').filter({ has: editorPage.getByRole('button', { name: 'Create global block' }) });
      await globalCreateForm.getByLabel('Name', { exact: true }).fill('Browser global');
      const globalSourceOptions = await globalCreateForm.getByLabel('Source widget').locator('option').evaluateAll(options => options.map(option => option.value));
      const currentGlobalSource = globalSourceOptions.find(value => value.startsWith(globalSourceId + ':') && value.endsWith(':shared-heading'));
      assert.ok(currentGlobalSource);
      await globalCreateForm.getByLabel('Source widget').selectOption(currentGlobalSource);
      await globalCreateForm.getByRole('button', { name: 'Create global block' }).click();
      await editorPage.getByRole('heading', { name: 'Browser global', exact: true }).waitFor();
      assert.match(await editorPage.locator('main').innerText(), /Browser global/);
      await editorPage.goto(new URL(presetsRoute, base).href);
      const presetCreateForm = editorPage.locator('form').filter({ has: editorPage.getByRole('button', { name: 'Create preset' }) });
      await presetCreateForm.getByLabel('Name', { exact: true }).fill('Browser preset');
      const presetSources = await presetCreateForm.getByLabel('Source widget').locator('option').evaluateAll(options => options.map(option => option.value));
      const currentPresetSource = presetSources.find(value => value.startsWith(globalSourceId + ':') && value.endsWith(':shared-heading'));
      assert.ok(currentPresetSource);
      await presetCreateForm.getByLabel('Source widget').selectOption(currentPresetSource);
      await presetCreateForm.getByRole('button', { name: 'Create preset' }).click();
      await editorPage.getByRole('heading', { name: 'Browser preset', exact: true }).waitFor();
      const downloadReady = editorPage.waitForEvent('download');
      await editorPage.locator('section').filter({ has: editorPage.getByRole('heading', { name: 'Browser preset', exact: true }) })
        .getByRole('link', { name: 'Download preset JSON' }).click();
      const presetDownload = await downloadReady;
      const importPanel = editorPage.locator('details').filter({ has: editorPage.getByRole('button', { name: 'Import preset', exact: true, includeHidden: true }) });
      await importPanel.locator('summary').press('Enter');
      await importPanel.getByLabel('JSON file').setInputFiles(await presetDownload.path());
      await importPanel.getByRole('button', { name: 'Import preset', exact: true }).click();
      const libraryCopies = editorPage.getByRole('heading', { name: 'Browser preset', exact: true });
      await libraryCopies.nth(1).waitFor();
      assert.equal(await libraryCopies.count(), 2);
      await editorPage.goto(new URL('index.php?page=shared-tabs-page', base).href);
      await editorPage.locator('#widget-tabs-global-tabs-one-1-tab').click();
      assert.equal(await editorPage.locator('#widget-tabs-global-tabs-one-1-tab').getAttribute('aria-selected'), 'true');
      assert.equal(await editorPage.locator('#widget-tabs-global-tabs-two-0-tab').getAttribute('aria-selected'), 'true');
      const authorContext = await browser.newContext();
      try {
        const authorBrowser = await authorContext.newPage();
        await authorBrowser.goto(new URL(admin, base).href);
        await authorBrowser.getByLabel('Username').fill('author1');
        await authorBrowser.getByLabel('Password', { exact: true }).fill(authorPassword);
        await authorBrowser.getByRole('button', { name: 'Sign in' }).click();
        await authorBrowser.goto(new URL(authorProfileRoute, base).href);
        assert.equal(await authorBrowser.getByLabel('Display name').inputValue(), 'Author <A>');
        assert.equal(await authorBrowser.getByLabel('Make author profile public').isChecked(), true);
        await authorBrowser.getByRole('button', { name: 'Save author profile' }).click();
        await authorBrowser.getByRole('heading', { name: 'Author profile' }).waitFor();
      } finally {
        await authorContext.close();
      }
      const visitorContext = await browser.newContext();
      try {
        const visitor = await visitorContext.newPage();
        await visitor.goto(new URL('index.php?page=contact-page', base).href);
        await visitor.getByRole('link', { name: 'Contact our team' }).click();
        await visitor.getByLabel('Name', { exact: true }).fill('Browser visitor');
        await visitor.getByLabel('Email', { exact: true }).fill('browser@example.test');
        await visitor.getByLabel('Message', { exact: true }).fill('A browser submission');
        await visitor.getByRole('button', { name: 'Send message' }).click();
        assert.equal(await visitor.getByText('Your message was received.').isVisible(), true);
        await visitor.goto(new URL('index.php?route=submissions', base).href);
        assert.equal(await visitor.getByText('A browser submission').count(), 0);
      } finally { await visitorContext.close(); }
      assert.match((await request('index.php?route=submissions')).body, /A browser submission/);
      await editorPage.goto(new URL('index.php?route=submissions', base).href);
      await editorPage.getByLabel('Export format').selectOption('json');
      const exportDownload = editorPage.waitForEvent('download');
      await editorPage.getByRole('button', { name: 'Export submissions' }).click();
      const downloaded = await exportDownload;
      assert.equal(downloaded.suggestedFilename(), 'structura-submissions.json');
      assert.ok(JSON.parse(await readFile(await downloaded.path(), 'utf8')).submissions.some(item => item.name === '=1+2'));
      await editorPage.goto(new URL(customContactPage.location, base).href);
      const contactWidgetEditor = await openWidget('Contact Form');
      assert.equal(await contactWidgetEditor.getByLabel('Field label').first().inputValue(), 'Affiliation');
      assert.equal(await contactWidgetEditor.getByLabel('Field type').nth(1).inputValue(), 'select');
      await contactWidgetEditor.getByLabel('Field label').first().fill('Draft affiliation');
      await closeInspector();
      await editorPage.getByRole('button', { name: 'Save draft', exact: true }).click();
      assert.match((await request(customContactPage.location.replace('route=admin', 'route=preview'))).body, /Registration/);
      assert.match((await request(customContactRoute)).body, /Affiliation/);
      assert.doesNotMatch((await request(customContactRoute)).body, /Draft affiliation/);
      const customBrowser = await browser.newContext();
      try {
        const visitor = await customBrowser.newPage();
        await visitor.goto(new URL(customContactRoute, base).href);
        await visitor.getByLabel('Name', { exact: true }).fill('Browser visitor');
        await visitor.getByLabel('Email', { exact: true }).fill('browser-extra@example.test');
        await visitor.getByLabel('Message', { exact: true }).fill('Browser registration');
        await visitor.getByLabel('Affiliation', { exact: true }).fill('Browser group');
        await visitor.getByRole('combobox', { name: 'Session', exact: true }).selectOption('Afternoon');
        await visitor.getByLabel('Agree to terms', { exact: true }).check();
        await visitor.getByRole('button', { name: 'Send message' }).click();
        assert.equal(await visitor.getByText('Your message was received.').isVisible(), true);
      } finally { await customBrowser.close(); }
      assert.match((await request('index.php?route=submissions')).body, /<dt>Affiliation<\/dt><dd class="copy">Browser group<\/dd>/);
      let mapRequests = 0;
      let resolveMapIntercept;
      const mapIntercepted = new Promise(resolve => { resolveMapIntercept = resolve; });
      await editorPage.route('https://www.openstreetmap.org/**', route => { mapRequests++; resolveMapIntercept(); return route.abort(); });
      await editorPage.goto(new URL('index.php?page=map-page', base).href);
      assert.equal(mapRequests, 0);
      assert.equal(await editorPage.locator('.widget-map iframe').count(), 0);
      const mapRequested = editorPage.waitForRequest(request => request.url().startsWith('https://www.openstreetmap.org/export/embed.html'));
      await editorPage.getByRole('button', { name: 'Load map' }).click();
      await mapRequested;
      await mapIntercepted;
      assert.equal(mapRequests, 1);
      assert.equal(await editorPage.locator('.widget-map iframe').getAttribute('src'), mapUrl);
      assert.equal(await editorPage.locator('.widget-map iframe').getAttribute('title'), 'Campus map');
      await editorPage.unroute('https://www.openstreetmap.org/**');
      const mapFallback = await browser.newContext({ javaScriptEnabled: false });
      try {
        const page = await mapFallback.newPage();
        await page.goto(new URL('index.php?page=map-page', base).href);
        assert.equal(await page.getByRole('link', { name: 'Open map on OpenStreetMap' }).getAttribute('href'), mapUrl);
      } finally { await mapFallback.close(); }
      let videoRequests = 0;
      await editorPage.route('https://www.youtube-nocookie.com/**', route => { videoRequests++; return route.abort(); });
      await editorPage.route('https://player.vimeo.com/**', route => { videoRequests++; return route.abort(); });
      await editorPage.goto(new URL('index.php?page=external-film', base).href);
      assert.equal(videoRequests, 0);
      assert.equal(await editorPage.locator('.widget-external-video iframe').count(), 0);
      const youtubeRequest = editorPage.waitForRequest(request => request.url().startsWith('https://www.youtube-nocookie.com/embed/'));
      await editorPage.getByRole('button', { name: 'Load video' }).first().click();
      await youtubeRequest;
      assert.equal(await editorPage.locator('.widget-external-video iframe').first().getAttribute('title'), '<Tour>');
      assert.match(await editorPage.locator('.widget-external-video iframe').first().getAttribute('sandbox'), /allow-scripts/);
      const vimeoRequest = editorPage.waitForRequest(request => request.url().startsWith('https://player.vimeo.com/video/'));
      await editorPage.getByRole('button', { name: 'Load video' }).click();
      await vimeoRequest;
      await editorPage.unroute('https://www.youtube-nocookie.com/**');
      await editorPage.unroute('https://player.vimeo.com/**');
      const videoFallback = await browser.newContext({ javaScriptEnabled: false });
      try {
        const page = await videoFallback.newPage();
        await page.goto(new URL('index.php?page=external-film', base).href);
        assert.equal(await page.getByRole('link', { name: 'Watch on Vimeo' }).getAttribute('href'), 'https://vimeo.com/76979871/913052c8ff');
        assert.equal(await page.locator('iframe').count(), 0);
      } finally { await videoFallback.close(); }
      await editorPage.goto(new URL(externalPage.location, base).href);
      const externalEditor = await openWidget('Video Player');
      assert.equal(await externalEditor.getByLabel('Video provider').inputValue(), 'youtube');
      assert.equal(await externalEditor.getByLabel('YouTube or Vimeo video ID').inputValue(), 'M7lc1UVf-VE');
      let googleRequests = 0;
      let resolveGoogleIntercept;
      const googleIntercepted = new Promise(resolve => { resolveGoogleIntercept = resolve; });
      await editorPage.route('https://www.google.com/maps/embed**', route => { googleRequests++; resolveGoogleIntercept(); return route.abort(); });
      await editorPage.goto(new URL('index.php?page=google-map-page', base).href);
      assert.equal(googleRequests, 0);
      assert.equal(await editorPage.locator('[data-google-map] iframe').count(), 0);
      const googleRequested = editorPage.waitForRequest(request => request.url().startsWith('https://www.google.com/maps/embed?'));
      await editorPage.getByRole('button', { name: 'Load map' }).click();
      await googleRequested;
      await googleIntercepted;
      assert.equal(googleRequests, 1);
      assert.equal(await editorPage.locator('[data-google-map] iframe').getAttribute('src'), googleMapUrl);
      assert.equal(await editorPage.locator('[data-google-map] iframe').getAttribute('title'), 'Campus <Google>');
      await editorPage.unroute('https://www.google.com/maps/embed**');
      if (process.env.STRUCTURA_LIVE_GOOGLE_MAPS === '1') {
        await editorPage.goto(new URL('index.php?page=google-map-page', base).href);
        const realGoogleResponse = editorPage.waitForResponse(response => response.url().startsWith('https://www.google.com/maps/embed?'), { timeout: 30000 });
        await editorPage.getByRole('button', { name: 'Load map' }).click();
        assert.equal((await realGoogleResponse).status(), 200);
        await editorPage.frameLocator('[data-google-map] iframe').locator('.gm-style').first().waitFor({ timeout: 30000 });
      }
      const googleFallback = await browser.newContext({ javaScriptEnabled: false });
      try {
        const page = await googleFallback.newPage();
        await page.goto(new URL('index.php?page=google-map-page', base).href);
        assert.equal(await page.getByRole('link', { name: 'Open map on Google Maps' }).getAttribute('href'), googleMapUrl);
        assert.equal(await page.locator('iframe').count(), 0);
      } finally { await googleFallback.close(); }
      await editorPage.goto(new URL(googlePage.location, base).href);
      const googleEditor = await openWidget('Google Maps');
      assert.equal(await googleEditor.getByLabel('Google Maps embed URL (from the iframe src)').inputValue(), googleMapUrl);
      await editorPage.goto(new URL(mapPage.location, base).href);
      const mapEditor = await openWidget('OpenStreetMap');
      assert.equal(await mapEditor.getByLabel('OpenStreetMap embed URL').inputValue(), mapUrl);
      await editorPage.goto(new URL('index.php?page=news-carousel', base).href);
      const postCarousel = editorPage.getByRole('region', { name: 'News carousel' });
      assert.equal(await postCarousel.getByRole('link', { name: 'Published story' }).isVisible(), true);
      await postCarousel.getByRole('button', { name: 'Next slide' }).click();
      assert.equal(await postCarousel.getByRole('link', { name: 'Second revision' }).isVisible(), true);
      const postFallback = await browser.newContext({ javaScriptEnabled: false });
      try {
        const page = await postFallback.newPage();
        await page.goto(new URL('index.php?page=news-carousel', base).href);
        assert.equal(await page.getByRole('link', { name: 'Published story' }).isVisible(), true);
        assert.equal(await page.getByRole('link', { name: 'Second revision' }).isVisible(), true);
      } finally { await postFallback.close(); }
      await editorPage.goto(new URL(postCarouselPage.location, base).href);
      const postEditor = await openWidget('Post Carousel');
      assert.equal(await postEditor.getByLabel('Collection slug').inputValue(), 'news');
      assert.equal(await postEditor.getByLabel('Maximum entries').inputValue(), '5');
      await editorPage.goto(new URL('index.php?page=community-carousel', base).href);
      const anythingCarousel = editorPage.getByRole('region', { name: 'Community stories' });
      assert.equal(await anythingCarousel.getByRole('heading', { name: 'First <story>' }).isVisible(), true);
      await anythingCarousel.getByRole('button', { name: 'Next slide' }).click();
      assert.equal(await anythingCarousel.getByText('Second story').isVisible(), true);
      const anythingFallback = await browser.newContext({ javaScriptEnabled: false });
      try {
        const page = await anythingFallback.newPage();
        await page.goto(new URL('index.php?page=community-carousel', base).href);
        assert.equal(await page.getByRole('heading', { name: 'First <story>' }).isVisible(), true);
        assert.equal(await page.getByText('Second story').isVisible(), true);
      } finally { await anythingFallback.close(); }
      await editorPage.goto(new URL(anythingPage.location, base).href);
      const anythingEditor = await openWidget('Anything Carousel');
      const firstSlide = anythingEditor.getByRole('group', { name: 'Slides', exact: true }).getByRole('group', { name: 'Item 1', exact: true });
      await firstSlide.getByLabel('Segment text').first().fill('Private carousel draft');
      await closeInspector();
      await editorPage.getByRole('button', { name: 'Save draft', exact: true }).click();
      assert.match((await request(anythingPage.location.replace('route=admin', 'route=preview'))).body, /Private carousel draft/);
      assert.doesNotMatch((await request('index.php?page=community-carousel')).body, /Private carousel draft/);
      await editorPage.goto(new URL('index.php?page=hero-page', base).href);
      const hero = editorPage.getByRole('region', { name: 'Featured stories' });
      assert.equal(await hero.getByRole('heading', { name: 'Visit our campus' }).isVisible(), true);
      assert.equal(await hero.getByRole('link', { name: 'Plan a visit' }).getAttribute('href'), '/visit');
      await hero.getByRole('button', { name: 'Next slide' }).click();
      assert.equal(await hero.getByRole('heading', { name: 'Explore the library' }).isVisible(), true);
      const heroFallback = await browser.newContext({ javaScriptEnabled: false });
      try {
        const page = await heroFallback.newPage();
        await page.goto(new URL('index.php?page=hero-page', base).href);
        assert.equal(await page.getByRole('heading', { name: 'Visit our campus' }).isVisible(), true);
        assert.equal(await page.getByRole('heading', { name: 'Explore the library' }).isVisible(), true);
      } finally { await heroFallback.close(); }
      await editorPage.goto(new URL(heroPage.location, base).href);
      const heroEditor = await openWidget('Hero Image');
      assert.equal(await heroEditor.getByLabel('Headline').first().inputValue(), 'Visit our campus');
      assert.equal(await heroEditor.getByLabel('Button destination').first().inputValue(), '/visit');
      await editorPage.goto(new URL('index.php?page=slider-page', base).href);
      const slider = editorPage.getByRole('region', { name: 'Campus photographs' });
      const slides = slider.locator('[data-slide]');
      assert.equal(await slides.nth(0).isVisible(), true);
      assert.equal(await slides.nth(1).isVisible(), false);
      await slider.getByRole('button', { name: 'Next slide' }).click();
      assert.equal(await slides.nth(0).isVisible(), false);
      assert.equal(await slides.nth(1).isVisible(), true);
      assert.equal(await slider.locator('[data-slider-status]').textContent(), '2 of 2');
      await slider.getByRole('link', { name: 'Enlarge: Garden' }).click();
      await editorPage.getByRole('dialog', { name: 'Full-size image' }).getByRole('img', { name: 'Garden' }).waitFor();
      await editorPage.keyboard.press('Escape');
      await slider.getByRole('button', { name: 'Previous slide' }).click();
      assert.equal(await slides.nth(0).isVisible(), true);
      const noScriptSlider = await browser.newContext({ javaScriptEnabled: false });
      try {
        const fallbackSlider = await noScriptSlider.newPage();
        await fallbackSlider.goto(new URL('index.php?page=slider-page', base).href);
        assert.equal(await fallbackSlider.getByText('First photograph').isVisible(), true);
        assert.equal(await fallbackSlider.getByText('Second photograph').isVisible(), true);
        assert.equal(await fallbackSlider.getByRole('button', { name: 'Next slide' }).count(), 0);
      } finally { await noScriptSlider.close(); }
      const autoContext = await browser.newContext({ reducedMotion: 'no-preference' });
      try {
        const page = await autoContext.newPage();
        await page.clock.install();
        await page.goto(new URL('index.php?page=auto-image', base).href);
        const carousel = page.getByRole('region', { name: 'Campus photographs' });
        const autoSlides = carousel.locator('[data-slide]');
        assert.equal(await autoSlides.nth(0).isVisible(), true);
        await page.clock.runFor(3000);
        assert.equal(await autoSlides.nth(1).isVisible(), true);
        assert.equal(await carousel.locator('[data-slider-status]').getAttribute('aria-live'), 'off');
        await carousel.getByRole('button', { name: 'Stop automatic rotation' }).click();
        await page.clock.runFor(6000);
        assert.equal(await autoSlides.nth(1).isVisible(), true);
        assert.equal(await carousel.locator('[data-slider-status]').getAttribute('aria-live'), 'polite');
        await carousel.getByRole('button', { name: 'Start automatic rotation' }).click();
        await page.mouse.move(0, 0);
        await page.clock.runFor(3000);
        assert.equal(await autoSlides.nth(0).isVisible(), true);
        await carousel.getByRole('button', { name: 'Next slide' }).focus();
        await page.clock.runFor(6000);
        assert.equal(await autoSlides.nth(0).isVisible(), true);
        assert.equal(await carousel.getByRole('button', { name: 'Start automatic rotation' }).isVisible(), true);
      } finally { await autoContext.close(); }
      const reducedContext = await browser.newContext({ reducedMotion: 'reduce' });
      try {
        const page = await reducedContext.newPage();
        await page.clock.install();
        await page.goto(new URL('index.php?page=auto-image', base).href);
        await page.clock.runFor(6000);
        assert.equal(await page.locator('[data-slide]').first().isVisible(), true);
        assert.equal(await page.getByRole('button', { name: 'Start automatic rotation' }).isVisible(), true);
      } finally { await reducedContext.close(); }
      await editorPage.goto(new URL(autoSliderPage.location, base).href);
      const autoEditor = await openWidget('Image Slider');
      assert.equal(await autoEditor.getByLabel('Automatic slide rotation').inputValue(), 'yes');
      assert.equal(await autoEditor.getByLabel('Seconds between slides').inputValue(), '3');
      await editorPage.goto(new URL(sliderPage.location, base).href);
      const sliderEditor = await openWidget('Image Slider');
      assert.equal(await sliderEditor.getByLabel('Slider label').inputValue(), 'Campus photographs');
      assert.equal(await sliderEditor.getByLabel('Caption').nth(1).inputValue(), 'Second photograph');
      await editorPage.goto(new URL('index.php?page=masonry-page', base).href);
      const masonry = editorPage.locator('.widget-masonry');
      assert.equal(await masonry.locator('figure').count(), 2);
      assert.equal(await masonry.evaluate(node => getComputedStyle(node).columnCount), '4');
      await editorPage.setViewportSize({ width: 560, height: 800 });
      assert.equal(await masonry.evaluate(node => getComputedStyle(node).columnCount), '2');
      await editorPage.setViewportSize({ width: 375, height: 800 });
      assert.equal(await masonry.evaluate(node => getComputedStyle(node).columnCount), '1');
      await masonry.getByRole('link', { name: 'Enlarge: Masonry image' }).click();
      await editorPage.getByRole('dialog', { name: 'Full-size image' }).getByRole('img', { name: 'Masonry image' }).waitFor();
      await editorPage.keyboard.press('Escape');
      await editorPage.setViewportSize({ width: 1280, height: 2000 });
      await editorPage.goto(new URL(masonryPage.location, base).href);
      const masonryEditor = await openWidget('Simple Masonry Layout');
      assert.equal(await masonryEditor.getByLabel('Desktop columns').inputValue(), '4');
      assert.equal(await masonryEditor.getByLabel('Caption').first().inputValue(), 'Collection & archive');
      await editorPage.goto(new URL('index.php?page=builder', base).href);
      const secondSummary = editorPage.getByText('Second question', { exact: true });
      await secondSummary.focus();
      await editorPage.keyboard.press('Enter');
      assert.equal(await editorPage.locator('details[name=accordion-questions][open] summary').textContent(), 'Second question');
      const hours = editorPage.getByRole('tab', { name: 'Hours' });
      assert.equal(await hours.getAttribute('aria-selected'), 'true');
      await hours.focus();
      await editorPage.keyboard.press('ArrowUp');
      const directions = editorPage.getByRole('tab', { name: 'Directions' });
      assert.equal(await directions.getAttribute('aria-selected'), 'true');
      assert.equal(await directions.evaluate(node => node === document.activeElement), true);
      assert.match(await editorPage.getByRole('tabpanel', { name: 'Directions' }).textContent(), /Find the library/);
      const fallback = await browser.newContext({ javaScriptEnabled: false });
      try {
        const fallbackPage = await fallback.newPage();
        await fallbackPage.goto(new URL('index.php?page=builder', base).href);
        await fallbackPage.getByText('Find the library.').waitFor();
        await fallbackPage.getByText('Open until five.').waitFor();
      } finally {
        await fallback.close();
      }
      assert.equal((await request(widgets, { action: 'favorite', widget: 'core/heading' })).status, 303);
      await editorPage.goto(new URL(admin, base).href);
      await menu('Add Row');
      await editorPage.getByLabel('New row columns').selectOption('1');
      await addBuilderRow();
      const drag = async (handle, target, nearTop = false) => {
        await handle.scrollIntoViewIfNeeded();
        const source = await handle.boundingBox();
        const destination = await target.boundingBox();
        await editorPage.mouse.move(source.x + source.width / 2, source.y + source.height / 2);
        await editorPage.mouse.down();
        await editorPage.mouse.move(destination.x + 15, destination.y + (nearTop ? 8 : destination.height / 2), { steps: 15 });
        await delay(200);
        await editorPage.mouse.up();
      };
      const openPicker = async () => {
        await closeInspector();
        await editorPage.getByRole('button', { name: 'Add Widget', exact: true }).click();
        return editorPage.getByRole('dialog', { name: 'Add widget', exact: true });
      };
      const insertWidget = async type => {
        const picker = await openPicker();
        await picker.locator('.widget-inserter select').first().selectOption(type);
        await picker.getByRole('button', { name: 'Add widget', exact: true }).click();
      };
      const widgetPicker = await openPicker();
      const widgetSearch = widgetPicker.getByLabel('Find a widget');
      await widgetSearch.fill('no widget has this name');
      await editorPage.getByText('No matching widgets.', { exact: true }).waitFor();
      await widgetSearch.fill('heading');
      await widgetSearch.press('Enter');
      assert.equal(await editorPage.locator('.widget-inserter select:focus').count(), 1);
      await widgetSearch.clear();
      const favoriteFilter = editorPage.getByLabel('Favorites only').first();
      await favoriteFilter.check();
      assert.deepEqual(await editorPage.locator('.widget-inserter select').first().locator('option').allTextContents(), ['Heading']);
      await favoriteFilter.uncheck();
      assert.equal((await request(widgets, { action: 'unfavorite', widget: 'core/heading' })).status, 303);
      const columns = editorPage.locator('[data-column-id]');
      await widgetPicker.getByRole('button', { name: 'Add widget', exact: true }).click();
      const grip = columns.first().locator('.widget-grip');
      await drag(grip, columns.nth(1));
      await columns.nth(1).locator('.widget-grip').waitFor();
      await historyStep('Undo');
      await columns.first().locator('.widget-grip').waitFor();
      await historyStep('Redo');
      await columns.nth(1).locator('.widget-grip').waitFor();
      await editorPage.reload();
      await addBuilderRow();
      await addBuilderRow();
      const rows = editorPage.locator('[data-rows] > fieldset');
      const secondRowId = await rows.nth(1).getAttribute('id');
      await drag(rows.nth(1).locator('.row-grip'), rows.first(), true);
      const rowOrder = JSON.parse(await editorPage.locator('input[name=layout]').inputValue());
      assert.equal('layout-' + rowOrder.rows[0].id, secondRowId);
      await insertWidget('core/button-grid');
      const buttons = await openWidget('Button Grid');
      await buttons.getByRole('button', { name: 'Add item', exact: true }).click();
      await buttons.getByLabel('Button label', { exact: true }).fill('Start here');
      await buttons.getByLabel('Destination URL', { exact: true }).fill('/start');
      await insertWidget('core/image-grid');
      const gallery = await openWidget('Image Grid');
      await gallery.getByRole('button', { name: 'Add item', exact: true }).click();
      await gallery.locator('select').filter({ has: editorPage.locator('option[value="?media=' + mediaId + '"]') })
        .selectOption('?media=' + mediaId);
      assert.equal(await gallery.getByLabel('Image URL (site path or HTTPS)', { exact: true }).inputValue(), '?media=' + mediaId);
      assert.equal(await gallery.getByLabel('Alternative text (blank for decorative images)', { exact: true }).inputValue(), 'Pixel');
      await gallery.getByLabel('Caption', { exact: true }).fill('Gallery caption');
      await gallery.getByLabel('Image link destination', { exact: true }).fill('/archive');
      await gallery.getByLabel('Image link label (optional)', { exact: true }).fill('Visit archive');
      await gallery.getByRole('button', { name: 'Add item', exact: true }).click();
      const lightboxItem = gallery.getByRole('group', { name: 'Item 2', exact: true });
      await lightboxItem.getByLabel('Image URL (site path or HTTPS)', { exact: true }).fill('/enlarge.webp');
      await lightboxItem.getByLabel('Alternative text (blank for decorative images)', { exact: true }).fill('Enlarged view');
      await lightboxItem.locator('select').filter({ has: editorPage.locator('option[value=on]') }).selectOption('on');
      await lightboxItem.getByRole('button', { name: 'Move item up' }).press('Enter');
      const firstImage = gallery.getByRole('group', { name: 'Item 1', exact: true });
      assert.equal(await firstImage.evaluate(node => node === document.activeElement), true);
      assert.equal(await firstImage.getByLabel('Image URL (site path or HTTPS)', { exact: true }).inputValue(), '/enlarge.webp');
      await insertWidget('core/price-table');
      const pricing = await openWidget('Price Table');
      await pricing.locator('label').filter({ hasText: /^Price table desktop columns/ }).locator('select').selectOption('4');
      await pricing.locator('label').filter({ hasText: /^Plan heading level/ }).locator('select').selectOption('3');
      await pricing.locator('label').filter({ hasText: /^Plan content alignment/ }).locator('select').selectOption('center');
      await pricing.locator('label').filter({ hasText: /^Plan surface/ }).locator('select').selectOption('tinted');
      await pricing.locator('label').filter({ hasText: /^Plan spacing/ }).locator('select').selectOption('spacious');
      await pricing.locator('label').filter({ hasText: /^Price table tablet columns/ }).locator('select').selectOption('3');
      await pricing.locator('label').filter({ hasText: /^Price table mobile columns/ }).locator('select').selectOption('2');
      await pricing.getByRole('button', { name: 'Add item', exact: true }).first().click();
      await pricing.getByLabel('Plan name', { exact: true }).fill('Library supporter');
      await pricing.locator('label').filter({ hasText: /^Featured plan/ }).locator('select').selectOption('yes');
      await pricing.getByLabel('Featured plan label').fill('Popular choice');
      await pricing.getByLabel('Regular price', { exact: true }).fill('20');
      await pricing.getByLabel('Destination URL', { exact: true }).fill('/support');
      await pricing.locator('label').filter({ hasText: /^Open button link in a new tab/ }).locator('select').selectOption('yes');
      await pricing.getByRole('group', { name: 'Features', exact: true }).getByRole('button', { name: 'Add item', exact: true }).click();
      await pricing.getByLabel('Feature', { exact: true }).fill('Books & events');
      await pricing.locator('label').filter({ hasText: /^Feature icon/ }).locator('select').selectOption('check');
      await insertWidget('core/features');
      const featuresWidget = await openWidget('Features');
      await featuresWidget.getByRole('button', { name: 'Add item', exact: true }).click();
      await editorPage.getByLabel('Feature title').fill('Community');
      await editorPage.getByLabel('Feature destination').fill('/community');
      await editorPage.getByLabel('Image URL (site path or HTTPS)', { exact: true }).last().fill('?media=' + mediaId);
      await editorPage.locator('label').filter({ hasText: /^Link feature image/ }).locator('select').selectOption('yes');
      await editorPage.locator('label').filter({ hasText: /^Open feature link in a new tab/ }).locator('select').selectOption('yes');
      await editorPage.getByLabel('Feature icon').last().selectOption('heart');
      await editorPage.locator('label').filter({ hasText: /^Icon size/ }).locator('select').selectOption('48');
      await editorPage.locator('label').filter({ hasText: /^Icon container/ }).locator('select').selectOption('circle');
      await editorPage.locator('label').filter({ hasText: /^Card alignment/ }).locator('select').selectOption('center');
      await editorPage.locator('label').filter({ hasText: /^Card spacing/ }).locator('select').selectOption('spacious');
      await editorPage.locator('label').filter({ hasText: /^Feature heading level/ }).locator('select').selectOption('3');
      await editorPage.locator('label').filter({ hasText: /^Tablet columns/ }).locator('select').selectOption('3');
      await editorPage.locator('label').filter({ hasText: /^Mobile columns/ }).locator('select').selectOption('2');
      await insertWidget('core/progress-bar');
      const progressWidget = await openWidget('Progress Bar');
      await progressWidget.getByLabel('Label', { exact: true }).fill('Fundraising');
      await progressWidget.getByLabel('Percentage', { exact: true }).fill('67');
      await insertWidget('core/statistics');
      const statisticsWidget = await openWidget('Statistics');
      await statisticsWidget.getByRole('button', { name: 'Add item', exact: true }).click();
      await statisticsWidget.getByLabel('Statistic label', { exact: true }).fill('Students');
      await statisticsWidget.getByLabel('Statistic value', { exact: true }).fill('125');
      const numbersInEditor = JSON.parse(await editorPage.locator('input[name=layout]').inputValue());
      const numberBlocks = numbersInEditor.rows.flatMap(row => row.columns.flatMap(column => column.blocks));
      assert.equal(numberBlocks.find(block => block.type === 'core/progress-bar').attributes.value, 67);
      assert.equal(numberBlocks.find(block => block.type === 'core/statistics').attributes.items[0].value, 125);
      await insertWidget('core/audio');
      const audioWidget = await openWidget('Audio Player');
      await audioWidget.getByLabel('Choose from Media').selectOption('?media=' + audioId);
      assert.equal(await audioWidget.getByLabel('Audio file path (starting with / or ./)').inputValue(), '?media=' + audioId);
      const presetInserter = await openPicker();
      await presetInserter.getByLabel('Block preset').selectOption(presetId);
      await presetInserter.getByRole('button', { name: 'Insert preset' }).click();
      await editorPage.waitForFunction(() => JSON.parse(document.querySelector('input[name=layout]').value).rows.some(row => row.columns.some(column => column.blocks.some(block => block.attributes?.text === 'Preset revised'))));
      const presetInserted = JSON.parse(await editorPage.locator('input[name=layout]').inputValue());
      const insertedHeading = presetInserted.rows.flatMap(row => row.columns.flatMap(column => column.blocks)).find(block => block.attributes?.text === 'Preset revised');
      assert.ok(insertedHeading && insertedHeading.id !== 'widget');
      await insertWidget('core/global-block');
      const globalWidget = await openWidget('Global Block');
      await globalWidget.getByLabel('Global block', { exact: true }).selectOption(globalId);
      assert.equal(await globalWidget.getByLabel('Global block', { exact: true }).locator('option:checked').textContent(), 'Shared heading');
      await insertWidget('core/file-download');
      const downloadWidget = await openWidget('File Download');
      await downloadWidget.getByLabel('Choose from Media').selectOption('?media=' + pdfId);
      assert.equal(await downloadWidget.getByLabel('File path (starting with / or ./)').inputValue(), '?media=' + pdfId);
      await insertWidget('core/video');
      const videoWidget = await openWidget('Video Player');
      await videoWidget.getByLabel('Video file path (starting with / or ./)').fill('/films/tour.mp4');
      await videoWidget.getByLabel('Choose from Media').last().selectOption('?media=' + mediaId);
      assert.equal(await videoWidget.getByLabel('Poster image', { exact: true }).inputValue(), '?media=' + mediaId);
      const alternateSources = videoWidget.getByRole('group', { name: 'Additional video sources' });
      await alternateSources.getByRole('button', { name: 'Add item', exact: true }).click();
      await alternateSources.getByLabel('Video file path', { exact: true }).fill('/films/tour.webm');
      await videoWidget.getByRole('group', { name: 'Additional video sources' }).getByLabel('Video format').selectOption('video/webm');
      const captionTracks = videoWidget.getByRole('group', { name: 'Additional caption tracks' });
      await captionTracks.getByRole('button', { name: 'Add item', exact: true }).click();
      await videoWidget.getByRole('group', { name: 'Additional caption tracks' }).getByLabel('WebVTT captions path', { exact: true }).fill('/films/spanish.vtt');
      await videoWidget.getByRole('group', { name: 'Additional caption tracks' }).locator('select').selectOption('es');
      await videoWidget.getByRole('group', { name: 'Additional caption tracks' }).getByLabel('Other language tag (optional)').fill('es-MX');
      await videoWidget.getByRole('group', { name: 'Additional caption tracks' }).getByLabel('Track label (optional)').fill('Español mexicano');
      await closeInspector();
      await editorPage.getByRole('button', { name: 'Page Settings', exact: true }).click();
      await editorPage.locator('input[name=title]').fill('Button group');
      await editorPage.locator('input[name=slug]').fill('button-group');
      await editorPage.getByRole('button', { name: 'Publish', exact: true }).click();
      const publishedWidgets = 'index.php?page=button-group';
      assert.match((await request(publishedWidgets)).body, /<progress value="67" max="100">67%/);
      assert.match((await request(publishedWidgets)).body, /<dt>Students<\/dt><dd>125<\/dd>/);
      const widgetsMarkup = (await request(publishedWidgets)).body;
      assert.match(widgetsMarkup, /widget-feature[\s\S]*?aria-hidden="true"[\s\S]*?<h3 class="widget-feature-heading"><a href="\/community" target="_blank" rel="noopener noreferrer">Community<\/a><\/h3>/);
      assert.match(widgetsMarkup, /widget-feature-icon-circle[\s\S]*?<svg[^>]*width="48"/);
      assert.match(widgetsMarkup, /widget-features-align-center widget-features-spacing-spacious/);
      assert.match(widgetsMarkup, /class="widget-image-link" href="\/community" aria-label="Community" target="_blank" rel="noopener noreferrer"/);
      assert.ok(widgetsMarkup.includes('poster="?media=' + mediaId + '"'));
      assert.ok(widgetsMarkup.includes('<source src="/films/tour.webm" type="video/webm">'));
      assert.ok(widgetsMarkup.includes('<track kind="captions" default src="/films/spanish.vtt" srclang="es-MX" label="Español mexicano">'));
      assert.match(widgetsMarkup, /href="\/start">Start here<\/a>/);
      assert.match(widgetsMarkup, /<h3 class="widget-price-heading">Library supporter<\/h3>/);
      assert.match(widgetsMarkup, /<p class="widget-price-badge">Popular choice<\/p>/);
      assert.match(widgetsMarkup, /href="\/support" target="_blank" rel="noopener noreferrer"/);
      assert.match(widgetsMarkup, /<li><div class="widget-icon[^"]*"><svg[^>]*aria-hidden="true"[\s\S]*?Books &amp; events<\/li>/);
      await editorPage.goto(new URL(publishedWidgets, base).href);
      const featureColumns = () => editorPage.locator('.widget-features').evaluate(node => getComputedStyle(node).gridTemplateColumns.split(' ').length);
      const priceColumns = () => editorPage.locator('.widget-price-table').evaluate(node => getComputedStyle(node).gridTemplateColumns.split(' ').length);
      assert.equal(await editorPage.locator('.widget-price-plan').evaluate(node => getComputedStyle(node).textAlign), 'center');
      assert.equal(await editorPage.locator('.widget-price-plan').evaluate(node => getComputedStyle(node).backgroundColor), 'rgb(231, 241, 233)');
      assert.equal(await editorPage.locator('.widget-price-table').evaluate(node => getComputedStyle(node).gap), '24px');
      assert.equal(await priceColumns(), 4);
      await editorPage.setViewportSize({ width: 700, height: 800 });
      assert.equal(await featureColumns(), 3);
      assert.equal(await priceColumns(), 3);
      await editorPage.setViewportSize({ width: 375, height: 800 });
      assert.equal(await featureColumns(), 2);
      assert.equal(await priceColumns(), 2);
      await editorPage.setViewportSize({ width: 1280, height: 2000 });
      const publicGallery = editorPage.locator('.widget-image-grid');
      await publicGallery.getByText('Gallery caption', { exact: true }).waitFor();
      assert.equal(await publicGallery.locator('figure img').first().getAttribute('alt'), 'Enlarged view');
      const imageLink = publicGallery.getByRole('link', { name: 'Visit archive' });
      assert.equal(await imageLink.getAttribute('href'), '/archive');
      assert.equal(await imageLink.getByRole('img', { name: 'Pixel' }).getAttribute('src'), '?media=' + mediaId);
      const enlarge = publicGallery.getByRole('link', { name: 'Enlarge: Enlarged view' });
      await enlarge.focus();
      await editorPage.keyboard.press('Enter');
      const dialog = editorPage.getByRole('dialog', { name: 'Full-size image' });
      await dialog.getByRole('img', { name: 'Enlarged view' }).waitFor();
      await editorPage.keyboard.press('Escape');
      await dialog.waitFor({ state: 'hidden' });
      assert.equal(await enlarge.evaluate(node => node === document.activeElement), true);
      const columnCount = () => publicGallery.evaluate(node => getComputedStyle(node).gridTemplateColumns.split(' ').length);
      assert.equal(await columnCount(), 3);
      await editorPage.setViewportSize({ width: 560, height: 800 });
      assert.equal(await columnCount(), 2);
      await editorPage.setViewportSize({ width: 375, height: 800 });
      assert.equal(await columnCount(), 1);
      await editorPage.goto(new URL(builtPage.location, base).href);
      await editorPage.locator('[data-autosave]').check();
      await addBuilderRow();
      await editorPage.getByText('Layout saved to draft', { exact: true }).waitFor();
      await editorPage.reload();
      assert.equal(await editorPage.locator('[data-rows] > fieldset').count(), 2);
      assert.equal(((await request('index.php?page=builder')).body.match(/class="layout-row layout-row-/g) || []).length, 1);
      await editorPage.locator('[data-autosave]').check();
      let releaseFirstSave;
      let firstSaveStarted;
      const firstSaveSeen = new Promise(resolve => { firstSaveStarted = resolve; });
      const releaseSave = new Promise(resolve => { releaseFirstSave = resolve; });
      const saveRequests = [];
      const holdSave = async route => {
        const posted = new URLSearchParams(route.request().postData() || '');
        if (route.request().method() !== 'POST' || posted.get('action') !== 'save-layout') return route.continue();
        saveRequests.push(posted);
        if (saveRequests.length === 1) {
          firstSaveStarted();
          await releaseSave;
        }
        await route.continue();
      };
      await editorPage.route('**/index.php?*', holdSave);
      await addBuilderRow();
      await firstSaveSeen;
      await addBuilderRow();
      releaseFirstSave();
      await editorPage.getByText('Layout saved to draft', { exact: true }).waitFor();
      await editorPage.unroute('**/index.php?*', holdSave);
      assert.equal(saveRequests.length, 2);
      assert.equal(Number(saveRequests[1].get('version')), Number(saveRequests[0].get('version')) + 1);
      assert.equal(JSON.parse(saveRequests[1].get('layout')).rows.length, 4);
      await editorPage.reload();
      assert.equal(await editorPage.locator('[data-rows] > fieldset').count(), 4);
      await editorPage.goto(new URL(admin, base).href);
      await editorPage.setViewportSize({ width: 1280, height: 2000 });
      const pagesMenu = editorPage.locator('#page-tree > details > summary');
      await pagesMenu.press('Enter');
      const orderAHandle = editorPage.locator('li[data-page-id="' + orderAId + '"] .page-drag-handle');
      const orderBHandle = editorPage.locator('li[data-page-id="' + orderBId + '"] .page-drag-handle');
      let draggedOrder = '';
      editorPage.on('request', request => {
        if (request.method() === 'POST' && new URL(request.url()).searchParams.get('route') === 'admin') {
          draggedOrder = new URLSearchParams(request.postData() || '').get('order') || '';
        }
      });
      await Promise.all([
        editorPage.waitForNavigation({ waitUntil: 'domcontentloaded' }),
        drag(orderAHandle, orderBHandle, true),
      ]);
      const draggedNavigation = await request();
      const submittedIds = JSON.parse(draggedOrder);
      assert.ok(submittedIds.indexOf(orderAId) < submittedIds.indexOf(orderBId), draggedOrder);
      assert.ok(draggedNavigation.body.indexOf('page=order-a') < draggedNavigation.body.indexOf('page=order-b'),
        draggedNavigation.body.match(/<nav[\s\S]*?<\/nav>/)?.[0] || draggedNavigation.body.slice(0, 1200));
      await pagesMenu.press('Enter');
      await editorPage.getByRole('button', { name: 'Page Settings', exact: true }).click();
      const titleField = editorPage.locator('input[name=title]');
      await titleField.fill('Unsaved page title');
      const moveButton = editorPage.locator('li[data-page-id="' + orderBId + '"] form[data-page-move] button').first();
      const warningPromise = editorPage.waitForEvent('dialog');
      const moveClick = moveButton.click().catch(error => error);
      const warning = await warningPromise;
      assert.match(warning.message(), /discards unsaved changes/);
      await warning.dismiss();
      const clickError = await moveClick;
      if (clickError) throw clickError;
      assert.equal(await titleField.inputValue(), 'Unsaved page title');
      const siblingIds = () => orderAHandle.locator('../..').locator(':scope > li').evaluateAll(items => items.map(item => item.dataset.pageId));
      const beforeDrag = await siblingIds();
      editorPage.once('dialog', dialog => dialog.dismiss());
      await drag(orderBHandle, orderAHandle, true);
      assert.deepEqual(await siblingIds(), beforeDrag);
      assert.equal(await titleField.inputValue(), 'Unsaved page title');
      const afterCancelledMove = await request();
      assert.ok(afterCancelledMove.body.indexOf('page=order-a') < afterCancelledMove.body.indexOf('page=order-b'));
    } finally {
      await browser.close();
    }
  }
  const autosaveVersion = (await request(builtPage.location)).body.match(/<form id="page-draft"[^>]*>[\s\S]*?name="version" value="(\d+)">/)?.[1];
  const autoLayout = JSON.parse(builtForm.layout);
  autoLayout.rows[0].columns[1].blocks[0].attributes.text = 'Autosaved layout text';
  const autoForm = { action: 'save-layout', version: autosaveVersion, layout: JSON.stringify(autoLayout) };
  const autosaveResult = await request(builtPage.location, autoForm);
  assert.equal(autosaveResult.status, 200);
  assert.equal(JSON.parse(autosaveResult.body).version, Number(autosaveVersion) + 1);
  assert.match((await request(builtPreview)).body, /Autosaved layout text/);
  assert.doesNotMatch((await request('index.php?search=Autosaved%20layout%20text')).body, /page=builder/);
  assert.doesNotMatch((await request('index.php?page=builder')).body, /Autosaved layout text/);
  assert.equal((await request(builtPage.location, autoForm)).status, 422);
  const mediaVersion = markup => markup.match(new RegExp('name="id" value="' + mediaId
    + '">\\s*<input type="hidden" name="version" value="([a-f0-9]{64})"'))?.[1];
  const initialVersion = mediaVersion((await request(mediaRoute)).body);
  assert.ok(initialVersion);
  const details = { action: 'update-details', id: mediaId, version: initialVersion,
    title: 'Studio image', alt: 'Image pixel', caption: 'A <sample>', description: 'Reference photography' };
  assert.equal((await request(mediaRoute, details)).status, 303);
  assert.equal((await request(mediaRoute, details)).status, 422);
  assert.match((await request(mediaRoute + '&q=photography')).body, /Studio image/);
  assert.match((await request(mediaRoute + '&q=photography')).body, /A &lt;sample&gt;/);
  assert.match((await request(mediaRoute + '&q=nosuchimage')).body, /No matching media/);
  const version = mediaVersion((await request(mediaRoute)).body);
  assert.ok(version);
  const replacement = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');
  const replace = { action: 'replace', id: mediaId, version, title: 'Replacement', alt: 'Pixel' };
  assert.equal((await upload(Buffer.from('invalid bytes'), csrf, replace)).status, 422);
  assert.equal((await upload(replacement, csrf, replace)).status, 303);
  assert.equal((await upload(png, csrf, replace)).status, 422);
  const replaced = await fetch(new URL('index.php?media=' + mediaId, base));
  assert.equal(replaced.headers.get('content-type'), 'image/gif');
  assert.equal(replaced.headers.get('cache-control'), 'public, no-cache');
  assert.deepEqual(Buffer.from(await replaced.arrayBuffer()), replacement);
  assert.match((await request(mediaRoute + '&q=photography')).body, /Replacement/);
  assert.equal((await request(variantUrl)).status, 404);
  assert.match((await request('index.php?page=builder')).body, new RegExp('src="\\?media=' + mediaId + '"'));
  assert.equal((await upload(png, csrf, { title: 'Backup responsive image', alt: 'Backup test' })).status, 303);
  const responsiveMarkup = (await request(mediaRoute + '&q=Backup%20responsive')).body;
  const responsiveMediaId = responsiveMarkup.match(/name="id" value="([a-f0-9]{32})">\s*<input type="hidden" name="version"/)?.[1];
  assert.ok(responsiveMediaId);
  const backupVariantUrl = 'index.php?media=' + responsiveMediaId + '&width=320';
  const backupVariant = await fetch(new URL(backupVariantUrl, base));
  assert.equal(backupVariant.status, hasGd ? 200 : 404);
  const backupVariantBytes = Buffer.from(await backupVariant.arrayBuffer());
  const revisedPdf = Buffer.from(pdfText.replace('/MediaBox [0 0 100 100]', '/MediaBox [0 0 200 100]'));
  const revisedWav = Buffer.from(managedWav);
  revisedWav.writeInt16LE(500, 44);
  // Generated from a blue color source and encoded with libvpx.
  const revisedWebm = await readFile(new URL('./fixtures/replacement.webm', import.meta.url));
  assert.equal((await viewerClient(mediaRoute, { action: 'replace-file', id: videoId })).status, 403);
  for (const [id, title, mime, original, revision] of [
    [pdfId, 'Meeting handout', 'application/pdf', pdf, revisedPdf],
    [audioId, 'Recorded address', 'audio/wav', managedWav, revisedWav],
    [videoId, 'Campus recording', 'video/webm', managedWebm, revisedWebm],
  ]) {
    assert.notDeepEqual(original, revision);
    const mediaUrl = new URL('index.php?media=' + id, base);
    const card = await request(mediaRoute + '&q=' + encodeURIComponent(title));
    const version = card.body.match(/name="version" value="([a-f0-9]{64})"/)?.[1];
    assert.ok(version);
    const submit = (bytes, token = csrf) => {
      const form = new FormData();
      for (const [name, value] of Object.entries({ action: 'replace-file', csrf: token, id, version })) form.set(name, value);
      form.set('replacement', new Blob([bytes], { type: mime }), 'replacement');
      return fetch(new URL(mediaRoute, base), { method: 'POST', body: form, headers: { cookie }, redirect: 'manual' });
    };
    assert.equal((await submit(revision, 'bad')).status, 403);
    assert.equal((await submit(Buffer.from('invalid file'))).status, 422);
    if (mime === 'video/webm' && hasFileinfo) {
      const wrongFormat = await submit(managedMp4);
      assert.equal(wrongFormat.status, 422);
      assert.match(await wrongFormat.text(), /Choose a replacement in the original file format/);
    }
    assert.deepEqual(Buffer.from(await (await fetch(mediaUrl)).arrayBuffer()), original);
    assert.equal((await submit(revision)).status, 303);
    assert.equal((await submit(original)).status, 422);
    const updated = await fetch(mediaUrl);
    assert.equal(updated.headers.get('content-type'), mime);
    assert.deepEqual(Buffer.from(await updated.arrayBuffer()), revision);
    const updatedCard = await request(mediaRoute + '&q=' + encodeURIComponent(title));
    assert.ok(updatedCard.body.includes('<h3>' + title + '</h3>'));
    assert.ok(updatedCard.body.includes('value="?media=' + id + '"'));
    assert.ok(!updatedCard.body.includes(version));
  }
  assert.ok((await request('index.php?page=managed-audio')).body.includes('src="?media=' + audioId + '"'));
  assert.ok((await request('index.php?page=managed-video')).body.includes('src="?media=' + videoId + '"'));
  const backupsRoute = 'index.php?route=backups';
  const downloadRoute = 'index.php?route=backup-download';
  assert.doesNotMatch((await request(backupsRoute, undefined, true)).body, /Back up and restore/);
  assert.doesNotMatch((await request(downloadRoute, undefined, true)).body, /application\/gzip/);
  assert.match((await request(backupsRoute)).body, /Back up and restore/);
  assert.equal((await request(backupsRoute, { action: 'restore', confirm: 'yes' }, true)).status, 403);
  assert.equal((await request(backupsRoute, { action: 'restore' })).status, 422);
  assert.equal((await request(widgets, { action: 'favorite', widget: 'core/heading' })).status, 303);
  assert.equal((await request(themesRoute, { action: 'activate', current: 'default', theme: 'paper' })).status, 303);
  assert.equal((await request(designRoute, { action: 'save', version: await designVersion(), ...designValues })).status, 303);
  const download = await fetch(new URL(downloadRoute, base), { headers: { cookie }, redirect: 'manual' });
  assert.equal(download.status, 200);
  assert.match(download.headers.get('content-type'), /application\/gzip/);
  assert.match(download.headers.get('content-disposition'), /structura-backup-\d{8}-\d{6}\.tar\.gz/);
  const backupBytes = Buffer.from(await download.arrayBuffer());
  assert.equal((await request(layoutsRoute, { action: 'delete', id: libraryId, libraryVersion: await libraryVersion(), confirm: 'yes' })).status, 303);
  assert.doesNotMatch((await request(layoutsRoute)).body, /Library layout/);
  assert.equal((await request(pluginsRoute, { action: 'deactivate', version: await pluginVersion(), plugin: 'notice' })).status, 303);
  assert.doesNotMatch((await request('index.php?page=plugin-page')).body, /Open today/);
  assert.equal((await request(designRoute, { action: 'reset', version: await designVersion() })).status, 303);
  assert.equal((await request(themesRoute, { action: 'activate', current: 'paper', theme: 'default' })).status, 303);
  assert.equal((await request('index.php?route=submissions', { action: 'delete', id: submissionId, confirm: 'yes' })).status, 303);
  assert.doesNotMatch((await request('index.php?route=submissions')).body, /reader@example\.test/);
  assert.equal((await request(widgets, { action: 'unfavorite', widget: 'core/heading' })).status, 303);
  assert.equal((await request(newsAdmin, { action: 'publish-entry', id: newsEntryId, version: '5', title: 'Changed after backup', body: 'Later content' })).status, 303);
  assert.ok(backupBytes.length > 100);
  const changedTar = gunzipSync(backupBytes);
  const siteTitle = changedTar.indexOf(Buffer.from('Test Site'));
  assert.notEqual(siteTitle, -1);
  changedTar[siteTitle] ^= 1;
  const checksumFailure = gzipSync(changedTar);
  const changedInboxTar = gunzipSync(backupBytes);
  const inboxText = changedInboxTar.indexOf(Buffer.from('Preserved legacy message'));
  assert.notEqual(inboxText, -1);
  changedInboxTar[inboxText] ^= 1;
  const inboxChecksumFailure = gzipSync(changedInboxTar);
  const changedCollectionTar = gunzipSync(backupBytes);
  const collectionText = changedCollectionTar.indexOf(Buffer.from('Preserved public text'));
  assert.notEqual(collectionText, -1);
  changedCollectionTar[collectionText] ^= 1;
  const collectionChecksumFailure = gzipSync(changedCollectionTar);
  const sentinel = await request(admin, { version: '0', title: 'After backup', slug: 'after-backup', body: 'Remove me on restore',
    parent: '', position: '0', navigationVisible: 'yes', seoTitle: '', seoDescription: '', action: 'publish' });
  assert.equal(sentinel.status, 303);
  assert.equal((await restoreUpload(backupsRoute, Buffer.from('not a tar archive'), { action: 'restore', confirm: 'yes' })).status, 422);
  assert.equal((await restoreUpload(backupsRoute, checksumFailure, { action: 'restore', confirm: 'yes' })).status, 422);
  assert.equal((await restoreUpload(backupsRoute, collectionChecksumFailure, { action: 'restore', confirm: 'yes' })).status, 422);
  assert.equal((await restoreUpload(backupsRoute, inboxChecksumFailure, { action: 'restore', confirm: 'yes' })).status, 422);
  assert.match((await request('index.php?page=after-backup')).body, /Remove me on restore/);
  const restored = await restoreUpload(backupsRoute, backupBytes, { action: 'restore', confirm: 'yes' });
  assert.equal(restored.status, 303);
  assert.match((await request(restored.location)).body, /Backup restored/);
  assert.match((await viewerClient(admin)).body, /Sign in/);
  assert.match((await authorClient(admin)).body, /Sign in/);
  assert.equal((await authorClient(admin, { action: 'login', username: 'author1', password: authorPassword })).status, 303);
  assert.match((await authorClient(authorPage.location)).body, /Edited privately/);
  const accountRoute = 'index.php?route=account';
  const secondAuthorSession = separateClient();
  await secondAuthorSession(admin);
  assert.equal((await secondAuthorSession(admin, { action: 'login', username: 'author1', password: authorPassword })).status, 303);
  assert.match((await authorClient(accountRoute)).body, /Current password/);
  const changedPassword = 'author-replacement-password';
  assert.equal((await authorClient(accountRoute, { action: 'change-password', currentPassword: authorPassword, newPassword: changedPassword, confirmPassword: changedPassword, csrf: 'bad' })).status, 403);
  assert.equal((await authorClient(accountRoute, { action: 'change-password', currentPassword: 'wrong-password', newPassword: changedPassword, confirmPassword: changedPassword })).status, 422);
  assert.equal((await authorClient(accountRoute, { action: 'change-password', currentPassword: authorPassword, newPassword: 'short', confirmPassword: 'short' })).status, 422);
  assert.equal((await authorClient(accountRoute, { action: 'change-password', currentPassword: authorPassword, newPassword: changedPassword, confirmPassword: 'mismatch-password' })).status, 422);
  assert.equal((await authorClient(accountRoute, { action: 'change-password', currentPassword: authorPassword, newPassword: changedPassword, confirmPassword: changedPassword })).status, 303);
  assert.match((await secondAuthorSession(admin)).body, /Sign in/);
  assert.match((await authorClient(admin)).body, /Sign in/);
  assert.equal((await authorClient(admin, { action: 'login', username: 'author1', password: authorPassword })).status, 200);
  assert.equal((await authorClient(admin, { action: 'login', username: 'author1', password: changedPassword })).status, 303);
  assert.match((await authorClient(authorPage.location)).body, /Edited privately/);
  assert.match((await request(layoutsRoute)).body, /Library layout/);
  assert.match((await request('index.php?page=plugin-page')).body, /&lt;Open today&gt;/);
  assert.match((await request(pluginsRoute)).body, /Deactivate Notice/);
  const unavailablePluginSite = JSON.parse(await readFile(siteFile, 'utf8'));
  unavailablePluginSite.activePlugins.push('missing-plugin');
  await writeFile(siteFile, JSON.stringify(unavailablePluginSite));
  assert.match((await request(pluginsRoute)).body, /missing-plugin[\s\S]*Unavailable/);
  assert.match((await request('index.php?page=plugin-page')).body, /&lt;Open today&gt;/);
  assert.equal((await request(pluginsRoute, { action: 'deactivate', version: await pluginVersion(), plugin: 'missing-plugin' })).status, 303);

  assert.match((await request(designCss)).body, /--site-background:#f1f2f3/);
  assert.match((await request('index.php?page=rich-page')).body, /theme-paper\.css/);
  assert.match((await request('index.php?collection=articles')).body, /theme-paper\.css/);
  assert.match((await request('index.php?route=submissions')).body, /reader@example\.test/);
  assert.match((await request('index.php?route=submissions')).body, /Preserved legacy message/);
  assert.match((await request('index.php?route=submissions')).body, /Example &lt;School&gt;/);
  assert.equal(JSON.parse(await readFile(siteFile, 'utf8')).submissionStorage, 1);
  assert.match((await request(widgets + '&q=heading')).body, /Remove favorite Heading/);
  assert.equal((await request('index.php?page=after-backup')).status, 404);
  assert.match((await request(entryUrl)).body, /Public content/);
  assert.match((await request(newsAdmin)).body, /Private update/);
  assert.match((await request('index.php?page=rich-page')).body, /our story/);
  assert.match((await request('index.php?page=nested-layouts')).body, /Embedded &lt;heading&gt;/);
  assert.match((await request('index.php?page=layout-slider-page')).body, /Second slide heading/);
  assert.match((await request('index.php?page=mixed-carousel')).body, /Plain carousel slide/);
  assert.match((await request('index.php?page=template-loop-page')).body, /Template picture/);
  assert.equal((await request(mediaRoute, { action: 'delete', id: loopTemplateMediaId, confirm: 'yes' })).status, 422);
  assert.equal((await request(mediaRoute, { action: 'delete', id: nestedMediaId, confirm: 'yes' })).status, 422);
  assert.match((await request('index.php?page=post-loop-page')).body, /<strong>Budget<\/strong>[\s\S]*Renovation/);
  assert.match((await request('index.php?page=community-carousel')).body, /First &lt;story&gt;[\s\S]*Second story/);
  assert.match((await request(eventUrl)).body, /&lt;Main Hall&gt;/);
  assert.match((await request(eventsAdmin)).body, /name="fields\[details\]"/);
  assert.match((await request('index.php?collection=articles&category=community')).body, /Community story/);
  assert.match((await request('index.php?page=blog-page')).body, /widget-recent-posts[\s\S]*A second story[\s\S]*Community story/);
  assert.doesNotMatch((await request('index.php?collection=articles&category=private')).body, /Community story/);
  assert.match((await request('index.php?page=inline-image-page')).body, new RegExp('src="\\?media=' + inlineImageId + '"'));
  assert.match((await request('index.php?page=table-editor-page')).body, /alt="Portrait"/);
  assert.equal((await request(mediaRoute, { action: 'delete', id: inlineImageId, confirm: 'yes' })).status, 422);
  const restoredVideo = await fetch(new URL('index.php?media=' + videoId, base));
  assert.equal(restoredVideo.headers.get('content-type'), 'video/webm');
  assert.deepEqual(Buffer.from(await restoredVideo.arrayBuffer()), revisedWebm);
  if (mp4Id) {
    const restoredMp4 = await fetch(new URL('index.php?media=' + mp4Id, base));
    assert.equal(restoredMp4.headers.get('content-type'), 'video/mp4');
    assert.deepEqual(Buffer.from(await restoredMp4.arrayBuffer()), managedMp4);
  }
  const restoredAudio = await fetch(new URL('index.php?media=' + audioId, base));
  assert.equal(restoredAudio.headers.get('content-type'), 'audio/wav');
  assert.deepEqual(Buffer.from(await restoredAudio.arrayBuffer()), revisedWav);
  if (mp3Url) {
    const restoredMp3 = await fetch(mp3Url);
    assert.equal(restoredMp3.headers.get('content-type'), 'audio/mpeg');
    assert.deepEqual(Buffer.from(await restoredMp3.arrayBuffer()), managedMp3);
  }
  assert.match((await request(projectUrl)).body, /<time datetime="2028-02-29">2028-02-29<\/time>/);
  assert.match((await request(projectPreview)).body, process.env.STRUCTURA_PLAYWRIGHT ? /1450\.75/ : /1250\.50/);
  assert.match((await request(bookingUrl)).body, /Public Person/);
  assert.match((await request(galleryEntryUrl)).body, new RegExp('\\?media=' + galleryImageId));
  assert.equal(((await request('index.php?page=gallery-widgets')).body.match(new RegExp('<img src="\\?media=' + galleryImageId + '" alt="Pixel" loading="lazy">', 'g')) || []).length, 3);
  assert.match((await request(projectUrl)).body, /<strong>Budget<\/strong> <span class="copy">1250\.50<\/span>/);
  assert.match((await request(archiveUrl + '&category=odd&p=2')).body, /Archive story 5/);
  assert.match((await request('index.php?page=shared-one')).body, /Shared updated/);
  assert.match((await request(sharedContactRoute)).body, /Shared contact/);
  assert.equal((await request(mediaRoute, { action: 'delete', id: globalImageId, confirm: 'yes' })).status, 422);
  assert.equal(JSON.parse((await request(presetsRoute + '&load=' + presetId)).body).block.attributes.text, 'Preset revised');
  assert.equal((await request(mediaRoute, { action: 'delete', id: presetImageId, confirm: 'yes' })).status, 422);
  assert.equal((await request(presetsRoute, { action: 'delete', id: presetId, version: await presetVersion(), confirm: 'yes' })).status, 303);
  assert.equal((await request(presetsRoute + '&load=' + presetId)).status, 404);
  assert.match((await request('index.php?page=independent-preset')).body, /Shared updated/);
  assert.match((await request('index.php?page=author-draft')).body, /Author &lt;A&gt;/);
  assert.equal((await request(mediaRoute, { action: 'delete', id: authorAvatarId, confirm: 'yes' })).status, 422);
  const restoredPdf = await fetch(new URL('index.php?media=' + pdfId, base));
  assert.match(restoredPdf.headers.get('content-disposition'), /^attachment/);
  assert.deepEqual(Buffer.from(await restoredPdf.arrayBuffer()), revisedPdf);
  const restoredImage = await fetch(new URL('index.php?media=' + mediaId, base));
  assert.equal(restoredImage.headers.get('content-type'), 'image/gif');
  assert.deepEqual(Buffer.from(await restoredImage.arrayBuffer()), replacement);
  assert.match((await request(categoryAdmin)).body, process.env.STRUCTURA_PLAYWRIGHT ? /Gamma revised/ : /Gamma/);
  assert.match((await request('index.php?page=google-map-page')).body, /data-google-map/);
  assert.match((await request(fieldOptionUrl)).body, process.env.STRUCTURA_PLAYWRIGHT ? /<dt>Available now<\/dt><dd class="copy">Yes<\/dd>/ : /<dt>Open<\/dt><dd class="copy">Yes<\/dd>/);
  assert.match((await request(templateEntryUrl)).body, process.env.STRUCTURA_PLAYWRIGHT ? /Browser updated template/ : /Updated template/);
  const restoredVariant = await fetch(new URL(backupVariantUrl, base));
  assert.equal(restoredVariant.status, hasGd ? 200 : 404);
  assert.deepEqual(Buffer.from(await restoredVariant.arrayBuffer()), backupVariantBytes);
  const inboxTransaction = randomUUID().replaceAll('-', '');
  const inboxRollback = join(storage, 'restore-old-' + inboxTransaction);
  const inboxStage = join(storage, 'restore-stage-' + inboxTransaction);
  await mkdir(inboxRollback);
  await mkdir(inboxStage);
  await writeFile(join(storage, '.restore-transaction.json'), JSON.stringify({ schemaVersion: 1, transaction: inboxTransaction, phase: 'prepared',
    entries: ['site.json', 'submissions'], had: { 'site.json': true, submissions: true } }));
  await rename(siteFile, join(inboxRollback, 'site.json'));
  await rename(join(storage, 'submissions'), join(inboxRollback, 'submissions'));
  assert.match((await request('index.php?route=submissions')).body, /Preserved legacy message/);
  assert.equal((await restoreUpload(backupsRoute, legacyInboxBackup, { action: 'restore', confirm: 'yes' })).status, 303);
  assert.match((await request('index.php?route=submissions')).body, /Preserved legacy message/);
  const retention = { action: 'save-retention', retentionVersion: '0', retentionDays: '30' };
  assert.equal((await request(submissionRoute, { ...retention, retentionDays: '3651' })).status, 422);
  assert.equal((await request(submissionRoute, { ...retention, csrf: 'bad' })).status, 403);
  assert.equal((await request(submissionRoute, retention)).status, 303);
  assert.equal((await request(submissionRoute, retention)).status, 422);
  assert.match((await request(submissionRoute)).body, /Preserved legacy message/);
  const spamLimit = { action: 'save-spam-limit', retentionVersion: '1', networkLimit: '1' };
  assert.equal((await request(submissionRoute, { ...spamLimit, networkLimit: '0' })).status, 422);
  assert.equal((await request(submissionRoute, spamLimit)).status, 303);
  const contactDelivery = { action: 'save-contact-delivery', retentionVersion: '2', recipient: 'inbox@example.test' };
  assert.equal((await request(submissionRoute, { ...contactDelivery, recipient: 'invalid' })).status, 422);
  assert.equal((await request(submissionRoute, { ...contactDelivery, csrf: 'bad' })).status, 403);
  assert.equal((await request(submissionRoute, contactDelivery)).status, 303);
  assert.match((await request(submissionRoute)).body, /value="inbox@example.test"/);
  const throttleFile = join(storage, 'contact-throttle.json');
  await rm(throttleFile, { force: true });
  const minuteOffset = Date.now() % 60000;
  if (minuteOffset > 55000) await delay(60000 - minuteOffset + 100);
  const retentionVisitor = separateClient();
  const newContactForm = await retentionVisitor(sharedContactRoute);
  const retentionNonce = newContactForm.body.match(/name="nonce" value="([^"]+)"/)[1];
  assert.equal((await retentionVisitor(sharedContactRoute, { nonce: retentionNonce, name: 'New visitor',
    email: 'new@example.test', message: 'Fresh retained submission' })).status, 200);
  assert.match((await request(submissionRoute)).body, /Fresh retained submission/);
  const separateVisitor = separateClient();
  const freshForm = await separateVisitor(sharedContactRoute);
  const freshNonce = freshForm.body.match(/name="nonce" value="([^"]+)"/)[1];
  const throttled = await separateVisitor(sharedContactRoute, { nonce: freshNonce, name: 'Another visitor',
    email: 'another@example.test', message: 'Second visitor window' });
  assert.equal(throttled.status, 422);
  assert.match(throttled.body, /Please wait before sending another message/);
  const throttle = JSON.parse(await readFile(throttleFile, 'utf8'));
  assert.equal(throttle.total, 1);
  assert.match(Object.keys(throttle.networks)[0], /^[a-f0-9]{64}$/);

  assert.doesNotMatch((await request(submissionRoute)).body, /Preserved legacy message/);
  const createsSchedule = { action: 'schedule', version: '2', publishAt: futurePublication };
  const scheduledPage = await request(admin, { action: 'publish', version: '0', title: 'Timed release',
    slug: 'before-timed-release', body: 'Previously published content' });
  assert.equal(scheduledPage.status, 303);
  const scheduleRoute = scheduledPage.location;
  const oldPageUrl = 'index.php?page=before-timed-release';
  const newPageUrl = 'index.php?page=timed-release';
  assert.equal((await request(scheduleRoute, { action: 'save', version: '1', title: 'Timed release',
    slug: 'timed-release', body: 'Approved timed content' })).status, 303);
  await editorClient(admin);
  assert.equal((await editorClient(admin, { action: 'login', username: 'editor1', password: 'replacement-password-long' })).status, 303);
  assert.match((await editorClient(scheduleRoute)).body, /Schedule saved draft/);
  const schedulingAuthor = separateClient();
  await schedulingAuthor(admin);
  assert.equal((await schedulingAuthor(admin, { action: 'login', username: 'author1', password: authorPassword })).status, 303);
  assert.match((await schedulingAuthor(admin)).body, /Sign out/);
  assert.equal((await schedulingAuthor(scheduleRoute, createsSchedule)).status, 403);
  assert.equal((await editorClient(scheduleRoute, { ...createsSchedule, csrf: 'bad' })).status, 403);
  assert.equal((await editorClient(scheduleRoute, { ...createsSchedule, publishAt: '2027-02-30T12:00' })).status, 422);
  assert.equal((await editorClient(scheduleRoute, { ...createsSchedule, publishAt: '2000-01-01T12:00' })).status, 422);
  assert.equal((await editorClient(scheduleRoute, createsSchedule)).status, 303);
  assert.equal((await editorClient(scheduleRoute, createsSchedule)).status, 422);
  assert.match((await request(scheduleRoute)).body, /Scheduled for[\s\S]*UTC/);
  assert.match(publishingJob(), /Published 0 page/);
  assert.match((await request(oldPageUrl, undefined, true)).body, /Previously published content/);
  assert.equal((await request(newPageUrl, undefined, true)).status, 404);
  assert.equal((await request(scheduleRoute, { action: 'cancel-schedule', version: '3' })).status, 303);
  assert.doesNotMatch((await request(scheduleRoute)).body, /Cancel publication schedule/);
  assert.equal((await request(scheduleRoute, { ...createsSchedule, version: '4' })).status, 303);
  assert.equal((await request(scheduleRoute, { action: 'save', version: '5', title: 'Timed release',
    slug: 'timed-release', body: 'Updated timed content' })).status, 303);
  assert.doesNotMatch((await request(scheduleRoute)).body, /Cancel publication schedule/);
  assert.equal((await request(scheduleRoute, { ...createsSchedule, version: '6' })).status, 303);
  const timedBackup = await fetch(new URL(downloadRoute, base), { headers: { cookie } });
  assert.equal(timedBackup.status, 200);
  const timedBackupBytes = Buffer.from(await timedBackup.arrayBuffer());
  assert.equal((await request(scheduleRoute, { action: 'cancel-schedule', version: '7' })).status, 303);
  assert.equal((await restoreUpload(backupsRoute, timedBackupBytes, { action: 'restore', confirm: 'yes' })).status, 303);
  assert.match((await request(scheduleRoute)).body, /Cancel publication schedule/);
  await makeScheduleDue(scheduleRoute);
  assert.match((await request(scheduleRoute)).body, /Awaiting scheduled publication/);
  assert.match(publishingJob(), /Published 1 page/);
  const scheduledRedirect = await request(oldPageUrl, undefined, true);
  assert.equal(scheduledRedirect.status, 301);
  assert.match(scheduledRedirect.location, /page=timed-release/);
  assert.match((await request(newPageUrl, undefined, true)).body, /Updated timed content/);
  assert.match(publishingJob(), /Published 0 page/);
  assert.doesNotMatch((await request(scheduleRoute)).body, /Cancel publication schedule/);

  const runMaintenance = () => execFileSync(php, [...phpArgs, 'core/maintenance.php'], {
    env: { ...process.env, STRUCTURA_STORAGE: storage },
    encoding: 'utf8',
  });
  assert.equal((await request('core/maintenance.php', undefined, true)).status, 404);
  assert.equal((await restoreUpload(backupsRoute, legacyInboxBackup, { action: 'restore', confirm: 'yes' })).status, 303);
  assert.match(runMaintenance(), /Contact retention is disabled/);
  assert.match((await request(submissionRoute)).body, /Preserved legacy message/);
  assert.equal((await request(submissionRoute, retention)).status, 303);
  assert.match(runMaintenance(), /Removed 1 expired submission/);
  const schedulerScreen = await request(submissionRoute);
  assert.match(schedulerScreen.body, /Last scheduled run.*UTC/);
  assert.match(schedulerScreen.body, /Removed 1 expired submissions/);
  assert.doesNotMatch(schedulerScreen.body, /Preserved legacy message/);
  assert.match(runMaintenance(), /Removed 0 expired submission/);
  const scheduledBackup = await fetch(new URL(downloadRoute, base), { headers: { cookie } });
  assert.equal(scheduledBackup.status, 200);
  assert.ok(!gunzipSync(Buffer.from(await scheduledBackup.arrayBuffer())).includes(Buffer.from('contact-maintenance')));
  assert.equal((await restoreUpload(backupsRoute, legacyInboxBackup, { action: 'restore', confirm: 'yes' })).status, 303);
  assert.equal((await request(submissionRoute, retention)).status, 303);
  const purge = { action: 'purge-expired', retentionVersion: '1', confirm: 'yes' };
  assert.equal((await request(submissionRoute, { ...purge, confirm: '' })).status, 422);
  assert.equal((await request(submissionRoute, purge)).status, 303);
  assert.equal(JSON.parse(await readFile(siteFile, 'utf8')).submissionStorage, 1);
  assert.match((await request('index.php?route=submissions')).body, /No submissions/);
  assert.equal((await restoreUpload(backupsRoute, legacyBackup, { action: 'restore', confirm: 'yes' })).status, 303);
  assert.match((await request('index.php?collection=legacy&entry=' + legacyId)).body, /Preserved public text/);
  const legacyAdmin = 'index.php?route=collections&collection=legacy';
  assert.equal((await request(legacyAdmin, { action: 'rename-collection', version: '1', title: 'Legacy restored' })).status, 303);
  assert.match((await request('index.php?route=collection-preview&collection=legacy&entry=' + legacyId)).body, /Unpublished changes/);
  assert.equal((await request(legacyAdmin, { action: 'restore-entry', id: legacyId, version: '2', revision: '1' })).status, 303);
  assert.match((await request('index.php?route=collection-preview&collection=legacy&entry=' + legacyId)).body, /Earlier text/);
  const transaction = randomUUID().replaceAll('-', '');
  const rollbackDir = join(storage, 'restore-old-' + transaction);
  const stageDir = join(storage, 'restore-stage-' + transaction);
  await mkdir(rollbackDir);
  await mkdir(stageDir);
  await writeFile(join(storage, '.restore-transaction.json'), JSON.stringify({ schemaVersion: 1, transaction, phase: 'prepared',
    entries: ['site.json', 'collections', 'collection-entries'], had: { 'site.json': true, collections: true, 'collection-entries': true } }));
  await rename(siteFile, join(rollbackDir, 'site.json'));
  await rename(join(storage, 'collections'), join(rollbackDir, 'collections'));
  assert.match((await request('index.php?collection=legacy&entry=' + legacyId)).body, /Preserved public text/);
  assert.match((await request('index.php?route=collection-preview&collection=legacy&entry=' + legacyId)).body, /Earlier text/);
  const namedAdmin = separateClient();
  const accountVersion = async () => (await request(usersRoute)).body.match(/name="version" value="(\d+)"/)[1];
  const namedAdminPassword = 'named-admin-initial-password';
  assert.equal((await request(usersRoute, { action: 'create', version: await accountVersion(),
    username: 'opsadmin', role: 'administrator', password: namedAdminPassword })).status, 303);
  await namedAdmin(admin);
  assert.equal((await namedAdmin(admin, { action: 'login', username: 'opsadmin', password: namedAdminPassword })).status, 303);
  const namedDashboard = await namedAdmin(admin);
  assert.match(namedDashboard.body, /route=design/);
  assert.doesNotMatch(namedDashboard.body, /route=users|route=backups/);
  assert.equal((await namedAdmin('index.php?route=design')).status, 200);
  assert.equal((await namedAdmin(usersRoute)).status, 403);
  assert.equal((await namedAdmin('index.php?route=backup-download')).status, 403);
  assert.equal((await namedAdmin(pluginsRoute, { action: 'install' })).status, 403);
  assert.equal((await namedAdmin(submissionRoute, contactDelivery)).status, 403);

  assert.equal((await namedAdmin(themesRoute, { action: 'remove', theme: 'paper' })).status, 403);
  const changedNamedAdminPassword = 'named-admin-replacement-password';
  const ownerBeforeNamedChange = JSON.parse(await readFile(siteFile, 'utf8')).passwordHash;
  await namedAdmin(accountRoute);
  assert.equal((await namedAdmin(accountRoute, { action: 'change-password', currentPassword: namedAdminPassword,
    newPassword: changedNamedAdminPassword, confirmPassword: changedNamedAdminPassword })).status, 303);
  assert.equal(JSON.parse(await readFile(siteFile, 'utf8')).passwordHash, ownerBeforeNamedChange);
  await namedAdmin(admin);
  assert.equal((await namedAdmin(admin, { action: 'login', username: 'opsadmin', password: changedNamedAdminPassword })).status, 303);
  assert.equal((await request(usersRoute, { action: 'delete', version: await accountVersion(), username: 'opsadmin', confirm: 'yes' })).status, 303);
  assert.match((await namedAdmin(admin)).body, /Sign in/);
  assert.match((await request(accountRoute)).body, /Current password/);
  const ownerReplacement = 'owner-replacement-password';
  assert.equal((await request(accountRoute, { action: 'change-password', currentPassword: password, newPassword: ownerReplacement, confirmPassword: ownerReplacement })).status, 303);
  assert.match((await request(admin)).body, /Sign in/);
  assert.equal((await request(admin, { action: 'login', password })).status, 200);
  assert.equal((await request(admin, { action: 'login', password: ownerReplacement })).status, 303);
  assert.match((await request(admin)).body, /Pages/);
  const issueCode = { action: 'create-recovery-code', currentPassword: ownerReplacement };
  assert.equal((await request(accountRoute, { ...issueCode, currentPassword: 'wrong' })).status, 422);
  const firstCode = (await request(accountRoute, issueCode)).body.match(/Recovery code <code>([a-f0-9]{48})/)[1];
  assert.doesNotMatch((await request(accountRoute)).body, /Recovery code <code>/);
  const secondCode = (await request(accountRoute, issueCode)).body.match(/Recovery code <code>([a-f0-9]{48})/)[1];
  assert.notEqual(firstCode, secondCode);
  assert.ok(!(await readFile(siteFile, 'utf8')).includes(secondCode));
  const recoveryClient = separateClient();
  await recoveryClient(admin);
  const replacementAfterRecovery = 'owner-recovered-password';
  const recover = { action: 'recover-owner', recoveryCode: secondCode, newPassword: replacementAfterRecovery,
    confirmPassword: replacementAfterRecovery };
  assert.equal((await recoveryClient(admin, { ...recover, csrf: 'bad' })).status, 403);
  assert.equal((await recoveryClient(admin, { ...recover, recoveryCode: firstCode })).status, 422);
  assert.equal((await recoveryClient(admin, recover)).status, 303);
  assert.match((await request(admin)).body, /Sign in/);
  assert.match((await recoveryClient(admin + '&recovered=yes')).body, /Owner password reset/);
  assert.equal((await recoveryClient(admin, recover)).status, 422);
  assert.equal((await recoveryClient(admin, { action: 'login', password: replacementAfterRecovery })).status, 303);
  await recoveryClient(admin);
  assert.equal((await recoveryClient(admin, { action: 'logout' })).status, 303);
  assert.equal((await request(preview)).status, 403);
  console.log('Publishing integration checks passed.');
} catch (error) {
  console.error(log);
  throw error;
} finally {
  server.kill();
  await closed;
  await rm(storage, { recursive: true, force: true });
}
