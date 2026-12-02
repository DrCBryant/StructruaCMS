import type { JSONContent } from '@tiptap/core';

export type Segment = { text: string; format?: string; link?: string; image?: string; alt?: string };
export type TextBlock = { type?: string; segments?: Segment[] };

const byteLength = (value: string): number => new TextEncoder().encode(value).length;

export function validLink(value: string): boolean {
  if (!value) return true;
  if (byteLength(value) > 2048 || /[\x00-\x20\x7f\\]/.test(value)) return false;
  if (/^\/(?!\/)|^[?#]/.test(value)) return true;
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) && !!url.hostname && !url.username && !url.password;
  } catch { return false; }
}

export function validImageSource(value: string): boolean {
  if (!value || !validLink(value)) return false;
  if (/^\/(?!\/)/.test(value) || /^\?media=[a-f0-9]{32}$/.test(value)) return true;
  try { return new URL(value).protocol === 'https:'; } catch { return false; }
}

export function toTiptap(blocks: TextBlock[]): JSONContent {
  const content: JSONContent[] = [];
  for (const block of blocks) {
    const type = block.type ?? 'paragraph';
    const inline: JSONContent[] = [];
    for (const segment of block.segments ?? []) {
      if (segment.image) {
        const image: JSONContent = { type: 'image', attrs: { src: segment.image, alt: segment.alt ?? '' } };
        if (segment.link) image.marks = [{ type: 'link', attrs: { href: segment.link } }];
        inline.push(image);
        continue;
      }
      if (!segment.text) continue;
      const marks: NonNullable<JSONContent['marks']> = [];
      if (segment.format === 'bold' || segment.format === 'bold-italic') marks.push({ type: 'bold' });
      if (segment.format === 'italic' || segment.format === 'bold-italic') marks.push({ type: 'italic' });
      if (segment.link) marks.push({ type: 'link', attrs: { href: segment.link } });
      inline.push({ type: 'text', text: segment.text, ...(marks.length ? { marks } : {}) });
    }
    const paragraph: JSONContent = { type: 'paragraph', ...(inline.length ? { content: inline } : {}) };
    if (type === 'bullet' || type === 'numbered') {
      const listType = type === 'bullet' ? 'bulletList' : 'orderedList';
      let list = content.at(-1);
      if (list?.type !== listType) { list = { type: listType, content: [] }; content.push(list); }
      list.content!.push({ type: 'listItem', content: [paragraph] });
    } else if (type === 'quote') {
      content.push({ type: 'blockquote', content: [paragraph] });
    } else if (/^heading[2-6]$/.test(type)) {
      content.push({ type: 'heading', attrs: { level: Number(type.at(-1)) }, ...(inline.length ? { content: inline } : {}) });
    } else {
      content.push(paragraph);
    }
  }
  return { type: 'doc', content: content.length ? content : [{ type: 'paragraph' }] };
}

export function fromTiptap(doc: JSONContent): TextBlock[] | null {
  const output: TextBlock[] = [];
  const add = (type: string, node: JSONContent): boolean => {
    const segments: Segment[] = [];
    for (const item of node.content ?? []) {
      if (item.type === 'image') {
        const source = item.attrs?.src;
        const alt = item.attrs?.alt ?? '';
        if (typeof source !== 'string' || !validImageSource(source) || typeof alt !== 'string' || byteLength(alt) > 500
          || item.attrs?.title != null || item.attrs?.width != null || item.attrs?.height != null) return false;
        let link = '';
        for (const mark of item.marks ?? []) {
          if (mark.type !== 'link' || link || typeof mark.attrs?.href !== 'string' || !validLink(mark.attrs.href)) return false;
          link = mark.attrs.href;
        }
        segments.push({ text: '', format: 'normal', link, image: source, alt });
        continue;
      }
      if (item.type !== 'text' || typeof item.text !== 'string') return false;
      let bold = false, italic = false, link = '';
      for (const mark of item.marks ?? []) {
        if (mark.type === 'bold' && !bold) bold = true;
        else if (mark.type === 'italic' && !italic) italic = true;
        else if (mark.type === 'link' && !link && typeof mark.attrs?.href === 'string' && validLink(mark.attrs.href)) link = mark.attrs.href;
        else return false;
      }
      const format = bold ? (italic ? 'bold-italic' : 'bold') : (italic ? 'italic' : 'normal');
      let chunk = '', size = 0;
      for (const character of item.text) {
        const point = character.codePointAt(0)!;
        if (point >= 0xd800 && point <= 0xdfff) return false;
        const length = point <= 0x7f ? 1 : point <= 0x7ff ? 2 : point <= 0xffff ? 3 : 4;
        if (size + length > 4000) { segments.push({ text: chunk, format, link }); chunk = ''; size = 0; }
        chunk += character;
        size += length;
      }
      if (chunk) segments.push({ text: chunk, format, link });
    }
    if (segments.length > 20 || output.length >= 40) return false;
    output.push({ type, segments });
    return true;
  };
  if (doc.type !== 'doc') return null;
  for (const node of doc.content ?? []) {
    if (node.type === 'paragraph') { if (!add('paragraph', node)) return null; }
    else if (node.type === 'heading' && Number.isInteger(node.attrs?.level) && node.attrs!.level >= 2 && node.attrs!.level <= 6) {
      if (!add('heading' + node.attrs!.level, node)) return null;
    } else if (node.type === 'blockquote') {
      if (node.content?.length !== 1 || node.content[0].type !== 'paragraph' || !add('quote', node.content[0])) return null;
    } else if (node.type === 'bulletList' || node.type === 'orderedList') {
      if (node.type === 'orderedList' && (node.attrs?.start ?? 1) !== 1) return null;
      for (const item of node.content ?? []) {
        if (item.type !== 'listItem' || item.content?.length !== 1 || item.content[0].type !== 'paragraph'
          || !add(node.type === 'bulletList' ? 'bullet' : 'numbered', item.content[0])) return null;
      }
    } else return null;
  }
  return output;
}
