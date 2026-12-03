<?php
declare(strict_types=1);

$slug = field($_GET, 'collection');
if ($post) {
    try {
        $store->locked(function () use ($store, $slug, $action): void {
            $site = $store->read('site');
            $collections = $store->collections($site);
            Collections::validate($collections);
            if ($action === 'create') {
                $key = field($_POST, 'slug');
                if (isset($collections[$key])) throw new DomainException('Collection already exists.');
                $collections[$key] = ['title' => trim(field($_POST, 'title')), 'version' => 1, 'entries' => []];
            } elseif (in_array($action, ['rename-collection', 'delete-collection'], true) && isset($collections[$slug])) {
                if ((string) $collections[$slug]['version'] !== field($_POST, 'version')) {
                    throw new DomainException('Collection changed. Reload and try again.');
                }
                if ($action === 'delete-collection') {
                    if (field($_POST, 'confirm') !== 'yes') throw new DomainException('Confirm permanent deletion first.');
                    if ($collections[$slug]['entries'] !== []) throw new DomainException('Delete the collection entries first.');
                    unset($collections[$slug]);
                } else {
                    $collections[$slug]['title'] = trim(field($_POST, 'title'));
                    ++$collections[$slug]['version'];
                }
            } elseif ($action === 'set-archive-size' && isset($collections[$slug])) {
                if ((string) $collections[$slug]['version'] !== field($_POST, 'version')) {
                    throw new DomainException('Collection changed. Reload and try again.');
                }
                $size = filter_var(field($_POST, 'archivePageSize'), FILTER_VALIDATE_INT,
                    ['options' => ['min_range' => 1, 'max_range' => 50]]);
                if ($size === false) throw new DomainException('Choose an archive page size from 1 to 50.');
                $collections[$slug]['archivePageSize'] = $size;
                ++$collections[$slug]['version'];
            } elseif ($action === 'set-entry-layout' && isset($collections[$slug])) {
                if ((string) $collections[$slug]['version'] !== field($_POST, 'version')
                    || (string) ($site['layoutLibraryVersion'] ?? 0) !== field($_POST, 'libraryVersion')) {
                    throw new DomainException('Collection or layout library changed. Reload and try again.');
                }
                ReusableLayouts::validate($site['reusableLayouts'] ?? [], $site['layoutLibraryVersion'] ?? 0);
                $layoutId = field($_POST, 'layoutId');
                if ($layoutId !== '' && !isset($site['reusableLayouts'][$layoutId])) throw new DomainException('Choose an available layout.');
                if ($layoutId === '') unset($collections[$slug]['entryLayout']);
                else $collections[$slug]['entryLayout'] = $layoutId;
                ++$collections[$slug]['version'];
            } elseif (in_array($action, ['add-field', 'rename-field', 'delete-field'], true) && isset($collections[$slug])) {
                if ((string) $collections[$slug]['version'] !== field($_POST, 'version')) {
                    throw new DomainException('Collection changed. Reload and try again.');
                }
                $key = field($_POST, 'fieldKey');
                if (!preg_match('/\A[a-z][a-z0-9_-]{0,63}\z/', $key)) throw new DomainException('Enter a valid field key.');
                $fields = $collections[$slug]['fields'] ?? [];
                $fieldVersion = $collections[$slug]['fieldVersion'] ?? count($fields);
                if ($fieldVersion === PHP_INT_MAX) throw new DomainException('Field version limit reached.');
                if ($action === 'rename-field') {
                    if (!isset($fields[$key])) throw new DomainException('Field unavailable.');
                    $collections[$slug]['fields'][$key]['label'] = trim(field($_POST, 'fieldLabel'));
                } elseif ($action === 'delete-field') {
                    if (!isset($fields[$key])) throw new DomainException('Field unavailable.');
                    if (field($_POST, 'confirm') !== 'yes') throw new DomainException('Confirm field removal first.');
                    if (Collections::fieldUsedByWidgets($store->pages(), $site, $collections[$slug], $slug, $key)) {
                        throw new DomainException('This field is used by an entry template or saved widget.');
                    }
                    $collections[$slug] = Collections::removeUnusedField($collections[$slug], $key);
                } else {
                    if (isset($fields[$key])) throw new DomainException('Field key already exists.');
                    $type = field($_POST, 'fieldType');
                    $definition = ['label' => trim(field($_POST, 'fieldLabel')), 'type' => $type];
                    if ($type === 'relationship') {
                        $definition['target'] = field($_POST, 'fieldTarget');
                    } elseif (!isset(Collections::FIELD_TYPES[$type])) {
                        $registered = Plugins::collectionFields($site)[$type] ?? null;
                        if ($registered === null) throw new DomainException('Choose an available field type.');
                        $definition['options'] = $registered['options'];
                    }
                    $collections[$slug]['fields'][$key] = $definition;
                }
                $collections[$slug]['fieldVersion'] = $fieldVersion + 1;
                ++$collections[$slug]['version'];
            } elseif (in_array($action, ['add-category', 'rename-category', 'move-category', 'delete-category'], true) && isset($collections[$slug])) {
                if ((string) $collections[$slug]['version'] !== field($_POST, 'version')) {
                    throw new DomainException('Collection changed. Reload and try again.');
                }
                $key = field($_POST, 'categoryKey');
                if (!preg_match('/\A[a-z][a-z0-9]*(?:-[a-z0-9]+)*\z/', $key) || strlen($key) > 64) {
                    throw new DomainException('Enter a valid category slug.');
                }
                $categories = $collections[$slug]['categories'] ?? [];
                $categoryVersion = $collections[$slug]['categoryVersion'] ?? count($categories);
                if ($categoryVersion === PHP_INT_MAX) throw new DomainException('Category version limit reached.');
                if ($action === 'add-category') {
                    if (isset($categories[$key])) throw new DomainException('Category slug already exists.');
                    $collections[$slug]['categories'][$key] = trim(field($_POST, 'categoryLabel'));
                } elseif (!isset($categories[$key])) {
                    throw new DomainException('Category unavailable.');
                } elseif ($action === 'rename-category') {
                    $collections[$slug]['categories'][$key] = trim(field($_POST, 'categoryLabel'));
                } elseif ($action === 'move-category') {
                    $parent = field($_POST, 'categoryParent');
                    if ($parent === '') unset($collections[$slug]['categoryParents'][$key]);
                    else $collections[$slug]['categoryParents'][$key] = $parent;
                } else {
                    if (field($_POST, 'confirm') !== 'yes') throw new DomainException('Confirm category deletion first.');
                    if (in_array($key, $collections[$slug]['categoryParents'] ?? [], true)) {
                        throw new DomainException('Move this category’s children before deleting it.');
                    }
                    foreach ($collections[$slug]['entries'] as $entry) {
                        foreach ([$entry['draft'], $entry['published'], ...array_values($entry['revisions'] ?? [])] as $snapshot) {
                            if ($snapshot !== null && in_array($key, $snapshot['categories'] ?? [], true)) {
                                throw new DomainException('Category is used by an entry or revision.');
                            }
                        }
                    }
                    ReusableLayouts::validate($site['reusableLayouts'] ?? [], $site['layoutLibraryVersion'] ?? 0);
                    GlobalBlocks::validate($site['globalBlocks'] ?? [], $site['globalBlocksVersion'] ?? 0);
                    SavedWidgets::validate($site['blockPresets'] ?? [], $site['blockPresetsVersion'] ?? 0);
                    if (Collections::categoryUsedByWidgets($store->pages(), $site, $slug, $key)) {
                        throw new DomainException('Category is used by a saved widget filter.');
                    }
                    unset($collections[$slug]['categories'][$key], $collections[$slug]['categoryParents'][$key]);
                }
                $collections[$slug]['categoryVersion'] = $categoryVersion + 1;
                ++$collections[$slug]['version'];
            } elseif (in_array($action, ['save-entry', 'publish-entry'], true) && isset($collections[$slug])) {
                $id = field($_POST, 'id') ?: bin2hex(random_bytes(16));
                if (!preg_match('/\A[a-f0-9]{32}\z/', $id)) throw new DomainException('Invalid entry.');
                $entry = $collections[$slug]['entries'][$id] ?? ['version' => 0, 'draft' => null, 'published' => null];
                if ((string) $entry['version'] !== field($_POST, 'version')) throw new DomainException('Entry changed. Reload and try again.');
                if ($entry['draft'] !== null) {
                    $entry['revisions'][$entry['version']] = $entry['draft'];
                    $entry['revisions'] = array_slice($entry['revisions'], -30, null, true);
                }
                $fields = $collections[$slug]['fields'] ?? [];
                if ((string) ($collections[$slug]['fieldVersion'] ?? count($fields)) !== field($_POST, 'fieldVersion', '0')) {
                    throw new DomainException('Collection fields changed. Reload and try again.');
                }
                $values = $_POST['fields'] ?? [];
                if (!is_array($values) || array_diff_key($values, $fields) !== [] || array_diff_key($fields, $values) !== []) {
                    throw new DomainException('Invalid collection fields.');
                }
                foreach ($fields as $key => $definition) {
                    if ($definition['type'] !== 'image' || !is_string($values[$key]) || $values[$key] === '') continue;
                    if (!preg_match('/\A\?media=([a-f0-9]{32})\z/', $values[$key], $match)) throw new DomainException('Choose an uploaded image.');
                    $asset = $store->read('media/' . $match[1]);
                    if ($asset === null || ($asset['kind'] ?? 'image') !== 'image') throw new DomainException('Choose an uploaded image.');
                }
                $categories = $collections[$slug]['categories'] ?? [];
                if ((string) ($collections[$slug]['categoryVersion'] ?? count($categories)) !== field($_POST, 'categoryVersion', '0')) {
                    throw new DomainException('Collection categories changed. Reload and try again.');
                }
                $assigned = $_POST['categories'] ?? [];
                $entry['draft'] = ['title' => trim(field($_POST, 'title')), 'body' => field($_POST, 'body'),
                    'fields' => $values, 'categories' => $assigned];
                if ($action === 'publish-entry') {
                    $entry['published'] = $entry['draft'];
                    $entry['publishedAt'] ??= (new DateTimeImmutable('now', new DateTimeZone('UTC')))->format('Y-m-d\TH:i:s.u\Z');
                }
                ++$entry['version'];
                $collections[$slug]['entries'][$id] = $entry;
                ++$collections[$slug]['version'];
            } elseif (in_array($action, ['unpublish-entry', 'delete-entry', 'restore-entry'], true) && isset($collections[$slug])) {
                $id = field($_POST, 'id');
                $entry = $collections[$slug]['entries'][$id] ?? null;
                if ($entry === null || (string) $entry['version'] !== field($_POST, 'version')) {
                    throw new DomainException('Entry changed. Reload and try again.');
                }
                if ($action === 'delete-entry') {
                    if (field($_POST, 'confirm') !== 'yes') throw new DomainException('Confirm permanent deletion first.');
                    unset($collections[$slug]['entries'][$id]);
                } elseif ($action === 'restore-entry') {
                    $revision = filter_var(field($_POST, 'revision'), FILTER_VALIDATE_INT);
                    if ($revision === false || !isset($entry['revisions'][$revision])) throw new DomainException('Revision not found.');
                    $restored = $entry['revisions'][$revision];
                    $entry['revisions'][$entry['version']] = $entry['draft'];
                    $entry['revisions'] = array_slice($entry['revisions'], -30, null, true);
                    $entry['draft'] = $restored;
                    ++$entry['version'];
                    $collections[$slug]['entries'][$id] = $entry;
                } else {
                    if ($entry['published'] === null) throw new DomainException('Entry is already unpublished.');
                    $entry['published'] = null;
                    ++$entry['version'];
                    $collections[$slug]['entries'][$id] = $entry;
                }
                ++$collections[$slug]['version'];
            } else {
                throw new DomainException('Choose a valid collection action.');
            }
            Collections::validate($collections);
            $store->replaceCollections($site, $collections);
        }, true);
        go(['route' => 'collections'] + ($slug === '' || $action === 'delete-collection' ? [] : ['collection' => $slug]));
    } catch (DomainException $error) {
        http_response_code(422);
        $problem = $error->getMessage();
    }
}
[$site, $collections, $media] = $store->locked(function () use ($store): array {
    $site = $store->read('site');
    return [$site, $store->collections($site), $store->media()];
});
Collections::validate($collections);
$collection = $collections[$slug] ?? null;
render('collections', compact('site', 'collections', 'collection', 'slug', 'problem', 'media'));
