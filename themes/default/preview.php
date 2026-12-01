<?php $heading = 'Preview · ' . $record['draft']['title']; require __DIR__ . '/header.php'; ?>
<header class="bar"><a href="<?= escape(url(['route' => 'admin', 'id' => $id])) ?>"><?= ($actor['role'] ?? '') === 'viewer' ? 'Back to pages' : 'Back to editor' ?></a></header>
<main id="main">
<section class="preview-controls" aria-labelledby="preview-title">
<h1 id="preview-title"><?= escape($heading) ?></h1>
<nav class="actions" aria-label="Preview viewport">
<?php foreach ($devices as $key => $label): ?>
<a href="<?= escape(url(['route' => 'preview', 'id' => $id, 'device' => $key])) ?>"
    <?= $key === $device ? 'aria-current="page"' : '' ?>><?= escape($label) ?></a>
<?php endforeach; ?>
<a href="<?= escape(url(['route' => 'preview', 'id' => $id])) ?>">Open standalone preview</a>
</nav>
</section>
<div class="preview-scroll">
<iframe class="preview-frame preview-<?= escape($device) ?>" title="<?= escape($devices[$device] . ' draft preview') ?>"
    src="<?= escape(url(['route' => 'preview', 'id' => $id, 'frame' => 'yes'])) ?>"></iframe>
</div>
</main>
<?php require __DIR__ . '/footer.php'; ?>
