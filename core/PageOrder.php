<?php
declare(strict_types=1);

final class PageOrder
{
    private const MAX_SIBLINGS = 10000;
    private const MAX_VERSIONS_JSON = 4194304;

    public static function reorder(Store $store, string $parentId, string $orderJson, string $versionsJson): void
    {
        if (($parentId !== '' && !preg_match('/\A[a-f0-9]{32}\z/', $parentId))
            || strlen($orderJson) > self::MAX_VERSIONS_JSON || strlen($versionsJson) > self::MAX_VERSIONS_JSON) {
            throw new DomainException('The page order request is invalid or too large.');
        }
        try {
            $order = json_decode($orderJson, true, 4, JSON_THROW_ON_ERROR);
            $versions = json_decode($versionsJson, true, 4, JSON_THROW_ON_ERROR);
        } catch (JsonException) {
            throw new DomainException('The page order request could not be read.');
        }
        if (!is_array($order) || !array_is_list($order) || !is_array($versions)) {
            throw new DomainException('The page order request is invalid.');
        }
        foreach ($order as $id) {
            if (!is_string($id) || !preg_match('/\A[a-f0-9]{32}\z/', $id)) {
                throw new DomainException('The page order request contains an invalid page.');
            }
        }
        $store->locked(function () use ($store, $parentId, $order, $versions): void {
            $pages = $store->pages();
            self::apply($store, $pages, $parentId, $order, $versions);
        }, true);
    }

    public static function move(Store $store, string $pageId, string $version, string $neighborId,
        string $neighborVersion, string $direction): void
    {
        if (!preg_match('/\A[a-f0-9]{32}\z/', $pageId) || !preg_match('/\A[a-f0-9]{32}\z/', $neighborId)
            || !in_array($direction, ['up', 'down'], true)) {
            throw new DomainException('Choose a valid page to move.');
        }
        $expectedVersion = filter_var($version, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
        $expectedNeighborVersion = filter_var($neighborVersion, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
        if ($expectedVersion === false || $expectedNeighborVersion === false) {
            throw new DomainException('Reload the page tree before changing its order.');
        }
        $store->locked(function () use ($store, $pageId, $neighborId, $direction,
            $expectedVersion, $expectedNeighborVersion): void {
            $pages = $store->pages();
            if (!isset($pages[$pageId], $pages[$neighborId])
                || $pages[$pageId]['version'] !== $expectedVersion
                || $pages[$neighborId]['version'] !== $expectedNeighborVersion) {
                throw new DomainException('A page changed. Reload the tree before moving it.');
            }
            $paths = Pages::paths($pages, 'draft');
            $children = Pages::children($pages, $paths, 'draft');
            $parentId = $pages[$pageId]['draft']['parentId'] ?? '';
            $siblings = $children[$parentId] ?? [];
            $index = array_search($pageId, $siblings, true);
            $neighborIndex = $index === false ? false : $index + ($direction === 'up' ? -1 : 1);
            if ($index === false || !isset($siblings[$neighborIndex]) || $siblings[$neighborIndex] !== $neighborId) {
                throw new DomainException('The page order changed. Reload the tree and try again.');
            }
            [$siblings[$index], $siblings[$neighborIndex]] = [$siblings[$neighborIndex], $siblings[$index]];
            $versions = array_map(static fn (array $page): int => $page['version'], $pages);
            self::apply($store, $pages, $parentId, $siblings, $versions);
        }, true);
    }

    private static function apply(Store $store, array $pages, string $parentId, array $order, array $versions): void
    {
        if (count($order) > self::MAX_SIBLINGS) {
            throw new DomainException('A page group cannot contain more than 10000 pages.');
        }
        $parent = $parentId === '' ? null : $parentId;
        if ($parent !== null && (!isset($pages[$parent]) || $pages[$parent]['draft'] === null)) {
            throw new DomainException('The parent page is unavailable.');
        }
        $paths = Pages::paths($pages, 'draft');
        $children = Pages::children($pages, $paths, 'draft');
        $parentKey = $parent ?? '';
        $current = $children[$parentKey] ?? [];
        $actual = $order;
        $expected = $current;
        sort($actual, SORT_STRING);
        sort($expected, SORT_STRING);
        if (count($current) !== count($order) || $actual !== $expected
            || count(array_unique($order)) !== count($order)) {
            throw new DomainException('The page group changed. Reload the tree before reordering.');
        }
        if ($current === $order) {
            return;
        }
        foreach ($current as $id) {
            if (!is_int($versions[$id] ?? null) || $versions[$id] !== $pages[$id]['version']) {
                throw new DomainException('A page changed. Reload the tree before reordering.');
            }
        }

        $next = $pages;
        foreach ($order as $index => $id) {
            $next[$id]['draft']['position'] = $index * 10;
        }
        $publishedPaths = Pages::paths($pages, 'published');
        $publishedChildren = Pages::children($pages, $publishedPaths, 'published');
        $groups = [];
        foreach ($order as $id) {
            if (!isset($publishedPaths[$id])) {
                continue;
            }
            $publishedParent = $pages[$id]['published']['parentId'] ?? '';
            $groups[$publishedParent][$id] = true;
        }
        foreach ($groups as $publishedParent => $moved) {
            $siblings = $publishedChildren[$publishedParent] ?? [];
            $desired = array_values(array_filter($order, static fn (string $id): bool => isset($moved[$id])));
            $slots = [];
            foreach ($siblings as $index => $id) {
                if (isset($moved[$id])) {
                    $slots[] = $index;
                }
            }
            foreach ($slots as $offset => $slot) {
                $siblings[$slot] = $desired[$offset];
            }
            foreach ($siblings as $index => $id) {
                $next[$id]['published']['position'] = $index * 10;
            }
        }

        foreach ($next as $id => &$page) {
            if ($page === $pages[$id]) {
                continue;
            }
            if (!is_int($versions[$id] ?? null) || $versions[$id] !== $pages[$id]['version']) {
                throw new DomainException('A page changed. Reload the tree before reordering.');
            }
            if ($page['draft'] !== $pages[$id]['draft']) {
                $page['revisions'][$page['version']] = $pages[$id]['draft'];
                $page['revisions'] = array_slice($page['revisions'], -30, null, true);
                unset($page['publishAt']);
            }
            ++$page['version'];
            PageDocument::validate($page, $id);
        }
        unset($page);
        Pages::paths($next, 'draft');
        Pages::paths($next, 'published');
        $store->replacePages($next);
    }
}
