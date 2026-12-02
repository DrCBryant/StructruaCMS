import { h, ref, render } from 'vue';

type Layout = { rows: unknown[] };
type Option = { value: string; label: string };

function isLayout(value: unknown): value is Layout {
  return typeof value === 'object' && value !== null && 'rows' in value && Array.isArray(value.rows);
}

export function createEmbeddedFields(snapshot: () => string, commit: (focusId: string) => void) {
  const hosts: HTMLElement[] = [];
  return {
    mount(attributes: Record<string, unknown>, key: string, field: { label: string; default: Layout },
      focusId: string, options: Option[], open?: (layout: Layout) => void) {
      const host = document.createElement('div');
      const current = (attributes[key] ?? structuredClone(field.default)) as Layout;
      const selected = ref(options[0]?.value ?? '');
      const pending = ref(false);
      const status = ref('');

      function replace(layout: Layout): void {
        attributes[key] = layout;
        commit(focusId);
      }

      async function copy(): Promise<void> {
        const before = snapshot();
        pending.value = true;
        status.value = '';
        try {
          const source = new URL('./index.php', location.href);
          source.searchParams.set('route', 'layouts');
          source.searchParams.set('load', selected.value);
          const response = await fetch(source);
          const result = await response.json() as { layout?: unknown; error?: string };
          if (!response.ok || !isLayout(result.layout)) throw new Error(result.error || 'The layout is unavailable.');
          if (!host.isConnected) return;
          if (snapshot() !== before) throw new Error('The layout changed. Try again.');
          replace(result.layout);
        } catch (error) {
          status.value = error instanceof Error && !(error instanceof SyntaxError) ? error.message : 'The layout is unavailable.';
        } finally {
          pending.value = false;
        }
      }

      render(h({
        setup: () => () => h('fieldset', [
          h('legend', field.label),
          h('p', current.rows.length + ' embedded rows'),
          ...(options.length === 0 ? [] : [
            h('label', ['Reusable layout to embed', h('select', {
              value: selected.value,
              onChange: (event: Event) => { selected.value = (event.currentTarget as HTMLSelectElement).value; },
            }, options.map(option => h('option', { value: option.value }, option.label)))]),
            h('button', { type: 'button', disabled: pending.value, onClick: copy }, 'Copy reusable layout'),
          ]),
          ...(open ? [h('button', { type: 'button', onClick: () => open(current) }, 'Edit embedded layout')] : []),
          h('button', { type: 'button', disabled: current.rows.length === 0, onClick: () => replace({ rows: [] }) }, 'Clear embedded layout'),
          h('span', { role: 'status' }, status.value),
        ]),
      }), host);
      hosts.push(host);
      return host;
    },
    clear() {
      for (const host of hosts.splice(0)) render(null, host);
    },
  };
}
