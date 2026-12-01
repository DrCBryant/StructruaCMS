# 0012. Initial plugin registration

Discover trusted, locally installed plugin directories from bounded manifests and require a fixed `plugin.php` entry point that returns a widget registration closure. Check PHP compatibility and preflight all active registrations before committing activation. Persist a bounded, versioned active-ID list; skip missing or incompatible code after restoration while retaining saved widget data. The same active registry is used for layout validation, administrator insertion, public rendering and search. Site backups retain activation state but exclude executable plugin code.

This is not a sandbox or a complete plugin lifecycle. Installation, updates, dependency resolution, hooks and other extension capabilities remain open.
