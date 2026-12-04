# 0001. Private data outside the document root

The production deployment decision below is superseded for the public_html package. Apache denies all routes except the entry point and compiled assets. The hosted entry point requires the Apache configuration marker and fixes storage at public_html/storage. The isolated public directory remains available for development.

Serve public/ and place private data alongside it by default. Deployments can set STRUCTURA_STORAGE to an absolute private directory. Setup rejects storage resolved inside the document root. There is no inside-root fallback in this milestone. Query-string routes work without rewrite rules.


## Media delivery

Open the selected immutable media blob under the storage lock, then serve from that handle after releasing the lock. Responses support a single bytes range with bounded arithmetic, suffix ranges and 416 for unsatisfiable ranges. Unknown or multiple ranges are ignored. HEAD and If-Range requests receive the full representation; no validator is asserted. File paths stay private and media type and download disposition remain controlled by stored metadata.


## Managed video

WebM uploads use the existing 5 MB media limit, private blob storage, byte-range delivery, reference protection and backup validation. The server validates the EBML header, WebM document type and top-level segment bounds; it does not parse all elements or verify codecs. Files are served with a fixed video/webm type and nosniff.

MP4 uses the same storage and delivery path. Upload and restore require PHP Fileinfo to classify the file as video/mp4, then check ISO media box bounds, media data and a video-track handler. These checks do not decode the video or promise player support for every codec. For managed alternate sources, page saves, previews, library import and restore require the declared MIME to match the stored asset. The media picker copies the verified MIME from the asset. [MP4 box registry](https://mp4ra.org/registered-types/boxes)

Browser setup checks core PHP functions before loading the application. The empty-site workflow writes and removes a temporary JSON file under the store lock to verify permissions. Optional hosting capabilities are reported separately. Storage configuration errors report actionable messages without exposing absolute paths.

Versioned per-kind media intake limits can lower the 5 MiB storage and validation ceiling. Uploads check the active policy before image processing and again under the write lock. Existing assets and backups retain the storage ceiling so lowering an intake limit does not invalidate existing data.
