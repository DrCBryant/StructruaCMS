<?php $heading = 'Plugins - ' . $site['title']; require __DIR__ . '/header.php'; ?>
<header class="bar"><a href="<?= escape(url(['route' => 'admin'])) ?>">Pages</a></header>
<main id="main" class="panel"><h1>Plugins</h1>
<?php if ($problem !== ''): ?><p role="alert"><?= escape($problem) ?></p><?php endif; ?>
<?php if (Users::permitted($actor, 'plugins', true, 'install')): ?>
<?php if (class_exists(ZipArchive::class)): ?>
<form method="post" enctype="multipart/form-data"><?= token() ?>
<input type="hidden" name="version" value="<?= escape((string) ($site['pluginVersion'] ?? 0)) ?>">
<label>Trusted plugin ZIP <input type="file" name="package" accept=".zip,application/zip" required></label>
<p>Install packages from sources you trust. Plugins run PHP on this server.</p>
<button name="action" value="install">Install plugin</button></form>
<?php else: ?><p>Enable the PHP ZIP extension to install plugin packages.</p><?php endif; ?>
<?php endif; ?>
<?php foreach ($active as $id): if (isset($plugins[$id])) continue; ?><section><h2><?= escape($id) ?></h2><p>Unavailable</p>
<form method="post"><?= token() ?><input type="hidden" name="version" value="<?= escape((string) ($site['pluginVersion'] ?? 0)) ?>"><input type="hidden" name="plugin" value="<?= escape($id) ?>"><button name="action" value="deactivate">Deactivate <?= escape($id) ?></button></form></section><?php endforeach; ?>
<?php foreach ($plugins as $id => $plugin): $enabled = in_array($id, $active, true); ?><section><h2><?= escape($plugin['name']) ?></h2>
<p>Version <?= escape($plugin['version']) ?> - <?= $enabled ? (isset($issues[$id]) ? 'Unavailable' : 'Active') : 'Inactive' ?><?= $plugin['compatible'] ? '' : ' - Incompatible PHP version' ?></p>
<?php if (isset($issues[$id]) && $plugin['compatible']): ?><p><?= escape($issues[$id]) ?></p><?php endif; ?>
<?php if ($plugin['requires'] !== []): ?><ul aria-label="Plugin dependencies">
<?php foreach ($plugin['requires'] as $dependency => $minimum): ?><li><?= escape($dependency) ?> <?= escape($minimum) ?> or newer</li><?php endforeach; ?>
</ul><?php endif; ?>
<?php if (!$plugin['compatible']): ?><p>Incompatible with this PHP version.</p><?php endif; ?>
<?php if ($plugin['scheduledJobs'] !== []): ?>
<h3>Scheduled operations</h3>
<ul>
<?php foreach ($plugin['scheduledJobs'] as $jobId => $job):
    $state = $scheduledStates[$id . '/' . $jobId] ?? null;
    $status = match ($state['status'] ?? '') {
        'running' => 'Last attempt started', 'failed' => 'Last attempt failed', 'succeeded' => 'Last completed',
        default => 'Awaiting first run',
    };
?>
<li><?= escape($job['label']) ?> · <?= $enabled && !isset($issues[$id]) ? escape($status) : 'Paused' ?>
<?php if ($enabled && !isset($issues[$id]) && $state !== null): ?>
<time datetime="<?= gmdate('Y-m-d\TH:i:s\Z', $state['at']) ?>"><?= gmdate('Y-m-d H:i', $state['at']) ?> UTC</time>
<?php endif; ?>
</li>
<?php endforeach; ?>
</ul>
<?php endif; ?>
<?php if ($enabled || $plugin['compatible']): ?><form method="post"><?= token() ?><input type="hidden" name="version" value="<?= escape((string) ($site['pluginVersion'] ?? 0)) ?>"><input type="hidden" name="plugin" value="<?= escape($id) ?>"><button name="action" value="<?= $enabled ? 'deactivate' : 'activate' ?>"><?= $enabled ? 'Deactivate ' : 'Activate ' ?><?= escape($plugin['name']) ?></button></form><?php endif; ?>
<?php if (!$enabled && Users::permitted($actor, 'plugins', true, 'remove') && Plugins::isManaged($plugin)): ?><form method="post"><?= token() ?><input type="hidden" name="version" value="<?= escape((string) ($site['pluginVersion'] ?? 0)) ?>"><input type="hidden" name="plugin" value="<?= escape($id) ?>"><button name="action" value="remove">Remove <?= escape($plugin['name']) ?></button></form><?php endif; ?>
<?php $savedMigration = $site['pluginMigrationVersions'][$id] ?? 0; ?>
<?php if ($enabled && $plugin['compatible'] && $savedMigration < $plugin['migrationVersion']): ?>
<form method="post"><?= token() ?><input type="hidden" name="version" value="<?= escape((string) ($site['pluginVersion'] ?? 0)) ?>"><input type="hidden" name="plugin" value="<?= escape($id) ?>"><button name="action" value="migrate">Apply <?= escape($plugin['name']) ?> migrations</button></form>
<?php endif; ?>
<?php if ($plugin['settings'] !== [] && $savedMigration === $plugin['migrationVersion']): ?>
<form method="post"><?= token() ?>
<input type="hidden" name="version" value="<?= escape((string) ($site['pluginVersion'] ?? 0)) ?>">
<input type="hidden" name="plugin" value="<?= escape($id) ?>">
<?php $values = Plugins::configured($plugin, $site['pluginSettings'][$id] ?? []); ?>
<?php foreach ($plugin['settings'] as $key => $definition): ?>
<label><?= escape($definition['label']) ?> <input name="settings[<?= escape($key) ?>]" value="<?= escape($values[$key]) ?>" maxlength="500"></label>
<?php endforeach; ?>
<button name="action" value="save-settings">Save <?= escape($plugin['name']) ?> settings</button></form>
<?php endif; ?>
</section><?php endforeach; ?>
</main><?php require __DIR__ . '/footer.php'; ?>
