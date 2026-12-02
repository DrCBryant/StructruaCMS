import { h, render, type VNode } from 'vue';

type Widget = { id: string; type: string };
type WidgetColumn = { id: string; blocks: Widget[] };
type Column = WidgetColumn & { width: number | null; phoneWidth?: number; tabletWidth?: number };
type Row = { id: string; columns: Column[] };

export function createStructureControls(id: () => string, commit: (focus?: string) => void,
  editWidth: (field: HTMLInputElement) => void, isDisabled: (type: string) => boolean) {
  const hosts: HTMLElement[] = [];

  function mount(children: VNode[]): HTMLElement {
    const host = document.createElement('div');
    render(h('div', { class: 'actions' }, children), host);
    hosts.push(host);
    return host;
  }

  function action(label: string, apply: () => string | undefined, disabled = false): VNode {
    return h('button', { type: 'button', disabled, onClick: () => commit(apply()) }, label);
  }

  return {
    row<T extends Row>(rows: T[], index: number, copyRow: (row: T) => T) {
      const row = rows[index];
      const move = (to: number) => {
        rows.splice(index, 1);
        rows.splice(to, 0, row);
        return row.id;
      };
      return mount([
        action('Move row up', () => move(index - 1), index === 0),
        action('Move row down', () => move(index + 1), index === rows.length - 1),
        action('Duplicate row', () => {
          const copy = copyRow(row);
          rows.splice(index + 1, 0, copy);
          return copy.id;
        }, rows.length >= 50 || row.columns.some(column => column.blocks.some(block => isDisabled(block.type)))),
        action('Add column', () => {
          const column = { id: id(), width: 1, blocks: [] };
          const count = row.columns.push(column);
          row.columns.forEach((item, position) => {
            item.width = Math.floor(100 / count) + Number(position < 100 % count);
          });
          return column.id;
        }, row.columns.length >= 12),
        action('Remove empty row', () => {
          rows.splice(index, 1);
          return undefined;
        }, row.columns.some(column => column.blocks.length > 0)),
      ]);
    },
    column(row: Row, index: number) {
      const column = row.columns[index];
      const controls = [h('label', ['Width (%)', h('input', {
        type: 'number', required: true, min: 1, max: 100, value: column.width,
        onInput: (event: Event) => {
          const input = event.currentTarget as HTMLInputElement;
          column.width = Number.isInteger(input.valueAsNumber) ? input.valueAsNumber : null;
          editWidth(input);
        },
      })])];
      for (const [key, label] of [['phoneWidth', 'Phone column weight'], ['tabletWidth', 'Tablet column weight']] as const) {
        controls.push(h('label', [label, h('input', {
          type: 'number', min: 1, max: 100, step: 1, value: column[key], placeholder: 'Use base width',
          onInput: (event: Event) => {
            const input = event.currentTarget as HTMLInputElement;
            if (input.value === '') delete column[key];
            else column[key] = input.valueAsNumber;
            editWidth(input);
          },
        })]));
      }
      if (row.columns.length > 1) {
        controls.push(action('Remove empty column', () => {
          row.columns.splice(index, 1);
          const first = row.columns[0];
          first.width = (first.width ?? 0) + (column.width ?? 0);
          return row.id;
        }, column.blocks.length > 0));
      }
      return mount(controls);
    },
    widget(columns: WidgetColumn[], column: WidgetColumn, index: number) {
      const block = column.blocks[index];
      let destination = column.id;
      const move = (to: number) => {
        column.blocks.splice(index, 1);
        column.blocks.splice(to, 0, block);
        return block.id;
      };
      return mount([
        action('Move widget up', () => move(index - 1), index === 0),
        action('Move widget down', () => move(index + 1), index === column.blocks.length - 1),
        h('label', ['Destination column', h('select', {
          value: destination,
          onChange: (event: Event) => { destination = (event.currentTarget as HTMLSelectElement).value; },
        }, columns.map((target, position) => h('option', { value: target.id }, 'Column ' + (position + 1))))]),
        action('Move widget to column', () => {
          const target = columns.find(item => item.id === destination);
          if (target && target !== column && target.blocks.length < 50) {
            column.blocks.splice(index, 1);
            target.blocks.push(block);
          }
          return block.id;
        }),
        action('Duplicate widget', () => {
          const copy = { ...structuredClone(block), id: id() };
          column.blocks.splice(index + 1, 0, copy);
          return copy.id;
        }, column.blocks.length >= 50 || isDisabled(block.type)),
        action('Remove widget', () => {
          column.blocks.splice(index, 1);
          return column.id;
        }),
      ]);
    },
    clear() {
      for (const host of hosts.splice(0)) render(null, host);
    },
  };
}
