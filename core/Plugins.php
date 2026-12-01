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

    public static function discover(): array
    {
        $plugins = [];
        foreach (glob(dirname(__DIR__) . '/plugins/*', GLOB_ONLYDIR) ?: [] as $directory) {
            $id = basename($directory);
            $manifest = $directory . '/plugin.json';
            $entry = $directory . '/plugin.php';
            if (!self::validId($id) || is_link($directory) || is_link($manifest) || is_link($entry)
                || !is_file($manifest) || !is_file($entry)) continue;
            $size = filesize($manifest);
            if ($size === false || $size > 16384) continue;
            try { $data = json_decode((string) file_get_contents($manifest), true, 16, JSON_THROW_ON_ERROR); }
            catch (JsonException) { continue; }
            if (!is_array($data) || ($data['id'] ?? null) !== $id
                || !is_string($data['name'] ?? null) || trim($data['name']) === '' || strlen($data['name']) > 100
                || preg_match('//u', $data['name']) !== 1) continue;
            foreach (['version', 'minPhp'] as $key) {
                if (!is_string($data[$key] ?? null) || strlen($data[$key]) > 32
                    || !preg_match('/\A[0-9]+\.[0-9]+\.[0-9]+\z/', $data[$key])) continue 2;
            }
            $plugins[$id] = ['name' => $data['name'], 'version' => $data['version'],
                'compatible' => version_compare(PHP_VERSION, $data['minPhp'], '>=')];
        }
        ksort($plugins, SORT_STRING);
        return $plugins;
    }

    public static function register(BlockRegistry $registry, array $site): void
    {
        $active = $site['activePlugins'] ?? [];
        self::validate($active, $site['pluginVersion'] ?? 0);
        $installed = self::discover();
        foreach ($active as $id) {
            if (!isset($installed[$id]) || !$installed[$id]['compatible']) continue;
            $path = dirname(__DIR__) . '/plugins/' . $id . '/plugin.php';
            if (is_link($path) || !is_file($path)) continue;
            $register = require $path;
            if (!$register instanceof Closure) throw new RuntimeException('Plugin entry must return a registration closure.');
            $register($registry, $registry->hooks());
        }
    }
}
