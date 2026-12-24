/** Shows the copy button where the browser can copy, and reports the result on it. */
export function startCopy(): void {
  const button = document.querySelector<HTMLButtonElement>('[data-copy]');
  const status = document.querySelector<HTMLElement>('[data-copy-status]');
  if (!button || !status || !navigator.clipboard) return;
  button.hidden = false;
  const label = button.textContent;
  button.addEventListener('click', async () => {
    let message = 'Email copied';
    try {
      await navigator.clipboard.writeText(button.dataset.copy ?? '');
    } catch {
      message = "Couldn't copy. Select the address above instead.";
    }
    button.textContent = message;
    status.textContent = message;
    window.setTimeout(() => {
      button.textContent = label;
      status.textContent = '';
    }, 2500);
  });
}
