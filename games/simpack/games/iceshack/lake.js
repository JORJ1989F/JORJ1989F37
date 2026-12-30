// SimPack - Ice Fishing Shack: the lake itself. Shore, depth, weeds, ice thickness, wind-packed snow. Pure numbers, no graphics.
// Produced by Jack Orville Rose Jr
import { rng, clamp, lerp, smooth, vnoise, fbm, TAU } from './num.js';
export const C = { x: 30, z: -120 }, FT = 3.28084, IN = 39.3701;
// ---------- shore: distance from the middle for every bearing ----------
const wob = a => 1 + .10 * Math.sin(a * 2 + .7) + .075 * Math.sin(a * 3 + 2.1) + .05 * Math.sin(a * 5 + .4) + .028 * Math.sin(a * 9 + 1.9) + .016 * Math.sin(a * 17 + 4);
export const shoreR = a => 330 * wob(a) * (1 + .42 * Math.cos(a) ** 2);
export const ISLE = { x: 132, z: -118, r: 21 };
export const shoreDist = (x, z) => { const dx = x - C.x, dz = z - C.z, r = Math.hypot(dx, dz), a = Math.atan2(dz, dx); const ix = x - ISLE.x, iz = z - ISLE.z, ir = Math.hypot(ix, iz), ia = Math.atan2(iz, ix); return Math.min(shoreR(a) - r, ir - ISLE.r * (1 + .22 * Math.sin(ia * 2 + 1) + .1 * Math.sin(ia * 5))); }; // metres to the nearest shore, + on the ice
const g = (x, z, cx, cz, r) => Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / (r * r));
export const SPOTS = [
  { id: 'home', name: 'Home Ledge', x: 0, z: 0, note: 'A ledge that drops from 18 to 30 feet. Walleye slide up it after dark.' },
  { id: 'cabbage', name: 'Cabbage Bay', x: -178, z: 44, note: 'Shallow, with green weeds all winter. Perch, crappie, and pike that hunt them.' },
  { id: 'hump', name: 'The Hump', x: 96, z: 58, note: 'A rock pile in deep water, 14 feet on top. Walleye and burbot at night.' },
  { id: 'trout', name: 'Trout Hole', x: -40, z: -265, note: 'The deepest water, 70 feet. Lake trout and whitefish.' },
  { id: 'crib', name: 'Old Crib', x: 262, z: -40, note: 'A sunken log crib in 24 feet. Crappie hang over it like leaves.' },
  { id: 'inlet', name: 'River Mouth', x: 372, z: -196, note: 'Current keeps the ice thin. Big fish, bad ice. Test every step.' }];
export function depth(x, z) { // metres of water under the ice
  const s = shoreDist(x, z); if (s <= 0) return 0; let d = 9.6 * (1 - Math.exp(-s / 62)) + 3.2 * smooth(80, 230, s);
  d += 9.5 * g(x, z, -40, -272, 92) - 5.4 * g(x, z, 96, 58, 30) - 4.6 * g(x, z, -178, 44, 74) + 1.6 * g(x, z, 372, -196, 60) - 3.0 * g(x, z, 262, -40, 46);
  const l = x * .42 + z * .90 + 9 * Math.sin(x * .031) ; d += 1.9 * (smooth(6, -9, l) - .5) * g(x, z, 0, 0, 90); d += (fbm(x * .06 + 3, z * .06 + 8, 3) - .5) * 1.3; return Math.max(.35, d); }
export const weeds = (x, z) => { const d = depth(x, z); return clamp(smooth(5.6, 3.4, d) * smooth(.9, 1.8, d) * (.35 + 1.1 * fbm(x * .09 + 40, z * .09, 3))) * (shoreDist(x, z) > 0 ? 1 : 0); };
export const rocky = (x, z) => clamp(1.4 * g(x, z, 96, 58, 34) + .6 * smooth(12, 0, shoreDist(x, z)) + .5 * g(x, z, 262, -40, 10));
export const current = (x, z) => g(x, z, 380, -205, 62);
export const slope = (x, z) => { const e = 1.5; return Math.hypot(depth(x + e, z) - depth(x - e, z), depth(x, z + e) - depth(x, z - e)) / (2 * e); };
// ice in metres. grow: extra ice made since the evening (cold nights add about an inch)
export function ice(x, z, grow = 0) { const s = shoreDist(x, z); let t = .43 + .06 * (fbm(x * .02 + 9, z * .02 + 4, 3) - .5) * 2 - .05 * smooth(60, 260, s) * .8; t -= .365 * current(x, z) * 1.02; t -= .20 * g(x, z, 236, -92, 26); t -= .12 * g(x, z, -118, -120, 22); t += .05 * smooth(20, 4, s); t -= .10 * snowBig(x, z) * .5; return Math.max(.035, t + grow * (1 - .6 * current(x, z))); }
// ---------- snow: one tile of wind-carved relief, sampled twice ----------
export const TILE = 51.2, TN = 512, WIND = [.92, .39];
let T = null; // heights 0..1, carved in Python (mk_snow.py)
export const setSnow = buf => { const u = new Uint16Array(buf); T = new Float32Array(u.length); for (let i = 0; i < u.length; i++) T[i] = u[i] / 65535; return T; };
export const snowTile = () => T;
const samp = (u, v) => { const N = TN; u = (u - Math.floor(u)) * N - .5; v = (v - Math.floor(v)) * N - .5; const i = Math.floor(u), j = Math.floor(v), f = u - i, h = v - j, a = (i + N) % N, b = (i + 1 + N) % N, c = (j + N) % N, d = (j + 1 + N) % N; return lerp(lerp(T[a + c * N], T[b + c * N], f), lerp(T[a + d * N], T[b + d * N], f), h); };
export const BIG = 9.7;                            // second sample is this much larger
const rot = (x, z) => [x * WIND[0] + z * WIND[1], -x * WIND[1] + z * WIND[0]];
export function snowBig(x, z) { const [a, b] = rot(x, z); return samp(a / (TILE * BIG) + .31, b / (TILE * BIG) + .17); }
// places kept clear or piled: [x, z, radius, amount]. The shack adds its own banks in shack space
export const CLEAR = [[3.4, 5.6, 6.2, .34], [-7.5, -7.5, 9, .30], [9, -3, 5, .16]];
export function snowDepth(x, z, shack) { // metres of snow on the ice, 0 = bare black ice
  const [a, b] = rot(x, z), h1 = samp(a / TILE, b / TILE), h2 = snowBig(x, z); let s = (h1 - .46) * .36 + (h2 - .33) * .62; for (const [cx, cz, r, k] of CLEAR) s -= k * Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / (r * r)); s += .5 * smooth(16, 0, shoreDist(x, z)); if (shack) s = shackSnow(x, z, s, shack); return s <= 0 ? 0 : s * s / (s + .035); }
// snow round the hut: wind scour, and what you have banked with the shovel (0..1 a side)
export function shackSnow(x, z, s, k) { const dx = x - k.x, dz = z - k.z, c = Math.cos(k.a), n = Math.sin(k.a), lx = dx * c - dz * n, lz = dx * n + dz * c, qx = Math.max(0, Math.abs(lx) - 1.42), qz = Math.max(0, Math.abs(lz) - 1.08), d = Math.hypot(qx, qz); const inb = Math.max(Math.abs(lx) - 1.42, Math.abs(lz) - 1.08); if (d > 2.5) return s; const e = Math.exp(-d * 3.2) * k.bank * .40, door = Math.exp(-(((lx + .85) / .55) ** 2)) * smooth(.6, 1.0, lz); if (inb < 0) return Math.min(s, .02); const b0 = lerp(Math.max(s, 0) * .5 + .015, s, smooth(.35, 1.7, d)); return b0 + e * (1 - .94 * door) * (.7 + .6 * vnoise(x * 2.3, z * 2.3)); }
export const snowAt = snowDepth;
