# 0009. Initial structured editor

Store editor content as bounded blocks and inline segments with explicit text, emphasis and link fields. Render only application-selected semantic elements, escaping text and validating links with the shared URL policy. User-provided HTML is treated as text. This provides an initial safe editing model without introducing an HTML sanitizer or a new PHP extension requirement. A visual editor, HTML interchange, tables and inline media remain required; any future HTML import must use a separately validated sanitization boundary and preserve this structured representation.

Anything Carousel reuses the Editor field schema and renderer for bounded structured-text slides, and the shared slider for manual navigation. Empty slides are omitted. Each slide can alternatively hold a copied reusable layout; a nonempty layout takes precedence over its structured-text content. Deeper nesting and richer carousel controls remain future work.


## Shared automatic slide rotation

The shared slider accepts an optional three-to-sixty second interval for each widget instance. Automatic rotation defaults off. It stops when focus enters or navigation is used, pauses while hovered or the document is hidden, and starts paused when reduced motion is requested. Visitors can explicitly start or stop rotation; slide announcements are disabled while it runs. Without JavaScript all slide content remains visible.


## Tiptap visual editing

The Editor widget offers an opt-in Tiptap view of the existing structured blocks. It converts paragraphs, headings, single-level lists, quotes, bold, italic and links without storing HTML or changing the server-side format. Transactions that exceed the existing block or segment limits, contain invalid links or introduce unsupported nesting are rejected. The structured controls remain available; content with unrecognized extra fields is not converted. The compiled asset and dependency licenses ship with the application, while Tiptap packages are development-only. Tables, inline media and richer content require an explicitly validated schema extension and migration before visual editing can support them.


## Inline images

Structured text segments may contain an image source and alternative text instead of text. Images can use the existing site-root, managed-image or HTTPS source policy and optional safe links. Text and image content cannot coexist in one segment. Tiptap represents these as inline image nodes and rejects invalid URLs, incompatible marks and unsupported image attributes. Managed image types are checked on save and backup restore, while reference tracking protects their blobs. Existing segments require no migration. Tables, additional media types and richer image controls remain future work.


## Structured tables

A table is a structured content block containing up to 20 rectangular rows of up to 10 cells. Each cell stores up to 20 existing text or inline-image segments and a header flag. The server validates dimensions, segment constraints and managed-image references; rendering escapes content and emits table and header elements. Tiptap supports insertion and row/column changes while rejecting merged cells, nested blocks and unsupported cell attributes rather than discarding them. The new rows field is conditional on the table block type: inactive raw values remain untouched for compatibility and are not silently converted by the visual editor. Existing content needs no migration. Merged cells and richer table semantics remain future work.

Text segments support optional underline and strike flags. They default to no and can combine with existing emphasis and links. Image segments cannot use these marks.

Rich text alignment uses start, center and end values with a start default. Public output and the visual editor share stylesheet classes, so no inline styles are required.

Text segments may select a named palette color. The renderer and Tiptap use shared CSS classes, and omitted colors inherit the usual text color. Arbitrary style strings are outside the schema.

Optional rowspan and colspan default to one. The server and editor verify the resulting grid is rectangular, bounded and free of overlaps. Visual merges that would require multiple paragraphs in one cell are rejected without changing the document.

A cell retains its original segments as the first paragraph and can store up to nine additional paragraphs. Each paragraph uses the existing formatting and media validation, and merges beyond the limit are rejected. Existing cells need no migration.

An inline audio segment stores a managed audio reference and cannot combine with text, links or formatting. Save, preview and backup validation verify the media kind. The renderer uses a native audio control without autoplay or preload.

Inline video uses the managed playback segment model. It references an uploaded video and cannot share a segment with other media or text. Inline captions are pending.
