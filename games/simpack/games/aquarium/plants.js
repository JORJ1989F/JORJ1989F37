// SimPack - Home Aquarium: living plants. Every leaf is bent, swayed and lit on its own.
// Produced by Jack Orville Rose Jr
import * as THREE from 'three';
import { tank, tankDepth, MIRROR_LAYER, NOISE3, HX, HZ, U } from './optics.js';
import { mix, st, clamp, vn, fb } from './fish.js';
import { floorY, sandEdge } from './scape.js';

const L3 = h => new THREE.Color(h);
// leaf outline: width at t, cup, ruffle
const SHAPES = {
  ribbon: { nl: 15, nw: 2, w: t => (.55 + .45 * st(0, .1, t)) * (1 - .75 * st(.86, 1, t)), cup: .22, ruf: 0 },
  sword: { nl: 16, nw: 6, w: t => t < .4 ? .07 + .03 * st(.3, .4, t) : .1 + .9 * Math.sin(Math.PI * Math.pow(clamp((t - .4) / .6), .8)) ** .85, cup: .16, ruf: .05 },
  crypt: { nl: 15, nw: 3, w: t => t < .34 ? .1 : .1 + .9 * Math.sin(Math.PI * Math.pow(clamp((t - .34) / .66), .72)) ** .8, cup: .2, ruf: .13 },
  anubias: { nl: 10, nw: 6, w: t => t < .36 ? .07 : .07 + .93 * Math.sin(Math.PI * Math.pow(clamp((t - .36) / .64), .66)) ** .62, cup: .14, ruf: .03 },
  fern: { nl: 14, nw: 4, w: t => t < .16 ? .1 : .1 + .9 * Math.sin(Math.PI * Math.pow(clamp((t - .16) / .84), .8)) ** .7, cup: .1, ruf: .12 },
  stemleaf: { nl: 3, nw: 2, w: t => .12 + .88 * Math.sin(Math.PI * Math.pow(t, .72)) ** .8, cup: .3, ruf: .03 },
  stem: { nl: 8, nw: 1, w: () => 1, cup: 0, ruf: 0 },
  blade: { nl: 3, nw: 1, w: t => 1 - .8 * t * t, cup: 0, ruf: 0 },
  root: { nl: 7, nw: 1, w: t => 1 - .6 * t, cup: 0, ruf: 0 }
};
function leafGeo(S) { const P = [], N = [], UV = [], I = []; for (let i = 0; i <= S.nl; i++) { const t = i / S.nl, w = Math.max(.004, S.w(t)); for (let j = 0; j <= S.nw; j++) { const s = j / S.nw * 2 - 1, z = S.cup * s * s * w * .5 + S.ruf * Math.sin(t * (S.rf || 13) + (s > 0 ? 1.4 : 0)) * Math.abs(s) * Math.abs(s); P.push(s * .5 * w, t, z); N.push(-s * S.cup * 1.6, 0, 1); UV.push(s * .5 + .5, t); } } for (let i = 0; i < S.nl; i++) for (let j = 0; j < S.nw; j++) { const a = i * (S.nw + 1) + j, b = a + S.nw + 1; I.push(a, a + 1, b, a + 1, b + 1, b); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setIndex(I); return g; }
// moss: a soft thread with tiny leaflets all the way round, never a flat fern
function mossGeo() { const P = [], N = [], UV = [], I = [], ST = 6, at = t => [Math.sin(t * 3.1) * .07, t, Math.cos(t * 2.3) * .06 - .06]; for (let i = 0; i <= ST; i++) { const t = i / ST, c = at(t), w = .020 * (1 - .6 * t); P.push(c[0] - w, c[1], c[2], c[0] + w, c[1], c[2]); N.push(-.5, 0, 1, .5, 0, 1); UV.push(0, t, 1, t); if (i) { const o = i * 2; I.push(o - 2, o - 1, o, o - 1, o + 1, o); } } for (let i = 0; i < 15; i++) { const t = .05 + i / 15 * .93, a = i * 2.399 + vn(i * 1.3, 4) * 1.2, c = at(t), l = (.15 + .13 * vn(i * 2.1, 9)) * (1 - .45 * t), up = .30 + .5 * vn(i * 3.7, 2), dx = Math.cos(a), dz = Math.sin(a), o = P.length / 3, w = .042; P.push(c[0] - dz * w, c[1], c[2] + dx * w, c[0] + dz * w, c[1], c[2] - dx * w, c[0] + dx * l, c[1] + l * up, c[2] + dz * l); for (let k = 0; k < 3; k++) { N.push(dx * .4, .75, dz * .4 + .3); UV.push(k / 2, t); } I.push(o, o + 1, o + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setIndex(I); return g; }
function padGeo() { const P = [0, 0, 0], N = [0, 0, 1], UV = [.5, 0], I = [], n = 18, m = 3; for (let r = 1; r <= m; r++) for (let i = 0; i < n; i++) { const a = i / n * 6.283, k = r / m, notch = 1 - .32 * Math.exp(-(((a - Math.PI) / .28) ** 2)); P.push(Math.sin(a) * .5 * k * notch, Math.cos(a) * .5 * k * notch * 1.08, .10 * k * k - .06 * (r === m)); N.push(-Math.sin(a) * .35 * k, -Math.cos(a) * .35 * k, 1); UV.push(a / 6.283, k); } for (let i = 0; i < n; i++) { I.push(0, 1 + (i + 1) % n, 1 + i); for (let r = 0; r < m - 1; r++) { const a = 1 + r * n + i, b = 1 + r * n + (i + 1) % n; I.push(a, b, a + n, b, b + n, a + n); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setIndex(I); return g; }

const VP = `attribute vec4 iL, iM; varying vec2 vU; varying vec4 vM; varying vec3 vAxis; uniform float uT, uFlow; uniform vec2 uKind; 
#ifdef SHADOWPASS
uniform float uLevel;
#endif
vec3 current(vec2 r, float ph, float h){ float a = uT * (.85 + .3 * fract(ph * 3.7)), g = .6 + .4 * sin(uT * .13 + r.x * 3.); float s = .55 + .45 * smoothstep(-.6, .5, r.x); vec2 d = vec2(-.55 + sin(a + r.x * 5. + ph) * .5 + sin(a * 2.3 + ph * 2. + r.y * 9.) * .22, sin(a * .8 + r.x * 7. + ph * 1.4) * .5 + .12); return vec3(d.x, 0., d.y) * h * h * s * g * uFlow; }
vec3 g_n; vec3 leaf(vec3 p){ float t = p.y, L = iL.x, W = iL.y, a = iL.z, k = abs(iL.w) < .01 ? .01 : iL.w, th = a + k * t; vec2 c = vec2(cos(a) - cos(th), sin(th) - sin(a)) / k * L; vec3 up = vec3(-cos(th), sin(th), 0.);
  float tw = (fract(iM.x * 5.3) - .5) * uKind.x * t; vec3 wd = vec3(0., 0., 1.) * cos(tw) + up * sin(tw), nn = up * cos(tw) - vec3(0., 0., 1.) * sin(tw); g_n = nn; vec3 q = vec3(c, 0.);
  mat3 im = mat3(instanceMatrix); vec3 root = instanceMatrix[3].xyz; if (uKind.y > .5) { float mx = uLevel - .004 - root.y, ov = q.y - mx; if (ov > -.02) { float o2 = max(ov, 0.); q.x += o2 * .92; q.y = mx - .02 * exp(-(ov + .02) * 40.) ; g_n = mix(nn, vec3(0., 1., 0.), smoothstep(-.02, .02, ov)); wd = mix(wd, vec3(0., 0., 1.), smoothstep(-.02, .02, ov)); } }
  q += wd * p.x * W + g_n * p.z * W; float h = iM.z + (im * q).y; vec3 D = current(root.xz, iM.x * 6.28, max(h, 0.)) * .22 + vec3(sin(uT * 1.7 + iM.x * 40. + t * 3.), 0., cos(uT * 1.4 + iM.x * 31.)) * t * t * L * .05 * uFlow; q += D * im; return q; }`;
const VERT = `transformed = leaf(position); vU = uv; vM = iM;`;
const VN = `{ vec3 tmp = leaf(position); vec3 e = leaf(position + vec3(0., .02, 0.)) - tmp; vAxis = normalize(mat3(instanceMatrix) * (e + 1e-6)); objectNormal = normalize(g_n + vec3(0., 0., 1.) * normal.x * .8 + normalize(e + 1e-6) * normal.y); }`;
const FP = `varying vec2 vU; varying vec4 vM; varying vec3 vAxis; uniform vec3 uC1, uC2, uC3; uniform vec4 uVein; uniform float uLeafAlgae, uSick; ${NOISE3}`;
// uVein: kind (0 parallel, 1 pinnate, 2 arched, 3 fern, 4 plain, 5 pad), count, strength, midrib
const COL = `{ float t = vU.y, s = vU.x * 2. - 1.; float r = vM.y; vec3 C = mix(uC1, uC2, smoothstep(.1, 1., t) * .55 + (r - .5) * .7 + .1); C = mix(C, uC3, smoothstep(.55, 1.15, r + t * .35) * .55); float v = 0., fw; vec3 side = normalize(cross(vAxis, g_nw)); float lean = 0.;
  if (uVein.x < .5) { float q = s * uVein.y; fw = fwidth(q); float a = abs(fract(q) - .5) * 2.; v = smoothstep(.6, 1., a) * smoothstep(1., .4, fw); lean = (fract(q) - .5) * smoothstep(1., .4, fw); float cr = smoothstep(.93, 1., abs(fract(t * 46. + s * .4) - .5) * 2.) * .5; v = max(v, cr * smoothstep(1.2, .3, fwidth(t * 46.))); }
  else if (uVein.x < 1.5) { float q = (t * 1.0 - abs(s) * .13) * uVein.y; fw = fwidth(q); float a = abs(fract(q) - .5) * 2.; v = smoothstep(.72, 1., a) * smoothstep(.9, .3, fw) * smoothstep(1., .7, abs(s)); lean = (fract(q) - .5) * .7; }
  else if (uVein.x < 2.5) { float w = sin(3.14159 * clamp((t - .4) / .6, 0., 1.)); float q = s * uVein.y; fw = fwidth(q); float a = abs(fract(q + .5) - .5) * 2.; v = smoothstep(.86, 1., 1. - a) * smoothstep(1., .3, fw) * step(.38, t); float q2 = t * 40. - abs(s) * 5.; float a2 = abs(fract(q2) - .5) * 2.; v = max(v, smoothstep(.85, 1., a2) * .4 * smoothstep(.9, .3, fwidth(q2))); lean = (fract(q) - .5) * .5; }
  else if (uVein.x < 3.5) { float q = (t - abs(s) * .1) * uVein.y; fw = fwidth(q); v = smoothstep(.7, 1., abs(fract(q) - .5) * 2.) * .8 * smoothstep(.9, .3, fw); float bl = n3(vec3(vU * vec2(9., 30.), r * 9.)); C *= .8 + .4 * bl; lean = (bl - .5) * 1.2; }
  float mid = smoothstep(.16, .03, abs(s)) * uVein.w; C = mix(C, C * 1.7 + vec3(.03, .035, .01), v * uVein.z); C = mix(C, C * 1.8 + vec3(.04, .05, .015), mid); float n = fb3(vW * 70. + r * 9.); C *= .78 + .44 * n;
  if (uVein.x > 4.5 && uVein.x < 5.5) { float q = vU.x * 14.; float a = abs(fract(q) - .5) * 2.; C = mix(C, C * 1.6, smoothstep(.8, 1., a) * .4 * smoothstep(.1, .4, t)); C *= .85 + .3 * smoothstep(1., .75, t); }
  float old = uVein.x > 3.6 ? 0. : smoothstep(.93, 1., fract(r * 13.7)); C = mix(C, vec3(.42, .33, .07), clamp((old * .7 + uSick) * smoothstep(.2, .9, t + (n - .5) * .8), 0., .85));
  float al = uLeafAlgae * smoothstep(.62 - .35 * uLeafAlgae, .9, n + abs(s) * .2 + t * .15); C = mix(C, vec3(.035, .05, .012), al * .85); 
  if (uVein.x > .5 && uVein.x < 3.6) { float dm = fract(r * 7.7 + vM.x * 3.1), as = abs(s); float ed = as + (n3(vec3(t * 34., sign(s) * 3., r * 40.)) - .5) * .14 * step(.7, dm + .35) - .02; if (ed > 1. && t > .3) discard; float ho = n3(vec3(vU * vec2(9., 24.), r * 60. + vM.x * 9.)) * .8 + n3(vec3(vU * vec2(26., 70.), r * 31.)) * .2, th = 1.02 - .20 * smoothstep(.55, 1., dm); if (ho > th && t > .35) discard; float rim = smoothstep(th - .07, th, ho) * step(.35, t); C = mix(C, vec3(.23, .15, .045), rim * .9); C = mix(C, C * 1.35 + .008, smoothstep(.86, .98, as) * .7); g_nw = normalize(g_nw - side * sign(s) * smoothstep(.80, 1., as) * .55);
    float me = smoothstep(.80, 1., dm) * smoothstep(.45, 1.05, t + (n - .5) * .9); C = mix(C, mix(vec3(.30, .25, .06), vec3(.16, .10, .03), n), me * .75); float dt = n3(vec3(vU * vec2(34., 90.), r * 77.)); C = mix(C, vec3(.018, .028, .010), smoothstep(.80, .88, dt) * smoothstep(.25, .8, dm) * .75); }
  if (uVein.x > 5.5 && uVein.x < 6.5) { C = mix(uC1 * .55, uC2, smoothstep(.0, .75, t + (r - .5) * .5)); C = mix(C, uC3 * 1.25, smoothstep(.72, 1., t) * smoothstep(.2, .8, r)); C *= .75 + .5 * n; }
  if (uVein.x > 6.5) { C *= mix(.45, 1.15, smoothstep(.0, .6, t)); C = mix(C, vec3(.30, .24, .07), smoothstep(.55, 1., t) * smoothstep(.72, .95, fract(r * 9.1))); }
  diffuseColor.rgb = C; g_ao = vM.w * mix(.55, 1., smoothstep(0., .55, t)); g_rough = mix(.5, .85, al); g_nw = normalize(g_nw + side * lean * .8 * uVein.z + side * (n - .5) * .5); }`;

// type: shape, colours, veins, most leaves
const T = {
  vallis: { sh: 'ribbon', c: ['#2a4c13', '#446d20', '#748a30'], v: [0, 2.5, .3, .25], k: [2.2, 1], max: 420 },
  sword: { sh: 'sword', c: ['#2c5a14', '#45781c', '#6f972e'], v: [2, 3, .7, .6], k: [.5, 1], max: 110 },
  crypt: { sh: 'crypt', c: ['#43381a', '#5f3f1c', '#6d2e18'], v: [1, 15, .45, .5], k: [.8, 1], max: 190 },
  anubias: { sh: 'anubias', c: ['#153a10', '#225015', '#38701e'], v: [1, 13, .3, .5], k: [.3, 0], max: 90 },
  fern: { sh: 'fern', c: ['#1c4212', '#2d5c18', '#476f20'], v: [3, 16, .5, .7], k: [.7, 0], max: 170 },
  red: { sh: 'stemleaf', c: ['#4a3d17', '#6e1c14', '#84101a'], v: [1, 7, .25, .5], k: [.4, 1], max: 2400 },
  green: { sh: 'stemleaf', c: ['#33661a', '#578a22', '#86aa36'], v: [1, 7, .2, .4], k: [.4, 1], max: 1500 },
  stem: { sh: 'stem', c: ['#6a5a28', '#8f4a28', '#a03028'], v: [4, 1, 0, 0], k: [0, 1], max: 170 },
  grass: { sh: 'blade', c: ['#274e13', '#44701e', '#7d9a38'], v: [7, 1, 0, 0], k: [1.5, 0], max: 12000 },
  moss: { sh: 'moss', c: ['#16300c', '#2c5514', '#5f8f28'], v: [6, 1, 0, 0], k: [0, 0], max: 3000 },
  pad: { sh: 'pad', c: ['#356a16', '#528620', '#7c9f36'], v: [5, 1, 0, 0], k: [0, 0], max: 160 },
  root: { sh: 'root', c: ['#8a8f62', '#a9a878', '#6f6a45'], v: [4, 1, 0, 0], k: [1, 0], max: 900 }
};
// what the player sees and plants. g: grams of growth when full
export const PLANTS = {
  vallis: { name: 'Vallisneria', level: 1, light: .45, need: .6, rate: 1.25, r: .05, blurb: 'Tall ribbons for the back. Grows in plain tap water.' },
  crypt: { name: 'Bronze crypt', level: 1, light: .3, need: .4, rate: .6, r: .05, blurb: 'Wavy bronze leaves. Happy in shade.' },
  sword: { name: 'Amazon sword', level: 1, light: .45, need: 1, rate: .9, r: .08, blurb: 'A big rosette and a heavy root feeder.' },
  fern: { name: 'Java fern', level: 1, light: .25, need: .3, rate: .45, r: .05, on: 1, blurb: 'Grips wood and stone. Hard to kill.' },
  moss: { name: 'Christmas moss', level: 2, light: .3, need: .3, rate: .6, r: .05, on: 1, blurb: 'Shelter for shrimp and tiny fry.' },
  anubias: { name: 'Anubias', level: 2, light: .2, need: .25, rate: .3, r: .04, on: 1, blurb: 'Thick dark leaves. Slow, so algae likes it.' },
  green: { name: 'Green rotala', level: 2, light: .55, need: .9, rate: 1.5, r: .045, blurb: 'Fast stems that pull ammonia out of the water.' },
  frogbit: { name: 'Frogbit', level: 3, light: .4, need: .9, rate: 1.4, r: .06, float: 1, blurb: 'Floats. Shades the tank and eats nitrate.' },
  grass: { name: 'Hairgrass', level: 4, light: .65, need: .7, rate: .8, r: .07, blurb: 'A lawn. Wants strong light and CO2.' },
  red: { name: 'Red rotala', level: 5, light: .8, need: 1, rate: 1.1, r: .045, blurb: 'Turns deep red with strong light and CO2.' }
};

export class Garden {
  constructor(sim, scene, env) { this.kinds = {}; this.sim = sim; this.q = [.45, .7, 1, 1.25][sim.q]; this.M = new THREE.Matrix4(); this.Q = new THREE.Quaternion(); this.V = new THREE.Vector3(); this.S1 = new THREE.Vector3(1, 1, 1); this.UP = new THREE.Vector3(0, 1, 0);
    for (const k in T) { const t = T[k], g = t.sh === 'moss' ? mossGeo() : t.sh === 'pad' ? padGeo() : leafGeo(SHAPES[t.sh]), max = Math.ceil(t.max * (k === 'grass' || k === 'moss' ? this.q : 1)), iL = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4), iM = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); g.setAttribute('iL', iL); g.setAttribute('iM', iM);
      const u = { uC1: { value: L3(t.c[0]) }, uC2: { value: L3(t.c[1]) }, uC3: { value: L3(t.c[2]) }, uVein: { value: new THREE.Vector4(...t.v) }, uKind: { value: new THREE.Vector2(...t.k) }, uSick: { value: 0 } }; const m = tank(new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, envMap: env, roughness: .5 }), { key: 'leaf', keep: 1, uniforms: u, vpars: VP, vnormal: VN, vert: VERT, fpars: FP, color: COL, trans: 1.25 });
      const mesh = new THREE.InstancedMesh(g, m, max); mesh.count = 0; mesh.frustumCulled = false; mesh.receiveShadow = true; mesh.castShadow = !['grass', 'root', 'moss', sim.q > 2 ? '' : 'green'].includes(k); if (k === 'grass') mesh.layers.enable(2); else if (k !== 'moss' || sim.q > 2) mesh.layers.enable(MIRROR_LAYER); mesh.customDepthMaterial = tankDepth({ key: 'leafd', uniforms: u, vpars: VP, vert: VERT }); scene.add(mesh); this.kinds[k] = { mesh, iL, iM, max, n: 0, u }; } }
  begin() { for (const k in this.kinds) this.kinds[k].n = 0; }
  end() { for (const k in this.kinds) { const K = this.kinds[k]; K.mesh.count = K.n; K.iL.needsUpdate = K.iM.needsUpdate = K.mesh.instanceMatrix.needsUpdate = true; } }
  add(k, x, y, z, yaw, L, W, pitch, curve, ph, hue, h, ao, n = null) { const K = this.kinds[k]; if (K.n >= K.max) return; const i = K.n++; this.Q.setFromAxisAngle(this.UP, yaw); if (n) this.Q.premultiply(this._q2 ||= new THREE.Quaternion()).premultiply(this._q2.setFromUnitVectors(this.UP, this.V.set(n[0], n[1], n[2]).normalize())); this.M.compose(this.V.set(x, y, z), this.Q, this.S1); K.mesh.setMatrixAt(i, this.M); K.iL.setXYZW(i, L, W, pitch, curve); K.iM.setXYZW(i, ph, hue, h, ao); }
  // items: [{ k, x, z, y?, n?, g (0..1 growth), s (seed) }]
  build(items) { this.begin(); for (const p of items) { let sd = p.s * 7919 + 13 | 0; const r = () => { sd = sd + 0x6D2B79F5 | 0; let t = Math.imul(sd ^ sd >>> 15, 1 | sd); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, g = clamp(p.g, .08, 1), G = .35 + .65 * g; const y = p.y ?? floorY(p.x, p.z), in_ = (x, z) => [clamp(x, -HX + .01, HX - .01), clamp(z, -HZ + .01, HZ - .012)];
      if (p.k === 'vallis') { const n = Math.round(8 + 10 * g); for (let i = 0; i < n; i++) { const [x, z] = in_(p.x + (r() - .5) * .07, p.z + (r() - .5) * .05); this.add('vallis', x, floorY(x, z) - .004, z, 3.14 + (r() - .5) * 3.4, (.15 + .47 * r() ** .75) * G * (.8 + .4 * g), .0075 + r() * .004, .03 + r() * .1, .12 + r() * .3, r(), r(), 0, .85); } }
      else if (p.k === 'sword') { const n = Math.round(8 + 12 * g), a0 = r() * 6; for (let i = 0; i < n; i++) { const f = i / n, L = (.17 + .15 * f + r() * .03) * G; this.add('sword', p.x + Math.cos(i) * .004, y - .002, p.z, a0 + i * 2.4 + r() * .3, L, (.028 + r() * .012) * G, .85 - .65 * f + r() * .1, .75 - f * .35, r(), .15 + .75 * f * r() + .1, 0, .7 + .3 * f); } }
      else if (p.k === 'crypt') { const n = Math.round(9 + 10 * g), a0 = r() * 6; for (let i = 0; i < n; i++) { const f = i / n; this.add('crypt', p.x + (r() - .5) * .02, y - .002, p.z + (r() - .5) * .02, a0 + i * 2.4 + r() * .4, (.075 + .06 * r()) * G, (.017 + r() * .007) * G, 1.05 - .75 * f + r() * .15, .7 + r() * .3, r(), r(), 0, .65 + .35 * f); } }
      else if (p.k === 'anubias' || p.k === 'fern') { const fe = p.k === 'fern', n = Math.round((fe ? 8 : 6) + (fe ? 9 : 5) * g), a0 = r() * 6, N = p.n || [0, 1, 0]; for (let i = 0; i < n; i++) { const f = i / n; this.add(p.k, p.x + (r() - .5) * .025, y, p.z + (r() - .5) * .02, a0 + i * 2.4 + r() * .5, (fe ? .055 + .07 * r() : .042 + .028 * r()) * G, (fe ? .0105 + r() * .006 : .019 + r() * .008) * G, 1.05 - .8 * f + r() * .15, fe ? .5 + r() * .6 : .5 + r() * .5, r(), r() * .9, .02, .6 + .4 * f, [N[0] * .6, 1, N[2] * .6 + .25]); } }
      else if (p.k === 'red' || p.k === 'green') { const n = Math.round(5 + 6 * g), red = p.k === 'red'; for (let i = 0; i < n; i++) { const [x, z] = in_(p.x + (r() - .5) * .085, p.z + (r() - .5) * .06), yy = floorY(x, z), H = (red ? .15 + .17 * r() : .12 + .13 * r()) * G * (.75 + .5 * g), ph = r(), nn = Math.round(H / (red ? .0145 : .0125)), wt = r(); const lean = .04 + r() * .08, cv = .05 + r() * .15, yaw = r() * 6.28; this.add('stem', x, yy - .003, z, yaw, H, .0022, lean, cv, ph, wt * (red ? 1 : .1), 0, .7); this.add('stem', x, yy - .003, z, yaw + 1.57, H, .0022, .001, .001, ph, wt * (red ? 1 : .1), 0, .7);
          for (let j = 1; j <= nn; j++) { const t = j / nn, th = lean + cv * t, k = cv, cx = (Math.cos(lean) - Math.cos(th)) / k * H, cy = (Math.sin(th) - Math.sin(lean)) / k * H, sz = (red ? .021 : .017) * (1 - .55 * st(.82, 1, t)) * (.7 + .3 * st(0, .2, t)) * (.85 + r() * .3), top = st(.7, 1, t); for (let m = 0; m < 2; m++) this.add(p.k, x + cx * Math.cos(yaw), yy - .003 + cy, z - cx * Math.sin(yaw), j * 1.57 + m * 3.14159 + ph * 6 + (r() - .5) * .4, sz, sz * (red ? .42 : .5), 1.35 - .75 * top + (r() - .5) * .3, .35 - .6 * top, ph, clamp((red ? .15 + .8 * t : .1 + .65 * t) + (r() - .5) * .25), cy, .5 + .5 * t); } } }
      else if (p.k === 'grass') { const n = Math.round((420 + 560 * g) * this.q * (p.w || 1)), R = p.R || .075; for (let i = 0; i < n; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * R * (.6 + .4 * g), [x, z] = in_(p.x + Math.cos(a) * d * 1.5, p.z + Math.sin(a) * d); const ed = 1 - .5 * st(.6, 1, d / R); this.add('grass', x, floorY(x, z) - .001, z, r() * 6.28, (.012 + .030 * r() ** 1.4) * G * ed, .00055 + r() * .0005, r() * .5, .4 + r() * 1.5, r(), r(), 0, .8); } }
      else if (p.k === 'moss') { const n = Math.round((130 + 160 * g) * this.q * (p.w || 1)), N = p.n || [0, 1, 0]; for (let i = 0; i < n; i++) { const pts = p.pts, q = pts ? pts[r() * pts.length | 0] : [p.x + (r() - .5) * .04, y, p.z + (r() - .5) * .03, N[0], N[1], N[2]], a = r() * 6.28, nx = q[3] + Math.cos(a) * .7, ny = q[4] * .8 + (r() - .3) * .6, nz = q[5] + Math.sin(a) * .7; this.add('moss', q[0] + (r() - .5) * .008, q[1] + (r() - .5) * .004, q[2] + (r() - .5) * .008, r() * 6.28, (.007 + .015 * r() ** 1.5) * G, (.0065 + .006 * r()) * G, .1, .9 + 1.5 * r(), r(), r(), .01, .45 + .55 * r(), [nx, ny, nz]); } }
      else if (p.k === 'frogbit') { const n = Math.round(2 + 3 * g); for (let i = 0; i < n; i++) { const [x, z] = in_(p.x + (r() - .5) * .07, p.z + (r() - .5) * .06), np = 3 + (r() * 3 | 0), a0 = r() * 6; for (let j = 0; j < np; j++) this.addPad(x, z, a0 + j * 6.28 / np + r() * .4, (.018 + r() * .012) * G, r(), r()); const nr = 7 + (r() * 7 | 0); for (let j = 0; j < nr; j++) this.add('root', x + (r() - .5) * .008, -1, z + (r() - .5) * .008, r() * 6.28, (.03 + r() * .085) * G, .0005 + r() * .0007, 3.0 + r() * .25, (r() - .5) * .5, r(), r(), .06, .9); } } }
    this.end(); this.level(U.uLevel.value, true); }
  addPad(x, z, yaw, w, ph, hue) { const K = this.kinds.pad; const i = K.n; this.add('pad', x + Math.cos(yaw) * w * .1, -1, z - Math.sin(yaw) * w * .1, yaw, w, w * .95, 1.42, .12, ph, hue, 0, 1); }
  // floating things follow the water level
  level(y, force) { if (!force && Math.abs(y - (this._lv ?? -9)) < .0004) return; this._lv = y; for (const k of ['pad', 'root']) { const K = this.kinds[k], a = K.mesh.instanceMatrix.array; for (let i = 0; i < K.n; i++) a[i * 16 + 13] = y + (k === 'pad' ? .0003 : -.001); K.mesh.instanceMatrix.needsUpdate = true; } }
}
