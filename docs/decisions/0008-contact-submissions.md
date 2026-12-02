# 0008. Initial contact inbox

Store at most 500 fixed-field contact submissions in the existing private site document under the site lock. Existing validated backups and journaled restores include the inbox. Submission records contain only a generated ID, time, page and widget identifiers, form label, name, email and message; no IP address is recorded. A full inbox rejects new submissions until an administrator deletes entries.

A published widget links to a session-protected form. The endpoint rechecks publication under the write lock, validates bounded input, requires CSRF and a one-use form nonce, and applies a honeypot and per-session rate limit. These are initial abuse controls, not comprehensive spam prevention. There is no email transport. Move the inbox to separately addressable private records with backup and recovery support before raising its bound or adding richer forms.

## Separate submission records

On the next successful inbox mutation, migrate the legacy site-document list to individual private submission documents under one journaled transaction with the site marker. Later additions and deletions change one record under the existing exclusive lock. Backups validate and include the records, and restore installs them atomically alongside site data. Legacy backups remain readable. The 500-record limit and full inbox scan remain; pagination, incremental indexing and custom fields are future work. New records include a microsecond ordering key; legacy records without one sort by second and ID.
