<?php
declare(strict_types=1);

$problem = '';
$store->locked(fn () => $store->verifySetupStorage(), true);
$capabilities = [
    'ZIP theme and plugin installation' => class_exists(ZipArchive::class),
    'MP3 and MP4 uploads' => class_exists(finfo::class),
    'Responsive image generation' => extension_loaded('gd'),
    'Backup and recovery' => class_exists(PharData::class) && extension_loaded('zlib'),
    'Browser file uploads' => filter_var(ini_get('file_uploads'), FILTER_VALIDATE_BOOLEAN),
];
if ($post) {
    $title = trim(field($_POST, 'title'));
    $password = field($_POST, 'password');
    if ($title === '' || strlen($title) > 200 || strlen($password) < 12 || strlen($password) > 72
        || str_contains($password, "\0")) {
        $problem = 'Enter a site name and a password of 12 to 72 bytes.';
    } else {
        $store->locked(function () use ($store, $title, $password) {
            if ($store->read('site') !== null) {
                return;
            }
            $id = Pages::INITIAL_HOME_ID;
            $home = Pages::snapshot('Home', 'home', null, 'Welcome to your new site.');
            $store->write('pages/' . $id, ['schemaVersion' => 1, 'id' => $id, 'version' => 1,
                'draft' => $home, 'published' => $home, 'revisions' => []]);
            $store->write('site', ['schemaVersion' => 1, 'title' => $title,
                'homepageId' => $id, 'passwordHash' => password_hash($password, PASSWORD_DEFAULT)]);
        }, true);
        go(['route' => 'admin']);
    }
}
render('setup', compact('problem', 'capabilities'));
