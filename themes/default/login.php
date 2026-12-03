<?php $heading = 'Sign in to Structura CMS'; require __DIR__ . '/header.php'; ?>
<main id="main" class="panel">
<h1><?= escape($heading) ?></h1>
<?php if ($problem !== ''): ?><p role="alert"><?= escape($problem) ?></p><?php endif; ?>
<form method="post" action="<?= escape(url(['route' => 'admin'])) ?>">
<?= token() ?>
<label>Username (leave blank for administrator) <input name="username" maxlength="32" autocomplete="username"></label>
<label>Password <input type="password" name="password" required maxlength="72" autocomplete="current-password"></label>
<button name="action" value="login">Sign in</button>
</form>
<?php if (field($_GET, 'recovered') === 'yes'): ?><p role="status">Owner password reset. Sign in with the new password.</p><?php endif; ?>
<details><summary>Recover the owner account</summary>
<form method="post" action="<?= escape(url(['route' => 'admin'])) ?>"><?= token() ?>
<label>Recovery code <input name="recoveryCode" type="password" maxlength="48" required autocomplete="off"></label>
<label>New owner password <input name="newPassword" type="password" minlength="12" maxlength="72" required autocomplete="new-password"></label>
<label>Confirm new owner password <input name="confirmPassword" type="password" minlength="12" maxlength="72" required autocomplete="new-password"></label>
<button name="action" value="recover-owner">Reset owner password</button>
</form></details>
</main>
<?php require __DIR__ . '/footer.php'; ?>
