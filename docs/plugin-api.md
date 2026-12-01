# Plugin API

Plugins are trusted PHP application code installed by an operator under `plugins/<id>`. The ID uses lowercase letters, digits and internal hyphens. Each installed plugin has a `plugin.json` with matching `id`, a `name`, a numeric `version` and a minimum `minPhp` version, and a `plugin.php` that returns a closure accepting `BlockRegistry` and optionally `Hooks`. The closure registers widgets using the normal block API. Use a plugin-specific widget namespace to avoid collisions. The bundled Notice plugin is an example.

The authenticated Plugins dashboard activates and deactivates discovered compatible plugins. Activation checks registration before saving; deactivation stops registering its widgets without deleting their saved layout data. Unknown widgets remain in stored layouts and are identified in draft preview. Search and public rendering use active registrations. A backup stores active plugin IDs but does not include plugin code; missing or incompatible plugins are skipped until installed or deactivated.

Plugin code is not sandboxed. Only trusted operators should install it. Uploading, updating, uninstalling, dependency resolution, additional hooks and extension points beyond widget registration remain pending.

## Actions and filters

A plugin may accept `Hooks $hooks` as its second registration argument and call `$hooks->on($name, $callback, $priority)`. Lower integer priorities run first; equal priorities preserve registration order. Valid priorities are -1000 through 1000. Registration is per request; callbacks added while an event is dispatching run on the next dispatch.

- `page.beforePublish(string $pageId, array $snapshot)` is an action after validation and before the page write. Throw `DomainException` to reject publication. It runs under the exclusive store lock; callbacks must not reacquire that lock or perform irreversible side effects.
- `block.beforeRender(array $block, array $validatedAttributes)` is an action before a known widget renders.
- `block.rendered(string $markup, array $block, array $validatedAttributes): string` is a filter; each callback must return the markup for the next callback. It runs during public rendering, preview and search indexing.
- `block.afterRender(string $markup, array $block, array $validatedAttributes)` is an action after filtering.

Callbacks execute synchronously. Exceptions stop dispatch and propagate to the caller; a failed pre-publication action prevents the write. A render filter returning a non-string fails rendering. Plugins are trusted code and must escape untrusted data in any markup they add. No post-commit delivery guarantee is provided by these hooks.
