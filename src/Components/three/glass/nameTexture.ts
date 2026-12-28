import * as THREE from "three";

/** One letter of the name in CSS pixels, relative to the stage. `y` is the baseline. */
export interface Glyph {
  ch: string;
  x: number;
  w: number;
  y: number;
}

/** The name exactly as the page lays it out; the 3D letters are built to match. */
export interface NameLayout {
  glyphs: Glyph[];
  em: number;
}

export interface NameTexture {
  tex: THREE.DataTexture;
  /** Rectangle covered by the texture, in em, relative to the first glyph's x and the last baseline (y up). */
  x: number;
  y: number;
  w: number;
  h: number;
}

const INF = 1e20;

// Felzenszwalb & Huttenlocher: exact squared distance transform of one row or column
function edt1d(grid: Float64Array, off: number, stride: number, n: number, f: Float64Array, v: Uint32Array, z: Float64Array) {
  v[0] = 0;
  z[0] = -INF;
  z[1] = INF;
  f[0] = grid[off];
  for (let q = 1, k = 0; q < n; q++) {
    f[q] = grid[off + q * stride];
    let s: number;
    do {
      const r = v[k];
      s = (f[q] - f[r] + q * q - r * r) / (q - r) / 2;
    } while (s <= z[k] && --k > -1);
    k++;
    v[k] = q;
    z[k] = s;
    z[k + 1] = INF;
  }
  for (let q = 0, k = 0; q < n; q++) {
    while (z[k + 1] < q) k++;
    const r = v[k];
    grid[off + q * stride] = f[r] + (q - r) * (q - r);
  }
}

function edt(grid: Float64Array, w: number, h: number) {
  const n = Math.max(w, h);
  const f = new Float64Array(n);
  const z = new Float64Array(n + 1);
  const v = new Uint32Array(n);
  for (let x = 0; x < w; x++) edt1d(grid, x, w, h, f, v, z);
  for (let y = 0; y < h; y++) edt1d(grid, y * w, 1, w, f, v, z);
}

/**
 * Draws the name with the page font and turns it into a signed distance field (in em, negative inside).
 * A distance field gives crisp edges at any zoom, plus free soft shadows and side walls.
 */
export function buildNameTexture(layout: NameLayout, family: string, weight: number, width: number): NameTexture {
  const { glyphs, em } = layout;
  const pad = 0.3;
  const x0 = Math.min(...glyphs.map((g) => g.x)) / em - pad;
  const x1 = Math.max(...glyphs.map((g) => g.x + g.w)) / em + pad;
  const base = Math.max(...glyphs.map((g) => g.y)) / em;
  const top = Math.min(...glyphs.map((g) => g.y)) / em - 0.74 - pad;
  const bottom = base + 0.02 + pad;
  const w = Math.round(width);
  const s = w / (x1 - x0); // texels per em
  const h = Math.round((bottom - top) * s);

  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.fillStyle = "#fff";
  ctx.textBaseline = "alphabetic";
  ctx.font = `${weight} ${s}px ${family}`;
  for (const g of glyphs) ctx.fillText(g.ch, (g.x / em - x0) * s, (g.y / em - top) * s);
  const a = ctx.getImageData(0, 0, w, h).data;

  const outer = new Float64Array(w * h);
  const inner = new Float64Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const v = a[i * 4 + 3] / 255;
    const d = 0.5 - v;
    outer[i] = v >= 1 ? 0 : v <= 0 ? INF : Math.max(0, d) ** 2;
    inner[i] = v >= 1 ? INF : v <= 0 ? 0 : Math.max(0, -d) ** 2;
  }
  edt(outer, w, h);
  edt(inner, w, h);

  const half = new Uint16Array(w * h);
  for (let y = 0; y < h; y++) {
    const from = (h - 1 - y) * w; // flip so v points up
    for (let x = 0; x < w; x++) {
      half[y * w + x] = THREE.DataUtils.toHalfFloat((Math.sqrt(outer[from + x]) - Math.sqrt(inner[from + x])) / s);
    }
  }
  const tex = new THREE.DataTexture(half, w, h, THREE.RedFormat, THREE.HalfFloatType);
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;

  const first = Math.min(...glyphs.map((g) => g.x)) / em;
  return { tex, x: x0 - first, y: base - bottom, w: x1 - x0, h: bottom - top };
}

/** Tileable noise: R soft clouds, G fine clouds, B vertical brushing, A white noise. Drives every bit of surface variation. */
export function buildNoise(size = 256): THREE.DataTexture {
  let seed = 7;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const lattice = (nx: number, ny: number) => {
    const g = new Float32Array(nx * ny).map(() => rnd());
    return (u: number, v: number) => {
      const x = u * nx;
      const y = v * ny;
      const xi = Math.floor(x);
      const yi = Math.floor(y);
      let fx = x - xi;
      let fy = y - yi;
      fx = fx * fx * (3 - 2 * fx);
      fy = fy * fy * (3 - 2 * fy);
      const at = (i: number, j: number) => g[(((yi + j) % ny) + ny) % ny * nx + ((((xi + i) % nx) + nx) % nx)];
      const lo = at(0, 0) + (at(1, 0) - at(0, 0)) * fx;
      const hi = at(0, 1) + (at(1, 1) - at(0, 1)) * fx;
      return lo + (hi - lo) * fy;
    };
  };
  const fbm = (base: number, octaves: number) => {
    const l = Array.from({ length: octaves }, (_, i) => lattice(base << i, base << i));
    return (u: number, v: number) => {
      let sum = 0;
      let amp = 1;
      let tot = 0;
      for (const f of l) {
        sum += f(u, v) * amp;
        tot += amp;
        amp *= 0.55;
      }
      return sum / tot;
    };
  };
  const soft = fbm(4, 5);
  const fine = fbm(24, 3);
  const brushA = lattice(128, 6);
  const brushB = lattice(64, 3);
  const px = new Uint8Array(size * size * 4);
  const to8 = (v: number) => Math.max(0, Math.min(255, Math.round(v * 255)));
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const i = (y * size + x) * 4;
      px[i] = to8((soft(u, v) - 0.5) * 1.7 + 0.5);
      px[i + 1] = to8((fine(u, v) - 0.5) * 1.5 + 0.5);
      px[i + 2] = to8(brushA(u, v) * 0.6 + brushB(u, v) * 0.4);
      px[i + 3] = to8(rnd());
    }
  }
  const tex = new THREE.DataTexture(px, size, size, THREE.RGBAFormat, THREE.UnsignedByteType);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}
