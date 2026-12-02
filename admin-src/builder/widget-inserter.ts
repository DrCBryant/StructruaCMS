import { computed, h, ref, render } from 'vue';

type Definition = {
  title: string; category: string; description?: string; version: number; favorite?: boolean;
};
type Widget = { id: string; type: string; version: number; attributes: unknown };
type Preset = { id: string; title: string };

export function createWidgetInserters(id: () => string, commit: (id: string) => void) {
  const hosts: HTMLElement[] = [];

  return {
    mount(blocks: Widget[], available: [string, Definition][], presets: Preset[]) {
      const host = document.createElement('div');
      host.className = 'widget-inserter';
      const search = ref('');
      const favorites = ref(false);
      const selected = ref('');
      const picker = ref<HTMLSelectElement | null>(null);
      const preset = ref(presets[0]?.id ?? '');
      const pending = ref(false);
      const error = ref('');
      const full = blocks.length >= 50;
      const groups = computed(() => {
        const terms = search.value.toLowerCase().trim().split(/\s+/);
        const result = new Map<string, [string, Definition][]>();
        for (const [type, widget] of available) {
          const text = [type, widget.title, widget.category, widget.description].join(' ').toLowerCase();
          if ((favorites.value && !widget.favorite) || !terms.every(term => text.includes(term))) continue;
          const items = result.get(widget.category) ?? [];
          items.push([type, widget]);
          result.set(widget.category, items);
        }
        return result;
      });
      const choices = computed(() => Array.from(groups.value.values()).flat());
      const choice = computed(() => choices.value.find(([type]) => type === selected.value) ?? choices.value[0]);

      function insert(block: Omit<Widget, 'id'>): void {
        if (!host.isConnected || blocks.length >= 50) return;
        const widget = { ...block, id: id() };
        blocks.push(widget);
        commit(widget.id);
      }

      async function insertPreset(): Promise<void> {
        pending.value = true;
        error.value = '';
        try {
          const endpoint = new URL('./index.php', location.href);
          endpoint.searchParams.set('route', 'block-presets');
          endpoint.searchParams.set('load', preset.value);
          const response = await fetch(endpoint);
          const result = await response.json() as { block?: Widget; error?: string };
          const block = result.block;
          if (!response.ok || !block) throw new Error(result.error || 'Preset unavailable.');
          if (!available.some(([type, widget]) => type === block.type && widget.version === block.version)) {
            throw new Error('This widget cannot be inserted.');
          }
          insert(block);
        } catch (failure) {
          error.value = failure instanceof Error && !(failure instanceof SyntaxError) ? failure.message : 'Preset unavailable.';
        } finally {
          pending.value = false;
        }
      }

      render(h({
        setup: () => () => [
          h('label', ['Find a widget', h('input', {
            type: 'search', value: search.value,
            onInput: (event: Event) => { search.value = (event.currentTarget as HTMLInputElement).value; },
            onKeydown: (event: KeyboardEvent) => {
              if (event.key !== 'Enter') return;
              event.preventDefault();
              if (!picker.value?.disabled) picker.value?.focus();
            },
          })]),
          h('label', ['Favorites only', h('input', {
            type: 'checkbox', checked: favorites.value,
            onChange: (event: Event) => { favorites.value = (event.currentTarget as HTMLInputElement).checked; },
          })]),
          h('label', ['Widget', h('select', {
            ref: picker, value: choice.value?.[0] ?? '', disabled: full || !choice.value,
            onChange: (event: Event) => { selected.value = (event.currentTarget as HTMLSelectElement).value; },
          }, Array.from(groups.value, ([category, items]) => h('optgroup', { label: category, key: category },
            items.map(([type, widget]) => h('option', { key: type, value: type }, widget.title))))) ]),
          h('p', { role: 'status' }, error.value || (full ? 'This column is full.' : !choice.value ? 'No matching widgets.' : '')),
          h('button', {
            type: 'button', disabled: full || !choice.value, onClick: () => {
              if (!choice.value) return;
              const [type, definition] = choice.value;
              insert({ type, version: definition.version, attributes: {} });
            },
          }, 'Add widget'),
          ...(presets.length === 0 ? [] : [
            h('label', ['Block preset', h('select', {
              value: preset.value,
              onChange: (event: Event) => { preset.value = (event.currentTarget as HTMLSelectElement).value; },
            }, presets.map(item => h('option', { value: item.id }, item.title)))]),
            h('button', { type: 'button', disabled: full || pending.value, onClick: insertPreset }, 'Insert preset'),
          ]),
        ],
      }), host);
      hosts.push(host);
      return host;
    },
    clear() {
      for (const host of hosts.splice(0)) render(null, host);
    },
  };
}
