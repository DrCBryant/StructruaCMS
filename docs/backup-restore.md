# Backup and restore

The authenticated Backups dashboard downloads or restores a full Structura site archive. The `.tar.gz` archive contains site settings, pages, drafts, publications, bounded revisions, redirects, media records, original images, and responsive image variants. It excludes sign-in throttling, active PHP sessions, the store lock, and temporary files. It does not include application source code.

The archive has a `manifest.json` with format version and each included file's byte size and SHA-256 digest. Restore checks the archive path allowlist, rejects links, verifies the manifest, bounds compressed input to 2 GB, expanded data to 4 GB, individual files to 64 MB, and file count to 100,000, then validates page hierarchies, media files, and page-to-media references.

Restore first extracts to a private staging directory. After validation, it replaces site settings, page documents, and media files under the exclusive store lock. A private recovery marker lets the next request roll back a swap interrupted before commit or finish cleaning an already committed restore. Invalid archives leave the current site untouched.

Enable PHP's Phar extension and configure `upload_max_filesize`, `post_max_size`, and temporary upload storage for the archive size. Downloaded backups contain the administrator password hash and private drafts; keep them in a private location. After restoring to another site, sign in with the administrator password stored in the archive.

Backups include user password hashes and account roles. Restoration rotates the session epoch, invalidating existing editor and viewer sessions. The restoring administrator session remains valid only if its administrator password hash matches the restored site.
