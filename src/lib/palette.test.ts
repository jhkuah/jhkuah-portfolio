import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { HEAT_STOPS } from './palette';

const css = readFileSync(new URL('../styles/global.css', import.meta.url), 'utf8');

it('has the same colours as the CSS variables, cold to hot', () => {
  const names = ['cold', 'dusk', 'plum', 'ember', 'flame', 'glow', 'white-hot'];
  const inCss = names.map((name) => css.match(new RegExp(`--${name}: (#[0-9a-f]{6});`))?.[1]);
  expect(HEAT_STOPS).toEqual(inCss);
});
