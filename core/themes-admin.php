<?php
declare(strict_types=1);

if ($post) {
    try {
        $store->locked(function () use ($store, $action): void {
            if ($action === 'install') {
                Themes::install(is_array($_FILES['package'] ?? null) ? $_FILES['package'] : []);
                return;
            }
            $selected = field($_POST, 'theme');
            if ($action !== 'activate' || !isset(Themes::discover()[$selected])) throw new DomainException('Choose an installed theme.');
            $current = $store->read('site');
            if (($current['theme'] ?? 'default') !== field($_POST, 'current')) throw new DomainException('The active theme changed. Reload and try again.');
            $current['theme'] = $selected;
            $store->write('site', $current);
        }, true);
        go(['route' => 'themes']);
    } catch (DomainException $error) {
        http_response_code(422);
        $problem = $error->getMessage();
    }
}
$site = $store->locked(fn () => $store->read('site'));
$themes = Themes::discover();
render('themes', compact('site', 'themes', 'problem'));
