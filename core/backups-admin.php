<?php
declare(strict_types=1);

$problem = '';
$version = ReleaseUpdate::installedVersion();
$updateAvailable = ReleaseUpdate::available($version);
$verifiedUpdate = null;
$archive = null;
$filenamePrefix = 'structura-backup-';
try {
    if ($route === 'backup-download' && !$post) {
        $archive = Backup::export($store);
    } elseif ($post) {
        if ($route === 'backups' && in_array($action, ['verify-update', 'pre-update-backup'], true)) {
            $verify = static fn (array $current): array => ReleaseUpdate::check(
                $_FILES['releaseZip'] ?? [], $_FILES['releaseManifest'] ?? [], $version, $current);
            $themeLock = Themes::packageLock();
            try {
                if ($action === 'pre-update-backup') {
                    $archive = Backup::export($store, static function (array $current) use ($verify, $version): array {
                        $release = $verify($current);
                        return ['installedVersion' => $version, 'targetVersion' => $release['version'], 'releaseSha256' => $release['sha256']];
                    });
                    $filenamePrefix = 'structura-pre-update-' . $version . '-';
                } else {
                    $verifiedUpdate = $store->locked(fn () => $verify($store->read('site')));
                }
            } finally {
                fclose($themeLock);
            }
        } else {
            if ($route !== 'backups' || $action !== 'restore' || field($_POST, 'confirm') !== 'yes') {
                throw new DomainException('Confirm that the current site will be replaced before restoring.');
            }
            $file = $_FILES['backup'] ?? [];
            if (($file['error'] ?? null) !== UPLOAD_ERR_OK || !is_string($file['tmp_name'] ?? null)
                || !is_uploaded_file($file['tmp_name'])) {
                throw new DomainException('Choose a backup archive that fits the PHP upload and post limits.');
            }
            $epoch = Backup::restore($store, $file['tmp_name']);
            if (($_SESSION['identity']['kind'] ?? null) === 'owner') $_SESSION['identity']['epoch'] = $epoch;
            go(['route' => 'backups', 'restored' => 'yes']);
        }
    }
} catch (DomainException $error) {
    if ($post) http_response_code(422);
    $problem = $error->getMessage();
}
if ($archive !== null) {
    header('Content-Type: application/gzip');
    header('Content-Disposition: attachment; filename="' . $filenamePrefix . gmdate('Ymd-His') . '.tar.gz"');
    header('Content-Length: ' . filesize($archive));
    header('Cache-Control: no-store');
    try {
        ignore_user_abort(true);
        readfile($archive);
    } finally {
        @unlink($archive);
    }
    return;
}
$restored = field($_GET, 'restored') === 'yes';
render('backups', compact('site', 'problem', 'restored', 'version', 'updateAvailable', 'verifiedUpdate'));
