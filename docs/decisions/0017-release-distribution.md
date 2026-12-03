# 0017. Release distribution

Build installable ZIPs from committed Git revisions with an allowlist of runtime and deployment paths. Include the compiled administration assets tracked in that revision, a VERSION file and a separate SHA-256 checksum. Keep distribution files out of Git. Release tooling runs on the development machine.

Verify the actual archive in fresh private storage. The development-server smoke test covers browser setup requests, authentication, draft isolation, publication, compiled assets, denied private paths and a backup recovery round trip including invalid archive rejection. Host-specific routing and extension checks are separate beta gates.

Manual upgrades switch the public document root between separately extracted releases while keeping private storage fixed. The release checker verifies both archive checksums and distinct commit IDs, then exercises older code, candidate code and older code with a pre-upgrade backup. This test covers compatible storage schemas.

The deployment matrix runs the same HTTP smoke test against Apache and Nginx on PHP 8.2. Separate extracted applications and private stores cover root and subdirectory mounts. Server containers are verification tooling only.
