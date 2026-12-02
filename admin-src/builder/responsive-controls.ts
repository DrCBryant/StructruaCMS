import { h, render } from 'vue';

const visibilityOptions = [
  ['', 'Show everywhere'], ['phone', 'Hide on phone'],
  ['tablet', 'Hide on tablet'], ['desktop', 'Hide on desktop'],
] as const;
const surfaceOptions = [['', 'Default'], ['panel', 'Panel'], ['outline', 'Outline']] as const;
export type Surface = 'panel' | 'outline';
const stackingOptions = [['phone', 'Phone'], ['tablet', 'Tablet'], ['never', 'Never']] as const;

export function createResponsiveControls(commit: () => void) {
  const hosts: HTMLElement[] = [];

  function control<T extends string>(label: string, options: ReadonlyArray<readonly [T, string]>,
    value: T, update: (value: T) => void): HTMLElement {
    const host = document.createElement('div');
    render(h('label', [
      label,
      h('select', {
        value,
        onChange: (event: Event) => {
          const selected = (event.currentTarget as HTMLSelectElement).value;
          const option = options.find(([key]) => key === selected);
          if (!option) return;
          update(option[0]);
          commit();
        },
      }, options.map(([key, text]) => h('option', { value: key }, text))),
    ]), host);
    hosts.push(host);
    return host;
  }

  return {
    visibility(node: { hiddenOn?: 'phone' | 'tablet' | 'desktop' }) {
      return control('Device visibility', visibilityOptions, node.hiddenOn ?? '', value => {
        if (value === '') delete node.hiddenOn;
        else node.hiddenOn = value;
      });
    },
    surface(node: { surface?: Surface }) {
      return control('Design surface', surfaceOptions, node.surface ?? '', value => {
        if (value === '') delete node.surface;
        else node.surface = value;
      });
    },
    stacking(row: { stackAt?: 'phone' | 'tablet' | 'never' }) {
      return control('Stack columns at', stackingOptions, row.stackAt ?? 'phone', value => { row.stackAt = value; });
    },
    clear() {
      for (const host of hosts.splice(0)) render(null, host);
    },
  };
}
