# 0001. Private data outside the document root

Serve public/ and place private data alongside it by default. Deployments can set STRUCTURA_STORAGE to an absolute private directory. Setup rejects storage resolved inside the document root. There is no inside-root fallback in this milestone. Query-string routes work without rewrite rules.
