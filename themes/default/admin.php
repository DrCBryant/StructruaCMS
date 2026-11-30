<?php $heading = 'Pages · ' . $site['title']; require __DIR__ . '/header.php'; ?>
<header class="bar">
<strong><?= escape($site['title']) ?></strong>
<a href="<?= escape(url()) ?>">View site</a>
<a href="<?= escape(url(['route' => 'widgets'])) ?>">Widgets</a>
<a href="<?= escape(url(['route' => 'media'])) ?>">Media</a>
<a href="<?= escape(url(['route' => 'redirects'])) ?>">Redirects</a>
<a href="<?= escape(url(['route' => 'backups'])) ?>">Backups</a>
<form method="post" action="<?= escape(url(['route' => 'admin'])) ?>">
<?= token() ?><button name="action" value="logout">Sign out</button>
</form>
</header>
<main id="main" class="workspace">
<aside class="panel">
<h2>Pages</h2>
<p><a href="<?= escape(url(['route' => 'admin'])) ?>">New page</a></p>
<?php
$showTree = function (string $parent = '') use (&$showTree, $children, $records, $id): void {
    if (empty($children[$parent])) {
        return;
    }
    echo '<ul>';
    foreach ($children[$parent] as $key) {
        $label = $records[$key]['draft']['title'] . (($records[$key]['archived'] ?? false) ? ' (archived)' : '');
        echo '<li><a href="' . escape(url(['route' => 'admin', 'id' => $key])) . '"'
            . ($id === $key ? ' aria-current="page"' : '') . '>' . escape($label) . '</a>';
        $showTree($key);
        echo '</li>';
    }
    echo '</ul>';
};
$showTree();
?>
</aside>
<section class="panel">
<h1><?= $record === null ? 'New page' : 'Edit page' ?></h1>
<?php if ($problem !== ''): ?><p role="alert"><?= escape($problem) ?></p><?php endif; ?>
<?php if ($record !== null): ?>
<p><?= ($record['archived'] ?? false) ? 'Archived' : ($record['published'] === null ? 'Draft' : 'Published') ?> · <a href="<?= escape(url(['route' => 'preview', 'id' => $id, 'device' => 'desktop'])) ?>">Preview saved draft</a></p>
<?php endif; ?>
<?php if (!($record['archived'] ?? false)): ?>
<form method="post">
<?= token() ?>
<input type="hidden" name="version" value="<?= escape($formVersion) ?>">
<label>Title <input name="title" required maxlength="200" value="<?= escape($editing['title']) ?>"></label>
<label>URL slug <input name="slug" required maxlength="100" pattern="[a-z0-9]+(?:-[a-z0-9]+)*" value="<?= escape($editing['slug']) ?>"></label>
<label>Parent page
<select name="parent">
<option value="">Top level</option>
<?php foreach ($paths as $key => $path): ?>
<?php if ($key !== $id): ?>
<option value="<?= escape($key) ?>" <?= $editing['parentId'] === $key ? 'selected' : '' ?>><?= escape($path) ?></option>
<?php endif; ?>
<?php endforeach; ?>
</select>
</label>
<label>Sibling order <input type="number" name="position" min="0" max="999999" required value="<?= escape((string) ($editing['position'] ?? 0)) ?>"></label>
<label>Body <textarea name="body" rows="12" maxlength="100000"><?= escape($editing['body']) ?></textarea></label>
<label><span><input type="checkbox" name="navigationVisible" value="yes" <?= ($editing['navigationVisible'] ?? true) ? 'checked' : '' ?>> Show in site navigation</span></label>
<label>Search title <input name="seoTitle" maxlength="200" value="<?= escape($editing['seoTitle'] ?? '') ?>"></label>
<label>Search description <textarea name="seoDescription" maxlength="400" rows="3"><?= escape($editing['seoDescription'] ?? '') ?></textarea></label>
<?php
$layoutJson = json_encode($editing['layout'] ?? ['rows' => []], JSON_THROW_ON_ERROR);
$widgetDefinitions = blockRegistry()->settings();
foreach ($site['disabledWidgets'] ?? [] as $type) {
    if (isset($widgetDefinitions[$type])) {
        $widgetDefinitions[$type]['disabled'] = true;
    }
}
$widgetJson = json_encode($widgetDefinitions, JSON_THROW_ON_ERROR | JSON_UNESCAPED_SLASHES);
?>
<section id="layout-editor" aria-labelledby="layout-heading" data-layout="<?= escape($layoutJson) ?>" data-widgets="<?= escape($widgetJson) ?>" data-media="<?= escape(json_encode($mediaChoices, JSON_THROW_ON_ERROR)) ?>" hidden>
<h2 id="layout-heading">Page layout</h2>
<div class="actions">
<button type="button" data-undo disabled>Undo layout change</button>
<button type="button" data-redo disabled>Redo layout change</button>
<?php if ($record !== null && $problem === ''): ?>
<label><input type="checkbox" data-autosave> Autosave layout to draft</label>
<?php endif; ?>
<span data-layout-status role="status"></span>
</div>
<div class="actions">
<button type="button" data-export-layout>Export layout JSON</button>
<label>Layout JSON file <input type="file" accept=".json,application/json" data-layout-file></label>
<button type="button" data-import-layout disabled>Replace layout from file</button>
<span data-transfer-status role="status"></span>
</div>
<div data-rows></div>
<button type="button" data-add-row>Add row</button>
</section>
<script src="./assets/vendor/sortable-1.15.6.min.js" defer></script>
<script src="./assets/layout-editor.js" defer></script>
<div class="actions">
<button name="action" value="save">Save draft</button>
<button name="action" value="publish">Publish</button>
</div>
</form>
<?php endif; ?>
<?php if ($record !== null): ?>
<form method="post">
<?= token() ?>
<input type="hidden" name="version" value="<?= escape((string) $record['version']) ?>">
<button name="action" value="duplicate">Duplicate saved draft</button>
</form>
<?php if ($record['revisions'] !== [] && !($record['archived'] ?? false)): ?>
<h2>Revision history</h2>
<form method="post">
<?= token() ?>
<input type="hidden" name="version" value="<?= escape((string) $record['version']) ?>">
<label>Revision
<select name="revision">
<?php foreach (array_reverse($record['revisions'], true) as $version => $revision): ?>
<option value="<?= escape((string) $version) ?>"><?= escape($version . ' · ' . $revision['title']) ?></option>
<?php endforeach; ?>
</select>
</label>
<button name="action" value="restore">Restore as draft</button>
</form>
<?php endif; ?>
<?php if ($id === Pages::homepageId($site)): ?>
<p>This is the site homepage.</p>
<?php elseif ($record['published'] !== null): ?>
<form method="post">
<?= token() ?>
<input type="hidden" name="version" value="<?= escape((string) $record['version']) ?>">
<button name="action" value="set-homepage">Make homepage</button>
</form>
<?php endif; ?>
<?php if ($id !== Pages::homepageId($site)): ?>
<h2>Page availability</h2>
<form method="post">
<?= token() ?>
<input type="hidden" name="version" value="<?= escape((string) $record['version']) ?>">
<div class="actions">
<?php if ($record['archived'] ?? false): ?>
<button name="action" value="unarchive">Return to drafts</button>
<?php else: ?>
<button name="action" value="archive">Archive</button>
<?php if ($record['published'] !== null): ?><button name="action" value="unpublish">Unpublish</button><?php endif; ?>
<?php endif; ?>
<label><input type="checkbox" name="confirm" value="yes"> Confirm permanent deletion</label>
<button name="action" value="delete">Delete page</button>
</div>
</form>
<?php endif; ?>
<?php endif; ?>
</section>
</main>
<?php require __DIR__ . '/footer.php'; ?>
