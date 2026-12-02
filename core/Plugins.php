<?php
declare(strict_types=1);

final class Plugins
{
    public static function validId(mixed $id): bool
    {
        return is_string($id) && strlen($id) <= 64 && preg_match('/\A[a-z][a-z0-9]*(?:-[a-z0-9]+)*\z/', $id) === 1;
    }

    public static function validate(mixed $active, mixed $version): void
    {
        if (!is_int($version) || $version < 0 || !is_array($active) || !array_is_list($active) || count($active) > 32) {
            throw new DomainException('Invalid plugin settings.');
        }
        $seen = [];
        foreach ($active as $id) {
            if (!self::validId($id) || isset($seen[$id])) throw new DomainException('Invalid plugin identifier.');
            $seen[$id] = true;
        }
    }

    private static ?string $packageRoot = null;

    public static function setPackageRoot(string $root): void
    {
        self::$packageRoot = $root;
    }

    /** @return resource */
    public static function packageLock(bool $exclusive)
    {
        $path = self::$packageRoot . '.lock';
        $lock = !is_link($path) ? @fopen($path, 'c+b') : false;
        if ($lock === false) throw new RuntimeException('The plugin package lock is unavailable.');
        if (!flock($lock, $exclusive ? LOCK_EX : LOCK_SH)) {
            fclose($lock);
            throw new RuntimeException('The plugin package lock could not be acquired.');
        }
        return $lock;
    }

    public static function discover(): array
    {
        $plugins = [];
        $roots = [dirname(__DIR__) . '/plugins'];
        if (self::$packageRoot !== null && !is_link(self::$packageRoot)) $roots[] = self::$packageRoot;
        foreach ($roots as $root) {
            foreach (glob($root . '/*', GLOB_ONLYDIR) ?: [] as $directory) {
                $id = basename($directory);
                if (!self::validId($id) || isset($plugins[$id])) continue;
                $plugin = self::manifest($directory, $id);
                if ($plugin !== null) $plugins[$id] = $plugin;
            }
        }
        ksort($plugins, SORT_STRING);
        return $plugins;
    }

    private static function manifest(string $directory, ?string $expected = null): ?array
    {
        $path = $directory . '/plugin.json';
        $entry = $directory . '/plugin.php';
        if (is_link($directory) || is_link($path) || is_link($entry) || !is_file($path) || !is_file($entry)) return null;
        $size = filesize($path);
        if ($size === false || $size > 16384) return null;
        try { $data = json_decode((string) file_get_contents($path), true, 16, JSON_THROW_ON_ERROR); }
        catch (JsonException) { return null; }
        if (!is_array($data) || !self::validId($data['id'] ?? null)
            || ($expected !== null && $data['id'] !== $expected)
            || !is_string($data['name'] ?? null) || trim($data['name']) === '' || strlen($data['name']) > 100
            || preg_match('//u', $data['name']) !== 1) return null;
        foreach (['version', 'minPhp'] as $key) {
            if (!self::validVersion($data[$key] ?? null)) return null;
        }
        $requires = $data['requires'] ?? [];
        if (!is_array($requires) || count($requires) > 32) return null;
        foreach ($requires as $id => $minimum) {
            if (!self::validId($id) || $id === $data['id'] || !self::validVersion($minimum)) return null;
        }
        $settings = $data['settings'] ?? [];
        if (!is_array($settings) || count($settings) > 16) return null;
        foreach ($settings as $key => $definition) {
            if (!self::validId($key) || !is_array($definition)
                || !self::validSetting($definition['default'] ?? null)
                || !is_string($definition['label'] ?? null) || trim($definition['label']) === ''
                || strlen($definition['label']) > 100) return null;
        }
        return ['id' => $data['id'], 'name' => $data['name'], 'version' => $data['version'], 'directory' => $directory,
            'compatible' => version_compare(PHP_VERSION, $data['minPhp'], '>='), 'requires' => $requires, 'settings' => $settings];
    }

    private static function validSetting(mixed $value): bool
    {
        return is_string($value) && strlen($value) <= 500 && preg_match('/\A[^\p{Cc}]*\z/u', $value) === 1;
    }

    public static function validateSettings(mixed $settings): void
    {
        if (!is_array($settings) || count($settings) > 64) throw new DomainException('Invalid plugin settings.');
        foreach ($settings as $id => $values) {
            if (!self::validId($id) || !is_array($values) || count($values) > 16) {
                throw new DomainException('Invalid plugin settings.');
            }
            foreach ($values as $key => $value) {
                if (!self::validId($key) || !self::validSetting($value)) throw new DomainException('Invalid plugin setting.');
            }
        }
    }

    public static function configured(array $plugin, array $stored): array
    {
        $values = [];
        foreach ($plugin['settings'] as $key => $definition) {
            $values[$key] = $stored[$key] ?? $definition['default'];
        }
        return $values;
    }

    public static function submittedSettings(array $plugin, mixed $values): array
    {
        if (!is_array($values) || array_diff_key($values, $plugin['settings']) !== []
            || array_diff_key($plugin['settings'], $values) !== []) throw new DomainException('Reload the plugin settings form.');
        self::validateSettings([$plugin['id'] => $values]);
        return $values;
    }

    private static function validVersion(mixed $version): bool
    {
        return is_string($version) && strlen($version) <= 32 && preg_match('/\A[0-9]+\.[0-9]+\.[0-9]+\z/', $version) === 1;
    }

    public static function resolve(array $installed, array $active): array
    {
        $enabled = array_fill_keys($active, true);
        $ordered = $errors = $visiting = [];
        $visit = static function (string $id) use (&$visit, &$ordered, &$errors, &$visiting, $installed, $enabled): ?string {
            if (isset($ordered[$id])) return null;
            if (isset($errors[$id])) return $errors[$id];
            if (isset($visiting[$id])) return 'Plugin dependencies contain a cycle.';
            $plugin = $installed[$id] ?? null;
            if ($plugin === null || !$plugin['compatible']) return $errors[$id] = 'The plugin is unavailable or incompatible.';
            $visiting[$id] = true;
            try {
                foreach ($plugin['requires'] as $dependency => $minimum) {
                    $required = $installed[$dependency] ?? null;
                    if (!isset($enabled[$dependency]) || $required === null || version_compare($required['version'], $minimum, '<')) {
                        return $errors[$id] = "Requires active plugin $dependency version $minimum or newer.";
                    }
                    $issue = $visit($dependency);
                    if ($issue !== null) return $errors[$id] = $issue;
                }
                $ordered[$id] = $plugin;
                return null;
            } finally {
                unset($visiting[$id]);
            }
        };
        foreach ($active as $id) $visit($id);
        return [$ordered, $errors];
    }

    public static function isManaged(array $plugin): bool
    {
        return self::$packageRoot !== null && dirname($plugin['directory']) === self::$packageRoot;
    }

    public static function install(array $file, array $active): void
    {
        if (self::$packageRoot === null) throw new LogicException('Plugin package storage is not configured.');
        ExtensionArchive::install($file, self::$packageRoot, dirname(__DIR__) . '/plugins', static function (string $stage) use ($active): string {
            $plugin = self::manifest($stage);
            if ($plugin === null) throw new DomainException('A plugin package needs a valid manifest and entry file at the ZIP root.');
            if (!$plugin['compatible']) throw new DomainException('The plugin is incompatible with this PHP version.');
            if (in_array($plugin['id'], $active, true)) throw new DomainException('Deactivate this plugin ID before installing its package.');
            return $plugin['id'];
        });
    }

    public static function remove(string $id, array $active): void
    {
        if (in_array($id, $active, true)) throw new DomainException('Deactivate this plugin before removing its package.');
        $plugin = self::discover()[$id] ?? null;
        if ($plugin === null || !self::isManaged($plugin)) throw new DomainException('Choose a dashboard-installed plugin.');
        ExtensionArchive::remove($plugin['directory']);
    }

    public static function register(BlockRegistry $registry, array $site): void
    {
        $active = $site['activePlugins'] ?? [];
        self::validate($active, $site['pluginVersion'] ?? 0);
        $settings = $site['pluginSettings'] ?? [];
        self::validateSettings($settings);
        [$ordered] = self::resolve(self::discover(), $active);
        foreach ($ordered as $plugin) {
            $path = $plugin['directory'] . '/plugin.php';
            if (is_link($path) || !is_file($path)) continue;
            $register = require $path;
            if (!$register instanceof Closure) throw new RuntimeException('Plugin entry must return a registration closure.');
            $register($registry, $registry->hooks(), self::configured($plugin, $settings[$plugin['id']] ?? []));
        }
    }
}
