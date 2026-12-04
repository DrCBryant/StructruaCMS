<?php
declare(strict_types=1);

final class LibraryTransfer
{
    private const MAX_FILE_BYTES = 502000;

    public static function read(array $file, string $kind): array
    {
        $path = $file['tmp_name'] ?? null;
        if (($file['error'] ?? null) !== UPLOAD_ERR_OK || !is_string($path) || !is_uploaded_file($path)) {
            throw new DomainException('Choose a JSON file to import.');
        }
        $bytes = file_get_contents($path, false, null, 0, self::MAX_FILE_BYTES + 1);
        if ($bytes === false || strlen($bytes) > self::MAX_FILE_BYTES) {
            throw new DomainException('The library file is unreadable or too large.');
        }
        try {
            $document = json_decode($bytes, true, 64, JSON_THROW_ON_ERROR);
        } catch (JsonException) {
            throw new DomainException('The library file contains invalid JSON.');
        }
        $item = $document['item'] ?? null;
        $contentKey = $kind === 'layout' ? 'layout' : 'block';
        if (($document['schemaVersion'] ?? null) !== 1 || ($document['kind'] ?? null) !== $kind
            || !is_array($item) || !is_string($item['title'] ?? null) || !is_array($item[$contentKey] ?? null)) {
            throw new DomainException('Choose a matching version 1 library file.');
        }
        return ['title' => trim($item['title']), $contentKey => $item[$contentKey]];
    }

    public static function download(string $kind, ?array $item): void
    {
        if ($item === null) {
            http_response_code(404);
            echo 'Library item not found.';
            return;
        }
        $json = json_encode(['schemaVersion' => 1, 'kind' => $kind, 'item' => $item],
            JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE);
        header('Content-Type: application/json; charset=UTF-8');
        header('Content-Disposition: attachment; filename="structura-' . $kind . '.json"');
        header('Cache-Control: no-store');
        echo $json;
    }

    public static function validateLayout(Store $store, array $site, array $layout): void
    {
        Layout::validate($layout);
        $registry = blockRegistry($site);
        foreach (Layout::allBlocks($layout) as $block) {
            if (in_array($block['type'], $site['disabledWidgets'] ?? [], true)
                || $registry->attributes($block) === null) {
                throw new DomainException('The library file contains a disabled or unavailable widget.');
            }
        }
        foreach (GlobalBlocks::references($layout) as $id) {
            if (!isset($site['globalBlocks'][$id])) throw new DomainException('A referenced global block is unavailable.');
        }
        foreach (Media::references($layout) as $id) {
            if ($store->read('media/' . $id) === null) throw new DomainException('A referenced media item is unavailable.');
        }
        foreach (Media::inlineMediaReferences($layout) as $kind => $ids) {
            foreach ($ids as $id) {
                $asset = $store->read('media/' . $id);
                if (($asset['kind'] ?? 'image') !== $kind) throw new DomainException('Choose an uploaded ' . $kind . '.');
            }
        }
        foreach (Media::videoReferences($layout) as $id) {
            if (($store->read('media/' . $id)['kind'] ?? null) !== 'video') {
                throw new DomainException('Choose an uploaded video.');
            }
        }
    }
}
