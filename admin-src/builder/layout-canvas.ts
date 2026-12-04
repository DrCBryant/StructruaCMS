import { Fragment, h, render } from 'vue';

type Item = { id: string };
type Column = Item & { width: number | null; blocks: Item[] };
type Row = Item & { columns: Column[] };
const node = (item: Item) => ({ id: 'layout-' + item.id, tabindex: -1 });
const grip = (kind: string) => h('span', { class: 'layout-grip ' + kind, 'aria-hidden': 'true' }, '⠿');
const slot = () => h('div', { 'data-canvas-controls': '' });

export function renderLayoutCanvas<R extends Row>(host: HTMLElement, rows: R[], controls: {
  row(host: HTMLElement, row: R, index: number): void;
  column(host: HTMLElement, row: R, index: number): void;
  widget(host: HTMLElement, column: R['columns'][number], index: number): void;
  widgetTitle(block: R['columns'][number]['blocks'][number]): string;
  widgetList(host: HTMLElement, blockList: HTMLElement, column: R['columns'][number]): void;
}): void {
  // Sortable temporarily moves DOM nodes, so recreate the skeleton from the document order.
  render(null, host);
  render(h(Fragment, rows.map((row, rowIndex) => h('fieldset', node(row), [
    h('legend', ['Row ' + (rowIndex + 1), grip('row-grip')]),
    slot(),
    h('div', { class: 'canvas-columns', style: { gridTemplateColumns: row.columns.map(c => `minmax(6.25rem, ${c.width || 1}fr)`).join(' ') } }, row.columns.map((column, columnIndex) => h('fieldset', node(column), [
      h('legend', 'Column ' + (columnIndex + 1) + ' · ' + column.width + '%'),
      slot(),
      h('div', { 'data-column-id': column.id }, column.blocks.map(block => h('fieldset', node(block), [
        h('legend', [controls.widgetTitle(block), grip('widget-grip')]),
        slot(),
      ]))),
      slot(),
    ]))),
  ]))), host);

  rows.forEach((row, rowIndex) => {
    const rowBox = host.children[rowIndex] as HTMLElement;
    controls.row(rowBox.children[1] as HTMLElement, row, rowIndex);
    row.columns.forEach((column, columnIndex) => {
      const columnBox = rowBox.children[2].children[columnIndex] as HTMLElement;
      const blockList = columnBox.children[2] as HTMLElement;
      controls.column(columnBox.children[1] as HTMLElement, row, columnIndex);
      column.blocks.forEach((_, index) => {
        const card = blockList.children[index];
        controls.widget(card.children[1] as HTMLElement, column, index);
      });
      controls.widgetList(columnBox.children[3] as HTMLElement, blockList, column);
    });
  });
}
