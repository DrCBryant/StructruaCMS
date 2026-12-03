<?php
declare(strict_types=1);

if (($_SERVER['STRUCTURA_ROOT_PROTECTED'] ?? getenv('STRUCTURA_ROOT_PROTECTED')) !== '1') {
    http_response_code(503);
    exit('Enable the supplied Apache .htaccess rules before opening setup.');
}

umask(0077);
define('STRUCTURA_HOSTED_ROOT', __DIR__);
require __DIR__ . '/public/index.php';
