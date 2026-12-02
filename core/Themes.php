<?php
declare(strict_types=1);

final class Themes
{
    public static function validId(mixed $id): bool
    {
        return is_string($id) && strlen($id) <= 64 && preg_match('/\A[a-z][a-z0-9]*(?:-[a-z0-9]+)*\z/', $id) === 1;
    }

    public static function discover(): array
    {
        $root = dirname(__DIR__) . '/themes';
        $themes = [];
        foreach (glob($root . '/*', GLOB_ONLYDIR) ?: [] as $directory) {
            $id = basename($directory);
            $manifest = $directory . '/theme.json';
            if (!self::validId($id) || is_link($directory) || is_link($manifest) || !is_file($manifest)
                || !is_file($directory . '/page.php') || is_link($directory . '/page.php')
                || !is_file($directory . '/header.php') || is_link($directory . '/header.php')
                || !is_file($directory . '/footer.php') || is_link($directory . '/footer.php')) continue;
            $size = filesize($manifest);
            if ($size === false || $size > 16384) continue;
            try { $metadata = json_decode((string) file_get_contents($manifest), true, 16, JSON_THROW_ON_ERROR); }
            catch (JsonException) { continue; }
            if (!is_array($metadata) || ($metadata['id'] ?? null) !== $id
                || !is_string($metadata['name'] ?? null) || trim($metadata['name']) === ''
                || strlen($metadata['name']) > 100 || preg_match('//u', $metadata['name']) !== 1
                || !is_string($metadata['version'] ?? null) || !preg_match('/\A[0-9]+\.[0-9]+\.[0-9]+\z/', $metadata['version'])
                || strlen($metadata['version']) > 32) continue;
            $themes[$id] = ['name' => $metadata['name'], 'version' => $metadata['version']];
        }
        ksort($themes, SORT_STRING);
        return $themes;
    }

    public static function activeId(array $site): string
    {
        $id = $site['theme'] ?? 'default';
        return self::validId($id) && isset(self::discover()[$id]) ? $id : 'default';
    }

    public static function template(array $site, string $template): string
    {
        $public = ['page', 'collection', 'search', 'contact-form'];
        $default = dirname(__DIR__) . '/themes/default/' . $template . '.php';
        if (!in_array($template, $public, true)) return $default;
        $id = $site['theme'] ?? 'default';
        if (!self::validId($id) || !isset(self::discover()[$id])) return $default;
        $path = dirname(__DIR__) . '/themes/' . $id . '/' . $template . '.php';
        return is_file($path) && !is_link($path) ? $path : $default;
    }
}
