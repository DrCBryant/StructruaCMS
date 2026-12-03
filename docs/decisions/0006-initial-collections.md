# 0006. Initial collection storage

Store initial collections and entry draft and published snapshots inside the private site document. The existing exclusive storage lock and atomic site replacement serialize changes, and full-site backups and restoration include the records. Validate the complete collection structure on writes, public reads, and backup validation. Entry versions reject stale edits.

This first representation is bounded and is not the final scaling model. Before expanding collection sizes or adding schemas and relationships, migrate to separately addressable documents and extend the backup manifest and recovery journal in the same slice. Preserve existing site-document collections during migration.


## Migration to separate documents

On the next successful collection mutation, migrate the legacy site-document collections under the exclusive lock to one metadata document per collection and one document per entry, including revisions. Metadata retains entry order and unknown fields. File keys use the first 128 bits of SHA-256 with collision detection; they are storage identifiers, not secrets. The restore journal installs site configuration and both collection directories as one transaction. Backups validate and include both directories and continue to accept the legacy format.

This is a compatibility migration, not a scalable query engine: reads load all collections and each mutation currently stages the entire collection set. Do not increase current bounds until incremental transactions and bounded queries replace this approach.


## Additive text fields

Collections may add up to 20 optional short text, long text, number, date or link fields using stable keys. Values remain strings in snapshots for backward-compatible search and storage. Number values use bounded decimal notation, dates require valid ISO calendar dates, and links share the widget safe-URL policy. Entry drafts, published snapshots and revisions store field values; snapshots predating a field may omit it. Field labels can be renamed; stable keys and types cannot yet be changed or removed. Entry forms include the schema field count, so a save made against an older schema is rejected. Public rendering and search use published values only.


## Initial categories

Use additive collection-local categories with stable slugs, stored in collection metadata; entry snapshots reference at most 20 category slugs. A category definition is available to the collection, while assignment belongs to each draft, published snapshot and revision. Archives filter only published snapshots. Form schema counts reject stale category choices while additions are the only supported schema change. Editable and removable terms use a monotonic schema version and preserve references in drafts, published entries and revisions. Hierarchy, tags and multiple named taxonomies remain separate requirements.

Collection widgets share a bounded in-memory query over validated published snapshots. Optional category filtering and title sorting occur before the entry limit; default ordering preserves collection storage order. Each entry records its first observed publication time in UTC with microsecond precision when published; subsequent edits and unpublishing retain it. Entries published before this field existed remain undated until published again, and undated entries sort after dated entries in recency order. Existing collection order breaks ties. This avoids inventing dates for legacy data. Scalable indexed pagination remains future work.

## Single-entry relationships

An additive relationship field names one target collection and stores an optional stable target entry ID in each snapshot. Validation checks targets across the complete collection set, including revisions, on every mutation and backup restore; referenced entries and target collections cannot be deleted while references or field definitions remain. Public output and search resolve only the target's current published title, so a draft target or draft rename is not exposed. This first model is a live reference, not a historical snapshot or many-to-many relationship. Relationship definitions cannot form collection cycles, including self-relations, until field removal and revision lifecycle controls can safely resolve cyclic references. Because field removal and revision pruning are not yet exposed, some deletions may require deleting the source entry or collection; richer lifecycle controls remain required. The existing full-set transaction and bounded in-memory validation remain scaling limits.

## Collection images

Image fields hold optional managed image URLs, selected from the media library. The save path checks that the asset exists and is an image; public output resolves its current alternative text. Image references in drafts, publications and revisions prevent deletion and must resolve to an image during backup validation. This field establishes media references for collection entries; featured-image selection, more media types and dynamic templates remain future work.

## Initial entry templates

A collection may reference one immutable saved reusable layout as its entry template. Assignment checks both collection and layout-library versions under the storage lock. The referenced layout cannot be deleted while assigned, and backups validate the reference. Entry Title, Post Content and Entry Field widgets receive only the entry snapshot selected by the route: published for public requests and draft for authorized preview. Field rendering reuses the collection type policy, including published-only relationship resolution and managed-image alternative text. Existing collections without an assignment retain their default template. Layout authoring currently uses the page builder and saved-layout library; richer editing, versioning, collection archives and dynamic query templates remain future work.

## Archive pagination

Public collection and category archives filter to published entry snapshots before paginating, preserving existing collection order. Page size is a versioned collection setting from 1 to 50, defaulting to 20 for existing collections. Invalid page values return 400, out-of-range pages return 404, and category pagination links retain the category. The current bounded implementation reads and filters the full collection in memory; indexed pagination and widget-level pagination remain future work.

## Images in collection widgets

Blog, Recent Posts and Post Carousel share an optional collection image-field key. The widgets render only values from published entry snapshots, resolving current managed-image alternative text; an unknown or non-image field renders no image. The field key is stored with the widget and remains optional for existing layouts. Metadata lookups are cached per render, while the existing bounded, in-memory collection query remains a scaling limitation. A visual field picker and richer image presentation remain future work.

## Initial Post Loop templates

Post Loop reuses the bounded published-entry query and collection field rendering policy. Each widget stores an ordered list of up to 12 title, body or typed-field bindings; headings link to their entry and image and relationship fields resolve through the existing managed-media and published-target rules. The original element list remains supported. A copied reusable-layout snapshot can instead render per published entry with Entry Title, Post Content and Entry Field bindings. Each instance has scoped row styles and widget IDs; scripts propagate to the page. A template may not contain another Post Loop, Layout Builder, Layout Slider, global block or contact form. A Post Loop already inside an embedded layout cannot add a template. These bounds prevent recursive expansion and preserve existing routing and authorization. Media references and disabled-widget checks include template snapshots. Rendering creates a contextual registry per entry within the existing 50-entry bound; indexed queries and more efficient rendering remain required. Widget pagination and deeper nesting remain pending.


## Category management

Category slugs remain stable when labels are renamed. Every add, rename or confirmed deletion advances a category version, initialized from the category count for legacy collections. Entry forms carry that version so a remove-and-add sequence cannot masquerade as an unchanged schema. Deletion is rejected while any draft, publication or retained revision references the slug. Core collection-query filters in page drafts, publications, revisions, nested and reusable layouts, global blocks and presets also prevent deletion. External links and plugin-specific references are not tracked. Category history, hierarchy and richer lifecycle controls remain future work.


## Field labels and yes/no values

Field labels may be renamed without changing their stable keys or types. Each addition or rename increments a field schema version, initialized from the field count for legacy collections; entry forms carry the version to reject stale submissions. Labels are live collection metadata, so changes apply to published entries and revisions immediately while their stored values remain unchanged. The optional boolean type stores an empty string, yes or no and renders the latter two as Yes and No. Changing types and removing fields require separate reference and revision handling.

Plugin-defined choice fields use namespaced type IDs and copy a bounded option map into the collection schema on creation. Entry snapshots retain stable option IDs. Schema validation, draft editing, rendering and backup restore use the copied definition without executing plugin code. Active plugin resolution governs which types can be added.

Confirmed field removal advances the existing schema version. The store transaction rejects nonempty values in drafts, publications or revisions, or known core template bindings. Empty keys are removed from snapshots so portable schema validation continues to work. Field IDs and populated field types remain stable.

Hierarchical categories retain their slug-to-label map and store parent relationships in an optional map in collection metadata. Validation rejects missing parents and cycles. Reparenting advances the category schema version and preserves direct entry assignments and public URLs. Archive and widget filters expand direct assignments to their ancestors. Counts deduplicate categories per entry. A parent must have no children before deletion.

Confirmed scalar field type changes preserve the key, label and every stored value. The target type must validate existing nonempty values across drafts, publications and revisions. A successful change increments the schema version and uses the existing atomic collection transaction. Media, relationships and plugin choice schemas require separate migration contracts.
