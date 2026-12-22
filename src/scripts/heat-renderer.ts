import type { HeatField } from '../lib/heat';
import { HEAT_STOPS, toRgb } from '../lib/palette';

export interface HeatRenderer {
  /** `band` is the top and bottom of the name, from 0 to 1. Only that strip may get fully hot. */
  resize(width: number, height: number, band: [number, number]): void;
  draw(field: HeatField): void;
}

const VERTEX = `#version 300 es
in vec2 position;
out vec2 uv;
void main() {
  uv = vec2(position.x * 0.5 + 0.5, 0.5 - position.y * 0.5);
  gl_Position = vec4(position, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 color;
uniform sampler2D heat;
uniform vec2 grid;
uniform vec2 band;

const vec3 STOPS[${HEAT_STOPS.length}] = vec3[](${HEAT_STOPS.map(
  (stop) => `vec3(${toRgb(stop).map((part) => part.toFixed(4)).join(',')})`,
).join(',')});

// Smooth (cubic B-spline) reading of a coarse grid, using four linear samples.
float readHeat(vec2 at) {
  vec2 p = at * grid - 0.5;
  vec2 f = fract(p);
  vec2 cell = p - f;
  vec2 f2 = f * f;
  vec2 f3 = f2 * f;
  vec2 w0 = (1.0 - 3.0 * f + 3.0 * f2 - f3) / 6.0;
  vec2 w1 = (4.0 - 6.0 * f2 + 3.0 * f3) / 6.0;
  vec2 w3 = f3 / 6.0;
  vec2 w2 = 1.0 - w0 - w1 - w3;
  vec2 low = w0 + w1;
  vec2 high = w2 + w3;
  vec2 a = (cell - 0.5 + w1 / low) / grid;
  vec2 b = (cell + 1.5 + w3 / high) / grid;
  return low.y * (low.x * texture(heat, a).r + high.x * texture(heat, vec2(b.x, a.y)).r)
       + high.y * (low.x * texture(heat, vec2(a.x, b.y)).r + high.x * texture(heat, b).r);
}

vec3 palette(float level) {
  float at = clamp(level, 0.0, ${(HEAT_STOPS.length - 1.001).toFixed(3)});
  int i = int(at);
  return mix(STOPS[i], STOPS[i + 1], fract(at));
}

float noise(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
  float h = readHeat(uv);
  // White text needs a dark enough background: hot only behind the large name, cooler behind
  // small text, and cold at the edges so the image joins the page.
  float inBand = smoothstep(band.x - 0.16, band.x, uv.y) * (1.0 - smoothstep(band.y - 0.02, band.y + 0.05, uv.y));
  float hottest = mix(2.1, 3.5, inBand);
  float edge = smoothstep(0.0, 0.1, uv.y) * smoothstep(0.0, 0.06, 1.0 - uv.y);
  float level = hottest * (1.0 - exp(-2.1 * h)) * edge;

  vec3 shade = palette(level);
  // Lines of equal temperature.
  float rings = level * 3.5;
  float spread = fwidth(rings);
  float line = 1.0 - smoothstep(0.0, 1.4, abs(fract(rings - 0.5) - 0.5) / max(spread, 0.0001));
  shade += line * smoothstep(0.0, 0.004, spread) * 0.13;
  shade += (noise(gl_FragCoord.xy) - 0.5) * 0.03;
  color = vec4(shade, 1.0);
}`;

/** Draws the heat field with WebGL. Returns null when WebGL2 is missing; the CSS background stays. */
export function createHeatRenderer(canvas: HTMLCanvasElement): HeatRenderer | null {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' });
  const program = gl && link(gl);
  if (!gl || !program) {
    canvas.hidden = true;
    return null;
  }

  canvas.addEventListener('webglcontextlost', () => {
    canvas.style.visibility = 'hidden';
  });

  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'position');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const [key, value] of [
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
  ]) {
    gl.texParameteri(gl.TEXTURE_2D, key, value);
  }
  const grid = gl.getUniformLocation(program, 'grid');
  const band = gl.getUniformLocation(program, 'band');

  return {
    resize(width, height, [top, bottom]) {
      const density = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * density);
      canvas.height = Math.round(height * density);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(band, top, bottom);
    },
    draw(field) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, field.cols, field.rows, 0, gl.RED, gl.FLOAT, field.cells);
      gl.uniform2f(grid, field.cols, field.rows);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}

function link(gl: WebGL2RenderingContext): WebGLProgram | null {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;
  console.warn('Heat field turned off:', gl.getProgramInfoLog(program));
  return null;
}
