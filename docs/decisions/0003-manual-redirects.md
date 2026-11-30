# 0003. Manual redirects target published page IDs

Store administrator-created redirects in the private site document as local source paths mapped to stable page IDs. Require the destination page to be currently published. Build the Location header from the destination's current published path so page moves do not leave stale destinations and user input cannot create an external redirect.

Current published paths take precedence over manual redirects. Manual redirects take precedence over automatically recorded historical aliases when no current page matches. Restrict source paths to lowercase slug segments and reject paths already used by published pages. Limit the registry to 500 entries. All mutations run under the store's exclusive lock and require the authenticated administrator session and CSRF token.
