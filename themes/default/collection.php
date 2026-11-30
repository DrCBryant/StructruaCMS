<?php $heading = ($entry['title'] ?? $collection['title']) . ' · ' . $site['title']; require __DIR__ . '/header.php'; ?>
<header class="bar"><a href="<?= escape(url()) ?>"><?= escape($site['title']) ?></a></header>
<main id="main" class="panel">
<?php if ($preview ?? false): ?><p>Draft preview</p><?php endif; ?>
<?php if ($entry !== null): ?>
<h1><?= escape($entry['title']) ?></h1><div class="copy"><?= escape($entry['body']) ?></div>
<?php if (($entry['fields'] ?? []) !== []): ?><dl><?php foreach ($collection['fields'] ?? [] as $key => $definition): $value = $entry['fields'][$key] ?? ''; if ($value === '') continue; ?>
<dt><?= escape($definition['label']) ?></dt><dd class="copy"><?= escape($value) ?></dd><?php endforeach; ?></dl><?php endif; ?>
<?php else: ?>
<h1><?= escape($collection['title']) ?></h1><ul>
<?php foreach ($collection['entries'] as $id => $item): if ($item['published'] === null) continue; ?>
<li><a href="<?= escape(url(['collection' => $slug, 'entry' => $id])) ?>"><?= escape($item['published']['title']) ?></a></li>
<?php endforeach; ?></ul>
<?php endif; ?>
</main><?php require __DIR__ . '/footer.php'; ?>
