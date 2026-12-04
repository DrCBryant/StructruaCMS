<?php
declare(strict_types=1);

final class PluginSchedule
{
    public static function read(Store $store): array
    {
        $record = $store->read('plugin-schedule');
        $states = $record === null ? [] : ($record['jobs'] ?? null);
        if (!is_array($states) || count($states) > 256) throw new RuntimeException('Invalid plugin scheduler state.');
        foreach ($states as $key => $state) {
            if (!is_string($key) || !preg_match('~\A[a-z][a-z0-9-]{0,63}/[a-z][a-z0-9-]{0,63}\z~', $key)
                || !is_array($state) || !is_string($state['invocation'] ?? null)
                || !preg_match('/\A[a-f0-9]{32}\z/', $state['invocation'])
                || !is_int($state['at'] ?? null) || $state['at'] < 1 || $state['at'] > 253402300799
                || !in_array($state['status'] ?? null, ['running', 'failed', 'succeeded'], true)) {
                throw new RuntimeException('Invalid plugin scheduler checkpoint.');
            }
        }
        return $states;
    }

    public static function run(Store $store): array
    {
        $lock = $store->lockPluginScheduler();
        if ($lock === null) return ['busy' => true, 'completed' => 0, 'failures' => []];
        try {
            return self::runLocked($store, Plugins::discover());
        } finally {
            fclose($lock);
        }
    }

    private static function runLocked(Store $store, array $installed): array
    {
        $jobs = $store->locked(static function () use ($store, $installed): array {
            $site = $store->read('site') ?? throw new RuntimeException('Site configuration is missing.');
            $active = $site['activePlugins'] ?? [];
            Plugins::validate($active, $site['pluginVersion'] ?? 0);
            [$operational] = Plugins::resolve($installed, $active, $site['pluginMigrationVersions'] ?? []);
            $jobs = [];
            foreach ($operational as $pluginId => $plugin) {
                foreach ($plugin['scheduledJobs'] as $jobId => $job) $jobs[$pluginId . '/' . $jobId] = $job;
            }
            $states = self::read($store);
            $retained = array_filter($states, static function (string $key) use ($active, $installed): bool {
                [$pluginId, $jobId] = explode('/', $key, 2);
                return in_array($pluginId, $active, true) && isset($installed[$pluginId]['scheduledJobs'][$jobId]);
            }, ARRAY_FILTER_USE_KEY);
            if ($retained !== $states) self::write($store, $retained);
            return $jobs;
        }, true);
        $completed = 0;
        $failures = [];
        $callbacks = [];
        foreach ($jobs as $key => $job) {
            [$pluginId, $jobId] = explode('/', $key, 2);
            $claim = self::claim($store, $installed, $pluginId, $key, $job['interval']);
            if ($claim === null) continue;
            try {
                $callbacks[$pluginId] ??= require $installed[$pluginId]['directory'] . '/schedule.php';
                $callback = is_array($callbacks[$pluginId]) ? ($callbacks[$pluginId][$jobId] ?? null) : null;
                if (!$callback instanceof Closure) throw new RuntimeException('Scheduled operation callback is missing.');
                $callback($claim['settings'], $claim['invocation']);
                $status = 'succeeded';
                ++$completed;
            } catch (Throwable) {
                $status = 'failed';
                $failures[] = $key;
            }
            $store->locked(static function () use ($store, $key, $claim, $status): void {
                $states = self::read($store);
                $states[$key] = ['invocation' => $claim['invocation'], 'at' => time(), 'status' => $status];
                self::write($store, $states);
            }, true);
        }
        return ['busy' => false, 'completed' => $completed, 'failures' => $failures];
    }

    private static function claim(Store $store, array $installed, string $pluginId, string $key, int $interval): ?array
    {
        return $store->locked(static function () use ($store, $installed, $pluginId, $key, $interval): ?array {
            $site = $store->read('site') ?? throw new RuntimeException('Site configuration is missing.');
            $active = $site['activePlugins'] ?? [];
            Plugins::validate($active, $site['pluginVersion'] ?? 0);
            [$operational] = Plugins::resolve($installed, $active, $site['pluginMigrationVersions'] ?? []);
            if (!isset($operational[$pluginId])) return null;
            $states = self::read($store);
            $previous = $states[$key] ?? null;
            $now = time();
            if ($previous !== null && $previous['status'] !== 'running' && $now < $previous['at'] + $interval) return null;
            $settings = Plugins::configured($operational[$pluginId], $site['pluginSettings'][$pluginId] ?? []);
            $invocation = $previous === null || $previous['status'] === 'succeeded'
                ? bin2hex(random_bytes(16)) : $previous['invocation'];
            $states[$key] = ['invocation' => $invocation, 'at' => $now, 'status' => 'running'];
            self::write($store, $states);
            return ['settings' => $settings, 'invocation' => $invocation];
        }, true);
    }

    private static function write(Store $store, array $states): void
    {
        $store->write('plugin-schedule', ['schemaVersion' => 1, 'jobs' => $states]);
    }
}
