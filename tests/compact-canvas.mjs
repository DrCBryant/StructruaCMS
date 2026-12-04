import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdir, mkdtemp, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { setTimeout as pause } from 'node:timers/promises';

const { chromium } = await import(process.env.STRUCTURA_PLAYWRIGHT);
const reservation = createServer();
await new Promise(resolve => reservation.listen(0, '127.0.0.1', resolve));
const port = reservation.address().port;
await new Promise(resolve => reservation.close(resolve));
const base = 'http://127.0.0.1:' + port;
const storage = await mkdtemp(join(tmpdir(), 'structura-canvas-'));
const server = spawn(process.env.PHP_EXECUTABLE, ['-S', '127.0.0.1:' + port, '-t', 'public'], {
  env: { ...process.env, STRUCTURA_STORAGE: storage }, stdio: 'ignore',
});
let browser;
try {
  for (let attempt = 0; attempt < 50; attempt++) {
    try { await fetch(base); break; } catch { await pause(100); }
  }
  browser = await chromium.launch({ executablePath: process.env.STRUCTURA_CHROMIUM });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1080 } });
  const password = randomUUID();
  await page.goto(base);
  await page.getByLabel('Site name').fill('Structura CMS');
  await page.getByLabel('Administrator password').fill(password);
  await page.getByRole('button', { name: 'Install Structura CMS' }).click();
  await page.goto(base + '/index.php?route=admin');
  await page.locator('[name=username]').fill('admin');
  await page.locator('[name=password]').fill(password);
  await page.locator('button[value=login]').click();
  const layout = { rows: [['Welcome to our website'], ['About our organization', 'Featured photograph'], ['Our services', 'Learn more', 'Contact us']].map((titles, row) => ({
    id: 'row-' + row, columns: titles.map((text, index) => ({
      id: 'column-' + row + index, width: Math.floor(100 / titles.length) + Number(index < 100 % titles.length),
      blocks: [{ id: 'block-' + row + index, type: row ? 'core/text' : 'core/heading', version: 1, attributes: { text } }],
    })),
  })) };
  const csrf = await page.locator('input[name=csrf]').first().inputValue();
  const response = await page.request.post(base + '/index.php?route=admin', { maxRedirects: 0,
    form: { csrf, action: 'save', version: '0', title: 'Community', slug: 'community', body: '', layout: JSON.stringify(layout) } });
  assert.equal(response.status(), 303);
  await page.goto(new URL(response.headers().location, base).href);
  await page.locator('.canvas-columns').first().waitFor();
  assert.equal(await page.locator('.canvas-columns').count(), 3);
  const columns = page.locator('.canvas-columns').nth(1).locator(':scope > fieldset');
  const left = await columns.first().boundingBox(), right = await columns.last().boundingBox();
  assert.equal(left.y, right.y);
  assert.ok(right.x > left.x && Math.abs(left.width - right.width) < 2);
  await page.locator('[data-inspect="block-00"]').click();
  const dialog = page.getByRole('dialog');
  const text = dialog.locator('input[value="Welcome to our website"],textarea').first();
  await text.fill('Welcome to our community');
  await dialog.getByRole('button', {name:'Done'}).click();
  await page.getByText('Welcome to our community', {exact:true}).waitFor();
  assert.equal(await page.locator('dialog[open]').count(), 0);
  await page.getByRole('button', {name:'Page Settings',exact:true}).click();
  await page.getByLabel('URL slug').waitFor();
  await page.getByRole('button', {name:'Page Builder',exact:true}).click();
  await page.getByRole('button', {name:'Save draft',exact:true}).click();
  await page.getByText('Welcome to our community', {exact:true}).waitFor();
  if (process.env.STRUCTURA_SCREENSHOTS) {
    await mkdir(process.env.STRUCTURA_SCREENSHOTS, {recursive:true});
    for (const [name,width,height] of [['desktop',1440,1080],['mobile',390,844]]) {
      await page.setViewportSize({width,height});
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await page.screenshot({path:join(process.env.STRUCTURA_SCREENSHOTS,name+'.png'),fullPage:true});
    }
  }
  await page.setViewportSize({ width: 1280, height: 900 });
  const range = page.locator('input[type=range]').first();
  await range.focus();
  await range.press('ArrowRight');
  assert.equal(JSON.parse(await page.locator('[name=layout]').inputValue()).rows[1].columns[0].width, 51);
  await page.getByText('History', { exact:true }).click();
  await page.locator('[data-undo]').click();
  assert.equal(JSON.parse(await page.locator('[name=layout]').inputValue()).rows[1].columns[0].width, 50);
  await page.locator('[data-inspect="insert-column-00"]').click();
  await dialog.locator('select:has(option[value="core/layout-builder"])').selectOption('core/layout-builder');
  await dialog.getByRole('button', {name:'Add widget',exact:true}).click();
  const nested = page.locator('[data-column-id="column-00"] [aria-label="Edit widget"]').last();
  await nested.click();
  await dialog.getByRole('button', {name:'Edit embedded layout'}).click();
  await page.getByRole('button', {name:'Back to page layout'}).waitFor();
  await page.getByRole('button', {name:'Back to page layout'}).click();
  await nested.click();
  await dialog.getByRole('button', {name:'Remove widget'}).click();
  assert.equal(await page.locator('[data-column-id="column-00"] fieldset').count(), 1);
  await page.setViewportSize({ width: 1440, height: 1800 });
  async function drag(handle, target) {
    await handle.scrollIntoViewIfNeeded();
    const source = await handle.boundingBox();
    const destination = await target.boundingBox();
    assert.ok(source && destination);
    await page.mouse.move(source.x + source.width / 2, source.y + source.height / 2);
    await page.mouse.down();
    await page.mouse.move(destination.x + destination.width / 2, destination.y + 6, { steps: 20 });
    await pause(200);
    await page.mouse.up();
  }
  await drag(page.locator('#layout-block-11 .widget-grip'), page.locator('#layout-block-10'));
  await page.locator('[data-column-id="column-10"] #layout-block-11').waitFor();
  assert.equal(await page.locator('[data-column-id="column-11"] > fieldset').count(), 0);
  await drag(page.locator('#layout-block-10 .widget-grip'), page.locator('[data-column-id="column-11"]'));
  await page.locator('[data-column-id="column-11"] #layout-block-10').waitFor();
  await drag(page.locator('#layout-row-2 .row-grip'), page.locator('#layout-row-1'));
  await page.waitForFunction(() => document.querySelector('[data-rows]').children[1].id === 'layout-row-2');
  await page.getByRole('button', { name: 'Save draft', exact: true }).click();
  await page.locator('[data-column-id="column-11"] #layout-block-10').waitFor();
  const persisted = JSON.parse(await page.locator('[name=layout]').inputValue());
  assert.deepEqual(persisted.rows.map(row => row.id), ['row-0', 'row-2', 'row-1']);
  assert.deepEqual(persisted.rows[2].columns.map(column => column.blocks.map(block => block.id)), [['block-11'], ['block-10']]);
  await page.getByRole('button', { name: 'Publish', exact: true }).click();
  const publicUrl = base + '/index.php?page=community';
  const publicPage = await browser.newPage();
  await publicPage.goto(publicUrl);
  const publishedHeading = publicPage.getByRole('heading', { name: 'Welcome to our community', exact: true });
  await publishedHeading.waitFor();
  await page.getByRole('button', { name: 'Live Editor', exact: true }).click();
  const preview = page.frameLocator('iframe[title="Live layout preview"]');
  await preview.locator('button[data-preview-edit="block-00"]').click();
  const inspector = page.getByRole('dialog', { name: 'Heading', exact: true });
  await inspector.getByLabel('Heading text').fill('Community events this week');
  await inspector.getByRole('button', { name: 'Done' }).click();
  await preview.getByRole('heading', { name: 'Community events this week', exact: true }).waitFor();
  await page.getByRole('button', { name: 'Responsive Preview' }).click();
  await page.locator('[data-preview-width]').selectOption('mobile');
  assert.equal(Math.round((await page.locator('.preview-frame').boundingBox()).width), 375);
  await publicPage.reload();
  await publishedHeading.waitFor();
  await page.getByRole('button', { name: 'Save draft', exact: true }).click();
  await page.getByText('Community events this week', { exact: true }).waitFor();
  await publicPage.reload();
  await publishedHeading.waitFor();
  await publicPage.close();
  const editorUrl = page.url();
  await page.getByRole('button', { name: 'Publishing and Revisions' }).click();
  await page.getByLabel('Reusable layout name').fill('Community announcement');
  await page.getByLabel('Saved draft rows').selectOption('row-0');
  await page.getByRole('button', { name: 'Save draft layout to library' }).click();
  await page.waitForURL(/route=layouts/);
  const downloadedLayout = page.waitForEvent('download');
  await page.locator('section').filter({ has: page.getByRole('heading', { name: 'Community announcement', exact: true }) })
    .getByRole('link', { name: 'Download layout JSON' }).click();
  const layoutFile = await downloadedLayout;
  assert.equal(layoutFile.suggestedFilename(), 'structura-layout.json');
  const importLayout = page.locator('details').filter({ has: page.getByRole('button', {
    name: 'Import layout', exact: true, includeHidden: true,
  }) });
  await importLayout.locator('summary').press('Enter');
  await importLayout.getByLabel('JSON file').setInputFiles(await layoutFile.path());
  await importLayout.getByRole('button', { name: 'Import layout', exact: true }).click();
  const libraryCopies = page.getByRole('heading', { name: 'Community announcement', exact: true });
  await libraryCopies.nth(1).waitFor();
  assert.equal(await libraryCopies.count(), 2);
  await page.goto(editorUrl);
  await page.getByText('Prebuilt Layouts', { exact: true }).click();
  await page.locator('[data-reusable-layout]').selectOption({ label: 'Community announcement' });
  await page.getByRole('button', { name: 'Insert saved row' }).click();
  const fourthRow = page.locator('[data-rows] > fieldset').nth(3);
  await fourthRow.getByText('Community events this week', { exact: true }).waitFor();
  const copiedRows = JSON.parse(await page.locator('[name=layout]').inputValue()).rows;
  assert.notEqual(copiedRows[3].id, copiedRows[0].id);
  assert.notEqual(copiedRows[3].columns[0].id, copiedRows[0].columns[0].id);
  assert.notEqual(copiedRows[3].columns[0].blocks[0].id, copiedRows[0].columns[0].blocks[0].id);
  await fourthRow.getByRole('button', { name: 'Edit widget' }).click();
  await inspector.getByLabel('Heading text').fill('Volunteer orientation');
  await inspector.getByRole('button', { name: 'Done' }).click();
  await page.getByRole('button', { name: 'Save draft', exact: true }).click();
  await fourthRow.getByText('Volunteer orientation', { exact: true }).waitFor();
  await page.locator('#layout-row-0').getByText('Community events this week', { exact: true }).waitFor();
  await page.getByText('Prebuilt Layouts', { exact: true }).click();
  await page.getByRole('button', { name: 'Replace with reusable layout' }).click();
  await page.waitForFunction(() => document.querySelector('[data-rows]').children.length === 1);
  await page.locator('[data-rows]').getByText('Community events this week', { exact: true }).waitFor();
  await page.getByText('History', { exact: true }).click();
  await page.locator('[data-undo]').click();
  await fourthRow.getByText('Volunteer orientation', { exact: true }).waitFor();
  await page.locator('[data-inspect="insert-column-00"]').click();
  await dialog.locator('select:has(option[value="core/editor"])').selectOption('core/editor');
  await dialog.getByRole('button', { name: 'Add widget', exact: true }).click();
  const editorCard = page.locator('[data-column-id="column-00"] > fieldset').last();
  await editorCard.getByRole('button', { name: 'Edit widget' }).click();
  await dialog.getByRole('button', { name: 'Edit visually' }).click();
  const visualText = dialog.getByRole('textbox', { name: 'Visual text editor' });
  await visualText.click();
  await page.keyboard.type('Meet the volunteers');
  await page.keyboard.press('Control+a');
  await dialog.getByRole('button', { name: 'Bold', exact: true }).click();
  assert.equal(await visualText.locator('strong').textContent(), 'Meet the volunteers');
  await dialog.getByRole('button', { name: 'Done' }).click();
  await editorCard.locator('small').filter({ hasText: 'Meet the volunteers' }).waitFor();
  await page.getByRole('button', { name: 'Save draft', exact: true }).click();
  await editorCard.getByRole('button', { name: 'Edit widget' }).click();
  await dialog.getByRole('button', { name: 'Edit visually' }).click();
  assert.equal(await visualText.locator('strong').textContent(), 'Meet the volunteers');
  await dialog.getByRole('button', { name: 'Done' }).click();
  await page.getByRole('button', { name: 'Publish', exact: true }).click();
  const visitor = await browser.newPage();
  await visitor.goto(publicUrl);
  await visitor.locator('strong').filter({ hasText: 'Meet the volunteers' }).waitFor();
  await editorCard.getByRole('button', { name: 'Edit widget' }).click();
  await dialog.getByRole('button', { name: 'Edit visually' }).click();
  await visualText.click();
  await page.keyboard.press('Control+End');
  await dialog.getByRole('button', { name: 'Insert table', exact: true }).click();
  const cells = visualText.locator('tr').last().locator('td');
  await cells.first().click();
  await page.keyboard.type('Orientation');
  await cells.nth(1).click();
  await page.keyboard.type('Saturday');
  await cells.first().click();
  await cells.nth(1).click({ modifiers: ['Shift'] });
  await dialog.getByRole('button', { name: 'Merge cells', exact: true }).click();
  const merged = visualText.locator('td[colspan="2"]');
  assert.deepEqual(await merged.locator('p').allTextContents(), ['Orientation', 'Saturday']);
  await dialog.getByRole('button', { name: 'Done' }).click();
  await page.getByRole('button', { name: 'Save draft', exact: true }).click();
  await editorCard.getByRole('button', { name: 'Edit widget' }).click();
  await dialog.getByRole('button', { name: 'Edit visually' }).click();
  await merged.waitFor();
  assert.deepEqual(await merged.locator('p').allTextContents(), ['Orientation', 'Saturday']);
  await visitor.reload();
  assert.equal(await visitor.locator('table').count(), 0);
  await dialog.getByRole('button', { name: 'Done' }).click();
  await page.getByRole('button', { name: 'Publish', exact: true }).click();
  await visitor.reload();
  assert.equal(await visitor.locator('table th').count(), 2);
  assert.deepEqual(await visitor.locator('td[colspan="2"] p').allTextContents(), ['Orientation', 'Saturday']);
  await page.goto(base + '/index.php?route=media');
  const limits = page.locator('details').filter({ hasText: 'Save upload limits' });
  await limits.locator('summary').click();
  await limits.getByRole('spinbutton').first().fill('4');
  await limits.getByRole('button', { name: 'Save upload limits' }).click();
  await limits.locator('summary').click();
  assert.equal(await limits.getByRole('spinbutton').first().inputValue(), '4');
  const imageForm = page.locator('form').filter({ has: page.getByRole('button', { name: 'Upload image', exact: true }) });
  const imageBytes = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');
  await imageForm.getByLabel('Image file').setInputFiles({ name: 'volunteers.gif', mimeType: 'image/gif', buffer: imageBytes });
  await imageForm.getByLabel('Title', { exact: true }).fill('Volunteer team');
  await imageForm.getByLabel('Alternative text').fill('Community volunteers');
  await imageForm.getByRole('button', { name: 'Upload image' }).click();
  const audioBytes = Buffer.alloc(44 + 16000);
  audioBytes.write('RIFF', 0);
  audioBytes.writeUInt32LE(audioBytes.length - 8, 4);
  audioBytes.write('WAVEfmt ', 8);
  audioBytes.writeUInt32LE(16, 16);
  audioBytes.writeUInt16LE(1, 20);
  audioBytes.writeUInt16LE(1, 22);
  audioBytes.writeUInt32LE(8000, 24);
  audioBytes.writeUInt32LE(16000, 28);
  audioBytes.writeUInt16LE(2, 32);
  audioBytes.writeUInt16LE(16, 34);
  audioBytes.write('data', 36);
  audioBytes.writeUInt32LE(16000, 40);
  const videoBytes = await readFile(new URL('./fixtures/playback.webm', import.meta.url));
  const playbackMedia = [
    { kind: 'audio', upload: 'Upload audio', label: 'Audio file', name: 'orientation.wav', mimeType: 'audio/wav', title: 'Orientation recording', buffer: audioBytes },
    { kind: 'video', upload: 'Upload video', label: 'Video file', name: 'orientation.webm', mimeType: 'video/webm', title: 'Orientation tour', buffer: videoBytes },
  ];
  for (const { upload, label, name, mimeType, title, buffer } of playbackMedia) {
    const button = page.getByRole('button', { name: upload, exact: true });
    const form = page.locator('form').filter({ has: button });
    await form.getByLabel(label).setInputFiles({ name, mimeType, buffer });
    await form.getByLabel('Title', { exact: true }).fill(title);
    await button.click();
  }
  await page.goto(editorUrl);
  await editorCard.getByRole('button', { name: 'Edit widget' }).click();
  await dialog.getByRole('button', { name: 'Edit visually' }).click();
  await visualText.locator('strong').first().click();
  await page.keyboard.press('End');
  await dialog.getByLabel('Choose inline image from Media').selectOption({ label: 'Volunteer team' });
  const alt = dialog.getByLabel('Visual image alternative text');
  assert.equal(await alt.inputValue(), 'Community volunteers');
  await alt.fill('Volunteers at orientation');
  await dialog.getByRole('button', { name: 'Insert image', exact: true }).click();
  await visualText.getByAltText('Volunteers at orientation').waitFor();
  for (const { kind, title } of playbackMedia) {
    await dialog.getByLabel('Choose inline ' + kind + ' from Media').selectOption({ label: title });
    await dialog.getByRole('button', { name: 'Insert ' + kind, exact: true }).click();
  }
  await dialog.getByRole('button', { name: 'Done' }).click();
  await page.getByRole('button', { name: 'Save draft', exact: true }).click();
  await visitor.reload();
  assert.equal(await visitor.locator('audio, video').count(), 0);
  await editorCard.getByRole('button', { name: 'Edit widget' }).click();
  await dialog.getByRole('button', { name: 'Edit visually' }).click();
  for (const { kind } of playbackMedia) {
    assert.match(await visualText.locator(kind).getAttribute('src'), /^\?media=[a-f0-9]{32}$/);
  }
  await dialog.getByRole('button', { name: 'Done' }).click();
  await page.getByRole('button', { name: 'Publish', exact: true }).click();
  await visitor.reload();
  const image = visitor.getByAltText('Volunteers at orientation');
  await image.waitFor();
  assert.equal(await image.evaluate(node => node.decode().then(() => node.naturalWidth)), 1);
  const mediaResponse = await visitor.request.get(await image.evaluate(node => node.currentSrc));
  assert.equal(mediaResponse.headers()['content-type'], 'image/gif');
  assert.deepEqual(await mediaResponse.body(), imageBytes);
  for (const { kind, mimeType, buffer } of playbackMedia) {
    const player = visitor.locator(kind);
    await player.evaluate(node => {
      node.muted = true;
      return node.play();
    });
    await visitor.waitForFunction(tag => document.querySelector(tag).currentTime > 0.1, kind);
    const response = await visitor.request.get(await player.evaluate(node => node.currentSrc), {
      headers: { Range: 'bytes=0-15' },
    });
    assert.equal(response.status(), 206);
    assert.equal(response.headers()['content-type'], mimeType);
    assert.deepEqual(await response.body(), buffer.subarray(0, 16));
  }
  await page.locator('[data-inspect="insert-column-00"]').click();
  await dialog.locator('select:has(option[value="core/accordion"])').selectOption('core/accordion');
  await dialog.getByRole('button', { name: 'Add widget', exact: true }).click();
  await page.locator('[data-column-id="column-00"] > fieldset').last()
    .getByRole('button', { name: 'Edit widget', exact: true }).click();
  const accordion = page.getByRole('dialog', { name: 'Accordion', exact: true });
  await accordion.getByRole('button', { name: 'Add item', exact: true }).click();
  const firstItem = accordion.getByRole('group', { name: 'Item 1', exact: true });
  assert.equal(await firstItem.evaluate(node => node === document.activeElement), true);
  await accordion.getByRole('button', { name: 'Done', exact: true }).click();
  await page.setViewportSize({ width: 320, height: 740 });
  const narrowTrigger = page.locator('[data-inspect="block-00"]');
  await narrowTrigger.focus();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Shift+Tab');
  assert.equal(await narrowTrigger.evaluate(node => getComputedStyle(node).outlineStyle), 'solid');
  await narrowTrigger.press('Enter');
  await inspector.waitFor();
  await page.keyboard.press('Escape');
  await inspector.waitFor({ state: 'hidden' });
  await page.waitForFunction(() => document.activeElement?.matches('[data-inspect="block-00"]'));
  await page.goto(base + '/index.php?route=admin');
  await page.locator('.canvas-toolbar summary').filter({ hasText: /^Add Row$/ }).press('Enter');
  await page.getByRole('button', { name: 'Add row', exact: true }).click();
  const rowSettings = () => page.getByRole('button', { name: 'Row settings', exact: true }).first();
  for (let count = 1; count < 12; count++) {
    await rowSettings().press('Enter');
    await page.getByRole('dialog', { name: 'Row 1', exact: true }).getByRole('button', { name: 'Add column', exact: true }).click();
  }
  const expandedRow = page.locator('.canvas-columns');
  const horizontal = await expandedRow.evaluate(node => ({ width: node.clientWidth, content: node.scrollWidth }));
  assert.ok(horizontal.content > horizontal.width);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  const lastColumn = expandedRow.getByRole('button', { name: 'Column settings', exact: true }).last();
  await lastColumn.focus();
  const [rowBounds, controlBounds] = await Promise.all([expandedRow.boundingBox(), lastColumn.boundingBox()]);
  assert.ok(controlBounds.x + controlBounds.width <= rowBounds.x + rowBounds.width);
  await lastColumn.press('Enter');
  await page.getByRole('dialog', { name: 'Column 12', exact: true }).waitFor();
  assert.ok(await page.getByRole('dialog').evaluate(node => node.getBoundingClientRect().width < innerWidth));
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Column settings');
  const videoUrl = await visitor.locator('video').evaluate(video => video.currentSrc);
  await page.goto(base + '/index.php?route=media');
  const videoCard = page.locator('section').filter({ has: page.getByRole('heading', { name: 'Orientation tour', exact: true }) });
  await videoCard.locator('summary').press('Enter');
  const differentVideo = await readFile(new URL('./fixtures/replacement.webm', import.meta.url));
  await videoCard.getByLabel('Replacement file').setInputFiles({
    name: 'updated.webm', mimeType: 'video/webm', buffer: differentVideo,
  });
  const savedReplacement = page.waitForResponse(response => response.request().method() === 'POST' && response.status() === 303);
  await videoCard.getByRole('button', { name: 'Replace file', exact: true }).click();
  await savedReplacement;
  await videoCard.getByRole('heading', { name: 'Orientation tour', exact: true }).waitFor();
  assert.deepEqual(await (await visitor.request.get(videoUrl)).body(), differentVideo);
  await visitor.reload();
  const publishedVideo = visitor.locator('video');
  await publishedVideo.evaluate(node => { node.muted = true; return node.play(); });
  assert.equal(await publishedVideo.evaluate(node => node.currentSrc), videoUrl);
  await visitor.close();
  await page.goto(editorUrl);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.getByRole('button', { name: 'Publishing and Revisions', exact: true }).click();
  const dateAndTime = page.getByLabel('Publication date and time (UTC)', { exact: true });
  await dateAndTime.fill(new Date(Date.now() + 86_400_000).toISOString().slice(0, 16));
  await page.getByRole('button', { name: 'Schedule saved draft', exact: true }).click();
  await page.getByText(/Scheduled for/).waitFor();
  await page.getByLabel('Autosave layout to draft', { exact: true }).check();
  await page.locator('[data-inspect="block-00"]').click();
  await inspector.getByLabel('Heading text').fill('This edit clears the schedule');
  await inspector.getByRole('button', { name: 'Done' }).click();
  await page.getByText('Layout saved. Publication schedule cleared.', { exact: true }).waitFor();
  await page.getByText(/Scheduled for/).waitFor({ state: 'hidden' });
  await page.reload();
  assert.equal(await page.getByText(/Scheduled for/).count(), 0);
  console.log('Compact canvas, contextual editing, page settings and draft persistence passed.');
} finally {
  await browser?.close();
  server.kill();
}

