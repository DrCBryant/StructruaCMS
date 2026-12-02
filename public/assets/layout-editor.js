import { createBuilderAutosave, createBuilderHistory, createLivePreview } from './builder-history.js';

(() => {
  const editor = document.querySelector('#layout-editor');
  if (!editor) return;
  const form = editor.closest('form');
  const editorUrl = form.getAttribute('action') || window.location.href;
  let layout = JSON.parse(editor.dataset.layout);
  let activePath = [];
  const parentPaths = [];
  const maxEmbeddedDepth = Number(editor.dataset.maxEmbeddedDepth);
  const saved = JSON.stringify(layout);
  const definitions = JSON.parse(editor.dataset.widgets);
  const mediaChoices = JSON.parse(editor.dataset.media);
  const blockPresets = JSON.parse(editor.dataset.presets || '[]');
  const insertable = Object.entries(definitions).filter(([, widget]) => !widget.disabled);
  const rows = editor.querySelector('[data-rows]');
  const payload = document.createElement('input');
  payload.type = 'hidden';
  payload.name = 'layout';
  form.append(payload);
  const id = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), number =>
    number.toString(16).padStart(2, '0')).join('');

  const presets = [[100], [50, 50], [33, 67], [67, 33], [33, 34, 33], [25, 50, 25], [25, 25, 25, 25]];

  function copyRow(row) {
    const copy = structuredClone(row);
    copy.id = id();
    for (const column of copy.columns) {
      column.id = id();
      for (const block of column.blocks) block.id = id();
    }
    return copy;
  }

  const history = createBuilderHistory(editor.querySelector('[data-builder-history]'), saved, snapshot => {
    layout = JSON.parse(snapshot);
    activePath = [];
    parentPaths.length = 0;
    refresh();
  });
  const autosave = createBuilderAutosave(form, editor.querySelector('[data-autosave]'),
    editor.querySelector('[data-layout-status]'), payload, saved, editorUrl);

  const livePreview = createLivePreview(editor, form, editorUrl);

  function sync() {
    const snapshot = JSON.stringify(layout);
    autosave.sync(snapshot);
    livePreview.update(snapshot);
  }

  function remember(field = null) {
    history.record(JSON.stringify(layout), field);
  }

  editor.addEventListener('focusout', () => { history.breakGroup(); });

  const fileInput = editor.querySelector('[data-layout-file]');
  const importButton = editor.querySelector('[data-import-layout]');
  const transferStatus = editor.querySelector('[data-transfer-status]');

  fileInput.addEventListener('change', () => {
    importButton.disabled = fileInput.files.length === 0;
    transferStatus.textContent = '';
  });

  importButton.addEventListener('click', async () => {
    const file = fileInput.files[0];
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
          csrf: form.elements.namedItem('csrf').value,
          layout: await file.text(),
        }),
      });
      const result = await response.json();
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
      transferStatus.textContent = error instanceof SyntaxError ? 'The server could not validate the layout.' : error.message;
    } finally {
      fileInput.disabled = false;
      importButton.disabled = fileInput.files.length === 0;
    }
  });

  const reusableSelect = editor.querySelector('[data-reusable-layout]');
  const reusableButton = editor.querySelector('[data-apply-reusable]');
  const reusableStatus = editor.querySelector('[data-reusable-status]');
  reusableButton?.addEventListener('click', async () => {
    const before = JSON.stringify(layout);
    reusableButton.disabled = true;
    reusableStatus.textContent = '';
    try {
      const source = new URL('./index.php', location.href);
      source.searchParams.set('route', 'layouts');
      source.searchParams.set('load', reusableSelect.value);
      const response = await fetch(source);
      const savedLayout = await response.json();
      if (!response.ok || !savedLayout.layout) throw new Error(savedLayout.error || 'The layout is unavailable.');
      savedLayout.layout.rows = savedLayout.layout.rows.map(copyRow);
      const validated = await fetch(editorUrl, {
        method: 'POST',
        body: new URLSearchParams({ action: 'validate-layout', csrf: form.elements.namedItem('csrf').value,
          layout: JSON.stringify(savedLayout.layout) }),
      });
      const result = await validated.json();
      if (!validated.ok || !result.layout) throw new Error(result.error || 'The layout could not be used.');
      if (JSON.stringify(layout) !== before) throw new Error('The layout changed. Retry to replace it.');
      layout = result.layout;
      remember();
      refresh();
      reusableStatus.textContent = 'Layout replaced. Save the draft to keep it.';
    } catch (error) {
      reusableStatus.textContent = error instanceof SyntaxError ? 'The server could not load the layout.' : error.message;
    } finally {
      reusableButton.disabled = false;
    }
  });

  editor.querySelector('[data-export-layout]').addEventListener('click', () => {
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

  function button(label, action, disabled = false) {
    const control = document.createElement('button');
    control.type = 'button';
    control.textContent = label;
    control.disabled = disabled;
    control.addEventListener('click', () => {
      const target = action();
      remember();
      refresh(target);
    });
    return control;
  }

  function labeled(label, control) {
    const wrapper = document.createElement('label');
    wrapper.append(label, control);
    return wrapper;
  }

  function select(options) {
    const control = document.createElement('select');
    for (const [value, label] of options) control.add(new Option(label, value));
    return control;
  }

  function findPath(root, target) {
    const pending = [[root, []]];
    while (pending.length) {
      const [node, path] = pending.pop();
      if (node === target) return path;
      if (node && typeof node === 'object') {
        for (const [key, value] of Object.entries(node)) pending.push([value, [...path, key]]);
      }
    }
    return null;
  }

  function activeLayout() {
    const selected = activePath.reduce((node, key) => node?.[key], layout);
    if (selected && Array.isArray(selected.rows)) return selected;
    activePath = [];
    parentPaths.length = 0;
    return layout;
  }

  const nestedForbidden = new Set(['core/layout-slider', 'core/global-block', 'core/contact-form']);
  const nestedHosts = new Set(['core/layout-builder', 'core/layout-slider', 'core/post-loop', 'core/anything-carousel']);
  const backToPage = document.createElement('button');
  backToPage.type = 'button';
  backToPage.textContent = 'Back to page layout';
  backToPage.addEventListener('click', () => { activePath = parentPaths.pop() ?? []; refresh(); });
  rows.before(backToPage);

  function visibilityControl(node) {
    const control = select([['', 'Show everywhere'], ['phone', 'Hide on phone'],
      ['tablet', 'Hide on tablet'], ['desktop', 'Hide on desktop']]);
    control.value = node.hiddenOn ?? '';
    control.addEventListener('change', () => {
      if (control.value === '') delete node.hiddenOn;
      else node.hiddenOn = control.value;
      remember();
      sync();
    });
    return labeled('Device visibility', control);
  }

  function createInserter(column, selectedLayout) {
    const search = document.createElement('input');
    search.type = 'search';
    const widgets = document.createElement('select');
    const favorites = document.createElement('input');
    favorites.type = 'checkbox';
    const results = document.createElement('p');
    results.setAttribute('role', 'status');
    const add = button('Add widget', () => {
      const type = widgets.value;
      const block = { id: id(), type, version: definitions[type].version, attributes: {} };
      column.blocks.push(block);
      return block.id;
    });

    function filter() {
      const selected = widgets.value;
      const terms = search.value.toLowerCase().trim().split(/\s+/);
      const groups = new Map();
      let matches = 0;
      widgets.replaceChildren();
      for (const [type, widget] of insertable) {
        if (activePath.length && nestedForbidden.has(type)) continue;
        if (type === 'core/layout-builder' && parentPaths.length >= maxEmbeddedDepth) continue;
        const searchable = [type, widget.title, widget.category, widget.description].join(' ').toLowerCase();
        if ((favorites.checked && !widget.favorite) || !terms.every(term => searchable.includes(term))) continue;
        if (!groups.has(widget.category)) {
          const group = document.createElement('optgroup');
          group.label = widget.category;
          groups.set(widget.category, group);
          widgets.append(group);
        }
        groups.get(widget.category).append(new Option(widget.title, type));
        matches++;
      }
      if (Array.from(widgets.options).some(option => option.value === selected)) widgets.value = selected;
      const full = column.blocks.length >= 50;
      widgets.disabled = matches === 0 || full;
      add.disabled = widgets.disabled;
      results.textContent = full ? 'This column is full.' : matches === 0 ? 'No matching widgets.' : '';
    }

    search.addEventListener('input', filter);
    favorites.addEventListener('change', filter);
    search.addEventListener('keydown', event => {
      if (event.key !== 'Enter') return;
      event.preventDefault();
      if (!widgets.disabled) widgets.focus();
    });
    filter();
    const inserter = document.createElement('div');
    inserter.className = 'widget-inserter';
    inserter.append(labeled('Find a widget', search), labeled('Favorites only', favorites), labeled('Widget', widgets), results, add);
    if (blockPresets.length > 0 && activePath.length === 0) {
      const presetSelect = select(blockPresets.map(preset => [preset.id, preset.title]));
      const presetButton = document.createElement('button');
      presetButton.type = 'button';
      presetButton.textContent = 'Insert preset';
      presetButton.disabled = column.blocks.length >= 50;
      presetButton.addEventListener('click', async () => {
        presetButton.disabled = true;
        results.textContent = '';
        try {
          const endpoint = new URL('./index.php', location.href);
          endpoint.searchParams.set('route', 'block-presets');
          endpoint.searchParams.set('load', presetSelect.value);
          const response = await fetch(endpoint);
          const result = await response.json();
          if (!response.ok || !result.block) throw new Error(result.error || 'Preset unavailable.');
          const definition = definitions[result.block.type];
          if (!definition || definition.disabled || definition.version !== result.block.version) throw new Error('This widget cannot be inserted.');
          if (!selectedLayout.rows.some(row => row.columns.includes(column)) || column.blocks.length >= 50) throw new Error('The destination changed. Try again.');
          const block = structuredClone(result.block);
          block.id = id();
          column.blocks.push(block);
          remember();
          refresh(block.id);
        } catch (error) {
          results.textContent = error instanceof SyntaxError ? 'Preset unavailable.' : error.message;
        } finally {
          presetButton.disabled = column.blocks.length >= 50;
        }
      });
      inserter.append(labeled('Block preset', presetSelect), presetButton);
    }

    return inserter;
  }

  function insertFields(card, attributes, fields, focusId, ownerType) {
    const controls = new Map();
    for (const [key, field] of Object.entries(fields)) {
      if (field.when && (attributes[field.when.field] ?? fields[field.when.field].default) !== field.when.equals) continue;
      if (field.type === 'layout') {
        const container = document.createElement('fieldset');
        const legend = document.createElement('legend');
        legend.textContent = field.label;
        container.append(legend);
        const status = document.createElement('span');
        status.setAttribute('role', 'status');
        const current = attributes[key] ?? structuredClone(field.default);
        const count = document.createElement('p');
        count.textContent = current.rows.length + ' embedded rows';
        container.append(count);
        if (reusableSelect && activePath.length === 0) {
          const picker = reusableSelect.cloneNode(true);
          picker.removeAttribute('data-reusable-layout');
          const insert = document.createElement('button');
          insert.type = 'button';
          insert.textContent = 'Copy reusable layout';
          insert.addEventListener('click', async () => {
            const before = JSON.stringify(layout);
            insert.disabled = true;
            try {
              const source = new URL('./index.php', location.href);
              source.searchParams.set('route', 'layouts');
              source.searchParams.set('load', picker.value);
              const response = await fetch(source);
              const result = await response.json();
              if (!response.ok || !result.layout) throw new Error(result.error || 'The layout is unavailable.');
              if (JSON.stringify(layout) !== before) throw new Error('The layout changed. Try again.');
              attributes[key] = result.layout;
              remember();
              refresh(focusId);
            } catch (error) {
              status.textContent = error instanceof SyntaxError ? 'The layout is unavailable.' : error.message;
              insert.disabled = false;
            }
          });
          container.append(labeled('Reusable layout to embed', picker), insert);
        }
        if (parentPaths.length < maxEmbeddedDepth && (ownerType === 'core/layout-builder' || (activePath.length === 0 && nestedHosts.has(ownerType)))) {
          const edit = document.createElement('button');
          edit.type = 'button';
          edit.textContent = 'Edit embedded layout';
          edit.addEventListener('click', () => {
            if (attributes[key] === undefined) {
              attributes[key] = current;
              remember();
            }
            const path = findPath(layout, current);
            if (path === null) return;
            parentPaths.push(activePath);
            activePath = path;
            refresh();
            backToPage.focus();
          });
          container.append(edit);
        }
        const clear = document.createElement('button');
        clear.type = 'button';
        clear.textContent = 'Clear embedded layout';
        clear.disabled = current.rows.length === 0;
        clear.addEventListener('click', () => {
          attributes[key] = { rows: [] };
          remember();
          refresh(focusId);
        });
        container.append(clear, status);
        card.append(container);
        continue;
      }
      if (field.type === 'repeater') {
        const items = attributes[key] ?? structuredClone(field.default);
        const list = document.createElement('fieldset');
        const legend = document.createElement('legend');
        legend.textContent = field.label;
        list.append(legend);
        items.forEach((item, index) => {
          if (Array.isArray(item)) item = items[index] = { ...item };
          const itemBox = document.createElement('fieldset');
          const itemLegend = document.createElement('legend');
          const itemId = position => focusId + '-repeater-' + key + '-' + position;
          itemBox.id = 'layout-' + itemId(index);
          itemBox.tabIndex = -1;
          itemLegend.textContent = 'Item ' + (index + 1);
          itemBox.append(itemLegend);
          insertFields(itemBox, item, field.fields, itemId(index), ownerType);
          const move = position => {
            items.splice(position, 0, items.splice(index, 1)[0]);
            return itemId(position);
          };
          itemBox.append(
            button('Move item up', () => move(index - 1), index === 0),
            button('Move item down', () => move(index + 1), index === items.length - 1),
            button('Remove item', () => {
              items.splice(index, 1);
              return items.length === 0 ? focusId : itemId(Math.min(index, items.length - 1));
            }),
          );
          list.append(itemBox);
        });
        list.append(button('Add item', () => {
          attributes[key] = items;
          items.push({});
          return focusId + '-repeater-' + key + '-' + (items.length - 1);
        }, items.length >= field.maxItems));
        if (items.length > 0 && attributes[key] === undefined) attributes[key] = items;
        card.append(list);
        continue;
      }
      let control;
      if (field.type === 'select') {
        control = select(field.options.map(value => [value, field.optionLabels?.[value] ?? value]));
        if (field.optionLabels) control.setAttribute('aria-label', field.label);
        control.value = attributes[key] ?? field.default;
        control.addEventListener('change', () => {
          attributes[key] = field.options[control.selectedIndex];
          remember();
          if (Object.values(fields).some(candidate => candidate.when?.field === key)) refresh(focusId);
          else sync();
        });
      } else if (field.type === 'number') {
        control = document.createElement('input');
        control.type = 'number';
        control.min = field.min;
        control.max = field.max;
        control.step = '1';
        control.required = true;
        control.value = attributes[key] ?? field.default;
        control.addEventListener('input', () => {
          attributes[key] = control.value === '' ? '' : Number(control.value);
          remember(control);
          sync();
        });
      } else {
        control = document.createElement(field.type === 'textarea' ? 'textarea' : 'input');
        if (['url', 'image-url', 'media-file', 'audio-url', 'video-url', 'site-path', 'osm-embed', 'google-map-embed'].includes(field.type)) control.inputMode = 'url';
        control.maxLength = field.maxLength;
        control.value = attributes[key] ?? field.default;
        control.addEventListener('input', () => {
          attributes[key] = control.value;
          remember(control);
          sync();
        });
      }
      controls.set(key, control);
      card.append(labeled(field.label, control));
      const compatibleMedia = mediaChoices.filter(asset => asset.kind === (field.type === 'media-file' ? 'document' : field.type === 'audio-url' ? 'audio' : field.type === 'video-url' ? 'video' : 'image'));
      if (['image-url', 'media-file', 'audio-url', 'video-url'].includes(field.type) && compatibleMedia.length > 0) {
        const picker = select([['', 'Choose an uploaded file'], ...compatibleMedia.map(asset =>
          [asset.url, asset.title])]);
        picker.value = compatibleMedia.some(asset => asset.url === control.value) ? control.value : '';
        picker.addEventListener('change', () => {
          const asset = compatibleMedia.find(item => item.url === picker.value);
          if (!asset) return;
          control.value = attributes[key] = asset.url;
          if (field.type === 'video-url' && controls.has('mime')) {
            attributes.mime = 'video/webm';
            controls.get('mime').value = 'video/webm';
          }
          const altControl = controls.get(field.altField);
          if (altControl && altControl.value.trim() === '') {
            altControl.value = attributes[field.altField] = asset.alt;
          }
          remember();
          sync();
        });
        control.addEventListener('input', () => {
          picker.value = compatibleMedia.some(asset => asset.url === control.value) ? control.value : '';
        });
        card.append(labeled('Choose from Media', picker));
      }
    }
  }

  const sortables = [];
  const richEditors = [];

  function grip(className) {
    const handle = document.createElement('span');
    handle.className = 'layout-grip ' + className;
    handle.setAttribute('aria-hidden', 'true');
    handle.textContent = '⠿';
    return handle;
  }

  function finishDrag(nodeId) {
    remember();
    queueMicrotask(() => refresh(nodeId));
  }

  function refresh(focusId) {
    for (const richEditor of richEditors.splice(0)) richEditor.destroy();
    for (const sortable of sortables.splice(0)) sortable.destroy();
    sync();
    const selectedLayout = activeLayout();
    backToPage.hidden = activePath.length === 0;
    backToPage.textContent = parentPaths.length > 1 ? 'Back to parent layout' : 'Back to page layout';
    rows.replaceChildren();
    const columns = selectedLayout.rows.flatMap(row => row.columns);
    selectedLayout.rows.forEach((row, rowIndex) => {
      const rowBox = document.createElement('fieldset');
      rowBox.id = 'layout-' + row.id;
      rowBox.tabIndex = -1;
      const title = document.createElement('legend');
      title.textContent = 'Row ' + (rowIndex + 1);
      title.append(grip('row-grip'));
      rowBox.append(title);
      rowBox.append(
        button('Move row up', () => {
          selectedLayout.rows.splice(rowIndex - 1, 0, selectedLayout.rows.splice(rowIndex, 1)[0]);
          return row.id;
        }, rowIndex === 0),
        button('Move row down', () => {
          selectedLayout.rows.splice(rowIndex + 1, 0, selectedLayout.rows.splice(rowIndex, 1)[0]);
          return row.id;
        }, rowIndex === selectedLayout.rows.length - 1),
        button('Duplicate row', () => {
          const copy = copyRow(row);
          selectedLayout.rows.splice(rowIndex + 1, 0, copy);
          return copy.id;
        }, selectedLayout.rows.length >= 50 || row.columns.some(column =>
          column.blocks.some(block => definitions[block.type]?.disabled))),
        button('Add column', () => {
          const count = row.columns.length + 1;
          row.columns.push({ id: id(), width: 1, blocks: [] });
          row.columns.forEach((column, index) => {
            column.width = Math.floor(100 / count) + Number(index < 100 % count);
          });
          return row.columns.at(-1).id;
        }, row.columns.length >= 12),
        button('Remove empty row', () => {
          selectedLayout.rows.splice(rowIndex, 1);
        }, row.columns.some(column => column.blocks.length > 0)),
      );

      const stackAt = select([['phone', 'Phone'], ['tablet', 'Tablet'], ['never', 'Never']]);
      stackAt.value = row.stackAt ?? 'phone';
      stackAt.addEventListener('change', () => {
        row.stackAt = stackAt.value;
        remember();
        sync();
      });
      rowBox.append(labeled('Stack columns at', stackAt));
      row.columns.forEach((column, columnIndex) => {
        const columnBox = document.createElement('fieldset');
        columnBox.id = 'layout-' + column.id;
        columnBox.tabIndex = -1;
        const label = document.createElement('legend');
        label.textContent = 'Column ' + (columnIndex + 1);
        const width = document.createElement('input');
        width.type = 'number';
        width.required = true;
        width.min = 1;
        width.max = 100;
        width.value = column.width;
        width.addEventListener('input', () => {
          column.width = Number.isInteger(width.valueAsNumber) ? width.valueAsNumber : null;
          remember(width);
          sync();
        });
        columnBox.append(label, labeled('Width (%)', width), visibilityControl(column));
        if (row.columns.length > 1) {
          columnBox.append(button('Remove empty column', () => {
            const removed = row.columns.splice(columnIndex, 1)[0];
            row.columns[0].width += removed.width;
            return row.id;
          }, column.blocks.length > 0));
        }

        const blockList = document.createElement('div');
        blockList.dataset.columnId = column.id;
        column.blocks.forEach((block, index) => {
          const card = document.createElement('fieldset');
          card.id = 'layout-' + block.id;
          card.tabIndex = -1;
          const caption = document.createElement('legend');
          const definition = Object.hasOwn(definitions, block.type) ? definitions[block.type] : null;
          caption.textContent = definition?.version === block.version
            ? definition.title : 'Unavailable widget: ' + block.type;
          caption.append(grip('widget-grip'));
          card.append(caption, visibilityControl(block));
          if (definition?.version === block.version) {
            if (Array.isArray(block.attributes)) block.attributes = { ...block.attributes };
            if (block.type === 'core/editor') {
              const structured = document.createElement('div');
              insertFields(structured, block.attributes, definition.fields, block.id, block.type);
              const visual = document.createElement('div');
              const visualStatus = document.createElement('p');
              visualStatus.setAttribute('role', 'status');
              const toggle = document.createElement('button');
              toggle.type = 'button';
              toggle.textContent = 'Edit visually';
              toggle.addEventListener('click', async () => {
                if (structured.hidden) { refresh(block.id); return; }
                const content = block.attributes.blocks ?? [];
                const known = (object, keys) => object && typeof object === 'object' && !Array.isArray(object)
                  && Object.keys(object).every(key => keys.includes(key));
                const segmentsKnown = segments => Array.isArray(segments)
                  && segments.every(segment => known(segment, ['text', 'format', 'link', 'image', 'alt']));
                if (!Array.isArray(content) || content.some(item => !known(item, ['type', 'segments', 'rows'])
                  || !segmentsKnown(item.segments ?? []) || !Array.isArray(item.rows ?? [])
                  || ((item.type ?? 'paragraph') !== 'table' && (item.rows ?? []).length > 0)
                  || (item.rows ?? []).some(row => !known(row, ['cells']) || !Array.isArray(row.cells ?? [])
                    || (row.cells ?? []).some(cell => !known(cell, ['header', 'segments']) || !segmentsKnown(cell.segments ?? []))))) {
                  visualStatus.textContent = 'This content cannot yet be edited visually. Use the structured controls.';
                  return;
                }
                toggle.disabled = true;
                try {
                  const { mountRichEditor } = await import('./tiptap-editor.js');
                  if (!card.isConnected) return;
                  const mounted = mountRichEditor(visual, content, value => {
                    block.attributes.blocks = value;
                    remember(visual);
                    sync();
                  }, mediaChoices.filter(asset => asset.kind === 'image'));
                  richEditors.push(mounted);
                  structured.hidden = true;
                  visualStatus.textContent = '';
                  toggle.textContent = 'Use structured controls';
                } catch (error) {
                  visualStatus.textContent = error instanceof Error ? error.message : 'The visual editor is unavailable.';
                } finally { toggle.disabled = false; }
              });
              card.append(toggle, visualStatus, visual, structured);
            } else insertFields(card, block.attributes, definition.fields, block.id, block.type);
          }
          const destination = select(columns.map((target, number) => [target.id, 'Column ' + (number + 1)]));
          destination.value = column.id;
          card.append(
            button('Move widget up', () => {
              column.blocks.splice(index - 1, 0, column.blocks.splice(index, 1)[0]);
              return block.id;
            }, index === 0),
            button('Move widget down', () => {
              column.blocks.splice(index + 1, 0, column.blocks.splice(index, 1)[0]);
              return block.id;
            }, index === column.blocks.length - 1),
            labeled('Destination column', destination),
            button('Move widget to column', () => {
              const target = columns.find(item => item.id === destination.value);
              if (target !== column && target.blocks.length < 50) {
                target.blocks.push(column.blocks.splice(index, 1)[0]);
              }
              return block.id;
            }),
            button('Duplicate widget', () => {
              const copy = { ...structuredClone(block), id: id() };
              column.blocks.splice(index + 1, 0, copy);
              return copy.id;
            }, column.blocks.length >= 50 || definition?.disabled),
            button('Remove widget', () => {
              column.blocks.splice(index, 1);
              return column.id;
            }),
          );
          blockList.append(card);
        });

        columnBox.append(blockList, createInserter(column, selectedLayout));
        if (window.Sortable) {
          sortables.push(new window.Sortable(blockList, {
            group: 'structura-widgets',
            forceFallback: true,
            handle: '.widget-grip',
            draggable: '>fieldset',
            emptyInsertThreshold: 12,
            onMove: event => {
              const target = columns.find(item => item.id === event.to.dataset.columnId);
              return event.from === event.to || target.blocks.length < 50;
            },
            onEnd: event => {
              if (event.from === event.to && event.oldIndex === event.newIndex) return;
              const target = columns.find(item => item.id === event.to.dataset.columnId);
              const [block] = column.blocks.splice(event.oldIndex, 1);
              target.blocks.splice(event.newIndex, 0, block);
              finishDrag(block.id);
            },
          }));
        }
        rowBox.append(columnBox);
      });
      rows.append(rowBox);
    });
    if (window.Sortable) {
      sortables.push(new window.Sortable(rows, {
        handle: '.row-grip',
        forceFallback: true,
        draggable: '>fieldset',
        onEnd: event => {
          if (event.oldIndex === event.newIndex) return;
          const [row] = selectedLayout.rows.splice(event.oldIndex, 1);
          selectedLayout.rows.splice(event.newIndex, 0, row);
          finishDrag(row.id);
        },
      }));
    }
    editor.querySelector('[data-add-row]').disabled = selectedLayout.rows.length >= 50;
    if (focusId) document.getElementById('layout-' + focusId)?.focus();
  }

  const preset = select(presets.map((widths, index) => [index, widths.join('% / ') + '%']));
  editor.querySelector('[data-add-row]').before(labeled('New row columns', preset));
  editor.querySelector('[data-add-row]').addEventListener('click', () => {
    const columns = presets[Number(preset.value)].map(width => ({ id: id(), width, blocks: [] }));
    const row = { id: id(), columns };
    activeLayout().rows.push(row);
    remember();
    refresh(row.id);
  });
  refresh();
  editor.hidden = false;
})();
