# 0006. Initial collection storage

Store initial collections and entry draft and published snapshots inside the private site document. The existing exclusive storage lock and atomic site replacement serialize changes, and full-site backups and restoration include the records. Validate the complete collection structure on writes, public reads, and backup validation. Entry versions reject stale edits.

This first representation is bounded and is not the final scaling model. Before expanding collection sizes or adding schemas and relationships, migrate to separately addressable documents and extend the backup manifest and recovery journal in the same slice. Preserve existing site-document collections during migration.
