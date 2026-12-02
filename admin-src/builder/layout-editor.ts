import { createBuilderAutosave } from './autosave';
import { createLivePreview } from './live-preview';
import { createCanvasNavigation } from './canvas-navigation';
import { createResponsiveControls, type Surface } from './responsive-controls';
import { createStructureControls } from './structure-controls';
import { createWidgetInserters } from './widget-inserter';
import { createCanvasDrag } from './canvas-drag';
import { createWidgetFields } from './widget-fields';
import { createWidgetRepeaters } from './widget-repeaters';
import { createEmbeddedFields } from './embedded-fields';
import { renderLayoutCanvas } from './layout-canvas';
import { createVisualEditors } from './visual-editors';

import { createBuilderHistory } from './history-controls';

type ScalarField = Parameters<ReturnType<typeof createWidgetFields>['append']>[3];
type Condition = { when?: { field: string; equals: unknown } };
type Attributes = Record<string, unknown>;
type Fields = Record<string, Condition & (ScalarField | {
  type: 'layout'; label: string; default: Layout;
} | {
  type: 'repeater'; label: string; default: Attributes[]; maxItems: number; fields: Fields;
})>;
type Widget = { id: string; type: string; version: number; attributes: Attributes; hiddenOn?: Device; surface?: Surface };
type Device = 'phone' | 'tablet' | 'desktop';
type Column = { id: string; width: number | null; blocks: Widget[]; hiddenOn?: Device; surface?: Surface };
type Row = { id: string; columns: Column[]; surface?: Surface; stackAt?: 'phone' | 'tablet' | 'never' };
type Layout = { rows: Row[] };
type Definition = { title: string; category: string; version: number; description?: string; favorite?: boolean; disabled?: boolean; fields: Fields };
type MediaChoice = Parameters<typeof createWidgetFields>[0][number];
type Preset = Parameters<ReturnType<typeof createWidgetInserters>['mount']>[2][number];

function readData<T>(value: string): T {
  return JSON.parse(value) as T;
}

function failureMessage(error: unknown, fallback: string): string {
  return error instanceof Error && !(error instanceof SyntaxError) ? error.message : fallback;
}

(() => {
  const editor = document.querySelector<HTMLElement>('#layout-editor');
  if (!editor) return;
  const form = editor.closest('form');
  if (!form) return;
  const csrf = form.elements.namedItem('csrf') as HTMLInputElement;
  const editorUrl = form.getAttribute('action') || window.location.href;
  let layout = readData<Layout>(editor.dataset.layout!);
  const maxEmbeddedDepth = Number(editor.dataset.maxEmbeddedDepth);
  const saved = JSON.stringify(layout);
  const definitions = readData<Record<string, Definition>>(editor.dataset.widgets!);
  const mediaChoices = readData<MediaChoice[]>(editor.dataset.media!);
  const blockPresets = readData<Preset[]>(editor.dataset.presets || '[]');
  const insertable = Object.entries(definitions).filter(([, widget]) => !widget.disabled);
  const addRow = editor.querySelector<HTMLButtonElement>('[data-add-row]')!;
  const rows = editor.querySelector<HTMLElement>('[data-rows]')!;
  const payload = document.createElement('input');
  payload.type = 'hidden';
  payload.name = 'layout';
  form.append(payload);
  const id = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), number =>
    number.toString(16).padStart(2, '0')).join('');

  const presets = [[100], [50, 50], [33, 67], [67, 33], [33, 34, 33], [25, 50, 25], [25, 25, 25, 25]];

  function copyRow(row: Row) {
    const copy = structuredClone(row);
    copy.id = id();
    for (const column of copy.columns) {
      column.id = id();
      for (const block of column.blocks) block.id = id();
    }
    return copy;
  }

  const history = createBuilderHistory(editor.querySelector<HTMLElement>('[data-builder-history]')!, saved, snapshot => {
    layout = readData<Layout>(snapshot);
    refresh();
  });
  const autosave = createBuilderAutosave(form, editor.querySelector<HTMLInputElement>('[data-autosave]'),
    editor.querySelector<HTMLElement>('[data-layout-status]')!, payload, saved, editorUrl);

  const livePreview = createLivePreview(editor, form, editorUrl, path => {
    let canvas = layout;
    const trail: Layout[] = [];
    const widgetId = path.pop();
    while (path.length) {
      const hostId = path.shift();
      const host = canvas.rows.flatMap(row => row.columns).flatMap(column => column.blocks).find(block => block.id === hostId);
      if (!host || trail.length >= maxEmbeddedDepth) return;
      let nested: unknown;
      if (host.type === 'core/layout-builder') nested = host.attributes.layout;
      else if (host.type === 'core/post-loop') nested = host.attributes.template;
      else if (host.type === 'core/layout-slider' || host.type === 'core/anything-carousel') {
        const slide = /^slide-(0|[1-9][0-9]?)$/.exec(path.shift() ?? '');
        const slides = host.attributes.slides;
        if (!slide || !Array.isArray(slides)) return;
        nested = slides[Number(slide[1])]?.layout;
      } else return;
      if (typeof nested !== 'object' || nested === null || !('rows' in nested) || !Array.isArray(nested.rows)) return;
      canvas = nested as Layout;
      trail.push(canvas);
    }
    if (!canvas.rows.some(row => row.columns.some(column => column.blocks.some(block => block.id === widgetId)))) return;
    navigation.show(layout, trail);
    refresh(widgetId);
  });

  function sync() {
    const snapshot = JSON.stringify(layout);
    autosave.sync(snapshot);
    livePreview.update(snapshot);
  }

  function remember(field: Element | null = null) {
    history.record(JSON.stringify(layout), field);
  }

  editor.addEventListener('focusout', () => { history.breakGroup(); });

  const fileInput = editor.querySelector<HTMLInputElement>('[data-layout-file]')!;
  const importButton = editor.querySelector<HTMLButtonElement>('[data-import-layout]')!;
  const transferStatus = editor.querySelector<HTMLElement>('[data-transfer-status]')!;

  fileInput.addEventListener('change', () => {
    importButton.disabled = (fileInput.files?.length ?? 0) === 0;
    transferStatus.textContent = '';
  });

  importButton.addEventListener('click', async () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    if (file.size > 500000) {
      transferStatus.textContent = 'The layout file exceeds 500 KB.';
      return;
    }
    importButton.disabled = true;
    fileInput.disabled = true;
    transferStatus.textContent = 'Checking layout…';
    try {
      const before = JSON.stringify(layout);
      const response = await fetch(editorUrl, {
        method: 'POST',
        body: new URLSearchParams({
          action: 'validate-layout',
          csrf: csrf.value,
          layout: await file.text(),
        }),
      });
      const result = await response.json() as { layout?: Layout; error?: string };
      if (!response.ok || !result.layout) throw new Error(result.error || 'The layout could not be imported.');
      if (JSON.stringify(layout) !== before) {
        transferStatus.textContent = 'The layout changed during import. Retry to replace it.';
        return;
      }
      layout = result.layout;
      remember();
      refresh();
      fileInput.value = '';
      transferStatus.textContent = 'Layout replaced. Save your draft to keep it, or enable autosave.';
    } catch (error) {
      transferStatus.textContent = failureMessage(error, 'The server could not validate the layout.');
    } finally {
      fileInput.disabled = false;
      importButton.disabled = (fileInput.files?.length ?? 0) === 0;
    }
  });

  const reusableSelect = editor.querySelector<HTMLSelectElement>('[data-reusable-layout]');
  const reusableButton = editor.querySelector<HTMLButtonElement>('[data-apply-reusable]');
  const reusableStatus = editor.querySelector<HTMLElement>('[data-reusable-status]');
  const insertRowPreset = editor.querySelector<HTMLButtonElement>('[data-insert-row-preset]');
  async function applyReusable(append: boolean) {
    if (!reusableButton || !reusableSelect || !reusableStatus || !insertRowPreset) return;
    if (append && (navigation.depth !== 0 || layout.rows.length >= 50)) {
      reusableStatus.textContent = 'Return to a page layout with room for another row.';
      return;
    }
    const canvas = navigation.current(layout);
    const before = JSON.stringify(layout);
    reusableButton.disabled = true;
    insertRowPreset.disabled = true;
    reusableStatus.textContent = '';
    try {
      const source = new URL('./index.php', location.href);
      source.searchParams.set('route', 'layouts');
      source.searchParams.set('load', reusableSelect.value);
      const response = await fetch(source);
      const savedLayout = await response.json() as { layout?: Layout; error?: string };
      if (!response.ok || !savedLayout.layout) throw new Error(savedLayout.error || 'The layout is unavailable.');
      if (append && savedLayout.layout.rows.length !== 1) throw new Error('Choose a reusable layout with exactly one row.');
      savedLayout.layout.rows = savedLayout.layout.rows.map(copyRow);
      const validated = await fetch(editorUrl, {
        method: 'POST',
        body: new URLSearchParams({ action: 'validate-layout', csrf: csrf.value,
          layout: JSON.stringify(savedLayout.layout) }),
      });
      const result = await validated.json() as { layout?: Layout; error?: string };
      if (!validated.ok || !result.layout) throw new Error(result.error || 'The layout could not be used.');
      if (JSON.stringify(layout) !== before) throw new Error('The layout changed. Retry to replace it.');
      if (append && navigation.current(layout) !== canvas) throw new Error('The active layout changed. Try again.');
      const row = append ? result.layout.rows[0] : undefined;
      if (row) layout.rows.push(row);
      else layout = result.layout;
      remember();
      refresh(row?.id);
      reusableStatus.textContent = row ? 'Row inserted. Save the draft to keep it.' : 'Layout replaced. Save the draft to keep it.';
    } catch (error) {
      reusableStatus.textContent = failureMessage(error, 'The server could not load the layout.');
    } finally {
      reusableButton.disabled = false;
      insertRowPreset.disabled = false;
    }
  }
  reusableButton?.addEventListener('click', () => { void applyReusable(false); });
  insertRowPreset?.addEventListener('click', () => { void applyReusable(true); });

  editor.querySelector<HTMLButtonElement>('[data-export-layout]')!.addEventListener('click', () => {
    const file = new Blob([JSON.stringify(layout, null, 2)], { type: 'application/json' });
    const href = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = href;
    link.download = 'structura-layout.json';
    editor.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(href), 1000);
  });

  function labeled(label: string, control: HTMLElement) {
    const wrapper = document.createElement('label');
    wrapper.append(label, control);
    return wrapper;
  }

  function select(options: [string | number, string][]) {
    const control = document.createElement('select');
    for (const [value, label] of options) control.add(new Option(label, String(value)));
    return control;
  }

  const nestedForbidden = new Set(['core/layout-slider', 'core/global-block', 'core/contact-form']);
  const nestedHosts = new Set(['core/layout-builder', 'core/layout-slider', 'core/post-loop', 'core/anything-carousel']);
  const navigationHost = document.createElement('div');
  rows.before(navigationHost);
  const navigation = createCanvasNavigation<Layout>(navigationHost, maxEmbeddedDepth, refresh);

  const responsive = createResponsiveControls(() => {
    remember();
    sync();
  });

  const inserters = createWidgetInserters(id, widgetId => {
    remember();
    refresh(widgetId);
  });

  function createInserter(column: Column) {
    const depth = navigation.depth;
    const available = insertable.filter(([type]) => !(depth && nestedForbidden.has(type))
      && !(type === 'core/layout-builder' && depth >= maxEmbeddedDepth));
    return inserters.mount(column.blocks, available, depth === 0 ? blockPresets : []);
  }

  const widgetFields = createWidgetFields(mediaChoices, remember, sync);

  const repeaters = createWidgetRepeaters(focusId => {
    remember();
    refresh(focusId);
  });

  const embeddedFields = createEmbeddedFields(() => JSON.stringify(layout), focusId => {
    remember();
    refresh(focusId);
  });
  const reusableOptions = Array.from(reusableSelect?.options ?? [], option => ({
    value: option.value, label: option.label,
  }));

  function insertFields(card: HTMLElement, attributes: Attributes, fields: Fields, focusId: string, ownerType: string) {
    const controls = new Map<string, HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>();
    for (const [key, field] of Object.entries(fields)) {
      if (field.when && (attributes[field.when.field] ?? fields[field.when.field].default) !== field.when.equals) continue;
      if (field.type === 'layout') {
        const depth = navigation.depth;
        const editable = depth < maxEmbeddedDepth
          && (ownerType === 'core/layout-builder' || (depth === 0 && nestedHosts.has(ownerType)));
        const open = editable ? (current: { rows: unknown[] }) => {
          if (attributes[key] === undefined) {
            attributes[key] = current;
            remember();
          }
          navigation.enter(layout, current as Layout);
        } : undefined;
        card.append(embeddedFields.mount(attributes, key, field, focusId, depth === 0 ? reusableOptions : [], open));
        continue;
      }
      if (field.type === 'repeater') {
        card.append(repeaters.mount(attributes, key, field, focusId, (host, item, itemId) => {
          insertFields(host, item, field.fields, itemId, ownerType);
        }));
        continue;
      }
      widgetFields.append(card, attributes, key, field, controls, () => {
        if (Object.values(fields).some(candidate => candidate.when?.field === key)) refresh(focusId);
        else sync();
      });
    }
  }

  const drag = createCanvasDrag((window as Window & { Sortable?: Parameters<typeof createCanvasDrag>[0] }).Sortable, finishDrag, refresh);
  const richEditorUrl = './tiptap-editor.js';
  const visualEditors = createVisualEditors(() => import(/* @vite-ignore */ richEditorUrl),
    mediaChoices.filter(asset => asset.kind === 'image'), remember, sync, mediaChoices);

  function finishDrag(nodeId: string) {
    remember();
    queueMicrotask(() => refresh(nodeId));
  }

  const structure = createStructureControls(id, focusId => {
    remember();
    refresh(focusId);
  }, input => {
    remember(input);
    sync();
  }, type => definitions[type]?.disabled === true);

  function refresh(focusId?: string) {
    structure.clear();
    inserters.clear();
    widgetFields.clear();
    embeddedFields.clear();
    repeaters.clear();
    responsive.clear();
    visualEditors.clear();
    drag.clear();
    sync();
    const selectedLayout = navigation.current(layout);
    const columns = selectedLayout.rows.flatMap(row => row.columns);
    const definitionFor = (block: Widget) => Object.hasOwn(definitions, block.type) ? definitions[block.type] : null;
    renderLayoutCanvas<Row>(rows, selectedLayout.rows, {
      row(host, row, index) {
        host.append(structure.row(selectedLayout.rows, index, copyRow), responsive.stacking(row), responsive.surface(row));
      },
      column(host, row, index) {
        host.append(structure.column(row, index), responsive.visibility(row.columns[index]), responsive.surface(row.columns[index]));
      },
      widgetTitle(block) {
        const definition = definitionFor(block);
        return definition?.version === block.version ? definition.title : 'Unavailable widget: ' + block.type;
      },
      widget(card, column, index) {
        const block = column.blocks[index];
        const definition = definitionFor(block);
        card.append(responsive.visibility(block), responsive.surface(block));
        if (definition?.version === block.version) {
          if (Array.isArray(block.attributes)) block.attributes = { ...block.attributes };
          if (block.type === 'core/editor') {
            const structured = document.createElement('div');
            insertFields(structured, block.attributes, definition.fields, block.id, block.type);
            card.append(visualEditors.mount(block.attributes, structured, () => refresh(block.id)), structured);
          } else insertFields(card, block.attributes, definition.fields, block.id, block.type);
        }
        card.append(structure.widget(columns, column, index));
      },
      widgetList(host, blockList, column) {
        host.append(createInserter(column));
        drag.widgets(blockList, column, columns);
      },
    });
    drag.rows(rows, selectedLayout.rows);
    addRow.disabled = selectedLayout.rows.length >= 50;
    if (focusId) document.getElementById('layout-' + focusId)?.focus();
  }

  const preset = select(presets.map((widths, index) => [index, widths.join('% / ') + '%']));
  addRow.before(labeled('New row columns', preset));
  addRow.addEventListener('click', () => {
    const columns = presets[Number(preset.value)].map(width => ({ id: id(), width, blocks: [] }));
    const row = { id: id(), columns };
    navigation.current(layout).rows.push(row);
    remember();
    refresh(row.id);
  });
  refresh();
  editor.hidden = false;
})();
