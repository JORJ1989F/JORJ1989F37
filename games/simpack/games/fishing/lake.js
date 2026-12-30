// Fishing at Dawn - the shape of the lake: shoreline, bed, banks and hills. One height function drives everything.
// Produced by Jack Orville Rose Jr
import { TAU, clamp, lerp, smooth, angDiff, fbm, vnoise } from './util.js';
export const C = { x: 0, z: -125 };
const bumps = [[-.78, .15, -27], [.56, .2, 17], [1.42, .17, -20], [2.62, .13, 16], [-2.15, .24, 15], [-1.42, .2, 9], [3.05, .2, 7], [.17, .05, -1.6], [-.2, .06, 2.2], [-.42, .06, 3.2]];
const raw = a => { let r = 116 + 7 * Math.cos(2 * a) + 2.4 * Math.sin(5 * a + 1) + 1.7 * Math.sin(9 * a + 2) + .9 * Math.sin(17 * a + .5) + .45 * Math.sin(31 * a + 4) + .22 * Math.sin(58 * a + 1.3) + .13 * Math.sin(97 * a); for (const [b, w, k] of bumps) { const d = angDiff(a, b) / w; if (d * d < 12) r += k * Math.exp(-d * d); } return r; }, K0 = 125 - raw(0);
export const rad = a => raw(a) + K0;
export const angle = (x, z) => Math.atan2(x - C.x, z - C.z);
export const shoreDist = (x, z) => Math.hypot(x - C.x, z - C.z) - rad(angle(x, z));       // below 0 is water
export const shorePoint = (a, s = 0) => { const r = rad(a) + s; return { x: C.x + Math.sin(a) * r, z: C.z + Math.cos(a) * r }; };
// how wide the shallow shelf is: broad in the coves, narrow off the rocky points
const shelf = a => { let s = 9; for (const [b, w, k] of [[.56, .26, 17], [2.62, .24, 14], [-2.15, .28, 13], [-.78, .16, -5.5], [1.42, .2, -5], [-.33, .12, 5]]) { const d = angDiff(a, b) / w; s += k * Math.exp(-d * d); } return s; };
export const NOTCH = 2.88;
export const hillK = a => { const n = angDiff(a, NOTCH), l = angDiff(a, -2.3), r = angDiff(a, 1.55), b = angDiff(a, 0); return 62 - 50 * Math.exp(-((n / .34) ** 2)) + 30 * Math.exp(-((l / .6) ** 2)) + 22 * Math.exp(-((r / .5) ** 2)) - 26 * Math.exp(-((b / .5) ** 2)) + 10 * Math.sin(3 * a + 1.1) + 5 * Math.sin(7 * a); };
export const HOLE = { x: 22, z: -152 }, SHOAL = { x: -34, z: -96 }, INLET = 2.62;
export const LOGS = [{ x: 9, z: -31, a: .5, l: 9 }, { x: -41, z: -58, a: 2.1, l: 11 }, { x: 34, z: -139, a: 1.2, l: 13 }, { x: 58, z: -70, a: -.4, l: 8 }, { x: -62, z: -150, a: .9, l: 10 }];
// weed beds: x, z, radius
export const WEEDS = [{ x: 47, z: -34, r: 17 }, { x: -20, z: -17, r: 9 }, { x: 13, z: -16, r: 7 }, { x: -70, z: -190, r: 18 }, { x: 62, z: -205, r: 14 }, { x: -36, z: -94, r: 10 }];
export function height(x, z) { const a = angle(x, z), d = Math.hypot(x - C.x, z - C.z), s = d - rad(a);
  if (s < 0) { const q = -s, w = shelf(a); let dep = .32 * (1 - Math.exp(-q / .5)) + 1.5 * (1 - Math.exp(-Math.max(0, q - .2) / (w * .55))) + 7.6 * smooth(w * .7, w + 34, q) + .012 * q;
    dep += 4.6 * Math.exp(-((x - HOLE.x) ** 2 + (z - HOLE.z) ** 2) / 620); dep -= 7.4 * Math.exp(-((x - SHOAL.x) ** 2 + (z - SHOAL.z) ** 2) / 170) * smooth(6, 24, q);
    const ch = angDiff(a, INLET) / .07; dep += .8 * Math.exp(-ch * ch) * smooth(45, 0, q);
    dep += (fbm(x * .16, z * .16, 3) - .5) * .9 * smooth(1, 12, q); return -Math.max(.02 * Math.min(1, q * 4), dep); }
  let h = .3 * (1 - Math.exp(-s / .45)) + .055 * Math.min(s, 30) + hillK(a) * smooth(8, 270, s) * (.75 + .5 * fbm(x * .008 + 3, z * .008, 3));
  h += (fbm(x * .22, z * .22, 3) - .5) * .5 * smooth(.6, 7, s) + (fbm(x * .035, z * .035, 3) - .45) * 7 * smooth(14, 80, s);
  const cl = smooth(20, 8, Math.hypot(x * .8, z - 6)); h = lerp(h, .34 + .03 * s, cl * smooth(.2, 1, s) * .8); // the little clearing behind the dock
  const st = angDiff(a, INLET) * d; if (Math.abs(st) < 9) h -= (h + .25) * Math.exp(-((st / 2.6) ** 2)) * smooth(130, 30, s); // the stream bed
  return h; }
// quick look-up table for everything that asks for the depth many times a second
const GN = 300, GS = 1; let grid; const cell = (i, j) => { const k = j * GN + i; let v = grid[k]; if (v !== v) v = grid[k] = height(C.x + (i - GN / 2) * GS, C.z + (j - GN / 2) * GS); return v; };
export function fastH(x, z) { grid ||= new Float32Array(GN * GN).fill(NaN); const u = (x - C.x) / GS + GN / 2, v = (z - C.z) / GS + GN / 2, i = Math.floor(u), j = Math.floor(v); if (i < 0 || j < 0 || i > GN - 2 || j > GN - 2) return height(x, z); const a = u - i, b = v - j; return (cell(i, j) * (1 - a) + cell(i + 1, j) * a) * (1 - b) + (cell(i, j + 1) * (1 - a) + cell(i + 1, j + 1) * a) * b; }
export const depthAt = (x, z) => Math.max(0, -fastH(x, z));
export const slopeAt = (x, z, e = .4) => [(height(x + e, z) - height(x - e, z)) / (2 * e), (height(x, z + e) - height(x, z - e)) / (2 * e)];
export { angDiff, TAU };
