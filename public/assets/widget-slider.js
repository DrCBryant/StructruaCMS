(() => {
  for (const slider of document.querySelectorAll('[data-slider]')) {
    const slides = Array.from(slider.querySelectorAll(':scope > [data-slide]'));
    const controls = slider.querySelector(':scope > [data-slider-controls]');
    if (slides.length < 2 || !controls) continue;
    const status = controls.querySelector('[data-slider-status]');
    const rotation = controls.querySelector('[data-slider-rotation]');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let running = Boolean(rotation) && !reducedMotion.matches;
    let hovering = false;
    let timer = null;
    let current = 0;
    function show(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach((slide, position) => { slide.hidden = position !== current; });
      status.textContent = `${current + 1} of ${slides.length}`;
    }
    function schedule() {
      clearInterval(timer);
      timer = null;
      if (rotation) rotation.textContent = running ? 'Stop automatic rotation' : 'Start automatic rotation';
      status.setAttribute('aria-live', running ? 'off' : 'polite');
      if (running && !hovering && !document.hidden) {
        timer = setInterval(() => show(current + 1), Number(slider.dataset.interval) * 1000);
      }
    }
    function stop() {
      running = false;
      schedule();
    }
    controls.querySelector('[data-slider-previous]').addEventListener('click', () => { stop(); show(current - 1); });
    controls.querySelector('[data-slider-next]').addEventListener('click', () => { stop(); show(current + 1); });
    if (rotation) {
      let pointerRunning = null;
      rotation.addEventListener('pointerdown', () => { pointerRunning = running; });
      rotation.addEventListener('pointercancel', () => { pointerRunning = null; });
      rotation.addEventListener('click', event => {
        running = event.detail > 0 && pointerRunning !== null ? !pointerRunning : !running;
        pointerRunning = null;
        schedule();
      });
      slider.addEventListener('focusin', stop);
      slider.addEventListener('mouseenter', () => { hovering = true; schedule(); });
      slider.addEventListener('mouseleave', () => { hovering = false; schedule(); });
      document.addEventListener('visibilitychange', schedule);
      reducedMotion.addEventListener('change', event => { if (event.matches) stop(); });
    }
    show(0);
    controls.hidden = false;
    schedule();
  }
})();
