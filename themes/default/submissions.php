<?php $heading = 'Submissions · ' . $site['title']; require __DIR__ . '/header.php'; ?>
<header class="bar"><a href="<?= escape(url(['route' => 'admin'])) ?>">Pages</a></header>
<main id="main" class="panel"><h1>Contact submissions</h1>
<?php if ($problem !== ''): ?><p role="alert"><?= escape($problem) ?></p><?php endif; ?>
<form method="post"><?= token() ?><label>Export format <select name="format"><option value="csv">CSV</option><option value="json">JSON</option></select></label> <button name="action" value="export">Export submissions</button></form>
<?php if ($submissions === []): ?><p>No submissions.</p><?php endif; ?>
<?php foreach (array_reverse($submissions) as $item): ?>
<article><h2><?= escape($item['form']) ?></h2><p><?= escape(gmdate('Y-m-d H:i', $item['created'])) ?> UTC · <?= escape($item['name']) ?> · <?= escape($item['email']) ?></p>
<p class="copy"><?= escape($item['message']) ?></p>
<?php if (($item['answers'] ?? []) !== []): ?><dl><?php foreach ($item['answers'] as $answer): ?><dt><?= escape($answer['label']) ?></dt><dd class="copy"><?= escape($answer['value']) ?></dd><?php endforeach; ?></dl><?php endif; ?>
<form method="post"><?= token() ?><input type="hidden" name="id" value="<?= escape($item['id']) ?>">
<label><input type="checkbox" name="confirm" value="yes"> Confirm deletion</label><button name="action" value="delete">Delete submission</button></form></article>
<?php endforeach; ?></main><?php require __DIR__ . '/footer.php'; ?>
