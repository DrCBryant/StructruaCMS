import { createApp, h, nextTick, shallowRef } from 'vue';

type Canvas = { rows: unknown[] };

export function createCanvasNavigation<T extends Canvas>(host: HTMLElement, maxDepth: number, refresh: () => void) {
  const parents = shallowRef<T[]>([]);
  let root: T | undefined;
  let canvas: T | undefined;

  function current(page: T): T {
    if (root !== page) {
      root = page;
      canvas = page;
      parents.value = [];
    }
    return canvas ?? page;
  }

  function enter(page: T, child: T): void {
    const parent = current(page);
    if (parents.value.length >= maxDepth) return;
    parents.value = [...parents.value, parent];
    canvas = child;
    refresh();
    void nextTick(() => host.querySelector('button')?.focus());
  }

  function back(): void {
    canvas = parents.value.at(-1);
    parents.value = parents.value.slice(0, -1);
    refresh();
    void nextTick(() => (host.querySelector('button') ?? host.closest('section')?.querySelector<HTMLElement>('[data-add-row]'))?.focus());
  }

  createApp({
    setup: () => () => parents.value.length === 0 ? null : h('button', {
      type: 'button', onClick: back,
    }, parents.value.length === 1 ? 'Back to page layout' : 'Back to parent layout'),
  }).mount(host);

  function show(page: T, trail: T[]): void {
    root = page;
    canvas = trail.at(-1) ?? page;
    parents.value = trail.length ? [page, ...trail.slice(0, -1)] : [];
  }

  return { current, enter, show, get depth() { return parents.value.length; } };
}
