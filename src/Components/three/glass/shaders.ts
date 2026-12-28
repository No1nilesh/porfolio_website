/**
 * All GLSL for the reeded-glass hero.
 *
 * Everything the glass can see (letters, lamp, wall, floor, the other doors) is described
 * analytically in COMMON, so each rib can trace real refracted rays into the scene.
 * Units are metres. The floor is y = 0 and the camera looks down -z.
 */

/** Spectral samples: each one has its own index of refraction, RGB weight and sub-pixel offset. */
function spectrum(n: number, ior: number, dispersion: number) {
  const bump = (s: number, c: number, w: number) => Math.exp(-(((s - c) / w) ** 2));
  const s = Array.from({ length: n }, (_, i) => (i + 0.5) / n); // 0 red … 1 violet
  const raw = s.map((v) => [bump(v, 0.1, 0.3), bump(v, 0.5, 0.27), bump(v, 0.9, 0.3)]);
  const tot = [0, 1, 2].map((k) => raw.reduce((a, r) => a + r[k], 0));
  // Offsets are shuffled so edge smoothing and colour order stay unrelated
  const order = n === 8 ? [3, 6, 1, 4, 7, 2, 5, 0] : n === 6 ? [2, 5, 0, 3, 1, 4] : n === 5 ? [2, 4, 0, 3, 1] : [2, 0, 3, 1];
  const f = (v: number) => v.toFixed(5);
  return /* glsl */ `
const int N = ${n};
const float IOR[${n}] = float[${n}](${s.map((v) => f(ior + dispersion * (v - 0.5))).join(",")});
const float JIT[${n}] = float[${n}](${order.map((o) => f((o + 0.5) / n - 0.5)).join(",")});
const vec3 WGT[${n}] = vec3[${n}](${raw.map((r) => `vec3(${r.map((v, k) => f(v / tot[k])).join(",")})`).join(",")});
`;
}

const COMMON = /* glsl */ `
precision highp float;
precision highp int;
precision highp sampler2D;

uniform vec3 uCam;
uniform vec4 uFrus;     // left, bottom, right, top slopes of the view
uniform float uMirror;  // -1 while drawing the floor reflection
uniform float uPix;     // size of one pixel at distance 1
uniform vec3 uDoorX;    // left edge of each door, front track first
uniform vec3 uDoorZ;
uniform vec4 uDoor;     // width, stile, bottom rail, height
uniform vec4 uFlute;    // pitch, sine of the edge angle, thickness, valley share
uniform sampler2D uName;
uniform vec4 uNameMap;  // world → uv
uniform vec4 uNameP;    // z, depth, em, glow
uniform vec3 uKey;      // the warm lamp behind the doors
uniform vec4 uGate;     // the lit doorway in the far wall: centre x, half width, height, radiance
uniform vec2 uGlow;     // light it leaves on the wall around it, softness of its far jamb
uniform vec2 uKeyF;     // floor power, shadow softness
uniform float uWallZ;
uniform sampler2D uNoise;

const vec3 PAPER = vec3(.846, .822, .766);
const vec3 COOL = vec3(.74, .84, 1.);
const vec3 GLASS = vec3(.905, .955, .925);  // soda-lime glass is faintly green

float hash(float p) { p = fract(p * .1031); p *= p + 33.33; p *= p + p; return fract(p); }

// Lamp colour by brightness: deep ember, amber, then near-white
vec3 heat(float e) {
  vec3 c = mix(vec3(1., .33, .15), vec3(1., .39, .14), smoothstep(0., .9, e));
  c = mix(c, vec3(1., .74, .47), smoothstep(.8, 7., e));
  return c * e;
}

// ---- letters ------------------------------------------------------------

float nameSd(vec2 p) {
  vec2 uv = (p - uNameMap.xy) * uNameMap.zw;
  vec2 q = max(max(-uv, uv - 1.), 0.) / uNameMap.zw;
  return texture(uName, uv).r * uNameP.z + length(q);
}
float cover(float sd, float w) { return 1. - smoothstep(-w, w, sd); }

// Opal faces lit from inside: a touch dimmer at the rim
vec3 faceColour(vec2 p, float sd) {
  float rim = smoothstep(0., uNameP.z * .016, -sd);
  float near = exp(-abs(p.x - uGate.x) * .34 / uNameP.z);
  vec3 tint = mix(vec3(.985, .995, 1.02), vec3(1.05, 1., .93), near);
  float fall = mix(.7, 1.1, sqrt(near)) * mix(1.06, .9, smoothstep(0., uNameP.z * .75, p.y));
  return PAPER * tint * uNameP.w * fall * mix(.74, 1., rim) * (.94 + .12 * texture(uNoise, p * .19).r);
}

// ---- lamp, wall, floor --------------------------------------------------

float edge(float d, float w) { return smoothstep(-w, w, d); }

// The far doorway. \`p\` is where the ray meets the wall, \`s\` its slope. Near-white where the lamp stands,
// ember towards floor and lintel. The wall has thickness, so the ray may land on the reveal instead.
vec3 gate(vec2 p, vec2 s, float blur) {
  float w = blur + .005;
  float x = p.x - uGate.x;
  if (abs(x) > uGate.y + .3 + blur * 2. || p.y > uGate.z + .3) return vec3(0.);
  float open = edge(x + uGate.y, w) * smoothstep(-uGlow.y - w, uGlow.y * .4 + w, uGate.y - x) * edge(uGate.z - p.y, w);
  float y = p.y / uGate.z;
  float tall = smoothstep(.07, .58, y);
  tall = (.004 + .03 * smoothstep(0., .3, y) + tall * tall) * mix(1., .02, smoothstep(.52, 1., y));
  float across = (p.x + s.x * 1.2 - uKey.x) / (uGate.y * 1.1 + .07);
  vec3 c = heat(uGate.w * tall * mix(.1, 1., exp(-across * across)));
  // Reveal: lit from the room side, so it brightens with depth
  float x2 = x + s.x * .34;
  float hit = 1. - edge(uGate.y - abs(x2), w);
  float depth = clamp((uGate.y - abs(x)) / max(abs(x2) - abs(x), 1e-3), 0., 1.);
  c = mix(c, heat(uGate.w * .11 * sqrt(tall) * mix(.12, 1., depth * depth)), hit);
  return c * open;
}

float wallGlow(vec2 p) {
  vec2 d = (p - vec2(uGate.x, uGate.z * .5)) * vec2(1., .8);
  float r2 = dot(d, d);
  float a = 1. + 1.5 * r2, b = 1. + .16 * r2;
  return uGlow.x * (.9 / (a * sqrt(a)) + .1 / (b * sqrt(b)));
}

vec3 wallColour(vec2 p) {
  float plaster = texture(uNoise, p * .11).r * .6 + texture(uNoise, p * .43).g * .4;
  return heat(wallGlow(p) * (.62 + .76 * plaster));
}

// Warm light landing on the floor: around the letters, past the frames, through the ribs
vec3 lampOnFloor(vec3 p) {
  vec3 L = uKey - p;
  float r2 = dot(L, L);
  float e = uKeyF.x * L.y / (r2 * sqrt(r2));
  float run = p.z - uWallZ;
  e *= smoothstep(-.25 - .3 * run, .12, uGate.y + run * 1.05 - abs(p.x - uGate.x));
  vec3 c = vec3(e);
  float soft = uKeyF.y;
  float k = (uNameP.x - p.z) / L.z;
  if (k > 0. && k < 1.) c *= smoothstep(-soft * k - .004, soft * k + .004, nameSd(p.xy + L.xy * k));
  for (int i = 0; i < 3; i++) {
    k = (uDoorZ[i] - p.z) / L.z;
    if (k <= 0. || k >= 1.) continue;
    float x = p.x + L.x * k - uDoorX[i];
    float w = soft * k + .004;
    float inside = smoothstep(-w, w, x) * smoothstep(-w, w, uDoor.x - x);
    float pane = smoothstep(-w, w, x - uDoor.y) * smoothstep(-w, w, uDoor.x - uDoor.y - x);
    // Each rib gathers light into a line; the lines melt together with distance
    float q = w / uFlute.x;
    float keep = exp(-7. * q * q);
    float t = 6.2832 * (x - uDoor.y) / uFlute.x;
    vec3 ph = t + vec3(-.35, 0., .35);
    vec3 lines = .5 + .5 * cos(ph);
    lines = mix(vec3(1.), lines * lines * lines * 3.2, keep);
    c *= mix(vec3(1.), pane * GLASS * GLASS * .86 * lines, inside);
  }
  return c;
}

float fresnel(float c, float f0) { float m = 1. - clamp(c, 0., 1.); float m2 = m * m; return f0 + (1. - f0) * m2 * m2 * m; }

// ---- what a ray sees after it has left the last pane ----------------------

vec3 backdrop(vec3 o, vec3 d, float blur) {
  vec3 s = d / max(-d.z, .02);
  float tw = o.z - uWallZ, tn = o.z - uNameP.x;
  vec3 w = o + s * tw;
  vec3 col;
  if (w.y >= 0.) {
    col = wallColour(w.xy) + gate(w.xy, s.xy, blur * tw);
  } else {
    // Polished floor behind the doors: mirrored doorway and wall, plus the light it receives
    vec3 f = o + s * (o.y / max(-s.y, 1e-4));
    vec2 m = vec2(w.x, -w.y);
    float F = fresnel(-d.y, .05);
    col = (heat(wallGlow(m)) + gate(m, vec2(s.x, -s.y), .02 + .05 * m.y)) * F * .8;
    col += heat(1.) * lampOnFloor(f) * .006;
  }
  if (tn > 0.) {
    vec2 p = o.xy + s.xy * tn;
    if (p.y >= 0.) {
      float sd = nameSd(p);
      col = mix(col, faceColour(p, sd), cover(sd, blur * tn + .0012));
    } else {
      float sd = nameSd(vec2(p.x, -p.y));
      col += faceColour(p, sd) * cover(sd, .02 + .12 * -p.y) * fresnel(-d.y, .05) * .7;
    }
  }
  return col;
}

// ---- the glass ------------------------------------------------------------

// Normal of the ribbed face. Drawn glass is never perfect: ribs differ a little and lean along their height.
vec3 ribNormal(float x, float y, float door) {
  float s = x / uFlute.x, id = floor(s), t = s - id - .5;
  float a = hash(id + door * 37.), b = hash(id * 1.7 + 11. + door * 13.);
  float sway = sin(y * (1.3 + a * 1.1) + b * 40.) * .006 + sin(y * (3.7 + b) + a * 30.) * .0025;
  float v = uFlute.w * .5, k = uFlute.y * (.95 + .1 * a), m = abs(t);
  float n = m < .5 - v ? t / (.5 - v) * k : sign(t) * k * (.5 - m) / v;
  vec2 xy = vec2(n + sway, (b - .5) * .008);
  return vec3(xy, sqrt(1. - dot(xy, xy)));
}

float gasket(float inner) { return smoothstep(0., .035, inner); }

// Follow one ray through every door from \`from\` backwards, then into the backdrop
vec3 through(vec3 o, vec3 d, int from, float ior, float blur) {
  vec3 keep = vec3(1.);
  for (int i = from; i < 3; i++) {
    float t = (uDoorZ[i] - o.z) / d.z;
    if (t <= 0.) continue;
    vec3 p = o + d * t;
    float x = p.x - uDoorX[i];
    if (x < 0. || x > uDoor.x || p.y > uDoor.w) continue;
    float inner = min(min(x, uDoor.x - x) - uDoor.y, p.y - uDoor.z);
    if (inner < 0.) return keep * vec3(.010, .0075, .006);
    vec3 n = ribNormal(x - uDoor.y, p.y, float(i));
    vec3 q = refract(d, n, 1. / ior);
    float path = uFlute.z / max(-q.z, .1);
    p += q * path;
    d = refract(q, vec3(0., 0., 1.), ior);
    if (d.z > -.02) return keep * vec3(.004, .006, .006); // total internal reflection
    keep *= pow(GLASS, vec3(path / uFlute.z)) * mix(.25, 1., gasket(inner));
    o = p;
    blur *= 1.6;
  }
  return keep * backdrop(o, d, blur);
}

// ---- the dark room in front, as the glass and bronze mirror it -------------

float boxf(float x, float w, float f) { return clamp((min(x + f, w) - max(x - f, -w)) / (2. * f), 0., 1.); }

// A tall softbox standing at \`at\` (x, z). f is the filter half width in radians.
float softbox(vec3 p, vec3 r, vec2 at, float w, float f, float y0, float y1) {
  vec2 h = normalize(r.xz), to = at - p.xz;
  float ang = atan(h.x * to.y - h.y * to.x, dot(h, to));
  float y = p.y + r.y / length(r.xz) * length(to);
  return boxf(ang, w, f) * smoothstep(y0, y0 + 1.2, y) * (1. - smoothstep(y1 - 1.6, y1, y));
}

vec3 room(vec3 p, vec3 r, float f) {
  float aim = .1 + .9 * smoothstep(-2.6, 1.4, p.x);
  vec3 c = COOL * 19. * aim * softbox(p, r, vec2(-1.7, 4.6), .055, f, -.3, 4.6);
  c += COOL * 2.4 * (.35 + .65 * aim) * softbox(p, r, vec2(-5.4, 1.6), .34, f + .1, -.4, 4.6);
  c += vec3(1., .84, .68) * .6 * softbox(p, r, vec2(3.4, 9.), .42, f + .12, -.8, 3.4);
  return c + COOL * .02;
}
`;

const DOOR_VERT = /* glsl */ `
precision highp float;
uniform mat4 uVP;
uniform float uMirror;
uniform vec3 uDoorX;
uniform vec3 uDoorZ;
in vec3 position;
in vec3 normal;
in float aId;
out vec3 vPos;
out vec3 vNor;
flat out int vId;
out float vPolish;
void main() {
  vId = int(aId + .1);
  vPolish = aId - float(vId) > .2 ? 1. : 0.;
  vec3 p = position + vec3(uDoorX[vId], 0., uDoorZ[vId]);
  vPos = p;
  vNor = normal;
  gl_Position = uVP * vec4(p.x, p.y * uMirror, p.z, 1.);
}
`;

const FULL_VERT = /* glsl */ `
precision highp float;
in vec3 position;
out vec2 vUv;
void main() {
  vUv = position.xy * .5 + .5;
  gl_Position = vec4(position.xy, 1., 1.);
}
`;

const glassFrag = (n: number, ior: number, disp: number) => /* glsl */ `
${COMMON}
${spectrum(n, ior, disp)}
in vec3 vPos;
flat in int vId;
out vec4 outColor;

void main() {
  vec3 V = normalize(vPos - uCam);
  float px = uPix * (uCam.z - vPos.z);
  float x = vPos.x - uDoorX[vId] - uDoor.y;
  float inner = min(min(x, uDoor.x - 2. * uDoor.y - x), vPos.y - uDoor.z);

  vec3 n = ribNormal(x, vPos.y, float(vId));
  float F = fresnel(-dot(V, n), .043);

  // Every wavelength leaves the rib at its own angle; the offsets double as edge smoothing
  vec3 sum = vec3(0.);
  float blur = .004 + px * uFlute.y / uFlute.x / float(N);
  for (int i = 0; i < N; i++) sum += WGT[i] * through(vPos + vec3(JIT[i] * px, 0., .002), V, vId, IOR[i], blur);
  vec3 col = sum * (1. - F) * (1. - F);

  // First reflection on the ribbed face: one line of light per rib
  float foot = max(px / uFlute.x * uFlute.y * 2. / n.z, .012);
  col += F * room(vPos, reflect(V, n), foot) * gasket(inner);
  // Second, weaker one from the flat back face, bent again on its way out
  vec3 q = refract(V, n, 1. / 1.52);
  float x2 = x + 2. * uFlute.z * q.x / -q.z;
  vec3 n2 = ribNormal(x2, vPos.y, float(vId));
  vec3 r2 = refract(vec3(q.xy, -q.z), -n2, 1.52);
  if (r2.z > .02) col += (1. - F) * .04 * GLASS * room(vPos, r2, foot * 2.4) * gasket(inner);

  outColor = vec4(col, 1.);
}
`;

const FRAME_FRAG = /* glsl */ `
${COMMON}
in vec3 vPos;
in vec3 vNor;
in float vPolish;
flat in int vId;
out vec4 outColor;

void main() {
  vec3 V = normalize(vPos - uCam);
  vec3 n = normalize(vNor);
  float brush = texture(uNoise, vec2((vPos.x - uDoorX[vId]) * 6. + vPos.z * 5., vPos.y * .22)).b - .5;
  float patina = texture(uNoise, vec2(vPos.x * .9 + vPos.z, vPos.y * .6)).r;
  n = normalize(n + vec3(brush * .16, brush * .03, 0.));
  vec3 r = reflect(V, n);
  float rough = mix(mix(.14, .3, patina), .07, vPolish);
  vec3 bronze = mix(vec3(.26, .17, .105), vec3(.36, .24, .15), patina);
  bronze = mix(bronze, vec3(.62, .43, .27), vPolish);
  float streak = texture(uNoise, vec2((vPos.x - uDoorX[vId]) * 31. + vPos.z * 23., vPos.y * .13)).b;
  vec3 col = bronze * room(vPos, r, rough) * mix(.6, 1.2, streak * streak + .2);
  // The lamp grazes the edges that turn towards it
  vec3 L = uKey - vPos;
  float d2 = dot(L, L);
  float nl = max(dot(n, L) / sqrt(d2), 0.);
  col += bronze * heat(1.) * uKeyF.x * .25 * nl / d2;
  col *= mix(.35, 1., smoothstep(0., .25, vPos.y));
  outColor = vec4(col, 1.);
}
`;

const BACK_FRAG = /* glsl */ `
${COMMON}
uniform sampler2D uReflect;
uniform vec2 uRefSize;
in vec2 vUv;
out vec4 outColor;

// Blurred look into the mirrored render; the blur is far longer vertically, as on any polished floor
vec3 mirror(vec2 uv, float rh, float rv) {
  float lod = log2(max(max(rh, rv * .3) * uRefSize.y, 1.));
  vec3 c = vec3(0.);
  float w = 0.;
  for (int i = -5; i <= 5; i++) {
    float f = float(i) / 5., g = exp(-2.4 * f * f);
    c += g * textureLod(uReflect, uv + vec2(0., f * rv), lod).rgb;
    w += g;
  }
  return c / w;
}

vec3 floorColour(vec3 p, vec3 V, vec2 uv) {
  float cloud = texture(uNoise, p.xz * .17).r;
  float grain = texture(uNoise, p.xz * .9).g;
  float F = fresnel(-V.y, .04) * mix(1., .8, cloud);
  // The room behind the letters only mirrors the far wall
  if (p.z < uNameP.x) {
    vec3 s = V / -V.z;
    vec2 m = vec2(0., -p.y) + (p + s * (p.z - uWallZ)).xy * vec2(1., -1.);
    vec3 far = (heat(wallGlow(m)) + gate(m, vec2(s.x, -s.y), .015 + .06 * m.y)) * F * .75;
    return far + heat(1.) * lampOnFloor(p) * mix(.0025, .005, cloud);
  }
  float rough = mix(.75, 1.35, cloud) * mix(.9, 1.1, grain);
  float dist = length(p - uCam);
  // How far the mirrored ray still travels before it meets a door or the letters
  float trip = max(p.z - (p.z > uDoorZ.z ? uDoorZ.y : uNameP.x), 0.) / max(-V.z, .05);
  float spread = .075 * rough * trip / (dist + trip);
  float tall = uFrus.w - uFrus.y;
  vec2 wob = (vec2(grain, texture(uNoise, p.zx * .9 + .37).g) - .5) * vec2(.004, .003) * trip / (dist + trip);
  // Honed stone: the reflection is clear where things touch and gone a few steps later
  vec3 col = mirror(uv + wob, spread / tall, spread * 3.2 / tall) * F / (1. + 1.6 * trip * trip);
  col += heat(1.) * lampOnFloor(p) * mix(.045, .07, cloud);

  // Bronze threshold with one slot per track
  float th = smoothstep(uDoorZ.z - .085, uDoorZ.z - .08, p.z) * (1. - smoothstep(uDoorZ.x + .07, uDoorZ.x + .075, p.z));
  if (th > 0.) {
    float slots = 0.;
    for (int i = 0; i < 3; i++) slots = max(slots, 1. - smoothstep(.007, .014, abs(p.z - uDoorZ[i])));
    vec3 metal = mirror(uv, .016, .05) * vec3(.24, .165, .105) + vec3(.007, .0052, .004);
    col = mix(col, metal * (1. - .7 * slots), th);
  }
  return col;
}

void main() {
  vec3 s = vec3(mix(uFrus.xy, uFrus.zw, vUv), -1.);
  s.y *= uMirror;
  vec3 V = normalize(s);
  float tw = uCam.z - uWallZ, tn = uCam.z - uNameP.x;
  vec3 w = uCam + s * tw;
  vec3 col = vec3(0.);
  float edge = w.y / (tw * uPix);
  if (edge > -.5) {
    col = wallColour(w.xy) + gate(w.xy, s.xy, uPix * tw * .6);
  }
  if (edge < .5 && uMirror > 0.) {
    vec3 f = floorColour(uCam + s * (uCam.y / max(-s.y, 1e-4)), V, vUv);
    col = mix(f, col, clamp(edge + .5, 0., 1.));
  }

  if (tn > 0.) {
    vec2 p = uCam.xy + s.xy * tn;
    if (p.y > -.002) {
      float px = uPix * tn;
      float sd = nameSd(p);
      float a = cover(sd, px * .7);
      vec3 face = faceColour(p, sd);
      // Bronze returns: march back through the depth of the letter until the ray meets its side
      if (a < 1. && sd < uNameP.z * .14) {
        float side = 0., depth = 1.;
        vec2 dir = s.xy * uNameP.y / 10.;
        vec2 hit = p;
        for (int i = 1; i <= 10; i++) {
          vec2 h = p + dir * float(i);
          float c = cover(nameSd(h), px * .7);
          if (c > side) { if (side < .5) { hit = h; depth = float(i) / 10.; } side = c; }
        }
        if (side > 0.) {
          float e = px * 1.5;
          vec2 g = vec2(nameSd(hit + vec2(e, 0.)) - nameSd(hit - vec2(e, 0.)), nameSd(hit + vec2(0., e)) - nameSd(hit - vec2(0., e)));
          vec2 n = g / max(length(g), 1e-5);
          vec3 L = uKey - vec3(hit, uNameP.x - depth * uNameP.y);
          float nl = max(dot(n, L.xy), 0.) / dot(L, L);
          vec3 ret = vec3(.014, .010, .008) + vec3(.6, .44, .32) * heat(1.) * uKeyF.x * .5 * nl * (.06 + depth * depth);
          ret += PAPER * uNameP.w * .05 * exp(-depth * 6.);
          col = mix(col, ret, side);
        }
      }
      col = mix(col, face, a);
    }
  }
  outColor = vec4(col, 1.);
}
`;

const BLUR_DOWN = /* glsl */ `
precision highp float;
uniform sampler2D uTex;
uniform vec2 uStep;
uniform float uFirst;
in vec2 vUv;
out vec4 outColor;
vec3 tap(vec2 o) { return min(textureLod(uTex, vUv + o * uStep, 0.).rgb, vec3(40.)); }
void main() {
  vec3 c = tap(vec2(0.)) * 4. + tap(vec2(-1., -1.)) + tap(vec2(1., -1.)) + tap(vec2(-1., 1.)) + tap(vec2(1., 1.));
  c /= 8.;
  if (uFirst > .5) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(1.5, 9., l); }
  outColor = vec4(c, 1.);
}
`;

const BLUR_UP = /* glsl */ `
precision highp float;
uniform sampler2D uTex;
uniform sampler2D uBase;
uniform vec2 uStep;
uniform float uMix;
in vec2 vUv;
out vec4 outColor;
vec3 tap(vec2 o) { return textureLod(uTex, vUv + o * uStep, 0.).rgb; }
void main() {
  vec3 c = tap(vec2(-1., 0.)) + tap(vec2(1., 0.)) + tap(vec2(0., -1.)) + tap(vec2(0., 1.));
  c += 2. * (tap(vec2(-.5, -.5)) + tap(vec2(.5, -.5)) + tap(vec2(-.5, .5)) + tap(vec2(.5, .5)));
  outColor = vec4(textureLod(uBase, vUv, 0.).rgb + c / 12. * uMix, 1.);
}
`;

const FINAL_FRAG = /* glsl */ `
precision highp float;
uniform sampler2D uTex;
uniform sampler2D uBloom;
uniform vec4 uGrade;  // exposure, bloom, vignette, fade to ink
uniform vec2 uRes;
in vec2 vUv;
out vec4 outColor;

const vec3 INK = vec3(.003347, .003347, .004025); // #0b0b0d

// AgX (Troy Sobotka), polynomial fit by Benjamin Wrensch
vec3 agxCurve(vec3 x) {
  vec3 x2 = x * x, x4 = x2 * x2;
  return 15.5 * x4 * x2 - 40.14 * x4 * x + 31.96 * x4 - 6.868 * x2 * x + .4298 * x2 + .1191 * x - .00232;
}
vec3 agx(vec3 c) {
  const mat3 IN = mat3(.842479062253094, .0423282422610123, .0423756549057051, .0784335999999992, .878468636469772, .0784336, .0792237451477643, .0791661274605434, .879142973793104);
  const mat3 OUT = mat3(1.19687900512017, -.0528968517574562, -.0529716355144438, -.0980208811401368, 1.15190312990417, -.0980434501171241, -.0990297440797205, -.0989611768448433, 1.15107367264116);
  c = clamp((log2(max(IN * c, 1e-7)) + 12.47393) / 16.5, 0., 1.);
  c = max(agxCurve(c), 0.);
  // Look: a little more contrast and colour than the neutral base
  c = pow(c, vec3(1.32));
  float l = dot(c, vec3(.2126, .7152, .0722));
  c = max(l + (c - l) * mix(.78, 1.34, smoothstep(.0, .42, l)), 0.);
  return pow(max(OUT * c, 0.), vec3(2.2));
}
float rnd(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }

void main() {
  vec3 c = textureLod(uTex, vUv, 0.).rgb + textureLod(uBloom, vUv, 0.).rgb * uGrade.y;
  vec2 d = (vUv - vec2(.56, .54)) * vec2(1., .9);
  c *= uGrade.x * mix(1., smoothstep(1., .18, length(d)), uGrade.z);
  c = agx(c * uGrade.w);
  // Black is the page ink, so the scene dissolves into the next section without a seam
  c = INK + c * (1. - INK);
  c = mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c));
  // Triangular noise hides 8-bit steps in the dark gradients
  c += (rnd(gl_FragCoord.xy) + rnd(gl_FragCoord.xy + 91.7) - 1.) / 255.;
  outColor = vec4(c, 1.);
}
`;

export const shaders = { DOOR_VERT, FULL_VERT, glassFrag, FRAME_FRAG, BACK_FRAG, BLUR_DOWN, BLUR_UP, FINAL_FRAG };
