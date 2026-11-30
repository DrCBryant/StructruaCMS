# Deployment

Use PHP 8.2+ with session support. Place the application in a private parent directory and set the domain's document root to its public directory. Make the parent writable to PHP for the default storage location, or precreate a writable private directory and pass its absolute path through STRUCTURA_STORAGE. Do not map that directory into the web server through an alias.

For Apache, configure DocumentRoot to the public directory and enable the host's PHP handler. For Nginx, set root to the public directory and pass index.php to PHP-FPM with SCRIPT_FILENAME set to the resolved public index path. Only index.php and assets need web access. The application uses query-string URLs and can also be mounted below a path if the shared application and storage directories stay outside the site's document root.

Restrict setup to the operator with hosting-level authentication or IP rules. Open index.php to create the site and administrator, then remove the temporary access restriction. The site document locks setup. Configure HTTPS and keep PHP error display disabled.

Enable the optional PHP GD extension to generate responsive variants for new JPEG and PNG uploads. Existing originals still work and can be replaced through the Media dashboard to generate variants.

The Backups dashboard uses PHP's PharData support for gzip TAR archives. Configure PHP `upload_max_filesize`, `post_max_size`, and temporary upload storage to accommodate the archives operators need to restore (up to 2 GB). Keep exported archives private; they contain the administrator password hash and all stored content. Restore validates the archive before replacing the site.

Apache, Nginx, and shared-hosting deployment verification are pending.
