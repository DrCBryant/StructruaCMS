(() => {
  for (const map of document.querySelectorAll('[data-google-map]')) {
    const button = map.querySelector('[data-map-load]');
    button.hidden = false;
    button.addEventListener('click', () => {
      const frame = document.createElement('iframe');
      frame.title = map.dataset.title;
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.loading = 'lazy';
      frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-presentation');
      frame.setAttribute('allowfullscreen', '');
      frame.src = map.dataset.source;
      button.replaceWith(frame);
    }, { once: true });
  }
})();
