# Plugin API

Plugins are trusted PHP application code. Operator-deployed plugins live under `plugins/<id>`, and dashboard-installed plugins live under `plugin-packages/<id>` in private site storage. The ID uses lowercase letters, digits and internal hyphens. Each installed plugin has a `plugin.json` with matching `id`, a `name`, a numeric `version` and a minimum `minPhp` version, and a `plugin.php` that returns a closure accepting `BlockRegistry`, optionally `Hooks`, and optionally an array of configured settings. The closure registers widgets using the normal block API. Use a plugin-specific widget namespace to avoid collisions. The bundled Notice plugin is an example.

The authenticated Plugins dashboard activates and deactivates discovered compatible plugins. Activation checks registration before saving; deactivation stops registering its widgets without deleting their saved layout data. Unknown widgets remain in stored layouts and are identified in draft preview. Search and public rendering use active registrations. A backup stores active plugin IDs but does not include plugin code; missing or incompatible plugins are skipped until installed or deactivated.

Plugin PHP executes with the web application’s privileges. Install packages from trusted sources. Package updates and extension points beyond widget registration and the hooks below remain pending.

## Actions and filters

A plugin may accept `Hooks $hooks` as its second registration argument and call `$hooks->on($name, $callback, $priority)`. Lower integer priorities run first; equal priorities preserve registration order. Valid priorities are -1000 through 1000. Registration is per request; callbacks added while an event is dispatching run on the next dispatch.

- `page.beforePublish(string $pageId, array $snapshot)` is an action after validation and before the page write. Throw `DomainException` to reject publication. It runs under the exclusive store lock; callbacks must not reacquire that lock or perform irreversible side effects.
- `block.beforeRender(array $block, array $validatedAttributes)` is an action before a known widget renders.
- `block.rendered(string $markup, array $block, array $validatedAttributes): string` is a filter; each callback must return the markup for the next callback. It runs during public rendering, preview and search indexing.
- `block.afterRender(string $markup, array $block, array $validatedAttributes)` is an action after filtering.

Callbacks execute synchronously. Exceptions stop dispatch and propagate to the caller; a failed pre-publication action prevents the write. A render filter returning a non-string fails rendering. Plugins are trusted code and must escape untrusted data in any markup they add. No post-commit delivery guarantee is provided by these hooks.

## Plugin ZIP installation

With PHP ZIP enabled, sign in as an administrator and upload the package from Plugins. Place `plugin.json` and `plugin.php` at the ZIP root. Entry names and limits follow the theme ZIP format. A package ID cannot replace an installed ID, and its minimum PHP version must be compatible. Installation and activation are separate actions.

Deactivate a dashboard-installed plugin before removing its package. Removing a package preserves page content. Reinstalling and activating compatible code for the same widget types restores their rendering.

## Dependencies

Declare minimum plugin versions in an optional `requires` object. For example, `"requires": {"notice": "1.0.0"}` requires Notice 1.0.0 or newer. Install packages in any order, then activate prerequisites before dependents. Prerequisites register before dependent plugins. Cyclic chains and unmet requirements prevent activation. If a restored configuration refers to a missing or incompatible prerequisite, affected plugins appear unavailable and their registrations are skipped until the dependency chain is restored.

## Settings

Add a `settings` object to the manifest to declare up to 16 text settings. Each key uses plugin ID syntax. Each definition supplies a `label` and a string `default`. For example, `"settings": {"label": {"label": "Notice label override", "default": ""}}`. Settings accept up to 500 UTF-8 bytes without control characters.

The dashboard saves the settings by plugin ID. Registration receives currently declared keys in its third argument, with defaults for keys that have no saved value. Escape settings before adding them to markup. Deactivation and package removal preserve saved values. Site backups include these settings, so use them for ordinary configuration and keep credentials in deployment-managed secrets.
