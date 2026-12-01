<?php $heading = 'Account - ' . $site['title']; require __DIR__ . '/header.php'; ?>
<header class="bar"><a href="<?= escape(url(['route' => 'admin'])) ?>">Pages</a></header>
<main id="main" class="panel"><h1>Account</h1>
<?php if ($problem !== ''): ?><p role="alert"><?= escape($problem) ?></p><?php endif; ?>
<p><?= escape($actor['name']) ?></p>
<form method="post"><?= token() ?>
<label>Current password <input type="password" name="currentPassword" required autocomplete="current-password"></label>
<label>New password <input type="password" name="newPassword" minlength="12" maxlength="72" required autocomplete="new-password"></label>
<label>Confirm new password <input type="password" name="confirmPassword" minlength="12" maxlength="72" required autocomplete="new-password"></label>
<button name="action" value="change-password">Change password</button></form>
</main><?php require __DIR__ . '/footer.php'; ?>
