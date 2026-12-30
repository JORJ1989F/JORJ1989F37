// SimPack - Campfire: the fire itself. Wood, water, heat, air, embers. No drawing in here.
// Every piece of wood has six nodes along its length; each node has a temperature, water, fuel, char and ash.
// Heat is in kW per square metre, temperature in degrees C, time in night seconds (the night runs faster than the clock on the wall).
// Produced by Jack Orville Rose Jr

export const N = 6, PIT = .56, BG = 22, BS = 1.36, CELL = BS / BG;
// rho kg/m3, burn: how fast the char front moves (mm per minute), ign: temperature where it flames, hv: MJ per kg, spit: how much it pops
export const SPECIES = {
  birch: { name: 'birch', rho: 610, burn: .62, ign: 285, hv: 15.5, spit: .22, bark: 1.35 },
  pine: { name: 'pine', rho: 470, burn: .86, ign: 265, hv: 16.5, spit: 1, bark: 1 },
  oak: { name: 'oak', rho: 720, burn: .43, ign: 315, hv: 15, spit: .16, bark: .85 }
};
export const TINDER = { bark: { name: 'birch bark', take: .5, burn: 1.15 }, grass: { name: 'dry grass', take: .62, burn: .7 }, needles: { name: 'pine needles', take: .38, burn: .85 }, shavings: { name: 'wood shavings', take: .85, burn: 1 } };
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, sm = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const rad = T => 5.67e-11 * (T + 273) ** 4;          // black body, kW per m2
let uid = 1;

export class FireSim {
  constructor({ ground = () => 0, rnd = Math.random } = {}) {
    this.ground = ground; this.rnd = rnd; this.pieces = []; this.dirty = true; this._geo = 0;
    this.bedE = new Float32Array(BG * BG); this.bedT = new Float32Array(BG * BG).fill(10); this.bedA = new Float32Array(BG * BG); this.bedBlow = new Float32Array(BG * BG); this.poked = new Float32Array(BG * BG);
    this.wind = 0; this.rain = 0; this.air = 9; this.kW = 0; this.height = 0; this.embers = 0; this.steam = 0; this.smoke = 0; this.flaming = 0; this.bedMean = 10; this.easy = 1; this.cx = 0; this.cz = 0; this.topY = 0;
    this.events = [];         // { type:'pop'|'settle'|'break'|'catch'|'collapse', x,y,z, size, sp }
    this.blow = { on: 0, x: 0, z: 0 };
  }
  // ---------- pieces ----------
  add({ kind = 'round', sp = 'pine', r = .04, L = .4, w = .14, p = [0, 0, 0], ax = [1, 0, 0], roll = 0, seed = this.rnd() * 100, held = false, lean = false, tinder = null, id } = {}) {
    const a = v => new Float32Array(N).fill(v), q = { id: id ?? uid++, kind, sp, r, L, p: [...p], ax: [...ax], tp: [...p], tax: [...ax], roll, seed, held, lean, tinder, T: a(this.air), w: a(w), f: a(1), c: a(0), a: a(0), fl: a(0), g: 0, x: new Float32Array(N), y: new Float32Array(N), z: new Float32Array(N), fall: 0 };
    uid = Math.max(uid, q.id + 1); this.pieces.push(q); this.nodes(q); this.dirty = true; return q;
  }
  remove(q) { const i = this.pieces.indexOf(q); if (i >= 0) this.pieces.splice(i, 1); this.dirty = true; }
  nodes(q) { for (let i = 0; i < N; i++) { const s = ((i + .5) / N - .5) * q.L; q.x[i] = q.p[0] + q.ax[0] * s; q.y[i] = q.p[1] + q.ax[1] * s; q.z[i] = q.p[2] + q.ax[2] * s; } }
  rad(q, i) { return q.r * (.3 + .7 * Math.sqrt(q.f[i])); }
  mass(q) { let f = 0; for (let i = 0; i < N; i++) f += q.f[i]; const rho = q.tinder ? 90 : SPECIES[q.sp].rho; return rho * Math.PI * q.r * q.r * q.L * f / N * (q.kind === 'split' ? .62 : 1); }
  near(q, R = 1.1) { return !q.held && !q.fixed && Math.hypot(q.p[0], q.p[2]) < R; }
  inPit(q) { return !q.held && Math.hypot(q.p[0], q.p[2]) < PIT + .1; }
  burning(q) { for (let i = 0; i < N; i++) if (q.fl[i] > .05) return true; return false; }
  hot(q) { let m = 0; for (let i = 0; i < N; i++) m = Math.max(m, q.T[i]); return m; }
  wet(q) { let m = 0; for (let i = 0; i < N; i++) m += q.w[i]; return m / N; }
  // ---------- how a piece comes to rest ----------
  // Drop a stick: find the lowest line that everything under it can hold up (upper hull across the middle).
  rest(q, x, z, yaw, skip = null, below = false) { // below: settling in place, so only things underneath count
    const n = 15, ux = Math.cos(yaw), uz = -Math.sin(yaw), S = [], H = [];
    for (let k = 0; k < n; k++) { const s = (k / (n - 1) - .5) * q.L * .97, X = x + ux * s, Z = z + uz * s; let h = this.ground(X, Z) + q.r * .92;
      for (const o of this.pieces) { if (o === q || o === skip || o.held || o.kind === 'tinder') continue; const dx = X - o.p[0], dz = Z - o.p[2], hl = Math.hypot(o.ax[0], o.ax[2]); if (hl < .02) continue; let t = (dx * o.ax[0] + dz * o.ax[2]) / (hl * hl); const T = clamp(t, -o.L / 2, o.L / 2), i = clamp(Math.floor((T / o.L + .5) * N), 0, N - 1); if (o.f[i] < .05) continue; const ro = this.rad(o, i), d2 = (dx - o.ax[0] * T) ** 2 + (dz - o.ax[2] * T) ** 2, R = (ro + q.r) * .93; if (d2 < R * R) { const oy = o.p[1] + o.ax[1] * T; if (below && oy > q.p[1] + q.ax[1] * s * Math.sign(q.ax[0] * ux + q.ax[2] * uz || 1) - .004) continue; const y = oy + Math.sqrt(R * R - d2); if (o.lean && y > h + .3) continue; if (y > h) h = y; } }
      S.push(s); H.push(h); }
    let a = -1e9, b = 0; for (let i = 0; i <= n >> 1; i++) for (let j = n >> 1; j < n; j++) { if (i === j) continue; const m = (H[j] - H[i]) / (S[j] - S[i]), c = H[i] - m * S[i]; if (c > a) { a = c; b = m; } } b = clamp(b, -1.4, 1.4);
    const l = Math.hypot(1, b); return { p: [x, a, z], ax: [ux / l, b / l, uz / l] };
  }
  // Stand it up: foot on the ground at x,z, top leaning along yaw until it meets another piece (or 62 degrees, pushed into the soil).
  leanPose(q, x, z, yaw, skip = null) {
    const ux = Math.cos(yaw), uz = -Math.sin(yaw), y0 = this.ground(x, z) + q.r * .4; let best = 62 * Math.PI / 180;
    for (let deg = 74; deg > 20; deg -= 2) { const e = deg * Math.PI / 180, ax = [ux * Math.cos(e), Math.sin(e), uz * Math.cos(e)]; let hit = false;
      for (const o of this.pieces) { if (o === q || o === skip || o.held || o.kind === 'tinder' || Math.hypot(o.p[0] - x, o.p[2] - z) > 1) continue; for (let k = 5; k <= 10 && !hit; k++) { const s = q.L * k / 10, X = x + ax[0] * s, Y = y0 + ax[1] * s, Z = z + ax[2] * s, t = clamp((X - o.p[0]) * o.ax[0] + (Y - o.p[1]) * o.ax[1] + (Z - o.p[2]) * o.ax[2], -o.L / 2, o.L / 2), d = Math.hypot(X - o.p[0] - o.ax[0] * t, Y - o.p[1] - o.ax[1] * t, Z - o.p[2] - o.ax[2] * t); if (d < (q.r + o.r) * .9) hit = true; } if (hit) break; }
      if (hit) { best = e; break; } if (deg < 62) break; }
    const c = Math.cos(best), s = Math.sin(best), ax = [ux * c, s, uz * c], h = q.L / 2; return { p: [x + ax[0] * h, y0 + ax[1] * h, z + ax[2] * h], ax };
  }
  place(q, pose, lean = false, drop = .05) { q.held = false; q.lean = lean; q.tp = [...pose.p]; q.tax = [...pose.ax]; q.p = [pose.p[0], pose.p[1] + drop, pose.p[2]]; q.ax = [...pose.ax]; this.nodes(q); this.dirty = true; }
  settleNear(x, z, R) { const L = this.pieces.filter(q => !q.held && !q.tinder && !q.fixed && Math.hypot(q.p[0] - x, q.p[2] - z) < R).sort((a, b) => a.p[1] - b.p[1]); for (const q of L) { const P = this.rest(q, q.p[0], q.p[2], Math.atan2(-q.ax[2], q.ax[0]), null, true); if (Math.abs(q.p[1] - P.p[1]) > .008) { q.tp = P.p; q.tax = P.ax; q.fall = 0; } } }
  resettle(only) { // supports burn away, so things sink and fall
    const L = this.pieces.filter(q => !q.held && q.kind !== 'tinder' && this.near(q, 1.2)).sort((a, b) => a.p[1] - b.p[1]);
    for (const q of L) { if (only && !only.includes(q)) continue; if (q.lean) { const foot = Math.min(q.f[0], q.f[1]); let mf = 0; for (let i = 0; i < N; i++) mf += q.f[i] / N; if (foot > .3 && mf > .34 && this._propped(q)) continue; q.lean = false; const yaw = Math.atan2(-q.ax[2], q.ax[0]), P = this.rest(q, q.p[0], q.p[2], yaw); this._fall(q, P); continue; }
      const P = this.rest(q, q.p[0], q.p[2], Math.atan2(-q.ax[2], q.ax[0]), null, true); if (q.tp[1] - P.p[1] > .006 || Math.abs(P.ax[1] - q.tax[1]) > .02) this._fall(q, P); }
  }
  _propped(q) { let n = 0; const tx = q.p[0] + q.ax[0] * q.L * .32, ty = q.p[1] + q.ax[1] * q.L * .32, tz = q.p[2] + q.ax[2] * q.L * .32; for (const o of this.pieces) { if (o === q || o.held || o.kind === 'tinder') continue; const t = clamp((tx - o.p[0]) * o.ax[0] + (ty - o.p[1]) * o.ax[1] + (tz - o.p[2]) * o.ax[2], -o.L / 2, o.L / 2), d = Math.hypot(tx - o.p[0] - o.ax[0] * t, ty - o.p[1] - o.ax[1] * t, tz - o.p[2] - o.ax[2] * t); if (d < .16) n++; } return n > 0 || Math.max(...q.c) < .5; }
  _fall(q, P) { const d = Math.abs(q.p[1] - P.p[1]) + Math.abs(P.ax[1] - q.ax[1]) * q.L * .3; q.tp = P.p; q.tax = P.ax; q.fall = 0; this.dirty = true; if (d > .018) this.events.push({ type: d > .07 ? 'collapse' : 'settle', x: q.p[0], y: q.p[1], z: q.p[2], size: clamp(d * 6) * clamp(q.r / .04, .2, 1.3), hot: this.hot(q) }); }
  bedAt(x, z) { const i = clamp(Math.floor((x / BS + .5) * BG), 0, BG - 1), j = clamp(Math.floor((z / BS + .5) * BG), 0, BG - 1); return i + j * BG; }
  // ---------- the player's hands ----------
  spark(q, quality) { // sparks land on tinder. returns how much of it now glows
    const t = TINDER[q.tinder], dry = 1 - sm(.12, .34, this.wet(q)), got = t.take * dry * quality * (.55 + .65 * this.rnd()) * (1 - .5 * clamp(this.rain)); q.g = Math.max(q.g, Math.min(.6, q.g + got * .5 * this.easy)); return got; }   // sparks only start a glow, your breath does the rest
  poke(x, z, power = 1) { let any = 0; for (let j = 0; j < BG; j++) for (let i = 0; i < BG; i++) { const dx = ((i + .5) / BG - .5) * BS - x, dz = ((j + .5) / BG - .5) * BS - z, k = Math.exp(-(dx * dx + dz * dz) / .012), n = i + j * BG; this.poked[n] = Math.max(this.poked[n], k * power); this.bedA[n] *= 1 - .5 * k * power; any += this.bedE[n] * k; } for (const q of this.pieces) if (this.near(q)) for (let i = 0; i < N; i++) { const d = Math.hypot(q.x[i] - x, q.z[i] - z); if (d < .14) q.a[i] *= .55; } return any; }
  // ---------- physics ----------
  _weights() { // who warms whom, and how much wood crowds the air
    const P = this.act = this.pieces.filter(q => this.near(q)); const n = P.length * N; this.W = []; this.F = []; this.crowd = new Float32Array(n); this.quench = []; this.dirty = false;
    for (let a = 0; a < P.length; a++) { const q = P[a]; for (let i = 0; i < N; i++) { const j = a * N + i, W = [], F = [], Qn = []; let fs = 0, vol = 0; const rj = this.rad(q, i);
      for (let b = 0; b < P.length; b++) { const o = P[b], seg = o.L / N; if (Math.hypot(o.p[0] - q.x[i], o.p[1] - q.y[i], o.p[2] - q.z[i]) > o.L / 2 + .42) continue; for (let k = 0; k < N; k++) { if (o.f[k] < .02) continue; const dx = q.x[i] - o.x[k], dy = q.y[i] - o.y[k], dz = q.z[i] - o.z[k], dh2 = dx * dx + dz * dz, d2 = dh2 + dy * dy, ro = this.rad(o, k);
        if (b === a) { if (Math.abs(k - i) === 1) W.push([b * N + k, o, k, .16]); continue; }
        const w0 = .045 + 1.15 * ro, hf = .07 + 2.6 * ro, v = dy >= 0 ? Math.exp(-dy / hf) : Math.exp(dy / .02) * .8 + .08, K = Math.exp(-dh2 / (w0 * w0)) * v * clamp(seg / .05, .25, 1); if (K > .015) W.push([b * N + k, o, k, K]);
        const f = Math.min(.24, 1.5 * ro * seg / (Math.PI * Math.max(d2, .0009))); if (f > .012 && d2 < .09) { F.push([o, k, f]); fs += f; }
        const g = Math.exp(-d2 / .0085); vol += (o.tinder ? .25 : 1) * Math.PI * ro * ro * seg * g; if (dy < 0 && dh2 < .006 && -dy < .12 + ro) Qn.push([o, k, clamp(ro / .045, 0, 1.4) * (1 - dh2 / .006)]); } }
      if (fs > .62) F.forEach(x => x[2] *= .62 / fs); this.crowd[j] = vol / .0021; this.W.push(W); this.F.push(F); this.quench.push(Qn); } }
  }
  step(real, scale = 15) {
    this._anim(real); const dt = Math.min(2.2, real * scale); this._geo += real; if (this._geo > 1) { this._geo = 0; this._wear(); this.resettle(); this.dirty = true; } if (this.dirty) this._weights();
    const P = this.act, W = this.wind, hc = .0085 + .0062 * W, T0 = this.air, rainQ = this.rain * 5.5, B = this.blow; let kW = 0, flaming = 0, steam = 0, smoke = 0, cx = 0, cz = 0, cw = 1e-6, top = 0;
    const plumeH = Math.max(.12, this.height * .75);
    for (let a = 0; a < P.length; a++) { const q = P[a]; if (q.tinder) { kW += this._tinder(q, real, dt); for (let i = 0; i < N; i++) if (q.fl[i] > .03) { flaming += q.fl[i]; cx += q.p[0] * q.fl[i]; cz += q.p[2] * q.fl[i]; cw += q.fl[i]; } if (q.g > .05) smoke += q.g * .5; continue; }
      const s = SPECIES[q.sp], seg = q.L / N, per = q.kind === 'split' ? 1.18 : 1;
      for (let i = 0; i < N; i++) { const j = a * N + i, T = q.T[i], r = this.rad(q, i), A = 2 * Math.PI * r * seg * per; if (q.f[i] < .02) { q.fl[i] = 0; q.T[i] += (T0 - T) * .05; continue; }
        let qin = 0, inc = 0; for (const [, o, k, K] of this.W[j]) qin += 42 * K * o.fl[k] * (o === q ? .5 : 1); qin = Math.min(qin, 58); for (const [o, k, f] of this.F[j]) inc += f * rad(o.T[k]);
        const n = this.bedAt(q.x[i], q.z[i]), gy = this.ground(q.x[i], q.z[i]), hb = Math.max(0, q.y[i] - r - gy), be = clamp(this.bedE[n] * 1.7) * Math.exp(-hb / .13) * .62; inc += be * rad(this.bedT[n]);
        const hx = Math.hypot(q.x[i] - this.cx, q.z[i] - this.cz); qin += 16 * clamp(this.kW / 9) * Math.exp(-(hx * hx) / .05) * Math.exp(-Math.max(0, q.y[i] - this.topY * .5) / plumeH);
        const bl = B.on * Math.exp(-((q.x[i] - B.x) ** 2 + (q.z[i] - B.z) ** 2) / .03); let air = 1 - sm(.55, 1.35, this.crowd[j]) * .93; air = clamp(air * (1 + .07 * W) + bl * .5, 0, 1.5); if (hb < .008) air *= .9;
        let qu = 0; for (const [o, k, g] of this.quench[j]) qu = Math.max(qu, g * (1 - sm(90, 300, o.T[k]))); qu *= sm(.03, .008, q.r) * .8;
        const w = q.w[i], dry = 1 - sm(.1, .38, w), vol = sm(.24, .4, q.f[i]), tgt = sm(s.ign, s.ign + 150, T) * dry * Math.min(1.15, air) * vol * (1 - qu) * (1 - .35 * this.rain); q.fl[i] += (tgt - q.fl[i]) * Math.min(1, dt / 9);
        const fl = q.fl[i], chr = sm(400, 680, T) * Math.min(1.2, air); let self = 8.5 * fl + (8 + 13 * (1 - sm(.27, .6, q.f[i]))) * chr * q.c[i] + bl * chr * 26;
        const loss = .9 * rad(T) - .9 * rad(T0) + (hc + bl * (T < 420 ? .012 : 0)) * (T - T0) + (T > 60 ? rainQ : rainQ * .1); let net = (qin * (1 - .3 * this.rain) + inc * .9 + self - loss);
        const C = s.rho * 1.75 * clamp(r * .42, .0014, .013); if (T > 92 && w > .004 && net > 0) { const phi = clamp(w / .2) * .86, e = net * phi; const m = s.rho * Math.PI * q.r * q.r * seg * q.f[i], dw = e * A * dt / (2400 * m) * (w > .24 ? .5 : 1.05); q.w[i] = Math.max(0, w - dw); net -= e; steam += e * A; }
        else if (T < 80 && this.rain > 0 && !q.cover) q.w[i] = Math.min(.75, w + this.rain * dt * 1.1e-4 * (.02 / Math.max(.008, q.r))); else if (T > 28 && w > .06) q.w[i] = Math.max(.06, w - (T - 20) * dt * 3.2e-6 * (.04 / Math.max(.015, q.r)));
        q.T[i] = clamp(T + net / C * dt, T0 - 2, 1080);
        const rate = s.burn / 60000 / q.r / this.easy * (q.r < .02 ? .68 : 1), fm = 1 + .05 * W + bl; if (q.f[i] > .27) q.f[i] = Math.max(0, q.f[i] - rate * (fl * fm + .1 * chr) * dt); else q.f[i] = Math.max(0, q.f[i] - rate * (.5 * chr * fm * (1 - .45 * q.a[i]) + .16 * (this.bedT[n] > 300 ? 1 : 0)) * dt);
        q.c[i] = clamp(q.c[i] + sm(230, 420, T) * dt / 70); const wantAsh = chr * (1 - fl) + (q.f[i] < .4 ? .4 * chr : 0); q.a[i] = clamp(q.a[i] + (wantAsh * .0032 - fl * .0012 - bl * .02 - .004 * this.rain) * dt);
        const node = s.rho * Math.PI * q.r * q.r * seg * per * .8, e = node * rate * fl * fm * s.hv * 1000 * .8; kW += e; flaming += fl; smoke += sm(180, 330, T) * (1 - fl) * (w > .1 ? 1.6 : 1) * A * 60 * vol;
        if (fl > .04) { const g = fl * r; cx += q.x[i] * g; cz += q.z[i] * g; cw += g; top = Math.max(top, q.y[i] + r); }
        // glowing pieces crumble into the ember bed
        if (chr > .2 && Math.hypot(q.x[i], q.z[i]) < BS / 2) { const d = rate * (fl * .5 + chr * .5) * dt * node / (CELL * CELL * 14); this.bedE[n] = Math.min(1.25, this.bedE[n] + d * .9); this.bedT[n] += (Math.min(860, T + 60) - this.bedT[n]) * Math.min(1, dt / 60); }
        if (fl > .1 && this.rnd() < dt * .011 * s.spit * fl * (1 + 2 * sm(.05, .16, w)) * (1 - q.f[i] * .3)) this.events.push({ type: 'pop', x: q.x[i], y: q.y[i] + r, z: q.z[i], size: this.rnd() ** 2.2 * (.4 + s.spit * .6), sp: q.sp });
      } }
    kW += this._bed(real, dt); this.kW = kW; this.flaming = flaming; this.steam += (steam - this.steam) * Math.min(1, real * 2); this.smoke += (smoke - this.smoke) * Math.min(1, real * 1.5); if (cw > .001) { const k = Math.min(1, real * 2); this.cx += (cx / cw - this.cx) * k; this.cz += (cz / cw - this.cz) * k; this.topY += (top - this.topY) * k; }
    const D = .3, h = kW > .05 ? Math.max(.05, .235 * kW ** .4 - .42 * D * clamp(kW / 6)) : 0; this.height += (h - this.height) * Math.min(1, real * 1.6);
  }
  _tinder(q, real, dt) { // tinder lives in real seconds, because your hands do
    const t = TINDER[q.tinder], B = this.blow, bl = B.on * Math.exp(-((q.p[0] - B.x) ** 2 + (q.p[2] - B.z) ** 2) / .05); let e = 0; const w = this.wet(q), lit = q.fl[0] > .05; if (this.rain > 0 && !q.cover) for (let i = 0; i < N; i++) q.w[i] = Math.min(.7, q.w[i] + this.rain * real * .004);
    let hot = 0; for (const o of this.act) if (o !== q && !o.tinder && Math.hypot(o.p[0] - q.p[0], o.p[2] - q.p[2]) < .3) for (let k = 0; k < N; k++) if (o.fl[k] > .15 && Math.hypot(o.x[k] - q.p[0], o.z[k] - q.p[2]) < .12) hot = 1; const n = this.bedAt(q.p[0], q.p[2]); if (this.bedE[n] > .12 && this.bedT[n] > 450) hot = 1; for (const o of this.act) if (o.tinder && o !== q && o.fl[0] > .3 && Math.hypot(o.p[0] - q.p[0], o.p[2] - q.p[2]) < .16) hot = 1;
    if (hot) q.g = Math.min(1, q.g + real * .4 * (1 - sm(.2, .5, w)));
    if (!lit && q.g > 0) { // a glow needs a little air: too much and it is gone
      const lim = .22 + q.g * .75, wd = this.wind * .045, u = bl + wd; const grow = u < lim ? u / lim : 0; q.g += real * (grow * .42 * (.35 + q.g) - .028 - .12 * sm(.15, .4, w) - this.rain * .05); if (u > lim) q.g -= real * (.5 + (u - lim) * 1.6); q.blown = u > lim && q.g > 0; q.g = clamp(q.g); if (q.g > .93) { for (let i = 0; i < N; i++) q.fl[i] = .2; q.g = 1; this.events.push({ type: 'catch', x: q.p[0], y: q.p[1], z: q.p[2], size: .6 }); } }
    let f = 0; for (let i = 0; i < N; i++) { if (lit || q.fl[i] > .05) { const dry = 1 - sm(.15, .45, w); let sq = 0; for (const o of this.act) if (!o.tinder && o.r > .028 && o.p[1] - q.p[1] < .1 && Math.hypot(o.p[0] - q.p[0], o.p[2] - q.p[2]) < .1 && this.hot(o) < 260) sq += .82 * clamp(o.r / .04); const tg = sm(.04, .22, q.f[i]) * dry * (1 - clamp(sq)) * (1 - .4 * this.rain) * (this.wind > 4.2 && this.kW < 3 ? .3 : 1); q.fl[i] += (tg - q.fl[i]) * Math.min(1, real * 1.1); q.f[i] = Math.max(0, q.f[i] - real * q.fl[i] / (34 * t.burn) / this.easy); q.c[i] = clamp(q.c[i] + real * q.fl[i] * .12); q.w[i] = Math.max(.03, q.w[i] - real * q.fl[i] * .03); q.T[i] = 20 + 760 * q.fl[i]; e += q.fl[i] * .42; } else { q.T[i] = 12 + q.g * 540; q.c[i] = Math.max(q.c[i], q.g * .35); } f += q.f[i]; }
    q.g = lit ? Math.max(q.g, .6) : q.g; if (f < .12 * N || (q.c[0] > .4 && q.fl[0] < .05 && f < .3 * N)) q.dead = true; const nn = this.bedAt(q.p[0], q.p[2]); if (lit) { this.bedE[nn] = Math.min(.5, this.bedE[nn] + real * .012); this.bedT[nn] = Math.max(this.bedT[nn], 560); } return e;
  }
  _bed(real, dt) { let E = 0, T = 0, k = 0; const B = this.blow, W = this.wind; for (let n = 0; n < BG * BG; n++) { this.poked[n] *= Math.max(0, 1 - real * .22); let e = this.bedE[n]; if (e < .0006) { if (this.bedT[n] < 200) this.bedE[n] = 0; this.bedT[n] += (this.air - this.bedT[n]) * Math.min(1, dt / 120); continue; } const x = ((n % BG + .5) / BG - .5) * BS, z = ((Math.floor(n / BG) + .5) / BG - .5) * BS, bl = B.on * Math.exp(-((x - B.x) ** 2 + (z - B.z) ** 2) / .02), air = 1 + .16 * W + bl * 3.2 + this.poked[n] * 1.4, cov = clamp(this.bedA[n]);
      const nb = (this.bedE[n - 1] || 0) + (this.bedE[n + 1] || 0) + (this.bedE[n - BG] || 0) + (this.bedE[n + BG] || 0), pack = clamp((e + nb * .35) * 1.15); const tg = pack < .05 ? this.air : 390 + 400 * pack + 70 * Math.min(3, air - 1) - 130 * this.rain * (1 - pack * .5) - 60 * cov; this.bedT[n] += (tg - this.bedT[n]) * Math.min(1, dt / (tg > this.bedT[n] ? 45 : 170));
      const hot = sm(330, 620, this.bedT[n]), d = e * hot * air * (1 - .6 * cov) * dt * 6.6e-4 / this.easy; e = this.bedE[n] = Math.max(0, e - d - this.rain * dt * 2.2e-5); this.bedA[n] = clamp(cov + d * 1.6 - bl * real * .6); E += e; if (hot > .1) { T += this.bedT[n] * e; k += e; } this.bedBlow[n] = bl + this.poked[n]; }
    this.embers = E / 60; this.bedMean = k > .05 ? T / k : this.air; return clamp(E / 60, 0, 2) * sm(400, 700, this.bedMean) * 1.1; }
  _anim(dt) { for (const q of this.pieces) { if (q.held) continue; const dy = q.tp[1] - q.p[1], da = Math.abs(q.tax[0] - q.ax[0]) + Math.abs(q.tax[1] - q.ax[1]) + Math.abs(q.tax[2] - q.ax[2]), dh = Math.hypot(q.tp[0] - q.p[0], q.tp[2] - q.p[2]); if (Math.abs(dy) + da + dh < 1e-4) continue; q.fall += dt * 9.8 * .45; const mv = q.fall * dt + dt * .05, tot = Math.max(Math.abs(dy), da * q.L * .4, dh), k = tot < mv ? 1 : mv / tot; for (let i = 0; i < 3; i++) { q.p[i] += (q.tp[i] - q.p[i]) * k; q.ax[i] += (q.tax[i] - q.ax[i]) * k; } const l = Math.hypot(...q.ax) || 1; for (let i = 0; i < 3; i++) q.ax[i] /= l; if (k === 1) q.fall = 0; this.nodes(q); this.dirty = true; } }
  _wear() { // burnt through: logs break, stubs shorten, scraps join the bed
    for (const q of [...this.pieces]) { if (q.held) continue; if (q.tinder) { if (q.dead) this.remove(q); continue; } let lo = 0, hi = N - 1; while (lo < N && q.f[lo] < .05) lo++; while (hi > lo && q.f[hi] < .05) hi--; if (lo >= N || (hi - lo + 1) * q.L / N < q.r * 1.1) { this.remove(q); continue; }
      let cut = -1, m = .055; for (let i = lo + 1; i < hi; i++) if (q.f[i] < m) { m = q.f[i]; cut = i; } if (cut > 0) { this._cut(q, lo, cut - 1); this._cut(q, cut + 1, hi); this.remove(q); this.events.push({ type: 'break', x: q.x[cut], y: q.y[cut], z: q.z[cut], size: clamp(q.r / .04, .3, 1.4) }); } else if (lo > 0 || hi < N - 1) { this._cut(q, lo, hi); this.remove(q); } } }
  _cut(q, a, b) { if (b < a) return; const n = b - a + 1, L = q.L * n / N, s = ((a + b + 1) / 2 / N - .5) * q.L; if (L < q.r * 1.1) return; const o = this.add({ kind: q.kind, sp: q.sp, r: q.r, L, p: q.p.map((v, i) => v + q.ax[i] * s), ax: q.ax, roll: q.roll, seed: q.seed }); for (const k of ['T', 'w', 'f', 'c', 'a', 'fl']) for (let i = 0; i < N; i++) { const u = clamp(a + (i + .5) / N * n - .5, a, b), i0 = Math.floor(u), t = u - i0; o[k][i] = q[k][i0] * (1 - t) + q[k][Math.min(b, i0 + 1)] * t; } o.char = [a === 0 ? q.char?.[0] || 0 : 1, b === N - 1 ? q.char?.[1] || 0 : 1]; return o; }
  get alive() { return this.flaming > .12 || (this.embers > .04 && this.bedMean > 440) || this.pieces.some(q => q.tinder && q.g > .05 && !q.held); }
  // heat landing on a small thing at x,y,z in kW per m2 (marshmallow, kettle, foil). 12 toasts, 40 burns
  heatAt(x, y, z) { const dx = x - this.cx, dz = z - this.cz, r2 = dx * dx + dz * dz, yc = this.topY * .6 + this.height * .4; let q = this.kW * .30 * 1.0 / (12.566 * Math.max(.03, r2 + (y - yc) ** 2)); q += 34 * clamp(this.kW / 4) * Math.exp(-r2 / (.012 + .0025 * this.kW)) * sm(this.topY + this.height * 1.25 + .05, this.topY + this.height * .5, y); for (let n = 0; n < BG * BG; n += 1) { const e = this.bedE[n]; if (e < .02 || this.bedT[n] < 350) continue; const X = ((n % BG + .5) / BG - .5) * BS - x, Z = ((Math.floor(n / BG) + .5) / BG - .5) * BS - z, Y = Math.max(.03, y), d2 = X * X + Z * Z + Y * Y; q += clamp(e * 1.7) * rad(this.bedT[n]) * CELL * CELL * Y / Math.sqrt(d2) / (3.1416 * d2) * 1.6; } return q; }
  airOf(q) { if (this.dirty) this._weights(); const a = this.act.indexOf(q); if (a < 0) return 1; let s = 0; for (let i = 0; i < N; i++) s += 1 - sm(.55, 1.35, this.crowd[a * N + i]); return s / N; }
  // warmth on your skin at distance d, kW per m2
  flux(d) { return (this.kW * .27 + this.embers * 1.2 * sm(400, 700, this.bedMean)) / (4 * Math.PI * Math.max(.25, d * d)); }
  // ---------- save ----------
  save() { const R = a => Array.from(a, v => Math.round(v * 1000) / 1000); return { p: this.pieces.map(q => ({ i: q.id, k: q.kind, s: q.sp, r: +q.r.toFixed(4), L: +q.L.toFixed(3), P: R(q.held ? q.p : q.tp), A: R(q.held ? q.ax : q.tax), R: +q.roll.toFixed(2), S: +q.seed.toFixed(2), l: q.lean ? 1 : 0, t: q.tinder, g: +q.g.toFixed(2), cv: q.cover ? 1 : 0, T: Array.from(q.T, Math.round), w: R(q.w), f: R(q.f), c: R(q.c), a: R(q.a), F: R(q.fl), ch: q.char })), E: R(this.bedE), B: Array.from(this.bedT, Math.round), A: R(this.bedA), h: this.height, K: [this.kW, this.flaming, this.embers, this.bedMean], c: [this.cx, this.cz, this.topY] }; }
  load(d) { this.pieces = []; for (const o of d.p) { const q = this.add({ id: o.i, kind: o.k, sp: o.s, r: o.r, L: o.L, p: o.P, ax: o.A, roll: o.R, seed: o.S, lean: !!o.l, tinder: o.t }); q.g = o.g; q.cover = !!o.cv; q.char = o.ch; for (const [k, v] of [['T', 'T'], ['w', 'w'], ['f', 'f'], ['c', 'c'], ['a', 'a'], ['fl', 'F']]) q[k].set(o[v]); } this.bedE.set(d.E); this.bedT.set(d.B); this.bedA.set(d.A); this.height = d.h; if (d.K) [this.kW, this.flaming, this.embers, this.bedMean] = d.K; [this.cx, this.cz, this.topY] = d.c; this.dirty = true; }
}
