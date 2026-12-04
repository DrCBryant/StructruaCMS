<?php
declare(strict_types=1);

$problem = '';
$version = ReleaseUpdate::installedVersion();
$updateAvailable = ReleaseUpdate::available($version);
$verifiedUpdate = null;
if ($route === 'backup-download' && !$post) {
    try {
        if (!class_exists(PharData::class)) {
            throw new DomainException('Enable PHP Phar support to create and restore backups.');
        }
        $archive = Backup::export($store);
        header('Content-Type: application/gzip');
        header('Content-Disposition: attachment; filename="structura-backup-' . gmdate('Ymd-His') . '.tar.gz"');
        header('Content-Length: ' . filesize($archive));
        header('Cache-Control: no-store');
        try {
            ignore_user_abort(true);
            readfile($archive);
        } finally {
            @unlink($archive);
        }
        return;
    } catch (DomainException $error) {
        $problem = $error->getMessage();
    }
}
if ($post) {
    try {
        if ($route === 'backups' && $action === 'verify-update') {
            $current = $store->locked(fn () => $store->read('site'));
            $themeLock = Themes::packageLock();
            try {
                $verifiedUpdate = ReleaseUpdate::check($_FILES['releaseZip'] ?? [], $_FILES['releaseManifest'] ?? [], $version, $current);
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
    } catch (DomainException $error) {
        http_response_code(422);
        $problem = $error->getMessage();
    }
}
$restored = field($_GET, 'restored') === 'yes';
render('backups', compact('site', 'problem', 'restored', 'version', 'updateAvailable', 'verifiedUpdate'));
