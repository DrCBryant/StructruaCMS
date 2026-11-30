<?php
declare(strict_types=1);

$slug = field($_GET, 'collection');
if ($post) {
    try {
        $store->locked(function () use ($store, $slug, $action): void {
            $site = $store->read('site');
            $collections = $site['collections'] ?? [];
            Collections::validate($collections);
            if ($action === 'create') {
                $key = field($_POST, 'slug');
                if (isset($collections[$key])) throw new DomainException('Collection already exists.');
                $collections[$key] = ['title' => trim(field($_POST, 'title')), 'version' => 1, 'entries' => []];
            } elseif (in_array($action, ['save-entry', 'publish-entry'], true) && isset($collections[$slug])) {
                $id = field($_POST, 'id') ?: bin2hex(random_bytes(16));
                if (!preg_match('/\A[a-f0-9]{32}\z/', $id)) throw new DomainException('Invalid entry.');
                $entry = $collections[$slug]['entries'][$id] ?? ['version' => 0, 'draft' => null, 'published' => null];
                if ((string) $entry['version'] !== field($_POST, 'version')) throw new DomainException('Entry changed. Reload and try again.');
                $entry['draft'] = ['title' => trim(field($_POST, 'title')), 'body' => field($_POST, 'body')];
                if ($action === 'publish-entry') $entry['published'] = $entry['draft'];
                ++$entry['version'];
                $collections[$slug]['entries'][$id] = $entry;
                ++$collections[$slug]['version'];
            } else {
                throw new DomainException('Choose a valid collection action.');
            }
            Collections::validate($collections);
            $site['collections'] = $collections;
            $store->write('site', $site);
        }, true);
        go(['route' => 'collections'] + ($slug === '' ? [] : ['collection' => $slug]));
    } catch (DomainException $error) {
        http_response_code(422);
        $problem = $error->getMessage();
    }
}
$site = $store->locked(fn () => $store->read('site'));
$collections = $site['collections'] ?? [];
Collections::validate($collections);
$collection = $collections[$slug] ?? null;
render('collections', compact('site', 'collections', 'collection', 'slug', 'problem'));
