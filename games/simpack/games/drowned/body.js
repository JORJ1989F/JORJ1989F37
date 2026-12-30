// Drowned Town - what pressure does to a diver: breathing, gas, buoyancy, nitrogen, cold. No drawing here, so it can be tested on its own.
// Produced by Jack Orville Rose Jr
const { max, min, exp, log, LN2, PI, sin, abs } = Math, HT = [5, 8, 12.5, 18.5, 27, 38.3, 54.3, 77, 109, 146, 187, 239, 305, 390, 498, 635], A = [1.1696, 1, .8618, .7562, .62, .5043, .441, .4, .375, .35, .3295, .3065, .2835, .261, .248, .2327], B = [.5578, .6514, .7222, .7825, .8126, .8434, .8693, .891, .9092, .9222, .9319, .9403, .9477, .9544, .9602, .9653], GF = .92, H2O = .0627;
export const TANKS = [{ L: 12, bar: 200 }, { L: 15, bar: 230 }, { L: 24, bar: 230 }], GAS = [{ n2: .79, o2: .21 }, { n2: .68, o2: .32 }];
export const TORCH = [{ cd: 62, min: 55 }, { cd: 125, min: 90 }, { cd: 250, min: 150 }];
export const ata = depth => 1 + max(0, depth) / 10;
export const noStop = (n2, depth, fN2 = .79) => { const Pi = (ata(depth) - H2O) * fN2; let t = 999; for (let i = 0; i < 16; i++) { const M = A[i] * GF + (GF / B[i] - GF + 1), p = n2[i]; if (p >= M) return 0; if (Pi > M) t = min(t, -HT[i] / LN2 * log((Pi - M) / (Pi - p))); } return t; };
export const ceiling = n2 => { let c = 0; for (let i = 0; i < 16; i++) c = max(c, (n2[i] - A[i] * GF) / (GF / B[i] - GF + 1)); return max(0, (c - 1) * 10); };
export class Body {
  constructor(gear = {}) { this.n2 = new Float64Array(16).fill(.7405); this.setup(gear); }
  setup(g) { this.g = { tank: 0, gas: 0, suit: 0, train: 0, torch: 0, ...g }; const t = TANKS[this.g.tank] || TANKS[0]; this.L = t.L; this.full = t.bar; this.bar = t.bar; this.mix = GAS[this.g.gas] || GAS[0]; this.jacket = 0; this.rmv = 14; this.effort = 0; this.stress = 0; this.phase = 0; this.lung = 0; this.warm = 1; this.batt = 1; this.time = 0; this.maxDepth = 0; this.stop = 0; this.fast = 0; this.o2t = 0; this.narc = 0; this.lead = this.suitLift(ata(5)) + .0012 * this.L * 50 * -1; }
  suitLift(P) { return this.g.suit ? 5.2 : 5.6 * (.2 + .8 / P); } // kilos of lift from the suit
  jacketL(P) { return min(18, this.jacket / P); }
  gasKg() { return this.bar * this.L * .0012; }
  net(depth) { const P = ata(depth); return this.lead + this.gasKg() - this.suitLift(P) - this.jacketL(P) - this.lung * .9; } // kilos, positive sinks
  inflate(dt, P) { const v = 2.4 * dt * P; if (this.bar > 2) { this.jacket = min(18 * P, this.jacket + v); this.bar -= v / this.L; } }
  deflate(dt, P) { this.jacket = max(0, this.jacket - 3.4 * dt * P); }
  // dt real seconds (breathing), min dive minutes gone by, free: no limits
  step(dt, dm, o) { const P = ata(o.depth), g = this.g; this.jacket = min(this.jacket, 18 * P); this.maxDepth = max(this.maxDepth, o.depth); this.time += dm;
    const narc = max(0, (o.depth - 29) / 14) * (g.train ? .55 : 1); this.narc += ((o.free ? 0 : min(1, narc)) - this.narc) * min(1, dt * .25); const want = min(1, (o.stress || 0) + (1 - this.warm) * .35 + this.narc * .25 + (this.bar < 40 && !o.free ? .3 : 0) + (o.depth > 30 && !g.train ? .25 : 0)); this.stress += (want - this.stress) * min(1, dt * (want > this.stress ? .5 : .12)); this.effort += (o.effort - this.effort) * min(1, dt * (o.effort > this.effort ? .35 : .16));
    this.rmv = (g.train ? 12.5 : 14) + 30 * this.effort ** 1.25 + 13 * this.stress; const tidal = 1.15 + this.effort * .9 + this.stress * .3, rate = this.rmv / tidal; this.phase = (this.phase + dt * rate / 60) % 1; const f = this.phase; this.in = f < .38; this.out = f > .44 && f < .86; this.lung = (f < .38 ? .5 - .5 * Math.cos(f / .38 * PI) : f < .44 ? 1 : f < .86 ? .5 + .5 * Math.cos((f - .44) / .42 * PI) : 0) * tidal - tidal * .5; this.tidal = tidal; this.rate = rate;
    if (!o.free) { this.bar = max(0, this.bar - this.rmv * P * dm / this.L); const Pi = (P - H2O) * this.mix.n2; for (let i = 0; i < 16; i++) this.n2[i] = Pi + (this.n2[i] - Pi) * exp(-LN2 / HT[i] * dm); const cold = max(0, 21 - o.temp) / 21 * (g.suit ? .16 : 1) * (1 + .15 * (P - 1)); this.warm = max(0, min(1, this.warm - dm * cold * .030 + dm * this.effort * .006)); const pp = P * this.mix.o2; this.o2t = pp > 1.6 ? this.o2t + dt : max(0, this.o2t - dt); this.pp = pp; } else this.pp = 0;
    if (o.torch && !o.free) this.batt = max(0, this.batt - dm / (TORCH[g.torch] || TORCH[0]).min); this.noStop = o.free ? 999 : noStop(this.n2, o.depth, this.mix.n2); this.ceil = o.free ? 0 : ceiling(this.n2); }
  save() { return { n2: [...this.n2].map(v => +v.toFixed(5)), bar: this.bar, jacket: this.jacket, warm: this.warm, batt: this.batt, time: this.time, maxDepth: this.maxDepth, stop: this.stop, fast: this.fast, narc: this.narc, stress: this.stress, effort: this.effort }; }
  load(d) { if (!d) return; for (const k of ['bar', 'jacket', 'warm', 'batt', 'time', 'maxDepth', 'stop', 'fast', 'narc', 'stress', 'effort']) if (typeof d[k] === 'number') this[k] = d[k]; if (Array.isArray(d.n2) && d.n2.length === 16) this.n2.set(d.n2); }
  rest(min) { for (let i = 0; i < 16; i++) this.n2[i] = .7405 + (this.n2[i] - .7405) * exp(-LN2 / HT[i] * min); }
}
