// SimPack - Ice Fishing Shack: the plan of the night. When the lights flare, how cold it gets, when the wind rises, when the lake speaks. Pure numbers.
// Produced by Jack Orville Rose Jr
import { rng, clamp, lerp, smooth, fbm } from './num.js';
export const END = 9.1;
export class Night {
  constructor(seed, mode) { this.seed = seed; this.mode = mode; const r = rng(seed * 53 + 7); this.sub = []; let h = r.r(.35, .55); this.sub.push([h + .35, .30, r.r(.72, .86)]); h += r.r(1.6, 2.1); while (h < 8.4) { this.sub.push([h, r.r(.22, .40), r.r(.7, 1.02)]); h += r.r(1.5, 2.6); } let b = 1; this.sub.forEach((s, i) => { if (i && s[2] > this.sub[b][2]) b = i; }); this.sub[b][2] = 1.05; this.err = this.sub.map(() => [r.g() * .30, r.r(.75, 1.2)]); this.gust = [r.r(2.2, 3.4), r.r(5.2, 6.8)]; }
  // slow growth, sudden break, long fade
  act(H, S = this.sub) { let a = .20 + .05 * Math.sin(H * 5) + .05 * smooth(1, 4, H) * (1 - smooth(7.5, 9, H)); for (const [t, w, k] of S) { const d = H - t, g = d < 0 ? .42 * smooth(-.75, 0, d) + .58 * smooth(-.07, .02, d) : Math.exp(-Math.max(0, d - w * .7) / .32); a = Math.max(a, lerp(.2, k, g)); } if (this.mode === 'endless') a = Math.max(a, .58 + .42 * smooth(.35, .7, fbm(H * 1.7 + this.seed, 3, 2))); return clamp(a, 0, 1); }
  forecast(H) { return this.act(H, this.sub.map(([t, w, k], i) => [t + this.err[i][0], w * 1.8, Math.min(1, k * this.err[i][1])])) * .92; }
  temp(H) { const e = this.mode === 'endless'; return lerp(e ? -19 : -24.4, e ? -23 : -32, smooth(0, 8, H)) + (fbm(H * 1.3, this.seed, 2) - .5) * 2.4; }
  fall(H) { return clamp((this.temp(H - .15) - this.temp(H + .15)) / .3 / 2.2 + .35, .15, 1.4); }
  wind(H) { let w = 2.2 + 2.6 * fbm(H * 2.1 + 5, this.seed + 1, 3); for (const g of this.gust) w += 6.5 * smooth(g - .35, g, H) * smooth(g + .8, g + .35, H); return this.mode === 'endless' ? w * .5 : w; }
}
