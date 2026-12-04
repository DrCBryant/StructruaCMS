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

$job = $argv[1] ?? 'contact-retention';
if (count($argv) > 2 || !in_array($job, ['contact-retention', 'publish-due', 'plugin-jobs'], true)) {
    fwrite(STDERR, "Usage: php core/maintenance.php [contact-retention|publish-due|plugin-jobs]\n");
    exit(1);
}

require __DIR__ . '/bootstrap.php';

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
    if ($job !== 'contact-retention') {
        Themes::setPackageRoot($store->themePackageRoot());
        Plugins::setPackageRoot($store->pluginPackageRoot());
        $pluginPackageLock = Plugins::packageLock(false);
    }
    if ($job === 'plugin-jobs') {
        $result = PluginSchedule::run($store);
        if ($result['busy']) {
            echo "Scheduled plugin operations are already running.\n";
            exit(0);
        }
        echo 'Completed ' . $result['completed'] . " scheduled plugin operation(s).\n";
        foreach ($result['failures'] as $key) fwrite(STDERR, 'Scheduled plugin operation failed: ' . $key . "\n");
        exit($result['failures'] === [] ? 0 : 1);
    }
    if ($job === 'publish-due') {
        $result = Pages::publishDue($store, time());
        echo 'Scheduled publication completed. Published ' . $result['published'] . " page(s).\n";
        foreach ($result['failures'] as $id => $message) {
            fwrite(STDERR, $id . ': ' . $message . "\n");
        }
        exit($result['failures'] === [] ? 0 : 1);
    }
    $result = ContactForms::runRetentionMaintenance($store);
    echo $result === null ? "Contact retention is disabled.\n"
        : "Contact retention completed. Removed " . $result['removed'] . " expired submission(s).\n";
} catch (Throwable $error) {
    fwrite(STDERR, "Maintenance failed. Check site setup and storage permissions.\n");
    exit(1);
}
