# Status

Active plugins can declare recurring operations for hosting cron. Plugins shows the last attempt. The worker isolates job failures, prevents overlapping runs, and reuses invocation IDs for retries.

The site owner can download a pre-update backup after verifying a signed release ZIP. The backup records the installed version, target version and verified ZIP digest and uses the existing restore workflow.

Editors and administrators can schedule a saved draft for publication in UTC. Hosting cron runs the normal publication checks and keeps blocked pages pending. Draft changes clear the schedule, and backup and restore preserve pending schedules.

The 0.1.0-beta.5 release packages the current development line for Apache public_html deployment. Windows Apache 2.4.71 and PHP 8.2.36 verified clean installation, publication, backup recovery, private-path denial, and contact maintenance. The release checker verified upgrade and rollback against beta.3.

Hosting cron can run contact inbox retention through the PHP CLI worker. The worker uses the stored retention period and the existing recovery journal. Submissions shows the last scheduled run.

Verified updates report declared CMS version compatibility for the active theme and plugins, plus the plugins’ minimum PHP versions. The report favors matching manifests from the signed ZIP and identifies extensions with no declared range.

The site owner can verify a signed update ZIP from Backups before installing it manually. The verifier checks the trusted signature, SHA-256, the running PHP version and storage schema, and rejects older releases. The verification leaves site files and storage intact.

Editors and administrators can replace PDFs, audio and video in the Media Library while preserving the media ID, file format, and descriptive metadata. Replacement checks the current upload limit and rejects stale changes.

The Media Library accepts MP4 video with PHP Fileinfo. Upload and restore verify the container and a video track. Managed alternate sources use the stored MIME type, and the Video Player picker fills it automatically.

The Media Library accepts MP3 audio when PHP Fileinfo is available. MP3 files use the existing audio picker, upload limit, private blob store, and byte-range playback. Restore validates the recording against its stored MIME type.

Editors and administrators can download and import individual reusable layouts and block presets as versioned JSON. Imports create fresh entries under the existing library version checks.

The checksum-verified beta.4 candidate passed clean Apache installation, publishing and restore on Windows PHP 8.2.36. The same PHP runtime passed the full Chrome publishing suite with ZIP, GD and OpenSSL enabled, the compact canvas suite, layout and plugin checks, installation preflight, and local TLS SMTP delivery. The PHP development server also passed beta.3 upgrade and rollback checks.

The beta.4 candidate passed clean installation, publishing and backup recovery under Apache on Windows. An in-place beta.3 upgrade and rollback preserved public_html/storage and kept it inaccessible over HTTP. The verifier accepted the correct running version and rejected a mismatched version.

Chrome verified visible keyboard focus, Escape and focus return, and navigation to the twelfth column at 320 pixels without horizontal scrolling of the page. Desktop and mobile screenshots were refreshed.

The full publishing integration suite passed with Chrome enabled on PHP for Windows. The migrated cases cover collection widgets, contact submissions, consent prompts with intercepted external requests, carousels, widget insertion, autosave, and page ordering.

The first portion of the publishing browser suite passed on the compact builder. It covers media playback, nested live editing and autosave, reusable layouts, and plugin widget draft editing. Later cases still require adaptation.

Chrome verified keyboard focus moves to a newly added repeatable item inside the compact inspector.

Chrome verified uploading WAV audio and WebM video, inserting both through the rich-text inspector, reopening the draft and playing both on the published page. The signed-out page showed no players before publication. Both media URLs returned the requested byte range.

The Media screen uses separate forms for image uploads and upload limits. Chrome verified saving a limit, uploading a GIF, selecting it in the rich-text inspector, editing its alternative text and serving the original bytes to a signed-out visitor after publication.

Chrome verified table insertion and cell merging in the compact rich-text inspector. Reopening the draft preserved both paragraphs in the merged cell. A signed-out visitor saw the table and headers after publication.

Editor widget cards display an excerpt from the first nonempty text paragraph. Chrome verified creating bold text in the inspector, displaying its excerpt, reopening the saved draft and rendering the published formatting for a signed-out visitor.

Chrome verified saving a draft row, inserting and editing a copy with fresh identifiers, reloading the draft, applying the original library snapshot and undoing replacement.

Chrome verified that selecting a heading in Live Editor opens its inspector and updates the rendered preview. A signed-out browser retained the published heading before and after draft save. Phone preview measured 375 pixels.

Chrome verified dragging widgets between occupied and empty columns, reordering rows with the drag handle, and persisting the resulting structure after saving a draft.

Page Builder visual acceptance is reopened. Chrome verified proportional columns, contextual widget edits, draft persistence, resizing, undo, and nested insertion and navigation. Desktop and mobile captures are in docs/builder-screenshots. The broader publishing browser suite has passed with the compact controls.

The revised Apache package uses public_html/index.php and stores site data in public_html/storage. Apache 2.4.71 on Windows passed setup, sign-in, publishing, private-path denial and backup recovery.

Contact submissions can send SMTP notifications through PHPMailer over TLS. The owner sets the recipient in Submissions, and SMTP credentials stay in deployment configuration. Delivery is attempted after the submission is stored.

Contact forms enforce a configurable per-network limit across browser sessions and a bounded site-wide limit. The transient counters use minute-scoped HMAC keys and are excluded from inbox exports and backups.

Administrators can set a contact submission retention period and purge expired submissions. A successful new submission also removes expired records through the existing recoverable inbox transaction.

The site owner can generate an offline one-time recovery code after confirming their password. Redeeming it resets the owner password and revokes existing sessions.

The site owner can create named administrators for site operations. Account management, full-site backups and executable package installation or removal remain owner permissions. Named administrators can rotate their own credentials.

Administrators can restrict a collection to selected editors. Restrictions apply to dashboard lists, direct management requests, draft previews and unpublished relationship targets. Published content remains public.

Structura CMS 0.1.0-beta.1 is available as a GitHub prerelease from revision 3702bfd. The attached ZIP passed installation, publishing, backup recovery and compatible-release rollback checks. GitHub verified its SHA-256 digest.

Administrators can lower per-kind media upload limits in the Media dashboard. The same policy applies to uploads and image replacement.

The Backups dashboard reports the installed release version from the ZIP or identifies an unpackaged source build.

A GitHub Actions deployment matrix runs the ZIP smoke test with Apache and Nginx on PHP 8.2 at the root and under /cms/. Local Nginx 1.30.8 with PHP 8.4.28 FastCGI passed both mounts using the ZIP from revision 3702bfd. Apache and the PHP 8.2 matrix remain unverified. GitHub rejected the matrix push because the OAuth credential lacks workflow scope.

The release verifier can deploy two independently extracted, checksum-verified ZIPs against shared private storage. The manual upgrade and rollback check preserved content across the switch and recovered the earlier publication from the pre-upgrade backup. No schema-changing upgrade was exercised.

Browser setup reports PHP prerequisites, verifies private storage with an atomic write and cleanup, and shows optional backup, ZIP, image and upload capabilities.

The release ZIP builder packages a committed revision with compiled assets and a SHA-256 checksum. A clean extraction passed browser-setup HTTP requests, sign-in, draft isolation, publication, storage protection, invalid-backup rejection and restoration of published content from a downloaded backup under the PHP development server. Apache, Nginx, subdirectory deployment and prerelease publication remain unverified.

Collection categories can be moved under a parent while retaining their slugs and entry assignments. Parent archives, collection widgets and taxonomy counts include published entries in descendant categories.

Collection field labels and compatible scalar types can be edited, and unused fields can be removed with confirmation. Field removal checks entry snapshots and core template bindings and invalidates older entry forms.

Active plugins can register named choice field types for collections. Added fields retain their choices and labels in the collection schema, so entries can still be edited and published after plugin deactivation.

Active plugins can register read-only dashboard screens for administrators or editors. The bundled Notice screen shows its published label configuration. Screens disappear when the plugin cannot run.

Plugin packages can declare versioned settings migrations. Activation applies pending steps, and administrators can migrate already enabled plugins after deployment or restore. Failed steps preserve the previous configuration and migration version.

Plugin manifests can declare editable text settings. The Plugins dashboard validates and saves settings by plugin ID, and the bundled Notice plugin uses its saved label override in public rendering.

Plugin manifests can declare minimum versions of required plugins. Activation verifies the dependency graph, dependencies register first, and the dashboard protects required active plugins from deactivation.

Administrators can install compatible trusted plugin ZIPs, activate or deactivate the installed plugin, and remove inactive dashboard packages. Plugin widgets retain their stored layout data across deactivation and removal.

Pages can select a template declared by the active theme. Draft and live preview use the selection, and publication keeps it with the page snapshot. Changing or removing a theme falls back to the active theme’s regular page template.

Administrators can install trusted theme ZIPs in private storage and activate them from the Themes screen. The installer retains existing themes and validates package paths, sizes and manifests. Administrators can remove inactive dashboard-installed theme packages. Theme design settings are retained by ID.

Administrators can save and reset design overrides for the active theme. Switching themes preserves each saved override.

Administrators can assign reusable layouts to public header and footer regions in the bundled themes.

Rows, columns and widgets can use panel and outline surfaces that follow global design settings.

Site design now supports bounded text size, layout gap, phone gap, panel corner and shadow controls.

Live preview can focus widgets inside embedded layouts, slides and entry template snapshots.

Live preview edit buttons focus the matching top-level widget in the canvas. Nested widget targeting is available.

Editors can save a top-level draft row to the reusable layout library and insert a fresh copy into a page canvas.

Columns now support independent phone and tablet visual ordering. The document reading and keyboard order follows the canvas.

Adjacent columns can be resized with a pointer or keyboard while preserving their combined width.

The Page Builder closure audit verified nested draft autosave across reload and publication isolation in the browser suite. Contextual editing on the rendered preview is available. The beta ZIP and clean installation checks are pending.

The Editor supports uploaded video in both structured and visual content.

The Editor supports inline playback of uploaded audio in structured and visual content.

Table cells can retain up to ten paragraphs, so visual merges can preserve text from populated cells.

Editor tables support bounded row and column spans. Visual merge and split are available for selections that fit the single-paragraph cell model.

The Editor supports default, navy, plum and rust text colors in structured and visual editing.

The Editor supports start, center and end alignment for rich text blocks and table cell content.

The structured and visual Editor support underlining and strikethrough alongside bold, italic and links.

Columns support optional phone and tablet weights. Blank fields inherit the base width, and stacking still takes precedence.

The Page Builder entry point is now compiled from TypeScript. The PHP page loads the compiled editor directly and Tiptap remains on demand.

The Editor widget now mounts and tears down its lazy-loaded visual editor through Vue and TypeScript.

The Page Builder canvas now renders its row, column and widget containers through Vue and TypeScript.

Embedded layout fields now use Vue and TypeScript for copying, opening and clearing snapshots.

Widget repeater controls now run in Vue and TypeScript, including adding, moving and removing items.

Widget text, number, selection and media picker controls now render through Vue and TypeScript.

The TypeScript builder bundle now owns the Sortable lifecycle for dragging rows and widgets.

The widget inserter now runs in Vue and TypeScript, including search, favorites and saved presets.

Widget movement, duplication and removal controls now render through Vue and TypeScript.

Row actions and column width and removal controls now render through Vue and TypeScript.

Page Builder row stacking and column and widget visibility controls now render through Vue and TypeScript.

Nested canvas navigation now runs in Vue and TypeScript. Undo, redo and layout replacement reopen the page canvas.

Editors can directly edit rows, columns and widgets in embedded layouts using the same Page Builder canvas and undo history. Layout Builder supports up to three embedded levels.

An opt-in live layout preview renders the current editor layout, title, body and template without saving them. Desktop, tablet and phone widths use the public renderer in a restricted frame; saved-draft preview remains separate. Full builder migration and direct nested editing remain pending.

Rows can stack their columns at phone or tablet widths, or retain their columns at every width. Existing layouts default to the previous phone breakpoint. Columns and widgets can be hidden at one selected device width. Visible columns use the available width.

The Page Builder autosave controller now runs in TypeScript with Vue-reactive status while preserving the existing draft endpoint and serialized saves. The structural editor and remaining Vue migration are still pending.

The structured Editor and Tiptap view support bounded rectangular tables with header cells, inline formatting and images. Editors can insert tables and add or delete rows and columns; merged cells and richer table features remain pending. Existing text layouts require no migration.

The structured Editor and Tiptap view support inline images with alternative text, optional links, managed-image selection and HTTPS or site-root sources. Managed inline images are type-checked, protected from deletion and validated in backups. Other inline media and richer editing remain pending.

The Editor widget has an opt-in Tiptap visual editor for paragraphs, headings, single-level lists, quotes, bold, italic and links. It converts to the existing structured format and retains the structured controls. Other inline media, nested rich content and the broader Vue builder migration remain pending.

The Page Builder migration has begun: a Vue 3 and TypeScript history controller now provides the existing undo/redo behavior through a checked-in Vite-built asset. The structural editor and persistence remain in the existing implementation. Full Vue migration, Tiptap, recursive editing and the remaining builder requirements are not complete.

The current priority is completing the Vue 3 and TypeScript Page Builder and Tiptap WYSIWYG integration. Existing builder behavior remains in use; the requested migration and beta release are not complete.

Editors can update a reusable layout from a version-checked saved page draft. The update requires confirmation and immediately changes collection templates assigned to that layout; previously copied layout snapshots remain independent. Direct library canvas editing and layout revisions remain pending.

The media library accepts WebM videos up to 5 MB and makes them selectable in Video Player, including additional sources. Videos use byte-range streaming, reference-aware deletion and validated backups. Validation checks the EBML header, WebM document type and segment bounds; it does not fully validate codecs or media structure. Other video formats and replacement remain pending.

Collection fields support an optional yes/no value and can be renamed while retaining their stable keys, types and existing values. Field schema versions reject stale entry forms after additions or renames; public entries display the current label and only their published value. Field removal and type changes remain pending.

An opt-in live Chrome integration check opens the published Google Maps widget, selects Load map and waits for Google to render its map container. This check requires network access to Google.

Google Maps supports share-generated map embed URLs through a separate widget. The browser loads the sandboxed frame only after visitor action, and a provider link remains available without JavaScript. API-based configuration, multiple independently managed markers and design controls remain pending.

Deleting a collection category is also blocked when a core collection-query widget references it in page drafts, publications, revisions, nested layouts, reusable layouts, global blocks or presets. External links and plugin-specific filters are not tracked.

Managed media responses stream from an opened file and support single byte ranges, including suffix requests, for browser seeking and downloads. Invalid or multi-range requests fall back to full responses; unsatisfiable ranges return 416. Conditional ranges without a matching validator receive the full file.

Collection categories can be renamed without changing their stable slugs, or deleted after confirmation when no draft, published entry or retained revision references them. A monotonic category version rejects entry forms made stale by additions, renames or removals. Category hierarchy, tags and multiple taxonomies remain pending.

Administrators can export the contact inbox as lossless JSON or spreadsheet-oriented CSV. CSV includes saved field labels and neutralizes cells that could be interpreted as formulas; JSON preserves original values. Inbox data remains private and export requests require CSRF protection.

Image Slider, Hero Image, Layout Slider, Anything Carousel and Post Carousel share optional automatic rotation with a configurable interval. Rotation is off by default, stops on focus or manual navigation, pauses on hover or in a background tab, and respects reduced motion; visitors can start or stop it. Additional carousel layouts and transitions remain pending.

Video Player supports consent-based YouTube and Vimeo embeds, including Vimeo unlisted hashes, alongside self-hosted playback. Provider frames load only after a visitor selects Load video; direct links work without JavaScript. Additional formats and further playback controls remain pending.

Lottie Player is excluded at the user�s direction.

Layout Slider displays up to 20 independent saved-layout snapshots with manual navigation and a no-script fallback. Each slide has isolated styles and widget IDs, and its widget scripts and media references are retained. Direct slide editing, nested layouts within slides, backgrounds and transitions remain pending.

Layout Builder can embed an independent snapshot copied from a saved reusable layout. Embedded rows retain their column widths and interactive widget scripts, with isolated styles and instance IDs. One level is supported; embedded layouts cannot contain another Layout Builder, Layout Slider, a global block or a contact form. Direct nested editing and deeper nesting remain pending.

Post Loop queries published collection entries with category, ordering and limit controls. Its ordered template elements render linked titles, entry bodies and typed collection fields, including managed images and published relationship targets. A responsive column setting is available. An optional copied reusable layout renders per entry with scoped IDs, scripts and styles; Entry Title can link to the entry. Widget pagination, deeper nesting and richer query controls remain pending.

Contact Form supports up to 12 additional text, multiline, email, single-choice or checkbox fields with optional required validation. Submission records preserve field labels and answers after form edits; visitors must reload if the published field configuration changes. The original name, email and message fields remain required. Email delivery, additional field types, retention and stronger spam controls remain pending.

Contact submissions migrate on the next inbox change into separate private records. Subsequent submissions and deletions change only their own record; backups and journal recovery include the inbox. The 500-record limit and existing spam controls remain in place.

Anything Carousel supports structured-text slides and copied reusable-layout slides with manual navigation. All slides remain available without JavaScript; embedded layouts retain scoped styles and scripts. Deeper nesting, responsive visible counts and design controls remain pending.

Blog, Recent Posts and Post Carousel can display a selected managed image field from each published collection entry. Their shared query keeps draft images private and uses current media alternative text. Image selection by visual picker, expanded design and responsive controls remain pending.

Authors can maintain an opt-in public profile with a display name, biography, website and managed avatar. An Author Box widget displays the profile of a page's assigned author. Profiles and avatar references are backed up; referenced avatars cannot be deleted. Collection-entry author binding, author archives, richer profile controls and search indexing for author boxes remain pending.

Editors can create and update global blocks from saved page widgets, then place references in page layouts. Updates propagate to published instances; referenced blocks and their media are protected from deletion, and backups validate references. Global blocks cannot contain another global block. Authors cannot add or retarget global references. Block presets can be created and updated from saved widgets, inserted as independent copies, and deleted without changing inserted copies. Preset media is protected and included in backup validation. Nested globals, categories, conversion and import/export remain pending.

Public collection and category archives paginate published entries, with an editor-configurable page size from 1 to 50. Category navigation retains its filter; draft entries do not affect counts or pages. Widget pagination and scalable indexed queries remain pending.

Editors can assign a saved reusable layout as a collection entry template. Entry Title, Post Content and Entry Field widgets bind to the displayed published entry or saved draft preview; the default entry layout remains available. Assigned layouts cannot be deleted. Visual template authoring, template revisions and richer bindings remain pending.

Progress Bar renders a labeled native progress element; Statistics renders configured values in a description list. Both use shared bounded integer fields with server-side validation and browser editor controls. Animation, formatting and design options remain pending.

Audio Player renders native same-origin audio playback with loop, preload and a transcript link. File Download links to a same-origin file with the download attribute. The media library accepts PDF uploads, serves them as attachments and makes them selectable in File Download; referenced documents cannot be deleted. PDF checking verifies the file header and trailer, not its complete structure or safety. The library also accepts bounded PCM WAV audio, supports Audio Player selection and protects referenced recordings from deletion. Media bytes are backed up and restored. Additional audio and document formats and replacement of those file types remain pending.

The original administrator can manage editor, author and viewer accounts. Authors can create, edit and preview their own page drafts; editors and the administrator assign page ownership and control publication. Existing pages remain unassigned until assigned. Ownership uses stable account IDs, so recreating a username does not inherit its previous pages. Editors manage and publish content; viewers can list and preview drafts but cannot mutate content. Account updates, deletion and backup restoration revoke existing non-owner sessions. All roles can change their own passwords; doing so revokes their existing sessions and requires signing in again. Author access to collections and media, custom permissions, additional administrators and account recovery remain pending.


Administrators can save a page draft layout to a named library, replace another editor layout with a fresh-ID copy, undo the replacement, and delete saved layouts. Media referenced by the library cannot be deleted. Library editing, categories and import/export remain pending.


Plugins can register ordered callbacks for `page.beforePublish`, `block.beforeRender`, `block.rendered` and `block.afterRender`. Other lifecycle events and extension points remain pending.


The Plugins dashboard discovers trusted local plugin manifests and activates or deactivates widget registration with PHP-version checks and stale-write protection. Existing widget data survives deactivation. Installation, updates, dependency resolution, additional hooks and other plugin capabilities remain pending.


Site Design supports site background, text, link and header colors and a font choice, with versioned saves and reset to theme defaults. Additional design tokens, widget-wide integration and contrast validation remain pending.


The Themes dashboard discovers manifest-validated installed themes and activates them without changing page content. Default and Paper public themes are included; missing themes fall back to Default. Theme installation, full template regions, additional design tokens and theme asset packaging remain pending.


The Editor widget stores structured paragraphs, headings, quotes, list items and inline segments with emphasis and safe links. A WYSIWYG interface, arbitrary HTML, tables, colors and inline media remain pending.


Collections support additive, collection-local categories. Draft and published assignments remain separate, revisions restore assignments, and public category archives list published entries. The Taxonomy widget links to category archives, optionally showing published-entry counts and empty categories. Category hierarchy, tags and multiple taxonomies remain pending.


Collections support additive optional short and long text, number, date, link, image and single-entry relationship fields with stale-schema checks, draft and published snapshots, revisions, preview, search and backup validation. Image fields select managed images and protect references in entry drafts, publications and revisions. Relationships use stable entry IDs; public output and search show only published target titles, and retained references prevent deletion. Numbers are bounded decimal strings; dates must be real calendar dates; links use the shared safe-URL policy. Field removal, type changes, cyclic relationships and additional types remain pending.


Collections migrate on their next administrative change into separate metadata and entry documents. Backups and journal recovery support both old and new formats. Updates currently rewrite the complete collection set under one lock; scalable incremental writes remain pending.


Contact Form provides a published-widget link to a CSRF-protected name, email and message form, with bounded private inbox storage and administrator deletion. Email delivery, custom fields, export, retention controls and broader spam protection remain pending.


The initial OpenStreetMap widget accepts a validated provider embed URL and loads its interactive frame after visitor action. Additional providers, multiple independently managed markers and design controls remain pending.


Blog displays published collection titles and excerpts. Blog, Collection List and Post Carousel support collection-local category filtering, title sorting and limits through a shared query. Post Carousel has manual navigation. Recent Posts uses recorded first-publication dates and supports optional date display; older entries without a recorded date sort after dated entries. Pagination, additional media and responsive item counts remain pending.


Hero Image supports image or text slides, plain-text headlines and copy, and a button per slide with shared manual navigation. Rich text, video backgrounds, additional buttons and design controls remain pending.


Image Slider supports media, captions, links and lightbox with manual previous/next controls. All slides remain visible without JavaScript; video frames, dots and transitions remain pending.


Simple Masonry Layout displays images at natural proportions in responsive columns, with captions, links and lightbox support. Per-item spans and further design controls remain pending.


Widget favorites can be managed in the dashboard and filtered in the inserter; backups include them.


Numeric collection slugs are accepted consistently through their full lifecycle.


## Verified publishing slice

On PHP 8.4.28 and Node.js 24, PHP lint and the HTTP integration suite passed. The suite exercises browser setup, CSRF rejection, sign-in and sign-out, session ID rotation, configurable homepage selection, historical URL redirects for published pages and descendants, page creation, hierarchy validation, stale-write rejection, private draft preview, publication, revision restoration, duplication, archiving and return to draft, draft-isolated sibling ordering, navigation visibility, SEO metadata, unpublishing, deletion, and exclusion of private files from the web root.

The application uses one administrator, a configurable homepage, a plain-text editor, per-page JSON under private storage, and a responsive PHP theme. Draft and published snapshots share stable page IDs. Storage validates layout structure. The PHP registry, Heading and Text renderers, public rendering and authenticated preview are implemented. The initial browser builder supports creating rows, adding or removing empty columns, setting widths, adding preset rows, duplicating rows and widgets, editing Heading, Text, Button, Button Grid, Image, Image Grid, Call to Action, Divider and Spacer through registry fields, and moving widgets through button controls. Layout undo and redo are available for the current editing session, with an unsaved layout indicator. Layout JSON export and authenticated import validation are implemented. Import replaces the editor layout and requires an explicit draft save or publish to persist. Its JSON submission goes through versioned draft and publish operations. Authenticated saved-draft preview offers desktop, tablet and mobile viewports. SortableJS enables dragging rows and moving widgets within or between columns. Button alternatives remain available. Headless Chrome verified row reordering, moving a widget to an empty column, and undoing and redoing a drag. Touch verification, the Vue migration, and advanced builder features remain pending. PHP layout tests and the HTTP publishing suite cover rendering and content security policy wiring.

The Widgets dashboard supports search, version and category display, draft and published usage counts, and enabling or disabling new insertions. Existing widgets continue to render. The column inserter groups enabled widgets by category and filters by name, category, or type. Global widget-specific settings and dependency reporting remain pending.

Image and Image Grid can open full-size images in a keyboard-operable dialog. Its script loads only when a lightbox trigger renders.

The Media dashboard accepts JPEG, PNG, GIF and WebP uploads and displays previews and copyable widget URLs. Metadata and bytes are stored outside the document root. Image and Image Grid can select uploaded images in the editor and use the asset’s alternative text when the field is blank. Media usage checks cover drafts, live pages and revisions. Unused images can be deleted after explicit confirmation. Images can be replaced at their existing URL. Stale details and replacement forms are rejected. The dashboard can edit and search title, alternative text, caption and description. With PHP GD enabled, new and replacement JPEG and PNG uploads generate smaller responsive sources. Older uploads and hosts without GD serve original images.

The Accordion widget supports editable panels, initial open states, single or multiple expansion, and two surfaces. Tabs supports labeled panels, horizontal or vertical navigation, an initial selection, and keyboard controls. Accordion and Tabs currently use plain-text panels. Rich text and nested content remain pending.

Call to Action supports a primary button and up to eight additional buttons, with wrapping or stacked layouts.

The primary Call to Action button supports appearance, size and new-tab settings.

Repeated widget items can be reordered with buttons and the moved item retains focus.

A native Testimonials widget supports editable entries, portraits, names, roles, optional ratings and list or responsive grid layouts. Carousel and detailed style controls remain pending.

Price Table supports repeatable plans and feature lists, decorative built-in feature icons, regular and sale prices, a featured plan marker, and optional shared Button actions. Expanded design controls remain pending.

Price Table has desktop, tablet and mobile column settings. Existing tables retain automatic sizing.

Plan names support heading levels 2 through 6.

Price Table supports shared plan alignment and spacing controls.

Shared Button links, including Price Table actions, can open in a new tab with safe relationship attributes.

Shared Button actions offer small, regular and large sizes.

Price Table offers outlined, plain and tinted plan surfaces while retaining the featured plan highlight.

Featured plans support an editable badge label, including an empty label when only the visual highlight is wanted.

Chrome verifies that the featured highlight remains visible when a tinted surface is selected.

Chrome verifies the alignment and spacing selected in the editor on the published table.

Chrome verifies the Price Table heading level selected in the editor on the published page.

Chrome verifies selecting and publishing Price Table columns at desktop, tablet and mobile widths.

Features supports repeatable cards with titles, descriptions, destination links, optional Media library images, built-in decorative icons, responsive columns, and three surfaces. Additional design settings remain pending.

Features icons support shared size and plain, circular or square containers.

Features cards support shared content alignment and compact, normal or spacious gaps.

Features card titles support heading levels 2 through 6, with level 2 retained for existing layouts.

Features links can open in a new tab with safe relationship attributes.

Feature images can optionally link to the card destination with the title as their accessible link name.

Linked feature images follow the card’s new-tab setting. Image widgets also expose that setting for their own links.

Chrome integration checks exercise the linked feature image option through the editor and publication.

Chrome integration checks cover selecting and publishing that option from the editor.

Chrome verifies selecting a heading level in the editor and publishing it.

Features supports tablet and mobile column settings, with automatic tablet columns preserving the earlier default.

Chrome verifies the selected tablet and mobile column counts on the published page.

Chrome integration checks exercise the card alignment and spacing controls through publication.

Chrome integration checks cover selecting and publishing a Features card icon through the editor.

The browser suite also exercises the Features icon size and container controls through publication.

Social Links supports up to 16 validated profiles across ten network choices, optional accessible labels, safe new-tab behavior, alignment, and filled, outlined, or text styles. Brand icon assets and detailed per-network styling remain pending.

Icon provides seven built-in line symbols, decorative or labeled accessibility, optional safe links, four sizes, and alignment. User supplied SVG and custom icon libraries remain pending.

Existing pages offer opt-in, debounced layout autosave. It saves a private revision, leaves page metadata alone, and rejects stale versions.

The Backups dashboard exports and restores the full current site configuration, page drafts, publications, revisions, manual and historical redirects, media metadata, original images, and responsive variants. Exports use gzip-compressed TAR files with a SHA-256 manifest. Restore validates archive paths and checksums, limits compressed and expanded sizes, checks page hierarchies and media references, stages all files outside the document root, and swaps site data under the storage lock. A recovery marker rolls back an interrupted swap on the next request. Sign-in throttling and active sessions are excluded. PHP's Phar extension and adequate server upload limits are required for restore.

Phase 1 page ordering has an authenticated drag-and-drop page tree and accessible move buttons. Reordering validates the exact sibling set and page versions under the storage lock, updates draft order and published navigation positions, and installs all changed page records through a recoverable staged directory swap. When draft and published parents differ, the implementation preserves each published page's current parent and reorders only within the existing published sibling slots. The HTTP integration suite verifies authorization, CSRF, stale writes, fallback moves and public navigation. Playwright in Chrome verifies drag-and-drop, persisted navigation order, and the warning that protects unsaved editor changes.

The editor supports a navigation sidebar or a full-width page. The template is a validated snapshot field so previews, publication and revisions use the same rendering rules. Existing pages default to the navigation sidebar.

## Outstanding

Initial collections are stored in the site document so existing backups include them atomically. Administrators can create collections and create or update text entries with draft and published snapshots. Public collection lists expose only published entries. This initial storage has a 100-collection and 1,000-entry-per-collection limit. Configurable fields, taxonomy, templates, search and scalable storage remain pending.

The Collection List widget displays published entry links from a named collection. Sorting, filtering, pagination and configurable fields remain pending.

Entries can be unpublished or permanently deleted after confirmation, with stale version checks.

Administrators can preview saved collection drafts through an authenticated, no-store route.

Collection entry edits retain up to 30 draft revisions. A revision can be restored as a draft without changing the publication.

Collection names can be updated, and empty collections can be deleted after confirmation. Both operations check the collection version.

HTTP integration tests cover stale entry edits, draft isolation and restoration of collection drafts and published entries from backup.

Public search matches published, indexable page titles, body text and rendered widget text, plus published collection entry titles and body text. Results are paginated at 20 per page. Broader indexing remains pending.

The Page Search widget provides an editable search form that submits to the public page search workflow.

Video Player renders site-hosted video and caption files with browser playback controls. Editors can choose a poster, caption language and looping. Video uploads and external provider adapters remain pending.

Video Player also supports muted autoplay and configurable preload. Autoplay always sets muted for browser compatibility.

Editors can provide up to five alternate site-hosted video sources in MP4, WebM or Ogg format.

Chrome integration checks confirm playback falls back to an available alternate source after the first source fails.

The editor’s alternate source fields are exercised through publication in the Chrome integration suite.

Video Player can use its natural aspect ratio or a responsive 16:9, 4:3 or square frame.

Chrome verifies square, 16:9 and 4:3 video frames after media metadata loads. The square frame is also checked at a mobile viewport width.

Caption tracks expose their language as a readable label in browser playback controls.

Video Player accepts up to eight additional caption tracks in supported languages. The original caption remains the default track.

When the primary caption path is blank, the first additional caption track becomes the default.

Additional caption tracks accept a language tag and custom label for languages outside the built-in list.

The default caption track also accepts a custom language tag and label.

Chrome integration checks cover adding a caption track in the editor and loading an additional track’s cues.

Chrome also verifies editing a custom caption language tag and label through publication.

Video and caption URLs support root-relative paths and application-relative paths beginning with `./`.

Video and caption path fields use the URL keyboard on supported mobile devices.

Chrome integration checks verify playback and WebVTT cue loading from real files served by the test server.

The media usage check covers Video Player posters in saved drafts and prevents deletion while they are referenced.

Chrome integration checks cover selecting a Video Player poster from the media library and publishing it.

Chrome integration checks verify muted autoplay in a fresh browser context without a playback gesture.

Administrators can select a published page for missing page URLs and restore the standard 404 response from its editor. Redirects take precedence. The response retains HTTP 404 and noindex.

The default theme generates WebPage JSON-LD from the current snapshot’s title, description, canonical URL and sharing image. Draft previews use the saved draft.

Pages emit Open Graph titles and site names, plus descriptions, canonical URLs and sharing images when supplied. Sharing images use validated absolute HTTP or HTTPS URLs.

The page editor supports an optional absolute HTTP or HTTPS canonical URL. The public theme emits the saved link after publication.

Page indexing preferences are saved with draft and published snapshots. Setup, administrative routes, draft previews and missing pages send a noindex response header.

Phase 1 still needs deployment verification on PHP 8.2, Apache, and Nginx, plus additional SEO controls. Manual redirects are managed by an authenticated dashboard; paths are validated, destinations must be published local pages, and stale targets never redirect externally. Initial access to setup is restricted at the hosting layer.

The structural builder, media, collections, extensions, accessibility and performance verification, and production packaging remain open.

The Structura Widgets Bundle expands the existing roadmap. The parity matrix covers the 28 SiteOrigin 1.77.0 widget entry points and three supplemental Page Builder widgets. Field inventory for dynamically assembled controls and full native widget implementations remain pending.

PHP 8.2+ is the production runtime requirement. The HTTP integration test uses Node.js 18+ during development.
