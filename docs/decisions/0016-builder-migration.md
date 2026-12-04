# 0016. Incremental Page Builder migration

Migrate the existing Page Builder incrementally to Vue 3 and TypeScript, preserving the current JSON layout contract and server-side validation. The first slice moves undo/redo state and controls to a Vue component, while the existing editor continues to own layout editing, drag and drop, autosave and persistence. The history retains the previous grouping, branching and 41-snapshot limit. The compiled ES module and Vue license are checked in; Node.js and build dependencies are needed only for development, not production.

Vite builds the administrative asset with its public-directory copying disabled. TypeScript and Vitest cover the history state, and the existing integration suite exercises the actual builder and PHP endpoints. Subsequent slices must migrate the remaining editor and integrate Tiptap without introducing a second persisted layout format or losing existing content.

The Tiptap visual editor is lazy-loaded for the existing Editor widget and writes the same structured blocks through the existing history and save path. Its first scope is bounded by the current server schema; the rest of the builder remains on the existing implementation.

The Tiptap Editor now supports inline images via a typed extension of the existing structured segment model. The server remains authoritative for source validation, media type and backup checks.

Tiptap tables use the same structured block contract as the server, with bounded rectangular rows, cells and existing segments. Unsupported merged or nested content is rejected rather than flattened.

The versioned layout autosave controller and synchronous status updates now live in the Vue/TypeScript bundle. It keeps the existing PHP draft endpoint, one-save-at-a-time sequencing, retry behavior and form submission coordination. The structural editor remains in the existing script.

Rows optionally store a validated stackAt value: phone (the legacy 42rem default), tablet (64rem), or never. Shared stylesheet rules apply to normal and embedded layouts, and omitted settings preserve legacy behavior. Columns and widgets optionally store hiddenOn for one device range. Hidden columns release their grid tracks. Widgets are wrapped only when device visibility is configured. These settings control presentation and do not restrict access to the HTML.

The opt-in live preview posts the current layout and page text to an authenticated, CSRF-protected rendering action without writing a draft. It validates layout, media references, disabled widgets and author restrictions against the current saved layout. The preview uses a script-capable frame with an opaque sandbox origin and no form permission. Desktop, tablet and phone frame widths share the saved-preview styles.

Nested canvas navigation uses a Vue component and a TypeScript stack of parent canvases. The stack references the current document only. Replacing the document clears the stack, including when undo or redo restores a snapshot.

Responsive selectors render Vue controls inside the existing canvas. They write to the same layout nodes and use the existing history, autosave and live preview paths. The controls unmount before the canvas is rebuilt.

Vue row and column controls edit the active layout document through the shared history and save paths. Sortable, canvas markup and widget editing are still owned by the existing editor.

Widget structure controls share the Vue row and column controls lifecycle and commit through the same history and save paths. Widget fields and the inserter remain in the existing canvas.

The Vue widget inserter owns search, selection and asynchronous preset loading. It receives the allowed definitions for the active canvas and discards pending insertions if their column controls have unmounted.

The TypeScript Sortable adapter owns row and widget drag initialization, bounds checks and teardown. Successful moves use the existing undo and save path.

Scalar fields and media pickers use Vue controls while preserving the server field schema and per-input undo grouping. Repeater and embedded layout field containers still use the existing canvas.

Vue repeater controls preserve schema-driven child fields and route item mutations through the existing history path. Nested controls unmount before their containers.

Embedded layout fields use Vue controls and share the existing navigation and history. Copy requests verify their destination is still mounted and the layout has not changed before applying the result.

Vue renders the row, column and widget canvas from the active layout. Existing controls mount into dedicated containers. After a drag, the canvas is recreated from document order to reconcile the DOM moves made by Sortable.

Vue owns the visual Editor controls and lifecycle. Tiptap remains a lazy-loaded asset. A pending mount is discarded when the canvas is rebuilt or the structured content changes.

Vite now builds the complete Page Builder entry point as layout-editor.js. History and other controllers are internal modules. Tiptap stays a separate lazy-loaded asset.

Column phoneWidth and tabletWidth are optional integer grid weights from 1 to 100. Missing values fall back to the base width. Device visibility filters the tracks and row stacking takes precedence.

Optional phoneOrder and tabletOrder values from 1 to 12 set visual priority. Ties follow document order. The renderer reorders visible grid tracks with their columns and preserves HTML reading and tab order.

Live preview responses add edit buttons for top-level widgets. The preview remains sandboxed. The parent verifies the frame source, opaque origin, message shape and widget membership before focusing a canvas control. Public and saved-preview output omit the buttons.

Nested live preview targets use the original host and widget IDs plus a slide index where applicable. The parent resolves the path against the current layout and discards messages from older rendered revisions. Shared global blocks remain edited through their own library.

The page editor renders the same persisted layout through a proportional canvas at every nesting level. Native modal dialogs mount the existing field editors on demand. Closing an inspector retains edits in the draft and returns focus to its trigger.

Canvas columns use proportional tracks with a minimum width for editing. A row scrolls horizontally when its columns exceed the available space. The stored widths and public layout remain independent of the editing viewport.
