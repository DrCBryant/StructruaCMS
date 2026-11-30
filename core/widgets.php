<?php
declare(strict_types=1);

$definitions = blockRegistry()->settings();
if ($post) {
    $type = field($_POST, 'widget');
    if (!isset($definitions[$type]) || !in_array($action, ['enable', 'disable'], true)) {
        http_response_code(422);
        $problem = 'Choose an installed widget and a valid action.';
    } else {
        $store->locked(function () use ($store, $type, $action): void {
            $current = $store->read('site') ?? throw new RuntimeException('Missing site configuration.');
            $disabled = array_fill_keys($current['disabledWidgets'] ?? [], true);
            if ($action === 'disable') {
                $disabled[$type] = true;
            } else {
                unset($disabled[$type]);
            }
            $current['disabledWidgets'] = array_keys($disabled);
            $store->write('site', $current);
        }, true);
        go(['route' => 'widgets']);
    }
}
[$site, $records] = $store->locked(fn () => [$store->read('site'), $store->pages()]);
$usage = [];
foreach ($records as $record) {
    foreach (['draft', 'published'] as $view) {
        $snapshot = $record[$view];
        if ($snapshot === null) {
            continue;
        }
        foreach (Layout::blocks($snapshot['layout']) as $block) {
            $usage[$block['type']][$view] = ($usage[$block['type']][$view] ?? 0) + 1;
        }
    }
}
$search = trim(field($_GET, 'q'));
$widgets = array_filter($definitions, static fn (array $widget, string $type): bool =>
    $search === '' || stripos($widget['title'] . ' ' . $widget['category'] . ' ' . $type, $search) !== false,
    ARRAY_FILTER_USE_BOTH);
render('widgets', compact('site', 'widgets', 'usage', 'search', 'problem'));
