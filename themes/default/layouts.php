<?php $heading = 'Reusable layouts - ' . $site['title']; require __DIR__ . '/header.php'; ?>
<header class="bar"><a href="<?= escape(url(['route' => 'admin'])) ?>">Pages</a></header>
<main id="main" class="panel"><h1>Reusable layouts</h1>
<?php if ($problem !== ''): ?><p role="alert"><?= escape($problem) ?></p><?php endif; ?>
<details><summary>Import layout</summary>
<form method="post" enctype="multipart/form-data"><?= token() ?>
<input type="hidden" name="libraryVersion" value="<?= escape((string) ($site['layoutLibraryVersion'] ?? 0)) ?>">
<label>JSON file <input type="file" name="libraryFile" accept=".json,application/json" required></label>
<button name="action" value="import">Import layout</button>
</form></details>
<?php if ($layouts === []): ?><p>No reusable layouts.</p><?php endif; ?>
<?php if ($actor['role'] === 'administrator' && $layouts !== []): ?>
<section><h2>Theme regions</h2>
<form method="post"><?= token() ?><input type="hidden" name="libraryVersion" value="<?= escape((string) ($site['layoutLibraryVersion'] ?? 0)) ?>">
<?php foreach (['header' => 'Header layout', 'footer' => 'Footer layout'] as $region => $label): ?>
<label><?= escape($label) ?> <select name="<?= escape($region) ?>" aria-label="<?= escape($label) ?>">
<option value="">Theme default</option>
<?php foreach ($layouts as $id => $item): ?><option value="<?= escape($id) ?>" <?= ($site['themeRegions'][$region] ?? '') === $id ? 'selected' : '' ?>><?= escape($item['title']) ?></option><?php endforeach; ?>
</select></label>
<?php endforeach; ?>
<button name="action" value="set-regions">Save theme regions</button>
</form></section>
<?php endif; ?>
<?php foreach ($layouts as $id => $item): ?><section><h2><?= escape($item['title']) ?></h2>
<p><a href="<?= escape(url(['route' => 'layouts', 'export' => $id])) ?>">Download layout JSON</a></p>
<form method="post"><?= token() ?><input type="hidden" name="libraryVersion" value="<?= escape((string) ($site['layoutLibraryVersion'] ?? 0)) ?>"><input type="hidden" name="id" value="<?= escape($id) ?>">
<label>Layout name <input name="title" maxlength="200" required value="<?= escape($item['title']) ?>"></label>
<label>Saved page draft <select name="source" required><option value="">Choose a page</option><?php foreach ($pages as $page): ?><option value="<?= escape($page['id'] . ':' . $page['version']) ?>"><?= escape($page['draft']['title']) ?></option><?php endforeach; ?></select></label>
<label><input type="checkbox" name="confirm" value="yes" required> Confirm update; assigned collection templates change immediately</label>
<button name="action" value="update">Update <?= escape($item['title']) ?></button></form>
<form method="post"><?= token() ?><input type="hidden" name="libraryVersion" value="<?= escape((string) ($site['layoutLibraryVersion'] ?? 0)) ?>"><input type="hidden" name="id" value="<?= escape($id) ?>">
<label><input type="checkbox" name="confirm" value="yes"> Confirm deletion</label><button name="action" value="delete">Delete <?= escape($item['title']) ?></button></form></section><?php endforeach; ?></main><?php require __DIR__ . '/footer.php'; ?>
