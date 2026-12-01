<?php
declare(strict_types=1);

if ($post) {
    try {
        $store->locked(function () use ($store, $action): void {
            $site = $store->read('site');
            $items = $site['globalBlocks'] ?? [];
            $version = $site['globalBlocksVersion'] ?? 0;
            GlobalBlocks::validate($items, $version);
            if ((string) $version !== field($_POST, 'version')) throw new DomainException('Global blocks changed. Reload and try again.');
            if ($action === 'delete') {
                $id = field($_POST, 'id');
                if (field($_POST, 'confirm') !== 'yes' || !isset($items[$id])) throw new DomainException('Confirm deletion of an existing global block.');
                if (isset(GlobalBlocks::usage($store->pages(), $site['reusableLayouts'] ?? [])[$id])) {
                    throw new DomainException('This global block is referenced by a page, revision, or saved layout.');
                }
                unset($items[$id]);
            } elseif (in_array($action, ['create', 'update'], true)) {
                $id = $action === 'create' ? bin2hex(random_bytes(16)) : field($_POST, 'id');
                if ($action === 'update' && !isset($items[$id])) throw new DomainException('Global block is unavailable.');
                $source = field($_POST, 'source');
                if (!preg_match('/\A([a-f0-9]{32}):([0-9]+):([a-zA-Z0-9][a-zA-Z0-9_-]{0,63})\z/', $source, $parts)) {
                    throw new DomainException('Choose a saved widget.');
                }
                $page = $store->read('pages/' . $parts[1]);
                if ($page === null || (string) $page['version'] !== $parts[2]) throw new DomainException('The source page changed. Reload and try again.');
                $block = null;
                foreach (Layout::blocks($page['draft']['layout']) as $candidate) {
                    if ($candidate['id'] === $parts[3]) { $block = $candidate; break; }
                }
                if ($block === null || $block['type'] === 'core/global-block') throw new DomainException('Choose an independent widget.');
                if (blockRegistry($site)->attributes($block) === null) throw new DomainException('The source widget is unavailable.');
                foreach (Media::references($block) as $mediaId) {
                    if ($store->read('media/' . $mediaId) === null) throw new DomainException('A referenced media item is unavailable.');
                }
                $block['id'] = 'widget';
                $items[$id] = ['title' => trim(field($_POST, 'title')), 'block' => $block];
            } else throw new DomainException('Choose a valid global block action.');
            GlobalBlocks::validate($items, $version + 1);
            $site['globalBlocks'] = $items;
            $site['globalBlocksVersion'] = $version + 1;
            $store->write('site', $site);
        }, true);
        go(['route' => 'global-blocks']);
    } catch (DomainException $error) {
        http_response_code(422);
        $problem = $error->getMessage();
    }
}
[$site, $pages] = $store->locked(fn (): array => [$store->read('site'), $store->pages()]);
$items = $site['globalBlocks'] ?? [];
GlobalBlocks::validate($items, $site['globalBlocksVersion'] ?? 0);
$usage = GlobalBlocks::usage($pages, $site['reusableLayouts'] ?? []);
$definitions = blockRegistry($site)->settings();
$sources = [];
foreach ($pages as $id => $page) {
    foreach (Layout::blocks($page['draft']['layout']) as $block) {
        if ($block['type'] === 'core/global-block' || !isset($definitions[$block['type']])
            || $definitions[$block['type']]['version'] !== $block['version']) continue;
        $sources[$id . ':' . $page['version'] . ':' . $block['id']] = $page['draft']['title'] . ' · ' . $definitions[$block['type']]['title'] . ' / ' . $block['id'];
    }
}
render('global-blocks', compact('site', 'items', 'usage', 'sources', 'problem'));
