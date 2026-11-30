(() => {
  for (const widget of document.querySelectorAll('[data-tabs]')) {
    const list = widget.querySelector('[data-tab-list]');
    const tabs = Array.from(list.querySelectorAll('button'));
    const panels = Array.from(widget.querySelectorAll('[data-tab-panel]'));
    const vertical = list.dataset.orientation === 'vertical';

    function activate(index, focus = false) {
      tabs.forEach((tab, position) => {
        const selected = position === index;
        tab.setAttribute('aria-selected', String(selected));
        tab.tabIndex = selected ? 0 : -1;
        panels[position].hidden = !selected;
      });
      if (focus) tabs[index].focus();
    }

    list.setAttribute('role', 'tablist');
    list.setAttribute('aria-orientation', vertical ? 'vertical' : 'horizontal');
    tabs.forEach((tab, index) => {
      const panel = panels[index];
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-controls', panel.id);
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', tab.id);
      panel.tabIndex = 0;
      panel.querySelector('[data-tab-heading]').hidden = true;
      tab.addEventListener('click', () => activate(index));
      tab.addEventListener('keydown', event => {
        const rtl = getComputedStyle(list).direction === 'rtl';
        const nextKey = vertical ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight';
        const previousKey = vertical ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft';
        let target;
        if (event.key === nextKey) target = (index + 1) % tabs.length;
        else if (event.key === previousKey) target = (index + tabs.length - 1) % tabs.length;
        else if (event.key === 'Home') target = 0;
        else if (event.key === 'End') target = tabs.length - 1;
        else return;
        event.preventDefault();
        activate(target, true);
      });
    });
    activate(Number(widget.dataset.initial));
    list.hidden = false;
  }
})();
