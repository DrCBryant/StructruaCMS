<?php $heading = 'Widgets · ' . $site['title']; require __DIR__ . '/header.php'; ?>
<header class="bar">
<a href="<?= escape(url(['route' => 'admin'])) ?>">Pages</a>
<a href="<?= escape(url()) ?>">View site</a>
</header>
<main id="main" class="panel">
<h1>Widgets</h1>
<p>Disabling a widget hides it from the inserter. Existing instances stay editable and continue to render.</p>
<?php if ($problem !== ''): ?><p role="alert"><?= escape($problem) ?></p><?php endif; ?>
<form method="get" action="<?= escape(url()) ?>">
<input type="hidden" name="route" value="widgets">
<label>Search widgets <input type="search" name="q" value="<?= escape($search) ?>"></label>
<button>Search</button>
</form>
<?php if ($widgets === []): ?><p>No matching widgets.</p><?php endif; ?>
<?php foreach ($widgets as $type => $widget): ?>
<?php
$disabled = in_array($type, $site['disabledWidgets'] ?? [], true);
$favorite = in_array($type, $site['favoriteWidgets'] ?? [], true);
$drafts = $usage[$type]['draft'] ?? 0;
$published = $usage[$type]['published'] ?? 0;
?>
<section>
<h2><?= escape($widget['title']) ?></h2>
<p><?= escape($widget['category']) ?> · Version <?= escape((string) $widget['version']) ?> · <?= $disabled ? 'Disabled' : 'Enabled' ?></p>
<?php if ($drafts + $published > 0): ?>
<p>In use: <?= $drafts ?> draft instances and <?= $published ?> published instances.</p>
<?php endif; ?>
<form method="post" action="<?= escape(url(['route' => 'widgets'])) ?>">
<?= token() ?>
<input type="hidden" name="widget" value="<?= escape($type) ?>">
<button name="action" value="<?= $disabled ? 'enable' : 'disable' ?>"><?= $disabled ? 'Enable' : 'Disable' ?> <?= escape($widget['title']) ?></button>
</form>
<form method="post" action="<?= escape(url(['route' => 'widgets'])) ?>">
<?= token() ?>
<input type="hidden" name="widget" value="<?= escape($type) ?>">
<button name="action" value="<?= $favorite ? 'unfavorite' : 'favorite' ?>"><?= $favorite ? 'Remove favorite' : 'Favorite' ?> <?= escape($widget['title']) ?></button>
</form>
</section>
<?php endforeach; ?>
</main>
<?php require __DIR__ . '/footer.php'; ?>
