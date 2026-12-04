<?php
declare(strict_types=1);

final class StorageConfigurationException extends RuntimeException {}

final class Store
{
    private string $root;
    private ?Closure $authorization = null;

    public function __construct(string $path, string $documentRoot)
    {
        $web = realpath($documentRoot);
        if ($web === false || !preg_match('~^(?:/|[a-zA-Z]:[/\\\\])~', $path)) {
            throw new StorageConfigurationException('An absolute private storage path and document root are required.');
        }
        $web = $this->normalized($web);
        $hosted = defined('STRUCTURA_HOSTED_ROOT') && $path === STRUCTURA_HOSTED_ROOT . '/storage'
            && !is_link($path) && realpath(STRUCTURA_HOSTED_ROOT) !== false;
        $candidate = $path;
        while (!file_exists($candidate) && !is_link($candidate)) {
            $candidate = dirname($candidate);
        }
        $ancestor = realpath($candidate);
        if ($ancestor === false || (!$hosted && str_starts_with($this->normalized($ancestor), $web))) {
            throw new StorageConfigurationException('Storage must be outside the document root.');
        }
        if (!is_dir($path) && !@mkdir($path, 0700, true) && !is_dir($path)) {
            throw new StorageConfigurationException('Give PHP write access to a private storage directory.');
        }
        $resolved = realpath($path);
        if ($resolved === false || ($hosted ? $this->normalized($resolved) !== $this->normalized(realpath(STRUCTURA_HOSTED_ROOT) . '/storage') : str_starts_with($this->normalized($resolved), $web))) {
            throw new StorageConfigurationException('Storage must be outside the document root.');
        }
        $this->root = $resolved;
        $this->locked(function (): void { $this->recoverRestore(); }, true);
    }

    public function verifySetupStorage(): void
    {
        $path = $this->root . '/.setup-check-' . bin2hex(random_bytes(16));
        try {
            $this->writeJson($path, ['writable' => true]);
            if (!is_file($path)) throw new RuntimeException('Storage check failed.');
        } catch (RuntimeException $error) {
            throw new StorageConfigurationException('Give PHP permission to write and replace files in private storage.', 0, $error);
        } finally {
            if (is_file($path) && !@unlink($path)) {
                throw new StorageConfigurationException('Give PHP permission to remove temporary files in private storage.');
            }
        }
    }

    public function themePackageRoot(): string
    {
        return $this->root . '/theme-packages';
    }

    public function pluginPackageRoot(): string
    {
        return $this->root . '/plugin-packages';
    }

    private function normalized(string $path): string
    {
        $path = rtrim(str_replace('\\', '/', $path), '/') . '/';
        return DIRECTORY_SEPARATOR === '\\' ? strtolower($path) : $path;
    }

    public function authorizeWith(Closure $authorization): void
    {
        $this->authorization = $authorization;
    }

    public function locked(callable $operation, bool $write = false): mixed
    {
        $lock = @fopen($this->root . '/.lock', 'c+b');
        if ($lock === false) {
            throw new StorageConfigurationException('Give PHP write access to the private storage directory and its lock file.');
        }
        try {
            if (!flock($lock, $write ? LOCK_EX : LOCK_SH)) {
                throw new RuntimeException('Unable to acquire storage lock.');
            }
            if ($this->authorization !== null) ($this->authorization)($this->read('site'));
            return $operation();
        } finally {
            fclose($lock);
        }
    }

    /** @return resource|null */
    public function lockPluginScheduler()
    {
        $path = $this->root . '/.plugin-scheduler.lock';
        $lock = is_link($path) ? false : @fopen($path, 'c+b');
        if ($lock === false) throw new RuntimeException('The plugin scheduler lock is unavailable.');
        if (flock($lock, LOCK_EX | LOCK_NB, $busy)) return $lock;
        fclose($lock);
        if (!$busy) throw new RuntimeException('The plugin scheduler lock could not be acquired.');
        return null;
    }

    public function read(string $key): ?array
    {
        $path = $this->path($key);
        if (!is_file($path)) {
            return null;
        }
        $bytes = file_get_contents($path);
        $record = $bytes === false ? null : json_decode($bytes, true, 512, JSON_THROW_ON_ERROR);
        if (!is_array($record) || ($record['schemaVersion'] ?? null) !== 1) {
            throw new RuntimeException('Unsupported storage document.');
        }
        return $record;
    }

    public function pages(): array
    {
        $pages = [];
        foreach (glob($this->root . '/pages/*.json') ?: [] as $path) {
            $id = basename($path, '.json');
            $record = $this->read('pages/' . $id);
            PageDocument::validate($record, $id);
            $pages[$id] = $record;
        }
        return $pages;
    }

    public function submissions(array $site): array
    {
        return Backup::readSubmissions($this->root, $site);
    }

    public function replaceSubmissions(array $site, array $items): void
    {
        ContactForms::validateSubmissions($items);
        $transaction = bin2hex(random_bytes(16));
        $stage = $this->root . '/restore-stage-' . $transaction;
        if (!mkdir($stage, 0700) || !mkdir($stage . '/submissions', 0700)) {
            $this->removeTree($stage);
            throw new RuntimeException('Unable to prepare contact submission storage.');
        }
        try {
            foreach ($items as $item) {
                $this->writeJson($stage . '/submissions/' . $item['id'] . '.json', ['schemaVersion' => 1, 'submission' => $item]);
            }
            unset($site['formSubmissions']);
            $site['submissionStorage'] = 1;
            $this->writeJson($stage . '/site.json', $site);
            $this->installRestoreStage($transaction, $stage, ['site.json', 'submissions']);
        } catch (Throwable $error) {
            if (!is_file($this->root . '/.restore-transaction.json')) $this->removeTree($stage);
            throw $error;
        }
    }

    public function addSubmission(array $site, array $items, array $item): void
    {
        ContactForms::validateSubmissions([...$items, $item]);
        if (($site['submissionStorage'] ?? null) !== 1) {
            $this->replaceSubmissions($site, [...$items, $item]);
            return;
        }
        $path = $this->path('submissions/' . $item['id']);
        if (file_exists($path)) throw new RuntimeException('Contact submission ID collision.');
        $this->write('submissions/' . $item['id'], ['schemaVersion' => 1, 'submission' => $item]);
    }

    public function deleteSubmission(array $site, array $items, string $id): void
    {
        $remaining = array_values(array_filter($items, static fn (array $item): bool => $item['id'] !== $id));
        if (count($remaining) === count($items)) throw new DomainException('Submission not found.');
        if (($site['submissionStorage'] ?? null) !== 1) {
            $this->replaceSubmissions($site, $remaining);
            return;
        }
        if (!unlink($this->path('submissions/' . $id))) throw new RuntimeException('Unable to delete submission.');
    }

    public function collections(array $site): array
    {
        return Backup::readCollections($this->root, $site);
    }

    public function replaceCollections(array $site, array $collections): void
    {
        Collections::validate($collections);
        $transaction = bin2hex(random_bytes(16));
        $stage = $this->root . '/restore-stage-' . $transaction;
        if (!mkdir($stage, 0700) || !mkdir($stage . '/collections', 0700) || !mkdir($stage . '/collection-entries', 0700)) {
            $this->removeTree($stage);
            throw new RuntimeException('Unable to prepare collection storage.');
        }
        try {
            $keys = [];
            foreach ($collections as $slug => $collection) {
                $slug = (string) $slug;
                $key = substr(hash('sha256', $slug), 0, 32);
                if (isset($keys[$key])) throw new DomainException('Collection storage key collision.');
                $keys[$key] = true;
                $metadata = ['schemaVersion' => 1, 'slug' => $slug,
                    'collection' => array_diff_key($collection, ['entries' => true]),
                    'entries' => array_keys($collection['entries'])];
                $this->writeJson($stage . '/collections/' . $key . '.json', $metadata);
                foreach ($collection['entries'] as $id => $entry) {
                    $this->writeJson($stage . '/collection-entries/' . $key . '--' . $id . '.json', ['schemaVersion' => 1, 'entry' => $entry]);
                }
            }
            unset($site['collections']);
            $site['collectionStorage'] = 1;
            $this->writeJson($stage . '/site.json', $site);
            $this->installRestoreStage($transaction, $stage, ['site.json', 'collections', 'collection-entries']);
        } catch (Throwable $error) {
            if (!is_file($this->root . '/.restore-transaction.json')) $this->removeTree($stage);
            throw $error;
        }
    }

    /** @param null|Closure(array): array $verifyUpdate Verifies the release against the locked site snapshot. */
    public function createBackupArchive(?Closure $verifyUpdate = null): string
    {
        if (!class_exists(PharData::class) || !extension_loaded('zlib')) {
            throw new DomainException('Enable PHP Phar and zlib support to create site backups.');
        }
        return $this->locked(function () use ($verifyUpdate): string {
            $update = $verifyUpdate === null ? null : $verifyUpdate($this->read('site'));
            Backup::validateDirectory($this->root);
            $token = bin2hex(random_bytes(16));
            $tar = $this->root . '/.backup-' . $token . '.tar';
            $gzip = $tar . '.gz';
            try {
                $archive = new PharData($tar);
                $manifest = ['format' => 'structura-cms-backup', 'schemaVersion' => 1, 'files' => []];
                if ($update !== null) $manifest['preUpdate'] = $update;
                $total = 0;
                $add = function (string $source, string $relative) use ($archive, &$manifest, &$total): void {
                    if (is_link($source) || !is_file($source)) {
                        throw new RuntimeException('A site file is missing or unsafe for backup.');
                    }
                    $size = filesize($source);
                    $hash = hash_file('sha256', $source);
                    if ($size === false || $hash === false) {
                        throw new RuntimeException('Unable to read a site file for backup.');
                    }
                    $total += $size;
                    if ($size > Backup::MAX_ENTRY_BYTES || $total > Backup::MAX_TOTAL_BYTES) {
                        throw new DomainException('A site file exceeds the backup size limit.');
                    }
                    if (count($manifest['files']) >= Backup::MAX_FILE_COUNT) {
                        throw new DomainException('The site contains too many files for one backup.');
                    }
                    $archive->addFile($source, $relative);
                    $manifest['files'][$relative] = ['size' => $size, 'sha256' => $hash];
                };
                $add($this->path('site'), 'site.json');
                foreach (glob($this->root . '/pages/*.json') ?: [] as $path) {
                    $id = basename($path, '.json');
                    if (!preg_match('/\A[a-f0-9]{32}\z/', $id)) {
                        throw new RuntimeException('A page filename is invalid.');
                    }
                    $add($path, 'pages/' . $id . '.json');
                }
                foreach (['collections', 'collection-entries', 'submissions'] as $directory) {
                    foreach (glob($this->root . '/' . $directory . '/*.json') ?: [] as $path) {
                        $add($path, $directory . '/' . basename($path));
                    }
                }
                foreach ($this->media() as $record) {
                    $id = $record['id'] ?? '';
                    if (!is_string($id) || !preg_match('/\A[a-f0-9]{32}\z/', $id)) {
                        throw new RuntimeException('A media filename is invalid.');
                    }
                    $add($this->path('media/' . $id), 'media/' . $id . '.json');
                    $blob = $this->mediaBlobPath($id, $record);
                    $add($blob, 'media/' . basename($blob));
                    foreach ($record['variants'] ?? [] as $width) {
                        if (!in_array($width, [320, 640, 1280], true)) {
                            throw new RuntimeException('A responsive image width is invalid.');
                        }
                        $add($blob . '-' . $width, 'media/' . basename($blob) . '-' . $width);
                    }
                }
                $archive->addFromString('manifest.json', json_encode($manifest,
                    JSON_THROW_ON_ERROR | JSON_UNESCAPED_SLASHES));
                $archive->compress(Phar::GZ);
                unset($archive);
                $archiveSize = is_file($gzip) ? filesize($gzip) : false;
                if ($archiveSize === false) {
                    throw new RuntimeException('Unable to compress the backup archive.');
                }
                if ($archiveSize > Backup::MAX_ARCHIVE_BYTES) {
                    throw new DomainException('This backup exceeds the 2 GB archive limit.');
                }
                @unlink($tar);
                return $gzip;
            } catch (Throwable $error) {
                unset($archive);
                @unlink($tar);
                @unlink($gzip);
                throw $error;
            }
        });
    }

    public function restoreBackupArchive(string $archivePath): string
    {
        return $this->locked(function () use ($archivePath): string {
            $transaction = bin2hex(random_bytes(16));
            $stageName = 'restore-stage-' . $transaction;
            $stage = $this->root . '/' . $stageName;
            if (!mkdir($stage, 0700) || !mkdir($stage . '/pages', 0700) || !mkdir($stage . '/media', 0700)
                || !mkdir($stage . '/collections', 0700) || !mkdir($stage . '/collection-entries', 0700)
                || !mkdir($stage . '/submissions', 0700)) {
                $this->removeTree($stage);
                throw new RuntimeException('Unable to prepare a private restore workspace.');
            }
            try {
                Backup::extractArchive($archivePath, $stage);
                Backup::validateDirectory($stage, true);
                $stagedSite = json_decode((string) file_get_contents($stage . '/site.json'), true, 512, JSON_THROW_ON_ERROR);
                $epoch = bin2hex(random_bytes(16));
                $stagedSite['authEpoch'] = $epoch;
                unset($stagedSite['ownerRecoveryHash']);
                $this->writeJson($stage . '/site.json', $stagedSite);
            } catch (Throwable $error) {
                $this->removeTree($stage);
                throw $error;
            }
            $this->installRestoreStage($transaction, $stage);
            return $epoch;
        }, true);
    }

    private function installRestoreStage(string $transaction, string $stage, array $entries = ['site.json', 'pages', 'media', 'collections', 'collection-entries', 'submissions']): void
    {
        if ($entries === [] || !array_is_list($entries)) {
            throw new RuntimeException('A storage transaction contains invalid entries.');
        }
        foreach ($entries as $entry) {
            if (!is_string($entry) || !in_array($entry, ['site.json', 'pages', 'media', 'collections', 'collection-entries', 'submissions'], true)) {
                throw new RuntimeException('A storage transaction contains invalid entries.');
            }
        }
        if (count(array_unique($entries)) !== count($entries)) {
            throw new RuntimeException('A storage transaction contains duplicate entries.');
        }
        $old = $this->root . '/restore-old-' . $transaction;
        $marker = $this->root . '/.restore-transaction.json';
        $had = [];
        foreach ($entries as $entry) {
            $had[$entry] = file_exists($this->root . '/' . $entry);
        }
        $state = ['schemaVersion' => 1, 'transaction' => $transaction, 'phase' => 'prepared',
            'entries' => array_values($entries), 'had' => $had];
        $markerWritten = false;
        try {
            $this->writeJson($marker, $state);
            $markerWritten = true;
            try {
                if (!mkdir($old, 0700)) {
                    throw new RuntimeException('Unable to prepare the restore rollback workspace.');
                }
                foreach ($entries as $entry) {
                    $live = $this->root . '/' . $entry;
                    if ((is_file($live) || is_dir($live)) && !rename($live, $old . '/' . $entry)) {
                        throw new RuntimeException('Unable to preserve the existing site during restore.');
                    }
                }
                foreach ($entries as $entry) {
                    if (!rename($stage . '/' . $entry, $this->root . '/' . $entry)) {
                        throw new RuntimeException('Unable to install the restored site.');
                    }
                }
                $state['phase'] = 'committed';
                $this->writeJson($marker, $state);
                $this->recoverRestore();
            } catch (Throwable $error) {
                if ($markerWritten && is_file($marker)) {
                    try {
                        $this->recoverRestore();
                    } catch (Throwable $recoveryError) {
                        error_log('Structura restore recovery failed: ' . $recoveryError->getMessage());
                    }
                }
                throw $error;
            }
        } catch (Throwable $error) {
            if (!$markerWritten) {
                $this->removeTree($stage);
            }
            throw $error;
        }
    }

    public function write(string $key, array $record): void
    {
        $path = $this->path($key);
        if (str_starts_with($key, 'pages/')) {
            PageDocument::validate($record, substr($key, 6));
        }
        $data = json_encode($record, JSON_THROW_ON_ERROR | JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
        $this->replace($path, $data);
    }

    /** Replace the complete page collection while the caller holds the exclusive store lock. */
    public function replacePages(array $pages): void
    {
        $transaction = bin2hex(random_bytes(16));
        $stage = $this->root . '/restore-stage-' . $transaction;
        if (!mkdir($stage, 0700) || !mkdir($stage . '/pages', 0700)) {
            $this->removeTree($stage);
            throw new RuntimeException('Unable to prepare a page-order transaction.');
        }
        try {
            foreach ($pages as $id => $page) {
                if (!is_string($id) || !preg_match('/\A[a-f0-9]{32}\z/', $id) || !is_array($page)) {
                    throw new RuntimeException('A page-order transaction contains an invalid page.');
                }
                PageDocument::validate($page, $id);
                $this->writeJson($stage . '/pages/' . $id . '.json', $page);
            }
            $this->installRestoreStage($transaction, $stage, ['pages']);
        } catch (Throwable $error) {
            if (!is_file($this->root . '/.restore-transaction.json')) {
                $this->removeTree($stage);
            }
            throw $error;
        }
    }

    public function media(): array
    {
        $records = [];
        foreach (glob($this->root . '/media/*.json') ?: [] as $path) {
            $records[] = $this->read('media/' . basename($path, '.json'));
        }
        return array_reverse($records);
    }

    public function writeMedia(string $id, array $record, string $bytes, array $variants = []): void
    {
        $key = 'media/' . $id;
        $previous = $this->read($key);
        $record['blobVersion'] = bin2hex(random_bytes(16));
        $path = $this->mediaBlobPath($id, $record);
        $record['variants'] = array_keys($variants);
        $this->replace($path, $bytes);
        try {
            foreach ($variants as $width => $variant) {
                $this->replace($path . '-' . $width, $variant);
            }
            $this->write($key, $record);
        } catch (Throwable $error) {
            $this->removeMediaFiles($path, $record);
            throw $error;
        }
        if ($previous !== null) {
            $this->removeMediaFiles($this->mediaBlobPath($id, $previous), $previous);
        }
    }

    public function deleteMedia(string $id): void
    {
        $path = $this->path('media/' . $id);
        $record = $this->read('media/' . $id);
        if ($record === null) {
            throw new DomainException('Media item unavailable.');
        }
        $blob = $this->mediaBlobPath($id, $record);
        if (!unlink($path)) {
            throw new RuntimeException('Unable to remove media metadata.');
        }
        $this->removeMediaFiles($blob, $record);
    }

    private function mediaBlobPath(string $id, array $record): string
    {
        $version = $record['blobVersion'] ?? '';
        if ($version !== '' && (!is_string($version) || !preg_match('/\A[a-f0-9]{32}\z/', $version))) {
            throw new RuntimeException('Invalid stored media version.');
        }
        return $this->path('media/' . $id) . '.blob' . ($version === '' ? '' : '-' . $version);
    }

    private function removeMediaFiles(string $path, array $record): void
    {
        foreach ($record['variants'] ?? [] as $width) {
            if (in_array($width, [320, 640, 1280], true)) {
                $this->removeMediaBlob($path . '-' . $width);
            }
        }
        $this->removeMediaBlob($path);
    }

    private function removeMediaBlob(string $path): void
    {
        if (is_file($path) && !unlink($path)) {
            error_log('Unable to remove unreferenced image bytes.');
        }
    }

    public function openMedia(string $id, int $width = 0): ?array
    {
        $record = $this->read('media/' . $id);
        if ($record === null || ($width !== 0 && !in_array($width, $record['variants'] ?? [], true))) return null;
        $path = $this->mediaBlobPath($id, $record) . ($width === 0 ? '' : '-' . $width);
        $stream = @fopen($path, 'rb');
        if ($stream === false) throw new RuntimeException('Media file is missing.');
        $stat = fstat($stream);
        if ($stat === false || $stat['size'] < 1 || $stat['size'] > Media::MAX_BYTES
            || ($width === 0 && ($record['bytes'] ?? null) !== $stat['size'])) {
            fclose($stream);
            throw new RuntimeException('Invalid media file size.');
        }
        return [$record, $stream, $stat['size']];
    }

    public function readMedia(string $id, int $width = 0): ?array
    {
        $key = 'media/' . $id;
        $record = $this->read($key);
        if ($record === null) {
            return null;
        }
        if ($width !== 0 && !in_array($width, $record['variants'] ?? [], true)) {
            return null;
        }
        $bytes = file_get_contents($this->mediaBlobPath($id, $record) . ($width === 0 ? '' : '-' . $width));
        if ($bytes === false) {
            throw new RuntimeException('Media file is missing.');
        }
        return [$record, $bytes];
    }

    private function writeJson(string $path, array $record): void
    {
        $this->replace($path, json_encode($record,
            JSON_THROW_ON_ERROR | JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
    }

    private function recoverRestore(): void
    {
        $marker = $this->root . '/.restore-transaction.json';
        if (!is_file($marker)) {
            return;
        }
        try {
            $state = json_decode((string) file_get_contents($marker), true, 16, JSON_THROW_ON_ERROR);
        } catch (JsonException) {
            throw new RuntimeException('A restore recovery record is corrupt.');
        }
        if (!is_array($state)) {
            throw new RuntimeException('A restore recovery record is invalid.');
        }
        $transaction = $state['transaction'] ?? '';
        if (($state['schemaVersion'] ?? null) !== 1
            || !is_string($transaction) || !preg_match('/\A[a-f0-9]{32}\z/', $transaction)
            || !in_array($state['phase'] ?? null, ['prepared', 'committed'], true)) {
            throw new RuntimeException('A restore recovery record is invalid.');
        }
        if (!isset($state['entries'])) {
            if (!is_bool($state['hadSite'] ?? null) || !is_bool($state['hadPages'] ?? null)
                || !is_bool($state['hadMedia'] ?? null)) {
                throw new RuntimeException('A restore recovery record is invalid.');
            }
            $state['entries'] = ['site.json', 'pages', 'media'];
            $state['had'] = ['site.json' => $state['hadSite'], 'pages' => $state['hadPages'], 'media' => $state['hadMedia']];
        }
        if (!is_array($state['entries']) || $state['entries'] === [] || !array_is_list($state['entries'])
            || !is_array($state['had']) || count($state['had']) !== count($state['entries'])) {
            throw new RuntimeException('A restore recovery record is invalid.');
        }
        $seen = [];
        foreach ($state['entries'] as $entry) {
            if (!is_string($entry) || !in_array($entry, ['site.json', 'pages', 'media', 'collections', 'collection-entries', 'submissions'], true)
                || isset($seen[$entry]) || !is_bool($state['had'][$entry] ?? null)) {
                throw new RuntimeException('A restore recovery record is invalid.');
            }
            $seen[$entry] = true;
        }
        $stage = $this->root . '/restore-stage-' . $transaction;
        $old = $this->root . '/restore-old-' . $transaction;
        if (is_link($stage) || is_link($old)) {
            throw new RuntimeException('A restore workspace is unsafe.');
        }
        if ($state['phase'] === 'prepared') {
            foreach ($state['entries'] as $entry) {
                $previous = $old . '/' . $entry;
                $live = $this->root . '/' . $entry;
                $staged = $stage . '/' . $entry;
                if (is_link($previous)) {
                    throw new RuntimeException('A restore rollback file is unsafe.');
                }
                if (file_exists($previous)) {
                    $this->removeTree($live);
                    if (!rename($previous, $live)) {
                        throw new RuntimeException('Unable to restore the previous site files.');
                    }
                } elseif (!$state['had'][$entry] && !file_exists($staged)) {
                    $this->removeTree($live);
                }
            }
        }
        $this->removeTree($stage);
        $this->removeTree($old);
        if (is_file($marker) && !unlink($marker)) {
            throw new RuntimeException('Unable to clear the restore recovery record.');
        }
    }

    private function removeTree(string $path): void
    {
        if (is_link($path) || is_file($path)) {
            if (!unlink($path)) {
                throw new RuntimeException('Unable to remove a restore workspace file.');
            }
            return;
        }
        if (!is_dir($path)) {
            return;
        }
        foreach (scandir($path) ?: [] as $entry) {
            if ($entry !== '.' && $entry !== '..') {
                $this->removeTree($path . '/' . $entry);
            }
        }
        if (!rmdir($path)) {
            throw new RuntimeException('Unable to remove a restore workspace.');
        }
    }

    private function replace(string $path, string $data): void
    {
        $directory = dirname($path);
        if (!is_dir($directory) && !mkdir($directory, 0700, true)) {
            throw new RuntimeException('Unable to create document directory.');
        }
        $temp = $directory . '/.write-' . bin2hex(random_bytes(16));
        $stream = fopen($temp, 'xb');
        if ($stream === false) {
            throw new RuntimeException('Unable to create temporary document.');
        }
        try {
            try {
                if (fwrite($stream, $data) !== strlen($data) || !fflush($stream) || !fsync($stream)) {
                    throw new RuntimeException('Unable to persist document.');
                }
            } finally {
                fclose($stream);
            }
            if (!rename($temp, $path)) {
                throw new RuntimeException('Unable to replace document.');
            }
        } finally {
            if (is_file($temp)) {
                unlink($temp);
            }
        }
    }

    public function deletePage(string $id): void
    {
        if (!unlink($this->path('pages/' . $id))) {
            throw new RuntimeException('Unable to delete page.');
        }
    }

    private function path(string $key): string
    {
        if (!preg_match('~\A(?:site|login|contact-throttle|contact-maintenance|plugin-schedule|(?:pages|media|submissions)/[a-f0-9]{32})\z~', $key)) {
            throw new InvalidArgumentException('Invalid storage key.');
        }
        return $this->root . '/' . $key . '.json';
    }
}
