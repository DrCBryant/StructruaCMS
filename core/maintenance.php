<?php
declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

if (PHP_VERSION_ID < 80200) {
    fwrite(STDERR, "Maintenance requires PHP 8.2 or later.\n");
    exit(1);
}

require __DIR__ . '/Store.php';
require __DIR__ . '/Backup.php';
require __DIR__ . '/ContactForms.php';

umask(0077);
$root = dirname(__DIR__);
$storage = $root . '/storage';
if (is_file($root . '/VERSION')) {
    define('STRUCTURA_HOSTED_ROOT', $root);
    $documentRoot = $root;
} else {
    $documentRoot = $root . '/public';
    $storage = getenv('STRUCTURA_STORAGE') ?: $storage;
}

try {
    $store = new Store($storage, $documentRoot);
    $result = ContactForms::runRetentionMaintenance($store);
    echo $result === null ? "Contact retention is disabled.\n"
        : "Contact retention completed. Removed " . $result['removed'] . " expired submission(s).\n";
} catch (Throwable $error) {
    fwrite(STDERR, "Contact retention maintenance failed. Check site setup and storage permissions.\n");
    exit(1);
}
