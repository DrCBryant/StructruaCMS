import type { JSONContent } from '@tiptap/core';

export const textColors = ['navy', 'plum', 'rust'] as const;
export type TextColor = typeof textColors[number];
export function isTextColor(value: unknown): value is TextColor {
  return textColors.some(color => color === value);
}

export type Segment = { text: string; format?: string; color?: TextColor | 'default'; underline?: 'yes' | 'no'; strike?: 'yes' | 'no'; link?: string; image?: string; audio?: string; video?: string; alt?: string };
export type Alignment = 'start' | 'center' | 'end';
type CellParagraph = { align?: Alignment; segments?: Segment[] };
export type TableCell = CellParagraph & { paragraphs?: CellParagraph[]; align?: Alignment; header?: string; colspan?: number; rowspan?: number; segments?: Segment[] };
export type TextBlock = { align?: Alignment; type?: string; segments?: Segment[]; rows?: { cells?: TableCell[] }[] };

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

export function validManagedMediaSource(value: unknown): value is string {
  return typeof value === 'string' && /^\?media=[a-f0-9]{32}$/.test(value);
}

function toInline(segments: Segment[]): JSONContent[] {
  const inline: JSONContent[] = [];
  for (const segment of segments) {
    if (segment.audio || segment.video) {
      inline.push({ type: segment.audio ? 'inlineAudio' : 'inlineVideo', attrs: { src: segment.audio || segment.video } });
      continue;
    }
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
    if (segment.underline === 'yes') marks.push({ type: 'underline' });
    if (segment.strike === 'yes') marks.push({ type: 'strike' });
    if (isTextColor(segment.color)) marks.push({ type: 'textColor', attrs: { color: segment.color } });
    if (segment.link) marks.push({ type: 'link', attrs: { href: segment.link } });
    inline.push({ type: 'text', text: segment.text, ...(marks.length ? { marks } : {}) });
  }
  return inline;
}

function paragraph(segments: Segment[], align?: Alignment): JSONContent {
  const content = toInline(segments);
  return { type: 'paragraph', ...(align && align !== 'start' ? { attrs: { align } } : {}), ...(content.length ? { content } : {}) };
}

export function toTiptap(blocks: TextBlock[]): JSONContent {
  const content: JSONContent[] = [];
  for (const block of blocks) {
    const type = block.type ?? 'paragraph';
    const para = paragraph(block.segments ?? [], block.align);
    if (type === 'table') {
      content.push({ type: 'table', ...(para.attrs ? { attrs: para.attrs } : {}), content: (block.rows ?? []).map(row => ({ type: 'tableRow',
        content: (row.cells ?? []).map(cell => ({ type: cell.header === 'yes' ? 'tableHeader' : 'tableCell', attrs: { colspan: cell.colspan ?? 1, rowspan: cell.rowspan ?? 1 }, content: [paragraph(cell.segments ?? [], cell.align),
          ...(cell.paragraphs ?? []).map(item => paragraph(item.segments ?? [], item.align))] })) })) });
    } else if (type === 'bullet' || type === 'numbered') {
      const listType = type === 'bullet' ? 'bulletList' : 'orderedList';
      let list = content.at(-1);
      if (list?.type !== listType) { list = { type: listType, content: [] }; content.push(list); }
      list.content!.push({ type: 'listItem', content: [para] });
    } else if (type === 'quote') {
      content.push({ type: 'blockquote', content: [para] });
    } else if (/^heading[2-6]$/.test(type)) {
      content.push({ type: 'heading', attrs: { ...para.attrs, level: Number(type.at(-1)) }, ...(para.content ? { content: para.content } : {}) });
    } else content.push(para);
  }
  return { type: 'doc', content: content.length ? content : [{ type: 'paragraph' }] };
}

function readSegments(node: JSONContent): Segment[] | null {
  const segments: Segment[] = [];
  for (const item of node.content ?? []) {
    if (item.type === 'inlineAudio' || item.type === 'inlineVideo') {
      if (!validManagedMediaSource(item.attrs?.src) || item.marks?.length) return null;
      segments.push({ text: '', format: 'normal', link: '', [item.type === 'inlineAudio' ? 'audio' : 'video']: item.attrs.src });
      continue;
    }
    if (item.type === 'image') {
      const source = item.attrs?.src;
      const alt = item.attrs?.alt ?? '';
      if (typeof source !== 'string' || !validImageSource(source) || typeof alt !== 'string' || byteLength(alt) > 500
        || item.attrs?.title != null || item.attrs?.width != null || item.attrs?.height != null) return null;
      let link = '';
      for (const mark of item.marks ?? []) {
        if (mark.type !== 'link' || link || typeof mark.attrs?.href !== 'string' || !validLink(mark.attrs.href)) return null;
        link = mark.attrs.href;
      }
      segments.push({ text: '', format: 'normal', link, image: source, alt });
      continue;
    }
    if (item.type !== 'text' || typeof item.text !== 'string') return null;
    let color: TextColor | undefined;
    let bold = false, italic = false, underline = false, strike = false, link = '';
    for (const mark of item.marks ?? []) {
      if (mark.type === 'bold' && !bold) bold = true;
      else if (mark.type === 'italic' && !italic) italic = true;
      else if (mark.type === 'underline' && !underline) underline = true;
      else if (mark.type === 'strike' && !strike) strike = true;
      else if (mark.type === 'textColor' && !color && isTextColor(mark.attrs?.color)) color = mark.attrs.color;
      else if (mark.type === 'link' && !link && typeof mark.attrs?.href === 'string' && validLink(mark.attrs.href)) link = mark.attrs.href;
      else return null;
    }
    const format = bold ? (italic ? 'bold-italic' : 'bold') : (italic ? 'italic' : 'normal');
    const decoration = { ...(color ? { color } : {}), ...(underline ? { underline: 'yes' as const } : {}), ...(strike ? { strike: 'yes' as const } : {}) };
    let chunk = '', size = 0;
    for (const character of item.text) {
      const point = character.codePointAt(0)!;
      if (point >= 0xd800 && point <= 0xdfff) return null;
      const length = point <= 0x7f ? 1 : point <= 0x7ff ? 2 : point <= 0xffff ? 3 : 4;
      if (size + length > 4000) { segments.push({ text: chunk, format, link, ...decoration }); chunk = ''; size = 0; }
      chunk += character;
      size += length;
    }
    if (chunk) segments.push({ text: chunk, format, link, ...decoration });
  }
  return segments.length <= 20 ? segments : null;
}

function readAlignment(node: JSONContent): Alignment | null {
  const alignment: unknown = node.attrs?.align ?? 'start';
  return alignment === 'start' || alignment === 'center' || alignment === 'end' ? alignment : null;
}

export function fromTiptap(doc: JSONContent): TextBlock[] | null {
  const output: TextBlock[] = [];
  const add = (type: string, node: JSONContent): boolean => {
    const segments = readSegments(node);
    const align = readAlignment(node);
    if (segments === null || align === null || output.length >= 40) return false;
    output.push({ type, segments, ...(align === 'start' ? {} : { align }) });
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
    } else if (node.type === 'table') {
      if (output.length >= 40 || !node.content?.length || node.content.length > 20) return null;
      const rows: { cells: TableCell[] }[] = [];
      const grid = Array.from({ length: node.content.length }, () => new Set<number>());
      for (const [rowIndex, row] of node.content.entries()) {
        if (row.type !== 'tableRow' || (row.content?.length ?? 0) > 10) return null;
        let column = 0;
        const cells: TableCell[] = [];
        for (const cell of row.content ?? []) {
          const colspan = cell.attrs?.colspan ?? 1;
          const rowspan = cell.attrs?.rowspan ?? 1;
          if (!['tableCell', 'tableHeader'].includes(cell.type ?? '') || !Number.isInteger(colspan) || colspan < 1
            || !Number.isInteger(rowspan) || rowspan < 1 || cell.attrs?.colwidth != null
            || !cell.content?.length || cell.content.length > 10 || cell.content.some(item => item.type !== 'paragraph')) return null;
          while (grid[rowIndex].has(column)) column++;
          const right = column + colspan, bottom = rowIndex + rowspan;
          if (right > 10 || bottom > grid.length) return null;
          for (let y = rowIndex; y < bottom; y++) {
            for (let x = column; x < right; x++) {
              if (grid[y].has(x)) return null;
              grid[y].add(x);
            }
          }
          column = right;
          const content: CellParagraph[] = [];
          for (const item of cell.content) {
            const segments = readSegments(item);
            const align = readAlignment(item);
            if (segments === null || align === null) return null;
            content.push({ segments, ...(align === 'start' ? {} : { align }) });
          }
          const [first, ...paragraphs] = content;
          cells.push({ header: cell.type === 'tableHeader' ? 'yes' : 'no', ...first,
            ...(paragraphs.length ? { paragraphs } : {}),
            ...(colspan === 1 ? {} : { colspan }), ...(rowspan === 1 ? {} : { rowspan }) });
        }
        rows.push({ cells });
      }
      const width = grid[0].size;
      if (width === 0 || grid.some(row => row.size !== width || Math.max(...row) !== width - 1)) return null;
      const align = readAlignment(node);
      if (align === null) return null;
      output.push({ type: 'table', segments: [], rows, ...(align === 'start' ? {} : { align }) });
    } else return null;
  }
  return output;
}
