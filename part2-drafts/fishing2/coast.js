// Evening Tide - the shape of the river mouth, the tide that fills and empties it, and the current that runs through it.
// Chart heights are measured from middle tide. The world is drawn with the water always at y = 0 and the land moving, so height() = bed() - level.
// Produced by Jack Orville Rose Jr
import { TAU, clamp, lerp, smooth, fbm, vnoise } from '../fishing/util.js';
const curve = (P, z) => { if (z >= P[0][0]) return P[0][1]; for (let i = 0; i < P.length - 1; i++) if (z >= P[i + 1][0]) { const [a, u] = P[i], [b, v] = P[i + 1]; return lerp(u, v, smooth(a, b, z)); } return P.at(-1)[1]; };
export const cx = z => 12 * Math.sin((z + 34) / 75);
const LW = [[130, 20], [60, 24], [20, 29], [-34, 30], [-80, 33], [-112, 38], [-180, 55], [-230, 92], [-275, 230], [-330, 420]], RW = [[130, 19], [60, 24], [20, 28], [-34, 30], [-80, 40], [-112, 47], [-170, 72], [-225, 140], [-275, 300], [-330, 460]];
const DEP = [[130, 2.1], [50, 2.6], [0, 2.8], [-34, 3.3], [-80, 2.9], [-112, 3.3], [-165, 2.5], [-205, 3.6], [-260, 7], [-340, 10]];
export const BR = { z: -34, half: 2.7, deck: 5.1, rise: .75, x0: -40, x1: 40, piers: [-18, -6, 6, 18], pw: 2.3 };   // five arches
export const JET = { z: -112, x0: -52, x1: -23, w: 2.5, y: 2.95 };
export const SLIP = { z0: 14, z1: 26, x0: -39, x1: -15 };
export const LOAF = { x: 9, z: -170, a: 29, b: 15, r: .18, top: -.35 };
export const STROOD = [[45, -134], [36, -146], [22, -160]], SWATCH = [[-14, -144], [8, -146], [30, -150], [45, -164], [58, -190], [66, -215]];
export const CREEK = [[14, -112], [30, -106], [41, -101], [50, -107], [60, -101], [70, -108], [84, -102], [100, -110]], CREEK2 = [[47, -84], [57, -80], [64, -86], [76, -82]], CREEK3 = [[44, -124], [56, -128], [66, -122], [78, -127]];
export const MILL = { x: 43, z: 47 }, POND = { x: 66, z: 52, r: 15 };
export const POSTS = []; for (let x = JET.x0 + 4; x <= JET.x1 + .1; x += 3.55) for (const s of [-1, 1]) POSTS.push({ x, z: JET.z + s * 1.05 });
export const BOATS = [{ x: 9, z: -2, l: 5.2, a: .1 }, { x: 15, z: 9, l: 6.4, a: 0 }, { x: 4, z: 15, l: 4.4, a: .2 }, { x: 16, z: -62, l: 7.6, a: 0 }, { x: -12, z: -78, l: 4.8, a: .1 }];
const seg = (x, z, L) => { let b = 1e9, k = 0; for (let i = 0; i < L.length - 1; i++) { const [ax, az] = L[i], [bx, bz] = L[i + 1], dx = bx - ax, dz = bz - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)), d = Math.hypot(x - ax - dx * t, z - az - dz * t); if (d < b) { b = d; k = (i + t) / (L.length - 1); } } return [b, k]; };
export const flats = z => smooth(-46, -78, z) * smooth(-160, -139, z);
export function bed(x, z) { const c = cx(z), left = x < c, w = curve(left ? LW : RW, z), t = Math.abs(x - c) / w, d = curve(DEP, z), F = left ? 0 : flats(z); let h;
  if (t < 1) { h = -d * (1 - Math.pow(t, left ? 2.7 : 2.4)); if (F) { const f = t < .3 ? -d : t < .44 ? lerp(-d, -1.45, smooth(.3, .44, t)) : -1.45 + 1.85 * Math.pow((t - .44) / .56, 1.15); h = lerp(h, f, F); } }
  else { const s = (t - 1) * w, sea = smooth(-215, -260, z), hill = (left ? 26 : 19) * smooth(16, 210, s) * (.55 + .9 * fbm(x * .011 + 5, z * .011, 3)) * (1 - .55 * sea); const bank = 2.75 * (1 - Math.exp(-s / 5.4)) * (1 + .08 * (vnoise(x * .3, z * .3) - .5)); h = bank + s * .012 + hill; if (F) { const m = .4 + .95 * smooth(.3, 4.5, s) + .28 * (fbm(x * .09, z * .09, 3) - .5) + 1.9 * smooth(44, 74, s) + hill * smooth(40, 90, s); h = lerp(h, m, F); } }
  h += (fbm(x * .13, z * .13, 3) - .5) * .5 * smooth(.05, .3, Math.abs(1 - t) * w / 20) + (fbm(x * .6, z * .6, 2) - .5) * .09;
  h -= 3.1 * Math.exp(-((x + 23) ** 2 / 150 + (z + 116) ** 2 / 190));                                         // the hole off the jetty
  for (const p of [-12, 0, 12]) h -= (p ? .9 : 1.7) * Math.exp(-((x - p) ** 2 / 14 + (z + 34) ** 2 / 90));        // scour under the arches
  { const dx = x - LOAF.x, dz = z - LOAF.z, a = Math.cos(LOAF.r), b = Math.sin(LOAF.r), u = (dx * a + dz * b) / LOAF.a, v = (-dx * b + dz * a) / LOAF.b, r = u * u + v * v; if (r < 4) { const b2 = LOAF.top - 1.95 * r + (fbm(x * .1 + 4, z * .1, 2) - .5) * .4; h = Math.max(h, lerp(h, b2, smooth(2.4, 1.1, r))); } }
  if (z < -126 && x > -20) { const [q] = seg(x, z, SWATCH); h = lerp(h, Math.min(h, -2.7), Math.exp(-((q / 8.5) ** 4))); }
  if (z < -128 && z > -166) { const [q] = seg(x, z, STROOD); h = Math.max(h, -1.42 - (q / 6) ** 2 * .7 - Math.max(0, q - 9)); }
  if (F > .02) for (const [L, dp, wd] of [[CREEK, 2.3, 3.6], [CREEK2, 1.3, 2.1], [CREEK3, 1.3, 2]]) { const [q, k] = seg(x, z, L), n = q / (wd * (1.25 - .7 * k)); if (n < 3) h = lerp(h, Math.min(h, lerp(-1.9, -.25, k) * (dp / 2.3)), Math.exp(-(n ** 4)) * F); }
  { const q = Math.hypot(x - POND.x, (z - POND.z) * 1.25) / POND.r; if (q < 1.6) h = lerp(h, .15, smooth(1.25, .8, q)); }
  if (z > SLIP.z0 - 2.5 && z < SLIP.z1 + 2.5 && x < SLIP.x1 + 4 && x > SLIP.x0 - 8) { const k = smooth(SLIP.z0 - 2.4, SLIP.z0, z) * smooth(SLIP.z1 + 2.4, SLIP.z1, z) * smooth(SLIP.x1 + 4, SLIP.x1, x) * smooth(SLIP.x0 - 7, SLIP.x0 - 1, x), y = lerp(2.45, -2.35, clamp((x - SLIP.x0) / (SLIP.x1 - SLIP.x0))); h = lerp(h, y, k); }
  { const q = Math.max(Math.abs(x - MILL.x) - 9, Math.abs(z - MILL.z) - 9); if (q < 5 && x > 35.5) h = lerp(h, 2.75, smooth(4, 0, q) * smooth(35.5, 37.5, x)); }
  { const a = Math.abs(x) - 29.5, b = Math.abs(z - BR.z); if (a > 0 && b < 12) { const y = roadY(x) - .12; h = Math.max(h, lerp(-1, y, smooth(9.5, 3.4, b) * smooth(0, 6, a) * smooth(120, 60, Math.abs(x)))); } }
  return h; }
export const roadY = x => { const a = Math.abs(x); return a < 40 ? BR.deck + BR.rise * (1 - (a / 40) ** 2) : lerp(BR.deck, 3.3, smooth(40, 74, a)); };

// ---------- quick look-up ----------
const X0 = -130, Z0 = -300, GX = 260, GZ = 440; let grid; const cell = (i, j) => { const k = j * GX + i, v = grid[k]; return v === v ? v : grid[k] = bed(X0 + i, Z0 + j); };
export function fastBed(x, z) { grid ||= new Float32Array(GX * GZ).fill(NaN); const u = x - X0, v = z - Z0, i = Math.floor(u), j = Math.floor(v); if (i < 0 || j < 0 || i > GX - 2 || j > GZ - 2) return bed(x, z); const a = u - i, b = v - j; return (cell(i, j) * (1 - a) + cell(i + 1, j) * a) * (1 - b) + (cell(i, j + 1) * (1 - a) + cell(i + 1, j + 1) * a) * b; }

// ---------- the tide: 5.2 hours in, 7.2 hours out ----------
export const tide = { low: 19.4, A: 1.9, level: 0, flow: 0, state: 'ebb', since: 0 };
export const amp = age => { const d = Math.min(...[0, 14.77, 29.53].map(q => Math.abs(age - q))); return lerp(1.95, 1.2, clamp(d / 7.4)); };
export function levelAt(h, T = tide) { const P = 12.4; let t = (h - T.low) % P; if (t < 0) t += P; return t < 5.2 ? -T.A * Math.cos(Math.PI * t / 5.2) : T.A * Math.cos(Math.PI * (t - 5.2) / 7.2); }
export function setTide(h) { const P = 12.4; let t = (h - tide.low) % P; if (t < 0) t += P; tide.level = levelAt(h); const s = tide.A / 1.95, up = t < 5.2; tide.flow = (up ? Math.sin(Math.PI * t / 5.2) : -.8 * Math.sin(Math.PI * (t - 5.2) / 7.2)) * s; tide.since = up ? t : t - 12.4; tide.t = t; const k = Math.abs(tide.flow); tide.state = k < .2 ? (t < 2 || t > 11 ? 'low' : 'high') : up ? 'flood' : 'ebb'; return tide; }

const KZ = [[130, .55], [40, .7], [0, .8], [-34, 1.22], [-70, .8], [-112, .85], [-170, .7], [-205, .8], [-250, .3], [-330, .12]];
// share of the full stream at a place, with its direction on the flood. out: {x, z}
export function stream(x, z, o) { const c = cx(z), t = (x - c) / curve(x < c ? LW : RW, z), a = Math.atan2(12 / 75 * Math.cos((z + 34) / 75), 1); let k = curve(KZ, z) * Math.pow(Math.max(0, 1 - t * t), .7), dx = Math.sin(a), dz = Math.cos(a); if (z < -150) { const f = smooth(-150, -240, z); dx = lerp(dx, -(x - c) / 160, f); const l = Math.hypot(dx, dz); dx /= l; dz /= l; }
  if (Math.abs(z + 34) < 20) for (const p of BR.piers) { const lee = (z + 34) * Math.sign(tide.flow || 1), q = Math.abs(x - p); if (q < 2.4 && lee > -3.4 && lee < 13) k *= lerp(1, .1 + .06 * Math.max(0, lee), smooth(2.4, 1, q)); }
  const F = x > c ? flats(z) : 0; if (F > .1 && t > .75) { const [q, u] = seg(x, z, CREEK); if (q < 5) { const e = .5 * (1 - u) * smooth(5, 2, q); k = Math.max(k, e); if (e > .1) { const A = CREEK[0], B = CREEK[3]; dx = (B[0] - A[0]) / 36; dz = (B[1] - A[1]) / 36; } } } o.x = dx * k; o.z = dz * k; return o; }
const _s = { x: 0, z: 0 }; export function current(x, z, o = _s) { stream(x, z, o); const d = clamp((tide.level - fastBed(x, z)) / .8), f = tide.flow * 1.25 * d; o.x *= f; o.z *= f; return o; }

// everything the shared code asks for, in the frame where the water is at zero
export const height = (x, z) => bed(x, z) - tide.level, fastH = (x, z) => fastBed(x, z) - tide.level, depthAt = (x, z) => Math.max(0, tide.level - fastBed(x, z));
export const slopeAt = (x, z, e = .5) => [(fastBed(x + e, z) - fastBed(x - e, z)) / (2 * e), (fastBed(x, z + e) - fastBed(x, z - e)) / (2 * e)];
export { clamp, lerp, smooth, TAU };
