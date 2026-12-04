<?php $heading = 'Pages · ' . $site['title']; require __DIR__ . '/header.php'; ?>
<header class="bar">
<strong><?= escape($site['title']) ?></strong>
<details class="admin-menu"><summary>Site administration</summary><nav aria-label="Site administration">
<a href="<?= escape(url()) ?>">View site</a>
<a href="<?= escape(url(['route' => 'account'])) ?>">Account</a>
<?php if ($actor['role'] === 'administrator'): ?>
<a href="<?= escape(url(['route' => 'widgets'])) ?>">Widgets</a>
<a href="<?= escape(url(['route' => 'themes'])) ?>">Themes</a>
<a href="<?= escape(url(['route' => 'plugins'])) ?>">Plugins</a>
<?php if (Users::permitted($actor, 'users', false, '')): ?><a href="<?= escape(url(['route' => 'users'])) ?>">Users</a><?php endif; ?>
<?php endif; ?>
<?php if (in_array($actor['role'], ['administrator', 'editor'], true)): ?><a href="<?= escape(url(['route' => 'global-blocks'])) ?>">Global blocks</a><?php endif; ?>
<?php if (in_array($actor['role'], ['administrator', 'editor'], true)): ?><a href="<?= escape(url(['route' => 'block-presets'])) ?>">Block presets</a><?php endif; ?>
<?php if ($actor['role'] !== 'author'): ?><a href="<?= escape(url(['route' => 'layouts'])) ?>">Layouts</a><?php endif; ?>
<?php if ($actor['role'] === 'administrator'): ?><a href="<?= escape(url(['route' => 'design'])) ?>">Design</a><?php endif; ?>
<?php if ($actor['role'] !== 'author'): ?><a href="<?= escape(url(['route' => 'collections'])) ?>">Collections</a><?php endif; ?>
<?php if ($actor['role'] === 'administrator'): ?><a href="<?= escape(url(['route' => 'submissions'])) ?>">Submissions</a><?php endif; ?>
<?php if ($actor['role'] !== 'author'): ?><a href="<?= escape(url(['route' => 'media'])) ?>">Media</a><?php endif; ?>
<?php if ($actor['role'] === 'administrator'): ?><a href="<?= escape(url(['route' => 'redirects'])) ?>">Redirects</a><?php endif; ?>
<?php if (Users::permitted($actor, 'backups', false, '')): ?><a href="<?= escape(url(['route' => 'backups'])) ?>">Backups</a><?php endif; ?>
<form method="post" action="<?= escape(url(['route' => 'admin'])) ?>">
<?= token() ?><button name="action" value="logout">Sign out</button>
</form></nav></details>
</header>
<?php if (in_array($actor['role'], ['administrator', 'editor'], true)): ?>
<?php $pluginScreens = Plugins::adminScreens($site, $actor); ?>
<?php if ($pluginScreens !== []): ?><nav class="actions" aria-label="Plugin screens">
<?php foreach ($pluginScreens as $key => $pluginScreen): ?>
<a href="<?= escape(url(['route' => 'plugin-screen', 'plugin' => $key])) ?>"><?= escape($pluginScreen['admin']['label']) ?></a>
<?php endforeach; ?>
</nav><?php endif; ?>
<?php endif; ?>
<main id="main" class="workspace">
<?php if ($actor['role'] === 'author'): ?>
<aside class="panel"><h2>My pages</h2><p><a href="<?= escape(url(['route' => 'admin'])) ?>">New page</a></p><ul>
<?php foreach ($records as $key => $item): if (($item['authorId'] ?? null) !== $actor['id']) continue; ?>
<li><a href="<?= escape(url(['route' => 'admin', 'id' => $key])) ?>"><?= escape($item['draft']['title']) ?></a></li><?php endforeach; ?></ul></aside>
<?php else: ?>
<aside class="panel" id="page-tree" data-page-tree data-admin-url="<?= escape(url(['route' => 'admin'] + ($id === null ? [] : ['id' => $id]))) ?>" data-csrf="<?= escape($_SESSION['csrf']) ?>">
<details><summary>Pages</summary>
<p><a href="<?= escape(url(['route' => 'admin'])) ?>">New page</a></p>
<p>Drag pages within a list to reorder. Changes to published navigation take effect immediately; move buttons are also available.</p>
<p data-tree-status role="status" aria-live="polite"></p>
<?php
$treeAction = url(['route' => 'admin'] + ($id === null ? [] : ['id' => $id]));
$showTree = function (string $parent = '') use (&$showTree, $children, $records, $id, $treeAction): void {
    if (empty($children[$parent])) {
        return;
    }
    echo '<ul data-page-list data-parent-id="' . escape($parent) . '">';
    foreach ($children[$parent] as $index => $key) {
        $page = $records[$key];
        $label = $records[$key]['draft']['title'] . (($records[$key]['archived'] ?? false) ? ' (archived)' : '');
        echo '<li data-page-id="' . escape($key) . '" data-page-version="' . escape((string) $page['version']) . '">'
            . '<button class="page-drag-handle" type="button" aria-label="Drag to reorder ' . escape($label) . '" title="Drag to reorder">↕</button> '
            . '<a href="' . escape(url(['route' => 'admin', 'id' => $key])) . '"'
            . ($id === $key ? ' aria-current="page"' : '') . '>' . escape($label) . '</a>';
        echo '<div class="page-move-actions">';
        foreach (['up' => -1, 'down' => 1] as $direction => $offset) {
            $neighbor = $children[$parent][$index + $offset] ?? null;
            echo '<form method="post" action="' . escape($treeAction) . '" data-page-move>'
                . '<input type="hidden" name="csrf" value="' . escape($_SESSION['csrf']) . '">'
                . '<input type="hidden" name="pageId" value="' . escape($key) . '">'
                . '<input type="hidden" name="version" value="' . escape((string) $page['version']) . '">'
                . '<input type="hidden" name="neighborId" value="' . escape($neighbor ?? '') . '">'
                . '<input type="hidden" name="neighborVersion" value="' . escape((string) ($neighbor === null ? '' : $records[$neighbor]['version'])) . '">'
                . '<input type="hidden" name="direction" value="' . escape($direction) . '">'
                . '<button name="action" value="move-page"' . ($neighbor === null ? ' disabled' : '') . ' aria-label="Move ' . escape($label) . ' ' . escape($direction) . '">'
                . ($direction === 'up' ? '↑' : '↓') . '</button></form>';
        }
        echo '</div>';
        $showTree($key);
        echo '</li>';
    }
    echo '</ul>';
};
$showTree();
?>
</details></aside>
<script src="./assets/vendor/sortable-1.15.6.min.js" defer></script>
<script src="./assets/page-tree.js" defer></script>
<?php endif; ?>
<section class="panel">
<?php if (!($record['archived'] ?? false)): ?><div class="actions draft-actions">
<button form="page-draft" name="action" value="save">Save draft</button>
<?php if ($actor['role'] !== 'author'): ?><button form="page-draft" name="action" value="publish">Publish</button><?php endif; ?>
</div><?php endif; ?>
<h1><?= $record === null ? 'New page' : 'Edit page · ' . escape($editing['title']) ?></h1>
<?php if ($problem !== ''): ?><p role="alert"><?= escape($problem) ?></p><?php endif; ?>
<?php if ($record !== null): ?>
<p><?= ($record['archived'] ?? false) ? 'Archived' : ($record['published'] === null ? 'Draft' : 'Published') ?> · <a href="<?= escape(url(['route' => 'preview', 'id' => $id, 'device' => 'desktop'])) ?>">Preview saved draft</a></p>
<?php if (isset($record['publishAt'])): ?>
<p data-publication-schedule><?= $record['publishAt'] <= time() ? 'Awaiting scheduled publication since' : 'Scheduled for' ?>
<time datetime="<?= gmdate('Y-m-d\TH:i:s\Z', $record['publishAt']) ?>"><?= gmdate('Y-m-d H:i', $record['publishAt']) ?> UTC</time></p>
<?php endif; ?>
<?php endif; ?>
<?php if (!($record['archived'] ?? false)): ?>
<form id="page-draft" method="post">
<?= token() ?>
<input type="hidden" name="version" value="<?= escape($formVersion) ?>">
<details class="page-options"><summary>Page Settings</summary>
<label>Title <input name="title" required maxlength="200" value="<?= escape($editing['title']) ?>"></label>
<label>URL slug <input name="slug" required maxlength="100" pattern="[a-z0-9]+(?:-[a-z0-9]+)*" value="<?= escape($editing['slug']) ?>"></label>
<label>Parent page
<select name="parent">
<option value="">Top level</option>
<?php foreach ($parentPaths as $key => $path): ?>
<?php if ($key !== $id): ?>
<option value="<?= escape($key) ?>" <?= $editing['parentId'] === $key ? 'selected' : '' ?>><?= escape($path) ?></option>
<?php endif; ?>
<?php endforeach; ?>
</select>
</label>
<label>Sibling order <input type="number" name="position" min="0" max="999999" required value="<?= escape((string) ($editing['position'] ?? 0)) ?>"></label>
<label>Body <textarea name="body" rows="12" maxlength="100000"><?= escape($editing['body']) ?></textarea></label>
<label>Page template <select name="template">
<?php foreach (Themes::pageChoices($site, $editing['template'] ?? null) as $value => $label): ?>
<option value="<?= escape($value) ?>" <?= ($editing['template'] ?? 'default') === $value ? 'selected' : '' ?>><?= escape($label) ?></option>
<?php endforeach; ?>
</select></label>
<label><span><input type="checkbox" name="navigationVisible" value="yes" <?= ($editing['navigationVisible'] ?? true) ? 'checked' : '' ?>> Show in site navigation</span></label>
</details>
<details class="page-options"><summary>SEO</summary>
<label>Search title <input name="seoTitle" maxlength="200" value="<?= escape($editing['seoTitle'] ?? '') ?>"></label>
<label>Canonical URL (optional) <input name="canonical" type="url" maxlength="2048" value="<?= escape($editing['canonical'] ?? '') ?>"></label>
<label>Social sharing image URL (optional) <input name="sharingImage" type="url" maxlength="2048" value="<?= escape($editing['sharingImage'] ?? '') ?>"></label>
<label>Search indexing <select name="indexing">
<option value="allow">Allow indexing</option>
<option value="exclude" <?= ($editing['indexing'] ?? 'allow') === 'exclude' ? 'selected' : '' ?>>Ask search engines to exclude this page</option>
</select></label>
<label>Search description <textarea name="seoDescription" maxlength="400" rows="3"><?= escape($editing['seoDescription'] ?? '') ?></textarea></label>
</details>
<?php
$layoutJson = json_encode($editing['layout'] ?? ['rows' => []], JSON_THROW_ON_ERROR);
$widgetDefinitions = blockRegistry($site)->settings();
if ($actor['role'] === 'author') unset($widgetDefinitions['core/global-block']);
foreach ($site['disabledWidgets'] ?? [] as $type) {
    if (isset($widgetDefinitions[$type])) {
        $widgetDefinitions[$type]['disabled'] = true;
    }
}
foreach ($site['favoriteWidgets'] ?? [] as $type) {
    if (isset($widgetDefinitions[$type])) {
        $widgetDefinitions[$type]['favorite'] = true;
    }
}
$widgetJson = json_encode($widgetDefinitions, JSON_THROW_ON_ERROR | JSON_UNESCAPED_SLASHES);
$presetChoices = [];
if (in_array($actor['role'], ['administrator', 'editor'], true)) {
    SavedWidgets::validate($site['blockPresets'] ?? [], $site['blockPresetsVersion'] ?? 0);
    foreach ($site['blockPresets'] ?? [] as $presetId => $preset) $presetChoices[] = ['id' => $presetId, 'title' => $preset['title']];
}
?>
<section id="layout-editor" aria-labelledby="layout-heading" data-layout="<?= escape($layoutJson) ?>" data-max-embedded-depth="<?= Layout::MAX_EMBEDDED_DEPTH ?>" data-widgets="<?= escape($widgetJson) ?>" data-media="<?= escape(json_encode($mediaChoices, JSON_THROW_ON_ERROR)) ?>" data-presets="<?= escape(json_encode($presetChoices, JSON_THROW_ON_ERROR)) ?>" hidden>
<h2 id="layout-heading">Page Builder</h2>
<div class="canvas-toolbar">
<button type="button" data-toolbar-widget>Add Widget</button>
<details><summary>Add Row</summary><button type="button" data-add-row>Add row</button></details>
<details><summary>History</summary><span class="actions" data-builder-history></span></details>
<button type="button" data-open-live>Live Editor</button>
<button type="button" data-responsive-preview>Responsive Preview</button>
<div class="actions">
<?php if ($record !== null && $problem === ''): ?>
<label><input type="checkbox" data-autosave> Autosave layout to draft</label>
<?php endif; ?>
<span data-layout-status role="status"></span>
</div>
<details><summary>Layout files</summary><div class="actions">
<button type="button" data-export-layout>Export layout JSON</button>
<label>Layout JSON file <input type="file" accept=".json,application/json" data-layout-file></label>
<button type="button" data-import-layout disabled>Replace layout from file</button>
<span data-transfer-status role="status"></span>
</div>
</details>
<details><summary>Prebuilt Layouts</summary>
<?php ReusableLayouts::validate($site['reusableLayouts'] ?? [], $site['layoutLibraryVersion'] ?? 0); ?>
<?php if ($actor['role'] !== 'author' && ($site['reusableLayouts'] ?? []) !== []): ?><div class="actions"><label>Reusable layout <select data-reusable-layout><?php foreach ($site['reusableLayouts'] as $layoutId => $item): ?><option value="<?= escape($layoutId) ?>"><?= escape($item['title']) ?></option><?php endforeach; ?></select></label><button type="button" data-apply-reusable>Replace with reusable layout</button><button type="button" data-insert-row-preset>Insert saved row</button><span data-reusable-status role="status"></span></div><?php endif; ?>
<?php if (empty($site['reusableLayouts'])): ?><p>No saved layouts yet.</p><?php endif; ?></details>
</div>
<details data-live-preview>
<summary>Live preview</summary>
<label>Preview width <select data-preview-width><option value="desktop">Desktop</option><option value="tablet">Tablet</option><option value="mobile">Phone</option></select></label>
<div class="preview-scroll"><iframe class="preview-frame preview-desktop" name="structura-live-preview" title="Live layout preview" sandbox="allow-scripts"></iframe></div>
</details>
<div data-rows></div>
<button type="button" class="canvas-end-row">+ Add row</button>
</section>
<script type="module" src="./assets/layout-editor.js"></script>

</form>
<?php endif; ?>
<?php if ($record !== null && $actor['role'] !== 'author'): ?>
<details class="page-options"><summary>Publishing and Revisions</summary>
<?php if (!($record['archived'] ?? false)): ?>
<h2>Scheduled publication</h2>
<form method="post"><?= token() ?>
<input type="hidden" name="version" value="<?= escape((string) $record['version']) ?>">
<label>Publication date and time (UTC) <input type="datetime-local" name="publishAt" required></label>
<p>Schedules apply to the saved draft. Changing the draft clears its schedule.</p>
<button name="action" value="schedule">Schedule saved draft</button>
<?php if (isset($record['publishAt'])): ?>
<button name="action" value="cancel-schedule" data-publication-schedule formnovalidate>Cancel publication schedule</button>
<?php endif; ?>
</form>
<?php endif; ?>
<form method="post"><input type="hidden" name="version" value="<?= escape((string) $record['version']) ?>"><?= token() ?>
<label>Page author <select name="authorId"><option value="">Unassigned</option>
<?php foreach ($site['users'] ?? [] as $username => $account): if ($account['role'] !== 'author') continue; ?>
<option value="<?= escape($account['id']) ?>" <?= ($record['authorId'] ?? '') === $account['id'] ? 'selected' : '' ?>><?= escape($username) ?></option><?php endforeach; ?>
<?php if (isset($record['authorId']) && !array_filter($site['users'] ?? [], static fn (array $account): bool => $account['role'] === 'author' && $account['id'] === $record['authorId'])): ?><option value="" selected>Unavailable author</option><?php endif; ?>
</select></label><button name="action" value="assign-author">Assign author</button></form>
<form method="post" action="<?= escape(url(['route' => 'layouts'])) ?>"><?= token() ?>
<input type="hidden" name="page" value="<?= escape($id) ?>"><input type="hidden" name="pageVersion" value="<?= escape((string) $record['version']) ?>"><input type="hidden" name="libraryVersion" value="<?= escape((string) ($site['layoutLibraryVersion'] ?? 0)) ?>">
<label>Reusable layout name <input name="title" maxlength="200" required></label><label>Saved draft rows <select name="row"><option value="">Entire layout</option><?php foreach ($record['draft']['layout']['rows'] as $index => $savedRow): ?><option value="<?= escape($savedRow['id']) ?>">Row <?= $index + 1 ?></option><?php endforeach; ?></select></label><button name="action" value="save">Save draft layout to library</button></form>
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
<?php if ($actor['role'] === 'administrator'): ?>
<?php if ($record['published'] !== null): ?>
<form method="post">
<?= token() ?><input type="hidden" name="version" value="<?= escape((string) $record['version']) ?>">
<?php if (($site['notFoundId'] ?? null) === $id): ?>
<button name="action" value="clear-404">Restore standard 404 response</button>
<?php else: ?>
<button name="action" value="set-404">Use for missing pages (404)</button>
<?php endif; ?>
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
</details>
<?php endif; ?>
</section>
</main>
<?php require __DIR__ . '/footer.php'; ?>
