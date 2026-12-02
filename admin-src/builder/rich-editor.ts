import { Editor, Extension, Mark, Node } from '@tiptap/core';
import { Plugin } from '@tiptap/pm/state';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import { TableKit } from '@tiptap/extension-table';
import { fromTiptap, toTiptap, isTextColor, textColors, validManagedMediaSource, validImageSource, validLink, type Alignment, type TextBlock } from './rich-content';

type ImageChoice = { url: string; title: string; alt: string };

export function mountRichEditor(host: HTMLElement, blocks: TextBlock[], change: (blocks: TextBlock[]) => void, images: ImageChoice[], mediaChoices: { kind: string; url: string; title: string }[] = []) {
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
  const alignment = Extension.create({
    name: 'structuraAlignment',
    addGlobalAttributes() {
      return [{
        types: ['paragraph', 'heading', 'table'],
        attributes: {
          align: {
            default: 'start',
            parseHTML: element => element.classList.contains('rich-align-center') ? 'center'
              : element.classList.contains('rich-align-end') ? 'end' : 'start',
            renderHTML: ({ align }) => align === 'center' || align === 'end' ? { class: 'rich-align-' + align } : {},
          },
        },
      }];
    },
  });
  const textColor = Mark.create({
    name: 'textColor',
    addAttributes() {
      return { color: { default: null, rendered: false } };
    },
    parseHTML() {
      return textColors.map(color => ({ tag: 'span.rich-color-' + color, attrs: { color } }));
    },
    renderHTML({ mark }) {
      return ['span', isTextColor(mark.attrs.color) ? { class: 'rich-color-' + mark.attrs.color } : {}, 0];
    },
  });
  const playbackNode = (kind: 'audio' | 'video') => Node.create({
    name: kind === 'audio' ? 'inlineAudio' : 'inlineVideo', group: 'inline', inline: true, atom: true,
    addAttributes() { return { src: { default: '' } }; },
    parseHTML() {
      return [{ tag: kind + '[src]', getAttrs: element => validManagedMediaSource(element.getAttribute('src')) ? null : false }];
    },
    renderHTML({ node }) {
      const source = node.attrs.src;
      return [kind, { src: validManagedMediaSource(source) ? source : null, controls: '', preload: 'none', 'aria-label': kind === 'audio' ? 'Audio clip' : 'Video clip' }];
    },
  });
  const editor = new Editor({
    element: area,
    injectCSS: false,
    extensions: [StarterKit.configure({
      heading: { levels: [2, 3, 4, 5, 6] },
      code: false, codeBlock: false, hardBreak: false, horizontalRule: false,
      trailingNode: false,
      link: { openOnClick: false, autolink: false, linkOnPaste: false, isAllowedUri: validLink },
    }), alignment, textColor, playbackNode('audio'), playbackNode('video'), Image.configure({ inline: true, allowBase64: false }), TableKit.configure({ table: { resizable: false } }), guard],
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
  const imageSource = document.createElement('input');
  imageSource.type = 'text';
  imageSource.maxLength = 2048;
  imageSource.setAttribute('aria-label', 'Visual image URL');
  const imageAlt = document.createElement('input');
  imageAlt.type = 'text';
  imageAlt.maxLength = 500;
  imageAlt.setAttribute('aria-label', 'Visual image alternative text');
  const imagePicker = document.createElement('select');
  imagePicker.setAttribute('aria-label', 'Choose inline image from Media');
  const placeholder = document.createElement('option');
  placeholder.value = ''; placeholder.textContent = 'Choose an image'; imagePicker.append(placeholder);
  for (const image of images) {
    const option = document.createElement('option'); option.value = image.url; option.textContent = image.title; imagePicker.append(option);
  }
  imagePicker.addEventListener('change', () => {
    const selected = images.find(image => image.url === imagePicker.value);
    if (!selected) return;
    imageSource.value = selected.url;
    if (!imageAlt.value) imageAlt.value = selected.alt;
  });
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
    ['underline', action('Underline', () => { editor.chain().focus().toggleUnderline().run(); })],
    ['strike', action('Strikethrough', () => { editor.chain().focus().toggleStrike().run(); })],
    ['blockquote', action('Quote', () => { editor.chain().focus().toggleBlockquote().run(); })],
    ['bulletList', action('Bulleted list', () => { editor.chain().focus().toggleBulletList().run(); })],
    ['orderedList', action('Numbered list', () => { editor.chain().focus().toggleOrderedList().run(); })],
  ] as const;
  const tableActions = [
    ['Insert table', () => editor.can().insertTable({ rows: 2, cols: 2, withHeaderRow: true }), () => editor.chain().focus().insertTable({ rows: 2, cols: 2, withHeaderRow: true }).run()],
    ['Add table row', () => editor.can().addRowAfter(), () => editor.chain().focus().addRowAfter().run()],
    ['Add table column', () => editor.can().addColumnAfter(), () => editor.chain().focus().addColumnAfter().run()],
    ['Delete table row', () => editor.can().deleteRow(), () => editor.chain().focus().deleteRow().run()],
    ['Delete table column', () => editor.can().deleteColumn(), () => editor.chain().focus().deleteColumn().run()],
    ['Merge cells', () => editor.can().mergeCells(), () => editor.chain().focus().mergeCells().run()],
    ['Split cell', () => editor.can().splitCell(), () => editor.chain().focus().splitCell().run()],
    ['Delete table', () => editor.can().deleteTable(), () => editor.chain().focus().deleteTable().run()],
  ].map(([label, canRun, run]) => {
    const button = action(label as string, () => { (run as () => boolean)(); });
    return { button, canRun: canRun as () => boolean };
  });
  const alignActions = (['start', 'center', 'end'] as Alignment[]).map(align =>
    action('Align ' + align, () => {
      editor.chain().focus().updateAttributes('paragraph', { align }).updateAttributes('heading', { align }).run();
    }));
  const colorPicker = document.createElement('select');
  colorPicker.setAttribute('aria-label', 'Visual text color');
  colorPicker.add(new Option('Default', 'default'));
  for (const color of textColors) colorPicker.add(new Option(color[0].toUpperCase() + color.slice(1), color));
  colorPicker.addEventListener('change', () => {
    const color = colorPicker.value;
    const chain = editor.chain().focus();
    if (isTextColor(color)) chain.setMark('textColor', { color }).run();
    else chain.unsetMark('textColor').run();
  });
  toolbar.append(blockType, colorPicker, ...alignActions, ...toggles.map(([, button]) => button), link,
    action('Set link', () => {
      if (!link.value || !validLink(link.value)) { status.textContent = 'Enter a valid site path or HTTP(S) URL.'; return; }
      editor.chain().focus().extendMarkRange('link').setLink({ href: link.value }).run();
    }),
    action('Remove link', () => { editor.chain().focus().extendMarkRange('link').unsetLink().run(); }),
    ...tableActions.map(item => item.button), imagePicker, imageSource, imageAlt,
    action('Insert image', () => {
      if (!validImageSource(imageSource.value) || new TextEncoder().encode(imageAlt.value).length > 500) {
        status.textContent = 'Choose an image or enter a valid site path or HTTPS image URL.';
        return;
      }
      editor.chain().focus().setImage({ src: imageSource.value, alt: imageAlt.value }).run();
    }),
  );
  for (const kind of ['audio', 'video'] as const) {
    const choices = mediaChoices.filter(item => item.kind === kind);
    if (choices.length === 0) continue;
    const picker = document.createElement('select');
    picker.setAttribute('aria-label', 'Choose inline ' + kind + ' from Media');
    picker.add(new Option('Choose ' + kind, ''));
    for (const item of choices) picker.add(new Option(item.title, item.url));
    toolbar.append(picker, action('Insert ' + kind, () => {
      if (!validManagedMediaSource(picker.value)) { status.textContent = 'Choose an uploaded ' + kind + ' file.'; return; }
      editor.chain().focus().insertContent({
        type: kind === 'audio' ? 'inlineAudio' : 'inlineVideo', attrs: { src: picker.value },
      }).run();
    }));
  }
  const updateControls = () => {
    for (const [type, button] of toggles) button.setAttribute('aria-pressed', String(editor.isActive(type)));
    for (const item of tableActions) item.button.disabled = !item.canRun();
    const activeColor: unknown = editor.getAttributes('textColor').color;
    colorPicker.value = isTextColor(activeColor) ? activeColor : 'default';
    const heading = [2, 3, 4, 5, 6].find(level => editor.isActive('heading', { level }));
    blockType.value = heading ? String(heading) : 'paragraph';
  };
  editor.on('selectionUpdate', updateControls);
  editor.on('transaction', updateControls);
  updateControls();
  host.append(toolbar, area, status);
  return { destroy: () => editor.destroy() };
}
