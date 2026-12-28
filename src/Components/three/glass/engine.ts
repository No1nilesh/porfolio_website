import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { buildNameTexture, buildNoise, type NameLayout, type NameTexture } from "./nameTexture";
import { shaders } from "./shaders";

export interface StageLayout {
  w: number;
  h: number;
  name: NameLayout;
  /** Where the middle and right leaves park: left edge in CSS pixels. */
  park: [number, number];
  small: boolean;
}

/** Art direction per format. Positions are fractions of the stage, sizes are CSS pixels at rest. */
interface Rig {
  em: number; // height of the type's em box in metres
  dist: number; // camera to letters
  eye: [number, number]; // vanishing point
  pitch: number; // width of one rib
  stile: number;
  gate: number; // where the lit doorway sits, as a share of the width
  gateHalf: number; // its half width in metres
  rise: number; // how far the eye lifts to clear the letters on its way through
  wallZ: number;
  samples: number;
}

const DESKTOP: Rig = { em: 0.975, dist: 8.9, eye: [0.43, 0.38], pitch: 20, stile: 11, gate: 0.8, gateHalf: 0.3, rise: 0, wallZ: -3.7, samples: 8 };
const MOBILE: Rig = { em: 0.55, dist: 6.4, eye: [0.4, 0.4], pitch: 12, stile: 6, gate: 0.78, gateHalf: 0.2, rise: 0.6, wallZ: -3.2, samples: 6 };

const FONT = '"Geist", ui-sans-serif, system-ui, sans-serif';
const INTRO_END = 4.6;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const span = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
const ease = (t: number) => t * t * (3 - 2 * t);
/** A heavy leaf: slow to start, quick through the middle, then a long run-out into its damper. */
const heavy = (t: number) => 1 - (1 - t) ** 4 * (1 + 4 * t + 10 * t * t);
const out = (t: number) => 1 - (1 - t) ** 3;

type U = Record<string, THREE.IUniform>;

export class GlassHero {
  private gl: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private post = new THREE.Scene();
  private cam = new THREE.Camera();
  private quad: THREE.Mesh;
  private frames: THREE.Mesh | null = null;
  private glass: THREE.Mesh | null = null;
  private back: THREE.Mesh;
  private mats: Record<string, THREE.RawShaderMaterial> = {};
  private name: NameTexture | null = null;
  private nameKey = "";
  private noise = buildNoise();
  private blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
  private hdr!: THREE.WebGLRenderTarget;
  private refl!: THREE.WebGLRenderTarget;
  private down: THREE.WebGLRenderTarget[] = [];
  private up: THREE.WebGLRenderTarget[] = [];
  private u: U;

  private lay: StageLayout | null = null;
  private rig = DESKTOP;
  private world = { m: 1, camX: 0, camY: 0, camZ: 0, nameZ: 0, dw: 1, st: 0.05, closed: [0, 0, 0], rest: [0, 0, 0], gate: 0, seam: 0, gateH: 3 };

  private raf = 0;
  private last = 0;
  private clock = 0;
  private introT = 0;
  private playing = false;
  private progress = 0;
  private aim = { x: 0, y: 0 };
  private look = { x: 0, y: 0 };
  private frozen: { t?: number; p?: number; k?: number; x?: number; y?: number } | null = null;
  private ratio = 1;
  private slow = 0;
  private fast = 0;
  readonly canvas: HTMLCanvasElement;
  /** Look-dev only: passes to leave out while profiling. */
  skip: Record<string, boolean> = {};

  private host: HTMLElement;
  private calm: boolean;

  constructor(host: HTMLElement, calm: boolean) {
    this.host = host;
    this.calm = calm;
    this.gl = new THREE.WebGLRenderer({ antialias: false, alpha: false, depth: false, stencil: false, powerPreference: "high-performance" });
    this.gl.autoClear = false;
    this.gl.setClearColor(0x000000, 1);
    this.canvas = this.gl.domElement;
    this.canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
    host.appendChild(this.canvas);

    const v = (value: unknown) => ({ value });
    this.u = {
      uVP: v(new THREE.Matrix4()),
      uCam: v(new THREE.Vector3()),
      uFrus: v(new THREE.Vector4()),
      uMirror: v(1),
      uPix: v(0.001),
      uDoorX: v(new THREE.Vector3()),
      uDoorZ: v(new THREE.Vector3()),
      uDoor: v(new THREE.Vector4()),
      uFlute: v(new THREE.Vector4()),
      uName: v(null),
      uNameMap: v(new THREE.Vector4()),
      uNameP: v(new THREE.Vector4()),
      uKey: v(new THREE.Vector3()),
      uGate: v(new THREE.Vector4()),
      uGlow: v(new THREE.Vector2(0, 0.1)),
      uKeyF: v(new THREE.Vector2(70, 0.07)),
      uWallZ: v(-4),
      uNoise: v(this.noise),
      uReflect: v(this.blank),
      uRefSize: v(new THREE.Vector2()),
    };

    const tri = new THREE.BufferGeometry();
    tri.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    this.quad = new THREE.Mesh(tri);
    this.quad.frustumCulled = false;
    this.post.add(this.quad);
    this.back = new THREE.Mesh(tri);
    this.back.frustumCulled = false;
    this.back.renderOrder = 3;
    this.scene.add(this.back);
  }

  private raw(vertexShader: string, fragmentShader: string, uniforms: U, depth = false) {
    return new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader, fragmentShader, uniforms, depthTest: depth, depthWrite: depth, side: THREE.DoubleSide });
  }

  private buildMaterials() {
    const s = shaders;
    const v = (value: unknown) => ({ value });
    const n = this.rig.samples;
    this.mats = {
      glass: this.raw(s.DOOR_VERT, s.glassFrag(n, 1.52, 0.04), { ...this.u }, true),
      glassLow: this.raw(s.DOOR_VERT, s.glassFrag(4, 1.52, 0.04), { ...this.u }, true),
      frame: this.raw(s.DOOR_VERT, s.FRAME_FRAG, { ...this.u }, true),
      back: this.raw(s.FULL_VERT, s.BACK_FRAG, { ...this.u }, true),
      down: this.raw(s.FULL_VERT, s.BLUR_DOWN, { uTex: v(null), uStep: v(new THREE.Vector2()), uFirst: v(0) }),
      up: this.raw(s.FULL_VERT, s.BLUR_UP, { uTex: v(null), uBase: v(null), uStep: v(new THREE.Vector2()), uMix: v(1) }),
      final: this.raw(s.FULL_VERT, s.FINAL_FRAG, { uTex: v(null), uBloom: v(null), uGrade: v(new THREE.Vector4(1, 0.05, 0.6, 1)), uRes: v(new THREE.Vector2()) }),
    };
    this.mats.back.depthWrite = false;
    this.back.material = this.mats.back;
  }

  /** Font, textures, geometry and shader compilation. Resolves once the first frame can be shown. */
  async init(layout: StageLayout) {
    await Promise.race([document.fonts.load(`500 200px ${FONT}`, "Nilesh Gautam"), new Promise((r) => setTimeout(r, 3000))]);
    this.rig = layout.small ? MOBILE : DESKTOP;
    this.buildMaterials();
    this.setLayout(layout);
    this.quad.material = this.mats.final;
    await this.gl.compileAsync(this.scene, this.cam);
    for (const k of ["glassLow", "down", "up", "final"]) {
      this.quad.material = this.mats[k];
      await this.gl.compileAsync(this.post, this.cam);
    }
  }

  // ---- layout -------------------------------------------------------------

  setLayout(l: StageLayout) {
    this.lay = l;
    const r = this.rig;
    const g = l.name.glyphs;
    const em = l.name.em;
    const first = Math.min(...g.map((q) => q.x));

    // Letters only need redrawing when their arrangement changes, not when the page is merely scaled
    const key = g.map((q) => `${q.ch}${((q.x - first) / em).toFixed(2)},${((q.y - g[0].y) / em).toFixed(2)}`).join();
    if (key !== this.nameKey) {
      this.name?.tex.dispose();
      this.name = buildNameTexture(l.name, FONT, 500, l.small ? 1100 : 2400);
      this.nameKey = key;
      this.u.uName.value = this.name.tex;
    }
    const nt = this.name!;

    // Metres per CSS pixel on the plane of the letters; the camera is solved so they land on the DOM heading
    const m = r.em / em;
    const base = Math.max(...g.map((q) => q.y));
    const lift = 0.013;
    const floorPx = base + lift * em;
    const ex = r.eye[0] * l.w;
    const ey = r.eye[1] * l.h;
    const pitch = r.pitch * m * 0.955;
    const gap = 0.075 * (r.em / 0.975);
    const nameZ = -2 * gap - 0.82 * pitch;
    const camX = (ex - l.w / 2) * m;
    const camY = (floorPx - ey) * m;
    const camZ = nameZ + r.dist;
    const st = r.stile * m * 0.955;

    const at = (px: number, z: number) => camX + (((px - ex) * m) / r.dist) * (camZ - z);
    const z = [0, -gap, -2 * gap];
    const left = at(0, z[0]) - 0.12;
    const right = at(l.w, z[2]) + 0.12;
    const dw = (right - left + 2 * st) / 3;
    const ribs = Math.round((dw - 2 * st) / pitch);
    const p = (dw - 2 * st) / ribs;
    const top = camY + ((ey * m) / r.dist) * (camZ + 1) + 0.6;

    const w = this.world;
    w.m = m;
    w.camX = camX;
    w.camY = camY;
    w.camZ = camZ;
    w.nameZ = nameZ;
    w.dw = dw;
    w.st = st;
    w.closed = [left, left + 2 * (dw - st), left + dw - st];
    w.rest = [left - dw - 0.2, at(l.park[1], z[1]) - st / 2, at(l.park[0], z[2]) - st / 2];
    w.gate = at(r.gate * l.w, r.wallZ);
    w.seam = at(0.345 * l.w, r.wallZ);
    // The lintel sits just under the nav whatever the format
    w.gateH = camY + (((ey - 0.075 * l.h) * m) / r.dist) * (camZ - r.wallZ);

    const u = this.u;
    u.uDoorZ.value.set(z[0], z[1], z[2]);
    u.uDoor.value.set(dw, st, st * 1.15, top);
    u.uFlute.value.set(p, 0.52, p * 0.24, 0.07);
    u.uNameMap.value.set((first - l.w / 2) * m + nt.x * r.em, (lift + nt.y) * r.em, 1 / (nt.w * r.em), 1 / (nt.h * r.em));
    u.uNameP.value.set(nameZ, r.em * 0.075, r.em, 3);
    u.uWallZ.value = r.wallZ;

    this.buildDoors(dw, st, top, l.small);
    this.resize();
  }

  private buildDoors(dw: number, st: number, top: number, small: boolean) {
    this.frames?.geometry.dispose();
    this.glass?.geometry.dispose();
    const deep = st * 1.05;
    const rail = st * 1.15;
    const bev = st * 0.24;
    const parts: THREE.BufferGeometry[] = [];
    const seg = small ? 1 : 2;
    const box = (id: number, w: number, h: number, d: number, x: number, y: number, z: number, r: number) => {
      const g = new RoundedBoxGeometry(w, h, d, seg, r);
      g.translate(x, y, z);
      g.deleteAttribute("uv");
      g.setAttribute("aId", new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(id), 1));
      parts.push(g);
    };
    const panes: number[] = [];
    const ids: number[] = [];
    for (let i = 0; i < 3; i++) {
      const y0 = 0.012;
      box(i, st, top, deep, st / 2, top / 2 + y0, 0, bev);
      box(i, st, top, deep, dw - st / 2, top / 2 + y0, 0, bev);
      box(i, dw - 2 * st + 0.002, rail, deep * 0.92, dw / 2, rail / 2 + y0, 0, bev);
      // Slim glazing beads step down from the frame to the pane
      const b = st * 0.26;
      box(i, b, top, deep * 0.5, st + b / 2, top / 2 + rail, 0, b * 0.3);
      box(i, b, top, deep * 0.5, dw - st - b / 2, top / 2 + rail, 0, b * 0.3);
      box(i, dw - 2 * st, b, deep * 0.5, dw / 2, rail + b / 2 + y0, 0, b * 0.3);
      // Pull bar on the leading stile, at hand height: this is what tells you how tall the doors are
      if (i !== 1) {
        const hx = i === 0 ? dw - st / 2 : st / 2;
        box(i + 0.25, st * 0.42, 0.7, st * 0.42, hx, 1.14, deep / 2 + st * 0.7, st * 0.14);
        for (const dy of [-0.27, 0.27]) box(i + 0.25, st * 0.24, st * 0.24, st * 0.7, hx, 1.14 + dy, deep / 2 + st * 0.35, st * 0.05);
      }
      const x0 = st;
      const x1 = dw - st;
      panes.push(x0, rail, 0, x1, rail, 0, x1, top, 0, x0, rail, 0, x1, top, 0, x0, top, 0);
      for (let k = 0; k < 6; k++) ids.push(i);
    }
    const frame = mergeGeometries(parts)!;
    parts.forEach((g) => g.dispose());
    const pane = new THREE.BufferGeometry();
    pane.setAttribute("position", new THREE.BufferAttribute(new Float32Array(panes), 3));
    pane.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(panes.length).map((_, i) => (i % 3 === 2 ? 1 : 0)), 3));
    pane.setAttribute("aId", new THREE.BufferAttribute(new Float32Array(ids), 1));

    if (!this.frames || !this.glass) {
      this.frames = new THREE.Mesh(frame, this.mats.frame);
      this.glass = new THREE.Mesh(pane, this.mats.glass);
      for (const [o, k] of [[this.frames, 1], [this.glass, 2]] as const) {
        o.frustumCulled = false;
        o.renderOrder = k;
        this.scene.add(o);
      }
    } else {
      this.frames.geometry = frame;
      this.glass.geometry = pane;
    }
  }

  private resize() {
    const l = this.lay!;
    const cap = l.small ? 2 : 1.6;
    this.ratio = this.ratio === 1 ? Math.min(window.devicePixelRatio || 1, cap) : this.ratio;
    const w = Math.max(2, Math.round(l.w * this.ratio));
    const h = Math.max(2, Math.round(l.h * this.ratio));
    this.gl.setPixelRatio(1);
    this.gl.setSize(w, h, false);
    this.freeTargets();
    const opt = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, stencilBuffer: false } as const;
    this.hdr = new THREE.WebGLRenderTarget(w, h, { ...opt, samples: 4, depthBuffer: true });
    this.refl = new THREE.WebGLRenderTarget(Math.ceil(w / 2), Math.ceil(h / 2), { ...opt, depthBuffer: true, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
    this.down = [];
    this.up = [];
    for (let i = 1; i <= 6; i++) {
      const a = Math.max(2, Math.ceil(w / 2 ** i));
      const b = Math.max(2, Math.ceil(h / 2 ** i));
      this.down.push(new THREE.WebGLRenderTarget(a, b, { ...opt, depthBuffer: false }));
      if (i < 6) this.up.push(new THREE.WebGLRenderTarget(a, b, { ...opt, depthBuffer: false }));
    }
    this.u.uRefSize.value.set(this.refl.width, this.refl.height);
  }

  private freeTargets() {
    for (const t of [this.hdr, this.refl, ...this.down, ...this.up]) t?.dispose();
  }

  // ---- choreography ---------------------------------------------------------

  /** Everything that moves is a pure function of intro time, scroll progress, a slow clock and the pointer. */
  private pose() {
    const w = this.world;
    const u = this.u;
    const l0 = this.lay!;
    const f = this.frozen;
    const t = f?.t ?? this.introT;
    const p = f?.p ?? this.progress;
    const k = f?.k ?? this.clock;
    const px = f?.x ?? this.look.x;
    const py = f?.y ?? this.look.y;
    const r = this.rig;

    // Intro. A far door opens behind the closed glass, the letters walk up to it, then the leaves part
    // and the light swings away to the right.
    const crack = ease(span(t, 0.05, 1.3));
    const near = out(span(t, 0.1, 2.4));
    const left = heavy(span(t, 0.85, 3.7));
    const mid = heavy(span(t, 1.0, 4.1));
    const right = heavy(span(t, 1.9, 4.4));
    const sweep = heavy(span(t, 0.9, 4.2));

    // Scroll. Two leaves cross, a gap opens dead ahead, the camera goes through it over the letters,
    // and the far door closes.
    const slide = ease(span(p, 0.02, 0.7));
    const dolly = ease(p) * 1.1;
    const swing = ease(span(p, 0.02, 0.56));
    const shut = ease(span(p, 0.64, 0.95));

    const gapX = w.camX;
    const half = 0.36;
    (u.uDoorX.value as THREE.Vector3).set(
      mix(mix(w.closed[0], w.rest[0], left), gapX + half, slide),
      mix(mix(w.closed[1], w.rest[1], right), gapX + half + 0.9, slide),
      mix(mix(w.closed[2], w.rest[2], mid), gapX - half - w.dw, slide),
    );

    const np = u.uNameP.value as THREE.Vector4;
    np.x = w.nameZ - (1 - near) * 2.1;
    np.w = 3 * mix(0.2, 1, near);

    // The lamp behind the far door drifts on two unrelated slow periods, so it never visibly loops
    const gx = mix(mix(w.seam, w.gate, sweep), gapX + 0.05, swing);
    const open = crack * (1 - shut);
    (u.uGate.value as THREE.Vector4).set(gx, r.gateHalf * mix(0.04, 1, crack) * (1 - shut), w.gateH, 15 * mix(0.5, 1, crack) * (1 - shut * 0.4));
    (u.uGlow.value as THREE.Vector2).set((l0.small ? 0.2 : 0.32) * open, mix(0.13, 0.012, swing) * (1 - shut));
    (u.uKey.value as THREE.Vector3).set(
      gx + (Math.sin(k * 0.11) * 0.16 + Math.sin(k * 0.047 + 1.3) * 0.12) * (1 - swing) + px * 0.1,
      w.gateH * 0.49 + Math.sin(k * 0.083 + 0.6) * 0.06,
      r.wallZ + 0.15,
    );
    (u.uKeyF.value as THREE.Vector2).x = 70 * open;

    // Off-axis camera: the pointer moves the eye while the letters stay locked to the page
    const l = l0;
    const ox = px * 0.1;
    const oy = -py * 0.04;
    const cx = w.camX + ox;
    const cy = w.camY + oy;
    const dist = r.dist;
    const L = (-(l.w / 2) * w.m - cx) / dist;
    const R = ((l.w / 2) * w.m - cx) / dist;
    const T = (w.camY + r.eye[1] * l.h * w.m - cy) / dist;
    const B = (w.camY - (1 - r.eye[1]) * l.h * w.m - cy) / dist;
    const cz = w.camZ * (1 - dolly) + (1 - out(span(t, 0, INTRO_END))) * 0.5;
    this.setCamera(cx, cy + r.rise * ease(span(p, 0.15, 0.7)), cz, L, R, T, B);

    const g = this.mats.final.uniforms.uGrade.value as THREE.Vector4;
    // The eye adapts as it walks into the light
    g.set(mix(1, 0.5, ease(span(p, 0.42, 0.7))), 0.05, 0.6, 1 - ease(span(p, 0.92, 0.985)));
  }

  private proj = new THREE.Matrix4();
  private view = new THREE.Matrix4();
  private setCamera(x: number, y: number, z: number, L: number, R: number, T: number, B: number) {
    const n = 0.03;
    this.proj.makePerspective(L * n, R * n, T * n, B * n, n, 40);
    this.view.makeTranslation(-x, -y, -z);
    (this.u.uVP.value as THREE.Matrix4).multiplyMatrices(this.proj, this.view);
    (this.u.uCam.value as THREE.Vector3).set(x, y, z);
    (this.u.uFrus.value as THREE.Vector4).set(L, B, R, T);
    this.u.uPix.value = (R - L) / this.hdr.width;
  }

  // ---- frame ------------------------------------------------------------------

  private pass(mat: THREE.RawShaderMaterial, target: THREE.WebGLRenderTarget | null) {
    this.quad.material = mat;
    this.gl.setRenderTarget(target);
    this.gl.render(this.post, this.cam);
  }

  private render() {
    const { gl, u, mats, glass, frames, cam } = this;
    if (!glass || !frames) return;
    this.pose();

    // 1. The mirrored world, half size, for the polished floor
    const c = u.uCam.value as THREE.Vector3;
    u.uMirror.value = -1;
    c.y = -c.y;
    glass.material = mats.glassLow;
    u.uReflect.value = this.blank;
    gl.setRenderTarget(this.refl);
    gl.clear(true, true, false);
    if (!this.skip.refl) gl.render(this.scene, cam);

    // 2. The real one
    u.uMirror.value = 1;
    c.y = -c.y;
    glass.material = mats.glass;
    u.uReflect.value = this.refl.texture;
    glass.visible = !this.skip.glass;
    frames.visible = !this.skip.frames;
    this.back.visible = !this.skip.back;
    gl.setRenderTarget(this.hdr);
    gl.clear(true, true, false);
    gl.render(this.scene, cam);
    glass.visible = frames.visible = this.back.visible = true;

    // 3. Bloom, grade
    let src: THREE.WebGLRenderTarget = this.hdr;
    if (!this.skip.bloom) this.down.forEach((d, i) => {
      const q = mats.down.uniforms;
      q.uTex.value = src.texture;
      q.uStep.value.set(1 / src.width, 1 / src.height);
      q.uFirst.value = i === 0 ? 1 : 0;
      this.pass(mats.down, d);
      src = d;
    });
    if (!this.skip.bloom) for (let i = this.up.length - 1; i >= 0; i--) {
      const q = mats.up.uniforms;
      q.uTex.value = src.texture;
      q.uBase.value = this.down[i].texture;
      q.uStep.value.set(1 / src.width, 1 / src.height);
      this.pass(mats.up, this.up[i]);
      src = this.up[i];
    }
    const q = mats.final.uniforms;
    q.uTex.value = this.hdr.texture;
    q.uBloom.value = src.texture;
    if (!this.skip.final) this.pass(mats.final, null);
  }

  private tick = (now: number) => {
    this.raf = requestAnimationFrame(this.tick);
    const dt = Math.min(0.05, (now - this.last) / 1000 || 0);
    this.last = now;
    this.clock += dt;
    if (this.playing) this.introT = Math.min(INTRO_END, this.introT + dt);
    const f = 1 - Math.exp(-dt * 1.8);
    this.look.x += (this.aim.x - this.look.x) * f;
    this.look.y += (this.aim.y - this.look.y) * f;
    this.render();
  };

  start() {
    if (this.raf || !this.lay) return;
    if (this.calm) return this.render();
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.tick);
  }
  stop() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }
  intro() {
    this.playing = true;
    if (this.calm) this.introT = INTRO_END;
  }
  setProgress(p: number) {
    this.progress = p;
    if (this.calm) this.render();
  }
  setPointer(x: number, y: number) {
    this.aim.x = x;
    this.aim.y = y;
  }
  /** Look-dev only: hold a chosen moment still. */
  freeze(f: { t?: number; p?: number; k?: number; x?: number; y?: number }) {
    this.frozen = { t: INTRO_END, k: 0, x: 0, y: 0, ...f };
    this.render();
  }

  dispose() {
    this.stop();
    this.freeTargets();
    this.frames?.geometry.dispose();
    this.glass?.geometry.dispose();
    this.quad.geometry.dispose();
    Object.values(this.mats).forEach((m) => m.dispose());
    this.name?.tex.dispose();
    this.noise.dispose();
    this.blank.dispose();
    this.gl.dispose();
    this.gl.forceContextLoss();
    this.canvas.remove();
  }

  adapt() {
    return [this.slow, this.fast, this.host];
  }
}
