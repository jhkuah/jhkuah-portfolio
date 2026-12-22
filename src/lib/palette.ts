/** Thermal camera palette, cold to hot. The same values are CSS variables in global.css. */
export const HEAT_STOPS = ['#130d3d', '#2b1a6b', '#7b1f8f', '#c8325f', '#f0713a', '#fbbd3b', '#fff4d6'];

export function toRgb(hex: string): [number, number, number] {
  const value = Number.parseInt(hex.slice(1), 16);
  return [(value >> 16) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255];
}

/** Values for an SVG feComponentTransfer table, which recolours a grey image as heat. */
export function filterTable(channel: 0 | 1 | 2): string {
  return HEAT_STOPS.map((stop) => toRgb(stop)[channel].toFixed(3)).join(' ');
}
