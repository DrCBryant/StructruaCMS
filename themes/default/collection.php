<?php $heading = ($entry['title'] ?? $collection['title']) . ' · ' . $site['title']; require __DIR__ . '/header.php'; ?>
<header class="bar"><a href="<?= escape(url()) ?>"><?= escape($site['title']) ?></a></header>
<main id="main" class="panel">
<?php if ($preview ?? false): ?><p>Draft preview</p><?php endif; ?>
<?php if ($entry !== null): ?>
<?php if (isset($layout)): ?>
<?= $layout['body'] ?>
<?php foreach ($layout['scripts'] as $script): ?><script src="<?= escape($script) ?>" defer></script><?php endforeach; ?>
<?php else: ?>
<h1><?= escape($entry['title']) ?></h1><div class="copy"><?= escape($entry['body']) ?></div>
<?php if (($entry['fields'] ?? []) !== []): ?><dl><?php foreach ($collection['fields'] ?? [] as $key => $definition): $value = $entry['fields'][$key] ?? ''; if ($value === '') continue; $formatted = collectionFieldHtml($definition['type'], $value, $definition, $collections, $media ?? []); if ($formatted === '') continue; ?>
<dt><?= escape($definition['label']) ?></dt><dd class="copy"><?= $formatted ?></dd><?php endforeach; ?></dl><?php endif; ?>
<?php if (($entry['categories'] ?? []) !== []): ?><p>Categories: <?php foreach ($entry['categories'] as $key): ?><a href="<?= escape(url(['collection' => $slug, 'category' => $key])) ?>"><?= escape($collection['categories'][$key]) ?></a> <?php endforeach; ?></p><?php endif; ?>
<?php endif; ?>
<?php else: ?>
<h1><?= escape($collection['title']) ?></h1>
<?php if (($collection['categories'] ?? []) !== []): ?><nav aria-label="Collection categories"><a href="<?= escape(url(['collection' => $slug])) ?>">All entries</a> <?php foreach ($collection['categories'] as $key => $label): ?><a href="<?= escape(url(['collection' => $slug, 'category' => $key])) ?>"><?= escape($label) ?></a> <?php endforeach; ?></nav><?php endif; ?>
<?php if (($category ?? '') !== ''): ?><h2><?= escape($collection['categories'][$category]) ?></h2><?php endif; ?><ul>
<?php foreach ($archiveEntries as $id => $item): ?>
<li><a href="<?= escape(url(['collection' => $slug, 'entry' => $id])) ?>"><?= escape($item['title']) ?></a></li>
<?php endforeach; ?></ul>
<?php if ($pageCount > 1): ?>
<?php $archiveParams = ['collection' => $slug] + (($category ?? '') !== '' ? ['category' => $category] : []); ?>
<nav aria-label="Collection archive pages">
<?php if ($pageNumber > 1): ?><a href="<?= escape(url($archiveParams + ['p' => $pageNumber - 1])) ?>">Previous</a><?php endif; ?>
<span>Page <?= escape((string) $pageNumber) ?> of <?= escape((string) $pageCount) ?></span>
<?php if ($pageNumber < $pageCount): ?><a href="<?= escape(url($archiveParams + ['p' => $pageNumber + 1])) ?>">Next</a><?php endif; ?>
</nav><?php endif; ?>
<?php endif; ?>
</main><?php require __DIR__ . '/footer.php'; ?>
