<?php
declare(strict_types=1);

final class Layout
{
    public const MAX_EMBEDDED_DEPTH = 3;
    private const DEVICE_QUERIES = [
        'phone' => '(width <= 42rem)',
        'tablet' => '(42rem < width <= 64rem)',
        'desktop' => '(width > 64rem)',
    ];
    public static function validate(array $layout): void
    {
        self::validateDepth($layout, 0);
    }

    private static function validateDepth(array $layout, int $depth, bool $allowLoop = true): void
    {
        if ($depth > self::MAX_EMBEDDED_DEPTH) {
            throw new DomainException('Layouts can be embedded up to three levels deep.');
        }
        if (!is_array($layout['rows'] ?? null) || !array_is_list($layout['rows']) || count($layout['rows']) > 50) {
            throw new DomainException('A layout can contain up to 50 rows.');
        }
        $ids = [];
        foreach ($layout['rows'] as $row) {
            self::node($row, $ids);
            self::surfaceClass($row);
            if (array_key_exists('stackAt', $row) && !in_array($row['stackAt'], ['phone', 'tablet', 'never'], true)) {
                throw new DomainException('Invalid row stacking setting.');
            }
            $columns = $row['columns'] ?? null;
            if (!is_array($columns) || !array_is_list($columns) || count($columns) < 1 || count($columns) > 12) {
                throw new DomainException('Each row must have between one and twelve columns.');
            }
            $width = 0;
            foreach ($columns as $column) {
                self::node($column, $ids);
                self::hiddenDevice($column);
                self::surfaceClass($column);
                $size = $column['width'] ?? null;
                if (!is_int($size) || $size < 1 || $size > 100) {
                    throw new DomainException('Column widths must be positive whole percentages.');
                }
                $width += $size;
                foreach (['phoneWidth', 'tabletWidth'] as $key) {
                    if (!array_key_exists($key, $column)) continue;
                    $weight = $column[$key];
                    if (!is_int($weight) || $weight < 1 || $weight > 100) {
                        throw new DomainException('Device column weights must be whole numbers from 1 to 100.');
                    }
                }
                foreach (['phoneOrder', 'tabletOrder'] as $key) {
                    if (!array_key_exists($key, $column)) continue;
                    if (!is_int($column[$key]) || $column[$key] < 1 || $column[$key] > 12) {
                        throw new DomainException('Device column order must be a whole number from 1 to 12.');
                    }
                }
                $blocks = $column['blocks'] ?? null;
                if (!is_array($blocks) || !array_is_list($blocks) || count($blocks) > 50) {
                    throw new DomainException('A column can contain up to 50 widgets.');
                }
                foreach ($blocks as $block) {
                    self::node($block, $ids);
                    self::hiddenDevice($block);
                    self::surfaceClass($block);
                    if (!is_string($block['type'] ?? null)
                        || !preg_match('~\A[a-z][a-z0-9-]*/[a-z][a-z0-9-]*\z~', $block['type'])
                        || !is_int($block['version'] ?? null) || $block['version'] < 1
                        || !is_array($block['attributes'] ?? null)) {
                        throw new DomainException('Invalid widget document.');
                    }
                    if ($depth > 0 && in_array($block['type'], ['core/layout-slider', 'core/global-block', 'core/contact-form'], true)) {
                        throw new DomainException('Nested layouts cannot contain layout sliders, global blocks or contact forms.');
                    }
                    $embedded = self::embeddedLayouts($block);
                    if ($depth > 0 && $block['type'] === 'core/post-loop' && (!$allowLoop || $embedded !== [])) {
                        throw new DomainException('Nested post loops cannot contain entry templates or other post loops.');
                    }
                    if ($depth > 0 && $block['type'] === 'core/anything-carousel' && $embedded !== []) {
                        throw new DomainException('Nested carousels cannot contain embedded layouts.');
                    }
                    foreach ($embedded as $nested) {
                        self::validateDepth($nested, $depth + 1, $allowLoop && $block['type'] !== 'core/post-loop');
                    }
                }
            }
            if ($width !== 100) {
                throw new DomainException('Column widths in each row must total 100%.');
            }
        }
    }

    public static function fromEditor(string $json, BlockRegistry $registry, array $disabled = [], array $previous = ['rows' => []]): array
    {
        if (strlen($json) > 500000) {
            throw new DomainException('The layout is too large.');
        }
        try {
            $layout = json_decode($json, true, 64, JSON_THROW_ON_ERROR);
        } catch (JsonException) {
            throw new DomainException('The layout could not be read.');
        }
        if (!is_array($layout)) {
            throw new DomainException('The layout must be an object.');
        }
        self::validate($layout);
        $existing = [];
        foreach (self::blockPaths($previous) as $path => $block) {
            $existing[$path] = $block['type'];
        }
        foreach (self::blockPaths($layout) as $path => $block) {
            if (in_array($block['type'], $disabled, true) && ($existing[$path] ?? null) !== $block['type']) {
                throw new DomainException('This widget is disabled for new insertions.');
            }
            $registry->attributes($block);
        }
        return $layout;
    }

    public static function blocks(array $layout): Generator
    {
        foreach ($layout['rows'] as $row) {
            foreach ($row['columns'] as $column) yield from $column['blocks'];
        }
    }

    public static function allBlocks(array $layout): Generator
    {
        yield from self::blockPaths($layout);
    }

    private static function blockPaths(array $layout, string $prefix = ''): Generator
    {
        foreach (self::blocks($layout) as $block) {
            $path = $prefix . '/' . $block['id'];
            yield $path => $block;
            foreach (self::embeddedLayouts($block) as $index => $nested) {
                $nestedPath = in_array($block['type'], ['core/layout-slider', 'core/anything-carousel'], true) ? $path . '/slide-' . $index : $path;
                yield from self::blockPaths($nested, $nestedPath);
            }
        }
    }

    private static function embeddedLayouts(array $block): array
    {
        if ($block['type'] === 'core/layout-builder') {
            $nested = $block['attributes']['layout'] ?? ['rows' => []];
            if (!is_array($nested)) throw new DomainException('Invalid nested layout.');
            return [$nested];
        }
        if ($block['type'] === 'core/post-loop') {
            $nested = $block['attributes']['template'] ?? ['rows' => []];
            if (!is_array($nested)) throw new DomainException('Invalid post loop template.');
            return ($nested['rows'] ?? null) === [] ? [] : [$nested];
        }
        if (!in_array($block['type'], ['core/layout-slider', 'core/anything-carousel'], true)) return [];
        $slides = $block['attributes']['slides'] ?? [];
        if (!is_array($slides) || !array_is_list($slides) || count($slides) > 20) throw new DomainException('Invalid layout slides.');
        $layouts = [];
        foreach ($slides as $index => $slide) {
            if (!is_array($slide) || !is_array($slide['layout'] ?? ['rows' => []])) throw new DomainException('Invalid layout slide.');
            $nested = $slide['layout'] ?? ['rows' => []];
            if ($block['type'] === 'core/layout-slider' || ($nested['rows'] ?? null) !== []) $layouts[$index] = $nested;
        }
        return $layouts;
    }

    private static function node(mixed $node, array &$ids): void
    {
        $id = is_array($node) ? ($node['id'] ?? null) : null;
        if (!is_string($id) || !preg_match('/\A[a-zA-Z0-9][a-zA-Z0-9_-]{0,63}\z/', $id) || isset($ids[$id])) {
            throw new DomainException('Layout nodes must have unique valid IDs.');
        }
        $ids[$id] = true;
    }

    private static function hiddenDevice(array $node): ?string
    {
        if (!array_key_exists('hiddenOn', $node)) return null;
        $device = $node['hiddenOn'];
        if (!is_string($device) || !isset(self::DEVICE_QUERIES[$device])) {
            throw new DomainException('Invalid device visibility setting.');
        }
        return $device;
    }

    private static function surfaceClass(array $node): string
    {
        if (!array_key_exists('surface', $node)) return '';
        return match ($node['surface']) {
            'panel' => ' layout-surface-panel',
            'outline' => ' layout-surface-outline',
            default => throw new DomainException('Choose a valid layout surface.'),
        };
    }

    private static function visibilityClass(array $node): string
    {
        $device = self::hiddenDevice($node);
        return $device === null ? '' : ' layout-hide-' . $device;
    }

    public static function render(array $layout, BlockRegistry $registry, bool $preview, string $scope = '', ?array $previewPath = null): array
    {
        $rows = [];
        $styles = [];
        $scripts = [];
        $definitions = $previewPath !== null ? $registry->settings() : [];
        foreach ($layout['rows'] as $index => $row) {
            $columns = [];
            foreach ($row['columns'] as $column) {
                $widgets = [];
                foreach ($column['blocks'] as $block) {
                    $path = $previewPath === null ? null : [...$previewPath, $block['id']];
                    if ($scope !== '') $block['id'] = 'nested-' . substr(hash('sha256', $scope . ':' . $block['id']), 0, 32);
                    $hosts = ['core/layout-builder', 'core/layout-slider', 'core/anything-carousel', 'core/post-loop'];
                    $markup = $registry->render($block, in_array($block['type'], $hosts, true) ? $path : null);
                    if ($markup !== null && $markup !== '') {
                        foreach ($registry->scripts($block) as $script) {
                            $scripts[$script] = true;
                        }
                    }
                    $embedded = $registry->takeEmbeddedAssets();
                    if ($embedded['css'] !== '') $styles[] = $embedded['css'];
                    foreach ($embedded['scripts'] as $script) $scripts[$script] = true;
                    $markup ??= $preview ? '<p>Unavailable widget: ' . escape($block['type']) . '</p>' : '';
                    if ($path !== null && $markup !== '') {
                        $title = $definitions[$block['type']]['title'] ?? $block['type'];
                        $markup .= '<button type="button" data-preview-edit="' . escape(implode('/', $path)) . '">Edit '
                            . escape($title) . '</button>';
                        $scripts['./assets/preview-edit.js'] = true;
                    }
                    $presentation = self::visibilityClass($block) . self::surfaceClass($block);
                    $widgets[] = $presentation === '' || $markup === '' ? $markup
                        : '<div class="layout-widget' . $presentation . '">' . $markup . '</div>';
                }
                $columns[] = '<div class="layout-column' . self::visibilityClass($column) . self::surfaceClass($column) . '">' . implode('', $widgets) . '</div>';
            }
            $class = ($scope === '' ? 'layout-row-' : 'nested-row-' . $scope . '-') . $index;
            $tracks = array_map(static fn (array $column): string => 'minmax(0,' . $column['width'] . 'fr)', $row['columns']);
            $styles[] = '.' . $class . '{grid-template-columns:' . implode(' ', $tracks) . '}';
            foreach (self::DEVICE_QUERIES as $device => $query) {
                $visible = [];
                $ordered = [];
                $orderCss = '';
                foreach ($row['columns'] as $position => $column) {
                    if (self::hiddenDevice($column) === $device) continue;
                    $priority = $device === 'desktop' ? $position + 1 : ($column[$device . 'Order'] ?? $position + 1);
                    $weight = $device === 'desktop' ? $column['width'] : ($column[$device . 'Width'] ?? $column['width']);
                    $ordered[] = [$priority, $position, $weight];
                }
                sort($ordered);
                foreach ($ordered as [$priority, $position, $weight]) $visible[] = 'minmax(0,' . $weight . 'fr)';
                if ($device !== 'desktop' && array_column($ordered, 1) !== array_keys(array_filter($row['columns'],
                    static fn (array $column): bool => self::hiddenDevice($column) !== $device))) {
                    foreach ($ordered as $index => [$_, $position]) {
                        $orderCss .= '.' . $class . '>.layout-column:nth-child(' . ($position + 1) . '){order:' . ($index + 1) . '}';
                    }
                }
                if ($orderCss !== '') $styles[] = '@media ' . $query . '{' . $orderCss . '}';
                if ($visible !== $tracks) {
                    $styles[] = '@media ' . $query . '{.' . $class . '{grid-template-columns:'
                        . ($visible === [] ? 'none' : implode(' ', $visible)) . '}}';
                }
            }
            $stackClass = match ($row['stackAt'] ?? 'phone') {
                'phone' => '',
                'tablet' => ' layout-stack-tablet',
                'never' => ' layout-stack-never',
                default => throw new DomainException('Invalid row stacking setting.'),
            };
            $rows[] = '<div class="layout-row ' . $class . $stackClass . self::surfaceClass($row) . '">' . implode('', $columns) . '</div>';
        }
        return ['body' => implode('', $rows), 'css' => implode('', $styles), 'scripts' => array_keys($scripts)];
    }
}
