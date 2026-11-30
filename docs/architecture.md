# Architecture

The public front controller dispatches browser setup, authenticated administration, authenticated draft preview, and public publication. Store owns JSON I/O and locking. Pages owns page mutation, identity, optimistic concurrency, and hierarchy invariants. The default theme receives snapshots and renders escaped HTML.

See decisions/0001-private-storage.md and storage-schema.md for constraints on serving files and preserving page versions.
