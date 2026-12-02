<?php
declare(strict_types=1);

$definitions = blockRegistry($site)->settings();
if ($post) {
    $type = field($_POST, 'widget');
    if (!isset($definitions[$type]) || !in_array($action, ['enable', 'disable', 'favorite', 'unfavorite'], true)) {
        http_response_code(422);
        $problem = 'Choose an installed widget and a valid action.';
    } else {
        $store->locked(function () use ($store, $type, $action): void {
            $current = $store->read('site') ?? throw new RuntimeException('Missing site configuration.');
            $setting = in_array($action, ['enable', 'disable'], true) ? 'disabledWidgets' : 'favoriteWidgets';
            $selected = array_fill_keys($current[$setting] ?? [], true);
            if (in_array($action, ['disable', 'favorite'], true)) {
                $selected[$type] = true;
            } else {
                unset($selected[$type]);
            }
            $current[$setting] = array_keys($selected);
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
        foreach (Layout::allBlocks($snapshot['layout']) as $block) {
            $usage[$block['type']][$view] = ($usage[$block['type']][$view] ?? 0) + 1;
        }
    }
}
$search = trim(field($_GET, 'q'));
$widgets = array_filter($definitions, static fn (array $widget, string $type): bool =>
    $search === '' || stripos($widget['title'] . ' ' . $widget['category'] . ' ' . $type, $search) !== false,
    ARRAY_FILTER_USE_BOTH);
render('widgets', compact('site', 'widgets', 'usage', 'search', 'problem'));
