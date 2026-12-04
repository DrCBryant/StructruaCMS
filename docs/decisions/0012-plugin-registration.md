# 0012. Initial plugin registration

Discover trusted, locally installed plugin directories from bounded manifests and require a fixed `plugin.php` entry point that returns a widget registration closure. Check PHP compatibility and preflight all active registrations before committing activation. Persist a bounded, versioned active-ID list; skip missing or incompatible code after restoration while retaining saved widget data. The same active registry is used for layout validation, administrator insertion, public rendering and search. Site backups retain activation state but exclude executable plugin code.

Plugin code runs with application privileges. Widget hooks are documented in decision 0013.

Plugin ZIPs reuse the bounded archive extraction, staging and removal used for themes. The plugin package lock spans the request because trusted registration callbacks and renderers can access package files after registration. Requests acquire their PHP session lock first when a session is required. Only authorized lifecycle operations acquire the exclusive package lock, before rechecking authorization under the store write lock. Package files stay outside backup and restore scope.

Plugin requirements use minimum numeric versions in the trusted manifest. One bounded dependency resolver drives registration order, dashboard status and activation validation. Persisted active IDs remain portable across backup restores. Incomplete and cyclic chains are skipped at runtime, and deactivation protects operational dependents while permitting repairs to an unavailable chain.

Plugin settings are bounded text values stored in the site record by plugin ID. Changes share the plugin version check and preflight active registration before writing. Backups validate portable setting data independently of installed manifests. Registration receives only keys declared by the current manifest, with declared defaults for unset keys.

Plugin settings migrations use sequential schema steps from a fixed package entry point. Activation or an administrator migration action transforms only the plugin’s stored settings. A single site-record write commits settings, applied schema version and activation after validation and registration preflight. Public requests skip plugin code when its declared settings schema differs from the saved version.

Administrative extensions use manifest-labeled read-only screens backed by a fixed package entry point. The route validates the authenticated role and resolves operational plugins before executing code. Screen HTML is trusted extension output, with untrusted configuration escaped by the extension.

Scheduled operations are declared in package manifests with bounded job IDs and intervals. The CLI runner resolves operational plugins under the shared package lock and claims each job under the site write lock. It holds a separate runner lock across execution, allowing regular site requests while trusted callbacks run. Each claim commits a durable invocation ID before the callback and records the result afterward. Recovery retries interrupted work using the same ID, so callbacks can deduplicate external effects. Checkpoints stay in protected runtime storage and out of backup archives.
