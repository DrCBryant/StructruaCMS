<?php
declare(strict_types=1);

final class PageDocument
{
    public const TEMPLATES = ['default' => 'With site navigation', 'full-width' => 'Full width'];
    public const INDEXING = ['allow', 'exclude'];

    public static function validTemplate(mixed $template): bool
    {
        if (!is_string($template)) return false;
        if (isset(self::TEMPLATES[$template])) return true;
        $parts = explode(':', $template, 2);
        return count($parts) === 2 && Themes::validId($parts[0]) && Themes::validId($parts[1]);
    }

    public static function validCanonical(mixed $url): bool
    {
        return $url === '' || (is_string($url) && strlen($url) <= 2048
            && filter_var($url, FILTER_VALIDATE_URL) !== false
            && in_array(strtolower((string) parse_url($url, PHP_URL_SCHEME)), ['http', 'https'], true)
            && parse_url($url, PHP_URL_USER) === null && parse_url($url, PHP_URL_FRAGMENT) === null
            && !str_contains($url, chr(92)));
    }
    public static function validate(array $record, string $id): void
    {
        if (($record['schemaVersion'] ?? null) !== 1 || ($record['id'] ?? null) !== $id
            || !is_int($record['version'] ?? null) || $record['version'] < 1
            || !self::isSnapshot($record['draft'] ?? null)
            || (array_key_exists('authorId', $record) && (!is_string($record['authorId'])
                || !preg_match('/\A[a-f0-9]{32}\z/', $record['authorId'])))
            || !is_bool($record['archived'] ?? false)
            || (($record['archived'] ?? false) && ($record['published'] ?? null) !== null)
            || (array_key_exists('publishAt', $record) && (!is_int($record['publishAt'])
                || $record['publishAt'] < 1 || $record['publishAt'] > 253402300799 || ($record['archived'] ?? false)))
            || !array_key_exists('published', $record)
            || ($record['published'] !== null && !self::isSnapshot($record['published']))
            || !is_array($record['revisions'] ?? null) || count($record['revisions']) > 30) {
            throw new RuntimeException('Invalid page document.');
        }
        if (array_key_exists('redirects', $record)) {
            if (!is_array($record['redirects'])) {
                throw new RuntimeException('Invalid page redirects.');
            }
            foreach ($record['redirects'] as $path => $redirect) {
                if (!is_string($path) || !preg_match('~\A(?:/[a-z0-9]+(?:-[a-z0-9]+)*)+\z~', $path)
                    || !is_array($redirect) || !is_string($redirect['id'] ?? null)
                    || !preg_match('/\A[a-f0-9]{32}\z/', $redirect['id'])
                    || !is_int($redirect['sequence'] ?? null) || $redirect['sequence'] < 1) {
                    throw new RuntimeException('Invalid page redirect.');
                }
            }
        }
        foreach ($record['revisions'] as $version => $revision) {
            if (!is_int($version) || $version < 1 || $version >= $record['version'] || !self::isSnapshot($revision)) {
                throw new RuntimeException('Invalid page revision.');
            }
        }
    }

    private static function isSnapshot(mixed $snapshot): bool
    {
        if (!is_array($snapshot) || !is_array($snapshot['layout'] ?? null)) {
            return false;
        }
        try {
            Layout::validate($snapshot['layout']);
        } catch (DomainException) {
            return false;
        }
        return is_string($snapshot['title'] ?? null)
            && trim($snapshot['title']) !== '' && strlen($snapshot['title']) <= 200
            && is_string($snapshot['slug'] ?? null) && strlen($snapshot['slug']) <= 100
            && preg_match('/\A[a-z0-9]+(?:-[a-z0-9]+)*\z/', $snapshot['slug']) === 1
            && array_key_exists('parentId', $snapshot)
            && ($snapshot['parentId'] === null || (is_string($snapshot['parentId'])
                && preg_match('/\A[a-f0-9]{32}\z/', $snapshot['parentId']) === 1))
            && is_string($snapshot['body'] ?? null) && strlen($snapshot['body']) <= 100000
            && is_int($snapshot['position'] ?? 0)
            && ($snapshot['position'] ?? 0) >= 0 && ($snapshot['position'] ?? 0) <= 999999
            && is_bool($snapshot['navigationVisible'] ?? true)
            && (!array_key_exists('template', $snapshot) || self::validTemplate($snapshot['template']))
            && (!array_key_exists('indexing', $snapshot) || in_array($snapshot['indexing'], self::INDEXING, true))
            && (!array_key_exists('canonical', $snapshot) || self::validCanonical($snapshot['canonical']))
            && (!array_key_exists('sharingImage', $snapshot) || self::validCanonical($snapshot['sharingImage']))
            && is_string($snapshot['seoTitle'] ?? '') && strlen($snapshot['seoTitle'] ?? '') <= 200
            && is_string($snapshot['seoDescription'] ?? '') && strlen($snapshot['seoDescription'] ?? '') <= 400;
    }
}
