import { describe, expect, it } from 'vitest';
import { pipePaths } from './pipes';

describe('pipePaths', () => {
  it('draws one line from the newest role to the oldest when they sit in a single column', () => {
    const nodes = [3, 2, 1].map((stage, i) => ({ x: 10, y: 200 + i * 200, stage }));
    expect(pipePaths(nodes)).toEqual(['M10 200V600']);
  });

  it('branches for a parallel role and rejoins before the stage below', () => {
    const paths = pipePaths([
      { x: 10, y: 0, stage: 3 },
      { x: 10, y: 300, stage: 2 },
      { x: 500, y: 300, stage: 2 },
      { x: 10, y: 700, stage: 1 },
    ]);
    expect(paths).toHaveLength(2);
    expect(paths[1]).toMatch(/^M10 260H482/);
    expect(paths[1]).toMatch(/604H10$/);
  });

  it('starts a parallel role of the newest stage at its own node, with nothing above it', () => {
    const paths = pipePaths([
      { x: 10, y: 0, stage: 2 },
      { x: 500, y: 0, stage: 2 },
      { x: 10, y: 400, stage: 1 },
    ]);
    expect(paths[1]).toMatch(/^M500 0V286/);
    expect(paths[1]).toMatch(/304H10$/);
  });

  it('ends a parallel role of the oldest stage at its own node', () => {
    const paths = pipePaths([
      { x: 10, y: 0, stage: 2 },
      { x: 10, y: 300, stage: 1 },
      { x: 500, y: 300, stage: 1 },
    ]);
    expect(paths[0]).toBe('M10 0V300');
    expect(paths[1]).toMatch(/^M10 260H482/);
    expect(paths[1]).toMatch(/V300$/);
  });

  it('handles an empty list', () => {
    expect(pipePaths([])).toEqual([]);
  });
});
