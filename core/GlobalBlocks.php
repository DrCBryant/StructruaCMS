<?php
declare(strict_types=1);

final class GlobalBlocks
{
    public static function validate(mixed $items, mixed $version): void
    {
        if (!is_array($items) || count($items) > 50 || !is_int($version) || $version < 0) {
            throw new DomainException('Invalid global block library.');
        }
        foreach ($items as $id => $item) {
            if (!is_string($id) || !preg_match('/\A[a-f0-9]{32}\z/', $id) || !is_array($item)
                || !is_string($item['title'] ?? null) || trim($item['title']) === ''
                || strlen($item['title']) > 200 || preg_match('//u', $item['title']) !== 1
                || !is_array($item['block'] ?? null) || ($item['block']['type'] ?? null) === 'core/global-block') {
                throw new DomainException('Invalid global block.');
            }
            $block = $item['block'];
            $block['id'] = 'widget';
            Layout::validate(['rows' => [['id' => 'row', 'columns' => [['id' => 'column', 'width' => 100, 'blocks' => [$block]]]]]]);
            if (strlen(json_encode($block, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE)) > 500000) {
                throw new DomainException('Global block is too large.');
            }
        }
    }

    public static function references(array $layout): array
    {
        $ids = [];
        foreach (Layout::blocks($layout) as $block) {
            if ($block['type'] !== 'core/global-block') continue;
            $id = $block['attributes']['reference'] ?? '';
            if (!is_string($id) || ($id !== '' && !preg_match('/\A[a-f0-9]{32}\z/', $id))) {
                throw new DomainException('Invalid global block reference.');
            }
            if ($id !== '') $ids[$id] = true;
        }
        return array_keys($ids);
    }

    public static function usage(array $pages, array $layouts): array
    {
        $usage = [];
        foreach ($pages as $page) {
            foreach ([$page['draft'], $page['published'], ...array_values($page['revisions'])] as $snapshot) {
                if ($snapshot === null) continue;
                foreach (self::references($snapshot['layout']) as $id) $usage[$id] = true;
            }
        }
        foreach ($layouts as $item) {
            foreach (self::references($item['layout']) as $id) $usage[$id] = true;
        }
        return $usage;
    }

    public static function mediaUsage(array $items): array
    {
        $usage = [];
        foreach ($items as $item) foreach (Media::references($item['block']) as $id) $usage[$id] = true;
        return $usage;
    }

    public static function restrictAuthor(array $before, array $after): void
    {
        $existing = [];
        foreach (Layout::blocks($before) as $block) {
            if ($block['type'] === 'core/global-block') $existing[$block['id']] = $block['attributes'];
        }
        foreach (Layout::blocks($after) as $block) {
            if ($block['type'] === 'core/global-block' && ($existing[$block['id']] ?? null) !== $block['attributes']) {
                throw new AccessDeniedException('Global block access denied.');
            }
        }
    }
}
