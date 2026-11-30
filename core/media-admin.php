<?php
declare(strict_types=1);

if ($post) {
    try {
        if ($action !== 'upload') {
            throw new DomainException('Unknown media operation.');
        }
        Media::upload($store, $_FILES['image'] ?? [], field($_POST, 'title'), field($_POST, 'alt'));
        go(['route' => 'media']);
    } catch (DomainException $error) {
        http_response_code(422);
        $problem = $error->getMessage();
    }
}
$records = $store->locked(fn () => $store->media());
render('media', compact('site', 'records', 'problem'));
