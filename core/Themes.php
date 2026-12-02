<?php
declare(strict_types=1);

final class Themes
{
    public static function validId(mixed $id): bool
    {
        return is_string($id) && strlen($id) <= 64 && preg_match('/\A[a-z][a-z0-9]*(?:-[a-z0-9]+)*\z/', $id) === 1;
    }

    private static ?string $packageRoot = null;

    public static function setPackageRoot(string $root): void
    {
        self::$packageRoot = $root;
    }

    public static function discover(): array
    {
        $themes = [];
        $roots = [dirname(__DIR__) . '/themes'];
        if (self::$packageRoot !== null && !is_link(self::$packageRoot)) $roots[] = self::$packageRoot;
        foreach ($roots as $root) {
            foreach (glob($root . '/*', GLOB_ONLYDIR) ?: [] as $directory) {
                $id = basename($directory);
                if (!self::validId($id) || isset($themes[$id])) continue;
                $metadata = self::manifest($directory, $id);
                if ($metadata !== null) $themes[$id] = $metadata + ['directory' => $directory];
            }
        }
        ksort($themes, SORT_STRING);
        return $themes;
    }

    private static function manifest(string $directory, ?string $expected = null): ?array
    {
        if (is_link($directory)) return null;
        foreach (['theme.json', 'page.php', 'header.php', 'footer.php'] as $file) {
            if (!is_file($directory . '/' . $file) || is_link($directory . '/' . $file)) return null;
        }
        $manifest = $directory . '/theme.json';
        $size = filesize($manifest);
        if ($size === false || $size > 16384) return null;
        try { $metadata = json_decode((string) file_get_contents($manifest), true, 16, JSON_THROW_ON_ERROR); }
        catch (JsonException) { return null; }
        if (!is_array($metadata) || !self::validId($metadata['id'] ?? null)
            || ($expected !== null && $metadata['id'] !== $expected)
            || !is_string($metadata['name'] ?? null) || trim($metadata['name']) === ''
            || strlen($metadata['name']) > 100 || preg_match('//u', $metadata['name']) !== 1
            || !is_string($metadata['version'] ?? null) || !preg_match('/\A[0-9]+\.[0-9]+\.[0-9]+\z/', $metadata['version'])
            || strlen($metadata['version']) > 32) return null;
        return ['id' => $metadata['id'], 'name' => $metadata['name'], 'version' => $metadata['version']];
    }

    public static function install(array $file): void
    {
        $root = self::$packageRoot;
        if ($root === null || is_link($root) || (!is_dir($root) && !@mkdir($root, 0700))) {
            throw new DomainException('The private theme package directory is unavailable.');
        }
        $stage = $root . '/.stage-' . bin2hex(random_bytes(16));
        if (!mkdir($stage, 0700)) throw new DomainException('The theme package could not be staged.');
        try {
            ExtensionArchive::upload($file, $stage);
            $theme = self::manifest($stage);
            if ($theme === null) throw new DomainException('A theme package needs a valid manifest and required templates at the ZIP root.');
            $id = $theme['id'];
            $target = $root . '/' . $id;
            $bundled = dirname(__DIR__) . '/themes/' . $id;
            if (file_exists($target) || is_link($target) || file_exists($bundled) || is_link($bundled)) {
                throw new DomainException('This theme ID is already installed.');
            }
            if (!@rename($stage, $target)) throw new DomainException('The theme package could not be installed.');
        } finally {
            if (is_dir($stage)) self::discardStage($stage);
        }
    }

    private static function discardStage(string $stage): void
    {
        $entries = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($stage, FilesystemIterator::SKIP_DOTS),
            RecursiveIteratorIterator::CHILD_FIRST);
        foreach ($entries as $entry) {
            if ($entry->isDir()) rmdir($entry->getPathname());
            else unlink($entry->getPathname());
        }
        rmdir($stage);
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
        if (!self::validId($id)) return $default;
        $theme = self::discover()[$id] ?? null;
        if ($theme === null) return $default;
        $path = $theme['directory'] . '/' . $template . '.php';
        return is_file($path) && !is_link($path) ? $path : $default;
    }
}
