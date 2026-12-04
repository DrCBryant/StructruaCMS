<?php
declare(strict_types=1);

if ($post) {
    try {
        $id = field($_POST, 'plugin');
        if (!in_array($action, ['install', 'remove', 'activate', 'deactivate', 'save-settings', 'migrate'], true)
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
            $versions = $site['pluginMigrationVersions'] ?? [];
            Plugins::validateMigrationVersions($versions);
            if ($action === 'save-settings') {
                $plugin = $installed[$id] ?? null;
                if ($plugin === null || $plugin['settings'] === []) throw new DomainException('This plugin has no editable settings.');
                if (($versions[$id] ?? 0) !== $plugin['migrationVersion']) throw new DomainException('Apply the plugin migrations before editing settings.');
                $settings = $site['pluginSettings'] ?? [];
                Plugins::validateSettings($settings);
                $settings[$id] = Plugins::submittedSettings($plugin, $_POST['settings'] ?? null);
                Plugins::validateSettings($settings);
                $site['pluginSettings'] = $settings;
            } elseif (in_array($action, ['activate', 'migrate'], true)) {
                if (!isset($installed[$id]) || !$installed[$id]['compatible']) throw new DomainException('The plugin is unavailable or incompatible.');
                $enabled = in_array($id, $active, true);
                if ($action === 'activate' && $enabled) throw new DomainException('The plugin is already active.');
                if ($action === 'migrate' && (!$enabled || ($versions[$id] ?? 0) >= $installed[$id]['migrationVersion'])) {
                    throw new DomainException('This active plugin has no pending migrations.');
                }
                if (!$enabled) $active[] = $id;
                $planned = $versions;
                $planned[$id] = $installed[$id]['migrationVersion'];
                [, $issues] = Plugins::resolve($installed, $active, $planned);
                if (isset($issues[$id])) throw new DomainException($issues[$id]);
                $site = Plugins::migrate($site, $installed[$id]);
            } else {
                if (!in_array($id, $active, true)) throw new DomainException('The plugin is not active.');
                [$running] = Plugins::resolve($installed, $active, $versions);
                foreach ($running as $dependent) {
                    if (isset($dependent['requires'][$id])) {
                        throw new DomainException('Deactivate dependent plugin ' . $dependent['name'] . ' first.');
                    }
                }
                $active = array_values(array_diff($active, [$id]));
            }
            Plugins::validate($active, $site['pluginVersion'] ?? 0);
            $site['activePlugins'] = $active;
            if (in_array($action, ['activate', 'save-settings', 'migrate'], true)) {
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
[$site, $scheduledStates] = $store->locked(fn () => [$store->read('site'), PluginSchedule::read($store)]);
$plugins = Plugins::discover();
$active = $site['activePlugins'] ?? [];
Plugins::validate($active, $site['pluginVersion'] ?? 0);
[, $issues] = Plugins::resolve($plugins, $active, $site['pluginMigrationVersions'] ?? []);
render('plugins', compact('actor', 'site', 'plugins', 'active', 'issues', 'problem', 'scheduledStates'));
