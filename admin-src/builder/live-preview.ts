export function createLivePreview(editor: HTMLElement, editorForm: HTMLFormElement, url: string, openWidget: (path: string[]) => void) {
  const details = editor.querySelector<HTMLDetailsElement>('[data-live-preview]')!;
  const frame = details.querySelector<HTMLIFrameElement>('iframe')!;
  const width = details.querySelector<HTMLSelectElement>('[data-preview-width]')!;
  let snapshot = '';
  let revision = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;

  function schedule(): void {
    clearTimeout(timer);
    if (!details.open) return;
    timer = setTimeout(() => {
      const post = document.createElement('form');
      post.method = 'post';
      const endpoint = new URL(url, location.href);
      endpoint.searchParams.set('previewRevision', String(revision));
      post.action = endpoint.href;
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

  window.addEventListener('message', event => {
    if (!details.open || event.source !== frame.contentWindow || event.origin !== 'null') return;
    const message: unknown = event.data;
    if (typeof message !== 'object' || message === null || !('type' in message) || message.type !== 'structura:edit-widget'
      || !('id' in message) || typeof message.id !== 'string' || message.id.length > 455) return;
    if (!('revision' in message) || message.revision !== String(revision)) return;
    const path = message.id.split('/');
    if (!path.every(segment => /^[A-Za-z0-9_-]{1,64}$/.test(segment))) return;
    openWidget(path);
  });
  details.addEventListener('toggle', schedule);
  width.addEventListener('change', () => { frame.className = 'preview-frame preview-' + width.value; });
  editorForm.addEventListener('input', event => { if (!editor.contains(event.target as Node)) schedule(); });
  editorForm.addEventListener('change', event => { if (!editor.contains(event.target as Node)) schedule(); });
  return { update(layout: string): void { if (snapshot !== layout) revision++; snapshot = layout; schedule(); } };
}
