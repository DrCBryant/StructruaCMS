<?php
declare(strict_types=1);

final class AccessDeniedException extends RuntimeException {}

final class Users
{
    public const NAMED_ROLES = ['administrator' => 'Administrator', 'editor' => 'Editor', 'author' => 'Author', 'viewer' => 'Viewer'];
    public static function validName(mixed $name): bool
    {
        return is_string($name) && preg_match('/\A[a-z][a-z0-9_-]{2,31}\z/', $name) === 1 && $name !== 'admin';
    }

    public static function validateProfile(mixed $profile, mixed $version): void
    {
        if (!is_array($profile) || !is_int($version) || $version < 0 || !is_bool($profile['public'] ?? null)
            || !is_string($profile['displayName'] ?? null) || strlen($profile['displayName']) > 200
            || ($profile['public'] && trim($profile['displayName']) === '')
            || !is_string($profile['bio'] ?? null) || strlen($profile['bio']) > 4000
            || !is_string($profile['website'] ?? null) || !PageDocument::validCanonical($profile['website'])
            || !is_string($profile['avatar'] ?? null) || ($profile['avatar'] !== ''
                && !preg_match('/\A\?media=[a-f0-9]{32}\z/', $profile['avatar']))
            || preg_match('//u', $profile['displayName'] . $profile['bio']) !== 1) {
            throw new DomainException('Invalid author profile.');
        }
    }

    public static function publicAuthor(array $users, ?string $id): ?array
    {
        if ($id === null) return null;
        foreach ($users as $user) {
            if ($user['id'] === $id && $user['role'] === 'author' && ($user['profile']['public'] ?? false) === true) {
                return $user['profile'];
            }
        }
        return null;
    }

    public static function profileMediaUsage(array $users): array
    {
        $usage = [];
        foreach ($users as $name => $user) {
            $avatar = $user['profile']['avatar'] ?? '';
            if (preg_match('/\A\?media=([a-f0-9]{32})\z/', $avatar, $match)) $usage[$match[1]][$name] = true;
        }
        return $usage;
    }

    public static function validate(mixed $users, mixed $version, mixed $epoch): void
    {
        if (!is_array($users) || count($users) > 100 || !is_int($version) || $version < 0
            || !is_string($epoch) || ($epoch !== '' && !preg_match('/\A[a-f0-9]{32}\z/', $epoch))) {
            throw new DomainException('Invalid account configuration.');
        }
        $ids = [];
        foreach ($users as $name => $user) {
            if (!self::validName($name) || !is_array($user) || !is_string($user['id'] ?? null)
                || !preg_match('/\A[a-f0-9]{32}\z/', $user['id']) || isset($ids[$user['id']])
                || !is_string($user['role'] ?? null) || !isset(self::NAMED_ROLES[$user['role']])
                || !is_int($user['authVersion'] ?? null) || $user['authVersion'] < 1
                || !is_string($user['passwordHash'] ?? null) || password_get_info($user['passwordHash'])['algo'] === null) {
                throw new DomainException('Invalid user account.');
            }
            if (array_key_exists('profile', $user) || array_key_exists('profileVersion', $user)) {
                self::validateProfile($user['profile'] ?? null, $user['profileVersion'] ?? null);
            }
            $ids[$user['id']] = true;
        }
    }

    public static function authenticate(array $site, string $name, string $password): ?array
    {
        self::validate($site['users'] ?? [], $site['usersVersion'] ?? 0, $site['authEpoch'] ?? '');
        if (strlen($password) > 72 || str_contains($password, "\0")) return null;
        $owner = $name === '' || $name === 'admin';
        $account = $site['users'][$name] ?? null;
        $hash = $owner ? $site['passwordHash'] : ($account['passwordHash'] ?? $site['passwordHash']);
        if (!password_verify($password, $hash)) return null;
        $epoch = $site['authEpoch'] ?? '';
        if ($owner) return ['kind' => 'owner', 'fingerprint' => hash('sha256', $hash), 'epoch' => $epoch];
        if (!is_array($account)) return null;
        return ['kind' => 'user', 'name' => $name, 'id' => $account['id'], 'version' => $account['authVersion'], 'epoch' => $epoch];
    }

    // Called while holding the exclusive storage lock.
    public static function authenticateLimited(Store $store, array $site, string $name, string $password): ?array
    {
        return self::limited($store, static fn () => self::authenticate($site, $name, $password));
    }

    private static function limited(Store $store, callable $check): mixed
    {
        $now = time();
        $attempt = $store->read('login');
        if (($attempt['until'] ?? 0) <= $now) $attempt = ['schemaVersion' => 1, 'until' => $now + 60, 'count' => 0];
        if ($attempt['count'] >= 10) return null;
        $identity = $check();
        $attempt['count'] = $identity === null ? $attempt['count'] + 1 : 0;
        $store->write('login', $attempt);
        return $identity;
    }

    public static function issueOwnerRecovery(Store $store, array $site, string $password): string
    {
        if (self::authenticateLimited($store, $site, 'admin', $password) === null) {
            throw new DomainException('Current password is incorrect or sign-in is temporarily limited.');
        }
        $code = bin2hex(random_bytes(24));
        $site['ownerRecoveryHash'] = self::recoveryHash($site, $code);
        $store->write('site', $site);
        return $code;
    }

    public static function recoverOwner(Store $store, array $site, string $code, string $password): bool
    {
        return self::limited($store, static function () use ($store, $site, $code, $password): ?bool {
            $saved = $site['ownerRecoveryHash'] ?? '';
            if (!preg_match('/\A[a-f0-9]{48}\z/', $code) || !is_string($saved)
                || !hash_equals($saved, self::recoveryHash($site, $code))) return null;
            unset($site['ownerRecoveryHash']);
            $site['passwordHash'] = password_hash($password, PASSWORD_DEFAULT);
            $site['authEpoch'] = bin2hex(random_bytes(16));
            $store->write('site', $site);
            return true;
        }) === true;
    }

    private static function recoveryHash(array $site, string $code): string
    {
        return hash('sha256', ($site['authEpoch'] ?? '') . ':' . $code);
    }

    public static function actor(array $site, mixed $identity): ?array
    {
        self::validate($site['users'] ?? [], $site['usersVersion'] ?? 0, $site['authEpoch'] ?? '');
        if (!is_array($identity) || !is_string($identity['epoch'] ?? null)
            || !hash_equals($site['authEpoch'] ?? '', $identity['epoch'])) return null;
        if (($identity['kind'] ?? null) === 'owner') {
            $fingerprint = $identity['fingerprint'] ?? null;
            return is_string($fingerprint) && hash_equals(hash('sha256', $site['passwordHash']), $fingerprint)
                ? ['role' => 'administrator', 'name' => 'admin', 'owner' => true] : null;
        }
        $name = $identity['name'] ?? null;
        if (($identity['kind'] ?? null) !== 'user' || !self::validName($name)) return null;
        $account = $site['users'][$name] ?? null;
        if (!is_array($account) || ($identity['id'] ?? null) !== $account['id']
            || ($identity['version'] ?? null) !== $account['authVersion']) return null;
        return ['role' => $account['role'], 'name' => $name, 'id' => $account['id']];
    }

    public static function permitted(array $actor, string $route, bool $post, string $action): bool
    {
        if (in_array($route, ['users', 'backups', 'backup-download'], true)
            || ($route === 'submissions' && $post && $action === 'save-contact-delivery')
            || ($post && in_array($route, ['themes', 'plugins'], true) && in_array($action, ['install', 'remove'], true))) {
            return ($actor['owner'] ?? false) === true;
        }
        if ($route === 'plugin-screen') return !$post && in_array($actor['role'], ['administrator', 'editor'], true);
        if ($actor['role'] === 'administrator') return true;
        if ($route === 'media' && $post && $action === 'save-upload-limits') return false;
        if ($route === 'account') return !$post || $action === 'change-password' || ($actor['role'] === 'author' && $action === 'save-profile');
        if ($route === 'admin' && $post && $action === 'logout') return true;
        if ($actor['role'] === 'viewer') return !$post && in_array($route, ['admin', 'preview'], true);
        if ($actor['role'] === 'author') {
            return in_array($route, ['admin', 'preview'], true)
                && (!$post || ($route === 'admin' && in_array($action, ['save', 'save-layout', 'validate-layout', 'preview-layout', 'logout'], true)));
        }
        if ($actor['role'] !== 'editor' || !in_array($route, ['admin', 'preview', 'media', 'layouts', 'global-blocks', 'block-presets', 'collections', 'collection-preview'], true)) return false;
        return !($route === 'admin' && $post && in_array($action, ['set-homepage', 'set-404', 'clear-404'], true));
    }
}
