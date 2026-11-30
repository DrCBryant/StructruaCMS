(() => {
  const tree = document.querySelector('[data-page-tree]');
  if (!tree || !window.Sortable) return;
  const editForm = document.querySelector('.workspace > section.panel > form');
  const layoutEditor = editForm?.querySelector('#layout-editor');
  const snapshotFields = () => editForm ? [...editForm.elements]
    .filter((field) => field.name && !['csrf', 'version', 'layout'].includes(field.name)
      && !layoutEditor?.contains(field))
    .map((field) => [field.name, field.type === 'checkbox' ? field.checked : field.value]) : [];
  const initialFields = JSON.stringify(snapshotFields());
  let fieldsEdited = false;
  for (const eventName of ['input', 'change']) {
    editForm?.addEventListener(eventName, (event) => {
      if (!layoutEditor?.contains(event.target)) {
        fieldsEdited = JSON.stringify(snapshotFields()) !== initialFields;
      }
    });
  }
  const hasUnsavedChanges = () => {
    if (!editForm) return false;
    if (fieldsEdited) return true;
    const status = editForm.querySelector('[data-layout-status]')?.textContent.trim();
    return Boolean(status && status !== 'Layout saved to draft');
  };
  const confirmReload = () => !hasUnsavedChanges()
    || window.confirm('Changing page order reloads this editor and discards unsaved changes. Continue?');

  document.addEventListener('submit', (event) => {
    if (event.target.matches('form[data-page-move]') && !confirmReload()) event.preventDefault();
  }, true);

  for (const list of tree.querySelectorAll('[data-page-list]')) {
    new Sortable(list, {
      animation: 120,
      forceFallback: true,
      group: { name: 'structura-page-tree', pull: false, put: false },
      handle: '.page-drag-handle',
      draggable: '>li[data-page-id]',
      onMove: (event) => event.from === event.to,
      onEnd: ({ item, oldIndex, newIndex }) => {
        if (oldIndex === newIndex) return;
        if (!confirmReload()) {
          item.remove();
          list.insertBefore(item, list.children[oldIndex] || null);
          return;
        }
        const order = [...list.children]
          .filter((item) => item.matches('li[data-page-id]'))
          .map((item) => item.dataset.pageId);
        const versions = {};
        for (const item of tree.querySelectorAll('li[data-page-id]')) {
          versions[item.dataset.pageId] = Number(item.dataset.pageVersion);
        }
        const form = document.createElement('form');
        form.method = 'post';
        form.action = tree.dataset.adminUrl;
        for (const [name, value] of Object.entries({
          csrf: tree.dataset.csrf,
          action: 'reorder-pages',
          parent: list.dataset.parentId,
          order: JSON.stringify(order),
          versions: JSON.stringify(versions),
        })) {
          const input = document.createElement('input');
          input.type = 'hidden';
          input.name = name;
          input.value = value;
          form.append(input);
        }
        tree.querySelector('[data-tree-status]').textContent = 'Saving page order…';
        document.body.append(form);
        form.submit();
      },
    });
  }
})();
