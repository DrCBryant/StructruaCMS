<?php
declare(strict_types=1);

if ($post) {
    try {
        $store->locked(function () use ($store, $action, $actor): void {
            $site = $store->read('site');
            $layouts = $site['reusableLayouts'] ?? [];
            $version = $site['layoutLibraryVersion'] ?? 0;
            ReusableLayouts::validate($layouts, $version);
            if ((string) $version !== field($_POST, 'libraryVersion')) throw new DomainException('The layout library changed. Reload and try again.');
            $regions = $site['themeRegions'] ?? [];
            if ($action === 'set-regions') {
                if ($actor['role'] !== 'administrator') throw new AccessDeniedException('Access denied.');
                $regions = [];
                foreach (['header', 'footer'] as $region) {
                    $selection = field($_POST, $region);
                    if ($selection !== '') $regions[$region] = $selection;
                }
            } elseif (in_array($action, ['save', 'update'], true)) {
                $id = '';
                if ($action === 'update') {
                    $id = field($_POST, 'id');
                    if (!isset($layouts[$id]) || field($_POST, 'confirm') !== 'yes') throw new DomainException('Confirm updating an existing layout.');
                    if (!preg_match('/\A([a-f0-9]{32}):([0-9]+)\z/', field($_POST, 'source'), $source)) {
                        throw new DomainException('Choose a saved source page.');
                    }
                    $pageId = $source[1];
                    $pageVersion = $source[2];
                } else {
                    $pageId = field($_POST, 'page');
                    $pageVersion = field($_POST, 'pageVersion');
                }
                if (!preg_match('/\A[a-f0-9]{32}\z/', $pageId)) throw new DomainException('Choose a saved page.');
                $page = $store->read('pages/' . $pageId);
                if ($page === null || (string) $page['version'] !== $pageVersion) throw new DomainException('The page changed. Reload and try again.');
                PageDocument::validate($page, $pageId);
                $snapshot = $page['draft']['layout'];
                $rowId = $action === 'save' ? field($_POST, 'row') : '';
                if ($rowId !== '') {
                    $rows = array_values(array_filter($snapshot['rows'], static fn (array $row): bool => $row['id'] === $rowId));
                    if (count($rows) !== 1) throw new DomainException('Choose a row from the saved draft.');
                    $snapshot = ['rows' => $rows];
                }
                foreach (Media::references($snapshot) as $mediaId) {
                    if ($store->read('media/' . $mediaId) === null) throw new DomainException('A referenced media item is unavailable.');
                }
                $title = trim(field($_POST, 'title'));
                if ($action === 'save') $id = bin2hex(random_bytes(16));
                $layouts[$id] = ['title' => $title, 'layout' => $snapshot];
                ReusableLayouts::validate($layouts, $version);
            } elseif ($action === 'import') {
                $item = LibraryTransfer::read($_FILES['libraryFile'] ?? [], 'layout');
                LibraryTransfer::validateLayout($store, $site, $item['layout']);
                $layouts[bin2hex(random_bytes(16))] = $item;
            } elseif ($action === 'delete') {
                $id = field($_POST, 'id');
                if (field($_POST, 'confirm') !== 'yes' || !isset($layouts[$id])) throw new DomainException('Confirm deletion of an existing layout.');
                foreach ($store->collections($site) as $collection) {
                    if (($collection['entryLayout'] ?? null) === $id) throw new DomainException('This layout is used as a collection entry template.');
                }
                unset($layouts[$id]);
            } else throw new DomainException('Choose a valid layout action.');
            ReusableLayouts::validate($layouts, $version + 1);
            ReusableLayouts::validateRegions($regions, $layouts);
            if ($regions === []) unset($site['themeRegions']);
            else $site['themeRegions'] = $regions;
            $site['reusableLayouts'] = $layouts;
            $site['layoutLibraryVersion'] = $version + 1;
            $store->write('site', $site);
        }, true);
        go(['route' => 'layouts']);
    } catch (DomainException $error) {
        http_response_code(422);
        $problem = $error->getMessage();
    }
}
[$site, $pages] = $store->locked(fn (): array => [$store->read('site'), array_key_exists('export', $_GET) ? [] : $store->pages()]);
$layouts = $site['reusableLayouts'] ?? [];
ReusableLayouts::validate($layouts, $site['layoutLibraryVersion'] ?? 0);
if (!$post && array_key_exists('export', $_GET)) {
    LibraryTransfer::download('layout', $layouts[field($_GET, 'export')] ?? null);
    return;
}
if (array_key_exists('load', $_GET)) {
    $id = field($_GET, 'load');
    header('Content-Type: application/json; charset=UTF-8');
    if (!isset($layouts[$id])) { http_response_code(404); echo json_encode(['error' => 'Layout not found.']); return; }
    echo json_encode(['layout' => $layouts[$id]['layout']], JSON_THROW_ON_ERROR | JSON_HEX_TAG);
    return;
}
render('layouts', compact('site', 'layouts', 'pages', 'problem', 'actor'));
