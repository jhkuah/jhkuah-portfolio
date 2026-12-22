import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { pipePaths } from '../lib/pipes';

gsap.registerPlugin(ScrollTrigger);

const PIPE = 8;
const PORT = 11;
/** Current roles keep going, so their pipes run on underneath the bands that follow. */
const RUN_ON = 160;

export function startExperience(): void {
  const process = document.querySelector<HTMLElement>('[data-process]');
  const svg = process?.querySelector<SVGSVGElement>('[data-pipes]');
  const cold = svg?.querySelector<SVGGElement>('[data-cold]');
  const hot = svg?.querySelector<SVGGElement>('[data-hot]');
  const front = svg?.querySelector<SVGRectElement>('[data-front]');
  if (!process || !svg || !cold || !hot || !front) return;

  let height = 0;
  const draw = () => {
    const box = process.getBoundingClientRect();
    height = box.height;
    const nodes = [...process.querySelectorAll<HTMLElement>('[data-port]')].map((port) => {
      const place = port.getBoundingClientRect();
      return {
        x: place.left - box.left + place.width / 2,
        y: place.top - box.top + place.height / 2,
        stage: Number(port.dataset.stage),
      };
    });
    const pipes = pipePaths(nodes, height + RUN_ON);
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
    svg.querySelector('#pipe-heat')?.setAttribute('y2', String(height));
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
        attr: { height: () => height + RUN_ON + 20 },
        ease: 'none',
        scrollTrigger: {
          trigger: process,
          start: 'top 70%',
          end: 'bottom 60%',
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
