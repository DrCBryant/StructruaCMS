<?php
declare(strict_types=1);

final class BlockRegistry
{
    private array $definitions = [];
    private Hooks $hooks;
    private array $embeddedCss = [];
    private array $embeddedScripts = [];

    public function __construct(?Hooks $hooks = null)
    {
        $this->hooks = $hooks ?? new Hooks();
    }

    public function hooks(): Hooks
    {
        return $this->hooks;
    }

    public function register(string $type, string $title, string $category, int $version, array $fields, Closure $render, ?Closure $scripts = null, ?Closure $validate = null): void
    {
        if (!preg_match('~\A[a-z][a-z0-9-]*/[a-z][a-z0-9-]*\z~', $type)
            || $version < 1 || isset($this->definitions[$type])) {
            throw new InvalidArgumentException('Invalid or duplicate block registration.');
        }
        $this->definitions[$type] = compact('title', 'category', 'version', 'fields', 'render', 'scripts', 'validate');
    }

    public function settings(): array
    {
        return array_map(static function (array $definition): array {
            unset($definition['render'], $definition['scripts'], $definition['validate']);
            return $definition;
        }, $this->definitions);
    }

    public function attributes(array $block): ?array
    {
        $definition = $this->definitions[$block['type']] ?? null;
        if ($definition === null || $definition['version'] !== $block['version']) {
            return null;
        }
        $values = self::fieldValues($definition['fields'], $block['attributes']);
        if ($definition['validate'] !== null) ($definition['validate'])($values);
        return $values;
    }

    private static function fieldValues(array $fields, array $attributes): array
    {
        $values = [];
        foreach ($fields as $key => $field) {
            if (isset($field['when'])) {
                $dependency = $field['when']['field'];
                if (($attributes[$dependency] ?? $fields[$dependency]['default']) !== $field['when']['equals']) {
                    $values[$key] = $field['default'];
                    continue;
                }
            }
            $value = $attributes[$key] ?? $field['default'];
            if ($field['type'] === 'layout') {
                if (!is_array($value)) throw new DomainException('Invalid nested layout.');
                Layout::validate($value);
                $values[$key] = $value;
                continue;
            }
            if ($field['type'] === 'repeater') {
                if (!is_array($value) || !array_is_list($value) || count($value) > $field['maxItems']) {
                    throw new DomainException('Invalid widget list: ' . $field['label']);
                }
                $values[$key] = array_map(static function (mixed $item) use ($field): array {
                    if (!is_array($item)) {
                        throw new DomainException('Invalid widget list item.');
                    }
                    return self::fieldValues($field['fields'], $item);
                }, $value);
                continue;
            }
            $valid = match ($field['type']) {
                'number' => is_int($value) && $value >= $field['min'] && $value <= $field['max'],
                'text', 'textarea' => is_string($value) && strlen($value) <= $field['maxLength']
                    && preg_match('//u', $value) === 1,
                'url' => is_string($value) && self::validUrl($value),
                'osm-embed' => is_string($value) && self::validMapEmbed($value),
                'google-map-embed' => is_string($value) && self::validGoogleMapEmbed($value),
                'language-tag' => is_string($value) && ($value === '' || (strlen($value) <= 63
                    && preg_match('/\A[a-zA-Z]{2,8}(?:-[a-zA-Z0-9]{1,8})*\z/', $value) === 1)),
                'site-path' => is_string($value) && self::validSitePath($value),
                'media-file', 'audio-url', 'video-url' => is_string($value) && (self::validSitePath($value)
                    || preg_match('/\A\?media=[a-f0-9]{32}\z/', $value) === 1),
                'image-url' => is_string($value) && self::validUrl($value) && ($value === ''
                    || str_starts_with($value, '/') || preg_match('/\A\?media=[a-f0-9]{32}\z/', $value)
                    || strtolower((string) parse_url($value, PHP_URL_SCHEME)) === 'https'),
                'select' => (is_int($value) || is_string($value))
                    && in_array($value, $field['options'], true),
                default => throw new LogicException('Unsupported block field type.'),
            };
            if (!$valid) {
                throw new DomainException('Invalid widget field: ' . $field['label']);
            }
            $values[$key] = $value;
        }
        return $values;
    }

    private static function validSitePath(string $value): bool
    {
        return self::validUrl(str_starts_with($value, './') ? substr($value, 1) : $value)
            && !preg_match('~(?:^|/)\.\.(?:/|$)~', str_replace(chr(92), '/', rawurldecode(explode('?', explode('#', $value, 2)[0], 2)[0])))
            && ($value === '' || str_starts_with($value, './') || (str_starts_with($value, '/') && !str_starts_with($value, '//')));
    }

    private static function validGoogleMapEmbed(string $value): bool
    {
        if ($value === '') return true;
        return strlen($value) <= 2048 && preg_match("#\Ahttps://www\.google\.com/maps/embed\?pb=(?:[A-Za-z0-9._~!$'()*+,;=:@-]|%[0-9A-Fa-f]{2})+\z#D", $value) === 1;
    }

    private static function validMapEmbed(string $value): bool
    {
        if ($value === '') return true;
        if (!self::validUrl($value)) return false;
        $parts = parse_url($value);
        if (!is_array($parts) || ($parts['scheme'] ?? '') !== 'https'
            || ($parts['host'] ?? '') !== 'www.openstreetmap.org'
            || ($parts['path'] ?? '') !== '/export/embed.html'
            || isset($parts['port']) || isset($parts['fragment'])) return false;
        parse_str($parts['query'] ?? '', $query);
        if (array_diff(array_keys($query), ['bbox', 'layer', 'marker']) !== []
            || !is_string($query['bbox'] ?? null) || !is_string($query['layer'] ?? null)
            || $query['layer'] !== 'mapnik' || (isset($query['marker']) && !is_string($query['marker']))) return false;
        $box = explode(',', $query['bbox']);
        if (count($box) !== 4) return false;
        foreach ($box as $coordinate) {
            if (!preg_match('/\A-?(?:[0-9]+(?:\.[0-9]+)?|\.[0-9]+)\z/', $coordinate)) return false;
        }
        [$west, $south, $east, $north] = array_map('floatval', $box);
        if ($west < -180 || $east > 180 || $south < -90 || $north > 90 || $west >= $east || $south >= $north) return false;
        if (isset($query['marker'])) {
            $marker = explode(',', $query['marker']);
            if (count($marker) !== 2) return false;
            foreach ($marker as $coordinate) {
                if (!preg_match('/\A-?(?:[0-9]+(?:\.[0-9]+)?|\.[0-9]+)\z/', $coordinate)) return false;
            }
            if ((float) $marker[0] < -90 || (float) $marker[0] > 90
                || (float) $marker[1] < -180 || (float) $marker[1] > 180) return false;
        }
        return true;
    }

    public static function validUrl(string $value): bool
    {
        if ($value === '') {
            return true;
        }
        if (strlen($value) > 2048 || preg_match('/[\x00-\x20\x7f]/', $value) || str_contains($value, chr(92))) {
            return false;
        }
        if (preg_match('~\A/(?!/)|\A[?#]~', $value)) {
            return true;
        }
        $parts = parse_url($value);
        return is_array($parts) && in_array(strtolower($parts['scheme'] ?? ''), ['http', 'https'], true)
            && !empty($parts['host'])
            && !isset($parts['user']) && !isset($parts['pass']);
    }

    public function addEmbeddedAssets(array $layout): void
    {
        if ($layout['css'] !== '') $this->embeddedCss[] = $layout['css'];
        foreach ($layout['scripts'] as $script) $this->embeddedScripts[$script] = true;
    }

    public function takeEmbeddedAssets(): array
    {
        $assets = ['css' => implode('', $this->embeddedCss), 'scripts' => array_keys($this->embeddedScripts)];
        $this->embeddedCss = [];
        $this->embeddedScripts = [];
        return $assets;
    }

    public function scripts(array $block): array
    {
        $resolver = $this->definitions[$block['type']]['scripts'] ?? null;
        $values = $resolver === null ? null : $this->attributes($block);
        return $values === null ? [] : $resolver($values);
    }

    public function render(array $block, ?array $previewPath = null): ?string
    {
        $values = $this->attributes($block);
        if ($values === null) return null;
        $this->hooks->emit('block.beforeRender', $block, $values);
        $markup = ($this->definitions[$block['type']]['render'])($values, $block['id'] ?? null, ...($previewPath === null ? [] : [$previewPath]));
        $markup = $this->hooks->filter('block.rendered', $markup, $block, $values);
        if (!is_string($markup)) throw new UnexpectedValueException('A block render filter must return a string.');
        $this->hooks->emit('block.afterRender', $markup, $block, $values);
        return $markup;
    }
}
