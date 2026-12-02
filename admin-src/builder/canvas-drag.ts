type NodeWithId = { id: string };
type Column = NodeWithId & { blocks: NodeWithId[] };
type DragEvent = { from: HTMLElement; to: HTMLElement; oldIndex?: number; newIndex?: number };
type Options = {
  group?: string;
  forceFallback: boolean;
  handle: string;
  draggable: string;
  emptyInsertThreshold?: number;
  onMove?: (event: DragEvent) => boolean;
  onEnd: (event: DragEvent) => void;
};
type SortableConstructor = new (host: HTMLElement, options: Options) => { destroy(): void };

export function createCanvasDrag(Sortable: SortableConstructor | undefined,
  commit: (id: string) => void, restore: () => void) {
  const instances: { destroy(): void }[] = [];

  function move(event: DragEvent, from: NodeWithId[], to: NodeWithId[]): void {
    const { oldIndex, newIndex } = event;
    const sameList = from === to;
    if (sameList && oldIndex === newIndex) return;
    if (oldIndex === undefined || newIndex === undefined || !Number.isInteger(oldIndex) || !Number.isInteger(newIndex)
      || oldIndex < 0 || oldIndex >= from.length || newIndex < 0 || newIndex > to.length - Number(sameList)) {
      queueMicrotask(restore);
      return;
    }
    const [node] = from.splice(oldIndex, 1);
    to.splice(newIndex, 0, node);
    commit(node.id);
  }

  return {
    widgets(host: HTMLElement, column: Column, columns: Column[]) {
      if (!Sortable) return;
      const target = (event: DragEvent) => columns.find(item => item.id === event.to.dataset.columnId);
      instances.push(new Sortable(host, {
        group: 'structura-widgets', forceFallback: true, handle: '.widget-grip',
        draggable: '>fieldset', emptyInsertThreshold: 12,
        onMove: event => event.from === event.to || (target(event)?.blocks.length ?? 50) < 50,
        onEnd: event => {
          const destination = target(event);
          if (!destination || (destination !== column && destination.blocks.length >= 50)) {
            queueMicrotask(restore);
            return;
          }
          move(event, column.blocks, destination.blocks);
        },
      }));
    },
    rows(host: HTMLElement, rows: NodeWithId[]) {
      if (!Sortable) return;
      instances.push(new Sortable(host, {
        handle: '.row-grip', forceFallback: true, draggable: '>fieldset',
        onEnd: event => move(event, rows, rows),
      }));
    },
    clear() {
      for (const instance of instances.splice(0)) instance.destroy();
    },
  };
}
