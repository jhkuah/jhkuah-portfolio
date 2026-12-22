import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function startScale(): void {
  const marker = document.querySelector('[data-scale] [data-marker]');
  if (!marker) return;
  gsap.matchMedia().add('(min-width: 1100px) and (prefers-reduced-motion: no-preference)', () => {
    gsap.to(marker, { top: '100%', ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.2 } });
  });
}
