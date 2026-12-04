<?php $heading = 'Block presets · ' . $site['title']; require __DIR__ . '/header.php'; ?>
<header class="bar"><a href="<?= escape(url(['route' => 'admin'])) ?>">Pages</a></header>
<main id="main" class="panel"><h1>Block presets</h1>
<?php if ($problem !== ''): ?><p role="alert"><?= escape($problem) ?></p><?php endif; ?>
<details><summary>Import preset</summary>
<form method="post" enctype="multipart/form-data"><?= token() ?>
<input type="hidden" name="version" value="<?= escape((string) ($site['blockPresetsVersion'] ?? 0)) ?>">
<label>JSON file <input type="file" name="libraryFile" accept=".json,application/json" required></label>
<button name="action" value="import">Import preset</button>
</form></details>
<?php $sourceOptions = static function (array $sources): void { ?><option value="">Choose a saved widget</option><?php foreach ($sources as $value => $label): ?><option value="<?= escape($value) ?>"><?= escape($label) ?></option><?php endforeach; }; ?>
<h2>Create preset</h2><form method="post"><?= token() ?><input type="hidden" name="version" value="<?= escape((string) ($site['blockPresetsVersion'] ?? 0)) ?>">
<label>Name <input name="title" maxlength="200" required></label><label>Source widget <select name="source" required><?php $sourceOptions($sources); ?></select></label>
<button name="action" value="create">Create preset</button></form>
<?php foreach ($items as $id => $item): ?><section><h2><?= escape($item['title']) ?></h2>
<p><a href="<?= escape(url(['route' => 'block-presets', 'export' => $id])) ?>">Download preset JSON</a></p>
<form method="post"><?= token() ?><input type="hidden" name="version" value="<?= escape((string) ($site['blockPresetsVersion'] ?? 0)) ?>"><input type="hidden" name="id" value="<?= escape($id) ?>">
<label>Name <input name="title" maxlength="200" required value="<?= escape($item['title']) ?>"></label>
<label>Replacement widget <select name="source" required><?php $sourceOptions($sources); ?></select></label>
<button name="action" value="update">Update <?= escape($item['title']) ?></button></form>
<form method="post"><?= token() ?><input type="hidden" name="version" value="<?= escape((string) ($site['blockPresetsVersion'] ?? 0)) ?>"><input type="hidden" name="id" value="<?= escape($id) ?>">
<label><input type="checkbox" name="confirm" value="yes"> Confirm deletion</label><button name="action" value="delete">Delete <?= escape($item['title']) ?></button></form></section><?php endforeach; ?>
</main><?php require __DIR__ . '/footer.php'; ?>
