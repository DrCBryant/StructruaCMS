<?php $heading = $screen['admin']['label'] . ' - ' . $site['title']; require __DIR__ . '/header.php'; ?>
<header class="bar"><a href="<?= escape(url(['route' => 'admin'])) ?>">Pages</a></header>
<main id="main" class="panel">
<h1><?= escape($screen['admin']['label']) ?></h1>
<?= $markup ?>
</main>
<?php require __DIR__ . '/footer.php'; ?>
