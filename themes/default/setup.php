<?php $heading = 'Set up Structura CMS'; require __DIR__ . '/header.php'; ?>
<main id="main" class="panel">
<h1><?= escape($heading) ?></h1>
<p>PHP requirements and private storage checks passed.</p>
<h2>Hosting capabilities</h2>
<ul>
<?php foreach ($capabilities as $label => $available): ?>
<li><?= escape($label) ?> <?= $available ? 'available' : 'unavailable on this host' ?></li>
<?php endforeach; ?>
</ul>
<?php if ($problem !== ''): ?><p role="alert"><?= escape($problem) ?></p><?php endif; ?>
<form method="post" action="<?= escape(url()) ?>">
<?= token() ?>
<label>Site name <input name="title" required maxlength="200" value="<?= escape(field($_POST, 'title')) ?>"></label>
<label>Administrator password <input type="password" name="password" required minlength="12" maxlength="72" autocomplete="new-password"></label>
<button>Install Structura CMS</button>
</form>
</main>
<?php require __DIR__ . '/footer.php'; ?>
