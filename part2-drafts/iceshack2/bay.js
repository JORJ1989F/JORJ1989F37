// SimPack - Frozen Bay: the bay as pure numbers. Coast, depth, tide, the two edges of the ice, ice thickness, wind, drifted snow. No graphics.
// Produced by Jack Orville Rose Jr
import { rng, clamp, lerp, smooth, vnoise, fbm, TAU } from '../iceshack/num.js';
import { SPOTS, END } from './data.js';
export { SPOTS, END };
export const C = { x: 0, z: -40 }, FT = 3.28084;
// ---------- coast: a horseshoe, open to the sea at -z. Bearing is atan2(z, x) from C, the harbour is at +z ----------
const wob = a => 1 + .07 * Math.sin(a * 3 + .9) + .05 * Math.sin(a * 5 + 2.2) + .03 * Math.sin(a * 9 + .4) + .018 * Math.sin(a * 19 + 1.7);
export const A0 = -.62, A1 = Math.PI + .62;                          // where the headlands end
export const seaward = a => { let d = a; if (d < -Math.PI / 2) d += TAU; return Math.max(0, A0 - d, d - A1); };
export const shoreR = a => { let d = a < -Math.PI / 2 ? a + TAU : a; const e = Math.max(smooth(.25, A0, d), smooth(Math.PI - .25, A1, d)); return 292 * wob(d) * (1 + .22 * Math.abs(Math.cos(d))) * (1 - .43 * Math.exp(-((d / .42) ** 2))) + e * 160; };
export const ISLE = { x: -170, z: 66, r: 11 }, BOAT = { x: 116, z: -92, a: 2.55 }, CAIRN = { x: -161.2, z: 62.6 }, GAUGE = { x: 3.3, z: -1.6 };
export const BERGS = [[-124, -122, 25, 27, 3], [168, -232, 15, 11, 8], [-196, -252, 27, 21, 5], [92, -470, 44, 36, 11], [-150, -560, 34, 24, 14], [330, -690, 60, 40, 17], [-420, -760, 70, 44, 21], [10, -900, 52, 30, 25]]; // x, z, radius, height, seed
export const shoreDist = (x, z) => { const dx = x - C.x, dz = z - C.z, r = Math.hypot(dx, dz), a = Math.atan2(dz, dx); const ix = x - ISLE.x, iz = z - ISLE.z, ia = Math.atan2(iz, ix), isl = Math.hypot(ix, iz) - ISLE.r * (1 + .18 * Math.sin(ia * 3 + 1) + .1 * Math.sin(ia * 7)); return Math.min(seaward(a) > 0 ? 900 : shoreR(a) - r, isl); };
const g = (x, z, cx, cz, r) => Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / (r * r));
// ---------- edges: the Long Crack from cliff to cliff, and the edge of the fast ice ----------
export const crackZ = x => -176 + 16 * Math.sin(x * .0131 + .6) + 6.5 * Math.sin(x * .047 + 1) + 1.9 * Math.sin(x * .213) + .55 * Math.sin(x * .71 + 2);
export const edgeZ = x => -322 + 13 * Math.sin(x * .019) + 6 * Math.sin(x * .061 + 2) + 2 * Math.sin(x * .23) + .7 * Math.sin(x * .83);
export const crackGLSL = `float c_crack(float x){ return -176. + 16. * sin(x * .0131 + .6) + 6.5 * sin(x * .047 + 1.) + 1.9 * sin(x * .213) + .55 * sin(x * .71 + 2.); } float c_edge(float x){ return -322. + 13. * sin(x * .019) + 6. * sin(x * .061 + 2.) + 2. * sin(x * .23) + .7 * sin(x * .83); }`;
export const crackDist = (x, z) => { const e = .5, s = (crackZ(x + e) - crackZ(x - e)) / (2 * e); return (z - crackZ(x)) / Math.sqrt(1 + s * s); };  // + on the harbour side
export const outer = (x, z) => z < crackZ(x);
export function depth(x, z) { const s = shoreDist(x, z); if (s <= 0) return 0;
  let d = 6.4 * (1 - Math.exp(-s / 34)) + 3.6 * smooth(70, 240, s) + 29.5 * smooth(-170, -262, z) * smooth(20, 110, s);
  d += 11.5 * g(x, z, -98, -104, 42) - 1.2 * g(x, z, -150, 52, 40) + 3.1 * g(x, z, -150, 52, 16) - 5.8 * g(x, z, BOAT.x, BOAT.z, 13) - 1.5 * g(x, z, 104, -84, 26);
  const st = clamp((x - 150) / 60), t = 2.6 * st; d += (Math.floor(t) + smooth(.55, 1, t - Math.floor(t))) * 5.1 * smooth(2, 18, s) * smooth(110, 40, Math.abs(z + 40));
  d += (fbm(x * .06 + 13, z * .06 + 4, 3) - .5) * 1.2; return Math.max(.6, d); }
export const weeds = (x, z) => clamp(smooth(8.5, 5, depth(x, z)) * (.3 + 1.3 * fbm(x * .08 + 2, z * .08 + 7, 3)) * (.25 + g(x, z, -150, 52, 46) * 1.3)) * (shoreDist(x, z) > 0 ? 1 : 0);
export const rocky = (x, z) => clamp(1.5 * g(x, z, 206, -40, 40) + .7 * smooth(16, 0, shoreDist(x, z)) + .25 * g(x, z, -92, -96, 20));
export const race = (x, z) => g(x, z, 232, -66, 30);                 // fast water under the cliff
export const bergNear = (x, z) => { let m = 0; for (const [bx, bz, r] of BERGS) m = Math.max(m, smooth(r + 34, r + 6, Math.hypot(x - bx, z - bz))); return m; };
export const wreckNear = (x, z) => g(x, z, BOAT.x, BOAT.z, 22);
export function habitat(x, z) { const D = depth(x, z), e = 2; return { D, weed: weeds(x, z), rock: rocky(x, z), berg: bergNear(x, z), wreck: wreckNear(x, z), deep: smooth(20, 34, D), slope: Math.hypot(depth(x + e, z) - depth(x - e, z), depth(x, z + e) - depth(x, z - e)) / (2 * e) }; }
// ice in metres. grow: extra ice made since the evening
export function ice(x, z, grow = 0) { let t = .60 + .10 * (fbm(x * .02 + 9, z * .02 + 4, 3) - .5) * 2; t -= .25 * smooth(-180, -310, z); t -= .54 * race(x, z); t -= .22 * g(x, z, 168, -232, 24); t -= .3 * smooth(9, 1, z - edgeZ(x)); t -= .12 * smooth(3, .4, Math.abs(crackDist(x, z))); return Math.max(.035, t + grow); }

// ---------- the tide, the wind and what they do to the ice ----------
export class Tide {
  constructor(seed, mode) { this.seed = seed; this.mode = mode; const r = rng(seed * 71 + 19); this.P = 12.42; this.hi = 2.33 + r.g() * .42; this.amp = 1.55 * r.r(.92, 1.1); this.brk = mode === 'still' ? 99 : r.r(5.75, 7.25); this.big = 99; this.gust = [r.r(1.6, 2.6), this.brk - .45]; this.xtal = [r.r(2.5, 3.6), 8.2]; this.seal0 = r.r(.35, 1.6); this.whale = r.r(4.5, 6.1); this.guest = r() < .62 ? r.r(3.9, 7.6) : 99; if (mode === 'still') this.guest = r.r(2.5, 5); }
  level(H) { return this.amp * Math.cos((H - this.hi) / this.P * TAU) + .05 * Math.sin(H * 9 + this.seed); }   // metres above the middle
  l01(H) { return clamp(.5 + .5 * Math.cos((H - this.hi) / this.P * TAU)); }
  flow(H) { return -Math.sin((H - this.hi) / this.P * TAU); }        // + coming in, - going out, 0 slack
  get low() { return this.hi + this.P / 2; }
  // appetite of the whole bay: water that moves brings food
  run(H) { return Math.abs(this.flow(H)); }
  // how wide the Long Crack is, in metres
  width(H) { const w = .07 + 1.02 * Math.pow(1 - this.l01(H), 1.35), d = (H - this.brk) / .55; if (this.mode === 'still') return w * .75; return d <= -.35 ? w : w + 15 * Math.pow(clamp((d + .35) / 2.2), 2); }
  loose(H) { return this.mode !== 'still' && H > this.brk; }
  // wind: speed in m/s and how much of it blows out to sea (-1 in .. 1 out)
  wind(H) { let w = 2.0 + 2.2 * fbm(H * 1.9 + 5, this.seed + 1, 3); w += 3.2 * smooth(this.gust[0] - .3, this.gust[0], H) * smooth(this.gust[0] + .9, this.gust[0] + .4, H); if (this.mode !== 'still') w += 8.4 * smooth(this.gust[1] - .5, this.gust[1] + .3, H) * smooth(this.brk + 1.5, this.brk + .6, H); return this.mode === 'still' ? w * .5 : w; }
  out(H) { return clamp(-.55 + .25 * Math.sin(H * 1.7 + this.seed) + 1.5 * smooth(this.gust[1] - .9, this.gust[1] - .1, H), -1, 1); }
  windVec(H, o) { const a = lerp(.6, -1.45, (this.out(H) + 1) / 2) , w = this.wind(H); return o.set(Math.cos(a) * w, Math.sin(a) * w); }
  temp(H) { return lerp(-13.5, -19.5, smooth(0, 8, H)) + (fbm(H * 1.3, this.seed, 2) - .5) * 2.2 - 1.5 * smooth(this.gust[1], this.gust[1] + 1, H); }
  crystals(H) { const [a, b] = this.xtal; const k = .20 + .8 * smooth(a - .7, a, H) * smooth(a + 2.1, a + 1.3, H) + .55 * smooth(b - .6, b, H); return this.mode === 'still' ? clamp(.72 + .28 * Math.sin(H * 1.1)) : clamp(k); }
  aurora(H) { const d = H - this.guest; return d < -.06 || d > .75 ? 0 : smooth(-.06, .12, d) * smooth(.75, .45, d); }
  // next good hour for the fish: the moment the water runs hardest
  next(H) { for (let h = Math.max(H, 0); h < END; h += .1) if (this.run(h) > .8) return h; return null; }
}
export const beaufort = w => w < 1.6 ? 'hardly any' : w < 3.4 ? 'light' : w < 5.5 ? 'steady' : w < 8 ? 'fresh' : w < 11 ? 'strong' : 'near a gale';

// ---------- drifted snow: one carved tile, sampled twice ----------
export const TILE = 46.5, TN = 512, WIND = [.52, -.854], BIG = 8.3, SN = [.40, .27, .70, .25];   // amount and level of the small and big relief
let T = null; export const setSnow = buf => { const u = new Uint16Array(buf); T = new Float32Array(u.length); for (let i = 0; i < u.length; i++) T[i] = u[i] / 65535; return T; }; export const snowTile = () => T;
const samp = (u, v) => { const N = TN; u = (u - Math.floor(u)) * N - .5; v = (v - Math.floor(v)) * N - .5; const i = Math.floor(u), j = Math.floor(v), f = u - i, h = v - j, a = (i + N) % N, b = (i + 1 + N) % N, c = (j + N) % N, d = (j + 1 + N) % N; return lerp(lerp(T[a + c * N], T[b + c * N], f), lerp(T[a + d * N], T[b + d * N], f), h); };
const rot = (x, z) => [x * WIND[0] + z * WIND[1], -x * WIND[1] + z * WIND[0]];
export const CLEAR = [[2.2, 5.6, 4.2, .26], [-9, -8, 10, .36], [13, -13, 7, .30], [-20, 15, 6, .30]];
export const HUT = { hx: 1.29, hz: 1.60, dx: -.36 };                 // outer half sizes and the door
export function snowDepth(x, z, hut) { const [a, b] = rot(x, z), h1 = samp(a / TILE + .43, b / TILE + .11), h2 = samp(a / (TILE * BIG) + .57, b / (TILE * BIG) + .66); let s = (h1 - SN[1]) * SN[0] + (h2 - SN[3]) * SN[2]; for (const [cx, cz, r, k] of CLEAR) s -= k * Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / (r * r)); const cd = Math.abs(crackDist(x, z)); s -= .3 * smooth(4.5, 1, cd) - .22 * smooth(2.2, .8, cd) * vnoise(x * 1.9, z * 1.9); s -= .5 * smooth(26, 2, z - edgeZ(x)); if (hut) s = hutSnow(x, z, s, hut); return s <= 0 ? 0 : s * s / (s + .035); }
export function hutSnow(x, z, s, k) { const dx = x - k.x, dz = z - k.z, c = Math.cos(k.a), n = Math.sin(k.a), lx = dx * c - dz * n, lz = dx * n + dz * c, ax = Math.abs(lx) - HUT.hx, az = Math.abs(lz) - HUT.hz, d = Math.hypot(Math.max(0, ax), Math.max(0, az)), inb = Math.max(ax, az); if (d > 2.5) return s; const e = Math.exp(-d * 3.4) * k.bank * .46, door = Math.exp(-(((lx - HUT.dx) / .55) ** 2)) * smooth(1.1, 1.5, lz); if (inb < 0) return Math.min(s, .02); const b0 = lerp(Math.max(s, 0) * .5 + .015, s, smooth(.35, 1.7, d)); return b0 + e * (1 - .94 * door) * (.7 + .6 * vnoise(x * 2.3, z * 2.3)); }
