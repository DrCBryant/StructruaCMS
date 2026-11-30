(() => {
  if (typeof HTMLDialogElement === 'undefined' || typeof HTMLDialogElement.prototype.showModal !== 'function') return;
  const dialog = document.createElement('dialog');
  dialog.className = 'image-lightbox';
  dialog.setAttribute('aria-label', 'Full-size image');

  const close = document.createElement('button');
  close.type = 'button';
  close.textContent = 'Close image';
  const figure = document.createElement('figure');
  const image = document.createElement('img');
  image.referrerPolicy = 'no-referrer';
  const caption = document.createElement('figcaption');
  figure.append(image, caption);
  dialog.append(close, figure);
  document.body.append(dialog);

  let opener;
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    image.removeAttribute('src');
    opener?.focus();
  });
  document.addEventListener('click', event => {
    const link = event.target.closest('a[data-image-lightbox]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey
      || event.ctrlKey || event.shiftKey || event.altKey || dialog.open) return;
    const thumbnail = link.querySelector('img');
    if (!thumbnail) return;
    event.preventDefault();
    opener = link;
    image.alt = thumbnail.alt;
    image.src = link.href;
    caption.textContent = link.closest('figure')?.querySelector('figcaption')?.textContent ?? '';
    caption.hidden = caption.textContent === '';
    dialog.showModal();
    close.focus();
  });
})();
