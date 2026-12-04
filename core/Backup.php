<?php
declare(strict_types=1);

final class Backup
{
    public const MAX_ARCHIVE_BYTES = 2147483648;
    public const MAX_ENTRY_BYTES = 67108864;
    public const MAX_TOTAL_BYTES = 4294967296;
    public const MAX_FILE_COUNT = 100000;
    private const FORMAT = 'structura-cms-backup';

    public static function export(Store $store): string
    {
        return $store->createBackupArchive();
    }

    public static function restore(Store $store, string $archivePath): string
    {
        return $store->restoreBackupArchive($archivePath);
    }

    public static function validateDirectory(string $root, bool $strict = false): void
    {
        $site = self::readJson($root . '/site.json', 'site');
        $collections = self::readCollections($root, $site, $strict);
        self::readSubmissions($root, $site);
        ContactForms::retentionDays($site);
        ContactForms::networkLimit($site);
        ContactDelivery::recipient($site);
        Design::validate($site['design'] ?? null, $site['designVersion'] ?? 0);
        Design::validateThemeDesigns($site['themeDesigns'] ?? []);
        Plugins::validate($site['activePlugins'] ?? [], $site['pluginVersion'] ?? 0);
        Media::uploadLimits($site);
        Plugins::validateSettings($site['pluginSettings'] ?? []);
        Plugins::validateMigrationVersions($site['pluginMigrationVersions'] ?? []);
        ReusableLayouts::validate($site['reusableLayouts'] ?? [], $site['layoutLibraryVersion'] ?? 0);
        ReusableLayouts::validateRegions($site['themeRegions'] ?? [], $site['reusableLayouts'] ?? []);
        GlobalBlocks::validate($site['globalBlocks'] ?? [], $site['globalBlocksVersion'] ?? 0);
        SavedWidgets::validate($site['blockPresets'] ?? [], $site['blockPresetsVersion'] ?? 0);
        Users::validate($site['users'] ?? [], $site['usersVersion'] ?? 0, $site['authEpoch'] ?? '');
        foreach ($collections as $collection) {
            if (isset($collection['entryLayout']) && !isset($site['reusableLayouts'][$collection['entryLayout']])) {
                throw new DomainException('A collection entry template is missing from the backup.');
            }
        }
        $pages = [];
        $expectedPages = [];
        foreach (glob($root . '/pages/*.json') ?: [] as $path) {
            $id = basename($path, '.json');
            $pages[$id] = self::readJson($path, 'page');
            $expectedPages[] = basename($path);
        }
        $media = [];
        $expectedMedia = [];
        foreach (glob($root . '/media/*.json') ?: [] as $path) {
            $id = basename($path, '.json');
            $record = self::readJson($path, 'media');
            $expectedMedia[] = basename($path);
            array_push($expectedMedia, ...self::validateAssetFiles($record, $id, $root . '/media'));
            $media[$id] = $record;
        }
        foreach (Users::profileMediaUsage($site['users'] ?? []) as $id => $_) {
            if (!isset($media[$id]) || ($media[$id]['kind'] ?? 'image') !== 'image') {
                throw new DomainException('An author profile references a missing image.');
            }
        }
        foreach (Media::collectionUsage($collections) as $id => $_) {
            if (!isset($media[$id]) || ($media[$id]['kind'] ?? 'image') !== 'image') {
                throw new DomainException('A collection entry references a missing image.');
            }
        }
        $publishedPaths = self::validateSiteAndPages($site, $pages);
        foreach (SavedWidgets::mediaUsage($site['blockPresets'] ?? []) as $id => $_) {
            if (!isset($media[$id])) throw new DomainException('A block preset references missing media.');
        }
        foreach (GlobalBlocks::mediaUsage($site['globalBlocks'] ?? []) as $id => $_) {
            if (!isset($media[$id])) throw new DomainException('A global block references missing media.');
        }
        foreach (GlobalBlocks::usage($pages, $site['reusableLayouts'] ?? []) as $id => $_) {
            if (!isset($site['globalBlocks'][$id])) throw new DomainException('A global block reference is missing.');
        }
        $validateManagedReferences = static function (array $layout) use ($media): void {
            foreach (Media::inlineMediaReferences($layout) as $kind => $ids) {
                foreach ($ids as $id) {
                    if (!isset($media[$id]) || ($media[$id]['kind'] ?? 'image') !== $kind) {
                        throw new DomainException('An editor widget references an unavailable ' . $kind . '.');
                    }
                }
            }
            foreach (Media::videoReferences($layout) as $id) {
                if (($media[$id]['kind'] ?? null) !== 'video') throw new DomainException('A video widget references an unavailable video.');
            }
        };
        foreach ($site['reusableLayouts'] ?? [] as $item) $validateManagedReferences($item['layout']);
        foreach (['globalBlocks', 'blockPresets'] as $library) {
            foreach ($site[$library] ?? [] as $item) {
                $block = $item['block'];
                $block['id'] = 'widget';
                $validateManagedReferences(['rows' => [['id' => 'row', 'columns' => [['id' => 'column', 'width' => 100, 'blocks' => [$block]]]]]]);
            }
        }
        foreach ($pages as $page) {
            foreach ([$page['draft'], $page['published'], ...array_values($page['revisions'])] as $snapshot) {
                if ($snapshot !== null) {
                    $validateManagedReferences($snapshot['layout']);
                    foreach (Media::references($snapshot) as $id) {
                        if (!isset($media[$id])) {
                            throw new DomainException('A page references an image that is missing from the backup.');
                        }
                    }
                }
            }
        }
        foreach (ReusableLayouts::mediaUsage($site['reusableLayouts'] ?? []) as $id => $_) {
            if (!isset($media[$id])) throw new DomainException('A reusable layout references an image missing from the backup.');
        }
        foreach (ReusableLayouts::mediaUsage($site['reusableLayouts'] ?? []) as $id => $_) {
            if (!isset($media[$id])) throw new DomainException('A reusable layout references a missing image.');
        }
        if (!isset($publishedPaths[Pages::homepageId($site)])) {
            throw new DomainException('The backup homepage is not published.');
        }
        if ($strict && (!self::directoryMatches($root . '/pages', $expectedPages)
            || !self::directoryMatches($root . '/media', $expectedMedia))) {
            throw new DomainException('The backup contains files that are not part of the site data.');
        }
    }

    public static function readSubmissions(string $root, array $site): array
    {
        $directory = $root . '/submissions';
        $paths = glob($directory . '/*.json') ?: [];
        if (count($paths) > 500 || is_link($directory)) throw new DomainException('Invalid contact submission storage.');
        if (($site['submissionStorage'] ?? null) !== 1) {
            if (isset($site['submissionStorage']) || $paths !== [] || (is_dir($directory) && !self::directoryMatches($directory, []))) {
                throw new DomainException('Invalid contact submission storage.');
            }
            $items = $site['formSubmissions'] ?? [];
            ContactForms::validateSubmissions($items);
            return $items;
        }
        if (isset($site['formSubmissions']) || !is_dir($directory)) throw new DomainException('Invalid contact submission storage.');
        $items = [];
        $expected = [];
        foreach ($paths as $path) {
            $id = basename($path, '.json');
            if (is_link($path) || !preg_match('/\A[a-f0-9]{32}\z/', $id)) throw new DomainException('Invalid contact submission filename.');
            $record = self::readJson($path, 'contact submission');
            if (($record['schemaVersion'] ?? null) !== 1 || !is_array($record['submission'] ?? null)
                || ($record['submission']['id'] ?? null) !== $id) throw new DomainException('Invalid contact submission document.');
            $items[] = $record['submission'];
            $expected[] = basename($path);
        }
        if (is_dir($directory) && !self::directoryMatches($directory, $expected)) throw new DomainException('Unexpected contact submission files.');
        ContactForms::validateSubmissions($items);
        usort($items, static function (array $left, array $right): int {
            $leftOrder = $left['receivedOrder'] ?? sprintf('%013d.000000', $left['created']);
            $rightOrder = $right['receivedOrder'] ?? sprintf('%013d.000000', $right['created']);
            return strcmp($leftOrder, $rightOrder) ?: strcmp($left['id'], $right['id']);
        });
        return $items;
    }

    public static function readCollections(string $root, array $site, bool $strict = false): array
    {
        $metadataPaths = glob($root . '/collections/*.json') ?: [];
        $entryPaths = glob($root . '/collection-entries/*.json') ?: [];
        if (count($metadataPaths) > 100 || count($entryPaths) > 100000) throw new DomainException('Too many collection files.');
        if (($site['collectionStorage'] ?? null) !== 1) {
            if (isset($site['collectionStorage']) || $metadataPaths !== [] || $entryPaths !== []) {
                throw new DomainException('Invalid collection storage.');
            }
            $collections = $site['collections'] ?? [];
            Collections::validate($collections);
            if ($strict && (!self::directoryMatches($root . '/collections', [])
                || !self::directoryMatches($root . '/collection-entries', []))) {
                throw new DomainException('Unexpected collection files.');
            }
            return $collections;
        }
        if (isset($site['collections'])) throw new DomainException('Mixed collection storage.');
        $collections = [];
        $expectedMetadata = [];
        $expectedEntries = [];
        foreach ($metadataPaths as $path) {
            $key = basename($path, '.json');
            if (is_link($path) || !preg_match('/\A[a-f0-9]{32}\z/', $key)) throw new DomainException('Invalid collection filename.');
            $document = self::readJson($path, 'collection');
            $slug = $document['slug'] ?? null;
            if (($document['schemaVersion'] ?? null) !== 1 || !is_string($slug)
                || substr(hash('sha256', $slug), 0, 32) !== $key || !is_array($document['entries'] ?? null)
                || !array_is_list($document['entries']) || count($document['entries']) > 1000
                || !is_array($document['collection'] ?? null) || array_key_exists('entries', $document['collection'])
                || isset($collections[$slug])) {
                throw new DomainException('Invalid collection document.');
            }
            $entries = [];
            foreach ($document['entries'] as $id) {
                if (!is_string($id) || !preg_match('/\A[a-f0-9]{32}\z/', $id) || isset($entries[$id])) {
                    throw new DomainException('Invalid collection entry identifier.');
                }
                $name = $key . '--' . $id . '.json';
                $entryPath = $root . '/collection-entries/' . $name;
                if (is_link($entryPath)) throw new DomainException('Invalid collection entry file.');
                $entry = self::readJson($entryPath, 'collection entry');
                if (($entry['schemaVersion'] ?? null) !== 1 || !is_array($entry['entry'] ?? null)) {
                    throw new DomainException('Invalid collection entry document.');
                }
                $entries[$id] = $entry['entry'];
                $expectedEntries[] = $name;
            }
            $collections[$slug] = $document['collection'] + ['entries' => $entries];
            $expectedMetadata[] = basename($path);
        }
        Collections::validate($collections);
        if (count($entryPaths) !== count($expectedEntries)
            || !self::directoryMatches($root . '/collections', $expectedMetadata)
            || !self::directoryMatches($root . '/collection-entries', $expectedEntries)) {
            throw new DomainException('Unexpected collection files.');
        }
        return $collections;
    }

    public static function extractArchive(string $archivePath, string $destination): void
    {
        $size = @filesize($archivePath);
        if ($size === false || $size < 1 || $size > self::MAX_ARCHIVE_BYTES) {
            throw new DomainException('Choose a readable backup archive smaller than 2 GB.');
        }
        if (!class_exists(PharData::class)) {
            throw new DomainException('The PHP Phar extension is required to restore backups.');
        }
        try {
            $archive = new PharData($archivePath);
            $prefix = 'phar://' . str_replace('\\', '/', realpath($archivePath) ?: $archivePath) . '/';
            $actual = [];
            $manifest = null;
            $manifestSeen = false;
            $total = 0;
            $entries = new RecursiveIteratorIterator($archive, RecursiveIteratorIterator::SELF_FIRST);
            foreach ($entries as $entry) {
                $archiveName = str_replace('\\', '/', $entry->getPathName());
                if (!str_starts_with($archiveName, $prefix)) {
                    throw new DomainException('The backup contains an invalid archive path.');
                }
                $relative = substr($archiveName, strlen($prefix));
                if ($entry->isLink()) {
                    throw new DomainException('The backup contains an unsupported link.');
                }
                if ($entry->isDir()) {
                    if (!in_array($relative, ['pages', 'media', 'collections', 'collection-entries', 'submissions'], true)) {
                        throw new DomainException('The backup contains an unexpected directory.');
                    }
                    continue;
                }
                if (!$entry->isFile() || !self::allowedPath($relative)) {
                    throw new DomainException('The backup contains an unsupported file.');
                }
                $entrySize = $entry->getSize();
                $total += $entrySize;
                if ($entrySize < 0 || $entrySize > self::MAX_ENTRY_BYTES || $total > self::MAX_TOTAL_BYTES) {
                    throw new DomainException('The backup expands beyond the supported size limits.');
                }
                $bytes = $entry->getContent();
                if (!is_string($bytes) || strlen($bytes) !== $entrySize) {
                    throw new DomainException('The backup contains truncated or invalid data.');
                }
                if ($relative === 'manifest.json') {
                    if ($manifestSeen) {
                        throw new DomainException('The backup contains duplicate manifests.');
                    }
                    $manifestSeen = true;
                    try {
                        $manifest = json_decode($bytes, true, 32, JSON_THROW_ON_ERROR);
                    } catch (JsonException) {
                        throw new DomainException('The backup manifest is invalid.');
                    }
                    continue;
                }
                $target = $destination . '/' . $relative;
                $parent = dirname($target);
                if (!is_dir($parent) && !mkdir($parent, 0700, true)) {
                    throw new RuntimeException('Unable to create a restore staging directory.');
                }
                if (is_file($target)) {
                    throw new DomainException('The backup contains duplicate file paths.');
                }
                if (count($actual) >= self::MAX_FILE_COUNT) {
                    throw new DomainException('The backup contains too many files.');
                }
                if (file_put_contents($target, $bytes, LOCK_EX) !== strlen($bytes)) {
                    throw new RuntimeException('Unable to write a restore staging file.');
                }
                $actual[$relative] = ['size' => strlen($bytes), 'sha256' => hash('sha256', $bytes)];
            }
        } catch (UnexpectedValueException) {
            throw new DomainException('The backup archive could not be read.');
        } catch (DomainException|RuntimeException $error) {
            throw $error;
        } catch (Throwable) {
            throw new DomainException('The backup archive could not be read.');
        }
        if (!is_array($manifest) || ($manifest['format'] ?? null) !== self::FORMAT
            || ($manifest['schemaVersion'] ?? null) !== 1 || !is_array($manifest['files'] ?? null)
            || count($actual) !== count($manifest['files'])) {
            throw new DomainException('The backup manifest is missing or unsupported.');
        }
        foreach ($actual as $path => $metadata) {
            $expected = $manifest['files'][$path] ?? null;
            if (!is_array($expected) || ($expected['size'] ?? null) !== $metadata['size']
                || !is_string($expected['sha256'] ?? null)
                || !hash_equals($expected['sha256'], $metadata['sha256'])) {
                throw new DomainException('The backup file checksum does not match.');
            }
        }
        foreach ($manifest['files'] as $path => $metadata) {
            if (!is_string($path) || !isset($actual[$path]) || !is_array($metadata)) {
                throw new DomainException('The backup manifest lists an unexpected file.');
            }
        }
    }

    private static function validateSiteAndPages(array $site, array $pages): array
    {
        if (($site['schemaVersion'] ?? null) !== 1 || !is_string($site['title'] ?? null)
            || trim($site['title']) === '' || strlen($site['title']) > 200 || preg_match('//u', $site['title']) !== 1
            || !is_string($site['passwordHash'] ?? null) || password_get_info($site['passwordHash'])['algo'] === null
            || $pages === [] || !is_array($site['disabledWidgets'] ?? [])
            || !is_array($site['favoriteWidgets'] ?? [])
            || !Themes::validId($site['theme'] ?? 'default')) {
            throw new DomainException('The backup site configuration is invalid.');
        }
        foreach (['disabledWidgets', 'favoriteWidgets'] as $setting) {
            foreach ($site[$setting] ?? [] as $type) {
                if (!is_string($type) || strlen($type) > 200) {
                    throw new DomainException('The backup widget settings are invalid.');
                }
            }
        }
        foreach ($pages as $id => $page) {
            if (!is_string($id) || !preg_match('/\A[a-f0-9]{32}\z/', $id) || !is_array($page)) {
                throw new DomainException('The backup contains an invalid page identifier.');
            }
            try {
                PageDocument::validate($page, $id);
            } catch (Throwable) {
                throw new DomainException('The backup contains an invalid page document.');
            }
        }
        try {
            Pages::paths($pages, 'draft');
            $publishedPaths = Pages::paths($pages, 'published');
        } catch (Throwable) {
            throw new DomainException('The backup contains an invalid page hierarchy.');
        }
        $home = Pages::homepageId($site);
        if (array_key_exists('notFoundId', $site) && (!is_string($site['notFoundId']) || !isset($publishedPaths[$site['notFoundId']]))) {
            throw new DomainException('The backup references an invalid custom 404 page.');
        }
        if (!isset($pages[$home]) || $pages[$home]['published'] === null || !isset($publishedPaths[$home])) {
            throw new DomainException('The backup homepage is missing or unpublished.');
        }
        $redirects = $site['redirects'] ?? [];
        if (!is_array($redirects) || count($redirects) > 500) {
            throw new DomainException('The backup redirect list is invalid.');
        }
        foreach ($redirects as $path => $target) {
            if (!is_string($path) || strlen($path) > 500
                || !preg_match('~\A[a-z0-9]+(?:-[a-z0-9]+)*(?:/[a-z0-9]+(?:-[a-z0-9]+)*)*\z~', $path)
                || !is_string($target) || !preg_match('/\A[a-f0-9]{32}\z/', $target)) {
                throw new DomainException('The backup contains an invalid manual redirect.');
            }
        }
        return $publishedPaths;
    }

    private static function validateAssetFiles(array $record, string $id, string $mediaDirectory): array
    {
        if (!preg_match('/\A[a-f0-9]{32}\z/', $id) || ($record['schemaVersion'] ?? null) !== 1
            || ($record['id'] ?? null) !== $id || !is_string($record['title'] ?? null)
            || trim($record['title']) === '' || strlen($record['title']) > 200
            || !is_string($record['alt'] ?? null) || strlen($record['alt']) > 500
            || !is_string($record['caption'] ?? '') || strlen($record['caption'] ?? '') > 500
            || !is_string($record['description'] ?? '') || strlen($record['description'] ?? '') > 2000
            || !is_int($record['width'] ?? null) || !is_int($record['height'] ?? null)
            || !is_int($record['bytes'] ?? null) || !is_array($record['variants'] ?? null)
            || !array_is_list($record['variants'])) {
            throw new DomainException('The backup contains invalid media metadata.');
        }
        foreach ([$record['title'], $record['alt'], $record['caption'] ?? '', $record['description'] ?? ''] as $text) {
            if (preg_match('//u', $text) !== 1) {
                throw new DomainException('The backup contains invalid media text.');
            }
        }
        $version = $record['blobVersion'] ?? '';
        if (!is_string($version) || ($version !== '' && !preg_match('/\A[a-f0-9]{32}\z/', $version))) {
            throw new DomainException('The backup contains invalid media metadata.');
        }
        $base = $mediaDirectory . '/' . $id . '.json.blob' . ($version === '' ? '' : '-' . $version);
        if (in_array($record['kind'] ?? 'image', ['document', 'audio', 'video'], true)) {
            $kind = $record['kind'];
            if (!Media::supportsFileMime($kind, $record['mime'] ?? null) || $record['width'] !== 0 || $record['height'] !== 0
                || $record['variants'] !== [] || $record['bytes'] < 1 || $record['bytes'] > Media::MAX_BYTES) {
                throw new DomainException('The backup contains invalid media metadata.');
            }
            if ($record['mime'] === 'audio/mpeg' && !class_exists(finfo::class)) {
                throw new DomainException('Enable PHP Fileinfo to restore this backup with MP3 audio.');
            }
            $bytes = @file_get_contents($base, false, null, 0, Media::MAX_BYTES + 1);
            if ($bytes === false || strlen($bytes) !== $record['bytes'] || Media::detectFileMime($kind, $bytes) !== $record['mime']) {
                throw new DomainException('The backup contains invalid media data.');
            }
            return [basename($base)];
        }
        if (($record['kind'] ?? 'image') !== 'image') throw new DomainException('The backup contains an unsupported media kind.');
        self::validateImageFile($base, $record, 0);
        $files = [basename($base)];
        $variants = [];
        foreach ($record['variants'] as $width) {
            if (!in_array($width, [320, 640, 1280], true) || in_array($width, $variants, true)) {
                throw new DomainException('The backup contains invalid responsive image metadata.');
            }
            $variants[] = $width;
            self::validateImageFile($base . '-' . $width, $record, $width);
            $files[] = basename($base) . '-' . $width;
        }
        return $files;
    }

    private static function directoryMatches(string $directory, array $expected): bool
    {
        $actual = array_values(array_filter(scandir($directory) ?: [], static fn (string $name): bool =>
            $name !== '.' && $name !== '..'));
        sort($actual, SORT_STRING);
        sort($expected, SORT_STRING);
        return $actual === $expected;
    }

    private static function validateImageFile(string $path, array $record, int $expectedWidth): void
    {
        $size = @filesize($path);
        if ($size === false || $size > Media::MAX_BYTES || $expectedWidth === 0 && $size !== $record['bytes']) {
            throw new DomainException('The backup contains missing or oversized image data.');
        }
        $bytes = file_get_contents($path);
        if ($bytes === false) {
            throw new DomainException('The backup contains missing image data.');
        }
        $image = @getimagesizefromstring($bytes);
        $mime = $image === false ? '' : image_type_to_mime_type($image[2]);
        if ($image === false || !in_array($mime, ['image/jpeg', 'image/png', 'image/gif', 'image/webp'], true)
            || ($record['mime'] ?? null) !== $mime
            || $image[0] < 1 || $image[0] > 8192 || $image[1] < 1 || $image[1] > 8192
            || $image[0] * $image[1] > 24000000
            || $expectedWidth === 0 && ($image[0] !== $record['width'] || $image[1] !== $record['height'])
            || $expectedWidth !== 0 && ($image[0] !== $expectedWidth || $image[0] >= $record['width']
                || $image[1] > $record['height'])) {
            throw new DomainException('The backup contains an invalid image file.');
        }
    }

    private static function allowedPath(string $path): bool
    {
        return $path === 'manifest.json' || $path === 'site.json'
            || preg_match('~\Asubmissions/[a-f0-9]{32}\.json\z~', $path) === 1
            || preg_match('~\Apages/[a-f0-9]{32}\.json\z~', $path) === 1
            || preg_match('~\Acollections/[a-f0-9]{32}\.json\z~', $path) === 1
            || preg_match('~\Acollection-entries/[a-f0-9]{32}--[a-f0-9]{32}\.json\z~', $path) === 1
            || preg_match('~\Amedia/[a-f0-9]{32}\.json(?:\.blob(?:-[a-f0-9]{32})?(?:-(?:320|640|1280))?)?\z~', $path) === 1;
    }

    private static function readJson(string $path, string $kind): array
    {
        $bytes = file_get_contents($path);
        if ($bytes === false) {
            throw new DomainException('The backup ' . $kind . ' document is missing.');
        }
        try {
            $record = json_decode($bytes, true, 512, JSON_THROW_ON_ERROR);
        } catch (JsonException) {
            throw new DomainException('The backup ' . $kind . ' document is invalid.');
        }
        if (!is_array($record)) {
            throw new DomainException('The backup ' . $kind . ' document is invalid.');
        }
        return $record;
    }
}
