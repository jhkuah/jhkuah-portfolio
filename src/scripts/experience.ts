import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { pipePaths } from '../lib/pipes';

gsap.registerPlugin(ScrollTrigger);

const PIPE = 8;
const PORT = 11;
/** The clip starts this far above the pipes, so that it never cuts into the first port. */
const CLIP_TOP = 20;

export function startExperience(): void {
  const process = document.querySelector<HTMLElement>('[data-process]');
  const svg = process?.querySelector<SVGSVGElement>('[data-pipes]');
  const cold = svg?.querySelector<SVGGElement>('[data-cold]');
  const hot = svg?.querySelector<SVGGElement>('[data-hot]');
  const front = svg?.querySelector<SVGRectElement>('[data-front]');
  if (!process || !svg || !cold || !hot || !front) return;

  /** How far down the oldest role sits, which is where the pipes end. */
  let depth = 0;
  const draw = () => {
    const box = process.getBoundingClientRect();
    const nodes = [...process.querySelectorAll<HTMLElement>('[data-port]')].map((port) => {
      const place = port.getBoundingClientRect();
      return {
        x: place.left - box.left + place.width / 2,
        y: place.top - box.top + place.height / 2,
        stage: Number(port.dataset.stage),
      };
    });
    depth = nodes.at(-1)?.y ?? 0;
    const pipes = pipePaths(nodes);
    const shapes = (stroke: string) =>
      pipes.map((d) => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${PIPE}"/>`).join('') +
      nodes
        .map(
          ({ x, y }) =>
            `<circle cx="${x}" cy="${y}" r="${PORT}" fill="var(--cold)" stroke="${stroke}" stroke-width="${PIPE}"/>`,
        )
        .join('');
    cold.innerHTML = shapes('var(--line)');
    hot.innerHTML = shapes('url(#pipe-heat)');
    svg.querySelector('#pipe-heat')?.setAttribute('y2', String(depth));
    process.toggleAttribute('data-ready', true);
  };

  draw();
  const media = gsap.matchMedia();

  media.add('(prefers-reduced-motion: reduce)', () => {
    front.setAttribute('height', '200%');
  });

  media.add('(prefers-reduced-motion: no-preference)', () => {
    gsap.fromTo(
      front,
      { attr: { height: 0 } },
      {
        attr: { height: () => CLIP_TOP + depth + PORT + PIPE },
        ease: 'none',
        scrollTrigger: {
          trigger: process,
          start: 'top 70%',
          end: () => `top+=${depth} 60%`,
          scrub: 0.4,
          invalidateOnRefresh: true,
        },
      },
    );
  });

  let known = '';
  new ResizeObserver(() => {
    const next = `${process.clientWidth}x${process.clientHeight}`;
    if (next === known) return;
    known = next;
    draw();
    ScrollTrigger.refresh();
  }).observe(process);
}
