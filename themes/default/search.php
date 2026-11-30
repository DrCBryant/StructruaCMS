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
<p><?= escape((string) $total) ?> matching pages</p>
<?php if ($results === []): ?><p>No matching pages found.</p><?php else: ?>
<ul><?php foreach ($results as $result): ?><li><a href="<?= escape($result['url']) ?>"><?= escape($result['title']) ?></a></li><?php endforeach; ?></ul>
<?php endif; ?>
<?php if ($pageCount > 1): ?>
<nav aria-label="Search results pages">
<?php if ($pageNumber > 1): ?><a href="<?= escape(url(['search' => $query, 'p' => $pageNumber - 1])) ?>">Previous</a><?php endif; ?>
<span>Page <?= escape((string) $pageNumber) ?> of <?= escape((string) $pageCount) ?></span>
<?php if ($pageNumber < $pageCount): ?><a href="<?= escape(url(['search' => $query, 'p' => $pageNumber + 1])) ?>">Next</a><?php endif; ?>
</nav>
<?php endif; ?>
<?php endif; ?>
</main>
<?php require __DIR__ . '/footer.php'; ?>
