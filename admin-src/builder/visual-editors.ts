import { h, ref, render } from 'vue';
import type { mountRichEditor } from './rich-editor';
import { isTextColor, validManagedMediaSource, type TextBlock } from './rich-content';

type RichModule = { mountRichEditor: typeof mountRichEditor };
type Images = Parameters<typeof mountRichEditor>[3];

function known(value: unknown, keys: string[]): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    && Object.keys(value).every(key => keys.includes(key));
}

function segmentsKnown(value: unknown): boolean {
  return Array.isArray(value) && value.every(segment =>
    known(segment, ['text', 'format', 'link', 'image', 'alt', 'underline', 'strike', 'color', 'audio', 'video'])
    && [segment.underline, segment.strike].every(flag => flag === undefined || flag === 'yes' || flag === 'no')
    && (segment.color === undefined || segment.color === 'default' || isTextColor(segment.color))
    && (!(segment.audio || segment.video) || (validManagedMediaSource(segment.audio || segment.video)
      && !(segment.audio && segment.video) && !segment.image && !segment.text && !segment.link && !segment.alt
      && (segment.format ?? 'normal') === 'normal' && segment.underline !== 'yes' && segment.strike !== 'yes' && !isTextColor(segment.color)))
    && (!segment.image || (segment.underline !== 'yes' && segment.strike !== 'yes' && !isTextColor(segment.color))));
}

function alignmentKnown(value: unknown): boolean {
  return value === undefined || value === 'start' || value === 'center' || value === 'end';
}

function canEdit(value: unknown): value is TextBlock[] {
  return Array.isArray(value) && value.every(item => {
    if (!known(item, ['type', 'segments', 'rows', 'align']) || !segmentsKnown(item.segments ?? [])) return false;
    if (!alignmentKnown(item.align)) return false;
    const rows = item.rows ?? [];
    return Array.isArray(rows) && ((item.type ?? 'paragraph') === 'table' || rows.length === 0)
      && rows.every(row => known(row, ['cells']) && Array.isArray(row.cells ?? [])
        && ((row.cells ?? []) as unknown[]).every(cell =>
          known(cell, ['header', 'segments', 'align', 'colspan', 'rowspan', 'paragraphs'])
          && alignmentKnown(cell.align) && segmentsKnown(cell.segments ?? [])
          && Array.isArray(cell.paragraphs ?? []) && ((cell.paragraphs ?? []) as unknown[]).every(item =>
            known(item, ['align', 'segments']) && alignmentKnown(item.align) && segmentsKnown(item.segments ?? []))));
  });
}

export function createVisualEditors(load: () => Promise<RichModule>, images: Images,
  remember: (field: Element) => void, sync: () => void, media: NonNullable<Parameters<typeof mountRichEditor>[4]>) {
  const controls: { host: HTMLElement; destroy: () => void }[] = [];

  return {
    mount(attributes: Record<string, unknown>, structured: HTMLElement, close: () => void) {
      const host = document.createElement('div');
      const visual = ref<HTMLElement | null>(null);
      const pending = ref(false);
      const active = ref(false);
      const status = ref('');
      let editor: ReturnType<typeof mountRichEditor> | undefined;
      let disposed = false;

      async function toggle(): Promise<void> {
        if (active.value) { close(); return; }
        const content = attributes.blocks ?? [];
        if (!canEdit(content)) {
          status.value = 'This content cannot yet be edited visually. Use the structured controls.';
          return;
        }
        const before = JSON.stringify(content);
        pending.value = true;
        try {
          const { mountRichEditor } = await load();
          const surface = visual.value;
          if (disposed || !host.isConnected || !surface) return;
          if (JSON.stringify(attributes.blocks ?? []) !== before) {
            status.value = 'The content changed. Open the visual editor again.';
            return;
          }
          editor = mountRichEditor(surface, content, value => {
            attributes.blocks = value;
            remember(surface);
            sync();
          }, images, media);
          structured.hidden = true;
          active.value = true;
          status.value = '';
        } catch (error) {
          status.value = error instanceof Error ? error.message : 'The visual editor is unavailable.';
        } finally {
          pending.value = false;
        }
      }

      render(h({
        setup: () => () => [
          h('button', { type: 'button', disabled: pending.value, onClick: toggle },
            active.value ? 'Use structured controls' : 'Edit visually'),
          h('p', { role: 'status' }, status.value),
          h('div', { ref: visual }),
        ],
      }), host);
      controls.push({ host, destroy: () => { disposed = true; editor?.destroy(); } });
      return host;
    },
    clear() {
      for (const { host, destroy } of controls.splice(0)) {
        destroy();
        render(null, host);
      }
    },
  };
}
