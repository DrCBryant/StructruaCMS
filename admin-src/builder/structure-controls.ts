import { h, render, type VNode } from 'vue';

type Widget = { id: string; type: string };
type WidgetColumn = { id: string; blocks: Widget[] };
type Column = WidgetColumn & { width: number | null; phoneWidth?: number; tabletWidth?: number; phoneOrder?: number; tabletOrder?: number };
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
        for (const [key, label] of [['phoneOrder', 'Phone visual order'], ['tabletOrder', 'Tablet visual order']] as const) {
          controls.push(h('label', [label, h('input', {
            type: 'number', min: 1, max: 12, step: 1, value: column[key], placeholder: String(index + 1),
            onInput: (event: Event) => {
              const input = event.currentTarget as HTMLInputElement;
              if (input.value === '') delete column[key];
              else column[key] = input.valueAsNumber;
              editWidth(input);
            },
          })]));
        }
      }
      const next = row.columns[index + 1];
      if (next) {
        const resizeId = column.id + '-resize';
        const pairWidth = () => (column.width ?? 0) + (next.width ?? 0);
        const canResize = () => row.columns.every(item => item.width !== null && item.width >= 1)
          && row.columns.reduce((total, item) => total + (item.width ?? 0), 0) === 100;
        const updateRange = (event: Event) => {
          const input = event.currentTarget as HTMLInputElement;
          input.max = String(Math.max(1, pairWidth() - 1));
          input.value = String(column.width ?? 1);
        };
        controls.push(h('label', ['Resize columns ' + (index + 1) + ' and ' + (index + 2), h('input', {
          id: 'layout-' + resizeId, type: 'range', min: 1, max: Math.max(1, pairWidth() - 1), value: column.width ?? 1,
          onFocus: updateRange, onPointerdown: updateRange,
          onChange: (event: Event) => {
            const input = event.currentTarget as HTMLInputElement;
            if (!canResize()) {
              updateRange(event);
              input.setCustomValidity('Set valid column widths totaling 100% before resizing.');
              input.reportValidity();
              input.setCustomValidity('');
              return;
            }
            const total = pairWidth();
            column.width = Math.max(1, Math.min(total - 1, input.valueAsNumber));
            next.width = total - column.width;
            commit(resizeId);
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
