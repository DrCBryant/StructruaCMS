<?php $heading = 'Backups · ' . $site['title']; require __DIR__ . '/header.php'; ?>
<header class="bar">
<a href="<?= escape(url(['route' => 'admin'])) ?>">Pages</a>
<a href="<?= escape(url(['route' => 'backups'])) ?>" aria-current="page">Backups</a>
<a href="<?= escape(url()) ?>">View site</a>
</header>
<main id="main" class="panel">
<h1>Back up and restore</h1>
<p>Structura CMS version <?= escape($version === '' ? 'unpackaged build' : $version) ?></p>
<p>Backups contain site settings, pages, revisions, media files, and responsive image variants. The administrator password hash is included so the site can be restored completely. Backups exclude sign-in throttling and active sessions.</p>
<?php if ($restored): ?><p role="status">Backup restored. The current session remains signed in; use the restored administrator password on your next sign-in.</p><?php endif; ?>
<?php if ($problem !== ''): ?><p role="alert"><?= escape($problem) ?></p><?php endif; ?>
<p><a href="<?= escape(url(['route' => 'backup-download'])) ?>">Download a verified site backup (.tar.gz)</a></p>
<h2>Restore a backup</h2>
<p>Restoring replaces the current site settings, pages, revisions, and media. Keep a backup of the current site before proceeding.</p>
<form method="post" enctype="multipart/form-data" action="<?= escape(url(['route' => 'backups'])) ?>">
<?= token() ?>
<label>Backup archive <input type="file" name="backup" accept=".tar.gz,application/gzip" required></label>
<label><span><input type="checkbox" name="confirm" value="yes" required> I understand that restore replaces current site content</span></label>
<button name="action" value="restore">Restore site</button>
</form>
<p>Maximum archive size: 2 GB. The server's <code>upload_max_filesize</code>, <code>post_max_size</code>, and temporary upload storage must allow the file size.</p>
<h2>Verify an update package</h2>
<?php if ($verifiedUpdate !== null): ?>
<p role="status">Verified release <?= escape($verifiedUpdate['version']) ?> for manual installation.</p>
<p>ZIP SHA-256 <code><?= escape($verifiedUpdate['sha256']) ?></code></p>
<h3>Active extension compatibility</h3>
<p>This report compares manifest declarations with the verified release. Test active extensions on a staging copy before updating.</p>
<table>
<thead><tr><th scope="col">Extension</th><th scope="col">Manifest</th><th scope="col">Compatibility</th></tr></thead>
<tbody>
<?php foreach ($verifiedUpdate['extensions'] as $extension): ?>
<tr><th scope="row"><?= escape($extension['type'] . ' ' . $extension['id']) ?></th><td><?= escape($extension['source']) ?></td><td><?= escape($extension['status']) ?></td></tr>
<?php endforeach; ?>
</tbody>
</table>
<p>Keep a pre-update backup before replacing the application files.</p>
<?php endif; ?>
<?php if ($updateAvailable): ?>
<form method="post" enctype="multipart/form-data" action="<?= escape(url(['route' => 'backups'])) ?>">
<?= token() ?>
<label>Release ZIP <input type="file" name="releaseZip" accept=".zip,application/zip" required></label>
<label>Signed release manifest <input type="file" name="releaseManifest" accept=".json,application/json" required></label>
<button name="action" value="verify-update">Verify update</button>
<button name="action" value="pre-update-backup">Verify and download pre-update backup</button>
</form>
<?php else: ?>
<p>Verification requires a packaged installation, a configured release public key, and PHP Sodium and ZIP.</p>
<?php endif; ?>
</main>
<?php require __DIR__ . '/footer.php'; ?>
