export interface HeatSource {
  /** Position from 0 to 1 across and down the field. */
  u: number;
  v: number;
  /** In cells. */
  radius: number;
  /** Heat added at the centre on every step. */
  amount: number;
}

const COOLING = 0.987;
/** Heat rises: each cell takes this much more from the cell below than from the others around it. */
const RISE = 4.5;

/** A small grid of temperatures from 0 to 1 that spread, rise and cool. */
export class HeatField {
  readonly cols: number;
  readonly rows: number;
  cells: Float32Array;
  sources: HeatSource[] = [];
  private lit: Float32Array;
  private next: Float32Array;

  constructor(cols: number, rows: number) {
    this.cols = Math.max(2, Math.floor(cols));
    this.rows = Math.max(2, Math.floor(rows));
    const size = this.cols * this.rows;
    this.cells = new Float32Array(size);
    this.lit = new Float32Array(size);
    this.next = new Float32Array(size);
  }

  /** Takes over the temperatures of another field, stretched to fit this one. */
  copyFrom(other: HeatField): void {
    for (let y = 0; y < this.rows; y++) {
      for (let x = 0; x < this.cols; x++) {
        this.cells[y * this.cols + x] = other.sample(x / (this.cols - 1), y / (this.rows - 1));
      }
    }
  }

  /** Adds heat once, strongest at the centre. */
  warm(u: number, v: number, radius: number, amount: number): void {
    this.addHeat(this.cells, { u, v, radius, amount });
  }

  /** Advances one tick and returns the largest temperature change, so callers can stop when settled. */
  step(): number {
    const { cols, rows, cells, lit, next } = this;
    lit.set(cells);
    for (const source of this.sources) this.addHeat(lit, source);

    let change = 0;
    for (let y = 0; y < rows; y++) {
      const row = y * cols;
      const up = y > 0 ? -cols : 0;
      const down = y < rows - 1 ? cols : 0;
      for (let x = 0; x < cols; x++) {
        const i = row + x;
        const left = x > 0 ? i - 1 : i;
        const right = x < cols - 1 ? i + 1 : i;
        const sum = lit[i] * 4 + lit[left] + lit[right] + lit[i + up] + lit[i + down] * RISE;
        const value = (sum / (7 + RISE)) * COOLING;
        const difference = value > cells[i] ? value - cells[i] : cells[i] - value;
        if (difference > change) change = difference;
        next[i] = value;
      }
    }
    this.cells = next;
    this.next = cells;
    return change;
  }

  /** Temperature at a point from 0 to 1 across and down. Points outside read the nearest edge. */
  sample(u: number, v: number): number {
    const x = Math.round(clamp(u) * (this.cols - 1));
    const y = Math.round(clamp(v) * (this.rows - 1));
    return this.cells[y * this.cols + x];
  }

  private addHeat(target: Float32Array, { u, v, radius, amount }: HeatSource): void {
    const cx = u * (this.cols - 1);
    const cy = v * (this.rows - 1);
    const top = Math.max(0, Math.ceil(cy - radius));
    const bottom = Math.min(this.rows - 1, Math.floor(cy + radius));
    const start = Math.max(0, Math.ceil(cx - radius));
    const end = Math.min(this.cols - 1, Math.floor(cx + radius));
    for (let y = top; y <= bottom; y++) {
      for (let x = start; x <= end; x++) {
        const distance = Math.hypot(x - cx, y - cy) / radius;
        if (distance >= 1) continue;
        const i = y * this.cols + x;
        target[i] = Math.min(1, target[i] + amount * (1 - distance));
      }
    }
  }
}

function clamp(value: number): number {
  return Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0;
}
