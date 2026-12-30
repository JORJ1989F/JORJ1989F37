// SimPack - one input layer for keyboard, mouse, touch and gamepad.
// Produced by Jack Orville Rose Jr
const PADB = { A: 0, B: 1, X: 2, Y: 3, LB: 4, RB: 5, LT: 6, RT: 7, View: 8, Menu: 9, LS: 10, RS: 11, Up: 12, Down: 13, Left: 14, Right: 15 };
const dz = (v, d = .14) => Math.abs(v) < d ? 0 : (v - Math.sign(v) * d) / (1 - d);
export const keyLabel = c => ({ Space: 'Space', ShiftLeft: 'Shift', ControlLeft: 'Ctrl', Mouse0: 'Click', Mouse2: 'Right click', Wheel: 'Wheel', Tab: 'Tab', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Minus: '-', Equal: '=' }[c] || c.replace(/^(Key|Digit)/, ''));

export class Input {
  constructor(el, touchLayer) {
    this.el = el; this.layer = touchLayer; this.device = 'keys'; this.enabled = false; this.sens = 1; this.invertY = false; this.rumbleOn = true;
    this.keys = new Set(); this.list = []; this.byId = {}; this.state = {}; this.prev = {}; this.virtual = {};
    this.move = { x: 0, y: 0 }; this.look = { x: 0, y: 0 }; this.axis = { x: 0, y: 0 }; this.throttle = 0; this.brake = 0; this.wheel = 0;
    this.pointer = { x: 0, y: 0, nx: 0, ny: 0, down: false, pressed: false, released: false, right: false, over: false };
    this._m = { x: 0, y: 0 }; this._t = { mx: 0, my: 0, lx: 0, ly: 0 }; this.lookMode = 'lock'; this.touchLook = true; this.touchStick = true; this.onDevice = () => {}; this.padCursor = false; this._pa = false;
    this.off = new AbortController(); const on = (t, e, f, o) => t.addEventListener(e, f, { ...o, signal: this.off.signal }), typing = e => e.target.matches?.('input:not([type=range],[type=checkbox]),textarea,select');
    on(window, 'keydown', e => { if (typing(e)) return; if (!e.repeat) { this.keys.add(e.code); this._dev('keys'); } if (this.enabled && /^(Space|Arrow|Tab)/.test(e.code)) e.preventDefault(); });
    on(window, 'keyup', e => this.keys.delete(e.code)); on(window, 'blur', () => { this.keys.clear(); this.pointer.down = this.pointer.right = false; });
    on(document, 'pointerlockchange', () => { if (document.pointerLockElement === el) this.lockedOnce = true; });
    on(el, 'contextmenu', e => e.preventDefault());
    const pos = e => { const r = el.getBoundingClientRect(), p = this.pointer; p.x = e.clientX - r.left; p.y = e.clientY - r.top; p.nx = p.x / r.width * 2 - 1; p.ny = 1 - p.y / r.height * 2; p.over = true; };
    on(el, 'pointerdown', e => { if (!this.enabled) return; if (e.pointerType === 'touch') return this._touch(e, 0); this._dev('keys'); pos(e);
      if (this.lookMode === 'lock' && document.pointerLockElement !== el && !this.noLock) { try { const p = el.requestPointerLock?.(); p?.catch?.(() => { if (!this.lockedOnce) this.noLock = true; }); } catch { if (!this.lockedOnce) this.noLock = true; } }
      if (e.button === 0) { this.pointer.down = this.pointer.pressed = true; this.keys.add('Mouse0'); } if (e.button === 2) { this.pointer.right = true; this.keys.add('Mouse2'); } try { el.setPointerCapture(e.pointerId); } catch {} });
    on(window, 'pointerup', e => { if (e.pointerType === 'touch') return this._touch(e, 2); if (e.button === 0) { if (this.pointer.down) this.pointer.released = true; this.pointer.down = false; this.keys.delete('Mouse0'); } if (e.button === 2) { this.pointer.right = false; this.keys.delete('Mouse2'); } });
    on(window, 'pointercancel', e => { if (e.pointerType === 'touch') this._touch(e, 2); });
    on(window, 'pointermove', e => { if (e.pointerType === 'touch') return this._touch(e, 1); pos(e); if (!this.enabled) return; const locked = document.pointerLockElement === el, drag = this.lookMode === 'drag' ? this.pointer.right : this.noLock && (e.buttons & 1); if (locked || drag) { this._m.x += Math.max(-250, Math.min(250, e.movementX)); this._m.y += Math.max(-250, Math.min(250, e.movementY)); } if (Math.abs(e.movementX) + Math.abs(e.movementY) > 2) this._dev('keys'); });
    on(el, 'wheel', e => { if (!this.enabled) return; e.preventDefault(); this._w = (this._w || 0) + Math.sign(e.deltaY); }, { passive: false });
    this.fingers = new Map(); this._buildTouch();
  }
  dispose() { this.off.abort(); this.enabled = false; if (document.pointerLockElement) document.exitPointerLock(); this.layer.replaceChildren(); }
  _dev(d) { if (d !== this.device) { this.device = d; document.body.dataset.device = d; this.onDevice(d); } }
  // actions: [{ id, label, key:'KeyF' | ['KeyF','Mouse0'], pad:'Y', touch:true|false, hold:false }]
  setActions(list) { this.list = list; this.byId = Object.fromEntries(list.map(a => [a.id, a])); this.state = {}; this.prev = {}; this.virtual = {}; this._drawTouch(); }
  setLook(mode) { this.lookMode = mode; if (mode !== 'lock' && document.pointerLockElement) document.exitPointerLock(); }  // 'lock' first person, 'drag' right-drag orbit, 'none'
  down(id) { return !!this.state[id]; } pressed(id) { return !!this.state[id] && !this.prev[id]; } released(id) { return !this.state[id] && !!this.prev[id]; }
  label(id) { const a = this.byId[id]; if (!a) return ''; if (this.device === 'pad') return a.pad || ''; if (this.device === 'touch') return a.label; return keyLabel([].concat(a.key)[0] || ''); }
  poll(dt) {
    const k = c => this.keys.has(c), t = this._t, m = this.move; let x = (k('KeyD') || k('ArrowRight') ? 1 : 0) - (k('KeyA') || k('ArrowLeft') ? 1 : 0), y = (k('KeyW') || k('ArrowUp') ? 1 : 0) - (k('KeyS') || k('ArrowDown') ? 1 : 0);
    const g = this.pad = [...(navigator.getGamepads?.() || [])].find(p => p && p.connected && p.buttons.length > 9) || null; let lx = 0, ly = 0, rt = 0, lt = 0;
    if (g) { const ax = g.axes, gx = dz(ax[0] || 0), gy = -dz(ax[1] || 0); if (gx || gy) { x = gx; y = gy; } const c = v => Math.sign(v) * Math.abs(v) ** 1.7; lx = c(dz(ax[2] || 0)); ly = c(dz(ax[3] || 0)); rt = g.buttons[7]?.value || 0; lt = g.buttons[6]?.value || 0; if (gx || gy || lx || ly || g.buttons.some(b => b.pressed)) this._dev('pad'); }
    if (t.mx || t.my) { x = t.mx; y = t.my; } const l = Math.hypot(x, y); m.x = l > 1 ? x / l : x; m.y = l > 1 ? y / l : y; this.axis = { x: lx, y: ly };
    if (this.padCursor && g && this.device === 'pad') { const p = this.pointer, r = this.el.getBoundingClientRect(), sp = r.height * .9 * dt, a = !!g.buttons[0]?.pressed; if (!this._pc) { this._pc = 1; p.x = r.width / 2; p.y = r.height / 2; } p.x = Math.max(4, Math.min(r.width - 4, p.x + x * sp)); p.y = Math.max(4, Math.min(r.height - 4, p.y - y * sp)); p.nx = p.x / r.width * 2 - 1; p.ny = 1 - p.y / r.height * 2; p.over = true; if (a && !this._pa) p.pressed = true; if (!a && this._pa) p.released = true; p.down = a; this._pa = a; m.x = m.y = 0; }
    const s = this.sens, iv = this.invertY ? -1 : 1; this.look.x = this._m.x * .0021 * s + t.lx * .0052 * s + lx * 2.6 * s * dt; this.look.y = (this._m.y * .0021 * s + t.ly * .0052 * s + ly * 2.0 * s * dt) * iv; this._m.x = this._m.y = t.lx = t.ly = 0;
    this.throttle = Math.max(rt, this.virtual.__gas ? 1 : 0, m.y > 0 && !g ? m.y : (k('KeyW') || k('ArrowUp') ? 1 : 0), t.my > .1 ? t.my : 0); this.brake = Math.max(lt, this.virtual.__brake ? 1 : 0, k('KeyS') || k('ArrowDown') ? 1 : 0, t.my < -.1 ? -t.my : 0);
    this.wheel = this._w || 0; this._w = 0; this.prev = { ...this.state }; for (const a of this.list) this.state[a.id] = [].concat(a.key || []).some(c => k(c)) || !!(g && a.pad && [].concat(a.pad).some(b => g.buttons[PADB[b]]?.pressed || g.buttons[PADB[b]]?.value > .5)) || !!this.virtual[a.id];
    const menu = !!g?.buttons[9]?.pressed; this.menuPressed = menu && !this._menu; this._menu = menu;
  }
  endFrame() { this.pointer.pressed = this.pointer.released = false; }
  rumble(strong = .4, weak = .4, ms = 120) { if (!this.rumbleOn) return; try { if (this.device === 'pad') this.pad?.vibrationActuator?.playEffect('dual-rumble', { duration: ms, strongMagnitude: Math.min(1, strong), weakMagnitude: Math.min(1, weak) }); else if (this.device === 'touch') navigator.vibrate?.(Math.min(40, ms)); } catch {} }
  _buildTouch() { this.layer.innerHTML = '<div class="stick" hidden><i></i></div><div class="tbtns"></div>'; this.stickEl = this.layer.querySelector('.stick'); this.btns = this.layer.querySelector('.tbtns');
    const set = (e, v) => { const b = e.target.closest('[data-a]'); if (!b) return; e.preventDefault(); e.stopPropagation(); if (v) { try { b.setPointerCapture(e.pointerId); } catch {} this._dev('touch'); } this.virtual[b.dataset.a] = v; b.classList.toggle('on', v); };
    this.btns.addEventListener('pointerdown', e => set(e, true)); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) this.btns.addEventListener(n, e => set(e, false)); }
  _drawTouch() { this.btns.replaceChildren(...this.list.filter(a => a.touch !== false).map(a => { const b = document.createElement('button'); b.type = 'button'; b.tabIndex = -1; b.dataset.a = a.id; b.textContent = a.label; return b; })); }
  _touch(e, phase) { // left half: stick. right half: look. a quick tap is a click.
    if (!this.enabled && phase !== 2) return; this._dev('touch'); const r = this.el.getBoundingClientRect(), t = this._t, p = this.pointer, set = () => { p.x = e.clientX - r.left; p.y = e.clientY - r.top; p.nx = p.x / r.width * 2 - 1; p.ny = 1 - p.y / r.height * 2; };
    if (phase === 0) { const left = this.touchStick && e.clientX - r.left < r.width * .4 && e.clientY - r.top > r.height * .35; this.fingers.set(e.pointerId, { x: e.clientX, y: e.clientY, px: e.clientX, py: e.clientY, left, t: performance.now() }); if (left) { this.stickEl.hidden = false; this.stickEl.style.transform = `translate(${e.clientX - r.left}px,${e.clientY - r.top}px)`; } else { set(); p.down = p.pressed = true; this.keys.add('Touch0'); } return; }
    const f = this.fingers.get(e.pointerId); if (!f) return;
    if (phase === 1) { if (f.left) { const dx = e.clientX - f.x, dy = e.clientY - f.y, l = Math.hypot(dx, dy), k = Math.min(l, 56) / (l || 1); t.mx = dx * k / 56; t.my = -dy * k / 56; this.stickEl.firstChild.style.transform = `translate(${dx * k}px,${dy * k}px)`; } else { set(); if (this.touchLook) { t.lx += e.clientX - f.px; t.ly += e.clientY - f.py; } } f.px = e.clientX; f.py = e.clientY; return; }
    this.fingers.delete(e.pointerId); if (f.left) { t.mx = t.my = 0; this.stickEl.hidden = true; this.stickEl.firstChild.style.transform = ''; } else { p.down = false; p.released = true; this.keys.delete('Touch0'); }
  }
}
