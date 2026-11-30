<?php $heading = 'Media · ' . $site['title']; require __DIR__ . '/header.php'; ?>
<header class="bar"><a href="<?= escape(url(['route' => 'admin'])) ?>">Pages</a></header>
<main id="main" class="panel">
<h1>Media</h1>
<?php if ($problem !== ''): ?><p role="alert"><?= escape($problem) ?></p><?php endif; ?>
<form method="post" enctype="multipart/form-data" action="<?= escape(url(['route' => 'media'])) ?>">
<?= token() ?>
<label>Image file <input type="file" name="image" required accept="image/jpeg,image/png,image/gif,image/webp"></label>
<p>Uploaded images are reachable by anyone with the image URL. Maximum file size is 5 MB, subject to hosting limits.</p>
<label>Title <input name="title" maxlength="200" required value="<?= escape(field($_POST, 'title')) ?>"></label>
<label>Alternative text <input name="alt" maxlength="500" value="<?= escape(field($_POST, 'alt')) ?>"></label>
<button name="action" value="upload">Upload image</button>
</form>
<h2>Uploaded images</h2>
<?php if ($records === []): ?><p>No images uploaded.</p><?php endif; ?>
<?php foreach ($records as $asset): ?>
<section>
<h3><?= escape($asset['title']) ?></h3>
<img class="media-thumbnail" src="<?= escape(url(['media' => $asset['id']])) ?>" alt="<?= escape($asset['alt']) ?>" loading="lazy">
<p><?= escape($asset['width'] . ' × ' . $asset['height'] . ' px') ?></p>
<label>Widget image URL <input readonly value="<?= escape('?media=' . $asset['id']) ?>"></label>
<?php $pageCount = count($usage[$asset['id']] ?? []); ?>
<?php if ($pageCount > 0): ?>
<p>In use by <?= $pageCount ?> page<?= $pageCount === 1 ? '' : 's' ?> or their saved revisions.</p>
<?php else: ?>
<form method="post" action="<?= escape(url(['route' => 'media'])) ?>">
<?= token() ?>
<input type="hidden" name="id" value="<?= escape($asset['id']) ?>">
<label><span><input type="checkbox" name="confirm" value="yes" required> Confirm permanent deletion</span></label>
<button name="action" value="delete">Delete image</button>
</form>
<?php endif; ?>
</section>
<?php endforeach; ?>
</main>
<?php require __DIR__ . '/footer.php'; ?>
