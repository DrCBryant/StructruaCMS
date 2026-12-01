# 0015. Initial editor and viewer accounts

Preserve the existing password-only owner administrator; the username may be left blank or entered as `admin`. Store bounded, separately named editor and viewer accounts with random stable IDs, password hashes, roles and authentication versions in private site configuration. Only the owner manages accounts. Editors can manage and publish pages, collections, media and reusable layouts, but cannot manage system settings, users, plugins, themes, submissions, redirects or backups. Viewers can list pages and preview drafts, but cannot mutate content or access other administrator routes. Viewers can see all draft pages, so this role is for trusted readers.

Check authorization on the server at route entry and again under every protected storage lock. Account updates and deletion invalidate their sessions; deleting and recreating the same name creates a new ID. Restoring a backup rotates the site authentication epoch to revoke existing account sessions. Preserve the restoring owner session only when its password hash still matches the restored site. Legacy administrator sessions must sign in again after deployment.

Author ownership, custom permissions, multiple administrators, password self-service and stronger rate limiting remain required. Backups contain password hashes and must remain private.
