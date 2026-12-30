// SimPack - Late Night Delivery: the plan of the quarter. Metres, x east, z south.
// Produced by Jack Orville Rose Jr
export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, smooth = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); }, damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), wrapA = a => Math.atan2(Math.sin(a), Math.cos(a));
// Orchard Hill climbs north from Foundry Road
export const HILL = { z0: -56, z1: -130, top: 6.4 };
export const hillY = z => { if (z >= HILL.z0) return 0; const L = HILL.z0 - HILL.z1, d = Math.min(L, HILL.z0 - z), e = 9, g = HILL.top / (L - e); return d < e ? g * d * d / (2 * e) : d < L - e ? g * (d - e / 2) : HILL.top - g * (L - d) * (L - d) / (2 * e); };
export const KERB = .12;
// roads: asphalt rectangles [x0,z0,x1,z1]
export const ROADS = [[-57, -46, -51, 52], [51, -46, 57, 52], [-57, -43, 57, -37], [-57, 43, 57, 49]], HILLROAD = [-57, -136, -51, -46];
export const WALKS = [[-60, -46, -57, 53], [57, -46, 60, 53], [-51, -34, -48, -3.6], [-51, 3.6, -48, 40], [48, -34, 51, -3.6], [48, 3.6, 51, 40], [-51, -37, 51, -34], [-51, 40, 51, 43], [-51, -46, 57, -43], [-57, 49, 57, 53]];
export const HILLWALKS = [[-59.5, -136, -57, -46], [-51, -136, -48.5, -46]];
export const FLAT = [[-48, -3.6, 48, 3.6], [-51, -3.6, -48, 3.6], [48, -3.6, 51, 3.6], [10, -34, 12.6, -3.6], [-16, 3.6, -13, 40], [-13, 21.6, -9, 24.8], [-9, 15, 11, 33], [-8, -24, 10, -11]];   // stone lanes, courtyard, yard
// what blocks the view (solid blocks) [x0,z0,x1,z1]
export const BLOCKS = [[-47.5, -34, -8, -8.4], [-8, -11, 9.5, -8.4], [-8, -34, 9.5, -24], [13, -34, 47.5, -8.4], [-47.5, 8.4, -16.5, 40], [-12.5, 11, 47.5, 14.5], [-12.5, 33.5, 47.5, 40], [27.4, 8.4, 47.5, 40], [-12.5, 14.5, -9.4, 21.4], [-12.5, 25, -9.4, 33.5]];
export const HOUSES = Array.from({ length: 14 }, (_, i) => { const w = i % 2 === 0, k = i >> 1, z = -66 - k * 9.6; return { n: i + 1, west: w, z, x: w ? -66 : -42.5, a: w ? Math.PI / 2 : -Math.PI / 2, y: hillY(z) + .48, w: 7.6 }; });
export const COURT = { x0: 11, x1: 27, z0: 13, z1: 37, fh: 3, floors: 5, cx0: 15.7, cx1: 17.5, lift: [17.62, 22.6, 19.2, 24.2] };
export const FLATDOORS = [['A', 15.7, 16.4, 1], ['B', 15.7, 19.2, 1], ['C', 15.7, 32.2, 1], ['D', 15.7, 34.8, 1], ['E', 17.5, 16.0, -1], ['F', 17.5, 20.2, -1], ['G', 17.5, 28.4, -1], ['H', 17.5, 33.2, -1]];   // [letter, x of the wall, z, side it opens to]
export const BOATS = [['Moth', -33], ['Daydream', -19], ['Second', -4], ['Teapot', 11], ['Slow', 26]].map(([k, x], i) => ({ key: k, x, z: 60.2, w: 10.5 - (i % 2) * 1.2, d: 4.2 }));
export const PONT = { y: -.45, x0: -40, x1: 33, z0: 55.6, z1: 57.6 };
// lanes the traffic follows, clockwise and the other way
export const LOOP = [[-52.6, -38.6], [52.6, -38.6], [52.6, 44.6], [-52.6, 44.6]], LOOPB = [[-55.4, -41.4], [-55.4, 47.4], [55.4, 47.4], [55.4, -41.4]];
