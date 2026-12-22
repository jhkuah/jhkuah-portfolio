import { gsap } from 'gsap';
import { HeatField, type HeatSource } from '../lib/heat';
import { advance, solveWidths, type Glyph } from '../lib/letters';
import { createHeatRenderer } from './heat-renderer';

/** Cells along the longer side of the hero. */
const RESOLUTION = 112;
const STEP_MS = 1000 / 60;
const SWEEP_SECONDS = 1.5;
/** Cells between burners. */
const BURNER_GAP = 7;
/** Below this change per step the picture looks still, so the loop can stop. */
const SETTLED = 0.0006;
/** Unprompted motion must end within five seconds of loading, sweep included (WCAG 2.2.2). */
const LONGEST_SETTLE_MS = 3000;
/** A longer gap between frames means the page was hidden, not that a frame was slow. */
const LONGEST_FRAME_MS = 250;

interface Line {
  letters: HTMLElement[];
  glyphs: Glyph[];
  left: number;
  centre: number;
  target: number;
}

export function startHero(): void {
  const hero = document.querySelector<HTMLElement>('[data-hero]');
  const canvas = hero?.querySelector<HTMLCanvasElement>('[data-heat]');
  const name = hero?.querySelector<HTMLElement>('[data-name]');
  if (!hero || !canvas || !name) return;

  const words = [...name.querySelectorAll<HTMLElement>('[data-word]')];
  /** Letters and the fixed spaces between them. */
  const everything = partsOf(name);
  const renderer = createHeatRenderer(canvas);

  let field = new HeatField(2, 2);
  let burners: HeatSource[] = [];
  let lines: Line[] = [];
  let size = { width: 1, height: 1 };

  function measure(): void {
    const box = hero!.getBoundingClientRect();
    size = { width: box.width, height: box.height };
    const cell = Math.max(box.width, box.height) / RESOLUTION;
    const previous = field;
    field = new HeatField(box.width / cell, box.height / cell);
    field.copyFrom(previous);

    name!.style.setProperty('--fit', '1');
    const room = name!.clientWidth;
    let sizes = measureGlyphs(everything);
    const stacked = getComputedStyle(name!).flexDirection === 'column';

    // A fallback font may have no width axis. Shrink the text if its narrowest form is too long.
    const narrowest = stacked
      ? Math.max(...words.map((word) => sum(partsOf(word).map((el) => sizes.get(el)!.narrow))))
      : sum(everything.map((el) => sizes.get(el)!.narrow));
    if (narrowest > room) {
      name!.style.setProperty('--fit', String((room / narrowest) * 0.98));
      sizes = measureGlyphs(everything);
    }

    const groups = stacked ? words.map(partsOf) : [everything];
    lines = groups.map((letters) => {
      const first = letters[0].getBoundingClientRect();
      return {
        letters,
        glyphs: letters.map((el) => sizes.get(el)!),
        left: first.left - box.left,
        centre: first.top - box.top + first.height / 2,
        target: room,
      };
    });

    const middle = lines.reduce((total, line) => total + line.centre, 0) / lines.length / box.height;
    burners = burnerRow(field.cols, middle);
    field.sources = burners;

    const nameBox = name!.getBoundingClientRect();
    renderer?.resize(size.width, size.height, [
      (nameBox.top - box.top) / box.height,
      (nameBox.bottom - box.top) / box.height,
    ]);
  }

  function draw(): void {
    renderer?.draw(field);
    for (const line of lines) {
      // Sample heat where each letter sits, then share the line's width out again.
      const heat: number[] = [];
      let x = line.left;
      line.letters.forEach((el, i) => {
        const room = advance(line.glyphs[i], Number(el.dataset.width ?? 70));
        heat.push(field.sample((x + room / 2) / size.width, line.centre / size.height));
        x += room;
      });
      solveWidths(line.glyphs, heat, line.target).forEach((width, i) => {
        const el = line.letters[i];
        // Changing a letter costs a layout, so leave it alone until the difference would show.
        if (Math.abs(width - Number(el.dataset.width ?? 0)) < 0.2) return;
        el.dataset.width = width.toFixed(2);
        el.style.fontStretch = `${width.toFixed(2)}%`;
      });
    }
  }

  const media = gsap.matchMedia();

  media.add('(prefers-reduced-motion: reduce)', () => {
    const still = () => {
      measure();
      // Nothing moves here, so work out the settled picture before showing it.
      for (let i = 0; i < 400; i++) field.step();
      draw();
      draw();
    };
    return watchSize(hero, still);
  });

  media.add('(prefers-reduced-motion: no-preference)', () => {
    let frame = 0;
    let last = 0;
    let owed = 0;
    let visible = true;
    /** Animation shown since heat was last added. Time off screen does not count. */
    let cooled = 0;
    let pointer: { u: number; v: number } | null = null;
    const sweep = { u: -0.05, active: false };

    const tick = (now: number) => {
      const elapsed = Math.min(last ? now - last : STEP_MS, LONGEST_FRAME_MS);
      owed = Math.min(owed + elapsed, STEP_MS * 4);
      last = now;
      // A source rather than one-off heat, so that `change` is nothing once a resting pointer has
      // no more to add.
      field.sources = pointer ? [...burners, { ...pointer, radius: 8.4, amount: 0.12 }] : burners;
      let change = 1;
      while (owed >= STEP_MS) {
        owed -= STEP_MS;
        if (sweep.active) {
          for (const line of lines) field.warm(sweep.u, line.centre / size.height, 9.1, 0.16);
        }
        change = field.step();
      }
      draw();
      cooled = pointer || sweep.active ? 0 : cooled + elapsed;
      const settling = change > SETTLED && cooled < LONGEST_SETTLE_MS;
      if (visible && (sweep.active || settling)) frame = requestAnimationFrame(tick);
      else stop();
    };
    const wake = () => {
      if (!frame && visible) frame = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
      owed = 0;
    };

    const onMove = (event: PointerEvent) => {
      const box = hero.getBoundingClientRect();
      pointer = {
        u: (event.clientX - box.left) / box.width,
        v: (event.clientY - box.top) / box.height,
      };
      wake();
    };
    const onLeave = () => {
      pointer = null;
      // The loop may have stopped under a resting pointer, and now there is heat to lose.
      wake();
    };

    const unwatchSize = watchSize(hero, () => {
      measure();
      draw();
      // The burners have moved with the name, so the heat needs time to follow.
      cooled = 0;
      wake();
    });
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
      else stop();
    });
    seen.observe(hero);

    // The one unprompted moment: the burners light, heat passes through the name once, and the
    // picture settles.
    const intro = gsap.to(sweep, {
      u: 1.05,
      duration: SWEEP_SECONDS,
      delay: 0.25,
      ease: 'sine.inOut',
      onStart: () => {
        sweep.active = true;
        wake();
      },
      onComplete: () => {
        sweep.active = false;
      },
    });

    hero.addEventListener('pointermove', onMove);
    hero.addEventListener('pointerdown', onMove);
    hero.addEventListener('pointerleave', onLeave);
    hero.addEventListener('pointercancel', onLeave);

    return () => {
      intro.kill();
      stop();
      seen.disconnect();
      unwatchSize();
      hero.removeEventListener('pointermove', onMove);
      hero.removeEventListener('pointerdown', onMove);
      hero.removeEventListener('pointerleave', onLeave);
      hero.removeEventListener('pointercancel', onLeave);
    };
  });
}

/**
 * One row of burners under the whole name. They are close enough to glow as a single band, so the
 * letters rest at nearly the same width and only stretch when the visitor adds heat.
 */
function burnerRow(cols: number, middle: number): HeatSource[] {
  const gaps = Math.max(2, Math.round(cols / BURNER_GAP));
  return Array.from({ length: gaps + 1 }, (_, i) => {
    const u = i / gaps;
    // Slow waves in height and strength keep the band from looking like a straight bar.
    return {
      u,
      v: middle + 0.08 + 0.03 * Math.sin(u * 5),
      radius: 20,
      amount: 0.004 * (1 + 0.25 * Math.sin(u * 8 + 2)),
    };
  });
}

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
const partsOf = (root: HTMLElement) => [...root.querySelectorAll<HTMLElement>('.letter, .space')];

function measureGlyphs(letters: HTMLElement[]): Map<HTMLElement, Glyph> {
  const at = (width: number) => {
    for (const el of letters) el.style.fontStretch = `${width}%`;
    return letters.map((el) => el.getBoundingClientRect().width);
  };
  const [narrow, normal, wide] = [at(50), at(100), at(150)];
  // The letters now hold a measuring width, so the next draw must set every one again.
  for (const el of letters) delete el.dataset.width;
  return new Map(letters.map((el, i) => [el, { narrow: narrow[i], normal: normal[i], wide: wide[i] }]));
}

/** Longest wait for the fonts before measuring with whatever is there. */
const FONT_WAIT_MS = 1200;

/** Runs `update` once the fonts are in, then whenever the element's width or height changes. */
function watchSize(element: HTMLElement, update: () => void): () => void {
  let known = '';
  let stopped = false;
  const observer = new ResizeObserver(() => {
    const next = `${element.clientWidth}x${element.clientHeight}`;
    if (next === known) return;
    known = next;
    update();
  });
  const begin = () => {
    if (stopped) return;
    if (known) update();
    else observer.observe(element);
  };
  const timer = window.setTimeout(begin, FONT_WAIT_MS);
  document.fonts.ready.then(() => {
    window.clearTimeout(timer);
    begin();
  });
  return () => {
    stopped = true;
    window.clearTimeout(timer);
    observer.disconnect();
  };
}
