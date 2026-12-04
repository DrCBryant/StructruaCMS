# Plugin API

Plugins are trusted PHP application code. Operator-deployed plugins live under `plugins/<id>`, and dashboard-installed plugins live under `plugin-packages/<id>` in private site storage. The ID uses lowercase letters, digits and internal hyphens. Each installed plugin has a `plugin.json` with matching `id`, a `name`, a numeric `version` and a minimum `minPhp` version, and a `plugin.php` that returns a closure accepting `BlockRegistry`, optionally `Hooks`, and optionally an array of configured settings. The closure registers widgets using the normal block API. Use a plugin-specific widget namespace to avoid collisions. The bundled Notice plugin is an example.

Manifests may declare an inclusive CMS version range with `minStructura` and `maxStructura`. Either bound can be omitted. Values use a release version such as `0.1.0-beta.5` or `0.1.0`. Backups compares these declarations with a verified update candidate. The declarations are advisory and do not change runtime activation.

The authenticated Plugins dashboard activates and deactivates discovered compatible plugins. Activation checks registration before saving; deactivation stops registering its widgets without deleting their saved layout data. Unknown widgets remain in stored layouts and are identified in draft preview. Search and public rendering use active registrations. A backup stores active plugin IDs but does not include plugin code; missing or incompatible plugins are skipped until installed or deactivated.

Plugin PHP executes with the web application’s privileges. Install packages from trusted sources. Package updates remain pending.

## Actions and filters

A plugin may accept `Hooks $hooks` as its second registration argument and call `$hooks->on($name, $callback, $priority)`. Lower integer priorities run first; equal priorities preserve registration order. Valid priorities are -1000 through 1000. Registration is per request; callbacks added while an event is dispatching run on the next dispatch.

- `page.beforePublish(string $pageId, array $snapshot)` is an action after validation and before the page write. Throw `DomainException` to reject publication. It runs under the exclusive store lock; callbacks must not reacquire that lock or perform irreversible side effects.
- `block.beforeRender(array $block, array $validatedAttributes)` is an action before a known widget renders.
- `block.rendered(string $markup, array $block, array $validatedAttributes): string` is a filter; each callback must return the markup for the next callback. It runs during public rendering, preview and search indexing.
- `block.afterRender(string $markup, array $block, array $validatedAttributes)` is an action after filtering.

Callbacks execute synchronously. Exceptions stop dispatch and propagate to the caller; a failed pre-publication action prevents the write. A render filter returning a non-string fails rendering. Plugins are trusted code and must escape untrusted data in any markup they add. No post-commit delivery guarantee is provided by these hooks.

## Plugin ZIP installation

With PHP ZIP enabled, sign in with the site owner account and upload the package from Plugins. Place `plugin.json` and `plugin.php` at the ZIP root. Entry names and limits follow the theme ZIP format. A package ID cannot replace an installed ID, and its minimum PHP version must be compatible. Installation and activation are separate actions.

Deactivate a dashboard-installed plugin before removing its package. Removing a package preserves page content. Reinstalling and activating compatible code for the same widget types restores their rendering.

## Dependencies

Declare minimum plugin versions in an optional `requires` object. For example, `"requires": {"notice": "1.0.0"}` requires Notice 1.0.0 or newer. Install packages in any order, then activate prerequisites before dependents. Prerequisites register before dependent plugins. Cyclic chains and unmet requirements prevent activation. If a restored configuration refers to a missing or incompatible prerequisite, affected plugins appear unavailable and their registrations are skipped until the dependency chain is restored.

## Settings

Add a `settings` object to the manifest to declare up to 16 text settings. Each key uses plugin ID syntax. Each definition supplies a `label` and a string `default`. For example, `"settings": {"label": {"label": "Notice label override", "default": ""}}`. Settings accept up to 500 UTF-8 bytes without control characters.

The dashboard saves the settings by plugin ID. Registration receives currently declared keys in its third argument, with defaults for keys that have no saved value. Escape settings before adding them to markup. Deactivation and package removal preserve saved values. Site backups include these settings, so use them for ordinary configuration and keep credentials in deployment-managed secrets.

## Settings migrations

Set `migrationVersion` to the highest positive integer schema version and include `migrations.php` in the plugin root. This file returns an array keyed by the destination version. Each closure accepts the existing settings array and returns the updated settings array.

```php
<?php
return [
    1 => static function (array $settings): array {
        $settings['label'] = $settings['old-label'] ?? '';
        unset($settings['old-label']);
        return $settings;
    },
];
```

Activation runs pending steps in order. For an already enabled plugin, use **Apply migrations** in Plugins after deploying compatible code or restoring an older backup. Pending or newer-than-supported schemas block plugin registration and its dependents until compatible settings and code are available.

Callbacks run under the site write lock. Return the transformed settings without filesystem writes, network calls, or additional store operations. Structura validates each intermediate result and commits the final settings and schema version together after registration preflight. Keep every step needed by supported installations and backups. Deactivation and removal preserve schema versions.

## Dashboard screens

Add an optional `admin` manifest entry with a label and a role, such as `"admin": {"label": "Notice widget", "role": "editor"}`. Use `administrator` for administrator-only screens or `editor` to include editors. Include `admin.php` at the package root. It returns a closure accepting the same settings array as widget registration and returning HTML for the dashboard panel.

The Pages dashboard links to screens for authorized users of active, operational plugins. The screen route rechecks plugin availability and the current role before running its entry point. The screen is read-only. Use the Plugins dashboard to edit manifest settings, and escape untrusted values in returned HTML. See the bundled Notice plugin for an example.

## Collection choice fields

Add a `collectionFields` object to the manifest. Each field has a `label` and an `options` object mapping stable option IDs to display labels. The bundled Notice plugin registers `notice/priority` with Routine and Important notice choices. The collection editor offers registered types while the plugin is operational.

Adding a field copies its options into the collection schema. Editors select an option, entries store the option ID, and the public renderer displays the escaped option label. The copied schema works in backups and remains editable after deactivation or removal. Package changes affect fields added afterward.

## Scheduled operations

Declare up to eight jobs in `scheduledJobs`. Each key uses plugin ID syntax. Give each job a label and an integer interval in seconds, from 60 to 604800.

```json
"scheduledJobs": {
  "refresh": { "label": "Refresh cached report", "interval": 3600 }
}
```

Include `schedule.php` in the plugin root. It returns a map of job IDs to closures. Each closure receives the plugin’s current settings and an invocation ID that stays the same across retries. Return normally to mark success or throw to mark failure. Use the invocation ID to make external side effects idempotent. Keep execution bounded and set timeouts for external operations.

The hosting scheduler claims jobs for active plugins whose dependencies, PHP requirements, and settings migrations are satisfied. Each job is eligible on the first scheduler run and then after its interval has elapsed. Failed jobs wait one interval and retry with the same invocation ID. Interrupted jobs retry on the next scheduler run. Jobs that have already started can finish after deactivation. The Plugins screen shows job status, and deactivation clears the stored checkpoint on the next scheduler run. Schedule checkpoints are local runtime data and are excluded from site backups.
