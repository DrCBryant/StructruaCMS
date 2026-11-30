<?php $heading = 'Themes - ' . $site['title']; require __DIR__ . '/header.php'; ?>
<header class="bar"><a href="<?= escape(url(['route' => 'admin'])) ?>">Pages</a></header>
<main id="main" class="panel"><h1>Themes</h1>
<?php if ($problem !== ''): ?><p role="alert"><?= escape($problem) ?></p><?php endif; ?>
<?php $active = $site['theme'] ?? 'default'; ?>
<?php if (!isset($themes[$active])): ?><p role="status">The selected theme is unavailable. The default theme is in use.</p><?php endif; ?>
<?php foreach ($themes as $id => $theme): ?><section><h2><?= escape($theme['name']) ?></h2><p>Version <?= escape($theme['version']) ?><?= $id === $active ? ' - Active' : '' ?></p>
<?php if ($id !== $active): ?><form method="post"><?= token() ?><input type="hidden" name="current" value="<?= escape($active) ?>"><input type="hidden" name="theme" value="<?= escape($id) ?>"><button name="action" value="activate">Activate <?= escape($theme['name']) ?></button></form><?php endif; ?></section><?php endforeach; ?>
</main><?php require __DIR__ . '/footer.php'; ?>
