import { describe, expect, it } from 'vitest';
import { advance, MAX_WIDTH, MIN_WIDTH, solveWidths, type Glyph } from './letters';

const glyph: Glyph = { narrow: 40, normal: 60, wide: 100 };
const letters = Array.from({ length: 6 }, () => glyph);
const lineLength = (widths: number[]) =>
  widths.reduce((sum, width, i) => sum + advance(letters[i], width), 0);

describe('solveWidths', () => {
  it('fills the line exactly, whatever the heat', () => {
    for (const heat of [[0, 0, 0, 0, 0, 0], [1, 0, 0, 0, 0, 0], [0.2, 0.9, 0.4, 0, 0.7, 1]]) {
      expect(lineLength(solveWidths(letters, heat, 380))).toBeCloseTo(380, 1);
    }
  });

  it('makes hotter letters wider and colder ones narrower', () => {
    const cold = solveWidths(letters, [0, 0, 0, 0, 0, 0], 380);
    const hot = solveWidths(letters, [0, 0, 1, 0, 0, 0], 380);
    expect(hot[2]).toBeGreaterThan(cold[2]);
    expect(hot[0]).toBeLessThan(cold[0]);
  });

  it('stays inside what the font supports when the line cannot fit', () => {
    for (const target of [10, 5000]) {
      for (const width of solveWidths(letters, [1, 0, 0.5, 0, 0, 0], target)) {
        expect(width).toBeGreaterThanOrEqual(MIN_WIDTH);
        expect(width).toBeLessThanOrEqual(MAX_WIDTH);
      }
    }
  });
});
