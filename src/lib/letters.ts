/** How much room a letter takes, in pixels, at three settings of the font's width axis. */
export interface Glyph {
  narrow: number;
  normal: number;
  wide: number;
}

export const MIN_WIDTH = 50;
export const MAX_WIDTH = 150;
/** Extra width a letter at full heat gets over a cold one. */
const EXPANSION = 90;

const limit = (width: number) => Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, width));

export function advance(glyph: Glyph, width: number): number {
  const w = limit(width);
  return w <= 100
    ? glyph.narrow + ((glyph.normal - glyph.narrow) * (w - 50)) / 50
    : glyph.normal + ((glyph.wide - glyph.normal) * (w - 100)) / 50;
}

/**
 * Picks a width for each letter so that hot letters expand, cold ones give way,
 * and the whole line always takes up `target` pixels.
 */
export function solveWidths(glyphs: Glyph[], heat: number[], target: number): number[] {
  const widthsFor = (base: number) => glyphs.map((_, i) => limit(base + (heat[i] ?? 0) * EXPANSION));
  const total = (base: number) =>
    widthsFor(base).reduce((sum, width, i) => sum + advance(glyphs[i], width), 0);

  let low = MIN_WIDTH - EXPANSION;
  let high = MAX_WIDTH;
  for (let i = 0; i < 24; i++) {
    const middle = (low + high) / 2;
    if (total(middle) < target) low = middle;
    else high = middle;
  }
  return widthsFor((low + high) / 2);
}
