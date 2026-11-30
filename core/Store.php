<?php
declare(strict_types=1);

final class Store
{
    private string $root;

    public function __construct(string $path, string $documentRoot)
    {
        $web = realpath($documentRoot);
        if ($web === false || !preg_match('~^(?:/|[a-zA-Z]:[/\\\\])~', $path)) {
            throw new RuntimeException('An absolute private storage path and document root are required.');
        }
        $web = $this->normalized($web);
        $candidate = $path;
        while (!file_exists($candidate) && !is_link($candidate)) {
            $candidate = dirname($candidate);
        }
        $ancestor = realpath($candidate);
        if ($ancestor === false || str_starts_with($this->normalized($ancestor), $web)) {
            throw new RuntimeException('Storage must be outside the document root.');
        }
        if (!is_dir($path) && !@mkdir($path, 0700, true) && !is_dir($path)) {
            throw new RuntimeException('Unable to create private storage.');
        }
        $resolved = realpath($path);
        if ($resolved === false || str_starts_with($this->normalized($resolved), $web)) {
            throw new RuntimeException('Storage must be outside the document root.');
        }
        $this->root = $resolved;
    }

    private function normalized(string $path): string
    {
        $path = rtrim(str_replace('\\', '/', $path), '/') . '/';
        return DIRECTORY_SEPARATOR === '\\' ? strtolower($path) : $path;
    }

    public function locked(callable $operation, bool $write = false): mixed
    {
        $lock = fopen($this->root . '/.lock', 'c+b');
        if ($lock === false) {
            throw new RuntimeException('Unable to open storage lock.');
        }
        try {
            if (!flock($lock, $write ? LOCK_EX : LOCK_SH)) {
                throw new RuntimeException('Unable to acquire storage lock.');
            }
            return $operation();
        } finally {
            fclose($lock);
        }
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

    public function write(string $key, array $record): void
    {
        $path = $this->path($key);
        if (str_starts_with($key, 'pages/')) {
            PageDocument::validate($record, substr($key, 6));
        }
        $data = json_encode($record, JSON_THROW_ON_ERROR | JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
        $this->replace($path, $data);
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
        if (!preg_match('~\A(?:site|login|(?:pages|media)/[a-f0-9]{32})\z~', $key)) {
            throw new InvalidArgumentException('Invalid storage key.');
        }
        return $this->root . '/' . $key . '.json';
    }
}
