import { expect, test, type Page } from '@playwright/test';
import { person, skillGroups, skillLabel, usesOfSkill } from '../src/data/resume';

declare global {
  interface Window {
    /** How many times the hero heat has been drawn. */
    heatDraws: number;
  }
}

/** Counts hero frames, and keeps the drawn picture readable after each frame. */
async function watchHeat(page: Page): Promise<void> {
  await page.addInitScript(() => {
    window.heatDraws = 0;
    const draw = WebGL2RenderingContext.prototype.drawArrays;
    WebGL2RenderingContext.prototype.drawArrays = function (...args) {
      window.heatDraws++;
      draw.apply(this, args);
    };
    const getContext = HTMLCanvasElement.prototype.getContext as (...args: unknown[]) => unknown;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, options?: object) {
      return getContext.call(this, type, { ...options, preserveDrawingBuffer: true });
    } as typeof HTMLCanvasElement.prototype.getContext;
  });
}

/** The hero heat as a small grid of red levels from 0 to 255. Red rises with temperature. */
function heatPicture(page: Page): Promise<number[]> {
  return page.evaluate(() => {
    const canvas = document.querySelector<HTMLCanvasElement>('[data-heat]')!;
    const gl = canvas.getContext('webgl2')!;
    const { width, height } = canvas;
    const pixels = new Uint8Array(width * height * 4);
    gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
    const [cols, rows] = [32, 16];
    const totals = new Array<number>(cols * rows).fill(0);
    const counts = new Array<number>(cols * rows).fill(0);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const cell = Math.floor((y / height) * rows) * cols + Math.floor((x / width) * cols);
        totals[cell] += pixels[(y * width + x) * 4];
        counts[cell]++;
      }
    }
    return totals.map((total, i) => total / counts[i]);
  });
}

const average = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;
const difference = (a: number[], b: number[]) => average(a.map((value, i) => Math.abs(value - b[i])));

/** Waits until the heat has been drawn at least once and then stays still for half a second. */
async function heatToStop(page: Page): Promise<void> {
  await expect
    .poll(
      () =>
        page.evaluate(async () => {
          const before = window.heatDraws;
          await new Promise((resolve) => setTimeout(resolve, 500));
          return before > 0 && window.heatDraws === before;
        }),
      { message: 'the hero should stop drawing', timeout: 12_000 },
    )
    .toBe(true);
}

/** Opens the home page and waits for the opening sweep (0.25s delay, 1.5s long) and its cooling. */
async function openSettled(page: Page): Promise<void> {
  await page.goto('/');
  await page.waitForTimeout(2000);
  await heatToStop(page);
}

test.describe('hero heat', () => {
  test.beforeEach(({ page }) => watchHeat(page));

  test('finishes cooling after the visitor scrolls away and back', async ({ page }) => {
    await openSettled(page);
    const rest = average(await heatPicture(page));

    for (let i = 0; i <= 40; i++) await page.mouse.move(250 + i * 20, 250);
    const hot = average(await heatPicture(page));
    expect(hot).toBeGreaterThan(rest + 3);

    // Leave the hero over the header, and scroll off before the heat has time to cool.
    await page.mouse.move(640, 10);
    await page.evaluate(() => window.scrollTo({ top: 3000, behavior: 'instant' }));
    await page.waitForTimeout(4000);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await page.waitForTimeout(500);
    await heatToStop(page);

    const cooled = average(await heatPicture(page));
    expect(cooled - rest).toBeLessThan((hot - rest) / 3);
  });

  test('lines up with the name again after a phone is rotated', async ({ page }) => {
    await page.setViewportSize({ width: 844, height: 390 });
    await openSettled(page);
    const fresh = await heatPicture(page);

    await page.setViewportSize({ width: 390, height: 844 });
    await openSettled(page);
    await page.setViewportSize({ width: 844, height: 390 });
    await page.waitForTimeout(500);
    await heatToStop(page);

    expect(difference(await heatPicture(page), fresh)).toBeLessThan(4);
  });

  for (const [device, viewport] of Object.entries({
    desktop: { width: 1440, height: 900 },
    phone: { width: 390, height: 844 },
  })) {
    test(`letters rest at nearly the same width and stretch under the pointer on a ${device}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await openSettled(page);
      const words = page.locator('[data-name] [data-word]');
      const widths = () =>
        words.evaluateAll((all) =>
          all.map((word) =>
            [...word.querySelectorAll<HTMLElement>('.letter')].map((letter) => Number(letter.dataset.width)),
          ),
        );

      const rest = await widths();
      for (const word of rest) expect(Math.max(...word) - Math.min(...word)).toBeLessThan(15);

      const box = (await words.nth(1).locator('.letter').first().boundingBox())!;
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.waitForTimeout(500);
      await heatToStop(page);
      const [, [heated]] = await widths();
      expect(heated).toBeGreaterThan(rest[1][0] + 20);
    });
  }

  test('stops drawing under a resting mouse, then wakes when it moves or leaves', async ({ page }) => {
    await openSettled(page);
    const draws = () => page.evaluate(() => window.heatDraws);

    await page.mouse.move(640, 300);
    await page.waitForTimeout(500);
    await heatToStop(page);

    let before = await draws();
    await page.mouse.move(700, 320);
    await expect.poll(draws).toBeGreaterThan(before + 5);
    await heatToStop(page);

    before = await draws();
    await page.mouse.move(640, 10);
    await expect.poll(draws).toBeGreaterThan(before + 5);
  });
});

for (const width of [1280, 390]) {
  test(`the current job comes first in Work and Experience at ${width}px wide`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    /** Names in the order a visitor meets them: down the page, then left to right. */
    const inOrder = (section: string) =>
      page.locator(`${section} article`).evaluateAll((articles) =>
        articles
          .map((article) => ({ id: article.id, box: article.getBoundingClientRect() }))
          .sort((a, b) => Math.round(a.box.top - b.box.top) || a.box.left - b.box.left)
          .map(({ id }) => id),
      );
    expect(await inOrder('#work')).toEqual(['exchange', 'last-rep-standing', 'cutilah', 'storefront']);
    expect(await inOrder('#experience')).toEqual([
      'role-exchange',
      'role-freelance',
      'role-bixtech',
      'role-k-youth',
      'role-top-glove',
      'role-utp',
    ]);
  });
}

for (const [device, viewport] of Object.entries({
  desktop: { width: 1280, height: 720 },
  phone: { width: 375, height: 667 },
})) {
  test(`name, headline, current job and contact show without scrolling on a ${device}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/');
    const hero = page.locator('[data-hero]');
    await expect(hero.locator('[data-name]')).toBeInViewport({ ratio: 1 });
    await expect(hero.getByText(person.headline)).toBeInViewport({ ratio: 1 });
    await expect(hero.getByText(`${person.role} ${person.currentWork}`)).toBeInViewport({ ratio: 1 });
    await expect(hero.getByRole('link', { name: 'Email me' })).toBeInViewport({ ratio: 1 });
  });
}

test('every skill shows where it was used without any interaction', async ({ page }) => {
  await page.goto('/');
  const rows = page.locator('#skills li');
  const skills = skillGroups.flatMap((group) => group.skills);
  await expect(rows).toHaveCount(skills.length);
  for (const [i, skill] of skills.entries()) {
    await expect(rows.nth(i)).toContainText(skillLabel(skill));
    const links = await rows
      .nth(i)
      .getByRole('link')
      .evaluateAll((all) => all.map((link) => ({ label: link.textContent, href: link.getAttribute('href') })));
    expect(links).toEqual(usesOfSkill(skill.id));
  }
  await expect(rows.filter({ hasText: 'Astro' })).toHaveText(
    /Used in Regulated digital assets exchange and E-commerce storefront$/,
  );
  await expect(rows.filter({ hasText: 'Tailwind CSS' })).toHaveText(
    /Used in Regulated digital assets exchange, Last Rep Standing and Cutilah$/,
  );
});

test('a skill leads to the work that used it, by keyboard', async ({ page }) => {
  await page.goto('/');
  await page.locator('#skills').getByRole('link', { name: 'Freelance Web Developer' }).focus();
  await page.keyboard.press('Tab');
  await expect(page.locator('#skills li', { hasText: 'MedusaJS' }).getByRole('link')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#storefront$/);
  await expect(page.locator('#storefront h3')).toBeInViewport();
});
