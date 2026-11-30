<?php $heading = 'Search · ' . $site['title']; require __DIR__ . '/header.php'; ?>
<header class="bar"><a href="<?= escape(url()) ?>"><?= escape($site['title']) ?></a></header>
<main id="main" class="panel">
<h1>Search</h1>
<form method="get" action="./index.php">
<label>Search pages <input type="search" name="search" maxlength="200" value="<?= escape($query) ?>"></label>
<button type="submit">Search</button>
</form>
<?php if ($query !== ''): ?>
<h2>Results</h2>
<?php if ($results === []): ?><p>No matching pages found.</p><?php else: ?>
<ul><?php foreach ($results as $result): ?><li><a href="<?= escape($result['url']) ?>"><?= escape($result['title']) ?></a></li><?php endforeach; ?></ul>
<?php endif; ?>
<?php endif; ?>
</main>
<?php require __DIR__ . '/footer.php'; ?>
