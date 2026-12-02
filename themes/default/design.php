<?php $heading = 'Design - ' . $site['title']; require __DIR__ . '/header.php'; ?>
<header class="bar"><a href="<?= escape(url(['route' => 'admin'])) ?>">Pages</a></header>
<main id="main" class="panel"><h1><?= $theme === null ? 'Site design' : 'Theme design' ?></h1>
<p><a href="<?= escape(url(['route' => 'design'])) ?>">Site design</a> · <a href="<?= escape(url(['route' => 'design', 'scope' => 'theme'])) ?>">Active theme design</a></p>
<?php if ($theme !== null): ?><p>Theme <?= escape($theme) ?></p><?php endif; ?>
<?php if ($problem !== ''): ?><p role="alert"><?= escape($problem) ?></p><?php endif; ?>
<form method="post"><?= token() ?><input type="hidden" name="version" value="<?= escape((string) ($site['designVersion'] ?? 0)) ?>">
<?php if ($theme !== null): ?><input type="hidden" name="theme" value="<?= escape($theme) ?>"><?php endif; ?>
<label>Background color <input type="color" name="background" value="<?= escape($design['background']) ?>"></label>
<label>Text color <input type="color" name="text" value="<?= escape($design['text']) ?>"></label>
<label>Link color <input type="color" name="link" value="<?= escape($design['link']) ?>"></label>
<label>Header color <input type="color" name="bar" value="<?= escape($design['bar']) ?>"></label>
<label>Font <select name="font"><option value="system" <?= $design['font'] === 'system' ? 'selected' : '' ?>>System sans-serif</option><option value="serif" <?= $design['font'] === 'serif' ? 'selected' : '' ?>>Serif</option></select></label>
<?php foreach (Design::TOKENS as $key => [$label, $property, $options]): ?>
<label><?= escape($label) ?> <select name="<?= escape($key) ?>" aria-label="<?= escape($label) ?>">
<option value=""><?= $theme === null ? 'Theme default' : 'Inherit site design' ?></option>
<?php foreach (array_keys($options) as $option): ?><option value="<?= escape($option) ?>" <?= ($tokenDesign[$key] ?? '') === $option ? 'selected' : '' ?>><?= escape($option) ?></option><?php endforeach; ?>
</select></label>
<?php endforeach; ?>
<button name="action" value="save">Save design</button><button name="action" value="reset"><?= $theme === null ? 'Use theme defaults' : 'Remove theme override' ?></button></form></main><?php require __DIR__ . '/footer.php'; ?>
