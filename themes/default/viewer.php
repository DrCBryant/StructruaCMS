<?php $heading = 'Pages - ' . $site['title']; require __DIR__ . '/header.php'; ?>
<header class="bar"><strong><?= escape($site['title']) ?></strong><a href="<?= escape(url()) ?>">View site</a>
<form method="post" action="<?= escape(url(['route' => 'admin'])) ?>"><?= token() ?><button name="action" value="logout">Sign out</button></form></header>
<main id="main" class="panel"><h1>Pages</h1><ul>
<?php foreach ($paths as $id => $path): ?><li><?= escape($records[$id]['draft']['title']) ?> - <a href="<?= escape(url(['route' => 'preview', 'id' => $id])) ?>">Preview <?= escape($records[$id]['draft']['title']) ?></a></li><?php endforeach; ?>
</ul></main><?php require __DIR__ . '/footer.php'; ?>
