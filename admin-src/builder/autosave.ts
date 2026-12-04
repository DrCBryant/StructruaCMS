import { ref, watch } from 'vue';

type SaveResult = { version?: unknown; error?: string };

export function createBuilderAutosave(form: HTMLFormElement, checkbox: HTMLInputElement | null,
  status: HTMLElement, payload: HTMLInputElement, initial: string, url: string) {
  const version = form.elements.namedItem('version') as HTMLInputElement;
  const csrf = form.elements.namedItem('csrf') as HTMLInputElement;
  const message = ref('');
  watch(message, value => { status.textContent = value; }, { flush: 'sync' });
  let saved = initial;
  let failedSnapshot: string | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let activeSave: Promise<void> | null = null;

  async function save(snapshot: string): Promise<void> {
    try {
      const response = await fetch(url, {
        method: 'POST',
        body: new URLSearchParams({ action: 'save-layout', csrf: csrf.value, version: version.value, layout: snapshot }),
      });
      const result = await response.json() as SaveResult;
      if (!response.ok || !Number.isInteger(result.version)) {
        throw new Error(result.error || 'The layout could not be saved.');
      }
      const oldVersion = version.value;
      for (const field of document.querySelectorAll<HTMLInputElement>('input[name=version], input[name=pageVersion]')) {
        if (field.value === oldVersion) field.value = String(result.version);
      }
      saved = snapshot;
      const schedule = document.querySelectorAll<HTMLElement>('[data-publication-schedule]:not([hidden])');
      for (const element of schedule) element.hidden = true;
      message.value = schedule.length ? 'Layout saved. Publication schedule cleared.' : 'Layout saved to draft';
    } catch (error) {
      failedSnapshot = snapshot;
      message.value = error instanceof SyntaxError ? 'Autosave unavailable. Save the draft manually.'
        : error instanceof Error ? error.message : 'The layout could not be saved.';
    } finally {
      activeSave = null;
      if (payload.value !== snapshot) sync(payload.value);
    }
  }

  function sync(snapshot: string): void {
    payload.value = snapshot;
    clearTimeout(timer);
    if (activeSave) return;
    message.value = snapshot === saved ? '' : 'Unsaved layout changes';
    if (checkbox?.checked && snapshot !== saved && snapshot !== failedSnapshot) {
      timer = setTimeout(() => {
        message.value = 'Saving layout draft…';
        activeSave = save(payload.value);
      }, 1000);
    }
  }

  checkbox?.addEventListener('change', () => {
    failedSnapshot = undefined;
    sync(payload.value);
  });
  document.addEventListener('submit', event => {
    clearTimeout(timer);
    if (!activeSave || !(event.target instanceof HTMLFormElement)) return;
    event.preventDefault();
    const submission = event.target;
    const submitter = (event as SubmitEvent).submitter;
    void activeSave.then(() => submission.requestSubmit(submitter instanceof HTMLElement ? submitter : undefined));
  }, true);

  return { sync };
}
