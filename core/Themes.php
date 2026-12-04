<?php
declare(strict_types=1);

final class Themes
{
    public static function validId(mixed $id): bool
    {
        return is_string($id) && strlen($id) <= 64 && preg_match('/\A[a-z][a-z0-9]*(?:-[a-z0-9]+)*\z/', $id) === 1;
    }

    private const PUBLIC_TEMPLATES = ['page', 'collection', 'search', 'contact-form'];
    private static ?string $packageRoot = null;

    public static function setPackageRoot(string $root): void
    {
        self::$packageRoot = $root;
    }

    /** @return resource */
    public static function packageLock(bool $exclusive = false)
    {
        if (self::$packageRoot === null) throw new LogicException('Theme package storage is not configured.');
        $path = self::$packageRoot . '.lock';
        $lock = !is_link($path) ? @fopen($path, 'c+b') : false;
        if ($lock === false) throw new RuntimeException('The theme package lock is unavailable.');
        if (!flock($lock, $exclusive ? LOCK_EX : LOCK_SH)) {
            fclose($lock);
            throw new RuntimeException('The theme package lock could not be acquired.');
        }
        return $lock;
    }

    public static function isManaged(array $theme): bool
    {
        return self::$packageRoot !== null && dirname($theme['directory']) === self::$packageRoot;
    }

    public static function needsPackageLock(array $site, string $template): bool
    {
        if (!in_array($template, self::PUBLIC_TEMPLATES, true)) return false;
        $id = $site['theme'] ?? 'default';
        return self::$packageRoot !== null && $id !== 'default' && self::validId($id);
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
        $templates = $metadata['templates'] ?? [];
        if (!is_array($templates) || count($templates) > 32 || ($templates !== [] && is_link($directory . '/templates'))) return null;
        foreach ($templates as $id => $label) {
            if (!self::validId($id) || !is_string($label) || trim($label) === '' || strlen($label) > 100) return null;
            $path = $directory . '/templates/' . $id . '.php';
            if (!is_file($path) || is_link($path)) return null;
        }
        try { $range = ReleaseUpdate::extensionRange($metadata); }
        catch (DomainException) { return null; }
        return ['id' => $metadata['id'], 'name' => $metadata['name'], 'version' => $metadata['version'], 'templates' => $templates] + $range;
    }

    public static function install(array $file): void
    {
        if (self::$packageRoot === null) throw new LogicException('Theme package storage is not configured.');
        ExtensionArchive::install($file, self::$packageRoot, dirname(__DIR__) . '/themes', static function (string $stage): string {
            $theme = self::manifest($stage);
            if ($theme === null) throw new DomainException('A theme package needs a valid manifest and required templates at the ZIP root.');
            return $theme['id'];
        });
    }

    public static function remove(string $id, string $active): void
    {
        $theme = self::discover()[$id] ?? null;
        if ($theme === null || !self::isManaged($theme)) throw new DomainException('Choose a dashboard-installed theme.');
        if ($id === $active) throw new DomainException('Activate a different theme before removing this package.');

        ExtensionArchive::remove($theme['directory']);
    }

    public static function activeId(array $site): string
    {
        $id = $site['theme'] ?? 'default';
        return self::validId($id) && isset(self::discover()[$id]) ? $id : 'default';
    }

    public static function pageChoices(array $site, ?string $current = null): array
    {
        $choices = PageDocument::TEMPLATES;
        $id = $site['theme'] ?? 'default';
        $theme = self::validId($id) ? (self::discover()[$id] ?? null) : null;
        foreach ($theme['templates'] ?? [] as $key => $label) $choices[$id . ':' . $key] = $label;
        if ($current !== null && PageDocument::validTemplate($current) && !isset($choices[$current])) {
            $choices[$current] = 'Unavailable template (' . $current . ')';
        }
        return $choices;
    }

    public static function template(array $site, string $template, string $pageChoice = 'default'): string
    {
        $default = dirname(__DIR__) . '/themes/default/' . $template . '.php';
        if (!in_array($template, self::PUBLIC_TEMPLATES, true)) return $default;
        $id = $site['theme'] ?? 'default';
        if (!self::validId($id)) return $default;
        $theme = self::discover()[$id] ?? null;
        if ($theme === null) return $default;
        $prefix = $id . ':';
        if ($template === 'page' && str_starts_with($pageChoice, $prefix)) {
            $key = substr($pageChoice, strlen($prefix));
            if (isset($theme['templates'][$key])) return $theme['directory'] . '/templates/' . $key . '.php';
        }
        $path = $theme['directory'] . '/' . $template . '.php';
        return is_file($path) && !is_link($path) ? $path : $default;
    }
}
