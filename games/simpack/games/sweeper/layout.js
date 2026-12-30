// SimPack - Street Sweeper: the plan of the district. Metres, x east, z south.
// Produced by Jack Orville Rose Jr
export const W = { x0: -152, z0: -92, x1: 132, z1: 100, cell: .2, kerb: .14 };
W.w = W.x1 - W.x0; W.h = W.z1 - W.z0; W.nx = Math.round(W.w / W.cell); W.nz = Math.round(W.h / W.cell);
// ---------- the two districts. roads are rectangles between kerbs; zones say who owns each crossing (first match wins)
export const YARD = [-150, -52, -111, -18];      // the depot is the same place in every town
export const DOWNTOWN = { id: 'downtown', name: 'Downtown', roads: [
  { id: 'playhouse', name: 'Playhouse Street', r: [-108, -6, 104, 6] },
  { id: 'linden', name: 'Linden Avenue', r: [-108, -69, 104, -55] },
  { id: 'market', name: 'Market Street', r: [-108, 51.5, 56, 64.5] },
  { id: 'foundry', name: 'Foundry Road', r: [-108, -69, -96, 64.5] },
  { id: 'bank', name: 'Bank Street', r: [-35.5, -69, -24.5, 64.5] },
  { id: 'lantern', name: 'Lantern Lane', r: [22, -69, 30, 64.5] },
  { id: 'station', name: 'Station Road', r: [92, -69, 104, 24] },
  { id: 'square', name: 'Founders Square', r: [56, 24, 112, 76] }
], island: [69, 37, 99, 63], islandR: 4, zones: [
  { id: 'square', name: 'Founders Square', r: [56, 24, 112, 76], dirt: 'pigeon feathers, wrappers and grit', kind: 'feathers', sett: 1, col: '#d8b46a' },
  { id: 'playhouse', name: 'Playhouse Street', r: [-96, -6, 104, 6], dirt: 'confetti and flyers', kind: 'confetti', col: '#e0705a' },
  { id: 'linden', name: 'Linden Avenue', r: [-96, -69, 104, -55], dirt: 'autumn leaves', kind: 'leaves', col: '#d99a3c' },
  { id: 'market', name: 'Market Street', r: [-96, 51.5, 56, 64.5], dirt: 'vegetable leaves and crates', kind: 'veg', col: '#7fb265' },
  { id: 'foundry', name: 'Foundry Road', r: [-108, -69, -96, 64.5], dirt: 'mud from the building site', kind: 'mud', col: '#a98a63' },
  { id: 'lantern', name: 'Lantern Lane', r: [22, -55, 30, 51.5], dirt: 'cups, cans and bottle tops', kind: 'cups', sett: 1, col: '#c06ad0' },
  { id: 'bank', name: 'Bank Street', r: [-35.5, -55, -24.5, 51.5], dirt: 'gum, grit and a blocked drain', kind: 'gum', col: '#7fa3c8' },
  { id: 'station', name: 'Station Road', r: [92, -55, 104, 24], dirt: 'tickets, papers and dust', kind: 'tickets', col: '#9fb0b8' }
], blocks: [
  { id: 'nw', r: [-96, -55, -35.5, -6], walk: 4 }, { id: 'nc', r: [-24.5, -55, 22, -6], walk: 4 }, { id: 'ne', r: [30, -55, 92, -6], walk: 4 },
  { id: 'sw', r: [-96, 6, -35.5, 51.5], walk: 4 }, { id: 'sc', r: [-24.5, 6, 22, 51.5], walk: 3.6 }, { id: 'se', r: [30, 6, 56, 51.5], walk: 3.6 }, { id: 'sq', r: [48, 6, 92, 24], walk: 3.6 },
  { id: 'N', r: [-170, -110, 150, -69], walk: 4.5, edge: 1 }, { id: 'W1', r: [-170, -80, -108, -42], walk: 3, edge: 1 }, { id: 'W2', r: [-170, -28, -108, 120], walk: 3.5, edge: 1 }, { id: 'S', r: [-120, 64.5, 56, 120], walk: 4.5, edge: 1 },
  { id: 'E', r: [104, -80, 150, 24], walk: 4, edge: 1 }, { id: 'E2', r: [112, 10, 150, 120], walk: 4, edge: 1 }, { id: 'S2', r: [48, 76, 122, 120], walk: 4, edge: 1 }
], solid: [[34.4, 10.8, 87.2, 19.2], [34.8, 11, 51.2, 46.7]] };
export let ROADS, ZONES, BLOCKS, ISLAND, ISLR, SOLID, TOWN;
export function setDistrict(p) { TOWN = p; ROADS = p.roads; ZONES = p.zones; BLOCKS = p.blocks; ISLAND = p.island || [900, 900, 912, 912]; ISLR = p.islandR || 4; SOLID = p.solid || []; }
setDistrict(DOWNTOWN);
const inR = (x, z, r) => x > r[0] && x < r[2] && z > r[1] && z < r[3];
export const roadAt = (x, z) => ROADS.find(r => inR(x, z, r.r));
export const zoneAt = (x, z) => { for (let i = 0; i < ZONES.length; i++) if (!ZONES[i].walk && inR(x, z, ZONES[i].r)) return i; return -1; };
export const walkZoneAt = (x, z) => { for (let i = 0; i < ZONES.length; i++) if (ZONES[i].walk && inR(x, z, ZONES[i].r)) return i; return -1; };
// signed distance to the kerb: positive on the road (metres), negative on the pavement
const box = (x, z, r) => { const cx = (r[0] + r[2]) / 2, cz = (r[1] + r[3]) / 2, dx = Math.abs(x - cx) - (r[2] - r[0]) / 2, dz = Math.abs(z - cz) - (r[3] - r[1]) / 2; return Math.hypot(Math.max(dx, 0), Math.max(dz, 0)) + Math.min(Math.max(dx, dz), 0); };
const RC = 3.2; // kerb corner radius
export function kerbDist(x, z) { // distance to nearest solid block edge, corners rounded
  let d = 1e9; for (let k = 0; k < BLOCKS.length; k++) { const r = BLOCKS[k].r, q = box(x, z, [r[0] + RC, r[1] + RC, r[2] - RC, r[3] - RC]) - RC; if (q < d) d = q; } const i = ISLAND, q = box(x, z, [i[0] + ISLR, i[1] + ISLR, i[2] - ISLR, i[3] - ISLR]) - ISLR; if (q < d) d = q; if (x < -104) d = Math.max(d, -box(x, z, YARD)); return d; }
export const inYard = (x, z) => inR(x, z, YARD);
export const groundH = (x, z) => { const d = kerbDist(x, z); return d > .02 ? 0 : d < -.08 ? W.kerb : W.kerb * (.02 - d) / .1; };
export { box as rectDist, RC };
