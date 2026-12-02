<?php
declare(strict_types=1);

final class ExtensionArchive
{
    public const LIMIT = 8 * 1024 * 1024;
    private const EXPANDED_LIMIT = 32 * 1024 * 1024;

    public static function install(array $file, string $root, string $deployedRoot, callable $manifest): string
    {
        if (is_link($root) || (!is_dir($root) && !@mkdir($root, 0700))) {
            throw new DomainException('The private package directory is unavailable.');
        }
        $stage = $root . '/.stage-' . bin2hex(random_bytes(16));
        if (!@mkdir($stage, 0700)) throw new DomainException('The package could not be staged.');
        try {
            self::upload($file, $stage);
            $id = $manifest($stage);
            $target = $root . '/' . $id;
            $deployed = $deployedRoot . '/' . $id;
            if (file_exists($target) || is_link($target) || file_exists($deployed) || is_link($deployed)) {
                throw new DomainException('This package ID is already installed.');
            }
            if (!@rename($stage, $target)) throw new DomainException('The package could not be installed.');
            return $id;
        } finally {
            if (is_dir($stage)) self::discard($stage);
        }
    }

    public static function remove(string $directory): void
    {
        $retired = dirname($directory) . '/.removed-' . bin2hex(random_bytes(16));
        if (function_exists('opcache_invalidate')) {
            $entries = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($directory, FilesystemIterator::SKIP_DOTS));
            foreach ($entries as $entry) {
                if ($entry->isFile() && !$entry->isLink()) opcache_invalidate($entry->getPathname(), true);
            }
        }
        if (!@rename($directory, $retired)) throw new DomainException('The package could not be removed.');
        self::discard($retired);
    }

    private static function discard(string $directory): void
    {
        $entries = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($directory, FilesystemIterator::SKIP_DOTS),
            RecursiveIteratorIterator::CHILD_FIRST);
        foreach ($entries as $entry) {
            if ($entry->isDir() && !$entry->isLink()) rmdir($entry->getPathname());
            else unlink($entry->getPathname());
        }
        rmdir($directory);
    }

    private static function upload(array $file, string $destination): void
    {
        $path = $file['tmp_name'] ?? null;
        if (($file['error'] ?? null) !== UPLOAD_ERR_OK || !is_string($path) || !is_uploaded_file($path)) {
            throw new DomainException('Choose a ZIP package within the upload limit.');
        }
        if (!class_exists(ZipArchive::class)) throw new DomainException('Enable the PHP ZIP extension to install packages.');
        $size = filesize($path);
        if ($size === false || $size < 1 || $size > self::LIMIT) throw new DomainException('Choose a ZIP package up to 8 MB.');

        $zip = new ZipArchive();
        if ($zip->open($path, ZipArchive::RDONLY | ZipArchive::CHECKCONS) !== true) {
            throw new DomainException('The ZIP package could not be opened.');
        }

        try {
            $entries = self::entries($zip);
            foreach ($entries as $name => [$index, $size, $crc]) {
                $target = $destination . '/' . $name;
                $parent = dirname($target);
                if (!is_dir($parent) && !@mkdir($parent, 0700, true)) throw new DomainException('The package directory could not be written.');
                $contents = $zip->getFromIndex($index, $size + 1);
                if ($contents === false || strlen($contents) !== $size || crc32($contents) !== $crc) {
                    throw new DomainException('A ZIP package file could not be read.');
                }
                if (file_put_contents($target, $contents) !== $size) throw new DomainException('A package file could not be written.');
            }
        } finally {
            $zip->close();
        }
    }

    private static function entries(ZipArchive $zip): array
    {
        if ($zip->numFiles < 1 || $zip->numFiles > 256) throw new DomainException('A ZIP package must have 1 to 256 entries.');
        $seen = [];
        $entries = [];
        $total = 0;
        for ($index = 0; $index < $zip->numFiles; $index++) {
            $entry = $zip->statIndex($index);
            if ($entry === false || !$zip->getExternalAttributesIndex($index, $platform, $attributes)) {
                throw new DomainException('The ZIP package contains an unreadable entry.');
            }
            $directory = str_ends_with($entry['name'], '/');
            $name = $directory ? substr($entry['name'], 0, -1) : $entry['name'];
            $type = $platform === ZipArchive::OPSYS_UNIX ? ($attributes >> 16) & 0170000 : 0;
            if (!self::validPath($name) || isset($seen[$name]) || !in_array($type, [0, $directory ? 0040000 : 0100000], true)
                || ($entry['encryption_method'] ?? 0) !== 0) {
                throw new DomainException('The ZIP package contains an unsupported path or entry.');
            }
            $seen[$name] = true;
            if ($directory) continue;
            $total += $entry['size'];
            if ($entry['size'] > self::LIMIT || $total > self::EXPANDED_LIMIT) {
                throw new DomainException('The expanded ZIP package is too large.');
            }
            $entries[$name] = [$index, $entry['size'], $entry['crc']];
        }
        foreach ($seen as $name => $_) {
            for ($parent = dirname((string) $name); $parent !== '.'; $parent = dirname($parent)) {
                if (isset($entries[$parent])) throw new DomainException('The ZIP package contains conflicting paths.');
            }
        }
        return $entries;
    }

    private static function validPath(string $name): bool
    {
        if (strlen($name) > 180) return false;
        foreach (explode('/', $name) as $part) {
            if (!preg_match('/\A[a-z0-9_-]+(?:\.[a-z0-9_-]+)*\z/', $part)
                || preg_match('/\A(?:con|prn|aux|nul|com[0-9]|lpt[0-9])(?:\.|\z)/', $part)) return false;
        }
        return true;
    }
}
