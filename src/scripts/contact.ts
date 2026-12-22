import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function startContact(): void {
  startCopy();

  const bands = document.querySelector<SVGSVGElement>('[data-bands]');
  if (!bands) return;
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    // Bands start low and squeezed together, then rise into place.
    gsap.from(bands.querySelectorAll('path'), {
      y: (index) => 260 - index * 40,
      ease: 'none',
      stagger: 0.06,
      scrollTrigger: { trigger: bands, start: 'top bottom', end: 'bottom 80%', scrub: 0.4 },
    });
  });
}

function startCopy(): void {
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
