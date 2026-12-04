<?php
declare(strict_types=1);

if ($post) {
    try {
        $store->locked(function () use ($store, $action): void {
            $site = $store->read('site');
            $items = $site['blockPresets'] ?? [];
            $version = $site['blockPresetsVersion'] ?? 0;
            SavedWidgets::validate($items, $version);
            if ((string) $version !== field($_POST, 'version')) throw new DomainException('Block presets changed. Reload and try again.');
            if ($action === 'delete') {
                $id = field($_POST, 'id');
                if (field($_POST, 'confirm') !== 'yes' || !isset($items[$id])) throw new DomainException('Confirm deletion of an existing preset.');
                unset($items[$id]);
            } elseif ($action === 'import') {
                $item = LibraryTransfer::read($_FILES['libraryFile'] ?? [], 'preset');
                $item['block']['id'] = 'widget';
                LibraryTransfer::validateLayout($store, $site, ['rows' => [
                    ['id' => 'row', 'columns' => [['id' => 'column', 'width' => 100, 'blocks' => [$item['block']]]]],
                ]]);
                $items[bin2hex(random_bytes(16))] = $item;
            } elseif (in_array($action, ['create', 'update'], true)) {
                $id = $action === 'create' ? bin2hex(random_bytes(16)) : field($_POST, 'id');
                if ($action === 'update' && !isset($items[$id])) throw new DomainException('Preset is unavailable.');
                $block = SavedWidgets::source($store, $site, field($_POST, 'source'));
                $items[$id] = ['title' => trim(field($_POST, 'title')), 'block' => $block];
            } else throw new DomainException('Choose a valid preset action.');
            SavedWidgets::validate($items, $version + 1);
            $site['blockPresets'] = $items;
            $site['blockPresetsVersion'] = $version + 1;
            $store->write('site', $site);
        }, true);
        go(['route' => 'block-presets']);
    } catch (DomainException $error) {
        http_response_code(422);
        $problem = $error->getMessage();
    }
}
[$site, $pages] = $store->locked(fn (): array => [$store->read('site'), (array_key_exists('load', $_GET) || array_key_exists('export', $_GET)) ? [] : $store->pages()]);
$items = $site['blockPresets'] ?? [];
SavedWidgets::validate($items, $site['blockPresetsVersion'] ?? 0);
if (!$post && array_key_exists('export', $_GET)) {
    LibraryTransfer::download('preset', $items[field($_GET, 'export')] ?? null);
    return;
}
if (array_key_exists('load', $_GET)) {
    header('Content-Type: application/json; charset=UTF-8');
    $id = field($_GET, 'load');
    if (!isset($items[$id])) { http_response_code(404); echo json_encode(['error' => 'Preset not found.']); return; }
    echo json_encode(['block' => $items[$id]['block']], JSON_THROW_ON_ERROR | JSON_HEX_TAG);
    return;
}
$sources = SavedWidgets::sources($pages, blockRegistry($site)->settings());
render('block-presets', compact('site', 'items', 'sources', 'problem'));
