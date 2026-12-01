<?php
declare(strict_types=1);

if ($post) {
    try {
        if ($action !== 'change-password') throw new DomainException('Choose a valid account action.');
        $password = field($_POST, 'newPassword');
        if (strlen($password) < 12 || strlen($password) > 72 || str_contains($password, "\0")) {
            throw new DomainException('Passwords must be 12 to 72 bytes.');
        }
        if ($password !== field($_POST, 'confirmPassword')) throw new DomainException('Passwords do not match.');
        $changed = $store->locked(function () use ($store, $actor, $password): bool {
            $site = $store->read('site');
            $identity = Users::authenticateLimited($store, $site, $actor['name'], field($_POST, 'currentPassword'));
            if ($identity === null) return false;
            if ($actor['role'] === 'administrator') {
                $site['passwordHash'] = password_hash($password, PASSWORD_DEFAULT);
            } else {
                $site['users'][$actor['name']]['passwordHash'] = password_hash($password, PASSWORD_DEFAULT);
                ++$site['users'][$actor['name']]['authVersion'];
                $site['usersVersion'] = ($site['usersVersion'] ?? 0) + 1;
            }
            $store->write('site', $site);
            return true;
        }, true);
        if (!$changed) throw new DomainException('Current password is incorrect or sign-in is temporarily limited.');
        $_SESSION = [];
        session_destroy();
        go(['route' => 'admin']);
    } catch (DomainException $error) {
        http_response_code(422);
        $problem = $error->getMessage();
    }
}
render('account', compact('site', 'actor', 'problem'));
