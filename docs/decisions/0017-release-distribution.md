# 0017. Release distribution

Build installable ZIPs from committed Git revisions with an allowlist of runtime and deployment paths. Include the compiled administration assets tracked in that revision, a VERSION file and a separate SHA-256 checksum. Keep distribution files out of Git. Release tooling runs on the development machine.

Verify the actual archive in fresh private storage. The development-server smoke test covers browser setup requests, authentication, draft isolation, publication, compiled assets, denied private paths and a backup recovery round trip including invalid archive rejection. Host-specific routing and extension checks are separate beta gates.

Production manual upgrades replace release files inside public_html while preserving protected storage. The development-server release checker uses separate extracted code trees and one store to exercise older code, candidate code, rollback, and backup restoration for compatible storage schemas. The Windows Apache public_html path has also been exercised with the packaged releases.

Release verification uses an Ed25519-signed manifest. The signer signs the exact manifest bytes and binds the release version, minimum PHP version, storage schema and SHA-256 of the ZIP. The hosting environment supplies the trusted public key independently of the uploaded artifacts. The owner checks a candidate through Backups. The checker accepts newer releases for the current schema and displays the verified digest before manual installation. Verification never extracts the package or changes the installed site. Automatic application and schema migration recovery remain separate work. [PHP Sodium signature verification](https://www.php.net/manual/en/function.sodium-crypto-sign-verify-detached.php)

The update report reads the chosen theme and active plugin manifests. For included extensions it reads the signed ZIP manifest without loading code. Otherwise it uses discovered installed metadata. Optional CMS version bounds are advisory and omitted bounds are reported as undeclared. Plugin PHP requirements are checked independently.

The owner can verify a release and download a pre-update site backup in one request. Verification and snapshot creation share the storage read lock. The normal backup manifest records the running version, target version, and verified ZIP digest. These fields identify the intended update for the operator. Restore continues to validate the archive’s files and checksums using the same recovery path as other site backups.
