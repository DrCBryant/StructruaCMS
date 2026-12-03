# Deployment

Extract the release ZIP into an application directory and configure the web root as described below. The archive includes compiled administration assets and a VERSION file. For a release downloaded with its SHA-256 checksum, verify that checksum before extracting.

Use PHP 8.2+ with session support. Place the application in a private parent directory and set the domain's document root to its public directory. Make the parent writable to PHP for the default storage location, or precreate a writable private directory and pass its absolute path through STRUCTURA_STORAGE. Do not map that directory into the web server through an alias.

For Apache, configure DocumentRoot to the public directory and enable the host's PHP handler. For Nginx, set root to the public directory and pass index.php to PHP-FPM with SCRIPT_FILENAME set to the resolved public index path. Only index.php and assets need web access. The application uses query-string URLs and can also be mounted below a path if the shared application and storage directories stay outside the site's document root.

Restrict setup to the operator with hosting-level authentication or IP rules. Open index.php to create the site and administrator, then remove the temporary access restriction. Setup checks required PHP functions and verifies an atomic write in private storage. It reports availability of ZIP packages, GD image variants, Phar with zlib for backups, and browser file uploads. The site document locks setup. Configure HTTPS and keep PHP error display disabled.

Enable the optional PHP GD extension to generate responsive variants for new JPEG and PNG uploads. Existing originals still work and can be replaced through the Media dashboard to generate variants.

The Backups dashboard uses PHP's PharData support for gzip TAR archives. Configure PHP `upload_max_filesize`, `post_max_size`, and temporary upload storage to accommodate the archives operators need to restore (up to 2 GB). Keep exported archives private; they contain the administrator password hash and all stored content. Restore validates the archive before replacing the site.

Apache, Nginx, and shared-hosting deployment verification are pending.

## Build and verify a release package

Release tooling uses Git and Python 3.11 or newer on the development machine. Build and deploy the files in the ZIP. The extracted application requires PHP and its configured extensions.

```text
python scripts/build-release.py 0.1.0-beta.1 --revision HEAD
python scripts/check-release.py dist/structura-cms-0.1.0-beta.1.zip
```

The builder packages the named committed revision and creates its checksum in `dist/`. The check extracts into a fresh directory and exercises setup, sign-in, compiled assets, draft isolation, publication, private paths and backup recovery using the PHP development server. It verifies that an invalid archive leaves the changed page intact, then restores the downloaded archive and checks that the earlier published page returns. Set `PHP_EXECUTABLE` or pass `--php` for an alternate PHP binary.

## Recover a site

From Backups, download the current site archive before deployment changes. Keep a separate copy of the deployed application and any separately installed themes or plugins. Store archives securely.

To recover content, install compatible application and extension code, sign in as an administrator, and restore the site archive from Backups. Restoration replaces the current stored site. Confirm the expected public pages and private administrative access after restoring. To recover both code and content, restore the earlier code separately and use a backup from its compatible release.

## Upgrade and roll back manually

Verify and extract the new release into a separate application directory. Keep the earlier application directory and a pre-upgrade backup. Preserve the absolute private storage path, including installed theme and plugin packages. Reconfigure the server to serve the new release’s public directory and verify sign-in, publication and the installed extensions before reopening traffic.

To roll back, return the web server to the earlier public directory. If the upgrade changed stored data, restore the pre-upgrade backup with the earlier application. This reverts content changes made after that backup.

To verify this path with the PHP development server, pass both checksum-verified packages to the release checker.

```text
python scripts/check-release.py dist/structura-cms-0.1.0-beta.1.zip --previous dist/structura-cms-0.1.0-beta.0.zip
```
