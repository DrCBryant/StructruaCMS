import { h, render } from 'vue';

type Field = {
  type: 'text' | 'textarea' | 'select' | 'number' | 'url' | 'site-path' | 'image-url' | 'media-file'
    | 'language-tag' | 'audio-url' | 'video-url' | 'osm-embed' | 'google-map-embed'; label: string; default: string | number; options?: (string | number)[];
  optionLabels?: Record<string, string>; min?: number; max?: number; maxLength?: number; altField?: string;
};
type Media = { kind: string; url: string; title: string; alt: string; mime: string };
type Control = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
const mediaKinds: Record<string, string> = { 'image-url': 'image', 'media-file': 'document', 'audio-url': 'audio', 'video-url': 'video' };
const urlTypes = new Set([...Object.keys(mediaKinds), 'url', 'site-path', 'osm-embed', 'google-map-embed']);

export function createWidgetFields(media: Media[], remember: (field?: Element) => void, sync: () => void) {
  const hosts: HTMLElement[] = [];
  function append(card: HTMLElement, label: string, control: ReturnType<typeof h>): Control {
    const host = document.createElement('div');
    render(h('label', [label, control]), host);
    hosts.push(host);
    card.append(host);
    return host.querySelector<Control>('input, select, textarea')!;
  }

  return {
    append(card: HTMLElement, attributes: Record<string, unknown>, key: string, field: Field,
      controls: Map<string, Control>, onDependencyChange: () => void) {
      const value = attributes[key] ?? field.default;
      const options = field.options ?? [];
      const isNumber = field.type === 'number';
      const onInput = (event: Event) => {
        const input = event.currentTarget as Control;
        attributes[key] = isNumber && input.value !== '' ? Number(input.value) : input.value;
        remember(input);
        sync();
      };
      const control = field.type === 'select'
        ? h('select', {
          value, 'aria-label': field.optionLabels ? field.label : undefined,
          onChange: (event: Event) => {
            attributes[key] = options[(event.currentTarget as HTMLSelectElement).selectedIndex];
            remember();
            onDependencyChange();
          },
        }, options.map(option => h('option', { value: option }, field.optionLabels?.[option] ?? String(option))))
        : h(field.type === 'textarea' ? 'textarea' : 'input', {
          value, onInput,
          ...(isNumber ? { type: 'number', min: field.min, max: field.max, step: 1, required: true }
            : { maxlength: field.maxLength, inputmode: urlTypes.has(field.type) ? 'url' : undefined }),
        });
      const input = append(card, field.label, control);
      controls.set(key, input);
      const kind = Object.hasOwn(mediaKinds, field.type) ? mediaKinds[field.type] : undefined;
      const compatible = kind ? media.filter(asset => asset.kind === kind) : [];
      if (compatible.length === 0) return;
      const picker = append(card, 'Choose from Media', h('select', {
        value: compatible.some(asset => asset.url === input.value) ? input.value : '',
        onChange: (event: Event) => {
          const asset = compatible.find(item => item.url === (event.currentTarget as HTMLSelectElement).value);
          if (!asset) return;
          input.value = asset.url;
          attributes[key] = asset.url;
          const mime = field.type === 'video-url' ? controls.get('mime') : undefined;
          if (mime) mime.value = attributes.mime = asset.mime;
          const alt = field.altField ? controls.get(field.altField) : undefined;
          if (alt && field.altField && alt.value.trim() === '') alt.value = attributes[field.altField] = asset.alt;
          remember();
          sync();
        },
      }, [h('option', { value: '' }, 'Choose an uploaded file'),
        ...compatible.map(asset => h('option', { value: asset.url }, asset.title))]));
      input.addEventListener('input', () => {
        picker.value = compatible.some(asset => asset.url === input.value) ? input.value : '';
      });
    },
    clear() {
      for (const host of hosts.splice(0)) render(null, host);
    },
  };
}
