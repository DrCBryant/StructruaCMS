import { createApp, h, nextTick, shallowRef } from 'vue';
import { LayoutHistory } from './history';

export function createBuilderHistory(host: HTMLElement, initial: string, restore: (snapshot: string) => void) {
  const history = new LayoutHistory(initial);
  const revision = shallowRef(0);

  function step(direction: -1 | 1): void {
    const snapshot = history.step(direction);
    if (snapshot === null) return;
    revision.value++;
    restore(snapshot);
    void nextTick(() => {
      const preferred = host.querySelector<HTMLButtonElement>(direction < 0 ? '[data-undo]' : '[data-redo]');
      const alternative = host.querySelector<HTMLButtonElement>(direction < 0 ? '[data-redo]' : '[data-undo]');
      (preferred?.disabled ? alternative : preferred)?.focus();
    });
  }

  createApp({
    setup() {
      return () => {
        void revision.value;
        return [
          h('button', { type: 'button', 'data-undo': '', disabled: !history.canUndo, onClick: () => step(-1) }, 'Undo layout change'),
          h('button', { type: 'button', 'data-redo': '', disabled: !history.canRedo, onClick: () => step(1) }, 'Redo layout change'),
        ];
      };
    },
  }).mount(host);

  return {
    record(snapshot: string, field: Element | null = null): void {
      history.record(snapshot, field);
      revision.value++;
    },
    breakGroup(): void { history.breakGroup(); },
  };
}

export { createBuilderAutosave } from './autosave';
export { createLivePreview } from './live-preview';
export { createCanvasNavigation } from './canvas-navigation';
export { createResponsiveControls } from './responsive-controls';
export { createStructureControls } from './structure-controls';
export { createWidgetInserters } from './widget-inserter';
export { createCanvasDrag } from './canvas-drag';
export { createWidgetFields } from './widget-fields';
export { createWidgetRepeaters } from './widget-repeaters';
export { createEmbeddedFields } from './embedded-fields';
export { renderLayoutCanvas } from './layout-canvas';
export { createVisualEditors } from './visual-editors';
