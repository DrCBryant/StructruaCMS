<?php
declare(strict_types=1);

if ($post) {
    try {
        if ($action !== 'delete' || field($_POST, 'confirm') !== 'yes') throw new DomainException('Confirm deletion first.');
        $id = field($_POST, 'id');
        $store->locked(function () use ($store, $id): void {
            $site = $store->read('site');
            $items = $site['formSubmissions'] ?? [];
            ContactForms::validateSubmissions($items);
            $remaining = array_values(array_filter($items, static fn (array $item): bool => $item['id'] !== $id));
            if (count($remaining) === count($items)) throw new DomainException('Submission not found.');
            $site['formSubmissions'] = $remaining;
            $store->write('site', $site);
        }, true);
        go(['route' => 'submissions']);
    } catch (DomainException $error) {
        http_response_code(422);
        $problem = $error->getMessage();
    }
}
$site = $store->locked(fn () => $store->read('site'));
$submissions = $site['formSubmissions'] ?? [];
ContactForms::validateSubmissions($submissions);
render('submissions', compact('site', 'submissions', 'problem'));
