<?php
declare(strict_types=1);

final class SavedWidgets
{
    public static function validate(mixed $items, mixed $version): void
    {
        if (!is_array($items) || count($items) > 50 || !is_int($version) || $version < 0) {
            throw new DomainException('Invalid saved widget library.');
        }
        foreach ($items as $id => $item) {
            if (!is_string($id) || !preg_match('/\A[a-f0-9]{32}\z/', $id) || !is_array($item)
                || !is_string($item['title'] ?? null) || trim($item['title']) === ''
                || strlen($item['title']) > 200 || preg_match('//u', $item['title']) !== 1
                || !is_array($item['block'] ?? null) || ($item['block']['type'] ?? null) === 'core/global-block') {
                throw new DomainException('Invalid saved widget.');
            }
            $block = $item['block'];
            $block['id'] = 'widget';
            Layout::validate(['rows' => [['id' => 'row', 'columns' => [['id' => 'column', 'width' => 100, 'blocks' => [$block]]]]]]);
            if (strlen(json_encode($block, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE)) > 500000) {
                throw new DomainException('Saved widget is too large.');
            }
        }
    }

    public static function source(Store $store, array $site, string $source): array
    {
        if (!preg_match('/\A([a-f0-9]{32}):([0-9]+):([a-zA-Z0-9][a-zA-Z0-9_-]{0,63})\z/', $source, $parts)) {
            throw new DomainException('Choose a saved widget.');
        }
        $page = $store->read('pages/' . $parts[1]);
        if ($page === null || (string) $page['version'] !== $parts[2]) throw new DomainException('The source page changed. Reload and try again.');
        $block = null;
        foreach (Layout::blocks($page['draft']['layout']) as $candidate) {
            if ($candidate['id'] === $parts[3]) { $block = $candidate; break; }
        }
        if ($block === null || $block['type'] === 'core/global-block') throw new DomainException('Choose an independent widget.');
        if (blockRegistry($site)->attributes($block) === null) throw new DomainException('The source widget is unavailable.');
        foreach (Media::references($block) as $mediaId) {
            if ($store->read('media/' . $mediaId) === null) throw new DomainException('A referenced media item is unavailable.');
        }
        $block['id'] = 'widget';
        return $block;
    }

    public static function sources(array $pages, array $definitions): array
    {
        $sources = [];
        foreach ($pages as $id => $page) {
            foreach (Layout::blocks($page['draft']['layout']) as $block) {
                if ($block['type'] === 'core/global-block' || !isset($definitions[$block['type']])
                    || $definitions[$block['type']]['version'] !== $block['version']) continue;
                $sources[$id . ':' . $page['version'] . ':' . $block['id']] = $page['draft']['title'] . ' / ' . $definitions[$block['type']]['title'] . ' / ' . $block['id'];
            }
        }
        return $sources;
    }

    public static function mediaUsage(array $items): array
    {
        $usage = [];
        foreach ($items as $item) foreach (Media::references($item['block']) as $id) $usage[$id] = true;
        return $usage;
    }
}
