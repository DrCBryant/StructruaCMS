<?php
declare(strict_types=1);

if ($post) {
    try {
        $store->locked(function () use ($store, $action): void {
            $site = $store->read('site');
            $users = $site['users'] ?? [];
            $version = $site['usersVersion'] ?? 0;
            Users::validate($users, $version, $site['authEpoch'] ?? '');
            if ((string) $version !== field($_POST, 'version')) throw new DomainException('Accounts changed. Reload and try again.');
            $name = strtolower(trim(field($_POST, 'username')));
            if (!Users::validName($name)) throw new DomainException('Enter a valid username.');
            if ($action === 'delete') {
                if (field($_POST, 'confirm') !== 'yes' || !isset($users[$name])) throw new DomainException('Confirm deletion of an existing account.');
                unset($users[$name]);
            } elseif (in_array($action, ['create', 'update'], true)) {
                $exists = isset($users[$name]);
                if (($action === 'create' && $exists) || ($action === 'update' && !$exists)) throw new DomainException('Account already exists or is unavailable.');
                $role = field($_POST, 'role');
                if (!in_array($role, ['editor', 'author', 'viewer'], true)) throw new DomainException('Choose a valid role.');
                $password = field($_POST, 'password');
                if (($action === 'create' || $password !== '') && (strlen($password) < 12 || strlen($password) > 72 || str_contains($password, "\0"))) {
                    throw new DomainException('Passwords must be 12 to 72 bytes.');
                }
                $user = $exists ? $users[$name] : ['id' => bin2hex(random_bytes(16)), 'authVersion' => 0];
                $user['role'] = $role;
                if ($password !== '') $user['passwordHash'] = password_hash($password, PASSWORD_DEFAULT);
                ++$user['authVersion'];
                $users[$name] = $user;
            } else throw new DomainException('Choose a valid account action.');
            Users::validate($users, $version + 1, $site['authEpoch'] ?? '');
            $site['users'] = $users;
            $site['usersVersion'] = $version + 1;
            $store->write('site', $site);
        }, true);
        go(['route' => 'users']);
    } catch (DomainException $error) {
        http_response_code(422);
        $problem = $error->getMessage();
    }
}
$site = $store->locked(fn () => $store->read('site'));
$users = $site['users'] ?? [];
Users::validate($users, $site['usersVersion'] ?? 0, $site['authEpoch'] ?? '');
render('users', compact('site', 'users', 'problem'));
