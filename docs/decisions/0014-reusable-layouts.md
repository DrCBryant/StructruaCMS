# 0014. Reusable draft layouts

Store a bounded library of named layout snapshots in the private site document. Creating a library item copies a saved page draft under the site lock, checking both page and library versions. Applying an item loads it through an authenticated endpoint, assigns fresh layout-node IDs in the editor, and passes it through normal layout validation before replacing the editor state. Saving the page remains a separate operation, and editor undo can reverse the replacement.

The library has at most 50 layouts of at most 500 KB each. Media usage checks and backup validation include its references. Backups carry the library with site configuration. Library updates currently rewrite the site document; a separately addressable library is needed before increasing these limits. Categorization, library editing and independent interchange remain pending.
