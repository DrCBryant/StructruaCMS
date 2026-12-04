<?php
declare(strict_types=1);

$action = field($_POST, 'action');
$problem = '';
$actor = Users::actor($site, $_SESSION['identity'] ?? null);
if ($actor === null) {
    unset($_SESSION['identity']);
    if (in_array($route, ['preview', 'collection-preview'], true)) {
        http_response_code(403);
        exit('Sign in to preview a draft.');
    }
    if ($post && $action === 'recover-owner' && $route === 'admin') {
        $newPassword = field($_POST, 'newPassword');
        if (strlen($newPassword) < 12 || strlen($newPassword) > 72 || str_contains($newPassword, "\0")
            || $newPassword !== field($_POST, 'confirmPassword')) {
            http_response_code(422);
            $problem = 'Enter matching passwords of 12 to 72 bytes.';
        } elseif ($store->locked(fn () => Users::recoverOwner($store, $store->read('site'),
            trim(field($_POST, 'recoveryCode')), $newPassword), true)) {
            session_regenerate_id(true);
            $_SESSION = ['csrf' => bin2hex(random_bytes(32))];
            go(['route' => 'admin', 'recovered' => 'yes']);
        } else {
            http_response_code(422);
            $problem = 'Recovery failed. Check your code or try again in a minute.';
        }
    }
    if ($post && $action === 'login' && $route === 'admin') {
        $name = strtolower(trim(field($_POST, 'username')));
        $password = field($_POST, 'password');
        $identity = $store->locked(function () use ($store, $name, $password) {
            $current = $store->read('site');
            return Users::authenticateLimited($store, $current, $name, $password);
        }, true);
        if ($identity !== null) {
            session_regenerate_id(true);
            $_SESSION = ['identity' => $identity, 'csrf' => bin2hex(random_bytes(32))];
            go(['route' => 'admin']);
        }
        $problem = 'Sign-in failed. Check your credentials or try again in a minute.';
    }
    render('login', compact('problem'));
    return;
}
if (!Users::permitted($actor, $route, $post, $action)) {
    http_response_code(403);
    exit('Access denied.');
}
$store->authorizeWith(static function (?array $current) use ($store, $route, $post, $action): void {
    $currentActor = $current === null ? null : Users::actor($current, $_SESSION['identity'] ?? null);
    if ($currentActor === null || !Users::permitted($currentActor, $route, $post, $action)) throw new AccessDeniedException('Access revoked.');
    $pageId = field($_GET, 'id');
    if ($currentActor['role'] === 'author' && $pageId !== '' && in_array($route, ['admin', 'preview'], true)) {
        if (!preg_match('/\A[a-f0-9]{32}\z/', $pageId)) throw new AccessDeniedException('Page access denied.');
        $page = $store->read('pages/' . $pageId);
        if ($page === null || ($page['authorId'] ?? null) !== $currentActor['id']) throw new AccessDeniedException('Page access denied.');
    }
});
if ($post && $action === 'logout' && $route === 'admin') {
    $_SESSION = [];
    session_destroy();
    go(['route' => 'admin']);
}

if ($route === 'account') {
    require __DIR__ . '/account-admin.php';
    return;
}

if ($route === 'users') {
    require __DIR__ . '/users-admin.php';
    return;
}

if ($route === 'media') {
    require __DIR__ . '/media-admin.php';
    return;
}

if (in_array($route, ['block-presets', 'layouts'], true)) require __DIR__ . '/LibraryTransfer.php';

if ($route === 'block-presets') {
    require __DIR__ . '/block-presets-admin.php';
    return;
}

if ($route === 'global-blocks') {
    require __DIR__ . '/global-blocks-admin.php';
    return;
}

if ($route === 'layouts') {
    require __DIR__ . '/layouts-admin.php';
    return;
}

if ($route === 'plugin-screen') {
    $id = field($_GET, 'plugin');
    $site = $store->locked(fn () => $store->read('site'));
    $currentActor = Users::actor($site, $_SESSION['identity'] ?? null);
    if ($currentActor === null) throw new AccessDeniedException('Access revoked.');
    $screen = Plugins::adminScreens($site, $currentActor)[$id] ?? null;
    if ($screen === null) {
        http_response_code(404);
        exit('Plugin screen unavailable.');
    }
    $markup = Plugins::adminMarkup($screen, $site);
    render('plugin-screen', compact('site', 'screen', 'markup'));
    return;
}

if ($route === 'plugins') {
    require __DIR__ . '/plugins-admin.php';
    return;
}

if ($route === 'design') {
    require __DIR__ . '/design-admin.php';
    return;
}

if ($route === 'themes') {
    require __DIR__ . '/themes-admin.php';
    return;
}

if ($route === 'submissions') {
    require __DIR__ . '/submissions-admin.php';
    return;
}

if ($route === 'collections') {
    require __DIR__ . '/collections-admin.php';
    return;
}
if ($route === 'collection-preview') {
    $slug = field($_GET, 'collection');
    $id = field($_GET, 'entry');
    [$site, $collections] = $store->locked(function () use ($store): array {
        $site = $store->read('site');
        return [$site, $store->collections($site)];
    });
    Collections::validate($collections);
    $collection = $collections[$slug] ?? null;
    $currentActor = Users::actor($site, $_SESSION['identity'] ?? null);
    if ($currentActor === null || ($collection !== null && !Collections::editorAllowed($collection, $currentActor))) {
        throw new AccessDeniedException('Collection access denied.');
    }
    $entry = $collection['entries'][$id]['draft'] ?? null;
    if ($entry === null) {
        http_response_code(404);
        exit('Entry not found.');
    }
    header('Cache-Control: no-store');
    render('collection', compact('site', 'collection', 'entry', 'slug', 'collections', 'store') + ['entryId' => $id, 'preview' => true]);
    return;
}

if ($route === 'widgets') {
    require __DIR__ . '/widgets.php';
    return;
}

if ($route === 'redirects') {
    require __DIR__ . '/redirects-admin.php';
    return;
}

if (in_array($route, ['backups', 'backup-download'], true)) {
    require __DIR__ . '/backups-admin.php';
    return;
}

$treeAction = in_array($action, ['reorder-pages', 'move-page'], true);
if ($post && $route === 'admin' && $treeAction) {
    try {
        if ($action === 'reorder-pages') {
            PageOrder::reorder($store, field($_POST, 'parent'), field($_POST, 'order'), field($_POST, 'versions'));
        } else {
            PageOrder::move($store, field($_POST, 'pageId'), field($_POST, 'version'),
                field($_POST, 'neighborId'), field($_POST, 'neighborVersion'), field($_POST, 'direction'));
        }
        go(['route' => 'admin'] + (field($_GET, 'id') !== '' ? ['id' => field($_GET, 'id')] : []));
    } catch (DomainException $error) {
        http_response_code(422);
        $problem = $error->getMessage();
    }
}

if ($post && $route === 'admin' && $action === 'validate-layout') {
    header('Content-Type: application/json; charset=UTF-8');
    try {
        $current = $store->locked(fn () => $store->read('site'));
        $layout = Layout::fromEditor(field($_POST, 'layout'), blockRegistry($current), $current['disabledWidgets'] ?? []);
        echo json_encode(['layout' => $layout], JSON_THROW_ON_ERROR);
    } catch (DomainException $error) {
        http_response_code(422);
        echo json_encode(['error' => $error->getMessage()], JSON_THROW_ON_ERROR);
    }
    return;
}

$id = field($_GET, 'id') ?: null;
if ($post && $route === 'admin' && $action === 'preview-layout') {
    header('Cache-Control: no-store');
    try {
        [$site, $records, $page] = $store->locked(function () use ($store, $actor, $id): array {
            $site = $store->read('site');
            $records = $store->pages();
            if ($id !== null && !isset($records[$id])) throw new DomainException('Page not found.');
            $previous = $id === null ? ['rows' => []] : ($records[$id]['draft']['layout'] ?? ['rows' => []]);
            $layout = Layout::fromEditor(field($_POST, 'layout'), blockRegistry($site), $site['disabledWidgets'] ?? [], $previous);
            if ($actor['role'] === 'author') GlobalBlocks::restrictAuthor($previous, $layout);
            foreach (Media::inlineMediaReferences($layout) as $kind => $ids) {
                foreach ($ids as $mediaId) {
                    $asset = $store->read('media/' . $mediaId);
                    if ($asset === null || ($asset['kind'] ?? 'image') !== $kind) throw new DomainException('Choose an uploaded ' . $kind . '.');
                }
            }
            foreach (Media::videoReferences($layout) as $mediaId) {
                $asset = $store->read('media/' . $mediaId);
                if (($asset['kind'] ?? null) !== 'video') throw new DomainException('Choose an uploaded video.');
            }
            foreach (Media::references($layout) as $mediaId) {
                if ($store->read('media/' . $mediaId) === null) throw new DomainException('A referenced media item is unavailable.');
            }
            $title = field($_POST, 'title');
            $body = field($_POST, 'body');
            $template = field($_POST, 'template');
            $page = $id === null ? [] : $records[$id]['draft'];
            if (strlen($title) > 200 || strlen($body) > 100000 || !isset(Themes::pageChoices($site, $page['template'] ?? null)[$template])) {
                throw new DomainException('The page fields are invalid.');
            }
            $page['title'] = $title;
            $page['body'] = $body;
            $page['template'] = $template;
            $page['layout'] = $layout;
            return [$site, $records, $page];
        });
        $paths = Pages::paths($records, 'published');
        render('page', compact('site', 'records', 'paths', 'page', 'store') + ['preview' => true, 'pageId' => $id, 'previewFrame' => true, 'contextualPreview' => true]);
    } catch (DomainException $error) {
        http_response_code(422);
        securityPolicy(allowEmbedding: true);
        echo '<p role="alert">' . escape($error->getMessage()) . '</p>';
    }
    return;
}
if ($post && $route === 'admin' && !$treeAction) {
    $version = filter_var(field($_POST, 'version'), FILTER_VALIDATE_INT);
    $input = [
        'title' => field($_POST, 'title'),
        'slug' => field($_POST, 'slug'),
        'body' => field($_POST, 'body'),
        'parentId' => field($_POST, 'parent') ?: null,
        'confirm' => field($_POST, 'confirm') === 'yes',
        'revision' => field($_POST, 'revision'),
        'authorId' => field($_POST, 'authorId'),
        'layout' => array_key_exists('layout', $_POST) ? field($_POST, 'layout') : null,
        'position' => field($_POST, 'position', '0'),
        'navigationVisible' => field($_POST, 'navigationVisible') === 'yes',
        'seoTitle' => field($_POST, 'seoTitle'),
        'canonical' => array_key_exists('canonical', $_POST) ? field($_POST, 'canonical') : null,
        'sharingImage' => array_key_exists('sharingImage', $_POST) ? field($_POST, 'sharingImage') : null,
        'indexing' => array_key_exists('indexing', $_POST) ? field($_POST, 'indexing') : null,
        'template' => array_key_exists('template', $_POST) ? field($_POST, 'template') : null,
        'seoDescription' => field($_POST, 'seoDescription'),
    ];
    $autosave = $action === 'save-layout';
    if ($autosave) {
        header('Content-Type: application/json; charset=UTF-8');
    }
    try {
        $key = (new Pages($store, $actor))->change($id, $version === false ? -1 : $version, $action, $input);
        if ($autosave) {
            echo json_encode(['version' => $version + 1], JSON_THROW_ON_ERROR);
            return;
        }
        go(['route' => 'admin'] + ($key === null ? [] : ['id' => $key]));
    } catch (DomainException $error) {
        http_response_code(422);
        if ($autosave) {
            echo json_encode(['error' => $error->getMessage()], JSON_THROW_ON_ERROR);
            return;
        }
        $problem = $error->getMessage();
    }
}
[$site, $records] = $store->locked(fn () => [$store->read('site'), $store->pages()]);
if ($actor['role'] === 'viewer' && $route === 'admin') {
    $paths = Pages::paths($records, 'draft');
    render('viewer', compact('site', 'records', 'paths'));
    return;
}
$record = $id === null ? null : ($records[$id] ?? null);
if ($id !== null && $record === null || $route === 'preview' && $record === null) {
    http_response_code(404);
    exit('Page not found.');
}
$paths = Pages::paths($records, 'draft');
if ($route === 'preview') {
    $devices = ['desktop' => 'Desktop', 'tablet' => 'Tablet', 'mobile' => 'Mobile'];
    $device = field($_GET, 'device');
    if ($device !== '') {
        if (!isset($devices[$device])) {
            http_response_code(404);
            exit('Preview viewport unavailable.');
        }
        securityPolicy(allowFrame: true);
        render('preview', compact('site', 'record', 'id', 'devices', 'device', 'actor'));
        return;
    }
    $page = $record['draft'];
    $paths = Pages::paths($records, 'published');
    render('page', compact('site', 'records', 'paths', 'page', 'store') + ['preview' => true, 'pageId' => $id, 'previewFrame' => field($_GET, 'frame') === 'yes']);
    return;
}
$editing = $record['draft'] ?? ['title' => '', 'slug' => '', 'body' => '', 'parentId' => null];
if ($problem !== '' && in_array($action, ['save', 'publish'], true)) {
    $editing = $input;
    if (isset($input['layout'])) {
        try {
            $editing['layout'] = Layout::fromEditor($input['layout'], blockRegistry($site));
        } catch (DomainException) {
            $editing['layout'] = $record['draft']['layout'] ?? ['rows' => []];
        }
    }
}
$formVersion = $problem === '' || $treeAction ? (string) ($record['version'] ?? 0) : field($_POST, 'version');
$children = Pages::children($records, $paths, 'draft');
$parentPaths = $paths;
if ($actor['role'] === 'author') {
    $parentPaths = Pages::paths($records, 'published');
    foreach ($records as $key => $item) {
        if (($item['authorId'] ?? null) === $actor['id']) $parentPaths[$key] = $item['draft']['title'];
    }
    $currentParent = $record['draft']['parentId'] ?? null;
    if ($currentParent !== null && !isset($parentPaths[$currentParent])) $parentPaths[$currentParent] = 'Current parent';
}
$mediaChoices = ($record['archived'] ?? false) || $actor['role'] === 'author' ? [] : $store->locked(fn () => array_map(
    static fn (array $asset): array => [
        'url' => '?media=' . $asset['id'], 'title' => $asset['title'], 'alt' => $asset['alt'], 'kind' => $asset['kind'] ?? 'image',
    ],
    $store->media()
));
securityPolicy(allowFrame: true);
render('admin', compact('site', 'records', 'paths', 'children', 'id', 'record', 'editing', 'problem', 'formVersion', 'mediaChoices', 'actor', 'parentPaths'));
