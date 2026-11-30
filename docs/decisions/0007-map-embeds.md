# 0007. Provider map embeds

Use OpenStreetMap's official share embed URL for the initial map provider. Accept only HTTPS URLs on its exact host and embed path with validated bounding box, layer and optional marker. Do not load the remote frame before the visitor selects Load map; provide a direct provider link for visitors without JavaScript. Permit the provider in frame-src only on pages rendering a map widget, and sandbox the frame. This is an initial provider, not a replacement for the required Google Maps integration.

Reference: https://wiki.openstreetmap.org/wiki/Export#Embeddable_HTML
