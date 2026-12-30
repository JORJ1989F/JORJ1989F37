// Garbage Truck - the town plan: hills, streets, lots, driveways, lamps. Pure data and height maths, no meshes.
// x east, z south, y up. Metres. Produced by Jack Orville Rose Jr
import { rng, clamp, lerp, smooth, TAU } from './kit.js';
import { DESIGNS } from './houses.js';
export const W = 4.6, R = 4.4, KERB = .15, ALLEY = { z: -45, w: 2.35, a: -120 + W, b: 110 - W };
export const ROADS = [
  { id: 'ferry', name: 'Ferry Street', ax: 'x', c: 90, a: -172, b: 146 }, { id: 'alder', name: 'Alder Street', ax: 'x', c: 0, a: -152, b: 146 }, { id: 'chestnut', name: 'Chestnut Street', ax: 'x', c: -90, a: -152, b: 146 },
  { id: 'mill', name: 'Mill Hill', ax: 'z', c: -120, a: -124, b: 90 }, { id: 'orchard', name: 'Orchard Road', ax: 'z', c: 110, a: -124, b: 90 }, { id: 'close', name: 'Larch Close', ax: 'z', c: 10, a: -186, b: -90 }];
export const road = id => ROADS.find(r => r.id === id), YARD = { x0: -262, x1: -172, z0: 58, z1: 136 };
const ramp = t => { t = clamp(t); const e = .2, k = 1 / (1 - e); return t < e ? k * t * t / (2 * e) : t > 1 - e ? 1 - k * (1 - t) ** 2 / (2 * e) : k * (t - e / 2); };
export function hBase(x, z) {
  let y = 6 * ramp((72 - z) / 54) + 7 * ramp((-18 - z) / 54) + 6 * ramp((-128 - z) / 90); const f = 1 - smooth(-150, -172, x) * smooth(30, 62, z); y += .85 * Math.cos(.04098 * (x + 120)) * f * (1 - .5 * smooth(110, 150, Math.abs(x)));
  if (x < -150) y = lerp(y, 0, smooth(30, 62, z) * smooth(-150, -172, x)); const bank = Math.max(smooth(116, 146, z) * smooth(-280, -255, x) * (x < -165 ? smooth(136, 150, z) : 1), smooth(-268, -292, x) * smooth(-40, 40, z)); return y - 4.6 * bank; }
export const WATER = -2.7;
// signed distance from the nearest street edge: below 0 is on the tarmac
export function roadAt(x, z, out = {}) {
  let d = 1e9, best = null, lat = 0, s = 0; for (const r of ROADS) { const l = r.ax === 'x' ? z - r.c : x - r.c, q = r.ax === 'x' ? x : z, over = Math.max(r.a - q, q - r.b, 0), e = over > 0 ? Math.hypot(Math.max(0, Math.abs(l) - W), over) : Math.abs(l) - W; if (e < d) { d = e; best = r; lat = l; s = q; } }
  // rounded kerb corners
  for (const A of ROADS) if (A.ax === 'x') for (const B of ROADS) if (B.ax === 'z') { const dx = Math.abs(x - B.c) - W, dz = Math.abs(z - A.c) - W; if (dx > 0 && dz > 0 && dx < R && dz < R && arm(A, B.c, Math.sign(x - B.c)) && arm(B, A.c, Math.sign(z - A.c))) d = Math.min(d, R - Math.hypot(R - dx, R - dz)); }
  if (x > YARD.x0 && x < YARD.x1 + 1 && z > YARD.z0 && z < YARD.z1) { d = -2; best = null; } const al = Math.abs(z - ALLEY.z) - ALLEY.w; out.alley = al < 0 && x > ALLEY.a - 4.5 && x < ALLEY.b + 4.5; if (out.alley) d = Math.min(d, al); out.d = d; out.road = best; out.lat = lat; out.s = s; return out; }
export const arm = (r, at, dir) => dir > 0 ? r.b > at + W + 1 : r.a < at - W - 1;

// ---------------------------------------------------------------- lots
export const LOTS = [], CARS = [], POLES = [], TREES = [], OPEN = [], WIRES = [];
const at = (l, x, z) => { const c = Math.cos(l.ry), s = Math.sin(l.ry); return [l.cx + x * c + z * s, l.cz - x * s + z * c]; };
export const lotPoint = at; export const local = (l, x, z) => { const dx = x - l.cx, dz = z - l.cz, c = Math.cos(l.ry), s = Math.sin(l.ry); return [dx * c - dz * s, dx * s + dz * c]; };
function row(street, side, a, b, depth, n, seed, o = {}) { // splits a frontage into n uneven lots
  const r = rng(seed), rd = road(street), ws = Array.from({ length: n }, () => r.range(.9, 1.12)), t = ws.reduce((p, q) => p + q, 0); let p = a; const ry = rd.ax === 'x' ? (side < 0 ? 0 : Math.PI) : side < 0 ? Math.PI / 2 : -Math.PI / 2; let last = '';
  for (let i = 0; i < n; i++) { const w = ws[i] / t * (b - a), m = p + w / 2, f = rd.c + side * (W + R); p += w; const pool = DESIGNS.filter(d => d !== last && !(d === 'ranch' && w < 16.2) && !(d === 'colonial' && w < 15.4)); last = r.pick(pool); const l = { id: LOTS.length, street, side, w, depth, ry, cx: rd.ax === 'x' ? m : f, cz: rd.ax === 'x' ? f : m, kind: last, seed: seed * 100 + i, raise: (o.raise ?? 0) * r.range(.5, 1.2), dside: o.dside ?? (r.chance(.5) ? 1 : -1), alley: !!o.alley, n: 2 + i * 2 + (side > 0 ? 1 : 0) + (o.num || 100) };
    l.set = r.range(4.6, 6.6) + (last === 'foursquare' || last === 'bungalow' ? 1.8 : last === 'victorian' ? 1.2 : 0); l.drive = l.dside * (w / 2 - 1.95); l.hasDrive = !(o.alley && r.chance(.55)); l.hx = -l.dside * Math.min(1.5, w * .09); l.fence = r.pick(['picket', 'picket', 'wire', 'hedge', 'hedge', 'none', 'none']); l.binX = l.drive - l.dside * r.range(2.5, 2.9); l.treeX = -l.dside * r.range(w / 2 - 4.2, w / 2 - 2.6); l.tree = r.chance(.8); LOTS.push(l); } }
row('ferry', -1, -111, 101, 36, 13, 11, { raise: .7, num: 100 }); row('ferry', 1, -26, 101, 19, 8, 12, { num: 100 }); row('alder', 1, -111, 101, 36, 13, 13, { num: 200 }); row('alder', -1, -111, 101, 33.65, 13, 14, { alley: true, raise: .9, num: 200 }); row('chestnut', 1, -111, 101, 33.65, 13, 15, { alley: true, num: 300 }); row('chestnut', -1, -111, 1, 35, 7, 16, { raise: .8, num: 300 }); row('chestnut', -1, 19, 101, 35, 5, 17, { raise: .8, num: 320 }); row('close', -1, -184, -135, 34, 3, 18, { num: 10, dside: -1 }); row('close', 1, -184, -135, 34, 3, 19, { num: 11, dside: 1 });
for (const [st, sd, p, sdn] of [['mill', -1, 200, 31], ['orchard', 1, 201, 33]]) { row(st, sd, 9, 77, 27, 4, sdn, { num: p, raise: .3 }); row(st, sd, -81, -9, 27, 4, sdn + 1, { num: p + 20, raise: .3 }); }
export const SHOPS = { x0: -103, z: 90 + W + R + .55, n: 5, sw: 6.5, pads: [-97.5, -84.5, -71.5] };

// lot height: raised lawns behind a bank or a low wall
export function lotLift(l, lx, lz) { return l.raise * (l.hasDrive ? smooth(1.5, 2.5, Math.abs(lx - l.drive)) : 1) * smooth(-.15, -1.5, lz) * smooth(0, 1.3, l.w / 2 - Math.abs(lx)) * smooth(0, 6, lz + l.depth); }
const cell = 8, grid = new Map(); for (const l of LOTS) { const p = [at(l, -l.w / 2, 0), at(l, l.w / 2, 0), at(l, -l.w / 2, -l.depth), at(l, l.w / 2, -l.depth)], x0 = Math.min(...p.map(q => q[0])), x1 = Math.max(...p.map(q => q[0])), z0 = Math.min(...p.map(q => q[1])), z1 = Math.max(...p.map(q => q[1])); l.box = [x0, x1, z0, z1]; for (let i = Math.floor(x0 / cell); i <= Math.floor(x1 / cell); i++) for (let j = Math.floor(z0 / cell); j <= Math.floor(z1 / cell); j++) { const k = i * 1000 + j; (grid.get(k) || grid.set(k, []).get(k)).push(l); } }
export function lotAt(x, z) { const a = grid.get(Math.floor(x / cell) * 1000 + Math.floor(z / cell)); if (a) for (const l of a) if (x >= l.box[0] && x < l.box[1] && z >= l.box[2] && z < l.box[3]) return l; return null; }
export const alleyY = x => { const d = Math.min(x - ALLEY.a, ALLEY.b - x); return KERB * smooth(0, 3.5, d) * (1 - smooth(5, 12, d)); };
const tmp = {};
// real ground height with kerbs, dropped kerbs and lawns
export function ground(x, z) { const q = roadAt(x, z, tmp), h = hBase(x, z); if (q.alley && !(Math.abs(q.lat) < W && q.road && Math.abs(z - ALLEY.z) > 9)) return h + alleyY(x); if (q.d <= 0) return h + (q.road && !q.alley ? .06 * (1 - Math.min(1, Math.abs(q.lat) / W) ** 2) : 0); if (q.d < R + .01) { let k = smooth(0, .1, q.d); const o = q.road && openAt(q.road.id, q.lat > 0 ? 1 : -1, q.s); if (o) k = o.alley ? smooth(0, 3.5, q.d) : Math.min(k, .12 + .88 * smooth(.2, 2.2, q.d)); return h + KERB * k; } const l = lotAt(x, z); if (l) { const [lx, lz] = local(l, x, z); return h + KERB + (Math.abs(lx - l.drive) < 1.5 && l.hasDrive ? 0 : lotLift(l, lx, lz)); } return h + KERB; }
export function openAt(id, side, s, pad = .3) { for (const o of OPEN) if (o.road === id && o.side === side && s > o.a - pad && s < o.b + pad) return o; return null; }
// driveways and alley mouths lower the kerb
const sOf = (l, lx) => { const p = at(l, lx, 0); return road(l.street).ax === 'x' ? p[0] : p[1]; };
for (const l of LOTS) { l.r = rng(l.seed + 7); if (l.kind === 'ranch') { l.hasDrive = true; l.hx = l.dside * .3; } if (l.hasDrive) { const s = sOf(l, l.drive); OPEN.push({ road: l.street, side: l.side, a: s - 1.5, b: s + 1.5, lot: l.id }); } }
for (const [r, s] of [['mill', 1], ['orchard', -1]]) OPEN.push({ road: r, side: s, a: ALLEY.z - 2.9, b: ALLEY.z + 2.9, alley: true });
OPEN.push({ road: 'ferry', side: 1, a: -52, b: -45, park: true });

// poles, lamps, trees, parked cars
for (const l of LOTS) { const r = l.r, i = l.n; const [px, pz] = at(l, -l.dside * (l.w / 2 - .35), R - .85); const north = (l.side < 0 && l.street !== 'close') || (l.street === 'close' && l.side > 0); if (north && (l.n >> 1) % 2 === 0) POLES.push({ x: px, z: pz, ry: l.ry, line: l.street, s: sOf(l, -l.dside * (l.w / 2 - .35)), lamp: true, tr: r.chance(.4) }); if (l.tree) { const [x, z] = at(l, l.treeX, R - 1.25); if (Math.hypot(x - px, z - pz) > 2.4) TREES.push({ x, z, s: r.range(.92, 1.14), k: r.pick([0, 0, 1, 2]), v: true }); } if (r.chance(.75)) { const [x, z] = at(l, l.dside * r.range(-.3, .3) * l.w, -l.depth + r.range(3, 6)); if (!l.alley) TREES.push({ x, z, s: r.range(.7, 1.25), k: r.pick([0, 1, 1, 2]) }); }
  if (r.chance(.34)) { const lx = -l.dside * r.range(.1, .22) * l.w, [x, z] = at(l, lx, R + 1.0), dir = l.side > 0 === (road(l.street).ax === 'x') ? 1 : -1; if (!(l.street === 'ferry' && l.side > 0 && x < 34)) CARS.push({ x, z, ry: road(l.street).ax === 'x' ? Math.PI / 2 * (l.side > 0 ? 1 : -1) : l.side > 0 ? Math.PI : 0, k: r.pick(['sedan', 'sedan', 'wagon', 'pickup']), c: Math.floor(r() * 10), lot: l.id, lx, st: true }); void dir; }
  if (l.hasDrive && r.chance(.62)) { const [x, z] = at(l, l.drive + r.range(-.12, .12), -r.range(3.4, 5.4)); CARS.push({ x, z, ry: l.ry + (r.chance(.6) ? Math.PI : 0) + r.range(-.03, .03), k: r.pick(['sedan', 'wagon', 'pickup', 'sedan']), c: Math.floor(r() * 10), lot: l.id }); } }
for (const [id, zs] of [['mill', [60, 26, -26, -62]], ['orchard', [60, 26, -26, -62]]]) for (const z of zs) { const c = road(id).c, s = id === 'mill' ? -1 : 1; POLES.push({ x: c + s * (W + .85), z, ry: -s * Math.PI / 2, line: id, s: z, lamp: true }); }
for (const x of [-92, -50, -8, 36, 80]) POLES.push({ x, z: ALLEY.z - ALLEY.w - .45, ry: 0, line: 'alleyway', s: x, lamp: true, short: true });
for (const x of [-140, -158]) POLES.push({ x, z: 90 - W - .85, ry: 0, line: 'ferry', s: x, lamp: true });
{ const r = rng(77); const far = (x, z, s = 1, k = r.pick([0, 0, 1, 2])) => TREES.push({ x, z, s: s * r.range(.85, 1.3), k, far: true }); for (let i = 0; i < 120; i++) { const x = r.range(-215, 190), z = r.range(-235, -138); if (Math.abs(x - 10) < 46 && z > -190) continue; if (lotAt(x, z)) continue; far(x, z, 1.15); } for (let i = 0; i < 60; i++) { const x = r.range(148, 215), z = r.range(-130, 118); if (ROADS.some(q => q.ax === 'x' && Math.abs(z - q.c) < 9)) continue; far(x, z); } for (let i = 0; i < 64; i++) { const x = r.range(-245, -158), z = r.range(-130, 50); if (ROADS.some(q => q.ax === 'x' && Math.abs(z - q.c) < 9)) continue; far(x, z); } for (const x of [-38, -58, -104, 20, 64, 112, 132]) far(x + r.range(-4, 4), r.range(112, 121), .8); for (let i = 0; i < 6; i++) far(-168 + r.range(-3, 6), 104 + i * 6, .7); }
{ const r = rng(505); for (const [id, sd] of [['mill', 1], ['orchard', -1]]) { const c = road(id).c; for (let z = -76; z < 78; z += r.range(12, 17)) { if (ROADS.some(q => q.ax === 'x' && Math.abs(q.c - z) < 13) || Math.abs(z - ALLEY.z) < 6.5) continue; TREES.push({ x: c + sd * (W + 1.25), z, s: r.range(.94, 1.14), k: r.pick([0, 1, 2]), v: true }); } } }
// a clear way for the arm: no trunk or pole beside a bin
export const MODES = { rubbish: 'Rubbish night', recycle: 'Recycling night', bulky: 'Bulky waste night' };
