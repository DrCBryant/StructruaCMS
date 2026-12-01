<?php
declare(strict_types=1);

final class Collections
{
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
            default => false,
        };
    }

    private static function validDate(string $value): bool
    {
        if (!preg_match('/\A[0-9]{4}-[0-9]{2}-[0-9]{2}\z/', $value) || str_starts_with($value, '0000')) return false;
        $date = DateTimeImmutable::createFromFormat('!Y-m-d', $value, new DateTimeZone('UTC'));
        return $date !== false && $date->format('Y-m-d') === $value;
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
            $fields = $collection['fields'] ?? [];
            if (!is_array($fields) || count($fields) > 20) throw new DomainException('Invalid collection fields.');
            foreach ($fields as $key => $field) {
                if (!is_string($key) || !preg_match('/\A[a-z][a-z0-9_-]{0,63}\z/', $key)
                    || !is_array($field) || !is_string($field['label'] ?? null)
                    || trim($field['label']) === '' || strlen($field['label']) > 200
                    || preg_match('//u', $field['label']) !== 1
                    || !in_array($field['type'] ?? null, ['text', 'textarea', 'number', 'date', 'url'], true)) {
                    throw new DomainException('Invalid collection field.');
                }
            }
            $categories = $collection['categories'] ?? [];
            if (!is_array($categories) || count($categories) > 100) throw new DomainException('Invalid collection categories.');
            foreach ($categories as $key => $label) {
                if (!is_string($key) || !preg_match('/\A[a-z][a-z0-9]*(?:-[a-z0-9]+)*\z/', $key)
                    || strlen($key) > 64 || !is_string($label) || trim($label) === ''
                    || strlen($label) > 200 || preg_match('//u', $label) !== 1) {
                    throw new DomainException('Invalid collection category.');
                }
            }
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
                        if (!is_string($key) || !isset($fields[$key]) || !is_string($value)
                            || !self::validFieldValue($fields[$key]['type'], $value)) {
                            throw new DomainException('Invalid collection field value.');
                        }
                    }
                }
            }
        }
    }
}
