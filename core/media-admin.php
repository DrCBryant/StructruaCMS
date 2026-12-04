<?php
declare(strict_types=1);

if ($post) {
    try {
        if ($action === 'save-upload-limits') {
            $store->locked(function () use ($store): void {
                $current = $store->read('site');
                Media::uploadLimits($current);
                $version = $current['mediaUploadLimitVersion'] ?? 0;
                if ((string) $version !== field($_POST, 'version') || $version === PHP_INT_MAX) {
                    throw new DomainException('Media upload settings changed. Reload and try again.');
                }
                $limits = [];
                foreach (Media::LIMIT_LABELS as $kind => $label) {
                    $limits[$kind] = filter_var(field($_POST, $kind), FILTER_VALIDATE_INT);
                }
                $current['mediaUploadLimits'] = $limits;
                $current['mediaUploadLimitVersion'] = $version + 1;
                Media::uploadLimits($current);
                $store->write('site', $current);
            }, true);
        } elseif ($action === 'upload-document') {
            Media::uploadFile($store, $_FILES['document'] ?? [], field($_POST, 'title'), 'document');
        } elseif ($action === 'upload-audio') {
            Media::uploadFile($store, $_FILES['audio'] ?? [], field($_POST, 'title'), 'audio');
        } elseif ($action === 'upload-video') {
            Media::uploadFile($store, $_FILES['video'] ?? [], field($_POST, 'title'), 'video');
        } elseif ($action === 'upload') {
            Media::upload($store, $_FILES['image'] ?? [], field($_POST, 'title'), field($_POST, 'alt'));
        } elseif ($action === 'replace') {
            Media::upload($store, $_FILES['image'] ?? [], field($_POST, 'title'), field($_POST, 'alt'),
                field($_POST, 'id'), field($_POST, 'version'));
        } elseif ($action === 'replace-file') {
            Media::replaceFile($store, $_FILES['replacement'] ?? [], field($_POST, 'id'), field($_POST, 'version'));
        } elseif ($action === 'update-details') {
            $details = [];
            foreach (['title', 'alt', 'caption', 'description'] as $key) {
                $details[$key] = field($_POST, $key);
            }
            Media::updateDetails($store, field($_POST, 'id'), field($_POST, 'version'), $details);
        } elseif ($action === 'delete' && field($_POST, 'confirm') === 'yes') {
            Media::delete($store, field($_POST, 'id'));
        } else {
            throw new DomainException('Confirm deletion or choose a valid media operation.');
        }
        go(['route' => 'media']);
    } catch (DomainException $error) {
        http_response_code(422);
        $problem = $error->getMessage();
    }
}
[$site, $records, $usage, $layoutUsage, $collectionUsage, $globalUsage, $presetUsage, $profileUsage] = $store->locked(function () use ($store): array {
    $current = $store->read('site');
    ReusableLayouts::validate($current['reusableLayouts'] ?? [], $current['layoutLibraryVersion'] ?? 0);
    return [$current, $store->media(), Media::usage($store->pages()), ReusableLayouts::mediaUsage($current['reusableLayouts'] ?? []), Media::collectionUsage($store->collections($current)), GlobalBlocks::mediaUsage($current['globalBlocks'] ?? []), SavedWidgets::mediaUsage($current['blockPresets'] ?? []), Users::profileMediaUsage($current['users'] ?? [])];
});
$search = trim(field($_GET, 'q'));
if ($search !== '') {
    $records = array_filter($records, static fn (array $asset): bool =>
        stripos(implode(' ', [$asset['title'], $asset['alt'], $asset['caption'] ?? '', $asset['description'] ?? '']), $search) !== false);
}
$limits = Media::uploadLimits($site);
render('media', compact('site', 'limits', 'actor', 'records', 'usage', 'layoutUsage', 'collectionUsage', 'globalUsage', 'presetUsage', 'profileUsage', 'problem', 'search'));
