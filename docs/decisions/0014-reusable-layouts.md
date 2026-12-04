# 0014. Reusable draft layouts

Store a bounded library of named layout snapshots in the private site document. Creating a library item copies a saved page draft under the site lock, checking both page and library versions. Applying an item loads it through an authenticated endpoint, assigns fresh layout-node IDs in the editor, and passes it through normal layout validation before replacing the editor state. Saving the page remains a separate operation, and editor undo can reverse the replacement.

The library has at most 50 layouts of at most 500 KB each. Media usage checks and backup validation include its references. Backups carry the library with site configuration. Library updates currently rewrite the site document; a separately addressable library is needed before increasing these limits. Categorization and direct library editing remain pending.

## Global blocks

Store a bounded library of up to 50 independent single-widget snapshots in the private site document. Editors and the owner create or replace a global block from a version-checked saved page draft; changing one immediately updates all published references. A reference uses its host widget ID when rendering so interactive widget instances remain distinct. References in page drafts, publications, revisions and reusable layouts prevent deletion. Media referenced by global blocks is protected, and backups validate both resource and media references. A global block cannot contain another global block, preventing recursive expansion. Authors may retain or remove global references on assigned pages but cannot add or retarget them. Contact form requests resolve the current global widget under the storage lock and recheck it at submission. Categories, independent block presets, richer conversion and global revisions remain future work.

## Independent block presets

Store up to 50 named single-widget snapshots in a separate versioned preset library using the same source and shape validation as global blocks. Editors create and update presets from version-checked saved page widgets. The builder loads a preset through an authenticated endpoint and inserts a fresh-ID copy; later updates or deletion do not affect copies. A disabled or unavailable widget cannot be inserted, and normal page save validation remains authoritative. Preset media references prevent deletion and are checked during backup. Authors and viewers cannot access the preset library. Categories and conversion between presets and globals remain future work.

## Embedded layout snapshots

Layout Builder copies a saved reusable layout into its widget attributes, so editing or deleting the source does not affect a placed instance. Nested row styles and widget IDs are scoped per host widget, and scripts are propagated and deduplicated by the parent renderer. Embedded nodes undergo structural and widget validation, disabled-widget checks use hierarchical identities, and existing recursive media-reference tracking protects assets. Layout Builder can open up to three embedded levels. Nested layout sliders, global blocks and contact forms are rejected. Post Loop templates and carousel layout slides can only be attached at the page level. The editor can copy from the reusable library or open an embedded snapshot in the shared canvas. Edits use the page draft and its undo history.

## Layout Slider snapshots

Layout Slider stores up to 20 independent embedded-layout snapshots and uses the shared slider controller. Each slide receives its own style and widget ID scope, and its assets propagate to the page. The same one-level restrictions, hierarchical disabled-widget checks, recursive media tracking and backup validation apply to each slide. Slide reordering while a contained widget is disabled is currently rejected when it changes the widget path. Slides can be opened in the shared canvas. Deeper nesting and richer slider behavior remain pending.

## Post Loop entry template snapshots

Post Loop can copy a reusable layout into its own attributes and render it against each selected published entry. Its nested layouts use the same one-level validation, media tracking, widget authorization and asset scoping as other embedded snapshots. Template content does not change when its source library item changes or is deleted. Recursive post loops and deeper embedded layouts are rejected.

## Anything Carousel layout slides

Anything Carousel may copy a reusable layout into each slide. Nonempty embedded layouts take precedence over structured-text slide content. Layout snapshots use the same scoped assets, validation, disabled-widget checks and media protection as Layout Slider. A carousel already inside an embedded layout cannot itself contain an embedded layout. Reordering slides that contain disabled widgets may be rejected when their paths change.


## Updating saved layouts

Editors may replace a reusable layout and its label from a version-checked saved page draft. The operation checks both the library version and source page version under the site lock, validates media references and requires confirmation. A collection entry template references the library ID and therefore changes immediately; copied snapshots in page widgets and layouts remain independent. Direct library canvas editing and layout revisions remain future work.

A row preset is a single-row reusable layout saved from a version-checked page draft. Editors can append a fresh-ID copy to the top-level page canvas. The existing library authorization, limits, media references and backup behavior apply.

Administrators assign reusable layouts to site-wide header and footer regions. Assignments share the library version, prevent deletion while in use, and are validated during restore. Each region scopes widget IDs and contributes styles and scripts to the public view. Contact forms and global block references are excluded because their page-specific routing cannot resolve a site-wide placement.

## Library JSON transfer

Editors and administrators can download individual saved layouts and block presets as version 1 JSON documents. Imports create independent library items with fresh IDs under the existing optimistic version check. The importer verifies widget availability and schema, library limits, and managed references against the receiving site. Exports carry reference IDs instead of media binaries or executable extensions.
