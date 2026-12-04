<?php $heading = 'Submissions · ' . $site['title']; require __DIR__ . '/header.php'; ?>
<header class="bar"><a href="<?= escape(url(['route' => 'admin'])) ?>">Pages</a></header>
<main id="main" class="panel"><h1>Contact submissions</h1>
<?php if ($problem !== ''): ?><p role="alert"><?= escape($problem) ?></p><?php endif; ?>
<form method="post"><?= token() ?><label>Export format <select name="format"><option value="csv">CSV</option><option value="json">JSON</option></select></label> <button name="action" value="export">Export submissions</button></form>
<details><summary>Submission retention</summary>
<?php if (is_int($maintenance['completedAt'] ?? null) && is_int($maintenance['removed'] ?? null)): ?>
<p>Last scheduled run <?= escape(gmdate('Y-m-d H:i \U\T\C', $maintenance['completedAt'])) ?>.
Removed <?= $maintenance['removed'] ?> expired submissions.</p>
<?php endif; ?>
<form method="post"><?= token() ?><input type="hidden" name="retentionVersion" value="<?= (int) ($site['submissionRetentionVersion'] ?? 0) ?>">
<label>Keep submissions for days (0 keeps them indefinitely) <input type="number" name="retentionDays" min="0" max="3650" required value="<?= $retentionDays ?>"></label>
<p>Expired submissions are removed when a new submission is accepted or the hosting scheduler runs the retention job.</p>
<button name="action" value="save-retention">Save retention</button></form>
<?php if ($retentionDays > 0): ?>
<form method="post"><?= token() ?><input type="hidden" name="retentionVersion" value="<?= (int) ($site['submissionRetentionVersion'] ?? 0) ?>">
<label><input type="checkbox" name="confirm" value="yes" required> Confirm removal of expired submissions</label>
<button name="action" value="purge-expired">Remove expired submissions</button></form>
<?php endif; ?></details>
<details><summary>Spam protection</summary>
<form method="post"><?= token() ?><input type="hidden" name="retentionVersion" value="<?= (int) ($site['submissionRetentionVersion'] ?? 0) ?>">
<label>Submissions per network per minute <input type="number" name="networkLimit" min="1" max="60" required value="<?= $networkLimit ?>"></label>
<button name="action" value="save-spam-limit">Save spam limit</button></form></details>
<?php if (($actor['owner'] ?? false) === true): ?>
<details><summary>Email notifications</summary><form method="post"><?= token() ?>
<input type="hidden" name="retentionVersion" value="<?= (int) ($site['submissionRetentionVersion'] ?? 0) ?>">
<p><?= $deliveryAvailable ? 'SMTP is configured.' : 'SMTP is unavailable. Set the deployment SMTP variables to enable delivery.' ?></p>
<label>Recipient email (blank disables notifications) <input type="email" name="recipient" maxlength="254" value="<?= escape($recipient) ?>"></label>
<button name="action" value="save-contact-delivery">Save notification recipient</button></form></details>
<?php endif; ?>
<?php if ($submissions === []): ?><p>No submissions.</p><?php endif; ?>
<?php foreach (array_reverse($submissions) as $item): ?>
<article><h2><?= escape($item['form']) ?></h2><p><?= escape(gmdate('Y-m-d H:i', $item['created'])) ?> UTC · <?= escape($item['name']) ?> · <?= escape($item['email']) ?></p>
<p class="copy"><?= escape($item['message']) ?></p>
<?php if (($item['answers'] ?? []) !== []): ?><dl><?php foreach ($item['answers'] as $answer): ?><dt><?= escape($answer['label']) ?></dt><dd class="copy"><?= escape($answer['value']) ?></dd><?php endforeach; ?></dl><?php endif; ?>
<form method="post"><?= token() ?><input type="hidden" name="id" value="<?= escape($item['id']) ?>">
<label><input type="checkbox" name="confirm" value="yes"> Confirm deletion</label><button name="action" value="delete">Delete submission</button></form></article>
<?php endforeach; ?></main><?php require __DIR__ . '/footer.php'; ?>
