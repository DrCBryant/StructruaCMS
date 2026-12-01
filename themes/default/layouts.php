<?php $heading = 'Reusable layouts - ' . $site['title']; require __DIR__ . '/header.php'; ?>
<header class="bar"><a href="<?= escape(url(['route' => 'admin'])) ?>">Pages</a></header>
<main id="main" class="panel"><h1>Reusable layouts</h1>
<?php if ($problem !== ''): ?><p role="alert"><?= escape($problem) ?></p><?php endif; ?>
<?php if ($layouts === []): ?><p>No reusable layouts.</p><?php endif; ?>
<?php foreach ($layouts as $id => $item): ?><section><h2><?= escape($item['title']) ?></h2>
<form method="post"><?= token() ?><input type="hidden" name="libraryVersion" value="<?= escape((string) ($site['layoutLibraryVersion'] ?? 0)) ?>"><input type="hidden" name="id" value="<?= escape($id) ?>">
<label><input type="checkbox" name="confirm" value="yes"> Confirm deletion</label><button name="action" value="delete">Delete <?= escape($item['title']) ?></button></form></section><?php endforeach; ?></main><?php require __DIR__ . '/footer.php'; ?>
