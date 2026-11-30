<?php
declare(strict_types=1);

final class Redirects
{
    public static function change(Store $store, string $action, string $source, string $target): void
    {
        if (strlen($source) > 500
            || !preg_match('~\A[a-z0-9]+(?:-[a-z0-9]+)*(?:/[a-z0-9]+(?:-[a-z0-9]+)*)*\z~', $source)) {
            throw new DomainException('Enter a local path using lowercase letters, numbers, and hyphens.');
        }
        $store->locked(function () use ($store, $action, $source, $target): void {
            $site = $store->read('site') ?? throw new RuntimeException('Site configuration is missing.');
            $pages = $store->pages();
            $redirects = $site['redirects'] ?? [];
            if (!is_array($redirects)) {
                throw new RuntimeException('Invalid redirect configuration.');
            }
            foreach ($redirects as $path => $id) {
                if (!is_string($path) || !preg_match('~\A[a-z0-9]+(?:-[a-z0-9]+)*(?:/[a-z0-9]+(?:-[a-z0-9]+)*)*\z~', $path)
                    || !is_string($id) || !preg_match('/\A[a-f0-9]{32}\z/', $id)) {
                    throw new RuntimeException('Invalid redirect configuration.');
                }
            }
            if ($action === 'delete-redirect') {
                if (!array_key_exists($source, $redirects)) {
                    throw new DomainException('Redirect not found.');
                }
                unset($redirects[$source]);
            } elseif ($action === 'save-redirect') {
                $currentPaths = Pages::paths($pages, 'published');
                if (in_array($source, $currentPaths, true)) {
                    throw new DomainException('A published page already uses this path.');
                }
                $publishedPaths = array_fill_keys($currentPaths, true);
                if (!isset($pages[$target]) || $pages[$target]['published'] === null
                    || ($pages[$target]['archived'] ?? false)
                    || !isset($publishedPaths[$currentPaths[$target] ?? ''])) {
                    throw new DomainException('Choose a currently published destination page.');
                }
                $redirects[$source] = $target;
                if (count($redirects) > 500) {
                    throw new DomainException('The site already has the maximum of 500 manual redirects.');
                }
            } else {
                throw new DomainException('Choose a valid redirect operation.');
            }
            ksort($redirects, SORT_STRING);
            $site['redirects'] = $redirects;
            $store->write('site', $site);
        }, true);
    }

    public static function target(array $redirects, string $source): ?string
    {
        $id = $redirects[$source] ?? null;
        return is_string($id) && preg_match('/\A[a-f0-9]{32}\z/', $id) ? $id : null;
    }
}
