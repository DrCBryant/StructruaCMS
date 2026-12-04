<?php
declare(strict_types=1);

ini_set('display_errors', '0');
header('Content-Type: text/html; charset=UTF-8');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: same-origin');

if (PHP_VERSION_ID < 80200) {
    http_response_code(503);
    header('Cache-Control: no-store');
    exit('<h1>PHP 8.2 or later is required</h1><p>Change the PHP version in your hosting control panel.</p>');
}

$required = ['session_start' => 'PHP sessions', 'json_decode' => 'JSON', 'filter_var' => 'Filter',
    'password_hash' => 'password hashing', 'hash_equals' => 'Hash', 'random_bytes' => 'secure random bytes', 'flock' => 'file locking'];
$missingRequirements = [];
foreach ($required as $function => $label) {
    if (!function_exists($function)) $missingRequirements[] = $label;
}
if ($missingRequirements !== []) {
    http_response_code(503);
    header('Cache-Control: no-store');
    exit('<h1>Structura setup requirements</h1><p>Enable ' . implode(', ', $missingRequirements) . ' before continuing.</p>');
}

require dirname(__DIR__) . '/core/Hooks.php';
require dirname(__DIR__) . '/core/BlockRegistry.php';
require dirname(__DIR__) . '/core/Layout.php';
require dirname(__DIR__) . '/blocks/core.php';
require dirname(__DIR__) . '/core/PageDocument.php';
require dirname(__DIR__) . '/core/Store.php';
require dirname(__DIR__) . '/core/Media.php';
require dirname(__DIR__) . '/core/Pages.php';
require dirname(__DIR__) . '/core/Collections.php';
require dirname(__DIR__) . '/core/ContactForms.php';
require dirname(__DIR__) . '/core/ContactDelivery.php';
require dirname(__DIR__) . '/core/Themes.php';
require dirname(__DIR__) . '/core/ExtensionArchive.php';
require dirname(__DIR__) . '/core/Design.php';
require dirname(__DIR__) . '/core/Plugins.php';
require dirname(__DIR__) . '/core/Users.php';
require dirname(__DIR__) . '/core/ReusableLayouts.php';
require dirname(__DIR__) . '/core/SavedWidgets.php';
require dirname(__DIR__) . '/core/GlobalBlocks.php';
require dirname(__DIR__) . '/core/PageOrder.php';
require dirname(__DIR__) . '/core/Redirects.php';
require dirname(__DIR__) . '/core/ReleaseUpdate.php';
require dirname(__DIR__) . '/core/Backup.php';
require dirname(__DIR__) . '/core/Web.php';

$scriptPath = $_SERVER['SCRIPT_NAME'] ?? '/index.php';
$requestPath = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);
$directoryPath = substr($scriptPath, 0, strrpos($scriptPath, '/') + 1);
if ($requestPath !== $scriptPath && $requestPath !== $directoryPath) {
    http_response_code(404);
    exit('Route unavailable.');
}

securityPolicy();

try {
    $store = new Store(defined('STRUCTURA_HOSTED_ROOT') ? STRUCTURA_HOSTED_ROOT . '/storage' : (getenv('STRUCTURA_STORAGE') ?: dirname(__DIR__) . '/storage'),
        $_SERVER['DOCUMENT_ROOT'] ?? '');
    Themes::setPackageRoot($store->themePackageRoot());
    Plugins::setPackageRoot($store->pluginPackageRoot());
    $route = field($_GET, 'route');
    $post = $_SERVER['REQUEST_METHOD'] === 'POST';
    if ($route !== '') {
        openSession();
        if ($post) csrf();
    }
    $pluginPackageLock = Plugins::packageLock(false);
    $site = $store->locked(fn () => $store->read('site'));
    if ($site === null && $route === '') {
        openSession();
        if ($post) csrf();
    }
    if ($site === null) {
        require dirname(__DIR__) . '/core/setup.php';
        return;
    }
    if ($route === 'contact-form') {
        require dirname(__DIR__) . '/core/contact-public.php';
        return;
    }
    if (in_array($route, ['admin', 'preview', 'widgets', 'media', 'redirects', 'backups', 'backup-download', 'collections', 'collection-preview', 'submissions', 'themes', 'design', 'plugins', 'plugin-screen', 'layouts', 'users', 'account', 'global-blocks', 'block-presets'], true)) {
        require dirname(__DIR__) . '/core/admin.php';
        return;
    }
    if ($route !== '' || $post) {
        http_response_code($post ? 405 : 404);
        exit('Route unavailable.');
    }

    if (array_key_exists('design-css', $_GET)) {
        Design::validate($site['design'] ?? null, $site['designVersion'] ?? 0);
        header('Content-Type: text/css; charset=UTF-8');
        header('Cache-Control: no-cache');
        Design::validateThemeDesigns($site['themeDesigns'] ?? []);
        echo Design::css(Design::forTheme($site, Themes::activeId($site)));
        return;
    }

    if (array_key_exists('media', $_GET)) {
        Media::serve($store, field($_GET, 'media'), field($_GET, 'width'));
        return;
    }

    if (array_key_exists('collection', $_GET)) {
        [$site, $collections] = $store->locked(function () use ($store): array {
            $site = $store->read('site');
            return [$site, $store->collections($site)];
        });
        Collections::validate($collections);
        $collection = $collections[field($_GET, 'collection')] ?? null;
        if ($collection === null) {
            http_response_code(404);
            exit('Collection not found.');
        }
        $entryId = field($_GET, 'entry');
        $entry = $entryId === '' ? null : ($collection['entries'][$entryId]['published'] ?? null);
        if ($entryId !== '' && $entry === null) {
            http_response_code(404);
            exit('Entry not found.');
        }
        $slug = field($_GET, 'collection');
        $category = field($_GET, 'category');
        if (array_key_exists('category', $_GET) && ($entryId !== '' || !isset($collection['categories'][$category]))) {
            http_response_code(404);
            exit('Category not found.');
        }
        $archiveEntries = [];
        $pageNumber = 1;
        $pageCount = 1;
        if ($entryId === '') {
            if (array_key_exists('p', $_GET) && !is_string($_GET['p'])) {
                http_response_code(400);
                exit('Enter a valid archive page.');
            }
            $pageNumber = filter_var(field($_GET, 'p', '1'), FILTER_VALIDATE_INT,
                ['options' => ['min_range' => 1, 'max_range' => 1000000]]);
            if ($pageNumber === false) {
                http_response_code(400);
                exit('Enter a valid archive page.');
            }
            $archive = Collections::archivePage($collection, $category, $pageNumber);
            $pageCount = $archive['pageCount'];
            if ($pageNumber > $pageCount) {
                http_response_code(404);
                exit('Archive page not found.');
            }
            $archiveEntries = $archive['entries'];
        }
        render('collection', compact('site', 'collection', 'entry', 'entryId', 'slug', 'category', 'collections', 'store', 'archiveEntries', 'pageNumber', 'pageCount'));
        return;
    }

    [$site, $records, $collections] = $store->locked(function () use ($store): array {
        $site = $store->read('site');
        return [$site, $store->pages(), $store->collections($site)];
    });
    $paths = Pages::paths($records, 'published');
    if (array_key_exists('search', $_GET)) {
        $query = trim(field($_GET, 'search'));
        if (strlen($query) > 200 || preg_match('//u', $query) !== 1) {
            http_response_code(400);
            exit('Enter a valid search of 200 bytes or fewer.');
        }
        header('X-Robots-Tag: noindex');
        $pageNumber = filter_var(field($_GET, 'p', '1'), FILTER_VALIDATE_INT,
            ['options' => ['min_range' => 1, 'max_range' => 1000000]]);
        if ($pageNumber === false) {
            http_response_code(400);
            exit('Enter a valid search results page.');
        }
        $results = [];
        if ($query !== '') {
            $registry = blockRegistry($site, null, $collections);
            foreach ($paths as $key => $path) {
                $published = $records[$key]['published'];
                if (($published['indexing'] ?? 'allow') === 'exclude') continue;
                $text = $published['title'] . "\n" . $published['body'];
                foreach (Layout::blocks($published['layout']) as $block) {
                    $markup = $registry->render($block);
                    $registry->takeEmbeddedAssets();
                    if ($markup !== null) {
                        $text .= "\n" . html_entity_decode(strip_tags($markup), ENT_QUOTES | ENT_HTML5, 'UTF-8');
                    }
                }
                if (stripos($text, $query) !== false) {
                    $results[] = ['title' => $published['title'], 'url' => pageUrl($key, $path, $site)];
                }
            }
            foreach ($collections as $slug => $collection) {
                foreach ($collection['entries'] as $id => $entry) {
                    $published = $entry['published'];
                    $fieldText = [];
                    foreach ($published['fields'] ?? [] as $key => $value) {
                        $definition = $collection['fields'][$key];
                        $fieldText[] = $definition['type'] === 'relationship'
                            ? ($collections[$definition['target']]['entries'][$value]['published']['title'] ?? '') : $value;
                    }
                    if ($published !== null && stripos($published['title'] . "\n" . $published['body']
                        . "\n" . implode("\n", $fieldText), $query) !== false) {
                        $results[] = ['title' => $published['title'], 'url' => url(['collection' => $slug, 'entry' => $id])];
                    }
                }
            }
        }
        $total = count($results);
        $perPage = 20;
        $pageCount = max(1, (int) ceil($total / $perPage));
        if ($pageNumber > $pageCount) {
            http_response_code(404);
            exit('Search results page not found.');
        }
        $results = array_slice($results, ($pageNumber - 1) * $perPage, $perPage);
        render('search', compact('site', 'query', 'results', 'pageNumber', 'pageCount', 'total', 'store'));
        return;
    }
    $requestedPath = field($_GET, 'page');
    $id = array_key_exists('page', $_GET)
        ? array_search($requestedPath, $paths, true)
        : Pages::homepageId($site);
    if ($id === false) {
        $target = Redirects::target($site['redirects'] ?? [], $requestedPath)
            ?? Pages::redirectTarget($records, $requestedPath);
        if ($target !== null && isset($paths[$target])) {
            header('Location: ' . pageUrl($target, $paths[$target], $site), true, 301);
            return;
        }
    }
    $page = $id === false ? null : ($records[$id]['published'] ?? null);
    $missing = $page === null;
    if ($missing) {
        http_response_code(404);
        $page = $records[$site['notFoundId'] ?? '']['published'] ?? null;
    }
    if ($missing || ($page['indexing'] ?? 'allow') === 'exclude') {
        header('X-Robots-Tag: noindex');
    }
    render('page', compact('site', 'records', 'paths', 'page', 'store', 'missing', 'collections') + ['preview' => false, 'pageId' => $missing ? null : $id]);
} catch (StorageConfigurationException $failure) {
    http_response_code(503);
    header('Cache-Control: no-store');
    echo '<h1>Private storage is unavailable</h1><p>' . escape($failure->getMessage()) . '</p>';
} catch (AccessDeniedException $failure) {
    http_response_code(403);
    echo 'Access denied.';
} catch (Throwable $failure) {
    error_log((string) $failure);
    http_response_code(500);
    echo 'Structura is unavailable. Check the server log and storage configuration.';
}
