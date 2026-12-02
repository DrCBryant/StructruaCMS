# 0009. Initial structured editor

Store editor content as bounded blocks and inline segments with explicit text, emphasis and link fields. Render only application-selected semantic elements, escaping text and validating links with the shared URL policy. User-provided HTML is treated as text. This provides an initial safe editing model without introducing an HTML sanitizer or a new PHP extension requirement. A visual editor, HTML interchange, tables and inline media remain required; any future HTML import must use a separately validated sanitization boundary and preserve this structured representation.

Anything Carousel reuses the Editor field schema and renderer for bounded structured-text slides, and the shared slider for manual navigation. Empty slides are omitted. Each slide can alternatively hold a copied reusable layout; a nonempty layout takes precedence over its structured-text content. Deeper nesting and richer carousel controls remain future work.


## Shared automatic slide rotation

The shared slider accepts an optional three-to-sixty second interval for each widget instance. Automatic rotation defaults off. It stops when focus enters or navigation is used, pauses while hovered or the document is hidden, and starts paused when reduced motion is requested. Visitors can explicitly start or stop rotation; slide announcements are disabled while it runs. Without JavaScript all slide content remains visible.


## Tiptap visual editing

The Editor widget offers an opt-in Tiptap view of the existing structured blocks. It converts paragraphs, headings, single-level lists, quotes, bold, italic and links without storing HTML or changing the server-side format. Transactions that exceed the existing block or segment limits, contain invalid links or introduce unsupported nesting are rejected. The structured controls remain available; content with unrecognized extra fields is not converted. The compiled asset and dependency licenses ship with the application, while Tiptap packages are development-only. Tables, inline media and richer content require an explicitly validated schema extension and migration before visual editing can support them.


## Inline images

Structured text segments may contain an image source and alternative text instead of text. Images can use the existing site-root, managed-image or HTTPS source policy and optional safe links. Text and image content cannot coexist in one segment. Tiptap represents these as inline image nodes and rejects invalid URLs, incompatible marks and unsupported image attributes. Managed image types are checked on save and backup restore, while reference tracking protects their blobs. Existing segments require no migration. Tables, additional media types and richer image controls remain future work.
