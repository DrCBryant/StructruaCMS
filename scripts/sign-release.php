<?php
declare(strict_types=1);

require dirname(__DIR__) . '/core/ReleaseUpdate.php';

if ($argc !== 3 || !function_exists('sodium_crypto_sign_detached') || !class_exists(ZipArchive::class)) {
    fwrite(STDERR, "Usage with PHP Sodium and ZIP: php scripts/sign-release.php release.zip signing.key\n");
    exit(1);
}
try {
    [, $archive, $keyPath] = $argv;
    $size = is_file($archive) ? filesize($archive) : false;
    if (!is_int($size) || $size < 1 || $size > ReleaseUpdate::MAX_PACKAGE_BYTES) {
        throw new DomainException('Choose a built release ZIP of at most 32 MiB.');
    }
    $key = base64_decode(trim((string) @file_get_contents($keyPath, false, null, 0, 256)), true);
    if (!is_string($key) || strlen($key) !== SODIUM_CRYPTO_SIGN_SECRETKEYBYTES) {
        throw new DomainException('Choose a file containing the base64 Ed25519 secret signing key.');
    }
    $version = ReleaseUpdate::packageVersion($archive);
    if (basename($archive) !== 'structura-cms-' . $version . '.zip') {
        throw new DomainException('The ZIP filename does not match its release version.');
    }
    $digest = hash_file('sha256', $archive);
    if (!is_string($digest)) throw new DomainException('Unable to hash the release ZIP.');
    $payload = json_encode([
        'application' => 'Structura CMS', 'format' => 1, 'version' => $version,
        'minimumPhp' => '8.2.0', 'storageSchema' => 1, 'sha256' => $digest,
    ], JSON_THROW_ON_ERROR);
    $signature = sodium_crypto_sign_detached($payload, $key);
    sodium_memzero($key);
    echo json_encode(['payload' => base64_encode($payload), 'signature' => base64_encode($signature)],
        JSON_THROW_ON_ERROR | JSON_PRETTY_PRINT) . PHP_EOL;
} catch (DomainException $error) {
    fwrite(STDERR, $error->getMessage() . PHP_EOL);
    exit(1);
}
