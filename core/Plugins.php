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
        $migrationVersion = $data['migrationVersion'] ?? 0;
        $migrations = $directory . '/migrations.php';
        if (!is_int($migrationVersion) || $migrationVersion < 0 || $migrationVersion > 10000
            || ($migrationVersion > 0 && (!is_file($migrations) || is_link($migrations)))) return null;
        $collectionFields = $data['collectionFields'] ?? [];
        if (!is_array($collectionFields) || count($collectionFields) > 16) return null;
        foreach ($collectionFields as $key => $definition) {
            if (!self::validId($key) || !is_array($definition)
                || !is_string($definition['label'] ?? null) || trim($definition['label']) === ''
                || strlen($definition['label']) > 100 || !Collections::validChoices($definition['options'] ?? null)) return null;
        }
        $admin = $data['admin'] ?? null;
        if ($admin !== null) {
            $screen = $directory . '/admin.php';
            if (!is_array($admin) || !is_string($admin['label'] ?? null) || trim($admin['label']) === ''
                || strlen($admin['label']) > 100 || !in_array($admin['role'] ?? null, ['administrator', 'editor'], true)
                || !is_file($screen) || is_link($screen)) return null;
        }
        $scheduledJobs = $data['scheduledJobs'] ?? [];
        if (!is_array($scheduledJobs) || count($scheduledJobs) > 8) return null;
        if ($scheduledJobs !== []) {
            $schedule = $directory . '/schedule.php';
            if (is_link($schedule) || !is_file($schedule)) return null;
        }
        foreach ($scheduledJobs as $id => $job) {
            if (!self::validId($id) || !is_array($job) || !is_string($job['label'] ?? null)
                || trim($job['label']) === '' || strlen($job['label']) > 100
                || !is_int($job['interval'] ?? null) || $job['interval'] < 60 || $job['interval'] > 604800) return null;
        }
        try { $range = ReleaseUpdate::extensionRange($data); }
        catch (DomainException) { return null; }
        return ['id' => $data['id'], 'name' => $data['name'], 'version' => $data['version'], 'directory' => $directory,
            'minPhp' => $data['minPhp'], 'compatible' => version_compare(PHP_VERSION, $data['minPhp'], '>='), 'requires' => $requires, 'settings' => $settings, 'migrationVersion' => $migrationVersion, 'admin' => $admin, 'collectionFields' => $collectionFields,
            'scheduledJobs' => $scheduledJobs] + $range;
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

    public static function validateMigrationVersions(mixed $versions): void
    {
        if (!is_array($versions) || count($versions) > 64) throw new DomainException('Invalid plugin migration versions.');
        foreach ($versions as $id => $version) {
            if (!self::validId($id) || !is_int($version) || $version < 1 || $version > 10000) {
                throw new DomainException('Invalid plugin migration version.');
            }
        }
    }

    public static function migrate(array $site, array $plugin): array
    {
        $versions = $site['pluginMigrationVersions'] ?? [];
        self::validateMigrationVersions($versions);
        $id = $plugin['id'];
        $current = $versions[$id] ?? 0;
        $target = $plugin['migrationVersion'];
        if ($current === $target) return $site;
        if ($current > $target) throw new DomainException('Install a plugin version compatible with the saved settings schema.');

        $settings = $site['pluginSettings'] ?? [];
        self::validateSettings($settings);
        $values = $settings[$id] ?? [];
        try {
            $steps = require $plugin['directory'] . '/migrations.php';
            if (!is_array($steps) || count($steps) > 10000) throw new RuntimeException('Invalid migration list.');
            for ($next = $current + 1; $next <= $target; $next++) {
                if (!($steps[$next] ?? null) instanceof Closure) throw new RuntimeException('Missing migration step ' . $next);
                $values = $steps[$next]($values);
                self::validateSettings([$id => $values]);
            }
        } catch (Throwable $error) {
            error_log('Plugin migration failed for ' . $id . ' (' . $error::class . ').');
            throw new DomainException('Plugin migration failed. The saved settings were preserved.');
        }
        $versions[$id] = $target;
        $settings[$id] = $values;
        self::validateMigrationVersions($versions);
        self::validateSettings($settings);
        $site['pluginMigrationVersions'] = $versions;
        $site['pluginSettings'] = $settings;
        return $site;
    }

    private static function validVersion(mixed $version): bool
    {
        return is_string($version) && strlen($version) <= 32 && preg_match('/\A[0-9]+\.[0-9]+\.[0-9]+\z/', $version) === 1;
    }

    public static function resolve(array $installed, array $active, array $versions = []): array
    {
        $enabled = array_fill_keys($active, true);
        $ordered = $errors = $visiting = [];
        $visit = static function (string $id) use (&$visit, &$ordered, &$errors, &$visiting, $installed, $enabled, $versions): ?string {
            if (isset($ordered[$id])) return null;
            if (isset($errors[$id])) return $errors[$id];
            if (isset($visiting[$id])) return 'Plugin dependencies contain a cycle.';
            $plugin = $installed[$id] ?? null;
            if ($plugin === null || !$plugin['compatible']) return $errors[$id] = 'The plugin is unavailable or incompatible.';
            $target = $plugin['migrationVersion'] ?? 0;
            $current = $versions[$id] ?? 0;
            if ($current < $target) return $errors[$id] = 'Apply the pending plugin migrations.';
            if ($current > $target) return $errors[$id] = 'The installed plugin is older than its saved settings schema.';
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

    public static function collectionFields(array $site): array
    {
        [$running] = self::resolve(self::discover(), $site['activePlugins'] ?? [], $site['pluginMigrationVersions'] ?? []);
        $fields = [];
        foreach ($running as $id => $plugin) {
            foreach ($plugin['collectionFields'] as $key => $definition) $fields[$id . '/' . $key] = $definition;
        }
        return $fields;
    }

    public static function adminScreens(array $site, array $actor): array
    {
        $active = $site['activePlugins'] ?? [];
        self::validate($active, $site['pluginVersion'] ?? 0);
        [$running] = self::resolve(self::discover(), $active, $site['pluginMigrationVersions'] ?? []);
        return array_filter($running, static fn (array $plugin): bool => $plugin['admin'] !== null
            && ($actor['role'] === 'administrator' || $actor['role'] === $plugin['admin']['role']));
    }

    public static function adminMarkup(array $plugin, array $site): string
    {
        $render = require $plugin['directory'] . '/admin.php';
        if (!$render instanceof Closure) throw new RuntimeException('Plugin admin entry must return a closure.');
        $settings = self::configured($plugin, $site['pluginSettings'][$plugin['id']] ?? []);
        $markup = $render($settings);
        if (!is_string($markup)) throw new RuntimeException('Plugin admin screen must return HTML.');
        return $markup;
    }

    public static function register(BlockRegistry $registry, array $site): void
    {
        $active = $site['activePlugins'] ?? [];
        self::validate($active, $site['pluginVersion'] ?? 0);
        $settings = $site['pluginSettings'] ?? [];
        self::validateSettings($settings);
        $versions = $site['pluginMigrationVersions'] ?? [];
        self::validateMigrationVersions($versions);
        [$ordered] = self::resolve(self::discover(), $active, $versions);
        foreach ($ordered as $plugin) {
            $path = $plugin['directory'] . '/plugin.php';
            if (is_link($path) || !is_file($path)) continue;
            $register = require $path;
            if (!$register instanceof Closure) throw new RuntimeException('Plugin entry must return a registration closure.');
            $register($registry, $registry->hooks(), self::configured($plugin, $settings[$plugin['id']] ?? []));
        }
    }
}
