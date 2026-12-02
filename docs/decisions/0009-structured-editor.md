# 0009. Initial structured editor

Store editor content as bounded blocks and inline segments with explicit text, emphasis and link fields. Render only application-selected semantic elements, escaping text and validating links with the shared URL policy. User-provided HTML is treated as text. This provides an initial safe editing model without introducing an HTML sanitizer or a new PHP extension requirement. A visual editor, HTML interchange, tables and inline media remain required; any future HTML import must use a separately validated sanitization boundary and preserve this structured representation.

Anything Carousel reuses the Editor field schema and renderer for bounded structured-text slides, and the shared slider for manual navigation. Empty slides are omitted. Each slide can alternatively hold a copied reusable layout; a nonempty layout takes precedence over its structured-text content. Deeper nesting and richer carousel controls remain future work.


## Shared automatic slide rotation

The shared slider accepts an optional three-to-sixty second interval for each widget instance. Automatic rotation defaults off. It stops when focus enters or navigation is used, pauses while hovered or the document is hidden, and starts paused when reduced motion is requested. Visitors can explicitly start or stop rotation; slide announcements are disabled while it runs. Without JavaScript all slide content remains visible.
