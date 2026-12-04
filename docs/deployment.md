# Deployment

Verify the ZIP checksum. Extract its contents directly into public_html, including the hidden .htaccess file. Use Apache 2.4 with PHP 8.2+, mod_rewrite, mod_env and mod_dir. If you manage Apache, set `AllowOverride FileInfo Indexes Options=Indexes,MultiViews` in the directory configuration for public_html. On shared hosting, the host must allow equivalent overrides so .htaccess can disable directory listings and MultiViews. Configure HTTPS. The root index requires the marker set by these rules. Only the entry point and bundled JS and CSS are served. [Apache AllowOverride reference](https://httpd.apache.org/docs/2.4/mod/core.html#allowoverride)

Create public_html/storage owned by the PHP account with mode 0700. Keep the release code read-only to PHP wherever hosting ownership permits. Runtime files use a restrictive umask. Confirm requests to /VERSION, /core/Store.php and /storage/site.json receive 403 before installing. Never leave a ZIP, database export or backup in a publicly served assets path.

Restrict setup to the operator with hosting-level authentication or IP rules. Open index.php to create the site and administrator, then remove the temporary access restriction. Setup checks required PHP functions and verifies an atomic write in private storage. It reports availability of ZIP packages, GD image variants, Phar with zlib for backups, and browser file uploads. The site document locks setup. Configure HTTPS and keep PHP error display disabled.

Enable the optional PHP GD extension to generate responsive variants for new JPEG and PNG uploads. Existing originals still work and can be replaced through the Media dashboard to generate variants.

Enable PHP Fileinfo to upload MP3 audio or MP4 video and to restore backups containing either format. The installer reports this capability. PCM WAV and WebM remain available with the standard PHP runtime.

The Backups dashboard uses PHP's PharData support for gzip TAR archives. Configure PHP `upload_max_filesize`, `post_max_size`, and temporary upload storage to accommodate the archives operators need to restore (up to 2 GB). Keep exported archives private; they contain the administrator password hash and all stored content. Restore validates the archive before replacing the site.

Nginx 1.30.8 with PHP 8.4 FastCGI passed clean installation, publication, and recovery at the root and under /cms/ on Windows. Apache 2.4.71 with PHP FastCGI passed the public_html installation, publishing, denial and backup recovery checks on Windows. Linux shared-hosting verification is pending.

## Build and verify a release package

Release tooling uses Git and Python 3.11 or newer on the development machine. Build and deploy the files in the ZIP. The extracted application requires PHP and its configured extensions.

```text
python scripts/build-release.py 0.1.0-beta.1 --revision HEAD
python scripts/check-release.py dist/structura-cms-0.1.0-beta.1.zip
```

The builder packages the named committed revision and creates its checksum in `dist/`. The check extracts into a fresh directory and exercises setup, sign-in, compiled assets, draft isolation, publication, private paths and backup recovery using the PHP development server. It verifies that an invalid archive leaves the changed page intact, then restores the downloaded archive and checks that the earlier published page returns. Set `PHP_EXECUTABLE` or pass `--php` for an alternate PHP binary.

To verify an extracted release through a disposable local Apache installation, pass its URL and the release version. The verifier creates a site and exercises publishing and restore. Use a fresh installation for each run.

```text
python scripts/check-release.py --url http://127.0.0.1:8080 --expected-version 0.1.0-beta.4
```

## Replace a media file

Open the Media Library and choose **Replace file** for a PDF, audio recording or video. Upload a replacement of the same format within the configured limit. Published pages, drafts and saved layouts keep their current media URL and use the replacement. The library keeps the existing title and other metadata.

## Recover a site

From Backups, download the current site archive before deployment changes. Keep a separate copy of the deployed application and any separately installed themes or plugins. Store archives securely.

To recover content, install compatible application and extension code, sign in as an administrator, and restore the site archive from Backups. Restoration replaces the current stored site. Confirm the expected public pages and private administrative access after restoring. To recover both code and content, restore the earlier code separately and use a backup from its compatible release.

## Move layouts and block presets

Download a JSON file from the Reusable layouts or Block presets screen, then upload it from the matching screen on the receiving site. Each import creates a separate library item. Layouts and presets that refer to managed media, global blocks or extension widgets require those dependencies to be available on the receiving site. Use a site backup to restore the library with its managed media and global blocks together.

## Upgrade and roll back manually

### Verify a signed update

On a trusted release machine, build and verify the release ZIP first. Supply a protected file containing the base64-encoded Sodium Ed25519 secret key. Keep the signing key outside the checkout and deployment tree. The following command uses PHP Sodium and ZIP and writes the signed manifest to a separate file.

```text
php scripts/sign-release.php dist/structura-cms-0.1.0-beta.5.zip /secure/release.key > dist/structura-cms-0.1.0-beta.5.release.json
```

Configure `STRUCTURA_RELEASE_PUBLIC_KEY` in the hosting environment with the independently trusted base64 Ed25519 public key. Enable PHP Sodium and ZIP for verification. The site owner can upload the ZIP and signed manifest in **Backups → Verify an update package**. The check confirms the signature, SHA-256 digest, release version, minimum PHP version and storage schema. Use the ZIP whose checksum matches the result when updating. Verification leaves the installation intact. The compatibility report covers the active theme and plugins. It uses the candidate ZIP manifest when the package includes a matching extension and the installed manifest otherwise. Extensions that omit the CMS version range appear as undeclared. Plugin minimum PHP versions are checked against the current host.

Use **Verify and download pre-update backup** with the release ZIP and signed manifest to save a restore-ready site snapshot. The backup’s `manifest.json` records the running version, target version and verified ZIP digest. Keep the download offline with the corresponding release files. Restore it from Backups after reinstating the earlier application files if a rollback is needed.

### Replace the application files

During maintenance, download a backup and keep a copy of the installed code offline. Replace release files inside public_html, preserving storage and its permissions. Verify the deny rules, sign-in, installed version and publication before reopening traffic. To roll back, reinstate the earlier code and restore its matching backup if data changed.

To verify this path with the PHP development server, pass both checksum-verified packages to the release checker.

```text
python scripts/check-release.py dist/structura-cms-0.1.0-beta.1.zip --previous dist/structura-cms-0.1.0-beta.0.zip
```

## Recover owner access

While signed in as the site owner, open Account and create a recovery code using the current owner password. Store the code offline. Structura displays it only when created.

If you lose the password, choose **Recover the owner account** on the sign-in page and enter the code and a new password. Recovery consumes the code and revokes existing sessions. Sign in with the new password and generate a replacement code. Generate a new code after changing the owner password or restoring a backup.

## Schedule contact retention

Set a nonzero retention period in **Submissions → Submission retention**. To remove expired entries on a fixed schedule, use the hosting scheduler to run this command daily under the site account. Substitute the PHP CLI binary and absolute installation path provided by the host.

```text
/usr/bin/php /path/to/public_html/core/maintenance.php
```

Use the same PHP version and storage access as the site. The job reads the current retention period and reports how many entries it removed. The Submissions screen shows the last successful scheduled run. With retention disabled the job leaves the inbox alone. The regular contact workflow still removes expired entries when it accepts a new submission.

## Schedule page publication

Configure the hosting scheduler to run this command at the desired frequency under the site account. A page goes live on the first successful run at or after its chosen UTC time.

```text
/usr/bin/php /path/to/public_html/core/maintenance.php publish-due
```

Editors and administrators can schedule, reschedule, or cancel publication from **Publishing and Revisions** on a saved page. A draft change or layout autosave clears the schedule. Manual publishing, unpublishing, and archiving also clear it. The job reports rejected pages by ID and exits with a failure status if any page was rejected. Those pages stay pending and can be retried on the next run. When restoring a backup, review its schedules before enabling the job because a restored timestamp may already be due.

## Run scheduled plugin operations

Configure the hosting scheduler to run this command under the site account. The polling frequency determines how closely jobs follow the intervals declared by their plugins.

```text
/usr/bin/php /path/to/public_html/core/maintenance.php plugin-jobs
```

The Plugins screen shows the last attempt for each active job. Cron output identifies failures by plugin and job ID. The runner continues with other due jobs and exits with a failure status if any callback failed. A second invocation exits successfully when another runner already holds the scheduler lock.

## Contact email delivery

Enable PHP OpenSSL and configure the following variables for the PHP process. The SMTP server must present a certificate trusted by PHP.

| Variable | Value |
| --- | --- |
| STRUCTURA_SMTP_HOST | SMTP relay hostname |
| STRUCTURA_SMTP_FROM | Envelope and message sender address |
| STRUCTURA_SMTP_PORT | Relay port, defaults to 587 |
| STRUCTURA_SMTP_TLS | `starttls` by default, or `smtps` for implicit TLS |
| STRUCTURA_SMTP_USERNAME | Optional relay username |
| STRUCTURA_SMTP_PASSWORD | Relay password when using a username |

Set the notification recipient in **Submissions → Email notifications** as the site owner. A blank recipient disables email. Structura stores the message before attempting delivery. Server logs report delivery failures, and the inbox remains the source for received submissions.
