# 0008. Initial contact inbox

Store at most 500 fixed-field contact submissions in the existing private site document under the site lock. Existing validated backups and journaled restores include the inbox. Submission records contain only a generated ID, time, page and widget identifiers, form label, name, email and message; no IP address is recorded. A full inbox rejects new submissions until an administrator deletes entries.

A published widget links to a session-protected form. The endpoint rechecks publication under the write lock, validates bounded input, requires CSRF and a one-use form nonce, and applies a honeypot and per-session rate limit. These are initial abuse controls, not comprehensive spam prevention. There is no email transport. Move the inbox to separately addressable private records with backup and recovery support before raising its bound or adding richer forms.

## Separate submission records

On the next successful inbox mutation, migrate the legacy site-document list to individual private submission documents under one journaled transaction with the site marker. Later additions and deletions change one record under the existing exclusive lock. Backups validate and include the records, and restore installs them atomically alongside site data. Legacy backups remain readable. The 500-record limit and full inbox scan remain; pagination, incremental indexing and custom fields are future work. New records include a microsecond ordering key; legacy records without one sort by second and ID.

## Additional form fields

Contact widgets may define up to 12 additional text, multiline text, email, single-choice and checkbox fields. Labels are nonempty and distinct, choices are bounded, and required values are checked server-side. Each submission stores the field label, type and answer at receipt so later edits do not alter its meaning. A hash of the published field configuration is checked under the storage lock to reject stale forms. The existing required name, email and message fields and abuse controls are unchanged. Further field types, configurable base fields and email delivery remain future work.


## Inbox export

An administrator may export a locked, validated inbox snapshot through a CSRF-protected POST. JSON preserves each record exactly, including historical answer labels and optional legacy fields. CSV has one row per submission and twelve fixed label, type and value column groups; it prefixes spreadsheet-formula-like cells with an apostrophe. The original values remain available in JSON. Downloads are attachments with no-store caching; neither export changes the inbox.

Retention defaults to indefinite. Administrators can set a versioned retention period in days. Expiration is applied when a valid submission is accepted or when an administrator confirms a purge. The existing inbox transaction commits those deletions with the incoming submission when applicable, including legacy records. Saving the setting alone does not delete data. Previously exported archives remain operator-managed.

Contact submissions share a per-network limit across sessions and a 120-per-minute site cap. Only the server-reported connection address is used; IPv6 is grouped by /64 and IPv4-mapped values are normalized. A minute-scoped HMAC indexes counters without storing raw addresses. The bounded transient record is excluded from backup and inbox export. Proxy deployments must configure their trusted web server to provide the intended client address.

Contact notifications use pinned PHPMailer 7.3.0 (LGPL-2.1-only or later, accompanying license in core/vendor/phpmailer). The owner edits the stored recipient. Deployment environment variables supply the TLS relay and optional credentials. Sending happens after the inbox write lock is released. A failure logs a generic message and leaves the submission in the inbox. Delivery retry and queueing are separate work.


Hosting cron can run the PHP CLI maintenance entry point directly against the protected site storage. The job reads the current retention setting and reuses the manual purge operation under the existing exclusive lock. A successful run records only its timestamp and removed count in an installation-local file. Backups and submission exports omit that run history.
