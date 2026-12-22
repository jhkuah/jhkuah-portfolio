import { describe, expect, it } from 'vitest';
import { pipePaths } from './pipes';

describe('pipePaths', () => {
  it('draws one line when every role sits in a single column', () => {
    const nodes = [1, 2, 3].map((stage) => ({ x: 10, y: stage * 200, stage }));
    expect(pipePaths(nodes, 900)).toEqual(['M10 200V900']);
  });

  it('branches for a parallel role and rejoins before the next stage', () => {
    const paths = pipePaths(
      [
        { x: 10, y: 0, stage: 1 },
        { x: 10, y: 300, stage: 2 },
        { x: 500, y: 300, stage: 2 },
        { x: 10, y: 700, stage: 3 },
      ],
      1000,
    );
    expect(paths).toHaveLength(2);
    expect(paths[1]).toMatch(/^M10 260H482/);
    expect(paths[1]).toMatch(/604H10$/);
  });

  it('runs a branch to the end when that role is still going', () => {
    const paths = pipePaths([{ x: 10, y: 0, stage: 1 }, { x: 500, y: 300, stage: 2 }], 1000);
    expect(paths[1]).toMatch(/V1000$/);
  });

  it('handles an empty list', () => {
    expect(pipePaths([], 100)).toEqual([]);
  });
});
