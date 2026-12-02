<?php
declare(strict_types=1);

if ($post) {
    try {
        if ($action !== 'delete' || field($_POST, 'confirm') !== 'yes') throw new DomainException('Confirm deletion first.');
        $id = field($_POST, 'id');
        $store->locked(function () use ($store, $id): void {
            $site = $store->read('site');
            $items = $store->submissions($site);
            $store->deleteSubmission($site, $items, $id);
        }, true);
        go(['route' => 'submissions']);
    } catch (DomainException $error) {
        http_response_code(422);
        $problem = $error->getMessage();
    }
}
[$site, $submissions] = $store->locked(function () use ($store): array {
    $site = $store->read('site');
    return [$site, $store->submissions($site)];
});
render('submissions', compact('site', 'submissions', 'problem'));
