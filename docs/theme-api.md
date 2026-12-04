# Theme API

Bundled and operator-deployed themes live under `themes/<id>`. Dashboard-installed themes live under `theme-packages/<id>` in private site storage. An ID uses lowercase letters, digits and internal hyphens. Each theme supplies a `theme.json` with matching `id`, nonempty `name` and `version` in numeric `major.minor.patch` form, plus `page.php`, `header.php` and `footer.php`. The Themes dashboard discovers valid installed themes and selects one for the site. Administrator templates continue to use the built-in theme.

Manifests may declare an inclusive CMS version range with `minStructura` and `maxStructura`. Either bound can be omitted. Values use a release version such as `0.1.0-beta.5` or `0.1.0`. Backups compares these declarations with a verified update candidate. The declarations are advisory and do not change runtime activation.

Public `page`, `collection`, `search` and `contact-form` templates use the selected theme when that template exists; missing optional templates use the built-in default. A missing or invalid selected theme falls back to the built-in default and is reported in the dashboard. Templates receive the current render context; page templates receive the site, page snapshot, published navigation, rendered layout and registered widget scripts. Theme code is trusted PHP and must be installed only by a trusted operator. Assets must be deployed under the public web root and referenced by the theme template.

Backups preserve the selected theme ID, not theme code or assets. Install the theme separately after moving a site. Package updates and bundled asset management remain pending.

Bundled themes load the same-origin `design-css` stylesheet on public templates and use the `--site-background`, `--site-text`, `--site-link`, `--site-bar` and `--site-font` custom properties with theme-specific fallbacks. Themes opting into these controls must provide the same stylesheet link and variable fallbacks. Unset design settings leave theme defaults intact.

## Theme ZIP installation

Enable the PHP ZIP extension and set PHP upload and request limits for the intended package size. Open Themes as the site owner and upload a ZIP from a trusted source. Put `theme.json`, `page.php`, `header.php` and `footer.php` at the ZIP root. Templates may use `__DIR__` to load private partials in the same package. ZIP names use lowercase ASCII letters, digits, hyphens, underscores and internal periods in each path segment.

An archive can contain up to 256 entries, occupy up to 8 MB compressed and expand to up to 32 MB. Existing theme IDs are reserved. Installation adds the theme to the dashboard, where it can be activated separately. Package files stay outside the web root. Deploy public assets separately as described above.

To remove a dashboard-installed theme, activate a different theme first and choose Remove beside the package in Themes. Saved design settings are retained by theme ID for a future installation. Bundled and operator-deployed themes are managed by the deployment.

The Site Design screen offers an active theme scope. Its saved colors and font override site design. Optional typography, spacing, corner and shadow settings can inherit individually.

## Selectable page templates

Add a `templates` object to `theme.json` to register up to 32 page templates. For example, `"templates": {"feature": "Feature page"}` registers `templates/feature.php` as **Feature page**. Template IDs use the same syntax as theme IDs. Template files receive the same render context as `page.php`. Use `dirname(__DIR__)` to reference files at the theme root from a page template.

Editors choose a template in the page form. The choice is stored in draft, published and revision snapshots. An unavailable choice stays with the page and uses the active theme’s regular page template until the original theme and template are available again.
