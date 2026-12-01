# Theme API

Installed themes live in trusted application code under `themes/<id>`. An ID uses lowercase letters, digits and internal hyphens. Each theme supplies a `theme.json` with matching `id`, nonempty `name` and `version` in numeric `major.minor.patch` form, plus `page.php`, `header.php` and `footer.php`. The Themes dashboard discovers valid installed themes and selects one for the site. Administrator templates continue to use the built-in theme.

Public `page`, `collection`, `search` and `contact-form` templates use the selected theme when that template exists; missing optional templates use the built-in default. A missing or invalid selected theme falls back to the built-in default and is reported in the dashboard. Templates receive the current render context; page templates receive the site, page snapshot, published navigation, rendered layout and registered widget scripts. Theme code is trusted PHP and must be installed only by a trusted operator. Assets must be deployed under the public web root and referenced by the theme template.

Backups preserve the selected theme ID, not theme code or assets. Install the theme separately after moving a site. Theme installation and updates, comprehensive template regions, global design tokens and bundled asset management remain pending.

Bundled themes load the same-origin `design-css` stylesheet on public templates and use the `--site-background`, `--site-text`, `--site-link`, `--site-bar` and `--site-font` custom properties with theme-specific fallbacks. Themes opting into these controls must provide the same stylesheet link and variable fallbacks. Unset design settings leave theme defaults intact.
