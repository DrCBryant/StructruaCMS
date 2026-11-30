(() => {
  for (const slider of document.querySelectorAll('[data-slider]')) {
    const slides = Array.from(slider.querySelectorAll(':scope > [data-slide]'));
    const controls = slider.querySelector(':scope > [data-slider-controls]');
    if (slides.length < 2 || !controls) continue;
    const status = controls.querySelector('[data-slider-status]');
    let current = 0;
    function show(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach((slide, position) => { slide.hidden = position !== current; });
      status.textContent = `${current + 1} of ${slides.length}`;
    }
    controls.querySelector('[data-slider-previous]').addEventListener('click', () => show(current - 1));
    controls.querySelector('[data-slider-next]').addEventListener('click', () => show(current + 1));
    show(0);
    controls.hidden = false;
  }
})();
