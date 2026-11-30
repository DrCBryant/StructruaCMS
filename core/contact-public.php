<?php
declare(strict_types=1);

$pageId = field($_GET, 'page');
$widgetId = field($_GET, 'widget');
$settings = $store->locked(fn () => ContactForms::publishedWidget($store, $pageId, $widgetId));
if ($settings === null) {
    http_response_code(404);
    exit('Contact form not found.');
}
$problem = '';
$sent = false;
if ($post) {
    try {
        if (!hash_equals($_SESSION['contactNonce'] ?? '', field($_POST, 'nonce')) || field($_POST, 'nonce') === '') {
            throw new DomainException('This form has expired. Reload and try again.');
        }
        if (field($_POST, 'website') !== '') throw new DomainException('Unable to accept this submission.');
        $now = time();
        $recent = array_values(array_filter($_SESSION['contactTimes'] ?? [], static fn (int $time): bool => $time > $now - 60));
        if (count($recent) >= 3) throw new DomainException('Please wait before sending another message.');
        $store->locked(function () use ($store, $pageId, $widgetId, $now): void {
            $settings = ContactForms::publishedWidget($store, $pageId, $widgetId);
            if ($settings === null) throw new DomainException('This form is no longer available.');
            $site = $store->read('site');
            $items = $site['formSubmissions'] ?? [];
            ContactForms::validateSubmissions($items);
            if (count($items) >= 500) throw new DomainException('The inbox is full. Please try again later.');
            $items[] = ['id' => bin2hex(random_bytes(16)), 'created' => $now, 'page' => $pageId,
                'widget' => $widgetId, 'form' => trim($settings['heading']) ?: 'Contact us',
                'name' => trim(field($_POST, 'name')), 'email' => trim(field($_POST, 'email')),
                'message' => trim(field($_POST, 'message'))];
            ContactForms::validateSubmissions($items);
            $site['formSubmissions'] = $items;
            $store->write('site', $site);
        }, true);
        $recent[] = $now;
        $_SESSION['contactTimes'] = $recent;
        unset($_SESSION['contactNonce']);
        $sent = true;
    } catch (DomainException $error) {
        http_response_code(422);
        $problem = $error->getMessage();
    }
} else {
    $_SESSION['contactNonce'] = bin2hex(random_bytes(32));
}
render('contact-form', compact('site', 'settings', 'problem', 'sent', 'pageId', 'widgetId'));
