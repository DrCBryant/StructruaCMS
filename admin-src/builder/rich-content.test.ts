import { describe, expect, it } from 'vitest';
import { fromTiptap, toTiptap, validLink } from './rich-content';

describe('structured rich content', () => {
  it('round trips headings, quotes, lists, emphasis and links', () => {
    const blocks = [
      { type: 'heading2', segments: [{ text: 'Welcome', format: 'bold', link: '/about' }] },
      { type: 'bullet', segments: [{ text: 'First', format: 'italic', link: '' }] },
      { type: 'bullet', segments: [{ text: 'Second', format: 'bold-italic', link: 'https://example.test/' }] },
      { type: 'quote', segments: [{ text: 'Quoted', format: 'normal', link: '' }] },
    ];
    expect(fromTiptap(toTiptap(blocks))).toEqual(blocks);
  });
  it('round trips inline images and their optional links', () => {
    const image = { type: 'paragraph', segments: [
      { text: 'Before', format: 'normal', link: '' },
      { text: '', format: 'normal', link: '/gallery', image: '?media=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa', alt: 'A picture' },
      { text: 'After', format: 'italic', link: '' },
    ] };
    expect(fromTiptap(toTiptap([image]))).toEqual([image]);
    expect(fromTiptap({ type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'image', attrs: { src: 'data:image/png;base64,AAAA', alt: '' } }] }] })).toBeNull();
    expect(fromTiptap({ type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'image', attrs: { src: 'http://example.test/a.png', alt: '' } }] }] })).toBeNull();
    expect(fromTiptap({ type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'image', attrs: { src: '/image.png', alt: 'x'.repeat(501) } }] }] })).toBeNull();
  });
  it('rejects unsupported nesting and oversized content', () => {
    expect(fromTiptap({ type: 'doc', content: [{ type: 'table' }] })).toBeNull();
    const split = fromTiptap({ type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'a'.repeat(4001) }] }] });
    expect(split?.[0].segments?.map(segment => segment.text.length)).toEqual([4000, 1]);
    const unicode = fromTiptap({ type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: '😀'.repeat(1001) }] }] });
    expect(unicode?.[0].segments?.map(segment => [...segment.text].length)).toEqual([1000, 1]);
    expect(fromTiptap({ type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: '\ud800' }] }] })).toBeNull();
    expect(fromTiptap({ type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'a'.repeat(80001) }] }] })).toBeNull();
    expect(fromTiptap({ type: 'doc', content: Array.from({ length: 41 }, () => ({ type: 'paragraph' })) })).toBeNull();
  });
  it('rejects unsafe link destinations', () => {
    expect(validLink('/about')).toBe(true);
    expect(validLink('#contact')).toBe(true);
    expect(validLink('https://example.test')).toBe(true);
    for (const url of ['javascript:alert(1)', '//evil.test', 'https://user:pass@example.test', '/a b', '\\\\evil']) expect(validLink(url)).toBe(false);
  });
});
