# 0011. Initial global design tokens

Store an optional validated set of colors and a fixed font choice in the site document. Emit CSS custom properties through a same-origin stylesheet; use theme fallbacks when no overrides exist. Built-in themes opt in by loading the stylesheet and consuming the tokens. The administration interface does not load the public overrides. An independent version rejects stale design saves, and backups validate the stored settings.

This is an initial site-level palette, not the complete design system. Further widget tokens, typography controls, contrast validation, theme preview and responsive settings remain required.

Optional named typography, responsive spacing, corner and shadow tokens compile to fixed CSS values. Missing tokens use theme defaults, including for legacy design records and backups.

Optional panel and outline surfaces on layout rows, columns and widgets use shared CSS classes and global tokens. Existing nodes omit the setting and keep their markup.
