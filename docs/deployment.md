# Deployment

Use PHP 8.2+ with session support. Place the application in a private parent directory and set the domain's document root to its public directory. Make the parent writable to PHP for the default storage location, or precreate a writable private directory and pass its absolute path through STRUCTURA_STORAGE. Do not map that directory into the web server through an alias.

For Apache, configure DocumentRoot to the public directory and enable the host's PHP handler. For Nginx, set root to the public directory and pass index.php to PHP-FPM with SCRIPT_FILENAME set to the resolved public index path. Only index.php and assets need web access. The application uses query-string URLs and can also be mounted below a path if the shared application and storage directories stay outside the site's document root.

Restrict setup to the operator with hosting-level authentication or IP rules. Open index.php to create the site and administrator, then remove the temporary access restriction. The site document locks setup. Configure HTTPS and keep PHP error display disabled.

Apache, Nginx, and shared-hosting deployment verification are pending.
