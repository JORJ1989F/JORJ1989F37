// SimPack - the simulator host: renderer, clock, resolution governor, options, saves.
// Produced by Jack Orville Rose Jr
import * as THREE from 'three';
import { Post, getNoise3D } from './post.js';
import { Input } from './input.js';
import { Audio } from './audio.js';
import { Assets } from './materials.js';
import { UI, h } from './ui.js';
import { store, slots } from './save.js';

const LEVELS = [960, 1280, 1600, 1920, 2240, 2560, 3200, 3840];
export const DEFAULTS = { res: 'auto', quality: 'high', fps: 60, bright: 1, fov: 0, grain: 1, shake: 1, showFps: false, master: .8, ambience: 1, effects: 1, sens: 1, invert: false, rumble: true, ui: 1 };

export class Sim {
  constructor(app, { onQuit }) {
    this.app = app; this.stage = app.querySelector('#stage'); this.onQuit = onQuit; this.THREE = THREE; this.audio = new Audio(); this.options = { ...DEFAULTS, ...store.get('options', {}) }; if (!store.get('options') && matchMedia('(pointer:coarse)').matches) this.options.quality = 'medium';
    this.ui = new UI(app, this); this.input = { device: 'keys', byId: {}, list: [], _dev(d) { if (this.device !== d) document.body.dataset.device = this.device = d; } }; document.body.dataset.device = matchMedia('(pointer:coarse)').matches ? 'touch' : 'keys'; this.input.device = document.body.dataset.device;
    this.running = this.held = false; this.time = 0; this.manual = false; this.level = this.options.quality === 'medium' ? 1 : 3; this.ceil = 99; this._last = 0; this._raf = this._raf.bind(this); requestAnimationFrame(this._raf);
    new ResizeObserver(() => this.resize()).observe(this.stage);
    document.addEventListener('visibilitychange', () => { if (document.hidden && this.running && !this.held) this.pause(); });
    addEventListener('keydown', e => { if (e.code === 'Escape' && this.running && !this.held && !this.ui.top) { e.preventDefault(); this.pause(); } });
    document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement && this.running && !this.held && this.input.lookMode === 'lock' && !this.manual) this.pause(); });
    this.applyOptions();
  }
  // ---------- life cycle ----------
  async launch(def, saved = null) {
    this.teardown(); this.def = def; this.audio.start(); const load = h('section', { class: 'screen loading', style: `background-image:linear-gradient(0deg,#000d,#0004),url(games/${def.id}/poster.jpg)` }, h('h2', {}, def.title), h('p', {}, 'Loading'), h('i')); this.app.append(load); const bar = load.querySelector('i'), txt = load.querySelector('p');
    const canvas = this.canvas = document.createElement('canvas'); this.stage.replaceChildren(canvas);
    try {
      const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false }); r.toneMapping = THREE.NoToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.info.autoReset = false; canvas.addEventListener('webglcontextlost', e => { if (this.running) { e.preventDefault(); this.ui.toast('The graphics chip reset. Restarting.', 'warn'); setTimeout(() => this.restart(), 400); } });
      this.scene = new THREE.Scene(); this.camera = new THREE.PerspectiveCamera(60, 16 / 9, .05, 500); this.scene.add(this.camera); this.fov = 60; this.post = new Post(r); this.input = new Input(canvas, this.app.querySelector('#touch')); this.input.device = document.body.dataset.device; this.assets = new Assets(r); this.assets.onProgress = (a, b) => { bar.style.setProperty('--v', Math.min(.9, a / Math.max(b, def.assetCount || 8))); txt.textContent = `Loading, ${a} of ${Math.max(a, b)} files`; };
      this.timer = r.getContext().getExtension('EXT_disjoint_timer_query_webgl2'); this.ui.clear(); this.input.setActions(def.actions || []); this.time = 0; this._trauma = 0; this.applyOptions(); this.resize(); await new Promise(r => setTimeout(r, 30));
      this.game = await def.create(this, saved); txt.textContent = 'Warming up'; bar.style.setProperty('--v', .95); await new Promise(r => setTimeout(r, 30));
      this.applyOptions(); this.game.update?.(1 / 60, 0); this.render(); bar.style.setProperty('--v', 1);
    } catch (e) { console.error(e); load.replaceChildren(h('h2', {}, 'This sim could not start'), h('p', {}, String(e.message || e)), h('button', { class: 'btn main', onclick: () => { load.remove(); this.quit(); } }, 'Back to SimPack')); load.querySelector('button').focus(); return; }
    load.remove(); this.running = true; this.held = false; this.input.enabled = true; this.app.querySelector('#touch').classList.add('live'); this._auto = 0; this.ui.holdPad(); this.ui.cursor(this.input.padCursor); this.game.start?.();
    if (this.input.lookMode === 'lock' && document.body.dataset.device === 'keys') this._lock();
  }
  _lock() { try { const p = this.canvas.requestPointerLock?.(); p?.catch?.(() => {}); } catch {} }
  restart() { const d = this.def, keep = this.game?.restartData?.() ?? null; this.ui.closeAll(); this.launch(d, keep && structuredClone(keep)); }   // a sim may carry long-term progress over with restartData()
  loadFrom(data) { const d = this.def; this.ui.closeAll(); this.launch(d, structuredClone(data)); }
  saveTo(i) { if (this.game?.save) slots.save(this.def.id, i, this.game.save(), this.game.saveNote?.() || ''); }
  quit() { if (this.running && this.game?.save && !this.game.over) this.saveTo(0); this.ui.closeAll(); this.teardown(); this.onQuit(this.def); }
  teardown() { this.running = false; this.held = false; this.app.querySelector('#touch').classList.remove('live'); try { this.game?.dispose?.(); } catch (e) { console.warn(e); } this.audio.stopAll(); this.game = null; this.ui.clear(); this.input.dispose?.(); if (this.renderer) { this.scene.traverse(o => { o.geometry?.dispose?.(); for (const m of [].concat(o.material || [])) m.dispose?.(); o.dispose?.(); }); this.assets.dispose(); this.post.dispose(); this.renderer.dispose(); this.renderer.forceContextLoss?.(); this.renderer = null; this.stage.replaceChildren(); } this._q = null; this.gpuMs = undefined; this._g = null; }
  hold(on) { this.held = on; this.input.enabled = !on && this.running; if (on && document.pointerLockElement) document.exitPointerLock(); if (!on) { this._last = 0; this.ui.holdPad(); } }
  pause() { if (!this.running || this.held) return; this.hold(true); if (this.game?.save && !this.game.over) this.saveTo(0); this.audio.suspend(true); this.ui.pauseMenu(this.def); }
  onUIClosed() { if (!this.running) return; this.hold(false); this.audio.suspend(false); if (this.input.lookMode === 'lock' && this.input.device === 'keys') this._lock(); }
  // ---------- options ----------
  applyOptions(k) { const o = this.options; if (k) store.set('options', o); Object.assign(this.audio.vol, { master: o.master, ambience: o.ambience, effects: o.effects }); this.audio.apply(); document.documentElement.style.setProperty('--text', `calc(clamp(14px,.85vmin + 7px,22px)*${o.ui})`); if (!this.renderer) return; this.input.sens = o.sens; this.input.invertY = o.invert; this.input.rumbleOn = o.rumble; this.post.userGrain = o.grain; this.post.userBrightness = o.bright; if (this.post._q !== o.quality) { this.post._q = o.quality; this.post.setQuality(o.quality); this.game?.quality?.(o.quality); } if (k === 'res' || k === 'fps' || k === 'quality') this.ceil = 99; this.camera.fov = Math.max(20, Math.min(110, this.fov + o.fov)); this.resize(); if (o.showFps && !this.fpsEl) this.app.append(this.fpsEl = h('div', { style: 'position:absolute;left:50%;top:6px;transform:translateX(-50%);z-index:4;font-size:13px;pointer-events:none;text-shadow:0 1px 2px #000' })); if (!o.showFps) { this.fpsEl?.remove(); this.fpsEl = null; } this.dirty = true; }
  get q() { return { low: 0, medium: 1, high: 2, ultra: 3 }[this.options.quality]; }
  gameOpt(id, d) { return store.get('opt:' + this.def.id, {})[id] ?? d; }
  setGameOpt(id, v) { const o = store.get('opt:' + this.def.id, {}); o[id] = v; store.set('opt:' + this.def.id, o); this.dirty = true; }
  best(key, v, mode = 'max') { const b = store.get('best:' + this.def.id, {}); if (v === undefined) return b[key]; if (b[key] === undefined || (mode === 'max' ? v > b[key] : v < b[key])) { b[key] = v; store.set('best:' + this.def.id, b); return true; } return false; }
  bestText(t) { const b = store.get('best:' + this.def.id, {}); b._text = t; store.set('best:' + this.def.id, b); }   // one short line shown on the front page
  setFov(f) { this.fov = f; const v = Math.max(8, Math.min(110, f + this.options.fov * Math.min(1, f / 45))); if (Math.abs(v - this.camera.fov) > .01) { this.camera.fov = v; this.camera.updateProjectionMatrix(); } }
  shake(a) { this._trauma = Math.min(1, this._trauma + a); }
  resize() { if (!this.renderer) return; const w = this.stage.clientWidth || 1280, hh = this.stage.clientHeight || 720, a = w / hh, dpr = devicePixelRatio || 1, long = Math.max(w, hh) * dpr, o = this.options, L = o.res === 'auto' ? LEVELS[Math.min(this.level, this.ceil)] : +o.res, out = Math.min(3840, Math.max(long, L)), px = v => a >= 1 ? [Math.round(v), Math.round(v / a)] : [Math.round(v * a), Math.round(v)], [iw, ih] = px(Math.min(L, 3840)), [ow, oh] = px(out);
    if (this.canvas.width !== ow || this.canvas.height !== oh) this.renderer.setSize(ow, oh, false); this.post.setSize(iw, ih, ow, oh); this.camera.aspect = a; this.camera.updateProjectionMatrix(); this.portrait = a < .8; this.game?.resize?.(w, hh); this.size = { w, h: hh, iw, ih, ow, oh }; this.dirty = true; }
  _govern(ms) { // keep it smooth: move the inner resolution between 960 and 3840 wide
    if (this.options.res !== 'auto') return; const g = this._g ||= { n: 0, s: 0, wait: 0 }; const budget = 1000 / this.options.fps; if (g.wait > 0) { g.wait -= ms; return; } g.n++; g.s += this.gpuMs ?? ms; if (g.n < 45) return; const avg = g.s / g.n; g.n = g.s = 0; const i = this.level, step = d => { this.level = i + d; g.wait = 700; this.resize(); };
    if (this.gpuMs != null) { if (avg > budget * .92 && i > 0) step(-1); else if (i < LEVELS.length - 1 && i < this.ceil && avg * (LEVELS[i + 1] / LEVELS[i]) ** 2 < budget * .72) step(1); }
    else if (avg > budget * 1.22 && i > 0) { this.ceil = i - 1 || 0; step(-1); clearTimeout(this._ct); this._ct = setTimeout(() => this.ceil = 99, 90000); } else if (avg < budget * 1.08 && i < Math.min(this.ceil, LEVELS.length - 1)) { g.good = (g.good || 0) + 1; if (g.good > 3) { g.good = 0; step(1); } } else g.good = 0; }
  // ---------- clock ----------
  _raf(now) { requestAnimationFrame(this._raf); if (this.ui.top || !this.running) this.ui.padNav(now); if (!this.running || this.manual) return; const cap = 1000 / this.options.fps; if (now - this._last < cap - 3) return; const ms = this._last ? now - this._last : cap; this._last = now;
    if (this.held) { if (this.dirty || now - (this._idle || 0) > 400) { this._idle = now; this.dirty = false; this.render(); } return; }
    const dt = Math.min(ms / 1000, 1 / 15); this.input.poll(dt); if (this.input.padCursor && this.input.device === 'pad') this.ui.curEl.style.transform = `translate(${this.input.pointer.x}px,${this.input.pointer.y}px)`; if (this.input.menuPressed) return this.pause(); this.step(dt); this.render(); this.input.endFrame(); this._govern(Math.min(ms, 100)); this._auto += dt; if (this._auto > 45) { this._auto = 0; if (this.game?.save && !this.game.over) this.saveTo(0); }
    if (this.fpsEl) { this._f = (this._f || 16) * .95 + ms * .05; if ((this._fc = (this._fc || 0) + 1) % 20 === 0) this.fpsEl.textContent = `${Math.round(1000 / this._f)} fps, ${this.size.iw} x ${this.size.ih}`; } }
  step(dt) { this.time += dt; this.post.time = this.time; this._trauma = Math.max(0, this._trauma - dt * 1.4); this.game.update(dt, this.time); this.audio.listener(this.camera); }
  render() { const r = this.renderer, c = this.camera, gl = r.getContext(); if (!r) return; r.info.reset(); const k = this._trauma ** 2 * this.options.shake, t = this.time * 31; let sx, sy, sz; if (k > .0005) { sx = Math.sin(t) * .03 * k; sy = Math.sin(t * 1.31 + 2) * .03 * k; sz = Math.sin(t * .87 + 4) * .025 * k; c.rotateX(sx); c.rotateY(sy); c.rotateZ(sz); } c.updateMatrixWorld(); this.game?.beforeRender?.(r);
    const T = this.timer; let q; if (T && !this._q && !this.manual) { q = this._q = gl.createQuery(); gl.beginQuery(T.TIME_ELAPSED_EXT, q); } this.post.render(this.scene, c); if (q) gl.endQuery(T.TIME_ELAPSED_EXT); else if (this._q && gl.getQueryParameter(this._q, gl.QUERY_RESULT_AVAILABLE)) { if (!gl.getParameter(T.GPU_DISJOINT_EXT)) this.gpuMs = (this.gpuMs ?? 8) * .8 + gl.getQueryParameter(this._q, gl.QUERY_RESULT) / 1e6 * .2; gl.deleteQuery(this._q); this._q = null; }
    if (k > .0005) { c.rotateZ(-sz); c.rotateY(-sy); c.rotateX(-sx); } }
}
export { THREE, getNoise3D };
