<?php $heading = 'Collections · ' . $site['title']; require __DIR__ . '/header.php'; ?>
<header class="bar"><a href="<?= escape(url(['route' => 'admin'])) ?>">Pages</a><strong>Collections</strong></header>
<main id="main" class="panel">
<h1>Collections</h1>
<?php if ($problem !== ''): ?><p role="alert"><?= escape($problem) ?></p><?php endif; ?>
<ul><?php foreach ($visibleCollections as $key => $item): ?><li><a href="<?= escape(url(['route' => 'collections', 'collection' => $key])) ?>"><?= escape($item['title']) ?></a></li><?php endforeach; ?></ul>
<form method="post" action="<?= escape(url(['route' => 'collections'])) ?>"><?= token() ?>
<label>Collection name <input name="title" maxlength="200" required></label>
<label>Collection slug <input name="slug" maxlength="80" pattern="[a-z0-9]+(?:-[a-z0-9]+)*" required></label>
<button name="action" value="create">Create collection</button></form>
<?php if ($collection !== null): ?>
<h2><?= escape($collection['title']) ?></h2>
<?php if ($currentActor['role'] === 'administrator'): ?>
<details><summary>Editor access</summary><form method="post"><?= token() ?>
<input type="hidden" name="version" value="<?= escape((string) $collection['version']) ?>">
<label>Who can edit <select name="editorScope"><option value="all">All editors</option><option value="selected"<?= isset($collection['editorIds']) ? ' selected' : '' ?>>Selected editors</option></select></label>
<?php foreach ($site['users'] ?? [] as $name => $account): if ($account['role'] !== 'editor') continue; ?>
<label><input type="checkbox" name="editors[]" value="<?= escape($account['id']) ?>"<?= in_array($account['id'], $collection['editorIds'] ?? [], true) ? ' checked' : '' ?>> <?= escape($name) ?></label>
<?php endforeach; ?>
<button name="action" value="set-collection-editors">Save editor access</button></form></details>
<?php endif; ?>
<form method="post"><?= token() ?><input type="hidden" name="version" value="<?= escape((string) $collection['version']) ?>">
<label>Collection name <input name="title" maxlength="200" required value="<?= escape($collection['title']) ?>"></label>
<button name="action" value="rename-collection">Rename collection</button></form>
<form method="post"><?= token() ?><input type="hidden" name="version" value="<?= escape((string) $collection['version']) ?>">
<label><input type="checkbox" name="confirm" value="yes"> Confirm collection deletion</label>
<button name="action" value="delete-collection">Delete empty collection</button></form>
<form method="post"><?= token() ?><input type="hidden" name="version" value="<?= escape((string) $collection['version']) ?>">
<label>Entries per archive page <input type="number" name="archivePageSize" min="1" max="50" required value="<?= escape((string) ($collection['archivePageSize'] ?? 20)) ?>"></label>
<button name="action" value="set-archive-size">Save page size</button></form>
<h3>Entry template</h3>
<form method="post"><?= token() ?><input type="hidden" name="version" value="<?= escape((string) $collection['version']) ?>">
<input type="hidden" name="libraryVersion" value="<?= escape((string) ($site['layoutLibraryVersion'] ?? 0)) ?>">
<label>Entry template <select aria-label="Entry template" name="layoutId"><option value="">Default</option><?php foreach ($site['reusableLayouts'] ?? [] as $id => $item): ?><option value="<?= escape($id) ?>" <?= ($collection['entryLayout'] ?? '') === $id ? 'selected' : '' ?>><?= escape($item['title']) ?></option><?php endforeach; ?></select></label>
<button name="action" value="set-entry-layout">Set entry template</button></form>
<h3>Categories</h3>
<?php $categoryLabels = Collections::categoryLabels($collection); ?>
<?php foreach ($collection['categories'] ?? [] as $key => $label): ?>
<section><h4><?= escape($categoryLabels[$key]) ?> (<?= escape($key) ?>)</h4>
<form method="post"><?= token() ?><input type="hidden" name="version" value="<?= escape((string) $collection['version']) ?>"><input type="hidden" name="categoryKey" value="<?= escape($key) ?>">
<label>Rename <?= escape($label) ?> <input name="categoryLabel" maxlength="200" required value="<?= escape($label) ?>"></label>
<button name="action" value="rename-category">Rename category</button></form>
<form method="post"><?= token() ?><input type="hidden" name="version" value="<?= escape((string) $collection['version']) ?>"><input type="hidden" name="categoryKey" value="<?= escape($key) ?>">
<label>Parent category <select name="categoryParent"><option value="">None</option>
<?php foreach ($categoryLabels as $parent => $path): if ($parent === $key) continue; ?>
<option value="<?= escape($parent) ?>"<?= ($collection['categoryParents'][$key] ?? '') === $parent ? ' selected' : '' ?>><?= escape($path) ?></option>
<?php endforeach; ?></select></label><button name="action" value="move-category">Move category</button></form>
<form method="post"><?= token() ?><input type="hidden" name="version" value="<?= escape((string) $collection['version']) ?>"><input type="hidden" name="categoryKey" value="<?= escape($key) ?>">
<label><input type="checkbox" name="confirm" value="yes"> Confirm category deletion</label><button name="action" value="delete-category">Delete category</button></form></section>
<?php endforeach; ?>
<form method="post"><?= token() ?><input type="hidden" name="version" value="<?= escape((string) $collection['version']) ?>">
<label>Category name <input name="categoryLabel" maxlength="200" required></label>
<label>Category slug <input name="categoryKey" maxlength="64" pattern="[a-z][a-z0-9]*(?:-[a-z0-9]+)*" required></label>
<button name="action" value="add-category">Add category</button></form>
<h3>Fields</h3>
<?php $scalarTypes = Collections::scalarFieldTypes(); ?>
<?php foreach ($collection['fields'] ?? [] as $key => $definition): ?>
<form method="post"><?= token() ?><input type="hidden" name="version" value="<?= escape((string) $collection['version']) ?>"><input type="hidden" name="fieldKey" value="<?= escape($key) ?>">
<label>Rename <?= escape($definition['label']) ?> <input name="fieldLabel" maxlength="200" required value="<?= escape($definition['label']) ?>"></label>
<span><?= escape($key) ?>, <?= escape($definition['type']) ?></span> <button name="action" value="rename-field">Rename field</button></form>
<form method="post"><?= token() ?><input type="hidden" name="version" value="<?= escape((string) $collection['version']) ?>"><input type="hidden" name="fieldKey" value="<?= escape($key) ?>">
<label><input type="checkbox" name="confirm" value="yes" required> Confirm removal of <?= escape($definition['label']) ?></label>
<button name="action" value="delete-field">Remove field</button></form>
<?php if (isset($scalarTypes[$definition['type']])): ?>
<details><summary>Change type of <?= escape($definition['label']) ?></summary>
<form method="post"><?= token() ?><input type="hidden" name="version" value="<?= escape((string) $collection['version']) ?>"><input type="hidden" name="fieldKey" value="<?= escape($key) ?>">
<label>New type <select name="fieldType" required><option value="">Choose type</option>
<?php foreach ($scalarTypes as $type => $label): if ($type === $definition['type']) continue; ?>
<option value="<?= escape($type) ?>"><?= escape($label) ?></option><?php endforeach; ?></select></label>
<label><input type="checkbox" name="confirm" value="yes" required> Confirm type change</label>
<button name="action" value="change-field-type">Change field type</button></form>
</details><?php endif; ?>
<?php endforeach; ?>
<form method="post"><?= token() ?><input type="hidden" name="version" value="<?= escape((string) $collection['version']) ?>">
<label>Field label <input name="fieldLabel" maxlength="200" required></label>
<label>Field key <input name="fieldKey" maxlength="64" pattern="[a-z][a-z0-9_-]*" required></label>
<label>Field type <select name="fieldType"><?php foreach (Collections::FIELD_TYPES as $type => $label): ?><option value="<?= escape($type) ?>"><?= escape($label) ?></option><?php endforeach; ?>
<?php foreach (Plugins::collectionFields($site) as $type => $field): ?><option value="<?= escape($type) ?>"><?= escape($field['label']) ?></option><?php endforeach; ?></select></label>
<label>Relationship collection <select name="fieldTarget"><option value="">Select collection</option><?php foreach ($visibleCollections as $targetSlug => $target): ?><option value="<?= escape((string) $targetSlug) ?>"><?= escape($target['title']) ?></option><?php endforeach; ?></select></label>
<button name="action" value="add-field">Add field</button></form>
<?php
$renderFields = static function (array $fields, array $values) use ($collections, $media): void {
    foreach ($fields as $key => $definition) {
        $name = 'fields[' . $key . ']';
        $value = $values[$key] ?? '';
        echo '<label>' . escape($definition['label']) . ' ';
        if ($definition['type'] === 'image') {
            echo '<select aria-label="' . escape($definition['label']) . '" name="' . escape($name) . '"><option value="">None</option>';
            foreach ($media as $asset) {
                if (($asset['kind'] ?? 'image') !== 'image') continue;
                $source = '?media=' . $asset['id'];
                echo '<option value="' . escape($source) . '"' . ($value === $source ? ' selected' : '') . '>' . escape($asset['title']) . '</option>';
            }
            echo '</select>';
        } elseif ($definition['type'] === 'relationship') {
            echo '<select aria-label="' . escape($definition['label']) . '" name="' . escape($name) . '"><option value="">None</option>';
            foreach ($collections[$definition['target']]['entries'] as $id => $target) {
                echo '<option value="' . escape($id) . '"' . ($value === $id ? ' selected' : '') . '>'
                    . escape($target['draft']['title']) . ($target['published'] === null ? ' (draft)' : '') . '</option>';
            }
            if ($value !== '' && !isset($collections[$definition['target']]['entries'][$value])) {
                echo '<option value="' . escape($value) . '" selected>Existing restricted entry</option>';
            }
            echo '</select>';
        } elseif ($definition['type'] === 'boolean' || isset($definition['options'])) {
            echo '<select aria-label="' . escape($definition['label']) . '" name="' . escape($name) . '">';
            foreach (['' => 'Not set'] + ($definition['options'] ?? ['yes' => 'Yes', 'no' => 'No']) as $option => $label) {
                echo '<option value="' . escape($option) . '"' . ($value === $option ? ' selected' : '') . '>' . escape($label) . '</option>';
            }
            echo '</select>';
        } elseif ($definition['type'] === 'textarea') {
            echo '<textarea name="' . escape($name) . '" maxlength="10000">' . escape($value) . '</textarea>';
        } else {
            $type = $definition['type'];
            $inputType = in_array($type, ['date', 'number'], true) ? $type : 'text';
            $options = $type === 'number' ? ' step="any"' : ($type === 'url' ? ' inputmode="url" maxlength="2048"' : ' maxlength="1000"');
            echo '<input type="' . $inputType . '" name="' . escape($name) . '"' . $options . ' value="' . escape($value) . '">';
        }
        echo '</label>';
    }
};
?>
<?php
$renderCategories = static function (array $categories, array $assigned, int $version): void {
    echo '<input type="hidden" name="categoryVersion" value="' . $version . '">';
    if ($categories === []) return;
    echo '<fieldset><legend>Categories</legend>';
    foreach ($categories as $key => $label) {
        echo '<label><input type="checkbox" name="categories[]" value="' . escape($key) . '"'
            . (in_array($key, $assigned, true) ? ' checked' : '') . '> ' . escape($label) . '</label>';
    }
    echo '</fieldset>';
};
?>
<?php foreach ($collection['entries'] as $id => $entry): ?>
<p><a href="<?= escape(url(['route' => 'collection-preview', 'collection' => $slug, 'entry' => $id])) ?>">Preview saved draft</a></p>
<form method="post"><?= token() ?><input type="hidden" name="id" value="<?= escape($id) ?>"><input type="hidden" name="version" value="<?= escape((string) $entry['version']) ?>">
<label>Entry title <input name="title" maxlength="200" required value="<?= escape($entry['draft']['title']) ?>"></label>
<label>Entry content <textarea name="body" maxlength="100000"><?= escape($entry['draft']['body']) ?></textarea></label>
<input type="hidden" name="fieldVersion" value="<?= escape((string) ($collection['fieldVersion'] ?? count($collection['fields'] ?? []))) ?>"><?php $renderFields($collection['fields'] ?? [], $entry['draft']['fields'] ?? []); ?><?php $renderCategories($categoryLabels, $entry['draft']['categories'] ?? [], $collection['categoryVersion'] ?? count($collection['categories'] ?? [])); ?>
<span><?= $entry['published'] === null ? 'Draft' : 'Published' ?></span><button name="action" value="save-entry">Save draft</button><button name="action" value="publish-entry">Publish</button></form>
<?php if (!empty($entry['revisions'])): ?>
<form method="post"><?= token() ?><input type="hidden" name="id" value="<?= escape($id) ?>"><input type="hidden" name="version" value="<?= escape((string) $entry['version']) ?>">
<label>Revision <select name="revision"><?php foreach (array_reverse($entry['revisions'], true) as $revision => $snapshot): ?><option value="<?= escape((string) $revision) ?>"><?= escape($revision . ' · ' . $snapshot['title']) ?></option><?php endforeach; ?></select></label>
<button name="action" value="restore-entry">Restore as draft</button></form>
<?php endif; ?>
<form method="post"><?= token() ?><input type="hidden" name="id" value="<?= escape($id) ?>"><input type="hidden" name="version" value="<?= escape((string) $entry['version']) ?>">
<?php if ($entry['published'] !== null): ?><button name="action" value="unpublish-entry">Unpublish</button><?php endif; ?>
<label><input type="checkbox" name="confirm" value="yes"> Confirm permanent deletion</label>
<button name="action" value="delete-entry">Delete entry</button></form>
<?php endforeach; ?>
<h3>New entry</h3><form method="post"><?= token() ?><input type="hidden" name="version" value="0">
<label>Entry title <input name="title" maxlength="200" required></label><label>Entry content <textarea name="body" maxlength="100000"></textarea></label>
<input type="hidden" name="fieldVersion" value="<?= escape((string) ($collection['fieldVersion'] ?? count($collection['fields'] ?? []))) ?>"><?php $renderFields($collection['fields'] ?? [], []); ?><?php $renderCategories($categoryLabels, [], $collection['categoryVersion'] ?? count($collection['categories'] ?? [])); ?>
<button name="action" value="save-entry">Save draft</button><button name="action" value="publish-entry">Publish</button></form>
<?php endif; ?>
</main><?php require __DIR__ . '/footer.php'; ?>
