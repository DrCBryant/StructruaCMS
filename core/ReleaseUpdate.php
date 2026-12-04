<?php
declare(strict_types=1);

final class ReleaseUpdate
{
    public const MAX_PACKAGE_BYTES = 32 * 1024 * 1024;
    private const VERSION_PATTERN = '/\A[0-9]{1,6}\.[0-9]{1,6}\.[0-9]{1,6}(?:-beta\.[0-9]{1,6})?\z/';

    public static function extensionRange(array $manifest): array
    {
        $range = [];
        foreach (['minStructura', 'maxStructura'] as $key) {
            if (!array_key_exists($key, $manifest)) continue;
            $version = $manifest[$key];
            if (!is_string($version) || !preg_match(self::VERSION_PATTERN, $version)) {
                throw new DomainException('Invalid Structura compatibility version.');
            }
            $range[$key] = $version;
        }
        if (isset($range['minStructura'], $range['maxStructura'])
            && version_compare($range['minStructura'], $range['maxStructura'], '>')) {
            throw new DomainException('Choose a maximum Structura version at or above the minimum.');
        }
        return $range;
    }

    public static function installedVersion(): string
    {
        $path = dirname(__DIR__) . '/VERSION';
        $version = is_file($path) ? trim((string) @file_get_contents($path, false, null, 0, 128)) : '';
        return preg_match(self::VERSION_PATTERN, $version) ? $version : '';
    }

    private static function publicKey(): ?string
    {
        if (!function_exists('sodium_crypto_sign_verify_detached')) return null;
        $key = base64_decode((string) getenv('STRUCTURA_RELEASE_PUBLIC_KEY'), true);
        return is_string($key) && strlen($key) === SODIUM_CRYPTO_SIGN_PUBLICKEYBYTES ? $key : null;
    }

    public static function available(string $version): bool
    {
        return $version !== '' && self::publicKey() !== null && class_exists(ZipArchive::class);
    }

    public static function packageVersion(string $path): string
    {
        $archive = new ZipArchive();
        if ($archive->open($path, ZipArchive::RDONLY) !== true) {
            throw new DomainException('The release package is not a readable ZIP.');
        }
        try {
            $entry = $archive->statName('VERSION');
            $version = $entry !== false && $entry['size'] <= 128 ? $archive->getFromName('VERSION') : false;
            $version = is_string($version) ? trim($version) : '';
            if (!preg_match(self::VERSION_PATTERN, $version)) throw new DomainException('The ZIP lacks a valid release version.');
            return $version;
        } finally {
            $archive->close();
        }
    }

    public static function check(array $package, array $signedManifest, string $current, array $site): array
    {
        $key = self::publicKey();
        if ($key === null || !class_exists(ZipArchive::class) || $current === '') {
            throw new DomainException('Update verification requires a packaged installation, a configured public key, and PHP Sodium and ZIP.');
        }
        $manifestPath = self::uploadPath($signedManifest, 8192);
        $packagePath = self::uploadPath($package, self::MAX_PACKAGE_BYTES);
        $envelope = self::decode((string) file_get_contents($manifestPath, false, null, 0, 8192));
        $signature = base64_decode(field($envelope, 'signature'), true);
        $payload = base64_decode(field($envelope, 'payload'), true);
        if (!is_string($signature) || strlen($signature) !== SODIUM_CRYPTO_SIGN_BYTES || !is_string($payload)
            || !sodium_crypto_sign_verify_detached($signature, $payload, $key)) {
            throw new DomainException('The release manifest signature could not be verified.');
        }
        $release = self::decode($payload);
        $version = field($release, 'version');
        $minimumPhp = field($release, 'minimumPhp');
        $digest = field($release, 'sha256');
        if (($release['application'] ?? null) !== 'Structura CMS' || ($release['format'] ?? null) !== 1
            || !preg_match(self::VERSION_PATTERN, $version)
            || !preg_match('/\A[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\z/', $minimumPhp)
            || !preg_match('/\A[a-f0-9]{64}\z/', $digest)) {
            throw new DomainException('The signed release manifest has an unsupported format.');
        }
        if (version_compare($version, $current, '<=')) throw new DomainException('Choose a newer release than the installed version.');
        if (version_compare(PHP_VERSION, $minimumPhp, '<')) throw new DomainException('The release requires a newer PHP version.');
        if (($release['storageSchema'] ?? null) !== $site['schemaVersion']) {
            throw new DomainException('The release expects a different storage schema.');
        }
        $actual = hash_file('sha256', $packagePath);
        if (!is_string($actual) || !hash_equals($digest, $actual)) {
            throw new DomainException('The ZIP does not match the signed release manifest.');
        }
        if (self::packageVersion($packagePath) !== $version) {
            throw new DomainException('The ZIP version does not match the signed release manifest.');
        }
        return [
            'version' => $version, 'sha256' => $digest,
            'extensions' => self::extensionReport($packagePath, $site, $version),
        ];
    }

    private static function extensionReport(string $path, array $site, string $version): array
    {
        $archive = new ZipArchive();
        if ($archive->open($path, ZipArchive::RDONLY) !== true) throw new DomainException('The verified ZIP could not be read.');
        try {
            $theme = $site['theme'] ?? 'default';
            if (!Themes::validId($theme)) $theme = 'default';
            $active = $site['activePlugins'] ?? [];
            Plugins::validate($active, $site['pluginVersion'] ?? 0);
            $installedThemes = Themes::discover();
            $items = [['Theme', $theme, 'themes/' . $theme . '/theme.json', $installedThemes[$theme] ?? null]];
            $installedPlugins = Plugins::discover();
            foreach ($active as $id) {
                $items[] = ['Plugin', $id, 'plugins/' . $id . '/plugin.json', $installedPlugins[$id] ?? null];
            }
            $rows = [];
            foreach ($items as [$type, $id, $entry, $installed]) {
                $candidate = $archive->statName($entry);
                $manifest = $installed;
                if ($candidate !== false) {
                    $bytes = $candidate['size'] <= 16384 ? $archive->getFromName($entry) : false;
                    $manifest = is_string($bytes) ? json_decode($bytes, true, 16) : null;
                }
                $rows[] = [
                    'type' => $type, 'id' => $id,
                    'source' => $candidate !== false ? 'Release ZIP' : 'Installed',
                    'status' => self::extensionStatus($manifest, $id, $type, $version),
                ];
            }
            return $rows;
        } finally {
            $archive->close();
        }
    }

    private static function extensionStatus(mixed $manifest, string $id, string $type, string $version): string
    {
        if (!is_array($manifest) || ($manifest['id'] ?? null) !== $id) return 'Manifest unavailable.';
        try {
            $range = self::extensionRange($manifest);
        } catch (DomainException) {
            return 'Invalid compatibility declaration.';
        }
        if ($type === 'Plugin') {
            $php = $manifest['minPhp'] ?? null;
            if (!is_string($php) || !preg_match('/\A[0-9]+\.[0-9]+\.[0-9]+\z/', $php)) {
                return 'Invalid minimum PHP version.';
            }
            if (version_compare(PHP_VERSION, $php, '<')) return 'Requires PHP ' . $php . ' or later.';
        }
        if (isset($range['minStructura']) && version_compare($version, $range['minStructura'], '<')) {
            return 'Requires Structura ' . $range['minStructura'] . ' or later.';
        }
        if (isset($range['maxStructura']) && version_compare($version, $range['maxStructura'], '>')) {
            return 'Declares support through Structura ' . $range['maxStructura'] . '.';
        }
        return $range === [] ? 'No Structura version range declared.' : 'Within the declared version range.';
    }

    private static function uploadPath(array $file, int $limit): string
    {
        $path = $file['tmp_name'] ?? null;
        if (($file['error'] ?? null) !== UPLOAD_ERR_OK || !is_string($path) || !is_uploaded_file($path)) {
            throw new DomainException('Upload the release ZIP and its signed manifest within the server upload limits.');
        }
        $size = filesize($path);
        if (!is_int($size) || $size < 1 || $size > $limit) {
            throw new DomainException('The release ZIP or signed manifest exceeds its size limit.');
        }
        return $path;
    }

    private static function decode(string $json): array
    {
        $value = json_decode($json, true, 8);
        if (!is_array($value) || array_is_list($value)) throw new DomainException('Choose a valid signed release manifest.');
        return $value;
    }
}
