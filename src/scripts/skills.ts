/**
 * Clicking or pressing Enter picks a skill. Hovering or focusing only previews one, so the
 * picked skill comes back when the visitor moves on to the links in the detail panel.
 */
export function startSkills(): void {
  const root = document.querySelector<HTMLElement>('[data-skills]');
  if (!root) return;
  const cells = [...root.querySelectorAll<HTMLButtonElement>('[data-skill]')];
  const details = [...root.querySelectorAll<HTMLElement>('[data-detail]')];
  let picked = cells.find((cell) => cell.getAttribute('aria-pressed') === 'true') ?? cells[0];

  const show = (shown: HTMLButtonElement) => {
    root.toggleAttribute('data-previewing', shown !== picked);
    for (const cell of cells) cell.toggleAttribute('data-preview', cell === shown && shown !== picked);
    for (const detail of details) detail.hidden = detail.dataset.detail !== shown.dataset.skill;
  };

  for (const cell of cells) {
    cell.addEventListener('click', () => {
      picked = cell;
      for (const other of cells) other.setAttribute('aria-pressed', String(other === cell));
      show(cell);
    });
    cell.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'mouse') show(cell);
    });
    cell.addEventListener('pointerleave', () => show(picked));
    cell.addEventListener('focus', () => {
      if (cell.matches(':focus-visible')) show(cell);
    });
    // Bring the picked skill back before the browser looks for the next stop, so Tab lands on
    // links that are still visible.
    cell.addEventListener('keydown', (event) => {
      if (event.key === 'Tab') show(picked);
    });
    cell.addEventListener('blur', () => show(picked));
  }
}
