# Contributing

Implement and verify coherent publishing workflows. Use PHP 8.2 syntax and keep production setup independent of development tools. Run PHP lint and the HTTP integration test before proposing changes. The builder serves the pinned SortableJS 1.15.6 browser distribution and its MIT license from public/assets/vendor. The npm release is the source, and production uses the checked-in runtime asset. To exercise browser drag and drop, point `STRUCTURA_PLAYWRIGHT` at a Playwright Core module URL and `STRUCTURA_CHROMIUM` at a Chromium executable, then run `node tests/publishing.mjs`. Use `node tests/compact-canvas.mjs` for the focused builder checks. Set `STRUCTURA_SCREENSHOTS` to a destination directory to capture desktop and mobile views. Update architecture decisions, status, and the roadmap when behavior or scope changes.

The Vue/TypeScript builder source is in `admin-src/`. Use Node.js compatible with the locked Vite release, run `npm ci`, `npm run typecheck`, `npm test`, and `npm run build`, and commit the changed assets generated in `public/assets/` alongside source changes. Production hosts use these checked-in assets.

Set `PHP_EXECUTABLE` to the PHP binary under test. The publishing and SMTP test scripts accept `STRUCTURA_PHP_ARGS` as a JSON array of PHP command-line arguments for runtime extensions such as ZIP, GD, Fileinfo and OpenSSL.

To test signed updates, build a beta.5 ZIP from a committed revision and run `node tests/release-update.mjs` with PHP Sodium and ZIP enabled. The test uses a disposable signing key and installation.
