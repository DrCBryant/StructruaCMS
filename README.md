# Structura CMS

Build visually. Publish simply.

Structura is a flat-file CMS for PHP 8.2 and newer. The current foundation installs through the browser and supports hierarchical pages, drafts, preview, publishing, draft revision restoration, duplication, archiving, sibling ordering, navigation visibility, search metadata, manual redirects, media management, and full-site backups. Consult STATUS.md for milestone verification.

For local development, run `php -S 127.0.0.1:8080 -t public` and open `http://127.0.0.1:8080/`. Run `node tests/publishing.mjs` with PHP on PATH or set PHP_EXECUTABLE to its absolute path. Run `php tests/plugins.php` for focused dependency and settings checks.

See docs/deployment.md for hosting and security setup.
