<?php $heading = 'Media · ' . $site['title']; require __DIR__ . '/header.php'; ?>
<header class="bar"><a href="<?= escape(url(['route' => 'admin'])) ?>">Pages</a></header>
<main id="main" class="panel">
<h1>Media</h1>
<?php if ($problem !== ''): ?><p role="alert"><?= escape($problem) ?></p><?php endif; ?>
<form method="post" enctype="multipart/form-data" action="<?= escape(url(['route' => 'media'])) ?>">
<?= token() ?>
<label>Image file <input type="file" name="image" required accept="image/jpeg,image/png,image/gif,image/webp"></label>
<p>Uploaded images are reachable by anyone with the image URL. Hosting limits may further restrict uploads.</p>
<label>Title <input name="title" maxlength="200" required value="<?= escape(field($_POST, 'title')) ?>"></label>
<label>Alternative text <input name="alt" maxlength="500" value="<?= escape(field($_POST, 'alt')) ?>"></label>
<button name="action" value="upload">Upload image</button>
</form>
<?php if ($actor['role'] === 'administrator'): ?>
<details><summary>Upload limits</summary><form method="post"><?= token() ?>
<input type="hidden" name="version" value="<?= escape((string) ($site['mediaUploadLimitVersion'] ?? 0)) ?>">
<?php foreach (Media::LIMIT_LABELS as $kind => $label): ?>
<label><?= escape($label) ?> limit (MiB) <input type="number" name="<?= escape($kind) ?>" min="1" max="5" required value="<?= escape((string) $limits[$kind]) ?>"></label>
<?php endforeach; ?>
<button name="action" value="save-upload-limits">Save upload limits</button></form></details>
<?php else: ?><p><?php foreach (Media::LIMIT_LABELS as $kind => $label): ?><?= escape($label) ?> <?= $limits[$kind] ?> MiB. <?php endforeach; ?></p><?php endif; ?>
<h2>Upload PDF</h2>
<form method="post" enctype="multipart/form-data" action="<?= escape(url(['route' => 'media'])) ?>">
<?= token() ?>
<label>PDF file <input type="file" name="document" required accept="application/pdf,.pdf"></label>
<label>Title <input name="title" maxlength="200" required></label>
<button name="action" value="upload-document">Upload PDF</button>
</form>
<h2>Upload audio</h2>
<form method="post" enctype="multipart/form-data" action="<?= escape(url(['route' => 'media'])) ?>">
<?= token() ?>
<label>Audio file <input type="file" name="audio" required accept="audio/wav,.wav<?= class_exists(finfo::class) ? ',audio/mpeg,.mp3' : '' ?>"></label>
<p><?= class_exists(finfo::class) ? 'Upload MP3 or PCM WAV audio.' : 'Upload PCM WAV audio. MP3 uploads require PHP Fileinfo.' ?></p>
<label>Title <input name="title" maxlength="200" required></label>
<button name="action" value="upload-audio">Upload audio</button>
</form>
<h2>Upload video</h2>
<form method="post" enctype="multipart/form-data" action="<?= escape(url(['route' => 'media'])) ?>">
<?= token() ?>
<label>Video file <input type="file" name="video" required accept="video/webm,.webm<?= class_exists(finfo::class) ? ',video/mp4,.mp4' : '' ?>"></label>
<p><?= class_exists(finfo::class) ? 'Upload MP4 or WebM video.' : 'Upload WebM video. MP4 uploads require PHP Fileinfo.' ?></p>
<label>Title <input name="title" maxlength="200" required></label>
<button name="action" value="upload-video">Upload video</button>
</form>
<h2>Uploaded media</h2>
<form method="get" action="<?= escape(url()) ?>">
<input type="hidden" name="route" value="media">
<label>Search media <input type="search" name="q" value="<?= escape($search) ?>"></label>
<button>Search</button>
</form>
<?php if ($records === []): ?><p><?= $search === '' ? 'No media uploaded.' : 'No matching media.' ?></p><?php endif; ?>
<?php foreach ($records as $asset): ?>
<?php if (in_array($asset['kind'] ?? 'image', ['document', 'audio', 'video'], true)): ?>
<section><h3><?= escape($asset['title']) ?></h3>
<?php if ($asset['kind'] === 'video'): ?><video controls preload="none" aria-label="<?= escape($asset['title']) ?>" src="<?= escape(url(['media' => $asset['id']])) ?>"></video><?php elseif ($asset['kind'] === 'audio'): ?><audio controls preload="none" aria-label="<?= escape($asset['title']) ?>" src="<?= escape(url(['media' => $asset['id']])) ?>"></audio><?php else: ?>
<p><a href="<?= escape(url(['media' => $asset['id']])) ?>">Download PDF</a></p><?php endif; ?>
<label>Widget file URL <input readonly value="<?= escape('?media=' . $asset['id']) ?>"></label>
<details>
<summary>Replace file</summary>
<p>Use the same format. The new file appears wherever this URL is used, including published pages.</p>
<form method="post" enctype="multipart/form-data" action="<?= escape(url(['route' => 'media'])) ?>">
<?= token() ?>
<input type="hidden" name="id" value="<?= escape($asset['id']) ?>">
<input type="hidden" name="version" value="<?= escape(Media::editToken($asset)) ?>">
<label>Replacement file <input type="file" name="replacement" required accept="<?= escape($asset['mime']) ?>"></label>
<button name="action" value="replace-file">Replace file</button>
</form>
</details>
<?php if (isset($usage[$asset['id']]) || isset($layoutUsage[$asset['id']]) || isset($collectionUsage[$asset['id']]) || isset($globalUsage[$asset['id']]) || isset($presetUsage[$asset['id']]) || isset($profileUsage[$asset['id']])): ?><p>Referenced by content or a saved layout.</p><?php else: ?>
<form method="post" action="<?= escape(url(['route' => 'media'])) ?>"><?= token() ?>
<input type="hidden" name="id" value="<?= escape($asset['id']) ?>">
<label><input type="checkbox" name="confirm" value="yes" required> Confirm permanent deletion</label>
<button name="action" value="delete">Delete <?= $asset['kind'] === 'audio' ? 'audio' : ($asset['kind'] === 'video' ? 'video' : 'PDF') ?></button></form><?php endif; ?></section>
<?php continue; endif; ?>
<section>
<h3><?= escape($asset['title']) ?></h3>
<img class="media-thumbnail" src="<?= escape(url(['media' => $asset['id']])) ?>" alt="<?= escape($asset['alt']) ?>" loading="lazy">
<p><?= escape($asset['width'] . ' × ' . $asset['height'] . ' px') ?></p>
<label>Widget image URL <input readonly value="<?= escape('?media=' . $asset['id']) ?>"></label>
<details>
<summary>Edit image details</summary>
<form method="post" action="<?= escape(url(['route' => 'media'])) ?>">
<?= token() ?>
<input type="hidden" name="id" value="<?= escape($asset['id']) ?>">
<input type="hidden" name="version" value="<?= escape(Media::editToken($asset)) ?>">
<label>Title <input name="title" required maxlength="200" value="<?= escape($asset['title']) ?>"></label>
<label>Alternative text <input name="alt" maxlength="500" value="<?= escape($asset['alt']) ?>"></label>
<label>Caption <input name="caption" maxlength="500" value="<?= escape($asset['caption'] ?? '') ?>"></label>
<label>Description <textarea name="description" maxlength="2000" rows="3"><?= escape($asset['description'] ?? '') ?></textarea></label>
<button name="action" value="update-details">Save image details</button>
</form>
</details>
<details>
<summary>Replace image</summary>
<p>The replacement appears wherever this image URL is used.</p>
<form method="post" enctype="multipart/form-data" action="<?= escape(url(['route' => 'media'])) ?>">
<?= token() ?>
<input type="hidden" name="id" value="<?= escape($asset['id']) ?>">
<input type="hidden" name="version" value="<?= escape(Media::editToken($asset)) ?>">
<label>Replacement file <input type="file" name="image" required accept="image/jpeg,image/png,image/gif,image/webp"></label>
<label>Title <input name="title" required maxlength="200" value="<?= escape($asset['title']) ?>"></label>
<label>Alternative text <input name="alt" maxlength="500" value="<?= escape($asset['alt']) ?>"></label>
<button name="action" value="replace">Replace image</button>
</form>
</details>
<?php $pageCount = count($usage[$asset['id']] ?? []); ?>
<?php $layoutCount = count($layoutUsage[$asset['id']] ?? []); ?>
<?php $collectionCount = count($collectionUsage[$asset['id']] ?? []); ?>
<?php $globalCount = isset($globalUsage[$asset['id']]); ?>
<?php $presetCount = isset($presetUsage[$asset['id']]); ?>
<?php $profileCount = isset($profileUsage[$asset['id']]); ?>
<?php if ($pageCount > 0 || $layoutCount > 0 || $collectionCount > 0 || $globalCount || $presetCount || $profileCount): ?>
<?php if ($pageCount > 0): ?><p>In use by <?= $pageCount ?> page<?= $pageCount === 1 ? '' : 's' ?> or their saved revisions.</p><?php endif; ?>
<?php if ($layoutCount > 0): ?><p>In use by <?= $layoutCount ?> reusable layout<?= $layoutCount === 1 ? '' : 's' ?>.</p><?php endif; ?>
<?php if ($globalCount): ?><p>In use by a global block.</p><?php endif; ?>
<?php if ($presetCount): ?><p>In use by a block preset.</p><?php endif; ?>
<?php if ($profileCount): ?><p>In use by an author profile.</p><?php endif; ?>
<?php if ($collectionCount > 0): ?><p>In use by <?= $collectionCount ?> collection entr<?= $collectionCount === 1 ? 'y' : 'ies' ?> or their saved revisions.</p><?php endif; ?>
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
