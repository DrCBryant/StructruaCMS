<?php $heading = 'Users - ' . $site['title']; require __DIR__ . '/header.php'; ?>
<header class="bar"><a href="<?= escape(url(['route' => 'admin'])) ?>">Pages</a></header>
<main id="main" class="panel"><h1>Users</h1>
<?php if ($problem !== ''): ?><p role="alert"><?= escape($problem) ?></p><?php endif; ?>
<h2>Create account</h2><form method="post"><?= token() ?><input type="hidden" name="version" value="<?= escape((string) ($site['usersVersion'] ?? 0)) ?>">
<label>Username <input name="username" minlength="3" maxlength="32" pattern="[a-z][a-z0-9_-]{2,31}" required autocomplete="off"></label>
<label>Role <select name="role"><option value="editor">Editor</option><option value="author">Author</option><option value="viewer">Viewer</option></select></label>
<label>Password <input name="password" type="password" minlength="12" maxlength="72" required autocomplete="new-password"></label>
<button name="action" value="create">Create account</button></form>
<?php foreach ($users as $name => $user): ?><section><h2><?= escape($name) ?></h2>
<form method="post"><?= token() ?><input type="hidden" name="version" value="<?= escape((string) ($site['usersVersion'] ?? 0)) ?>"><input type="hidden" name="username" value="<?= escape($name) ?>">
<label>Role <select name="role"><option value="editor" <?= $user['role'] === 'editor' ? 'selected' : '' ?>>Editor</option><option value="author" <?= $user['role'] === 'author' ? 'selected' : '' ?>>Author</option><option value="viewer" <?= $user['role'] === 'viewer' ? 'selected' : '' ?>>Viewer</option></select></label>
<label>New password (optional) <input name="password" type="password" minlength="12" maxlength="72" autocomplete="new-password"></label>
<button name="action" value="update">Update <?= escape($name) ?></button></form>
<form method="post"><?= token() ?><input type="hidden" name="version" value="<?= escape((string) ($site['usersVersion'] ?? 0)) ?>"><input type="hidden" name="username" value="<?= escape($name) ?>">
<label><input type="checkbox" name="confirm" value="yes"> Confirm account deletion</label><button name="action" value="delete">Delete <?= escape($name) ?></button></form></section><?php endforeach; ?>
</main><?php require __DIR__ . '/footer.php'; ?>
