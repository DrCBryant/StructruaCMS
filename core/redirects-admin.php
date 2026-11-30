<?php
declare(strict_types=1);

$problem = '';
if ($post) {
    try {
        Redirects::change($store, $action, field($_POST, 'source'), field($_POST, 'target'));
        go(['route' => 'redirects']);
    } catch (DomainException $error) {
        http_response_code(422);
        $problem = $error->getMessage();
    }
}
[$site, $pages] = $store->locked(fn () => [$store->read('site'), $store->pages()]);
$paths = Pages::paths($pages, 'published');
$redirects = $site['redirects'] ?? [];
render('redirects', compact('site', 'pages', 'paths', 'redirects', 'problem'));
