<?php
declare(strict_types=1);

function escape(string $value): string
{
    return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function collectionFieldHtml(string $type, string $value, array $definition = [], array $collections = [], array $media = []): string
{
    if (isset($definition['options'])) return escape($definition['options'][$value] ?? '');
    if ($type === 'image') {
        $id = substr($value, 7);
        $asset = $media[$id] ?? null;
        return $asset === null ? '' : '<img src="' . escape($value) . '" alt="' . escape($asset['alt']) . '" loading="lazy">';
    }
    if ($type === 'relationship') {
        $target = $definition['target'];
        $related = $collections[$target]['entries'][$value]['published'] ?? null;
        return $related === null ? '' : '<a href="' . escape(url(['collection' => $target, 'entry' => $value]))
            . '">' . escape($related['title']) . '</a>';
    }
    $escaped = escape($value);
    return match ($type) {
        'url' => '<a href="' . $escaped . '">' . $escaped . '</a>',
        'date' => '<time datetime="' . $escaped . '">' . $escaped . '</time>',
        'boolean' => $value === 'yes' ? 'Yes' : 'No',
        default => $escaped,
    };
}

function field(array $source, string $name, string $fallback = ''): string
{
    return is_string($source[$name] ?? null) ? $source[$name] : $fallback;
}

function url(array $params = []): string
{
    return './index.php' . ($params === [] ? '' : '?' . http_build_query($params, '', '&', PHP_QUERY_RFC3986));
}

function go(array $params = []): never
{
    header('Location: ' . url($params), true, 303);
    exit;
}

function openSession(): void
{
    session_name('structura_' . substr(hash('sha256', __DIR__), 0, 16));
    session_start([
        'use_strict_mode' => true,
        'use_only_cookies' => true,
        'cookie_httponly' => true,
        'cookie_secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
        'cookie_samesite' => 'Lax',
    ]);
    $_SESSION['csrf'] ??= bin2hex(random_bytes(32));
    header('Cache-Control: no-store');
    header('X-Robots-Tag: noindex, nofollow');
}

function csrf(): void
{
    if (!hash_equals($_SESSION['csrf'], field($_POST, 'csrf'))) {
        http_response_code(403);
        exit('Invalid form token. Reload the page and try again.');
    }
}

function token(): string
{
    return '<input type="hidden" name="csrf" value="' . escape($_SESSION['csrf']) . '">';
}

function render(string $template, array $data): void
{
    if ($template === 'page') {
        $store = $data['store'];
        $collections = $data['collections'] ?? $store->locked(function () use ($store): array {
            $site = $store->read('site');
            return $store->collections($site);
        });
        Collections::validate($collections);
        $pageRecord = $data['records'][$data['pageId'] ?? ''] ?? null;
        $author = Users::publicAuthor($data['site']['users'] ?? [], $pageRecord['authorId'] ?? null);
        $registry = blockRegistry($data['site'], static fn (string $id): ?array =>
            $store->locked(fn () => $store->read('media/' . $id)), $collections, $data['pageId'] ?? null, null, $author);
        $layout = Layout::render($data['page']['layout'] ?? ['rows' => []], $registry, $data['preview'], '', ($data['contextualPreview'] ?? false) ? [] : null);

    }
    if ($template === 'collection' && ($data['entry'] ?? null) !== null) {
        $data['media'] = $data['store']->locked(function () use ($data): array {
            $assets = [];
            foreach ($data['entry']['fields'] ?? [] as $key => $value) {
                if (($data['collection']['fields'][$key]['type'] ?? null) !== 'image' || $value === '') continue;
                $id = substr($value, 7);
                $asset = $data['store']->read('media/' . $id);
                if ($asset !== null && ($asset['kind'] ?? 'image') === 'image') $assets[$id] = $asset;
            }
            return $assets;
        });
    }
    if ($template === 'collection' && ($data['entry'] ?? null) !== null && isset($data['collection']['entryLayout'])) {
        $id = $data['collection']['entryLayout'];
        $saved = $data['site']['reusableLayouts'][$id] ?? null;
        if ($saved === null) throw new RuntimeException('Collection entry template unavailable.');
        $store = $data['store'];
        $context = ['entry' => $data['entry'], 'collection' => $data['collection'],
            'collections' => $data['collections'], 'media' => $data['media'],
            'url' => url(($data['preview'] ?? false ? ['route' => 'collection-preview'] : [])
                + ['collection' => $data['slug'], 'entry' => $data['entryId']])];
        $registry = blockRegistry($data['site'], static fn (string $mediaId): ?array =>
            $store->locked(fn () => $store->read('media/' . $mediaId)), $data['collections'], null, $context);
        $layout = Layout::render($saved['layout'], $registry, $data['preview'] ?? false);

    }
    $publicTheme = in_array($template, ['page', 'collection', 'search', 'contact-form'], true);
    $regionMarkup = [];
    $regionScripts = [];
    $regionCss = '';
    if ($publicTheme && ($data['site']['themeRegions'] ?? []) !== []) {
        $site = $data['site'];
        $saved = $site['reusableLayouts'] ?? [];
        ReusableLayouts::validateRegions($site['themeRegions'], $saved);
        $store = $data['store'];
        $regionCollections = $data['collections'] ?? $collections ?? $store->locked(fn () => $store->collections($site));
        $regionRegistry = blockRegistry($site, static fn (string $id): ?array =>
            $store->locked(fn () => $store->read('media/' . $id)), $regionCollections);
        foreach ($site['themeRegions'] as $region => $id) {
            $result = Layout::render($saved[$id]['layout'], $regionRegistry, false, 'theme-' . $region);
            $regionMarkup[$region] = $result['body'];
            $regionCss .= $result['css'];
            $regionScripts = [...$regionScripts, ...$result['scripts']];
        }
        $regionScripts = array_diff(array_unique($regionScripts), $layout['scripts'] ?? []);
    }
    if (isset($layout) || $regionMarkup !== []) {
        $scripts = [...($layout['scripts'] ?? []), ...$regionScripts];
        $styleCss = ($layout['css'] ?? '') . $regionCss;
        $styleNonce = $styleCss === '' ? null : base64_encode(random_bytes(24));
        securityPolicy($styleNonce, $data['previewFrame'] ?? false, false,
            in_array('./assets/widget-map.js', $scripts, true),
            in_array('./assets/widget-external-video.js', $scripts, true),
            in_array('./assets/widget-google-map.js', $scripts, true));
    }
    extract($data, EXTR_SKIP);
    $themePackageLock = Themes::needsPackageLock($data['site'] ?? [], $template) ? Themes::packageLock() : null;
    try {
        require Themes::template($data['site'] ?? [], $template, $data['page']['template'] ?? 'default');
    } finally {
        if ($themePackageLock !== null) fclose($themePackageLock);
    }
}

function blockRegistry(array $site = [], ?Closure $mediaMetadata = null, ?array $collections = null, ?string $pageId = null, ?array $entryContext = null, ?array $author = null): BlockRegistry
{
    $registry = new BlockRegistry();
    $contextRegistry = static fn (array $context): BlockRegistry => blockRegistry($site, $mediaMetadata, $collections, null, $context);
    registerCoreBlocks($registry, $mediaMetadata, $collections, $pageId, $entryContext, $author, $contextRegistry);
    Plugins::register($registry, $site);
    $globals = $site['globalBlocks'] ?? [];
    GlobalBlocks::validate($globals, $site['globalBlocksVersion'] ?? 0);
    $labels = ['' => 'Choose a global block'];
    foreach ($globals as $id => $item) $labels[$id] = $item['title'];
    $registry->register('core/global-block', 'Global Block', 'Reusable', 1, [
        'reference' => ['type' => 'select', 'label' => 'Global block', 'default' => '',
            'options' => array_keys($labels), 'optionLabels' => $labels],
    ], static function (array $settings, ?string $hostId) use ($registry, $globals): string {
        $item = $globals[$settings['reference']] ?? null;
        if ($item === null) return '';
        $block = $item['block'];
        $block['id'] = $hostId ?? 'global-widget';
        return $registry->render($block) ?? '';
    }, static function (array $settings) use ($registry, $globals): array {
        $item = $globals[$settings['reference']] ?? null;
        return $item === null ? [] : $registry->scripts($item['block']);
    });
    return $registry;
}

function securityPolicy(?string $styleNonce = null, bool $allowEmbedding = false, bool $allowFrame = false, bool $allowMap = false, bool $allowVideo = false, bool $allowGoogleMap = false): void
{
    $style = $styleNonce === null ? "'self'" : "'self' 'nonce-" . $styleNonce . "'";
    $ancestors = $allowEmbedding ? "'self'" : "'none'";
    $frames = implode(' ', array_filter([$allowFrame ? "'self'" : '', $allowMap ? 'https://www.openstreetmap.org' : '',
        $allowVideo ? 'https://www.youtube-nocookie.com https://player.vimeo.com' : '',
        $allowGoogleMap ? 'https://www.google.com' : ''])) ?: "'none'";
    header("Content-Security-Policy: default-src 'none'; style-src " . $style
        . "; script-src 'self'; connect-src 'self'; img-src 'self' https:; media-src 'self'; form-action 'self'; base-uri 'none'"
        . "; frame-src " . $frames . "; frame-ancestors " . $ancestors);
}

function pageUrl(string $id, string $path, array $site): string
{
    return $id === Pages::homepageId($site) ? url() : url(['page' => $path]);
}
