# 0010. Installed theme selection

Discover only local theme directories with matching bounded manifests and required page, header and footer templates. Theme PHP is trusted application code, so activation selects already installed code and does not accept an upload or executable path. Only public templates use the selected theme; the administrator interface stays on built-in templates. Missing themes or optional templates fall back to the built-in default. Store the selected ID in the site document, and validate the ID rather than requiring the theme to exist when restoring a backup. Page documents and content are not rewritten when switching themes.

The initial Paper theme supplies independent copies of the public templates and a public stylesheet. This is not the final template-region or theme packaging API. Theme source and assets are excluded from site backups and must be deployed separately.

Design overrides are stored in the site record by installed theme ID. The active theme’s override takes precedence over site design. Optional tokens without an override follow site design, and saving or resetting an override shares the site design version check. Theme switching preserves settings for inactive themes.
