<?php
declare(strict_types=1);

if ($post) {
    try {
        $id = field($_POST, 'plugin');
        if (!in_array($action, ['install', 'remove', 'activate', 'deactivate', 'save-settings'], true)
            || ($action !== 'install' && !Plugins::validId($id))) {
            throw new DomainException('Choose a valid plugin action.');
        }
        if (in_array($action, ['install', 'remove'], true)) {
            fclose($pluginPackageLock);
            $pluginPackageLock = Plugins::packageLock(true);
        }
        $store->locked(function () use ($store, $id, $action): void {
            $site = $store->read('site');
            $active = $site['activePlugins'] ?? [];
            Plugins::validate($active, $site['pluginVersion'] ?? 0);
            if ((string) ($site['pluginVersion'] ?? 0) !== field($_POST, 'version')) {
                throw new DomainException('Plugin settings changed. Reload and try again.');
            }
            if ($action === 'install') {
                Plugins::install(is_array($_FILES['package'] ?? null) ? $_FILES['package'] : [], $active);
                return;
            }
            if ($action === 'remove') {
                Plugins::remove($id, $active);
                return;
            }
            $installed = Plugins::discover();
            if ($action === 'save-settings') {
                $plugin = $installed[$id] ?? null;
                if ($plugin === null || $plugin['settings'] === []) throw new DomainException('This plugin has no editable settings.');
                $settings = $site['pluginSettings'] ?? [];
                Plugins::validateSettings($settings);
                $settings[$id] = Plugins::submittedSettings($plugin, $_POST['settings'] ?? null);
                Plugins::validateSettings($settings);
                $site['pluginSettings'] = $settings;
            } elseif ($action === 'activate') {
                if (!isset($installed[$id]) || !$installed[$id]['compatible']) throw new DomainException('The plugin is unavailable or incompatible.');
                if (in_array($id, $active, true)) throw new DomainException('The plugin is already active.');
                $active[] = $id;
                [, $issues] = Plugins::resolve($installed, $active);
                if (isset($issues[$id])) throw new DomainException($issues[$id]);
            } else {
                if (!in_array($id, $active, true)) throw new DomainException('The plugin is not active.');
                [$running] = Plugins::resolve($installed, $active);
                foreach ($running as $dependent) {
                    if (isset($dependent['requires'][$id])) {
                        throw new DomainException('Deactivate dependent plugin ' . $dependent['name'] . ' first.');
                    }
                }
                $active = array_values(array_diff($active, [$id]));
            }
            Plugins::validate($active, $site['pluginVersion'] ?? 0);
            $site['activePlugins'] = $active;
            if (in_array($action, ['activate', 'save-settings'], true)) {
                try { blockRegistry($site); }
                catch (Throwable $error) {
                    error_log('Plugin registration failed: ' . $error->getMessage());
                    throw new DomainException('Plugin registration failed. Check the server log.');
                }
            }
            $site['pluginVersion'] = ($site['pluginVersion'] ?? 0) + 1;
            $store->write('site', $site);
        }, true);
        go(['route' => 'plugins']);
    } catch (DomainException $error) {
        http_response_code(422);
        $problem = $error->getMessage();
    }
}
$site = $store->locked(fn () => $store->read('site'));
$plugins = Plugins::discover();
$active = $site['activePlugins'] ?? [];
Plugins::validate($active, $site['pluginVersion'] ?? 0);
[, $issues] = Plugins::resolve($plugins, $active);
render('plugins', compact('site', 'plugins', 'active', 'issues', 'problem'));
