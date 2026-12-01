<?php $heading = 'Design - ' . $site['title']; require __DIR__ . '/header.php'; ?>
<header class="bar"><a href="<?= escape(url(['route' => 'admin'])) ?>">Pages</a></header>
<main id="main" class="panel"><h1>Site design</h1>
<?php if ($problem !== ''): ?><p role="alert"><?= escape($problem) ?></p><?php endif; ?>
<form method="post"><?= token() ?><input type="hidden" name="version" value="<?= escape((string) ($site['designVersion'] ?? 0)) ?>">
<label>Background color <input type="color" name="background" value="<?= escape($design['background']) ?>"></label>
<label>Text color <input type="color" name="text" value="<?= escape($design['text']) ?>"></label>
<label>Link color <input type="color" name="link" value="<?= escape($design['link']) ?>"></label>
<label>Header color <input type="color" name="bar" value="<?= escape($design['bar']) ?>"></label>
<label>Font <select name="font"><option value="system" <?= $design['font'] === 'system' ? 'selected' : '' ?>>System sans-serif</option><option value="serif" <?= $design['font'] === 'serif' ? 'selected' : '' ?>>Serif</option></select></label>
<button name="action" value="save">Save design</button><button name="action" value="reset">Use theme defaults</button></form></main><?php require __DIR__ . '/footer.php'; ?>
