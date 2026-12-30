// SimPack - Deep Fog: the road. A seeded back road with curves, hills, junctions, landmarks, hazards and fog banks.
// Pure maths, no drawing. Produced by Jack Orville Rose Jr
export const rng = seed => { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const hs = (x, y) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
export const noise2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = hs(i, j), b = hs(i + 1, j), c = hs(i, j + 1), d = hs(i + 1, j + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
export const fbm2 = (x, y) => noise2(x, y) * .55 + noise2(x * 2.1 + 5.2, y * 2.1 + 1.3) * .3 + noise2(x * 4.3 + 9.1, y * 4.3 + 7.7) * .15;

export const HALF = 3.45, LANE = 1.72, FOGTOP = 40;          // half road width, lane centre, height where the fog ends
const TOWNS = ['Millbrook', 'Harrow Mills', 'Pine Hollow', 'Fernley', 'Old Quarry', 'Marsh End', 'Stillwater', 'Cold Spring', 'Bell Farm', 'Ashford', 'Larkin', 'Dunmore'];

export class Route {
  constructor(seed, mode) {
    this.seed = seed; this.mode = mode; this.r = rng(seed * 7919 + 13); this.n = 0; this.cap = 0; this.grow(20000);
    this.h = 0; this.x = 0; this.z = 0; this.y = 0; this.k = 0; this.g = 0; this.features = []; this.banks = []; this.zones = []; this.note = []; this.length = Infinity; this.base = { home: .055, cruise: .054, worst: .105 }[mode] ?? .078;
    if (mode === 'cruise') { this._start(); this.extend(4000); } else this._plan();
  }
  grow(cap) { const f = (o, T) => { const a = new T(cap); if (o) a.set(o); return a; }; this.X = f(this.X, Float64Array); this.Z = f(this.Z, Float64Array); this.Y = f(this.Y, Float32Array); this.H = f(this.H, Float32Array); this.K = f(this.K, Float32Array); this.LN = f(this.LN, Uint8Array); this.cap = cap; }
  // lay `len` metres heading for curvature k (1/m, right positive) and grade g. lines: bit 1 centre, 2 left edge, 4 right edge
  lay(len, k = 0, g = 0, { rate = .0007, lines = 7, gr = .0011 } = {}) { for (let i = 0; i < len; i++) { if (this.n + 2 > this.cap) this.grow(this.cap * 2); const n = this.n++; this.X[n] = this.x; this.Z[n] = this.z; this.Y[n] = this.y; this.H[n] = this.h; this.K[n] = this.k; this.LN[n] = lines; this.k += clamp(k - this.k, -rate, rate); this.g += clamp(g - this.g, -gr, gr); this.h += this.k; this.x += Math.sin(this.h); this.z -= Math.cos(this.h); this.y += this.g; } }
  add(type, s, o = {}) { const f = { type, s, id: this.features.length, ...o }; this.features.push(f); return f; }
  bank(s, len, den) { this.banks.push([s, len, den]); }
  zone(kind) { this.zones.push([this.n, kind]); }
  zoneAt(s) { let z = 'forest'; for (const [a, k] of this.zones) { if (a > s) break; z = k; } return z; }
  sign() { return this.h > .7 ? -1 : this.h < -.7 ? 1 : this.r() < .5 + clamp(this.h, -.5, .5) * -.7 ? 1 : -1; }
  grade() { return clamp(-this.y * .0016, -.03, .03) + (this.r() - .5) * .045; }
  // ordinary winding road
  wind(len) { const end = this.n + len, r = this.r; while (this.n < end) { const q = r(), left = end - this.n; if (q < .3) this.lay(Math.min(left, 50 + r() * 120), 0, this.grade()); else if (q < .72) { const R = 170 + r() * 260; this.lay(Math.min(left, 60 + r() * 90), this.sign() / R, this.grade()); } else if (q < .92 || left < 160) { const R = 85 + r() * 60; this.lay(Math.min(left, 45 + r() * 45), this.sign() / R, this.grade()); this.lay(20, 0, this.grade()); } else { const d = this.sign(), R = 52 + r() * 22; this.lay(R * .9 + 14, d / R, this.grade(), { rate: .0011 }); this.lay(30, -d / 140, 0); } } this.lay(30, 0, 0); }
  _start() { this.zone('station'); this.lay(170, 0, 0); this.add('station', 74, { side: 1 }); this.start = 24; }
  _bridge() { this.zone('river'); this.lay(150, 0, -this.y * .003); this.lay(20, 0, 0, { gr: .004 }); const s = this.n + 40; this.add('bridge', s, { len: 56 }); this.lay(80, 0, 0); this.lay(110, 0, .02); return s; }
  _cross(hazard) { this.lay(120, 0, 0); this.lay(40, 0, 0, { gr: .004 }); const s = this.n; this.add('crossing', s, { train: hazard, dir: this.r() < .5 ? 1 : -1 }); this.lay(70, 0, 0); return s; }
  _hill() { this.zone('hill'); this.lay(60, 0, .05); const up = FOGTOP + 21 - this.y, d = this.sign(); this.lay(up / .068 / 2, d / 230, .068); this.lay(up / .068 / 2, -d / 210, .068); const s = this.n; this.lay(110, 0, .012, { gr: .0016 }); this.add('hilltop', this.n + 60, {}); this.lay(260, d / 420, -.004, { gr: .0016 }); this.lay(420, -d / 260, -.066, { gr: .0014 }); this.lay(420, d / 220, -.066); this.lay(60, 0, 0); return s; }
  // junction: the way home is always the road we follow, the other road is a real branch you can take by mistake
  _fork(right, towns) { this.lay(130, 0, 0); const s = this.n, main = this.r() < .62, R = 46 + this.r() * 14, side = right ? 1 : -1; this.add('fork', s, { right, towns, main, bx: this.x, bz: this.z, by: this.y, bh: this.h, bk: main ? 0 : -side / R, blen: 130 });
    if (main) { this.lay(R * .95 + 12, side / R, 0, { rate: .0016, lines: 0 }); this.lay(25, 0, 0, { rate: .0014 }); } else { this.lay(60, 0, 0, { lines: 0 }); this.lay(30, side / 200, 0); } this.lay(50, 0, 0); return s; }
  _tee(right, towns) { this.lay(110, 0, 0); const s = this.n, side = right ? 1 : -1, R = 12.5; this.add('tee', s, { right, towns, main: true, bx: this.x, bz: this.z, by: this.y, bh: this.h, bk: -side / R, blen: 95 }); this.lay(27, side / R, 0, { rate: .011, lines: 0 }); this.lay(14, 0, 0, { rate: .011, lines: 0 }); this.lay(70, 0, 0); return s; }
  _works() { this.lay(60, 0, 0); const s = this.n + 20; this.add('works', s, { len: 70, side: 1 }); this.lay(130, 0, 0); return s; }
  _farm() { this.lay(70, 0, 0); this.add('farmhouse', this.n, { side: this.r() < .5 ? 1 : -1 }); this.lay(70, 0, 0); }
  _home() { this.zone('farm'); this.lay(120, 0, 0); this.add('home', this.n + 20, { side: 1 }); this.length = this.n + 6; this.lay(260, 0, 0); }
  _plan() {
    const r = this.r, worst = this.mode === 'worst', T = [...TOWNS].sort(() => r() - .5), home = T[0], pick = a => a[Math.floor(r() * a.length)], hz = (type, s, o) => this.add(type, Math.round(s), { hazard: true, ...o }); this.town = home; let ti = 1;
    // a stretch of road with its hazards spread along it
    const run = (kind, len, list) => { len = Math.round(len * .92); this.zone(kind); const a = this.n; this.wind(len); list.forEach((t, i) => { const s = a + 120 + (len - 200) * (i + .35 + r() * .3) / list.length; if (t === 'bank') this.bank(s, 130 + r() * 60, worst ? .55 : .42); else if (t === 'deer') hz('deer', s, { side: r() < .5 ? 1 : -1 }); else if (t === 'water') hz('water', s, { len: 16 + r() * 12 }); else if (t === 'holes') hz('holes', s, { n: 5 }); else hz(t, s, { side: r() < .5 ? 1 : -1 }); }); };
    const X = worst ? 2 : 1, add = (...a) => worst ? [...a, pick(['deer', 'water', 'holes', 'bank', 'truck'])] : a;
    this._start(); run('forest', 1250, add('car', 'deer'));
    const right1 = r() < .5; const j = []; j.push(right1 ? 'R' : 'L'); this._fork(right1, [home, T[ti++]]); this.note.push([right1 ? 'RIGHT' : 'LEFT', 'at the fork']);
    const mid = [
      () => { run('farm', 1500, add('cow', 'car', 'holes')); this._farm(); this.note.push(['', 'pass the farmhouse']); },
      () => { run('forest', 1350, add('bank', 'branch')); this._cross(true); this.note.push(['', 'over the rail tracks']); },
      () => { run('forest', 1300, add('car', 'truck')); this._bridge(); this.note.push(['', 'cross the iron bridge']); }];
    mid.sort(() => r() - .5).forEach(f => f());
    const right2 = r() < .5; run('forest', 700, add('water')); this._tee(right2, [home, T[ti++]]); this.note.push([right2 ? 'RIGHT' : 'LEFT', 'at the stop sign']);
    run('farm', 800, add('tractor')); this._hill(); this.note.push(['', 'up and over the hill']);
    const late = [() => { run('farm', 1500, add('stopped', 'car', 'water')); this._works(); this.note.push(['', 'slow by the road works']); }, () => { const rt = r() < .5; run('forest', 1450, add('bank', 'truck', 'deer')); this._fork(rt, [home, T[ti++]]); this.note.push([rt ? 'RIGHT' : 'LEFT', 'at the second fork']); }];
    if (r() < .5) late.reverse(); late.forEach(f => f());
    run('forest', 1500, add(pick(['deer', 'cow']), 'bank', pick(['branch', 'car']))); this.note.push(['', 'home, porch light on']); this._home(); this.features.sort((a, b) => a.s - b.s); this.features.forEach((f, i) => f.id = i); this._signs(0); this._detail();
  }
  // the wrong road at each junction, and where each pothole is
  _detail() { const r = rng(this.seed * 53 + 9); for (const f of this.features) { if (f.type === 'holes' && !f.list) { f.list = []; for (let i = 0; i < f.n; i++) f.list.push({ s: f.s + i * 9 + r() * 5, d: (r() < .7 ? 1 : -1) * (.6 + r() * 2.1), r: .32 + r() * .26, a: r() * 6 }); }
    if (f.blen && !f.path) { f.path = []; let x = f.bx, z = f.bz, h = f.bh, k = 0, y = f.by; for (let i = 0; i < f.blen; i++) { f.path.push({ x, y, z, h, k, w: i }); k += clamp((i < (f.type === 'tee' ? 27 : 62) ? f.bk : 0) - k, f.type === 'tee' ? -.011 : -.0016, f.type === 'tee' ? .011 : .0016); h += k; x += Math.sin(h); z -= Math.cos(h); } } } }
  extend(to) { // endless relaxing road: no hazards, only places
    const r = this.r; while (this.n < to) { const from = this.features.length, a = this.n, q = r(); this.zone(r() < .6 ? 'forest' : 'farm'); this.wind(700 + r() * 700); if (r() < .5) this.bank(a + 200 + r() * 300, 200, .2 + r() * .14); if (q < .22) this._bridge(); else if (q < .4) this._farm(); else if (q < .6) this._hill(); else if (q < .72) { this.lay(80, 0, 0); this.add('station', this.n, { side: 1 }); this.zone('station'); this.lay(100, 0, 0); } else if (q < .84) this._cross(false); if (r() < .4) this.add('car', this.n - 120, { side: 1 }); const nf = this.features.splice(from).sort((p, q) => p.s - q.s); this.features.push(...nf); this.features.forEach((f, i) => f.id = i); this._signs(a); this._detail(); } }
  _signs(from) { // curve warnings, arrows on the outside of tight bends
    this.curves ||= []; for (let s = Math.max(5, from | 0); s < this.n - 5; s++) { if (Math.abs(this.K[s]) > 1 / 92 && this.LN[s]) { let e = s, m = 0; while (e < this.n - 2 && Math.abs(this.K[e]) > 1 / 110) { m = Math.max(m, Math.abs(this.K[e])); e++; } if (e - s > 14) this.curves.push({ s0: s, s1: e, dir: Math.sign(this.K[s]), mph: Math.max(15, Math.round(Math.sqrt(2.1 / m) * 2.237 / 5) * 5) }); s = e + 5; } } }
  // pose of the centre line at distance s
  at(s, o = {}) { s = clamp(s, 0, this.n - 2.001); const i = s | 0, f = s - i, { X, Z, Y, H, K } = this; o.x = X[i] + (X[i + 1] - X[i]) * f; o.z = Z[i] + (Z[i + 1] - Z[i]) * f; const y0 = Y[Math.max(0, i - 1)], y1 = Y[i], y2 = Y[i + 1], y3 = Y[Math.min(this.n - 1, i + 2)]; o.y = y1 + .5 * f * (y2 - y0 + f * (2 * y0 - 5 * y1 + 4 * y2 - y3 + f * (3 * (y1 - y2) + y3 - y0))); o.h = H[i] + (H[i + 1] - H[i]) * f; o.k = K[i] + (K[i + 1] - K[i]) * f; o.g = Y[i + 1] - Y[i]; o.bank = clamp(o.k * 5.5, -.055, .055); return o; }
  // nearest s and side offset d (right positive) for a world point, searching near a hint
  locate(x, z, hint, o = {}) { let s = clamp(hint, 1, this.n - 3); const p = this._p ||= {}; for (let i = 0; i < 5; i++) { this.at(s, p); const dx = x - p.x, dz = z - p.z, f = dx * Math.sin(p.h) - dz * Math.cos(p.h), d = dx * Math.cos(p.h) + dz * Math.sin(p.h); s = clamp(s + f / Math.max(.25, 1 - p.k * d), 0, this.n - 3); if (Math.abs(f) < .002) { o.d = d; break; } o.d = d; } o.s = s; return o; }
  fogAt(s) { let d = this.base * (.72 + .62 * noise2(s / 260, this.seed % 977)); for (const [a, l, k] of this.banks) { const u = Math.abs(s - a) / (l * .5); if (u < 1) d = Math.max(d, lerp(d, k, smooth(1, .45, u))); } return d; }
  // ground height against the road centre height, d metres to the side
  profile(s, d, p = this.at(s)) { const a = Math.abs(d); let y = -a * .017 - clamp(d, -4.4, 4.4) * p.bank; if (a <= HALF) return y; const w = this._w(s); if (w.bridge && a > HALF + .5) return lerp(y, -6.4 - noise2(s * .3, d * .3) * .5, smooth(HALF + .5, HALF + 1.2, a) * w.bridge); const zone = this.zoneAt(s), sd = d > 0 ? 1 : 0, pad = w.pad[sd]; y -= smooth(HALF, HALF + 1.3, a) * .07; const n = noise2(s * .045 + sd * 40, d * .08), n2 = noise2(s * .4, d * .5 + 30);
    let o = -.42 * smooth(4.6, 6.1, a) + smooth(6.3, 9.5, a) * (.42 + (zone === 'farm' ? .15 : .55) * n) + (n2 - .5) * .12 * smooth(4.4, 7, a); const far = Math.max(0, a - 9); o += zone === 'hill' && p.y > 22 ? -far * lerp(.05, .3, smooth(22, 48, p.y)) + (fbm2(s * .03, d * .05) - .5) * 1.6 * smooth(10, 24, a) : (fbm2((p.x + d * Math.cos(p.h)) * .02, (p.z + d * Math.sin(p.h)) * .02) - .42) * Math.min(far * .22, 7); o = lerp(o, .0, pad); return y + o; }
  // flat ground beside landmarks, river under the bridge
  _w(s) { const c = this._wc ||= { s: -1, bridge: 0, pad: [0, 0] }; if (c.s === s) return c; c.s = s; c.grit = .22; c.bridge = 0; c.pad[0] = c.pad[1] = 0; if (!this._big || this._bn !== this.features.length) { this._bn = this.features.length; this._big = this.features.filter(f => /bridge|station|farmhouse|home|crossing|works/.test(f.type)); } for (const f of this._big) { const u = Math.abs(f.s - s); if (u > 60) continue; if (f.type === 'bridge') c.bridge = Math.max(c.bridge, smooth(f.len / 2 + 5, f.len / 2 - 3, u)); else if (f.type === 'crossing') { const v = smooth(9, 3, u); c.pad[0] = Math.max(c.pad[0], v); c.pad[1] = Math.max(c.pad[1], v); } else if (f.type !== 'works') { if (f.type === 'station') c.grit = 1; const i = f.side > 0 ? 1 : 0; c.pad[i] = Math.max(c.pad[i], smooth(34, 22, u)); } } return c; }
}
