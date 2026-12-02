export function createLivePreview(editor: HTMLElement, editorForm: HTMLFormElement, url: string) {
  const details = editor.querySelector<HTMLDetailsElement>('[data-live-preview]')!;
  const frame = details.querySelector<HTMLIFrameElement>('iframe')!;
  const width = details.querySelector<HTMLSelectElement>('[data-preview-width]')!;
  let snapshot = '';
  let timer: ReturnType<typeof setTimeout> | undefined;

  function schedule(): void {
    clearTimeout(timer);
    if (!details.open) return;
    timer = setTimeout(() => {
      const post = document.createElement('form');
      post.method = 'post';
      post.action = url;
      post.target = frame.name;
      post.hidden = true;
      const values: Record<string, string> = { action: 'preview-layout', layout: snapshot };
      for (const name of ['csrf', 'title', 'body', 'template']) {
        values[name] = (editorForm.elements.namedItem(name) as HTMLInputElement).value;
      }
      for (const [name, value] of Object.entries(values)) {
        const field = document.createElement('input');
        field.type = 'hidden';
        field.name = name;
        field.value = value;
        post.append(field);
      }
      document.body.append(post);
      post.submit();
      post.remove();
    }, 500);
  }

  details.addEventListener('toggle', schedule);
  width.addEventListener('change', () => { frame.className = 'preview-frame preview-' + width.value; });
  editorForm.addEventListener('input', event => { if (!editor.contains(event.target as Node)) schedule(); });
  editorForm.addEventListener('change', event => { if (!editor.contains(event.target as Node)) schedule(); });
  return { update(layout: string): void { snapshot = layout; schedule(); } };
}
