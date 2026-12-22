import { describe, expect, it } from 'vitest';
import { HeatField } from './heat';

const run = (field: HeatField, steps: number) => {
  let change = 0;
  for (let i = 0; i < steps; i++) change = field.step();
  return change;
};

describe('HeatField', () => {
  it('never leaves the 0 to 1 range, however much heat is added', () => {
    const field = new HeatField(40, 20);
    for (let i = 0; i < 200; i++) {
      field.warm(0.5, 0.5, 8, 5);
      field.step();
    }
    expect(Math.max(...field.cells)).toBeLessThanOrEqual(1);
    expect(Math.min(...field.cells)).toBeGreaterThanOrEqual(0);
  });

  it('spreads heat to nearby cells, and more of it upwards', () => {
    const field = new HeatField(41, 41);
    field.warm(0.5, 0.5, 3, 1);
    expect(field.sample(0.5, 0.35)).toBe(0);
    run(field, 30);
    expect(field.sample(0.5, 0.35)).toBeGreaterThan(field.sample(0.5, 0.65));
    expect(field.sample(0.5, 0.65)).toBeGreaterThan(0);
  });

  it('cools to nothing once the heat is gone', () => {
    const field = new HeatField(40, 20);
    field.warm(0.5, 0.5, 10, 1);
    run(field, 900);
    expect(Math.max(...field.cells)).toBeLessThan(0.001);
  });

  it('settles under a steady source, so animation can stop', () => {
    const field = new HeatField(40, 20);
    field.sources = [{ u: 0.5, v: 0.5, radius: 6, amount: 0.05 }];
    expect(run(field, 900)).toBeLessThan(0.0005);
    expect(field.sample(0.5, 0.5)).toBeGreaterThan(0.1);
  });

  it('keeps its picture when copied to a field of another size', () => {
    const before = new HeatField(40, 20);
    before.warm(0.25, 0.5, 8, 1);
    const after = new HeatField(20, 40);
    after.copyFrom(before);
    expect(after.sample(0.25, 0.5)).toBeGreaterThan(0.8);
    expect(after.sample(0.9, 0.5)).toBe(0);
  });

  it('reads the nearest edge for points outside the field', () => {
    const field = new HeatField(10, 10);
    field.warm(0, 0, 3, 1);
    expect(field.sample(-4, -4)).toBe(field.sample(0, 0));
    expect(field.sample(Number.NaN, 0)).toBe(field.sample(0, 0));
  });
});
