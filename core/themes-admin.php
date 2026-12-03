<?php
declare(strict_types=1);

if ($post) {
    $packageLock = in_array($action, ['install', 'remove'], true) ? Themes::packageLock(true) : null;
    try {
        $store->locked(function () use ($store, $action): void {
            if ($action === 'install') {
                Themes::install(is_array($_FILES['package'] ?? null) ? $_FILES['package'] : []);
                return;
            }
            $selected = field($_POST, 'theme');
            $current = $store->read('site');
            if (($current['theme'] ?? 'default') !== field($_POST, 'current')) throw new DomainException('The active theme changed. Reload and try again.');
            if ($action === 'remove') {
                Themes::remove($selected, $current['theme'] ?? 'default');
                return;
            }
            if ($action !== 'activate' || !isset(Themes::discover()[$selected])) throw new DomainException('Choose an installed theme.');
            $current['theme'] = $selected;
            $store->write('site', $current);
        }, true);
    } catch (DomainException $error) {
        http_response_code(422);
        $problem = $error->getMessage();
    } finally {
        if ($packageLock !== null) fclose($packageLock);
    }
    if ($problem === '') go(['route' => 'themes']);
}
$site = $store->locked(fn () => $store->read('site'));
$themes = Themes::discover();
render('themes', compact('actor', 'site', 'themes', 'problem'));
