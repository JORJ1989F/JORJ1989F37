// SimPack - Seaside Shift: the plan of Pellin Bay. Metres, x east, z south, the sea to the south. Curved roads, a hill, a pier and a ramp into the water.
// Produced by Jack Orville Rose Jr
import { STREETS } from './story.js';
export const W = { x0: -152, z0: -92, x1: 132, z1: 100, cell: .2, kerb: .14 };
W.w = W.x1 - W.x0; W.h = W.z1 - W.z0; W.nx = Math.round(W.w / W.cell); W.nz = Math.round(W.h / W.cell);
const PI = Math.PI, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sm = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export { clamp, sm };
export const shore = x => 42 + 13 * ((x - 5) / 115) ** 2;               // line of the sea wall
export const SLAB = 9, PARADE = x => shore(x) - SLAB - 5.5;              // depth of the promenade, middle of the parade
export const PIER = { x: 8, hw: 5, deck: 7.2, z1: 73, head: [-13, 72, 29, 97.5] };
export const SLIP = { x: -118, hw: 7, z0: 56, z1: 88, k: .095 };
export const SQ = { x: 100, z: 28, r: 17, hw: 6.5, in: 10.5, out: 23.5 };
export const LOOP = { x: 74, z: -44, hx: 26, hz: 15 };
export const CRES = { x: -2, z: -40, rx: 42, rz: 30 };
export const HILL = { x: -44, hw: 3.3, z0: 30, z1: -40 };
export const YARD = [-138, -54, -106, -20];
export const GATES = [-86, -38, 40, 70].map((x, i) => ({ i, x, z: shore(x), w: 3.6 }));
export const inYard = (x, z) => x > YARD[0] && x < YARD[2] && z > YARD[1] && z < YARD[3];
const arc = (cx, cz, rx, rz, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * rx, cz + Math.sin(a) * rz]; });
const line = (f, a, b, n) => Array.from({ length: n + 1 }, (_, i) => { const x = a + (b - a) * i / n; return [x, f(x)]; });
const ring = () => { const { x, z, hx, hz } = LOOP, r = hz, o = []; for (const p of arc(x + hx - r, z, r, r, -PI / 2, PI / 2, 9)) o.push(p); for (const p of arc(x - hx + r, z, r, r, PI / 2, PI * 1.5, 9)) o.push(p); o.push(o[0]); return o; };
export const ROADS = [
  { id: 'light', p: arc(SQ.x, SQ.z, SQ.r, SQ.r, 0, PI * 2, 36), hw: SQ.hw },
  { id: 'pier', p: [[PIER.x, 31], [PIER.x, 75]], hw: PIER.hw }, { id: 'pier', box: PIER.head },
  { id: 'slip', p: [[SLIP.x, 57], [SLIP.x, SLIP.z1]], hw: SLIP.hw, sq: 1 },
  { id: 'quay', p: [[-118, -22], [-118, 58]], hw: 6, sq: 1 },
  { id: 'hill', p: [[HILL.x, HILL.z0], [HILL.x, HILL.z1]], hw: HILL.hw },
  { id: 'tram', p: ring(), hw: 4.5 }, { id: 'tram', p: [[100, -44], [100, 14]], hw: 4.5 },
  { id: 'band', p: [...arc(CRES.x, CRES.z, CRES.rx, CRES.rz, PI, PI * 2, 26), [49, -42]], hw: 4.5 },
  { id: 'parade', p: line(PARADE, -117, 84, 30), hw: 5.5 },
  { id: 'yard', box: YARD }];
for (const r of ROADS) { if (r.box) r.b = r.box.slice(); else { const xs = r.p.map(p => p[0]), zs = r.p.map(p => p[1]); r.b = [Math.min(...xs) - r.hw, Math.min(...zs) - r.hw, Math.max(...xs) + r.hw, Math.max(...zs) + r.hw]; } r.z = STREETS.findIndex(s => s.id === r.id); }
const boxD = (x, z, r) => { const dx = Math.abs(x - (r[0] + r[2]) / 2) - (r[2] - r[0]) / 2, dz = Math.abs(z - (r[1] + r[3]) / 2) - (r[3] - r[1]) / 2; return Math.hypot(Math.max(dx, 0), Math.max(dz, 0)) + Math.min(Math.max(dx, dz), 0); };
export { boxD as rectDist };
const lineD = (x, z, p) => { let d = 1e9; for (let i = 1; i < p.length; i++) { const a = p[i - 1], ux = p[i][0] - a[0], uz = p[i][1] - a[1], t = clamp(((x - a[0]) * ux + (z - a[1]) * uz) / (ux * ux + uz * uz), 0, 1), q = (x - a[0] - ux * t) ** 2 + (z - a[1] - uz * t) ** 2; if (q < d) d = q; } return Math.sqrt(d); };
const FAR = -9; const own = (r, x, z) => { const b = r.b; if (x < b[0] - 8 || x > b[2] + 8 || z < b[1] - 8 || z > b[3] + 8) return FAR; if (r.box || r.sq) return -boxD(x, z, r.box || [r.b[0], r.p[0][1], r.b[2], r.p[1][1]]); return r.hw - lineD(x, z, r.p); };
let who = -1;
// signed distance to the kerb: positive on the road, negative off it. street corners are rounded
export function kerbDist(x, z) { let d = FAR, b = FAR; who = -1; for (let i = 0; i < ROADS.length; i++) { const q = own(ROADS[i], x, z); if (q <= FAR) continue; if (q > b) { b = q; who = i; } const k = 2.4, g = Math.max(k - Math.abs(d - q), 0) / k; d = Math.max(d, q) + (d > FAR ? g * g * k * .25 : 0); } return d; }
export const streetAt = (x, z) => { const d = kerbDist(x, z); return d > -.3 && who >= 0 ? ROADS[who].z : -1; };
export const slabAt = (x, z) => { const s = shore(x); return x > -100 && x < 77 && z < s - .7 && z > s - SLAB + .35 && Math.abs(x - PIER.x) > PIER.hw + .4; };
const ZI = Object.fromEntries(STREETS.map((s, i) => [s.id, i])); export { ZI };
// which street owns this spot: a road, or the promenade slabs
export const zoneAt = (x, z) => { const i = streetAt(x, z); return i >= 0 ? i : slabAt(x, z) ? ZI.prom : -1; };
export const land = (x, z) => z < -12 || (x > -130.5 && x < -105.5 ? z < 57 : x >= -105.5 && z < shore(x));
export const solidGround = (x, z) => land(x, z) || (Math.abs(x - PIER.x) < PIER.deck && z < PIER.z1 + 1 && z > 30) || boxD(x, z, PIER.head) < 1.1 || (Math.abs(x - SLIP.x) < SLIP.hw + 1 && z > 50 && z < SLIP.z1);
const HX = x => x < -56 ? 9 * sm(-86, -56, x) : 9 - 4.5 * sm(-10, 72, x);
export const elev = (x, z) => { if (z > 56 && x < -109) { const q = z - SLIP.z0; return -SLIP.k * (q < 3 ? q * q / 6 : q - 1.5); } if (z > 16 || x < -86) return 0; const t = clamp((16 - z) / 60, 0, 1); return HX(x) * t * t * (3 - 2 * t); };
export const groundH = (x, z) => { const d = kerbDist(x, z), e = elev(x, z); return d > .02 ? e : d < -.08 ? e + W.kerb : e + W.kerb * (.02 - d) / .1; };
export const garden = (x, z) => ((x - CRES.x) / (CRES.rx - 7.6)) ** 2 + ((z - CRES.z) / (CRES.rz - 7.6)) ** 2 < 1 && z < -39.9 || (Math.abs(x - CRES.x) < CRES.rx - 7.6 - Math.max(0, (z + 24) * .8) && z >= -39.9 && z < -16) || boxD(x, z, [LOOP.x - 15, LOOP.z - 7, LOOP.x + 15, LOOP.z + 7]) < 0 && false;
// rectangles for each street, for scattering loose things
for (const s of STREETS) { const b = [1e9, 1e9, -1e9, -1e9]; for (const r of ROADS) if (r.id === s.id) { b[0] = Math.min(b[0], r.b[0]); b[1] = Math.min(b[1], r.b[1]); b[2] = Math.max(b[2], r.b[2]); b[3] = Math.max(b[3], r.b[3]); } s.r = s.id === 'prom' ? [-100, shore(5) - SLAB, 77, shore(-100)] : s.id === 'pier' ? [-13, 34, 29, 97.5] : b; }
export const ZONES = STREETS;
