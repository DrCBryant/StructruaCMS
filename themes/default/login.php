<?php $heading = 'Sign in to Structura CMS'; require __DIR__ . '/header.php'; ?>
<main id="main" class="panel">
<h1><?= escape($heading) ?></h1>
<?php if ($problem !== ''): ?><p role="alert"><?= escape($problem) ?></p><?php endif; ?>
<form method="post" action="<?= escape(url(['route' => 'admin'])) ?>">
<?= token() ?>
<label>Administrator password <input type="password" name="password" required maxlength="72" autocomplete="current-password"></label>
<button name="action" value="login">Sign in</button>
</form>
</main>
<?php require __DIR__ . '/footer.php'; ?>
