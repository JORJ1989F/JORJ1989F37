// SimPack - Street Sweeper: the plan of the district. Metres, x east, z south.
// Produced by Jack Orville Rose Jr
export const W = { x0: -152, z0: -92, x1: 132, z1: 100, cell: .2, kerb: .14 };
W.w = W.x1 - W.x0; W.h = W.z1 - W.z0; W.nx = Math.round(W.w / W.cell); W.nz = Math.round(W.h / W.cell);
// roads are rectangles between kerbs; the square has an island
export const ROADS = [
  { id: 'playhouse', name: 'Playhouse Street', r: [-108, -6, 104, 6] },
  { id: 'linden', name: 'Linden Avenue', r: [-108, -69, 104, -55] },
  { id: 'market', name: 'Market Street', r: [-108, 51.5, 56, 64.5] },
  { id: 'foundry', name: 'Foundry Road', r: [-108, -69, -96, 64.5] },
  { id: 'bank', name: 'Bank Street', r: [-35.5, -69, -24.5, 64.5] },
  { id: 'lantern', name: 'Lantern Lane', r: [22, -69, 30, 64.5] },
  { id: 'station', name: 'Station Road', r: [92, -69, 104, 24] },
  { id: 'square', name: 'Founders Square', r: [56, 24, 112, 76] }
];
export const ISLAND = [69, 37, 99, 63];
export const YARD = [-150, -52, -111, -18], GATE = [-109, -42, -107, -28];      // the depot
// zone order also sets which street a crossing belongs to (first match wins)
export const ZONES = [
  { id: 'square', name: 'Founders Square', r: [56, 24, 112, 76], dirt: 'pigeon feathers, wrappers and grit', tile: 0, col: '#d8b46a' },
  { id: 'playhouse', name: 'Playhouse Street', r: [-96, -6, 104, 6], dirt: 'confetti and flyers', tile: 1, col: '#e0705a' },
  { id: 'linden', name: 'Linden Avenue', r: [-96, -69, 104, -55], dirt: 'autumn leaves', tile: 0, col: '#d99a3c' },
  { id: 'market', name: 'Market Street', r: [-96, 51.5, 56, 64.5], dirt: 'vegetable leaves and crates', tile: 2, col: '#7fb265' },
  { id: 'foundry', name: 'Foundry Road', r: [-108, -69, -96, 64.5], dirt: 'mud from the building site', tile: 3, col: '#a98a63' },
  { id: 'lantern', name: 'Lantern Lane', r: [22, -55, 30, 51.5], dirt: 'cups, cans and bottle tops', tile: 3, col: '#c06ad0' },
  { id: 'bank', name: 'Bank Street', r: [-35.5, -55, -24.5, 51.5], dirt: 'gum, grit and a blocked drain', tile: 3, col: '#7fa3c8' },
  { id: 'station', name: 'Station Road', r: [92, -55, 104, 24], dirt: 'tickets, papers and dust', tile: 1, col: '#9fb0b8' }
];
// blocks: solid ground above the road, with rounded corners. [x0,z0,x1,z1], walk = pavement depth
export const BLOCKS = [
  { id: 'nw', r: [-96, -55, -35.5, -6], walk: 4 }, { id: 'nc', r: [-24.5, -55, 22, -6], walk: 4 }, { id: 'ne', r: [30, -55, 92, -6], walk: 4 },
  { id: 'sw', r: [-96, 6, -35.5, 51.5], walk: 4 }, { id: 'sc', r: [-24.5, 6, 22, 51.5], walk: 3.6 }, { id: 'se', r: [30, 6, 56, 51.5], walk: 3.6 }, { id: 'sq', r: [48, 6, 92, 24], walk: 3.6 },
  { id: 'N', r: [-170, -110, 150, -69], walk: 4.5, edge: 1 }, { id: 'W1', r: [-170, -80, -108, -42], walk: 3, edge: 1 }, { id: 'W2', r: [-170, -28, -108, 120], walk: 3.5, edge: 1 }, { id: 'S', r: [-120, 64.5, 56, 120], walk: 4.5, edge: 1 },
  { id: 'E', r: [104, -80, 150, 24], walk: 4, edge: 1 }, { id: 'E2', r: [112, 10, 150, 120], walk: 4, edge: 1 }, { id: 'S2', r: [48, 76, 122, 120], walk: 4, edge: 1 }
];
const inR = (x, z, r) => x > r[0] && x < r[2] && z > r[1] && z < r[3];
export const roadAt = (x, z) => ROADS.find(r => inR(x, z, r.r));
export const zoneAt = (x, z) => ZONES.findIndex(q => inR(x, z, q.r));
// signed distance to the kerb: positive on the road (metres), negative on the pavement
const box = (x, z, r) => { const cx = (r[0] + r[2]) / 2, cz = (r[1] + r[3]) / 2, dx = Math.abs(x - cx) - (r[2] - r[0]) / 2, dz = Math.abs(z - cz) - (r[3] - r[1]) / 2; return Math.hypot(Math.max(dx, 0), Math.max(dz, 0)) + Math.min(Math.max(dx, dz), 0); };
const RC = 3.2; // kerb corner radius
export function kerbDist(x, z) { // distance to nearest solid block edge, corners rounded
  let d = 1e9; for (const b of BLOCKS) { const r = b.r, q = box(x, z, [r[0] + RC, r[1] + RC, r[2] - RC, r[3] - RC]) - RC; if (q < d) d = q; } const i = ISLAND, q = box(x, z, [i[0] + 4, i[1] + 4, i[2] - 4, i[3] - 4]) - 4; if (q < d) d = q; if (x < -104) d = Math.max(d, -box(x, z, YARD)); return d; }
export const inYard = (x, z) => inR(x, z, YARD);
export const groundH = (x, z) => { const d = kerbDist(x, z); return d > .02 ? 0 : d < -.08 ? W.kerb : W.kerb * (.02 - d) / .1; };
export { box as rectDist, RC };
