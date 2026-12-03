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
        $clock = explode(' ', microtime());
        $now = (int) $clock[1];
        $receivedOrder = sprintf('%013d', $now) . '.' . substr($clock[0], 2, 6);
        $recent = array_values(array_filter($_SESSION['contactTimes'] ?? [], static fn (int $time): bool => $time > $now - 60));
        if (count($recent) >= 3) throw new DomainException('Please wait before sending another message.');
        [$recipient, $item] = $store->locked(function () use ($store, $pageId, $widgetId, $now, $receivedOrder): array {
            $settings = ContactForms::publishedWidget($store, $pageId, $widgetId);
            if ($settings === null) throw new DomainException('This form is no longer available.');
            if (($settings['fields'] !== [] || field($_POST, 'fieldsVersion') !== '')
                && !hash_equals(ContactForms::fieldSignature($settings['fields']), field($_POST, 'fieldsVersion'))) {
                throw new DomainException('This form changed. Reload and try again.');
            }
            $answers = ContactForms::answers($settings['fields'], $_POST);
            $site = $store->read('site');
            $recipient = ContactDelivery::recipient($site);
            $items = $store->submissions($site);
            $retained = ContactForms::retainedSubmissions($items, ContactForms::retentionDays($site), $now);
            if (count($retained) >= 500) throw new DomainException('The inbox is full. Please try again later.');
            $item = ['id' => bin2hex(random_bytes(16)), 'created' => $now, 'page' => $pageId,
                'receivedOrder' => $receivedOrder, 'widget' => $widgetId, 'form' => trim($settings['heading']) ?: 'Contact us',
                'name' => trim(field($_POST, 'name')), 'email' => trim(field($_POST, 'email')),
                'message' => trim(field($_POST, 'message')), 'answers' => $answers];
            ContactForms::validateSubmissions([$item]);
            ContactForms::reserveSubmission($store, $site, field($_SERVER, 'REMOTE_ADDR'), $now);
            if (count($retained) !== count($items)) $store->replaceSubmissions($site, [...$retained, $item]);
            else $store->addSubmission($site, $items, $item);
            return [$recipient, $item];
        }, true);
        $recent[] = $now;
        $_SESSION['contactTimes'] = $recent;
        unset($_SESSION['contactNonce']);
        $sent = true;
        ContactDelivery::notify($recipient, $item);
    } catch (DomainException $error) {
        http_response_code(422);
        $problem = $error->getMessage();
    }
} else {
    $_SESSION['contactNonce'] = bin2hex(random_bytes(32));
}
render('contact-form', compact('site', 'settings', 'problem', 'sent', 'pageId', 'widgetId', 'store'));
