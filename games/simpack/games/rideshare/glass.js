// SimPack - Night Rideshare: rain on the windscreen and front side windows, using the shared glass system. Produced by Jack Orville Rose Jr
import * as THREE from 'three';
import { Glass as Pane } from '../../core/glass.js';
import { clamp, smooth } from './util.js';
const PIV = [[-.60, -.035], [.03, -.035]], LEN = [[.12, .655], [.12, .53]], W = 1.52, H = .90;
export const WPIV = PIV, WLEN = LEN, WP = [0, .975, -1.02], WUP = [0, .4691, .8831];
export class Glass {
  constructor(sim, parent) { this.sim = sim; const c = (x, u) => new THREE.Vector3(x, WP[1] + WUP[1] * u, WP[2] + WUP[2] * u); this.front = new Pane(sim, { corners: [c(-W / 2, 0), c(W / 2, 0), c(-W / 2, H)], parent, width: W, height: H, tilt: 28, preset: 'rain', wipers: PIV.map((p, i) => ({ pivot: [p[0] + W / 2, p[1]], inner: LEN[i][0], length: LEN[i][1], from: .035, to: 1.78 })) }); this.mode = 4; this.phase = 0; this.ev = []; this.panes = [];
    if (sim.q > 0) for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.24, .40)); m.position.set(s * .715, 1.18, -.20); m.rotation.set(0, s * -PI2, 0); m.rotation.order = 'YXZ'; m.rotation.x = -.35 * 1; m.renderOrder = 7; parent.add(m); this.panes.push(new Pane(sim, { mode: 'mesh', width: 1.24, height: .40, mesh: m, side: s, seed: 4 + s, tilt: 70, cabin: 1.1 })); } this.meshes = this.panes.map(p => p.mesh); }
  get ang() { return this.front.wiperAngle(0); }
  update(dt, { speed, rain, cover, warm, inside }) { const r = rain * cover; let m = this.mode; if (m === 4) m = r < .06 ? 0 : r < .4 ? 1 : r < 1 ? 2 : 3; const mm = 9 * r * r + 3 * r; this.front.set({ rain: mm, speed, wiper: ['off', 'int', 'slow', 'fast'][m], demist: warm ? .7 : .2 }); const a = this.ang; for (const p of [this.front, ...this.panes]) { p.enabled = inside; if (p !== this.front) p.set({ rain: mm * .8, speed, demist: warm ? .7 : .2 }); p.update(dt); } this.phase = Math.abs(this.ang - a) > 1e-4 ? clamp(Math.abs(this.ang - a) / dt / 4) : 0; this.front.ev.length = 0; void smooth; }
  render(r, on) { this.front.enabled = on; for (const p of [this.front, ...this.panes]) { p.enabled = on; p.beforeRender(r); } }
  dispose() { for (const p of [this.front, ...this.panes]) p.dispose(); }
}
const PI2 = Math.PI / 2;
