<?php
declare(strict_types=1);

final class Collections
{
    public const FIELD_TYPES = ['text' => 'Short text', 'textarea' => 'Long text', 'number' => 'Number',
        'date' => 'Date', 'url' => 'Link', 'image' => 'Image', 'relationship' => 'Related entry', 'boolean' => 'Yes or no'];

    public static function editorAllowed(array $collection, array $actor): bool
    {
        return $actor['role'] === 'administrator' || ($actor['role'] === 'editor'
            && (!isset($collection['editorIds']) || in_array($actor['id'], $collection['editorIds'], true)));
    }

    public static function validateEditorIds(mixed $ids): void
    {
        if (!is_array($ids) || !array_is_list($ids) || count($ids) > 100) {
            throw new DomainException('Invalid collection editor assignments.');
        }
        $seen = [];
        foreach ($ids as $id) {
            if (!is_string($id) || !preg_match('/\A[a-f0-9]{32}\z/', $id) || isset($seen[$id])) {
                throw new DomainException('Invalid collection editor assignment.');
            }
            $seen[$id] = true;
        }
    }

    public static function scalarFieldTypes(): array
    {
        return array_diff_key(self::FIELD_TYPES, ['image' => true, 'relationship' => true]);
    }

    public static function changeScalarFieldType(array $collection, string $key, string $type): array
    {
        $current = $collection['fields'][$key]['type'] ?? '';
        $allowed = self::scalarFieldTypes();
        if (!isset($allowed[$current], $allowed[$type]) || $current === $type) {
            throw new DomainException('Choose a different scalar type for this field.');
        }
        foreach ($collection['entries'] as $entry) {
            foreach ([$entry['draft'], $entry['published'], ...array_values($entry['revisions'] ?? [])] as $snapshot) {
                $value = $snapshot['fields'][$key] ?? '';
                if (!self::validFieldValue($type, $value)) {
                    throw new DomainException('A draft, published entry or revision contains a value incompatible with this type.');
                }
            }
        }
        $collection['fields'][$key]['type'] = $type;
        return $collection;
    }

    public static function validChoices(mixed $options): bool
    {
        if (!is_array($options) || count($options) < 1 || count($options) > 32) return false;
        foreach ($options as $key => $label) {
            if (!Plugins::validId($key) || !is_string($label) || trim($label) === ''
                || strlen($label) > 200 || preg_match('//u', $label) !== 1) return false;
        }
        return true;
    }

    private static function validFieldDefinition(array $field): bool
    {
        $type = $field['type'] ?? null;
        if (!is_string($type)) return false;
        if (isset(self::FIELD_TYPES[$type])) return !array_key_exists('options', $field);
        $parts = explode('/', $type, 2);
        return count($parts) === 2 && Plugins::validId($parts[0]) && Plugins::validId($parts[1])
            && self::validChoices($field['options'] ?? null);
    }

    public static function validFieldValue(string $type, string $value): bool
    {
        if (preg_match('//u', $value) !== 1) return false;
        if ($value === '') return true;
        return match ($type) {
            'text' => strlen($value) <= 1000,
            'textarea' => strlen($value) <= 10000,
            'number' => preg_match('/\A-?(?:0|[1-9][0-9]{0,11})(?:\.[0-9]{1,6})?\z/', $value) === 1,
            'date' => self::validDate($value),
            'url' => BlockRegistry::validUrl($value),
            'image' => preg_match('/\A\?media=[a-f0-9]{32}\z/', $value) === 1,
            'boolean' => in_array($value, ['yes', 'no'], true),
            default => false,
        };
    }

    private static function validDate(string $value): bool
    {
        if (!preg_match('/\A[0-9]{4}-[0-9]{2}-[0-9]{2}\z/', $value) || str_starts_with($value, '0000')) return false;
        $date = DateTimeImmutable::createFromFormat('!Y-m-d', $value, new DateTimeZone('UTC'));
        return $date !== false && $date->format('Y-m-d') === $value;
    }

    private static function validateRelationshipGraph(array $collections): void
    {
        $state = [];
        $visit = static function (string $slug) use (&$visit, &$state, $collections): void {
            if (($state[$slug] ?? 0) === 1) throw new DomainException('Relationship collections cannot form a cycle.');
            if (($state[$slug] ?? 0) === 2) return;
            $state[$slug] = 1;
            foreach ($collections[$slug]['fields'] ?? [] as $field) {
                if ($field['type'] === 'relationship') $visit($field['target']);
            }
            $state[$slug] = 2;
        };
        foreach (array_keys($collections) as $slug) $visit((string) $slug);
    }

    public static function removeUnusedField(array $collection, string $key): array
    {
        foreach ($collection['entries'] as &$entry) {
            $clear = static function (?array $snapshot) use ($key): ?array {
                if (($snapshot['fields'][$key] ?? '') !== '') throw new DomainException('This field has a value in an entry or revision.');
                if ($snapshot !== null) unset($snapshot['fields'][$key]);
                return $snapshot;
            };
            $entry['draft'] = $clear($entry['draft']);
            $entry['published'] = $clear($entry['published']);
            foreach ($entry['revisions'] ?? [] as $version => $snapshot) {
                $entry['revisions'][$version] = $clear($snapshot);
            }
        }
        unset($entry, $collection['fields'][$key]);
        return $collection;
    }

    public static function fieldUsedByWidgets(array $pages, array $site, array $collection, string $slug, string $key): bool
    {
        $bound = static function (array $layout, array $seen = []) use (&$bound, $site, $key): bool {
            foreach (Layout::allBlocks($layout) as $block) {
                if ($block['type'] === 'core/entry-field' && ($block['attributes']['key'] ?? '') === $key) return true;
                if ($block['type'] !== 'core/global-block') continue;
                $id = $block['attributes']['reference'] ?? '';
                $global = $site['globalBlocks'][$id]['block'] ?? null;
                if ($global !== null && !isset($seen[$id])) {
                    $global += ['id' => 'global-widget'];
                    $nested = ['rows' => [['columns' => [['blocks' => [$global]]]]]];
                    if ($bound($nested, $seen + [$id => true])) return true;
                }
            }
            return false;
        };
        $usesLoop = static function (array $layout) use ($slug, $key, $bound): bool {
            foreach (Layout::allBlocks($layout) as $block) {
                $attributes = $block['attributes'];
                if (($attributes['collection'] ?? '') !== $slug) continue;
                if (in_array($block['type'], ['core/blog', 'core/recent-posts', 'core/post-carousel'], true)
                    && ($attributes['imageField'] ?? '') === $key) return true;
                if ($block['type'] !== 'core/post-loop') continue;
                if ($bound($attributes['template'] ?? ['rows' => []])) return true;
                foreach ($attributes['elements'] ?? [] as $element) {
                    if (($element['type'] ?? '') === 'field' && ($element['key'] ?? '') === $key) return true;
                }
            }
            return false;
        };
        $layouts = $site['reusableLayouts'] ?? [];
        $entryLayout = $collection['entryLayout'] ?? '';
        if (isset($layouts[$entryLayout]) && $bound($layouts[$entryLayout]['layout'])) return true;
        foreach ($layouts as $item) {
            if ($usesLoop($item['layout'])) return true;
        }
        foreach ($pages as $page) {
            foreach ([$page['draft'], $page['published'], ...array_values($page['revisions'] ?? [])] as $snapshot) {
                if ($snapshot !== null && $usesLoop($snapshot['layout'])) return true;
            }
        }
        foreach (['globalBlocks', 'blockPresets'] as $library) {
            foreach ($site[$library] ?? [] as $item) {
                $block = $item['block'] + ['id' => 'widget'];
                $layout = ['rows' => [['columns' => [['blocks' => [$block]]]]]];
                if ($usesLoop($layout)) return true;
            }
        }
        return false;
    }

    public static function categoryUsedByWidgets(array $pages, array $site, string $collection, string $category): bool
    {
        $usesCategory = static function (array $layout) use ($collection, $category): bool {
            foreach (Layout::allBlocks($layout) as $block) {
                if (in_array($block['type'], ['core/collection-list', 'core/blog', 'core/recent-posts', 'core/post-carousel', 'core/post-loop'], true)
                    && ($block['attributes']['collection'] ?? '') === $collection
                    && ($block['attributes']['category'] ?? '') === $category) return true;
            }
            return false;
        };
        foreach ($pages as $page) {
            foreach ([$page['draft'], $page['published'], ...array_values($page['revisions'] ?? [])] as $snapshot) {
                if ($snapshot !== null && $usesCategory($snapshot['layout'])) return true;
            }
        }
        foreach ($site['reusableLayouts'] ?? [] as $item) {
            if ($usesCategory($item['layout'])) return true;
        }
        foreach (['globalBlocks', 'blockPresets'] as $library) {
            foreach ($site[$library] ?? [] as $item) {
                $block = $item['block'];
                $block['id'] = 'widget';
                $layout = ['rows' => [['id' => 'row', 'columns' => [['id' => 'column', 'width' => 100, 'blocks' => [$block]]]]]];
                if ($usesCategory($layout)) return true;
            }
        }
        return false;
    }

    public static function categoryAncestors(array $collection, array $assigned): array
    {
        $parents = $collection['categoryParents'] ?? [];
        $expanded = [];
        foreach ($assigned as $key) {
            while ($key !== null && !isset($expanded[$key])) {
                $expanded[$key] = true;
                $key = $parents[$key] ?? null;
            }
        }
        return $expanded;
    }

    public static function categoryLabels(array $collection): array
    {
        $categories = $collection['categories'] ?? [];
        $labels = [];
        foreach ($categories as $key => $name) {
            $ancestors = array_reverse(array_keys(self::categoryAncestors($collection, [$key])));
            $labels[$key] = implode(' / ', array_map(static fn (string $id): string => $categories[$id], $ancestors));
        }
        return $labels;
    }

    private static function validateCategoryParents(mixed $parents, array $categories): void
    {
        if (!is_array($parents) || count($parents) > count($categories)) throw new DomainException('Invalid category hierarchy.');
        foreach ($parents as $key => $parent) {
            if (!isset($categories[$key]) || !is_string($parent) || !isset($categories[$parent])) {
                throw new DomainException('Choose an available parent category.');
            }
        }
        foreach ($parents as $key => $parent) {
            $ancestors = self::categoryAncestors(['categoryParents' => $parents], [$parent]);
            if (isset($ancestors[$key])) throw new DomainException('Categories cannot form a cycle.');
        }
    }

    public static function archivePage(array $collection, string $category, int $page): array
    {
        $published = [];
        foreach ($collection['entries'] as $id => $entry) {
            if ($entry['published'] === null || ($category !== ''
                && !isset(self::categoryAncestors($collection, $entry['published']['categories'] ?? [])[$category]))) continue;
            $published[$id] = $entry['published'];
        }
        $perPage = $collection['archivePageSize'] ?? 20;
        $pageCount = max(1, (int) ceil(count($published) / $perPage));
        return ['entries' => array_slice($published, ($page - 1) * $perPage, $perPage, true), 'pageCount' => $pageCount];
    }

    public static function validate(mixed $collections): void
    {
        if (!is_array($collections) || count($collections) > 100) {
            throw new DomainException('Invalid collections.');
        }
        foreach ($collections as $slug => $collection) {
            if ((!is_string($slug) && !is_int($slug)) || !preg_match('/\A[a-z0-9]+(?:-[a-z0-9]+)*\z/', (string) $slug)
                || strlen((string) $slug) > 80 || !is_array($collection)
                || !is_string($collection['title'] ?? null) || trim($collection['title']) === ''
                || strlen($collection['title']) > 200 || preg_match('//u', $collection['title']) !== 1
                || !is_int($collection['version'] ?? null) || $collection['version'] < 1
                || !is_array($collection['entries'] ?? null) || count($collection['entries']) > 1000) {
                throw new DomainException('Invalid collection document.');
            }
            if (array_key_exists('archivePageSize', $collection) && (!is_int($collection['archivePageSize'])
                || $collection['archivePageSize'] < 1 || $collection['archivePageSize'] > 50)) {
                throw new DomainException('Invalid collection archive page size.');
            }
            if (isset($collection['entryLayout']) && (!is_string($collection['entryLayout'])
                || !preg_match('/\A[a-f0-9]{32}\z/', $collection['entryLayout']))) {
                throw new DomainException('Invalid collection entry template.');
            }
            if (array_key_exists('editorIds', $collection)) self::validateEditorIds($collection['editorIds']);
            $fields = $collection['fields'] ?? [];
            if (!is_array($fields) || count($fields) > 20) throw new DomainException('Invalid collection fields.');
            if (array_key_exists('fieldVersion', $collection) && (!is_int($collection['fieldVersion'])
                || $collection['fieldVersion'] < count($fields))) throw new DomainException('Invalid field version.');
            foreach ($fields as $key => $field) {
                if (!is_string($key) || !preg_match('/\A[a-z][a-z0-9_-]{0,63}\z/', $key)
                    || !is_array($field) || !is_string($field['label'] ?? null)
                    || trim($field['label']) === '' || strlen($field['label']) > 200
                    || preg_match('//u', $field['label']) !== 1
                    || !self::validFieldDefinition($field)) {
                    throw new DomainException('Invalid collection field.');
                }
                if ($field['type'] === 'relationship' && (!is_string($field['target'] ?? null)
                    || !isset($collections[$field['target']]) || !is_array($collections[$field['target']]))) {
                    throw new DomainException('Relationship target collection is unavailable.');
                }
            }
            $categories = $collection['categories'] ?? [];
            if (!is_array($categories) || count($categories) > 100) throw new DomainException('Invalid collection categories.');
            if (array_key_exists('categoryVersion', $collection) && (!is_int($collection['categoryVersion'])
                || $collection['categoryVersion'] < count($categories))) throw new DomainException('Invalid category version.');
            foreach ($categories as $key => $label) {
                if (!is_string($key) || !preg_match('/\A[a-z][a-z0-9]*(?:-[a-z0-9]+)*\z/', $key)
                    || strlen($key) > 64 || !is_string($label) || trim($label) === ''
                    || strlen($label) > 200 || preg_match('//u', $label) !== 1) {
                    throw new DomainException('Invalid collection category.');
                }
            }
            self::validateCategoryParents($collection['categoryParents'] ?? [], $categories);
            foreach ($collection['entries'] as $id => $entry) {
                if (!is_string($id) || !preg_match('/\A[a-f0-9]{32}\z/', $id) || !is_array($entry)
                    || !is_int($entry['version'] ?? null) || $entry['version'] < 1
                    || !is_array($entry['draft'] ?? null) || !array_key_exists('published', $entry)
                    || !is_array($entry['revisions'] ?? []) || count($entry['revisions'] ?? []) > 30) {
                    throw new DomainException('Invalid collection entry.');
                }
                if (array_key_exists('publishedAt', $entry)) {
                    $timestamp = $entry['publishedAt'];
                    $date = is_string($timestamp) ? DateTimeImmutable::createFromFormat('!Y-m-d\TH:i:s.u\Z', $timestamp, new DateTimeZone('UTC')) : false;
                    if ($date === false || $date->format('Y-m-d\TH:i:s.u\Z') !== $timestamp) {
                        throw new DomainException('Invalid collection publication date.');
                    }
                }
                foreach ($entry['revisions'] ?? [] as $revision => $snapshot) {
                    if (!is_int($revision) || $revision < 1 || $revision >= $entry['version'] || !is_array($snapshot)) {
                        throw new DomainException('Invalid collection revision.');
                    }
                }
                foreach ([$entry['draft'], $entry['published'], ...array_values($entry['revisions'] ?? [])] as $snapshot) {
                    if ($snapshot === null) continue;
                    if (!is_array($snapshot) || !is_string($snapshot['title'] ?? null)
                        || trim($snapshot['title']) === '' || strlen($snapshot['title']) > 200
                        || !is_string($snapshot['body'] ?? null) || strlen($snapshot['body']) > 100000
                        || preg_match('//u', $snapshot['title'] . $snapshot['body']) !== 1) {
                        throw new DomainException('Invalid collection entry content.');
                    }
                    $assigned = $snapshot['categories'] ?? [];
                    if (!is_array($assigned) || !array_is_list($assigned) || count($assigned) > 20) {
                        throw new DomainException('Invalid entry categories.');
                    }
                    $seen = [];
                    foreach ($assigned as $key) {
                        if (!is_string($key) || !isset($categories[$key]) || isset($seen[$key])) {
                            throw new DomainException('Invalid entry category.');
                        }
                        $seen[$key] = true;
                    }
                    $values = $snapshot['fields'] ?? [];
                    if (!is_array($values) || count($values) > count($fields)) throw new DomainException('Invalid collection field values.');
                    foreach ($values as $key => $value) {
                        if (!is_string($key) || !isset($fields[$key]) || !is_string($value)) {
                            throw new DomainException('Invalid collection field value.');
                        }
                        $definition = $fields[$key];
                        if ($definition['type'] === 'relationship') {
                            if ($value !== '' && (!preg_match('/\A[a-f0-9]{32}\z/', $value)
                                || !isset($collections[$definition['target']]['entries'][$value]))) {
                                throw new DomainException('A relationship references an unavailable entry.');
                            }
                        } elseif (isset($definition['options']) ? ($value !== '' && !isset($definition['options'][$value]))
                            : !self::validFieldValue($definition['type'], $value)) {
                            throw new DomainException('Invalid collection field value.');
                        }
                    }
                }
            }
        }
        self::validateRelationshipGraph($collections);
    }
}
