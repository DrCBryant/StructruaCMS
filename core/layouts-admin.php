<?php
declare(strict_types=1);

if ($post) {
    try {
        $store->locked(function () use ($store, $action): void {
            $site = $store->read('site');
            $layouts = $site['reusableLayouts'] ?? [];
            $version = $site['layoutLibraryVersion'] ?? 0;
            ReusableLayouts::validate($layouts, $version);
            if ((string) $version !== field($_POST, 'libraryVersion')) throw new DomainException('The layout library changed. Reload and try again.');
            if ($action === 'save') {
                $pageId = field($_POST, 'page');
                if (!preg_match('/\A[a-f0-9]{32}\z/', $pageId)) throw new DomainException('Choose a saved page.');
                $page = $store->read('pages/' . $pageId);
                if ($page === null || (string) $page['version'] !== field($_POST, 'pageVersion')) throw new DomainException('The page changed. Reload and try again.');
                foreach (Media::references($page['draft']['layout']) as $mediaId) {
                    if ($store->read('media/' . $mediaId) === null) throw new DomainException('A referenced image is unavailable.');
                }
                $title = trim(field($_POST, 'title'));
                $id = bin2hex(random_bytes(16));
                $layouts[$id] = ['title' => $title, 'layout' => $page['draft']['layout']];
                ReusableLayouts::validate($layouts, $version);
                foreach (Media::references($page['draft']['layout']) as $mediaId) {
                    if ($store->read('media/' . $mediaId) === null) throw new DomainException('A referenced image is unavailable.');
                }
            } elseif ($action === 'delete') {
                $id = field($_POST, 'id');
                if (field($_POST, 'confirm') !== 'yes' || !isset($layouts[$id])) throw new DomainException('Confirm deletion of an existing layout.');
                foreach ($store->collections($site) as $collection) {
                    if (($collection['entryLayout'] ?? null) === $id) throw new DomainException('This layout is used as a collection entry template.');
                }
                unset($layouts[$id]);
            } else throw new DomainException('Choose a valid layout action.');
            ReusableLayouts::validate($layouts, $version + 1);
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
$site = $store->locked(fn () => $store->read('site'));
$layouts = $site['reusableLayouts'] ?? [];
ReusableLayouts::validate($layouts, $site['layoutLibraryVersion'] ?? 0);
if (array_key_exists('load', $_GET)) {
    $id = field($_GET, 'load');
    header('Content-Type: application/json; charset=UTF-8');
    if (!isset($layouts[$id])) { http_response_code(404); echo json_encode(['error' => 'Layout not found.']); return; }
    echo json_encode(['layout' => $layouts[$id]['layout']], JSON_THROW_ON_ERROR | JSON_HEX_TAG);
    return;
}
render('layouts', compact('site', 'layouts', 'problem'));
