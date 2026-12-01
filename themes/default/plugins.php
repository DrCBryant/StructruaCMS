<?php $heading = 'Plugins - ' . $site['title']; require __DIR__ . '/header.php'; ?>
<header class="bar"><a href="<?= escape(url(['route' => 'admin'])) ?>">Pages</a></header>
<main id="main" class="panel"><h1>Plugins</h1>
<?php if ($problem !== ''): ?><p role="alert"><?= escape($problem) ?></p><?php endif; ?>
<?php foreach ($active as $id): if (isset($plugins[$id])) continue; ?><section><h2><?= escape($id) ?></h2><p>Unavailable</p>
<form method="post"><?= token() ?><input type="hidden" name="version" value="<?= escape((string) ($site['pluginVersion'] ?? 0)) ?>"><input type="hidden" name="plugin" value="<?= escape($id) ?>"><button name="action" value="deactivate">Deactivate <?= escape($id) ?></button></form></section><?php endforeach; ?>
<?php foreach ($plugins as $id => $plugin): $enabled = in_array($id, $active, true); ?><section><h2><?= escape($plugin['name']) ?></h2>
<p>Version <?= escape($plugin['version']) ?> - <?= $enabled ? 'Active' : 'Inactive' ?><?= $plugin['compatible'] ? '' : ' - Incompatible PHP version' ?></p>
<?php if (!$plugin['compatible']): ?><p>Incompatible with this PHP version.</p><?php endif; ?>
<?php if ($enabled || $plugin['compatible']): ?><form method="post"><?= token() ?><input type="hidden" name="version" value="<?= escape((string) ($site['pluginVersion'] ?? 0)) ?>"><input type="hidden" name="plugin" value="<?= escape($id) ?>"><button name="action" value="<?= $enabled ? 'deactivate' : 'activate' ?>"><?= $enabled ? 'Deactivate ' : 'Activate ' ?><?= escape($plugin['name']) ?></button></form><?php endif; ?></section><?php endforeach; ?>
</main><?php require __DIR__ . '/footer.php'; ?>
