(() => {
  for (const video of document.querySelectorAll('[data-external-video]')) {
    const button = video.querySelector('[data-video-load]');
    button.hidden = false;
    button.addEventListener('click', () => {
      const frame = document.createElement('iframe');
      frame.title = video.dataset.title;
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.loading = 'lazy';
      frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-presentation');
      frame.setAttribute('allow', 'autoplay; fullscreen; picture-in-picture; encrypted-media');
      frame.setAttribute('allowfullscreen', '');
      frame.src = video.dataset.source;
      button.replaceWith(frame);
    }, { once: true });
  }
})();
