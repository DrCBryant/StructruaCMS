<?php $heading = 'Account - ' . $site['title']; require __DIR__ . '/header.php'; ?>
<header class="bar"><a href="<?= escape(url(['route' => 'admin'])) ?>">Pages</a></header>
<main id="main" class="panel"><h1>Account</h1>
<?php if ($problem !== ''): ?><p role="alert"><?= escape($problem) ?></p><?php endif; ?>
<p><?= escape($actor['name']) ?></p>
<?php if ($actor['role'] === 'author'): $account = $site['users'][$actor['name']]; $profile = $account['profile'] ?? ['public' => false, 'displayName' => '', 'bio' => '', 'website' => '', 'avatar' => '']; ?>
<h2>Author profile</h2><form method="post"><?= token() ?><input type="hidden" name="profileVersion" value="<?= escape((string) ($account['profileVersion'] ?? 0)) ?>">
<label>Display name <input name="displayName" maxlength="200" value="<?= escape($profile['displayName']) ?>"></label>
<label>Biography <textarea name="bio" maxlength="4000"><?= escape($profile['bio']) ?></textarea></label>
<label>Website <input name="website" type="url" maxlength="2048" value="<?= escape($profile['website']) ?>"></label>
<label>Avatar image URL <input name="avatar" maxlength="39" value="<?= escape($profile['avatar']) ?>"></label>
<label><input type="checkbox" name="public" value="yes" <?= $profile['public'] ? 'checked' : '' ?>> Make author profile public</label>
<button name="action" value="save-profile">Save author profile</button></form><?php endif; ?>
<form method="post"><?= token() ?>
<label>Current password <input type="password" name="currentPassword" required autocomplete="current-password"></label>
<label>New password <input type="password" name="newPassword" minlength="12" maxlength="72" required autocomplete="new-password"></label>
<label>Confirm new password <input type="password" name="confirmPassword" minlength="12" maxlength="72" required autocomplete="new-password"></label>
<button name="action" value="change-password">Change password</button></form>
<?php if (($actor['owner'] ?? false) === true): ?>
<h2>Owner recovery</h2>
<p>Save a one-time recovery code offline. Creating a new code, changing the owner password or restoring a backup invalidates the previous code.</p>
<?php if ($recoveryCode !== ''): ?><p role="status">Recovery code <code><?= escape($recoveryCode) ?></code></p><?php endif; ?>
<form method="post"><?= token() ?>
<label>Current owner password <input type="password" name="currentPassword" required autocomplete="current-password"></label>
<button name="action" value="create-recovery-code">Create recovery code</button>
</form>
<?php endif; ?>
</main><?php require __DIR__ . '/footer.php'; ?>
