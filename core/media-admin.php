<?php
declare(strict_types=1);

if ($post) {
    try {
        if ($action === 'upload') {
            Media::upload($store, $_FILES['image'] ?? [], field($_POST, 'title'), field($_POST, 'alt'));
        } elseif ($action === 'replace') {
            Media::upload($store, $_FILES['image'] ?? [], field($_POST, 'title'), field($_POST, 'alt'),
                field($_POST, 'id'), field($_POST, 'version'));
        } elseif ($action === 'delete' && field($_POST, 'confirm') === 'yes') {
            Media::delete($store, field($_POST, 'id'));
        } else {
            throw new DomainException('Confirm deletion or choose a valid media operation.');
        }
        go(['route' => 'media']);
    } catch (DomainException $error) {
        http_response_code(422);
        $problem = $error->getMessage();
    }
}
[$records, $usage] = $store->locked(fn () => [$store->media(), Media::usage($store->pages())]);
render('media', compact('site', 'records', 'usage', 'problem'));
