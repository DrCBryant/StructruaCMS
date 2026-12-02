import { Editor, Extension } from '@tiptap/core';
import { Plugin } from '@tiptap/pm/state';
import StarterKit from '@tiptap/starter-kit';
import { fromTiptap, toTiptap, validLink, type TextBlock } from './rich-content';

export function mountRichEditor(host: HTMLElement, blocks: TextBlock[], change: (blocks: TextBlock[]) => void) {
  const toolbar = document.createElement('div');
  toolbar.className = 'rich-editor-toolbar';
  const area = document.createElement('div');
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  const link = document.createElement('input');
  link.type = 'text';
  link.maxLength = 2048;
  link.setAttribute('aria-label', 'Link destination');
  const guard = Extension.create({
    name: 'structuraContentGuard',
    addProseMirrorPlugins() {
      return [new Plugin({
        filterTransaction(transaction) {
          if (!transaction.docChanged) return true;
          if (fromTiptap(transaction.doc.toJSON()) === null) {
            status.textContent = 'This change exceeds the supported content limits or nesting.';
            return false;
          }
          status.textContent = '';
          return true;
        },
      })];
    },
  });
  const editor = new Editor({
    element: area,
    injectCSS: false,
    extensions: [StarterKit.configure({
      heading: { levels: [2, 3, 4, 5, 6] },
      code: false, codeBlock: false, hardBreak: false, horizontalRule: false,
      strike: false, underline: false, trailingNode: false,
      link: { openOnClick: false, autolink: false, linkOnPaste: false, isAllowedUri: validLink },
    }), guard],
    content: toTiptap(blocks),
    editorProps: { attributes: { 'aria-label': 'Visual text editor', role: 'textbox', 'aria-multiline': 'true' } },
    onUpdate: ({ editor: current }) => {
      const value = fromTiptap(current.getJSON());
      if (value !== null) change(value);
    },
  });
  if (fromTiptap(editor.getJSON()) === null) {
    editor.destroy();
    throw new Error('This content cannot yet be edited visually. Use the structured controls.');
  }
  const action = (label: string, command: () => void): HTMLButtonElement => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('mousedown', event => event.preventDefault());
    button.addEventListener('click', command);
    return button;
  };
  const blockType = document.createElement('select');
  blockType.setAttribute('aria-label', 'Text style');
  for (const [value, label] of [['paragraph', 'Paragraph'], ['2', 'Heading 2'], ['3', 'Heading 3'],
    ['4', 'Heading 4'], ['5', 'Heading 5'], ['6', 'Heading 6']]) {
    const option = document.createElement('option'); option.value = value; option.textContent = label; blockType.append(option);
  }
  blockType.addEventListener('change', () => {
    if (blockType.value === 'paragraph') editor.chain().focus().setParagraph().run();
    else editor.chain().focus().setHeading({ level: Number(blockType.value) as 2 | 3 | 4 | 5 | 6 }).run();
  });
  const toggles = [
    ['bold', action('Bold', () => { editor.chain().focus().toggleBold().run(); })],
    ['italic', action('Italic', () => { editor.chain().focus().toggleItalic().run(); })],
    ['blockquote', action('Quote', () => { editor.chain().focus().toggleBlockquote().run(); })],
    ['bulletList', action('Bulleted list', () => { editor.chain().focus().toggleBulletList().run(); })],
    ['orderedList', action('Numbered list', () => { editor.chain().focus().toggleOrderedList().run(); })],
  ] as const;
  toolbar.append(blockType, ...toggles.map(([, button]) => button), link,
    action('Set link', () => {
      if (!link.value || !validLink(link.value)) { status.textContent = 'Enter a valid site path or HTTP(S) URL.'; return; }
      editor.chain().focus().extendMarkRange('link').setLink({ href: link.value }).run();
    }),
    action('Remove link', () => { editor.chain().focus().extendMarkRange('link').unsetLink().run(); }),
  );
  const updateControls = () => {
    for (const [type, button] of toggles) button.setAttribute('aria-pressed', String(editor.isActive(type)));
    const heading = [2, 3, 4, 5, 6].find(level => editor.isActive('heading', { level }));
    blockType.value = heading ? String(heading) : 'paragraph';
  };
  editor.on('selectionUpdate', updateControls);
  editor.on('transaction', updateControls);
  updateControls();
  host.append(toolbar, area, status);
  return { destroy: () => editor.destroy() };
}
