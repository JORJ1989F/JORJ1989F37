// SimPack - Ice Fishing Shack: heat, in real units. A tiny sheet-metal stove, the leaky hut round it, and you. Pure numbers.
// Produced by Jack Orville Rose Jr
import { clamp, lerp, smooth } from './num.js';
export const F2C = f => (f - 32) / 1.8, C2F = c => c * 1.8 + 32;
export const FUEL = { paper: { kg: .07, a: .8, name: 'Birch bark' }, kindling: { kg: .17, a: .42, name: 'Kindling' }, split: { kg: .55, a: .20, name: 'Split wood' }, log: { kg: 1.5, a: .10, name: 'Round' } };
export class Stove { // T in Celsius, power in kW, time in real seconds of the night's clock
  constructor(s) { Object.assign(this, { fuel: [], ember: 0, air: .6, door: 0, Ts: -20, Tin: -18, kW: 0, flame: 0, smoke: 0, pipe: -20, ash: 0, lit: false }, s || {}); }
  get mass() { return this.fuel.reduce((a, f) => a + f.m, 0); }
  get thin() { return this.fuel.some(f => f.k === 'paper' || f.k === 'kindling'); }
  get full() { return this.fuel.length >= 6 || this.mass > 2.6; }
  add(kind, r = Math.random()) { if (this.full) return false; const F = FUEL[kind]; this.fuel.push({ k: kind, m: F.kg, m0: F.kg, T: -10, on: 0, s: r }); return true; }
  light() { // a match takes only if something thin is there
    const t = this.fuel.find(f => f.k === 'paper') || this.fuel.find(f => f.k === 'kindling'); if (!t) return false; if (t.k === 'kindling' && this.fuel.length > 1 && !this.fuel.some(f => f.k === 'paper') && Math.random() < .35) return false; t.T = 420; t.on = 1; this.lit = true; return true; }
  step(dt, out, wind, open, banked) { // out: outside C, wind m/s, open: hut door 0..1, banked 0..1
    const n = Math.max(1, Math.ceil(dt / 4)); dt /= n; for (let q = 0; q < n; q++) this._s(dt, out, wind, open, banked); }
  _s(dt, out, wind, open, banked) { const air = .10 + .90 * this.air + this.door * .5, hot = smooth(150, 420, this.pipe + 180), draft = air * (.55 + .45 * hot); let P = 0, W = 0, bed = Math.min(1, this.ember / .35); let n = this.fuel.length, burning = 0, smoke = 0; const heat = this.kW;
    for (const f of this.fuel) { const F = FUEL[f.k], thick = f.k === 'log' ? 1.9 : f.k === 'split' ? 1.0 : f.k === 'kindling' ? .32 : .12; const src = bed * 560 + Math.min(660, heat * 420) * (f.on ? 1 : .95) + (f.on ? 90 : 0); const want = src > 60 ? src : out; f.T += (want - f.T) * dt / (150 * thick + 12) * (want > f.T ? 1 : .6); if (!f.on && f.T > 265) f.on = .02; if (f.on && f.T < 200) f.on = Math.max(0, f.on - dt * .02); else if (f.on) f.on = Math.min(1, f.on + dt / (40 * thick + 5)); if (f.T > 120 && !f.on) smoke += .6 * thick; if (f.on) { burning++; const rate = Math.min(1, 11 * draft / Math.max(.1, this.want || 0)) * F.a * f.on * Math.pow(f.m / f.m0, .55) * draft * .00102 * (f.m0 / .55) ** .25 * (n > 1 ? 1 : .66); const dm = Math.min(f.m, rate * dt); f.m -= dm; W += F.a * f.on * draft * 14; this.ember += dm * .20; P += dm / dt * 13800; } }
    this.want = W; this.fuel = this.fuel.filter(f => f.m > f.m0 * .10); const eb = Math.min(this.ember, Math.pow(Math.max(0, this.ember), .75) * .000060 * (.35 + draft) * dt); this.ember -= eb; this.ash += eb * .06; const Pe = eb / dt * 29500; const pw = P + Pe; this.kW += (pw - this.kW) * Math.min(1, dt / 25); this.flame += (P - this.flame) * Math.min(1, dt / 14); this.smoke += (smoke * .5 + (burning && draft < .4 ? .7 : 0) - this.smoke) * Math.min(1, dt / 30); this.lit = burning > 0 || this.ember > .01; if (this.ember < .002 && !burning) this.ember = 0;
    const toBody = this.kW * .58, hA = .0066 + .0000165 * Math.max(0, this.Ts); const give = hA * (this.Ts - this.Tin); this.Ts += (toBody - give) * dt / 11.5; this.pipe += (this.Tin + this.kW * 145 - this.pipe) * Math.min(1, dt / 60);
    const leak = .047 + .0011 * Math.max(0, this.Tin - 24) + .0042 * wind * (1.25 - banked) + .008 * (1 - banked) + open * (.32 + .05 * wind); this.Tin += (give + .10 + .22 - leak * (this.Tin - out)) * dt / 92; this.Ts = Math.max(this.Ts, out); }   // .10 kW: you. .22 kW: the lantern
}
export class Body { // warmth 0..1, hands 0..1
  constructor(s) { Object.assign(this, { warm: .72, hands: .7, food: .7, wet: .05, mitts: .1 }, s || {}); }
  step(dt, { T, wind, stove, near, work, mittsOn, inside, sit }) { const chill = T - (inside ? 0 : wind * 1.5), rad = near * clamp((stove - 40) / 260) * 14; let eq = clamp(.50 + (chill + rad - 4) * .0135 + work * .30 + (this.food - .5) * .22 - this.wet * .3 + (inside ? .16 : 0), 0, 1); const tau = eq < this.warm ? 5200 : 1700; this.warm += (eq - this.warm) * dt / tau; let hq = clamp(this.warm * .55 + (T + rad * 2.2 - 0) * .017 + (mittsOn ? .34 * (1 - this.mitts) : 0) + near * clamp((stove - 40) / 200) * .3 + .1, 0, 1); this.hands += (hq - this.hands) * dt / (hq < this.hands ? 1500 : 420); this.food = Math.max(0, this.food - dt / 46000); this.wet = Math.max(0, this.wet - dt / 9000 * (inside && T > 8 ? 3 : .6)); }
  eat(k) { this.food = Math.min(1, this.food + k); } drink(k) { this.warm = Math.min(1, this.warm + k * .10); this.hands = Math.min(1, this.hands + k * .22); this.food = Math.min(1, this.food + k * .06); }
  word() { const w = this.warm; return w > .72 ? 'Toasty' : w > .52 ? 'Warm' : w > .36 ? 'Cool' : w > .2 ? 'Cold' : 'Freezing'; } }
