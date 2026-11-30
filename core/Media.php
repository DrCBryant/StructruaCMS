<?php
declare(strict_types=1);

final class Media
{
    public const MAX_BYTES = 5 * 1024 * 1024;

    private const TYPES = [
        IMAGETYPE_JPEG => 'image/jpeg',
        IMAGETYPE_PNG => 'image/png',
        IMAGETYPE_GIF => 'image/gif',
        IMAGETYPE_WEBP => 'image/webp',
    ];

    public static function upload(Store $store, array $file, string $title, string $alt, ?string $id = null, string $version = ''): void
    {
        $temp = $file['tmp_name'] ?? '';
        if (($file['error'] ?? null) !== UPLOAD_ERR_OK || !is_string($temp) || !is_uploaded_file($temp)) {
            throw new DomainException('Choose a supported image within the upload limit.');
        }
        $bytes = file_get_contents($temp, false, null, 0, self::MAX_BYTES + 1);
        if ($bytes === false || strlen($bytes) > self::MAX_BYTES) {
            throw new DomainException('Images must be 5 MB or smaller.');
        }
        $image = @getimagesizefromstring($bytes);
        if ($image === false || !isset(self::TYPES[$image[2]]) || $image[0] < 1 || $image[1] < 1
            || $image[0] > 8192 || $image[1] > 8192 || $image[0] * $image[1] > 24000000) {
            throw new DomainException('Upload a JPEG, PNG, GIF, or WebP within the supported image dimensions.');
        }
        $title = trim($title);
        $alt = trim($alt);
        if ($title === '' || strlen($title) > 200 || strlen($alt) > 500
            || preg_match('//u', $title) !== 1 || preg_match('//u', $alt) !== 1) {
            throw new DomainException('Enter a valid image title and alternative text.');
        }
        $replacing = $id !== null;
        $id ??= bin2hex(random_bytes(16));
        if (!preg_match('/\A[a-f0-9]{32}\z/', $id)) {
            throw new DomainException('Choose an uploaded image.');
        }
        $record = ['schemaVersion' => 1, 'id' => $id, 'title' => $title, 'alt' => $alt,
            'mime' => self::TYPES[$image[2]], 'width' => $image[0], 'height' => $image[1], 'bytes' => strlen($bytes)];
        $store->locked(function () use ($store, $id, $record, $bytes, $version, $replacing): void {
            $current = $store->read('media/' . $id);
            if ($replacing && ($current === null || ($current['blobVersion'] ?? '') !== $version)
                || !$replacing && $current !== null) {
                throw new DomainException('This image changed. Reload the media library and try again.');
            }
            $store->writeMedia($id, $record, $bytes);
        }, true);
    }

    public static function references(array $snapshot): array
    {
        $ids = [];
        array_walk_recursive($snapshot, static function (mixed $value) use (&$ids): void {
            if (is_string($value)
                && preg_match('~\A(?:(?:\./)?index\.php|/(?!/)[^?#]*index\.php)?\?media=([a-f0-9]{32})(?:\z|[&#])~', $value, $match)) {
                $ids[$match[1]] = true;
            }
        });
        return array_keys($ids);
    }

    public static function usage(array $pages): array
    {
        $usage = [];
        foreach ($pages as $page) {
            $snapshots = [$page['draft'], $page['published'], ...array_values($page['revisions'])];
            foreach ($snapshots as $snapshot) {
                if ($snapshot === null) {
                    continue;
                }
                foreach (self::references($snapshot) as $id) {
                    $usage[$id][$page['id']] = true;
                }
            }
        }
        return $usage;
    }

    public static function delete(Store $store, string $id): void
    {
        if (!preg_match('/\A[a-f0-9]{32}\z/', $id)) {
            throw new DomainException('Choose an uploaded image.');
        }
        $store->locked(function () use ($store, $id): void {
            if (isset(self::usage($store->pages())[$id])) {
                throw new DomainException('This image is referenced by a page or its revision history.');
            }
            $store->deleteMedia($id);
        }, true);
    }

    public static function serve(Store $store, string $id): void
    {
        $image = preg_match('/\A[a-f0-9]{32}\z/', $id)
            ? $store->locked(fn () => $store->readMedia($id))
            : null;
        if ($image === null) {
            http_response_code(404);
            echo 'Media unavailable.';
            return;
        }
        [$record, $bytes] = $image;
        if (!in_array($record['mime'] ?? null, self::TYPES, true)) {
            throw new RuntimeException('Unsupported stored media type.');
        }
        header('Content-Type: ' . $record['mime']);
        header('Content-Length: ' . strlen($bytes));
        header('Cache-Control: public, no-cache');
        if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'HEAD') {
            echo $bytes;
        }
    }
}
