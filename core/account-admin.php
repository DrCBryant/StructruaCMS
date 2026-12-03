<?php
declare(strict_types=1);

$recoveryCode = '';
if ($post && $action === 'create-recovery-code') {
    if (($actor['owner'] ?? false) !== true) throw new AccessDeniedException('Owner access required.');
    try {
        $recoveryCode = $store->locked(fn () => Users::issueOwnerRecovery($store, $store->read('site'),
            field($_POST, 'currentPassword')), true);
    } catch (DomainException $error) {
        http_response_code(422);
        $problem = $error->getMessage();
    }
} elseif ($post && $action === 'save-profile') {
    if ($actor['role'] !== 'author') throw new AccessDeniedException('Profile access denied.');
    try {
        $store->locked(function () use ($store, $actor): void {
            $site = $store->read('site');
            $user = $site['users'][$actor['name']];
            $version = $user['profileVersion'] ?? 0;
            if ((string) $version !== field($_POST, 'profileVersion')) throw new DomainException('Profile changed. Reload and try again.');
            $profile = ['public' => field($_POST, 'public') === 'yes', 'displayName' => trim(field($_POST, 'displayName')),
                'bio' => field($_POST, 'bio'), 'website' => trim(field($_POST, 'website')), 'avatar' => field($_POST, 'avatar')];
            Users::validateProfile($profile, $version + 1);
            if ($profile['avatar'] !== '') {
                $asset = $store->read('media/' . substr($profile['avatar'], 7));
                if ($asset === null || ($asset['kind'] ?? 'image') !== 'image') throw new DomainException('Choose an uploaded image.');
            }
            $site['users'][$actor['name']]['profile'] = $profile;
            $site['users'][$actor['name']]['profileVersion'] = $version + 1;
            $site['usersVersion'] = ($site['usersVersion'] ?? 0) + 1;
            $store->write('site', $site);
        }, true);
        go(['route' => 'account']);
    } catch (DomainException $error) {
        http_response_code(422);
        $problem = $error->getMessage();
    }
} elseif ($post) {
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
            if (($actor['owner'] ?? false) === true) {
                $site['passwordHash'] = password_hash($password, PASSWORD_DEFAULT);
                unset($site['ownerRecoveryHash']);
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
$site = $store->locked(fn () => $store->read('site'));
render('account', compact('site', 'actor', 'problem', 'recoveryCode'));
