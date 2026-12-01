<?php $heading = 'Global blocks · ' . $site['title']; require __DIR__ . '/header.php'; ?>
<header class="bar"><a href="<?= escape(url(['route' => 'admin'])) ?>">Pages</a></header>
<main id="main" class="panel"><h1>Global blocks</h1>
<?php if ($problem !== ''): ?><p role="alert"><?= escape($problem) ?></p><?php endif; ?>
<?php $sourceOptions = static function (array $sources): void { ?><option value="">Choose a saved widget</option><?php foreach ($sources as $value => $label): ?><option value="<?= escape($value) ?>"><?= escape($label) ?></option><?php endforeach; }; ?>
<h2>Create global block</h2><form method="post"><?= token() ?><input type="hidden" name="version" value="<?= escape((string) ($site['globalBlocksVersion'] ?? 0)) ?>">
<label>Name <input name="title" maxlength="200" required></label><label>Source widget <select name="source" required><?php $sourceOptions($sources); ?></select></label>
<button name="action" value="create">Create global block</button></form>
<?php foreach ($items as $id => $item): ?><section><h2><?= escape($item['title']) ?></h2>
<form method="post"><?= token() ?><input type="hidden" name="version" value="<?= escape((string) ($site['globalBlocksVersion'] ?? 0)) ?>"><input type="hidden" name="id" value="<?= escape($id) ?>">
<label>Name <input name="title" maxlength="200" required value="<?= escape($item['title']) ?>"></label>
<label>Replacement widget <select name="source" required><?php $sourceOptions($sources); ?></select></label>
<button name="action" value="update">Update <?= escape($item['title']) ?></button></form>
<?php if (isset($usage[$id])): ?><p>Referenced by a page, revision, or saved layout.</p><?php else: ?>
<form method="post"><?= token() ?><input type="hidden" name="version" value="<?= escape((string) ($site['globalBlocksVersion'] ?? 0)) ?>"><input type="hidden" name="id" value="<?= escape($id) ?>">
<label><input type="checkbox" name="confirm" value="yes"> Confirm deletion</label><button name="action" value="delete">Delete <?= escape($item['title']) ?></button></form><?php endif; ?></section><?php endforeach; ?>
</main><?php require __DIR__ . '/footer.php'; ?>
