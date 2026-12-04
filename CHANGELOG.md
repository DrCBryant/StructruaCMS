# Changelog

## Upcoming beta

Added recurring plugin jobs with a hosting CLI runner, retry checkpoints, and status in Plugins.

Added restore-ready pre-update backup downloads linked to the installed version and the verified release ZIP.

Added scheduled publication for saved page drafts, with UTC scheduling and cancellation in the page editor and a hosting CLI job.

## 0.1.0-beta.5

Corrected the Apache deployment example to explicitly allow .htaccess to disable MultiViews.

Added a CLI job for scheduled contact retention and a last-run display in Submissions.

Added active theme and plugin compatibility reporting to signed update verification and optional CMS version ranges to extension manifests.

Added Ed25519 signing for release ZIPs and owner-only verification of signed updates in Backups.

Added in-place replacement for managed documents, audio and video. Existing URLs and references continue to use the updated file.

Added managed MP4 upload, playback, backup and restore. The Video Player verifies the format of managed alternate sources.

Added MP3 uploads, Audio Player playback, and backup restore using PHP Fileinfo.

Added JSON download and import to the Reusable layouts and Block presets screens. Imports validate widget compatibility and managed references against the receiving site.

Verified beta.4 on PHP 8.2.36 and updated contributor instructions for running the browser suites against a selected PHP runtime.

Added an optional running-version check for release verification against a disposable Apache installation.

Kept narrow builder columns usable with per-row scrolling, visible keyboard focus and a viewport-bounded inspector.

Completed the compact builder migration of the publishing browser suite. The full suite passed in Chrome.

Migrated rich-text and responsive publishing browser checks to the compact inspectors and workspace sections.

Migrated the media, nested-layout, reusable-layout and plugin-widget publishing browser checks to the compact builder.

Restored keyboard focus to repeatable items after an inspector refresh.

Added browser regression coverage for inline WAV and WebM uploads, draft isolation, publication, playback and byte-range delivery.

Fixed administrator image uploads by separating the upload and upload-limit forms. Added browser coverage through rich-text insertion and public image delivery.

Added a browser regression for rich-text table insertion, cell merging, draft isolation and published table structure.

The compact Editor widget now previews its rich text on the card. Added browser coverage for formatted draft editing and publication.

Added browser regression coverage for saving, inserting, editing and reapplying reusable rows through the compact builder.

Added browser coverage for editing from live preview, switching to phone width and isolating draft edits from the published page.

Added a compact builder browser regression for pointer-driven row and widget moves and persisted draft order.

## 0.1.0-beta.3 and earlier

Reworked the page editing workspace with proportional columns, compact widget cards and contextual settings.

Added an Apache public_html entry point and default-deny .htaccess rules.

Added TLS SMTP contact notifications with a deployment-configured transport and owner-managed recipient.

Added cross-session contact form throttling and a configurable per-network limit.

Added configurable contact submission retention and confirmed removal of expired records.

Added browser-based owner recovery using an offline one-time code.

Added named administrator accounts with separate passwords and explicit owner-only operations.

Added administrator-managed collection editor assignments and draft access enforcement.

Added compatible collection field type changes with validation across drafts, published entries and revisions.

Published the Structura CMS 0.1.0-beta.1 installation ZIP and SHA-256 checksum on GitHub.

Added administrator-configurable limits for media uploads and image replacement.

Added installed release version reporting to Backups.

Added Apache and Nginx deployment checks for root and subdirectory installs.

Added cross-release verification for manual upgrade and rollback using installation ZIPs.

Extended release verification to exercise backup rejection and recovery from an actual install ZIP.

Added browser setup diagnostics for PHP requirements, private storage and hosting capabilities.

Added a committed-revision release ZIP builder, SHA-256 checksums and a clean installation smoke test.

Added hierarchical collection categories and descendant-aware archives, widgets and counts.

Added confirmed removal of unused collection fields with checks for values and template bindings.

Added plugin-defined collection choice fields with portable validation and rendering.

Added role-aware plugin admin screens with a bundled Notice example.

Added versioned plugin settings migrations with atomic activation and upgrade handling.

Added persistent plugin settings with a working Notice plugin configuration.

Added plugin dependency declarations, version checks and dependency-ordered registration.

Added private ZIP installation and removal for trusted PHP plugins.

Added theme-provided page templates with draft, live preview and publishing support.

Added removal of inactive dashboard-installed theme packages.

Added administrator installation of trusted theme ZIPs in private storage.

Added persistent per-theme design overrides with optional token inheritance.

Added reusable header and footer layouts for public views.

Added shared design surfaces to Page Builder rows, columns and widgets.

Added shared typography, responsive spacing, corner and shadow tokens to Site Design.

Extended live preview editing shortcuts to nested widgets.

Added live preview shortcuts to top-level widget controls.

Added saving and inserting row presets through the reusable layout library.

Added phone and tablet visual ordering for Page Builder columns.

Added pointer and keyboard resizing for adjacent Page Builder columns.

Added managed inline video to the Editor widget.

Added managed inline audio to the Editor widget.

Preserved separate paragraphs when merging populated table cells.

Added bounded table cell spans and visual merge and split controls.

Added a text color palette to structured and visual Editor content.

Added text alignment to structured and visual Editor content.

Added underline and strikethrough to the Editor widget.

Added optional phone and tablet column weights to Page Builder.

Compiled the Page Builder entry point from TypeScript and retired the separate history bundle.

Migrated the visual Editor widget lifecycle to Vue and TypeScript.

Migrated Page Builder canvas rendering to Vue and TypeScript.

Migrated embedded layout field controls to Vue and TypeScript.

Migrated widget repeater controls to Vue and TypeScript.

Migrated scalar widget fields and media pickers to Vue and TypeScript.

Migrated Page Builder row and widget drag-and-drop to TypeScript.

Migrated widget search, favorites and preset insertion to Vue and TypeScript.

Migrated Page Builder widget movement, duplication and removal controls to Vue and TypeScript.

Migrated Page Builder row actions and column editing controls to Vue and TypeScript.

Migrated Page Builder responsive selectors to Vue and TypeScript.

Migrated nested Page Builder canvas navigation to Vue and TypeScript.

Page Builder columns and widgets can be hidden on phone, tablet or desktop widths.

Layout Builder now supports three embedded levels with parent canvas navigation.

Added direct Page Builder editing for embedded layout snapshots.

Page Builder: add an opt-in live preview for unsaved layout and page content with desktop, tablet and phone widths.

Page Builder: add validated per-row phone, tablet or no-stack settings with the existing phone behavior as the default.

Page Builder: move layout autosave and status into the TypeScript/Vue integration, preserving versioned draft saves and pending form submissions.

## Unreleased

- Add structured and Tiptap table editing with bounded rows and columns.

- Add validated inline images to structured and Tiptap editor content.

- Add an opt-in Tiptap visual editor for the existing structured Editor widget.

- Begin the Vue/TypeScript Page Builder migration with the existing undo/redo workflow.

- Allow version-checked reusable-layout updates from saved page drafts.

- Add managed WebM uploads and Video Player media selection.

- Add optional yes/no collection fields and versioned field-label editing.

- Add an opt-in live Google Maps browser integration check.

- Add a consent-based Google Maps share-embed widget.

- Protect category filters in saved widgets and nested layouts from category deletion.

- Stream managed media responses and support single HTTP byte-range requests.

- Add versioned category renaming and protected deletion for collection terms.

- Add administrator-only contact inbox exports in JSON and formula-protected CSV.

- Add accessible optional automatic rotation to the shared slider and five widgets.

- Add consent-based YouTube and Vimeo video embeds with no-script links and restricted frame origins.

- Add reusable-layout slides to Anything Carousel; exclude Lottie Player at the user�s direction.

- Add reusable-layout snapshots as contextual Post Loop entry templates.

- Add Layout Slider with independent reusable-layout slides.

- Add embedded reusable-layout snapshots with isolated styles and interactive widgets.

- Add Post Loop with ordered entry bindings, collection filters and responsive columns.

- Add configurable contact form fields with server-side validation and saved answer labels.

- Move contact submissions into separate private records with journaled legacy migration and backup support.

- Add Anything Carousel with structured-text slides and shared manual navigation.

- Add published collection image fields to Blog, Recent Posts and Post Carousel.

- Add opt-in author profiles and a page Author Box widget.

- Add independent block presets with authenticated builder insertion and media protection.

- Add centrally managed global widgets with live page references, access checks and backup protection.

- Paginate collection and category archives with configurable page size.

- Add collection entry templates with title, content and typed field bindings.

- Add managed image fields to collection entries with reference-aware media protection and backup validation.

- Add single-entry collection relationships with draft privacy and reference-aware deletion.

- Add validated number, date and link field types to collection entries.

- Add managed PCM WAV uploads, playback, reference protection and backup support.

- Add private PDF media storage, attachment serving, backup support and a document picker for File Download.

- Add bounded integer widget fields and initial Progress Bar and Statistics widgets.

- Add native Audio Player and File Download widgets for site-hosted files.

- Record collection publication dates and add a Recent Posts widget with date ordering.

- Add a Blog widget and shared collection category filtering and title sorting.

- Add a Taxonomy widget for collection category links and published-entry counts.

- Allow users to change their passwords with current-password verification and session revocation.

- Add author accounts with owned page drafts and editor-managed ownership assignment.

- Add separate editor and viewer accounts with server-side access checks and session revocation.


- Add reusable saved-draft layouts with media protection and backup support.


- Add ordered plugin actions and filters for publishing and widget rendering.


- Add installed plugin activation and a bundled Notice widget extension.


- Add global color and font settings for supported themes.


- Add installed theme discovery and activation with a Paper theme and safe fallback.
- Fix UTF-8 encoding of contact and submission page titles.


- Add a structured Editor widget with headings, lists, quotes, emphasis and links.


- Add collection categories with versioned entry assignments and public category archives.


- Add configurable short and long text fields for collection entries.


- Migrate collections and entries into separate private documents with journaled updates and backup compatibility.


- Add an initial contact form and private, backed-up administrator inbox.


- Add an OpenStreetMap embed widget with visitor-controlled loading.


- Add a published-collection Post Carousel with shared manual navigation.


- Add an initial Hero Image widget using the shared slider and button components.


- Add an initial image slider with accessible manual navigation and a no-script fallback.


- Add an initial Simple Masonry Layout widget with media links, captions and lightbox support.


- Add persistent widget favorites and a favorites filter in the layout editor.


- Fix numeric collection slugs across creation, publication, search and deletion.


- Add collection entry revisions and restore-as-draft controls.

- Add authenticated saved-draft previews for collection entries.

- Add collection renaming and confirmed deletion of empty collections.

- Add a Collection List widget for published entries.

- Include published collection entries in public search.

- Add collection entry unpublishing and confirmed deletion.

- Verify collection draft isolation, stale edits and backup restoration.

- Add initial collection creation, draft entry editing and public publication.

- Paginate public search results.

- Include published widget text in public page search.

- Add an insertable Page Search widget connected to public page search.

- Add public search for published, indexable page titles and body text.

- Add primary button appearance, size and new-tab settings to Call to Action.

- Add size presets to shared Button actions.

- Add optional new-tab behavior to shared Button actions.

- Allow custom featured plan labels in Price Table.

- Verify Price Table surface and featured highlight in Chrome.

- Add plan surface settings to Price Table.

- Verify Price Table alignment and spacing in Chrome.

- Apply Price Table plan alignment to its action buttons.

- Add plan alignment and spacing controls to Price Table.

- Verify Price Table heading level editing in Chrome.

- Add a semantic heading level control to Price Table plans.

- Verify responsive Price Table columns through the browser editor.

- Add responsive column controls to Price Table.

- Add decorative icons to Price Table feature items.

- Verify linked Features images through the editor.

- Apply new-tab settings consistently to linked Features images.

- Add optional destination links to Features card images.

- Verify Features link target editing in Chrome.

- Add optional new-tab behavior to Features card links.

- Verify Features heading level editing in Chrome.

- Add semantic heading level settings to Features cards.

- Verify responsive Features columns in the editor and browser.

- Add tablet and mobile column controls to Features cards.

- Apply Features card alignment to image content.

- Verify Features alignment and spacing settings through the editor.

- Add alignment and spacing controls to Features cards.

- Verify Features icon size and container settings through the editor.

- Add icon size and container settings to Features cards.

- Verify Features icon selection and publication in Chrome.

- Add built-in decorative icons to Features cards.

- Reject encoded backslash parent traversal in site-hosted media paths.

- Verify custom caption language fields through the page editor.

- Default to the first additional caption track when no primary track is supplied.

- Allow custom language tags and labels for the default video caption track.

- Allow custom language tags and labels on additional video caption tracks.

- Verify additional video caption tracks in the editor and Chrome.

- Add additional language tracks to Video Player captions.

- Verify alternate video source editing and publication in Chrome.

- Verify browser fallback to an alternate video source.

- Add alternate site-hosted video sources with validated formats.

- Verify loaded video aspect ratio dimensions at desktop and mobile sizes.
- Verify widescreen and standard frames with video of a different native ratio.

- Add responsive aspect ratio settings to Video Player.

- Label video caption tracks with their language in browser playback controls.

- Verify selecting and publishing a Video Player poster from the media library.

- Verify media deletion protection for saved video posters.

- Verify muted video autoplay in Chrome.

- Add muted autoplay and preload settings to Video Player.

- Reject parent directory traversal in video and caption paths.

- Accept application-relative video and caption URLs for sites hosted in a subdirectory.

- Reject protocol-relative video and caption paths.

- Enable the URL keyboard for site-hosted video and caption paths.

- Verify native video playback and WebVTT captions in Chrome.

- Add a native Video Player for site-hosted files with controls, poster images, looping and WebVTT captions.

- Support custom 404 content from a published page.

- Generate WebPage structured data from the page editor’s search and sharing metadata.

- Render Open Graph metadata and let editors set a social sharing image URL per page.

- Add an optional canonical URL to page metadata, draft previews, and publications.

- Add a publishable search indexing preference and send a noindex header for missing pages.

- Add selectable default and full-width templates for drafts and published pages.

- Show the stale page-tree move error and retain the current page version in the editor.

- Preserve unsaved edits and restore the displayed sibling order when an administrator cancels a drag.

- Establish private versioned JSON storage and a browser-based publishing workflow.
- Add draft duplication, navigation visibility, and page search metadata.
- Add archiving, a nested administrative page tree, and draft-isolated sibling ordering.
- Add configurable homepage selection by published page ID.
- Redirect historical published URLs after a move or rename, including affected descendant URLs.
- Record the SiteOrigin 1.77.0 reference inventory and add the native widget bundle to the roadmap.
- Wire an initial button-operated structural editor to validated draft and publication storage.
- Add subtitle, divider and alignment controls to the Heading widget.
- Add a native Call to Action widget backed by the shared Button renderer.
- Enable row reordering and cross-column widget movement with SortableJS and retain button alternatives.
- Add reusable repeater fields and a native Button Grid widget.
- Add a responsive Image Grid widget using the shared image renderer.
- Add validated destination links shared by Image and Image Grid.
- Add an optional image lightbox with conditional script loading.
- Add a Media dashboard for validated image uploads and widget URLs.
- Add a Media picker to image URL fields, including Image Grid items.
- Track media references in page snapshots and prevent deletion of referenced images.
- Allow replacing media bytes and metadata while keeping existing image URLs.
- Generate responsive JPEG and PNG sources when PHP GD is enabled.
- Add editable image details and media search.
- Add a native Accordion widget with single or multiple disclosure modes.
- Add native Tabs with progressive enhancement and keyboard navigation.
- Add repeatable secondary buttons and stacked actions to Call to Action.
- Add keyboard-operable reordering of repeater items.
- Add native Testimonials with repeatable entries, optional photos and ratings.
- Add native Price Table with repeatable plans and nested features.
- Add a native, responsive Features widget with repeatable cards.
- Add opt-in draft autosave for existing page layouts.
- Add a Social Links widget with safe destinations and accessible network labels.
- Add an Icon widget with a fixed inline catalog and accessible link behavior.
- Add authenticated manual redirects to published pages.
- Add verified full-site backup export and recoverable restore.
- Add transactional page-tree ordering with drag-and-drop and accessible move buttons.
- Add an HTTP integration test and document the initial deployment layout.
