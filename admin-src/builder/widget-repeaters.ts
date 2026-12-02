import { h, render } from 'vue';

type Attributes = Record<string, unknown>;
type Repeater = { label: string; default: Attributes[]; maxItems: number };

export function createWidgetRepeaters(commit: (focusId: string) => void) {
  const hosts: HTMLElement[] = [];
  function action(label: string, apply: () => string, disabled = false) {
    return h('button', { type: 'button', disabled, onClick: () => commit(apply()) }, label);
  }

  return {
    mount(attributes: Attributes, key: string, field: Repeater, focusId: string,
      renderFields: (host: HTMLElement, item: Attributes, itemId: string) => void) {
      const items = (attributes[key] ?? structuredClone(field.default)) as Attributes[];
      const itemId = (index: number) => focusId + '-repeater-' + key + '-' + index;
      const host = document.createElement('div');
      const entries = items.map((item, index) => {
        if (Array.isArray(item)) items[index] = { ...item };
        const move = (to: number) => {
          items.splice(to, 0, items.splice(index, 1)[0]);
          return itemId(to);
        };
        return h('fieldset', { id: 'layout-' + itemId(index), tabindex: -1 }, [
          h('legend', 'Item ' + (index + 1)),
          h('div', { 'data-repeater-fields': '' }),
          action('Move item up', () => move(index - 1), index === 0),
          action('Move item down', () => move(index + 1), index === items.length - 1),
          action('Remove item', () => {
            items.splice(index, 1);
            return items.length === 0 ? focusId : itemId(Math.min(index, items.length - 1));
          }),
        ]);
      });
      if (items.length > 0 && attributes[key] === undefined) attributes[key] = items;
      render(h('fieldset', [
        h('legend', field.label),
        ...entries,
        action('Add item', () => {
          attributes[key] = items;
          return itemId(items.push({}) - 1);
        }, items.length >= field.maxItems),
      ]), host);
      hosts.push(host);
      const fields = host.querySelectorAll<HTMLElement>('[data-repeater-fields]');
      fields.forEach((fieldsHost, index) => renderFields(fieldsHost, items[index], itemId(index)));
      return host;
    },
    clear() {
      for (const host of hosts.splice(0).reverse()) render(null, host);
    },
  };
}
