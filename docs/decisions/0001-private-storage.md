# 0001. Private data outside the document root

Serve public/ and place private data alongside it by default. Deployments can set STRUCTURA_STORAGE to an absolute private directory. Setup rejects storage resolved inside the document root. There is no inside-root fallback in this milestone. Query-string routes work without rewrite rules.


## Media delivery

Open the selected immutable media blob under the storage lock, then serve from that handle after releasing the lock. Responses support a single bytes range with bounded arithmetic, suffix ranges and 416 for unsatisfiable ranges. Unknown or multiple ranges are ignored. HEAD and If-Range requests receive the full representation; no validator is asserted. File paths stay private and media type and download disposition remain controlled by stored metadata.
