# 0001. Private data outside the document root

Serve public/ and place private data alongside it by default. Deployments can set STRUCTURA_STORAGE to an absolute private directory. Setup rejects storage resolved inside the document root. There is no inside-root fallback in this milestone. Query-string routes work without rewrite rules.


## Media delivery

Open the selected immutable media blob under the storage lock, then serve from that handle after releasing the lock. Responses support a single bytes range with bounded arithmetic, suffix ranges and 416 for unsatisfiable ranges. Unknown or multiple ranges are ignored. HEAD and If-Range requests receive the full representation; no validator is asserted. File paths stay private and media type and download disposition remain controlled by stored metadata.


## Managed WebM

WebM uploads use the existing 5 MB media limit, private blob storage, byte-range delivery, reference protection and backup validation. The server validates the EBML header, WebM document type and top-level segment bounds; it does not parse all elements or verify codecs. Files are served with a fixed video/webm type and nosniff. Additional video formats and full container validation remain future work.

Browser setup checks core PHP functions before loading the application. The empty-site workflow writes and removes a temporary JSON file under the store lock to verify permissions. Optional hosting capabilities are reported separately. Storage configuration errors report actionable messages without exposing absolute paths.
