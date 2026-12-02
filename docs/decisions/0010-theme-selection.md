# 0010. Installed theme selection

Discover only local theme directories with matching bounded manifests and required page, header and footer templates. Theme PHP is trusted application code, so activation selects already installed code and does not accept an upload or executable path. Only public templates use the selected theme; the administrator interface stays on built-in templates. Missing themes or optional templates fall back to the built-in default. Store the selected ID in the site document, and validate the ID rather than requiring the theme to exist when restoring a backup. Page documents and content are not rewritten when switching themes.

The initial Paper theme supplies independent copies of the public templates and a public stylesheet. This is not the final template-region or theme packaging API. Theme source and assets are excluded from site backups and must be deployed separately.

Design overrides are stored in the site record by installed theme ID. The active theme’s override takes precedence over site design. Optional tokens without an override follow site design, and saving or resetting an override shares the site design version check. Theme switching preserves settings for inactive themes.

## Dashboard installation

Dashboard installation extends the original operator-deployed theme model. The administrator route checks authorization under the store write lock and requires a CSRF token. It stages bounded ZIP entries in private site storage, validates the complete theme, then renames the directory into the installed location on the same filesystem. Discovery ignores staging directories, and bundled or manually deployed IDs take precedence. Package installation grants PHP code execution to the package by design. The regular site backup and restore scope excludes theme source.

Dashboard removal applies to inactive managed packages. The package lock protects public template includes and is acquired before the store write lock for installation and removal. Removal renames the directory out of discovery before deleting it. The site record retains theme design overrides by ID.

Optional manifest template IDs map to fixed PHP paths under the theme directory. Snapshots store theme-qualified template IDs so an unrelated theme cannot reinterpret a page choice. Snapshot and backup validation allow well-formed references to unavailable themes. Authors and editors can keep an existing unavailable choice or select from the active theme and built-in choices. Draft preview and publication share the same template resolver.

Plugin ZIPs reuse the bounded archive extraction, staging and removal used for themes. The plugin package lock spans the request because trusted registration callbacks and renderers can access package files after registration. Requests acquire their PHP session lock first when a session is required. Only authorized lifecycle operations acquire the exclusive package lock, before rechecking authorization under the store write lock. Package files stay outside backup and restore scope.
