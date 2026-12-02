# 0007. Provider map embeds

Use OpenStreetMap's official share embed URL for the initial map provider. Accept only HTTPS URLs on its exact host and embed path with validated bounding box, layer and optional marker. Do not load the remote frame before the visitor selects Load map; provide a direct provider link for visitors without JavaScript. Permit the provider in frame-src only on pages rendering a map widget, and sandbox the frame. This is an initial provider, not a replacement for the required Google Maps integration.

Reference: https://wiki.openstreetmap.org/wiki/Export#Embeddable_HTML


## External video embeds

The Video Player accepts validated YouTube and Vimeo IDs rather than arbitrary iframe URLs. Vimeo unlisted videos may include a validated privacy hash. The server constructs fixed provider URLs and adds only those frame origins to pages that render external videos. A visitor must select Load video before the sandboxed iframe is created; direct provider links remain available without JavaScript. Existing self-hosted video remains the default. Provider availability, playback behavior and unlisted-video access remain controlled by the provider and video owner.


## Google Maps share embeds

A separate Google Maps widget accepts only HTTPS share iframe URLs on the exact www.google.com/maps/embed path with one bounded pb parameter. It does not accept arbitrary iframe markup, API keys, redirect parameters or other hosts. A visitor must select Load map before the sandboxed frame is created; a direct link remains available without JavaScript. Only pages rendering this widget allow the Google frame origin. API-driven configuration and independent marker editing remain future work.

Reference: https://support.google.com/maps/answer/7101463

The publishing integration suite can exercise the live provider with STRUCTURA_LIVE_GOOGLE_MAPS=1 and a configured Playwright browser. This check requires external network access and waits for Google to render the map container after visitor action.
