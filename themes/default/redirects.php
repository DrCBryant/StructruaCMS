<?php $heading = 'Redirects · ' . $site['title']; require __DIR__ . '/header.php'; ?>
<header class="bar">
<a href="<?= escape(url(['route' => 'admin'])) ?>">Pages</a>
<a href="<?= escape(url()) ?>">View site</a>
<a href="<?= escape(url(['route' => 'redirects'])) ?>" aria-current="page">Redirects</a>
</header>
<main id="main" class="panel">
<h1>Manual redirects</h1>
<p>Send an old local path to a published page. Destinations follow that page if its URL changes.</p>
<?php if ($problem !== ''): ?><p role="alert"><?= escape($problem) ?></p><?php endif; ?>
<h2>Add or update a redirect</h2>
<form method="post" action="<?= escape(url(['route' => 'redirects'])) ?>">
<?= token() ?>
<label>Old path <span>https://example.test/</span><input name="source" required maxlength="500" pattern="[a-z0-9]+(?:-[a-z0-9]+)*(?:/[a-z0-9]+(?:-[a-z0-9]+)*)*" placeholder="old-section/old-page"></label>
<label>Destination page <select name="target" required>
<option value="">Choose a published page</option>
<?php foreach ($paths as $id => $path): ?><option value="<?= escape($id) ?>"><?= escape($path) ?></option><?php endforeach; ?>
</select></label>
<button name="action" value="save-redirect">Save redirect</button>
</form>
<h2>Existing redirects</h2>
<?php if ($redirects === []): ?><p>No manual redirects.</p><?php endif; ?>
<?php foreach ($redirects as $source => $target): ?>
<section>
<h3>/<?= escape($source) ?></h3>
<?php if (isset($pages[$target], $paths[$target]) && $pages[$target]['published'] !== null): ?>
<p>Redirects to /<?= escape($paths[$target]) ?></p>
<?php else: ?><p>Destination is unpublished or unavailable.</p><?php endif; ?>
<form method="post" action="<?= escape(url(['route' => 'redirects'])) ?>">
<?= token() ?>
<input type="hidden" name="source" value="<?= escape($source) ?>">
<button name="action" value="delete-redirect">Remove redirect</button>
</form>
</section>
<?php endforeach; ?>
</main>
<?php require __DIR__ . '/footer.php'; ?>
