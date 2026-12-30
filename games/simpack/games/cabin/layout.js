// SimPack - Snowed-In Cabin: where everything stands. Metres. x right, y up, z toward the porch. Shared by the sim and the light baker.
// Produced by Jack Orville Rose Jr
export const RX = 3.2, RZ = 2.6, EAVE = 2.36, RIDGE = 4.12, K = (RIDGE - EAVE) / RZ, LR = .13, PITCH = .236, N = 10, LOFT = { x: -1.0, y: 2.28 };
export const roofY = z => RIDGE - Math.abs(z) * K;
// n: inward normal, c: centre along the wall, w: width, y0..y1
export const WIN = [{ id: 'back', n: [0, 0, 1], p: [2.22, -RZ], w: .98, y0: 1.10, y1: 1.98 }, { id: 'right', n: [-1, 0, 0], p: [RX, .35], w: 1.04, y0: .98, y1: 1.90 }, { id: 'front', n: [0, 0, -1], p: [1.98, RZ], w: .98, y0: 1.04, y1: 1.94 }, { id: 'left', n: [1, 0, 0], p: [-RX, -.62], w: .94, y0: .93, y1: 1.80 }];
export const DOOR = { x: .08, w: .94, h: 2.0 };
export const STOVE = { x: .3, z: -1.72, w: .70, d: .52, y0: .17, y1: .80, fx: .3, fy: .36, fz: -1.70 };
export const PIPE = { x: .3, z: -1.93 };
export const LAMPS = { table: [2.30, 1.045, .10], read: [-2.72, .93, .42], loft: [-1.55, 2.73, -.95], kitchen: [2.92, 1.10, -2.20], porch: [1.02, 1.80, 3.02] };
export const TABLE = { x: 2.28, z: .38, w: .86, d: 1.28, y: .75 }, CHAIR = [[2.22, -.62, .12], [1.40, .52, -1.42]], ARM = { x: -1.72, z: -1.02, ry: 1.02 }, WOODBOX = { x: -.98, z: -2.16, w: .74, d: .52, h: .50 }, COUNTER = { x0: 1.40, x1: 3.05, z0: -2.46, z1: -1.88, y: .90 };
export const BED = { x: -2.35, z: -1.05, w: .95, l: 1.95, y: LOFT.y }, SIDE = { x: -2.74, z: .42, r: .24, y: .60 }, SHELF = { x: -3.0, z: 1.42, w: 1.0, d: .27, h: 1.92 }, TRUNK = { x: -1.62, z: 2.18, w: .86, d: .46, h: .44 }, LADDER = { x: -.93, z: 1.55 };
export const PORCH = { x0: -1.9, x1: 2.9, z0: RZ + .2, z1: 4.55, y: -.03 }, BLOCK = { x: -1.05, z: 3.75, y: .42 }, SHED = { x: -6.4, z: 11.2, w: 3.4, d: 2.2 }, ROPE = [[-1.75, 4.62], [-5.3, 10.0]], GROUND = -.55;
// Boxes the light baker sees: [cx,cy,cz, hx,hy,hz, r,g,b]
const W = [.40, .245, .135], F = [.34, .21, .115], D = [.05, .05, .05];
export const BOXES = [
  [STOVE.x, .485, STOVE.z, .35, .315, .26, ...D], [PIPE.x, 1.9, PIPE.z, .075, 1.1, .075, ...D], [.3, .03, -1.78, .95, .03, .78, .22, .20, .18], [.3, .95, -2.47, .82, .95, .05, .26, .235, .21],
  [TABLE.x, .73, TABLE.z, .43, .025, .64, .42, .22, .18], [ARM.x, .28, ARM.z, .38, .2, .36, .16, .11, .07], [ARM.x - .28, .72, ARM.z - .17, .14, .32, .32, .16, .11, .07], [WOODBOX.x, .27, WOODBOX.z, .37, .27, .26, ...W],
  [2.22, .45, -2.17, .82, .45, .29, ...W], [SHELF.x, .96, SHELF.z, .135, .96, .5, .22, .14, .08], [SIDE.x, .58, SIDE.z, .24, .02, .24, ...W], [TRUNK.x, .22, TRUNK.z, .43, .22, .23, .13, .10, .07], [2.22, .43, -.62, .21, .03, .21, ...W], [2.22, .72, -.82, .2, .26, .02, ...W], [1.40, .43, .52, .21, .03, .21, ...W], [1.20, .72, .50, .02, .26, .2, ...W],
  [-2.1, LOFT.y - .04, 0, 1.1, .04, RZ, ...W], [BED.x, LOFT.y + .22, BED.z, .48, .2, .98, .30, .16, .13], [.5, .008, -.18, .85, .008, .55, .28, .12, .08] ];
export const SOURCES = ['stove', 'table', 'read', 'loft', 'kitchen', 'w0', 'w1', 'w2', 'w3', 'door'];
export const GRID = { nx: 28, ny: 18, nz: 22, min: [-3.14, .06, -2.54], max: [3.14, 4.0, 2.54] };
