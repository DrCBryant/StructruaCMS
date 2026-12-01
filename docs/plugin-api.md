# Plugin API

Plugins are trusted PHP application code installed by an operator under `plugins/<id>`. The ID uses lowercase letters, digits and internal hyphens. Each installed plugin has a `plugin.json` with matching `id`, a `name`, a numeric `version` and a minimum `minPhp` version, and a `plugin.php` that returns a closure accepting `BlockRegistry`. The closure registers widgets using the normal block API. Use a plugin-specific widget namespace to avoid collisions. The bundled Notice plugin is an example.

The authenticated Plugins dashboard activates and deactivates discovered compatible plugins. Activation checks registration before saving; deactivation stops registering its widgets without deleting their saved layout data. Unknown widgets remain in stored layouts and are identified in draft preview. Search and public rendering use active registrations. A backup stores active plugin IDs but does not include plugin code; missing or incompatible plugins are skipped until installed or deactivated.

Plugin code is not sandboxed. Only trusted operators should install it. Uploading, updating, uninstalling, dependency resolution, hooks and extension points beyond widget registration remain pending.
