<?php
declare(strict_types=1);

final class Pages
{
    public const INITIAL_HOME_ID = '00000000000000000000000000000001';

    public function __construct(private Store $store, private array $actor) {}

    public static function snapshot(string $title, string $slug, ?string $parentId, string $body,
        bool $navigationVisible = true, string $seoTitle = '', string $seoDescription = ''): array
    {
        if (trim($title) === '' || strlen($title) > 200 || strlen($slug) > 100
            || !preg_match('/\A[a-z0-9]+(?:-[a-z0-9]+)*\z/', $slug) || strlen($body) > 100000
            || strlen($seoTitle) > 200 || strlen($seoDescription) > 400
            || preg_match('//u', $title . $body . $seoTitle . $seoDescription) !== 1
            || ($parentId !== null && !preg_match('/\A[a-f0-9]{32}\z/', $parentId))) {
            throw new DomainException('Enter a title, a lowercase hyphen-separated slug, and valid page content.');
        }
        return ['title' => trim($title), 'slug' => $slug, 'parentId' => $parentId, 'body' => $body,
            'layout' => ['rows' => []], 'navigationVisible' => $navigationVisible,
            'seoTitle' => $seoTitle, 'seoDescription' => $seoDescription];
    }

    public function change(?string $id, int $version, string $action, array $input): ?string
    {
        return $this->apply($id, $version, $action, $input);
    }

    public static function publishDue(Store $store, int $cutoff): array
    {
        $due = $store->locked(static function () use ($store, $cutoff): array {
            $pages = $store->pages();
            $queue = [];
            foreach (self::paths($pages, 'draft') as $id => $path) {
                $page = $pages[$id];
                if (isset($page['publishAt']) && $page['publishAt'] <= $cutoff) {
                    $queue[$id] = $page['version'];
                }
            }
            return $queue;
        });
        $publisher = new self($store, ['role' => 'administrator']);
        $published = 0;
        $failures = [];
        foreach ($due as $id => $version) {
            try {
                if ($publisher->apply($id, $version, 'publish', [], $cutoff) !== null) ++$published;
            } catch (DomainException $error) {
                $failures[$id] = $error->getMessage();
            } catch (Throwable) {
                $failures[$id] = 'Publication failed. Check the site storage and active extensions.';
            }
        }
        return ['published' => $published, 'failures' => $failures];
    }

    private function apply(?string $id, int $version, string $action, array $input, ?int $cutoff = null): ?string
    {
        return $this->store->locked(function () use ($id, $version, $action, $input, $cutoff) {
            $pages = $this->store->pages();
            if ($cutoff !== null && (!isset($pages[$id]['publishAt']) || $pages[$id]['publishAt'] > $cutoff
                || $pages[$id]['version'] !== $version)) return null;
            $key = $id ?? bin2hex(random_bytes(16));
            $page = $id === null
                ? ['schemaVersion' => 1, 'id' => $key, 'version' => 0, 'draft' => null,
                    'published' => null, 'revisions' => []]
                : ($pages[$key] ?? throw new DomainException('Page not found.'));
            if ($this->actor['role'] === 'author') {
                if (!in_array($action, ['save', 'save-layout'], true)
                    || ($id !== null && ($page['authorId'] ?? null) !== $this->actor['id'])) {
                    throw new AccessDeniedException('Page access denied.');
                }
                if ($id === null) $page['authorId'] = $this->actor['id'];
            }
            if ($page['version'] !== $version) {
                throw new DomainException('This page changed. Reload it before editing again.');
            }
            if ($id === null && !in_array($action, ['save', 'publish'], true)) {
                throw new DomainException('Save the page first.');
            }
            $site = $this->store->read('site') ?? throw new RuntimeException('Site configuration is missing.');
            if ($action === 'assign-author') {
                $authorId = $input['authorId'] ?? '';
                if ($authorId !== '') {
                    $found = false;
                    foreach ($site['users'] ?? [] as $user) {
                        if ($user['id'] === $authorId && $user['role'] === 'author') { $found = true; break; }
                    }
                    if (!$found) throw new DomainException('Choose an available author.');
                    $page['authorId'] = $authorId;
                } else unset($page['authorId']);
                ++$page['version'];
                $this->store->write('pages/' . $key, $page);
                return $key;
            }
            if ($action === 'set-homepage') {
                if ($page['published'] === null) {
                    throw new DomainException('Publish this page before making it the homepage.');
                }
                $site['homepageId'] = $key;
                $this->store->write('site', $site);
                return $key;
            }
            if ($action === 'set-404' || $action === 'clear-404') {
                if ($action === 'set-404' && $page['published'] !== null) {
                    $site['notFoundId'] = $key;
                } elseif ($action === 'clear-404' && ($site['notFoundId'] ?? null) === $key) {
                    unset($site['notFoundId']);
                } else {
                    throw new DomainException('Reload the page and select a published missing-page response.');
                }
                $this->store->write('site', $site);
                return $key;
            }
            if (($site['notFoundId'] ?? null) === $key && in_array($action, ['delete', 'unpublish', 'archive'], true)) {
                throw new DomainException('Restore the standard 404 response or choose another published page first.');
            }
            if ($id === self::homepageId($site) && in_array($action, ['delete', 'unpublish', 'archive'], true)) {
                throw new DomainException('Choose a different homepage first.');
            }
            if ($action === 'delete') {
                if (!$input['confirm']) {
                    throw new DomainException('Confirm permanent deletion first.');
                }
                unset($pages[$key]);
                self::paths($pages, 'draft');
                self::paths($pages, 'published');
                $this->store->deletePage($key);
                return null;
            }
            if ($action === 'duplicate') {
                $source = $page['draft'];
                $copyId = bin2hex(random_bytes(16));
                $source['slug'] = rtrim(substr($source['slug'], 0, 86), '-') . '-' . substr($copyId, 0, 12);
                $pages[$copyId] = ['schemaVersion' => 1, 'id' => $copyId, 'version' => 1,
                    'draft' => $source, 'published' => null, 'revisions' => []];
                self::paths($pages, 'draft');
                $this->store->write('pages/' . $copyId, $pages[$copyId]);
                return $copyId;
            }
            if (($page['archived'] ?? false) && !in_array($action, ['unarchive', 'duplicate'], true)) {
                throw new DomainException('Return the archived page to drafts before changing it.');
            }
            if ($action === 'schedule' || $action === 'cancel-schedule') {
                if (!in_array($this->actor['role'], ['administrator', 'editor'], true)) {
                    throw new AccessDeniedException('Page access denied.');
                }
                if ($action === 'schedule') {
                    $value = $input['publishAt'];
                    $date = preg_match('/\A[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}\z/', $value)
                        ? DateTimeImmutable::createFromFormat('!Y-m-d\TH:i', $value, new DateTimeZone('UTC')) : false;
                    if ($date === false || $date->format('Y-m-d\TH:i') !== $value || $date->getTimestamp() <= time()) {
                        throw new DomainException('Choose a future publication date and time in UTC.');
                    }
                    $page['publishAt'] = $date->getTimestamp();
                } else {
                    unset($page['publishAt']);
                }
                ++$page['version'];
                $this->store->write('pages/' . $key, $page);
                return $key;
            }
            $registry = blockRegistry($site);
            $previous = $page['draft'];
            $oldPaths = $action === 'publish' ? self::paths($pages, 'published') : [];
            switch ($action) {
                case 'save':
                case 'publish':
                    if ($cutoff !== null) break;
                    if ($this->actor['role'] === 'author' && ($input['parentId'] ?? null) !== null) {
                        $parent = $pages[$input['parentId']] ?? null;
                        if ($parent === null || ($parent['published'] === null && ($parent['authorId'] ?? null) !== $this->actor['id']
                            && ($previous['parentId'] ?? null) !== $input['parentId'])) {
                            throw new AccessDeniedException('Parent page access denied.');
                        }
                    }
                    $page['draft'] = self::snapshot(
                        $input['title'], $input['slug'], $input['parentId'], $input['body'],
                        $input['navigationVisible'], $input['seoTitle'], $input['seoDescription']
                    );
                    $storedLayout = $previous['layout'] ?? ['rows' => []];
                    $template = $input['template'] ?? $previous['template'] ?? 'default';
                    if (!isset(Themes::pageChoices($site, $previous['template'] ?? null)[$template])) {
                        throw new DomainException('Choose an available page template.');
                    }
                    $page['draft']['template'] = $template;
                    $indexing = $input['indexing'] ?? $previous['indexing'] ?? 'allow';
                    if (!in_array($indexing, PageDocument::INDEXING, true)) {
                        throw new DomainException('Choose a valid search indexing setting.');
                    }
                    $page['draft']['indexing'] = $indexing;
                    $canonical = $input['canonical'] ?? $previous['canonical'] ?? '';
                    if (!PageDocument::validCanonical($canonical)) {
                        throw new DomainException('Enter an absolute HTTP or HTTPS canonical URL without credentials or a fragment.');
                    }
                    $page['draft']['canonical'] = $canonical;
                    $sharingImage = $input['sharingImage'] ?? $previous['sharingImage'] ?? '';
                    if (!PageDocument::validCanonical($sharingImage)) {
                        throw new DomainException('Enter an absolute HTTP or HTTPS sharing image URL without credentials or a fragment.');
                    }
                    $page['draft']['sharingImage'] = $sharingImage;
                    $page['draft']['layout'] = isset($input['layout'])
                        ? Layout::fromEditor($input['layout'], $registry, $site['disabledWidgets'] ?? [], $storedLayout)
                        : $storedLayout;
                    $position = filter_var($input['position'], FILTER_VALIDATE_INT, [
                        'options' => ['min_range' => 0, 'max_range' => 999999],
                    ]);
                    if ($position === false) {
                        throw new DomainException('Enter a navigation order from 0 to 999999.');
                    }
                    $page['draft']['position'] = $position;
                    break;
                case 'save-layout':
                    $page['draft']['layout'] = Layout::fromEditor($input['layout'] ?? '', $registry,
                        $site['disabledWidgets'] ?? [], $previous['layout']);
                    break;
                case 'unpublish':
                    $page['published'] = null;
                    break;
                case 'archive':
                    $page['archived'] = true;
                    $page['published'] = null;
                    break;
                case 'unarchive':
                    $page['archived'] = false;
                    break;
                case 'restore':
                    $page['draft'] = $page['revisions'][$input['revision']]
                        ?? throw new DomainException('Revision not found.');
                    break;
                default:
                    throw new DomainException('Unknown page operation.');
            }
            if ($this->actor['role'] === 'author' && in_array($action, ['save', 'save-layout'], true)) {
                GlobalBlocks::restrictAuthor($previous['layout'] ?? ['rows' => []], $page['draft']['layout']);
            }
            if (in_array($action, ['save', 'publish', 'save-layout'], true)) {
                foreach (Media::inlineMediaReferences($page['draft']['layout']) as $kind => $ids) {
                    foreach ($ids as $mediaId) {
                        $asset = $this->store->read('media/' . $mediaId);
                        if ($asset === null || ($asset['kind'] ?? 'image') !== $kind) throw new DomainException('Choose an uploaded ' . $kind . '.');
                    }
                }
                Media::validateVideoReferences($page['draft']['layout'], fn (string $mediaId) => $this->store->read('media/' . $mediaId));
                foreach (Media::references($page['draft']) as $mediaId) {
                    if ($this->store->read('media/' . $mediaId) === null) {
                        throw new DomainException('A referenced media image is unavailable. Choose another image.');
                    }
                }
            }
            if ($previous !== null && $previous !== $page['draft']) {
                $page['revisions'][$version] = $previous;
                $page['revisions'] = array_slice($page['revisions'], -30, null, true);
                unset($page['publishAt']);
            }
            if (in_array($action, ['save-layout', 'publish', 'unpublish', 'archive'], true)) unset($page['publishAt']);
            if ($action === 'publish') $page['published'] = $page['draft'];
            ++$page['version'];
            $pages[$key] = $page;
            self::paths($pages, 'draft');
            $newPaths = self::paths($pages, 'published');
            if ($action === 'publish') {
                $changedPaths = array_diff_assoc($oldPaths, $newPaths);
                if ($changedPaths !== []) {
                    $sequence = 0;
                    foreach ($pages as $record) {
                        foreach ($record['redirects'] ?? [] as $redirect) {
                            $sequence = max($sequence, $redirect['sequence']);
                        }
                    }
                    $aliases = $page['redirects'] ?? [];
                    foreach ($changedPaths as $target => $oldPath) {
                        $aliases['/' . $oldPath] = ['id' => $target, 'sequence' => $sequence + 1];
                    }
                    $page['redirects'] = $aliases;
                }
            }
            if ($action === 'publish') $registry->hooks()->emit('page.beforePublish', $key, $page['published']);
            $this->store->write('pages/' . $key, $page);
            return $key;
        }, true);
    }

    public static function redirectTarget(array $pages, string $path): ?string
    {
        $latest = null;
        foreach ($pages as $record) {
            $alias = $record['redirects']['/' . $path] ?? null;
            if ($alias !== null && ($latest === null || $alias['sequence'] > $latest['sequence'])) {
                $latest = $alias;
            }
        }
        return $latest['id'] ?? null;
    }

    public static function homepageId(array $site): string
    {
        return $site['homepageId'] ?? self::INITIAL_HOME_ID;
    }

    public static function paths(array $pages, string $view): array
    {
        $paths = [];
        $visiting = [];
        $resolve = function (string $id) use (&$resolve, &$paths, &$visiting, $pages, $view): string {
            if (isset($paths[$id])) {
                return $paths[$id];
            }
            if (isset($visiting[$id])) {
                throw new DomainException('A page cannot be its own ancestor.');
            }
            $snapshot = $pages[$id][$view] ?? throw new DomainException('A parent page is missing in this view.');
            $visiting[$id] = true;
            $prefix = $snapshot['parentId'] === null ? '' : $resolve($snapshot['parentId']) . '/';
            unset($visiting[$id]);
            return $paths[$id] = $prefix . $snapshot['slug'];
        };
        foreach ($pages as $id => $page) {
            if ($page[$view] !== null) {
                $resolve($id);
            }
        }
        if (count(array_unique($paths)) !== count($paths)) {
            throw new DomainException('Two pages would have the same URL. Choose another slug.');
        }
        asort($paths, SORT_STRING);
        return $paths;
    }

    public static function children(array $pages, array $paths, string $view): array
    {
        $children = [];
        foreach ($paths as $id => $path) {
            $snapshot = $pages[$id][$view];
            $children[$snapshot['parentId'] ?? ''][] = $id;
        }
        foreach ($children as &$siblings) {
            usort($siblings, static fn (string $a, string $b): int =>
                (($pages[$a][$view]['position'] ?? 0) <=> ($pages[$b][$view]['position'] ?? 0))
                ?: strcmp($paths[$a], $paths[$b]));
        }
        unset($siblings);
        return $children;
    }
}
