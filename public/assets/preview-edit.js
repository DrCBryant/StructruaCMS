document.addEventListener('click', event => {
  const button = event.target instanceof Element ? event.target.closest('button[data-preview-edit]') : null;
  if (!button || window.parent === window) return;
  window.parent.postMessage({ type: 'structura:edit-widget', id: button.dataset.previewEdit }, '*');
});
