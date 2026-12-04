<?php
declare(strict_types=1);

final class Media
{
    public const MAX_BYTES = 5 * 1024 * 1024;
    public const LIMIT_LABELS = ['image' => 'Images', 'document' => 'Documents', 'audio' => 'Audio', 'video' => 'Video'];

    public static function uploadLimits(array $site): array
    {
        $limits = $site['mediaUploadLimits'] ?? [];
        $version = $site['mediaUploadLimitVersion'] ?? 0;
        if (!is_int($version) || $version < 0 || !is_array($limits) || array_diff_key($limits, self::LIMIT_LABELS) !== []) {
            throw new DomainException('Invalid media upload settings.');
        }
        foreach ($limits as $megabytes) {
            if (!is_int($megabytes) || $megabytes < 1 || $megabytes * 1024 * 1024 > self::MAX_BYTES) {
                throw new DomainException('Choose media upload limits from 1 to 5 MiB.');
            }
        }
        return $limits + array_fill_keys(array_keys(self::LIMIT_LABELS), intdiv(self::MAX_BYTES, 1024 * 1024));
    }

    private static function enforceUploadLimit(array $site, string $kind, int $bytes): void
    {
        $limit = self::uploadLimits($site)[$kind];
        if ($bytes > $limit * 1024 * 1024) throw new DomainException("The configured limit for this file type is $limit MiB.");
    }

    private const TYPES = [
        IMAGETYPE_JPEG => 'image/jpeg',
        IMAGETYPE_PNG => 'image/png',
        IMAGETYPE_GIF => 'image/gif',
        IMAGETYPE_WEBP => 'image/webp',
    ];

    public static function validPdf(string $bytes): bool
    {
        return strlen($bytes) <= self::MAX_BYTES && preg_match('/\A%PDF-(?:1\.[0-7]|2\.0)[\r\n]/', $bytes) === 1
            && preg_match('/%%EOF[\x00\x09\x0a\x0c\x0d\x20]*\z/', $bytes) === 1;
    }

    public static function validWav(string $bytes): bool
    {
        $size = strlen($bytes);
        if ($size < 44 || $size > self::MAX_BYTES || substr($bytes, 0, 4) !== 'RIFF'
            || substr($bytes, 8, 4) !== 'WAVE' || unpack('V', substr($bytes, 4, 4))[1] !== $size - 8) return false;
        $offset = 12;
        $format = null;
        $dataSize = null;
        while ($offset + 8 <= $size) {
            $kind = substr($bytes, $offset, 4);
            $length = unpack('V', substr($bytes, $offset + 4, 4))[1];
            $offset += 8;
            if ($length > $size - $offset) return false;
            if ($kind === 'fmt ') {
                if ($format !== null || $length < 16) return false;
                $format = unpack('vformat/vchannels/Vrate/VbyteRate/valign/vbits', substr($bytes, $offset, 16));
            } elseif ($kind === 'data') {
                if ($dataSize !== null || $length === 0) return false;
                $dataSize = $length;
            }
            $offset += $length + ($length % 2);
            if ($offset > $size) return false;
        }
        if ($offset !== $size || $format === null || $dataSize === null || $format['format'] !== 1
            || !in_array($format['channels'], [1, 2], true) || $format['rate'] < 8000 || $format['rate'] > 192000
            || !in_array($format['bits'], [8, 16, 24, 32], true)) return false;
        $alignment = $format['channels'] * intdiv($format['bits'], 8);
        return $format['align'] === $alignment && $format['byteRate'] === $format['rate'] * $alignment
            && $dataSize % $alignment === 0;
    }

    public static function validWebm(string $bytes): bool
    {
        $size = strlen($bytes);
        if ($size < 20 || $size > self::MAX_BYTES || substr($bytes, 0, 4) !== "\x1a\x45\xdf\xa3") return false;
        $readVint = static function (int &$offset, bool $identifier = false) use ($bytes, $size): ?array {
            if ($offset >= $size) return null;
            $first = ord($bytes[$offset]);
            $mask = 0x80;
            $length = 1;
            while ($length <= 8 && ($first & $mask) === 0) { $mask >>= 1; $length++; }
            if ($length > ($identifier ? 4 : 8) || $offset + $length > $size) return null;
            $value = $identifier ? $first : ($first & ($mask - 1));
            $unknown = !$identifier && $value === $mask - 1;
            for ($i = 1; $i < $length; $i++) {
                $byte = ord($bytes[$offset + $i]);
                $unknown = $unknown && $byte === 255;
                if ($value > intdiv(PHP_INT_MAX - $byte, 256)) return null;
                $value = $value * 256 + $byte;
            }
            $offset += $length;
            return [$value, $unknown];
        };
        $offset = 4;
        $header = $readVint($offset);
        if ($header === null || $header[1] || $header[0] > 4096 || $header[0] > $size - $offset) return false;
        $headerEnd = $offset + $header[0];
        $docType = false;
        while ($offset < $headerEnd) {
            $id = $readVint($offset, true);
            $length = $readVint($offset);
            if ($id === null || $length === null || $length[1] || $length[0] > $headerEnd - $offset) return false;
            if ($id[0] === 0x4282) {
                if ($docType || substr($bytes, $offset, $length[0]) !== 'webm') return false;
                $docType = true;
            }
            $offset += $length[0];
        }
        if (!$docType || substr($bytes, $offset, 4) !== "\x18\x53\x80\x67") return false;
        $offset += 4;
        $segment = $readVint($offset);
        return $segment !== null && $size > $offset && ($segment[1] || $segment[0] === $size - $offset);
    }

    private const FILE_MIMES = [
        'document' => ['application/pdf'],
        'audio' => ['audio/wav', 'audio/mpeg'],
        'video' => ['video/webm', 'video/mp4'],
    ];

    public static function supportsFileMime(string $kind, mixed $mime): bool
    {
        return in_array($mime, self::FILE_MIMES[$kind] ?? [], true);
    }

    public static function detectFileMime(string $kind, string $bytes): ?string
    {
        if (strlen($bytes) > self::MAX_BYTES) return null;
        return match ($kind) {
            'document' => self::validPdf($bytes) ? 'application/pdf' : null,
            'audio' => self::validWav($bytes) ? 'audio/wav' : (self::validMp3($bytes) ? 'audio/mpeg' : null),
            'video' => self::validWebm($bytes) ? 'video/webm' : (self::validMp4($bytes) ? 'video/mp4' : null),
            default => null,
        };
    }

    private static function validMp3(string $bytes): bool
    {
        if (!class_exists(finfo::class)) return false;
        $offset = 0;
        if (str_starts_with($bytes, 'ID3')) {
            if (strlen($bytes) < 10 || !in_array(ord($bytes[3]), [2, 3, 4], true)) return false;
            for ($index = 6; $index < 10; $index++) {
                $byte = ord($bytes[$index]);
                if ($byte > 127) return false;
                $offset = ($offset << 7) | $byte;
            }
            $offset += 10;
            if (ord($bytes[3]) === 4 && (ord($bytes[5]) & 0x10)) $offset += 10;
        }

        // Fileinfo also recognizes ID3 tags and MPEG audio layers other than MP3.
        if ($offset + 4 > strlen($bytes) || ord($bytes[$offset]) !== 0xff
            || (ord($bytes[$offset + 1]) & 0xe6) !== 0xe2) return false;
        return (new finfo(FILEINFO_MIME_TYPE))->buffer(substr($bytes, $offset)) === 'audio/mpeg';
    }

    private static function validMp4(string $bytes): bool
    {
        if (!class_exists(finfo::class) || substr($bytes, 4, 4) !== 'ftyp'
            || (new finfo(FILEINFO_MIME_TYPE))->buffer($bytes) !== 'video/mp4') return false;

        $hasVideo = false;
        $hasData = false;
        try {
            foreach (self::mp4Boxes($bytes, 0, strlen($bytes)) as [$kind, $start, $end]) {
                if ($kind === 'mdat' && $start < $end) $hasData = true;
                if ($kind !== 'moov') continue;
                foreach (self::mp4Boxes($bytes, $start, $end) as [$child, $trackStart, $trackEnd]) {
                    if ($child !== 'trak') continue;
                    foreach (self::mp4Boxes($bytes, $trackStart, $trackEnd) as [$child, $mediaStart, $mediaEnd]) {
                        if ($child !== 'mdia') continue;
                        foreach (self::mp4Boxes($bytes, $mediaStart, $mediaEnd) as [$child, $handlerStart, $handlerEnd]) {
                            if ($child === 'hdlr' && $handlerEnd - $handlerStart >= 24
                                && substr($bytes, $handlerStart + 8, 4) === 'vide') $hasVideo = true;
                        }
                    }
                }
            }
        } catch (UnexpectedValueException) {
            return false;
        }

        return $hasVideo && $hasData;
    }

    private static function mp4Boxes(string $bytes, int $offset, int $end): Generator
    {
        while ($offset < $end) {
            if ($end - $offset < 8) throw new UnexpectedValueException('Incomplete MP4 box.');
            $size = unpack('N', $bytes, $offset)[1];
            $kind = substr($bytes, $offset + 4, 4);
            $header = 8;
            if ($size === 1) {
                if ($end - $offset < 16 || substr($bytes, $offset + 8, 4) !== "\0\0\0\0") {
                    throw new UnexpectedValueException('Invalid MP4 box length.');
                }
                $size = unpack('N', $bytes, $offset + 12)[1];
                $header = 16;
            } elseif ($size === 0) {
                $size = $end - $offset;
            }
            if ($size < $header || $size > $end - $offset) throw new UnexpectedValueException('Invalid MP4 box length.');
            yield [$kind, $offset + $header, $offset + $size];
            $offset += $size;
        }
    }

    private static function readFileUpload(array $file, string $kind): array
    {
        $temp = $file['tmp_name'] ?? '';
        if (($file['error'] ?? null) !== UPLOAD_ERR_OK || !is_string($temp) || !is_uploaded_file($temp)) {
            throw new DomainException('Choose a supported file within the upload limit.');
        }
        $bytes = file_get_contents($temp, false, null, 0, self::MAX_BYTES + 1);
        $mime = $bytes === false ? null : self::detectFileMime($kind, $bytes);
        if ($mime === null) throw new DomainException(match ($kind) {
            'document' => 'Upload a PDF with a recognized header and trailer, 5 MB or less.',
            'audio' => class_exists(finfo::class)
                ? 'Upload a supported MP3 or PCM WAV file of 5 MB or less.'
                : 'Upload a supported PCM WAV file of 5 MB or less. MP3 uploads require PHP Fileinfo.',
            'video' => class_exists(finfo::class)
                ? 'Upload a supported MP4 or WebM video of 5 MB or less.'
                : 'Upload a WebM video of 5 MB or less. MP4 uploads require PHP Fileinfo.',
        });
        return [$bytes, $mime];
    }

    public static function uploadFile(Store $store, array $file, string $title, string $kind): void
    {
        if (!isset(self::FILE_MIMES[$kind])) throw new LogicException('Unsupported media kind.');
        [$bytes, $mime] = self::readFileUpload($file, $kind);
        self::enforceUploadLimit($store->locked(fn () => $store->read('site')), $kind, strlen($bytes));
        [$title, $alt] = self::labels($title, '');
        $id = bin2hex(random_bytes(16));
        $record = ['schemaVersion' => 1, 'id' => $id, 'title' => $title, 'alt' => $alt,
            'kind' => $kind, 'mime' => $mime,
            'width' => 0, 'height' => 0, 'bytes' => strlen($bytes)];
        $store->locked(function () use ($store, $id, $record, $bytes, $kind): void {
            self::enforceUploadLimit($store->read('site'), $kind, strlen($bytes));
            if ($store->read('media/' . $id) !== null) throw new RuntimeException('Media ID collision.');
            $store->writeMedia($id, $record, $bytes);
        }, true);
    }

    public static function replaceFile(Store $store, array $file, string $id, string $version): void
    {
        if (!preg_match('/\A[a-f0-9]{32}\z/', $id)) throw new DomainException('Choose an uploaded file.');
        $record = $store->locked(fn () => $store->read('media/' . $id));
        $kind = $record['kind'] ?? '';
        if (!isset(self::FILE_MIMES[$kind]) || self::editToken($record) !== $version) {
            throw new DomainException('This file changed or is unavailable. Reload the media library and try again.');
        }
        [$bytes, $mime] = self::readFileUpload($file, $kind);
        if ($record['mime'] !== $mime) throw new DomainException('Choose a replacement in the original file format.');

        $store->locked(function () use ($store, $id, $version, $bytes, $kind): void {
            self::enforceUploadLimit($store->read('site'), $kind, strlen($bytes));
            $current = $store->read('media/' . $id);
            if ($current === null || self::editToken($current) !== $version) {
                throw new DomainException('This file changed or is unavailable. Reload the media library and try again.');
            }
            $current['bytes'] = strlen($bytes);
            $store->writeMedia($id, $current, $bytes);
        }, true);
    }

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
        self::enforceUploadLimit($store->locked(fn () => $store->read('site')), 'image', strlen($bytes));
        $image = @getimagesizefromstring($bytes);
        if ($image === false || !isset(self::TYPES[$image[2]]) || $image[0] < 1 || $image[1] < 1
            || $image[0] > 8192 || $image[1] > 8192 || $image[0] * $image[1] > 24000000) {
            throw new DomainException('Upload a JPEG, PNG, GIF, or WebP within the supported image dimensions.');
        }
        [$title, $alt] = self::labels($title, $alt);
        $replacing = $id !== null;
        $id ??= bin2hex(random_bytes(16));
        if (!preg_match('/\A[a-f0-9]{32}\z/', $id)) {
            throw new DomainException('Choose an uploaded image.');
        }
        $record = ['schemaVersion' => 1, 'id' => $id, 'title' => $title, 'alt' => $alt,
            'mime' => self::TYPES[$image[2]], 'width' => $image[0], 'height' => $image[1], 'bytes' => strlen($bytes)];
        $variants = self::variants($bytes, $image);
        $store->locked(function () use ($store, $id, $record, $bytes, $version, $replacing, $variants): void {
            self::enforceUploadLimit($store->read('site'), 'image', strlen($bytes));
            $current = $store->read('media/' . $id);
            if ($replacing && ($current === null || ($current['kind'] ?? 'image') !== 'image' || self::editToken($current) !== $version)
                || !$replacing && $current !== null) {
                throw new DomainException('This image changed. Reload the media library and try again.');
            }
            foreach (['caption', 'description'] as $field) {
                $record[$field] = $current[$field] ?? '';
            }
            $store->writeMedia($id, $record, $bytes, $variants);
        }, true);
    }

    public static function editToken(array $record): string
    {
        return hash('sha256', json_encode($record, JSON_THROW_ON_ERROR));
    }

    private static function labels(string $title, string $alt): array
    {
        $title = trim($title);
        $alt = trim($alt);
        if ($title === '' || strlen($title) > 200 || strlen($alt) > 500
            || preg_match('//u', $title) !== 1 || preg_match('//u', $alt) !== 1) {
            throw new DomainException('Enter a valid image title and alternative text.');
        }
        return [$title, $alt];
    }

    public static function updateDetails(Store $store, string $id, string $version, array $details): void
    {
        if (!preg_match('/\A[a-f0-9]{32}\z/', $id)) {
            throw new DomainException('Choose an uploaded image.');
        }
        [$details['title'], $details['alt']] = self::labels($details['title'], $details['alt']);
        foreach (['caption' => 500, 'description' => 2000] as $field => $max) {
            $details[$field] = trim($details[$field]);
            if (strlen($details[$field]) > $max || preg_match('//u', $details[$field]) !== 1) {
                throw new DomainException('Enter a valid image caption and description.');
            }
        }
        $store->locked(function () use ($store, $id, $version, $details): void {
            $key = 'media/' . $id;
            $record = $store->read($key);
            if ($record === null || self::editToken($record) !== $version) {
                throw new DomainException('This image changed. Reload the media library and try again.');
            }
            $store->write($key, array_replace($record, $details));
        }, true);
    }

    public static function inlineMediaReferences(array $layout): array
    {
        $ids = [];
        foreach (Layout::allBlocks($layout) as $block) {
            $items = match ($block['type']) {
                'core/editor' => [$block['attributes']],
                'core/anything-carousel' => $block['attributes']['slides'] ?? [],
                default => [],
            };
            foreach ($items as $item) foreach ($item['blocks'] ?? [] as $textBlock) {
                $groups = [$textBlock['segments'] ?? []];
                if (($textBlock['type'] ?? 'paragraph') === 'table') {
                    foreach ($textBlock['rows'] ?? [] as $row) {
                        foreach ($row['cells'] ?? [] as $cell) {
                            $groups[] = $cell['segments'] ?? [];
                            foreach ($cell['paragraphs'] ?? [] as $paragraph) $groups[] = $paragraph['segments'] ?? [];
                        }
                    }
                }
                foreach ($groups as $segments) foreach ($segments as $segment) {
                    foreach (['image', 'audio', 'video'] as $kind) {
                        $source = $segment[$kind] ?? '';
                        if (is_string($source) && preg_match('/\A\?media=([a-f0-9]{32})\z/', $source, $match)) {
                            $ids[$kind][$match[1]] = true;
                        }
                    }
                }
            }
        }
        return array_map('array_keys', $ids);
    }

    public static function validateVideoReferences(array $layout, callable $findMedia): void
    {
        foreach (Layout::allBlocks($layout) as $block) {
            if ($block['type'] !== 'core/video') continue;
            $attributes = $block['attributes'];
            $primary = $attributes['source'] ?? '';
            if (is_string($primary) && preg_match('/\A\?media=([a-f0-9]{32})\z/', $primary, $match)) {
                if (($findMedia($match[1])['kind'] ?? null) !== 'video') throw new DomainException('Choose an uploaded video.');
            }

            $sources = $attributes['sources'] ?? [];
            if (!is_array($sources)) continue;
            foreach ($sources as $source) {
                $path = $source['path'] ?? '';
                if (!is_string($path) || !preg_match('/\A\?media=([a-f0-9]{32})\z/', $path, $match)) continue;
                $asset = $findMedia($match[1]);
                if (($asset['kind'] ?? null) !== 'video') throw new DomainException('Choose an uploaded video.');
                if (($source['mime'] ?? 'video/mp4') !== ($asset['mime'] ?? null)) {
                    throw new DomainException('Choose the format of the uploaded video.');
                }
            }
        }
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

    public static function collectionUsage(array $collections): array
    {
        $usage = [];
        foreach ($collections as $slug => $collection) {
            foreach ($collection['entries'] as $entryId => $entry) {
                foreach ([$entry['draft'], $entry['published'], ...array_values($entry['revisions'] ?? [])] as $snapshot) {
                    foreach ($snapshot['fields'] ?? [] as $key => $value) {
                        if (($collection['fields'][$key]['type'] ?? null) === 'image'
                            && preg_match('/\A\?media=([a-f0-9]{32})\z/', $value, $match)) {
                            $usage[$match[1]][(string) $slug . ':' . $entryId] = true;
                        }
                    }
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
            $site = $store->read('site');
            ReusableLayouts::validate($site['reusableLayouts'] ?? [], $site['layoutLibraryVersion'] ?? 0);
            if (isset(ReusableLayouts::mediaUsage($site['reusableLayouts'] ?? [])[$id])) {
                throw new DomainException('This media item is referenced by a reusable layout.');
            }
            GlobalBlocks::validate($site['globalBlocks'] ?? [], $site['globalBlocksVersion'] ?? 0);
            if (isset(GlobalBlocks::mediaUsage($site['globalBlocks'] ?? [])[$id])) {
                throw new DomainException('This media item is referenced by a global block.');
            }
            SavedWidgets::validate($site['blockPresets'] ?? [], $site['blockPresetsVersion'] ?? 0);
            if (isset(SavedWidgets::mediaUsage($site['blockPresets'] ?? [])[$id])) {
                throw new DomainException('This media item is referenced by a block preset.');
            }
            Users::validate($site['users'] ?? [], $site['usersVersion'] ?? 0, $site['authEpoch'] ?? '');
            if (isset(Users::profileMediaUsage($site['users'] ?? [])[$id])) {
                throw new DomainException('This media item is referenced by an author profile.');
            }
            if (isset(self::collectionUsage($store->collections($site))[$id])) {
                throw new DomainException('This media item is referenced by a collection entry or its revision history.');
            }
            if (isset(self::usage($store->pages())[$id])) {
                throw new DomainException('This media item is referenced by a page or its revision history.');
            }
            $store->deleteMedia($id);
        }, true);
    }

    private static function variants(string $bytes, array $image): array
    {
        if (!function_exists('imagecreatefromstring') || $image[0] <= 320
            || !in_array($image[2], [IMAGETYPE_JPEG, IMAGETYPE_PNG], true) || $image[0] * $image[1] > 8000000) {
            return [];
        }
        $source = @imagecreatefromstring($bytes);
        if ($source === false) {
            return [];
        }
        $variants = [];
        foreach ([320, 640, 1280] as $width) {
            if ($width >= $image[0]) {
                break;
            }
            $scaled = imagescale($source, $width);
            if ($scaled === false) {
                continue;
            }
            imagesavealpha($scaled, true);
            ob_start();
            try {
                $written = $image[2] === IMAGETYPE_JPEG ? imagejpeg($scaled, null, 85) : imagepng($scaled);
                $output = ob_get_contents();
            } finally {
                ob_end_clean();
            }
            if ($written && is_string($output) && strlen($output) <= self::MAX_BYTES) {
                $variants[$width] = $output;
            }
        }
        return $variants;
    }

    public static function serve(Store $store, string $id, string $width = ''): void
    {
        $media = preg_match('/\A[a-f0-9]{32}\z/', $id) && in_array($width, ['', '320', '640', '1280'], true)
            ? $store->locked(fn () => $store->openMedia($id, (int) $width)) : null;
        if ($media === null) {
            http_response_code(404);
            echo 'Media unavailable.';
            return;
        }
        [$record, $stream, $size] = $media;
        try {
            $kind = $record['kind'] ?? 'image';
            $mime = $record['mime'] ?? null;
            if ($kind === 'document' && $mime === 'application/pdf') {
                header('Content-Disposition: attachment; filename="document.pdf"');
            } elseif (!(in_array($kind, ['audio', 'video'], true) && self::supportsFileMime($kind, $mime)
                || ($kind === 'image' && in_array($mime, self::TYPES, true)))) {
                throw new RuntimeException('Unsupported stored media type.');
            }
            header('Content-Type: ' . $mime);
            header('Cache-Control: public, no-cache');
            header('Accept-Ranges: bytes');
            $start = 0;
            $end = $size - 1;
            $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
            $range = $_SERVER['HTTP_RANGE'] ?? '';
            if ($method === 'GET' && !isset($_SERVER['HTTP_IF_RANGE']) && is_string($range)
                && preg_match('/\Abytes=([0-9]*)-([0-9]*)\z/', $range, $match) && ($match[1] !== '' || $match[2] !== '')) {
                $number = static function (string $value) use ($size): int {
                    $value = ltrim($value, '0');
                    return strlen($value) > strlen((string) $size) ? $size : min($size, (int) $value);
                };
                if ($match[1] === '') {
                    $suffix = $number($match[2]);
                    $start = $size - $suffix;
                } else {
                    $start = $number($match[1]);
                    if ($match[2] !== '') $end = min($end, $number($match[2]));
                }
                if ($start >= $size || $start > $end) {
                    http_response_code(416);
                    header('Content-Range: bytes */' . $size);
                    header('Content-Length: 0');
                    return;
                }
                http_response_code(206);
                header('Content-Range: bytes ' . $start . '-' . $end . '/' . $size);
            }
            $length = $end - $start + 1;
            header('Content-Length: ' . $length);
            if ($method !== 'HEAD') {
                if (fseek($stream, $start) !== 0) throw new RuntimeException('Unable to seek media file.');
                $output = fopen('php://output', 'wb');
                if ($output === false) throw new RuntimeException('Unable to send media file.');
                try {
                    if (stream_copy_to_stream($stream, $output, $length) !== $length) throw new RuntimeException('Unable to send media file.');
                } finally {
                    fclose($output);
                }
            }
        } finally {
            fclose($stream);
        }
    }
}
