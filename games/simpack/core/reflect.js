// SimPack - true mirror reflections for still water, puddles and wet roads (flat surfaces at one height).
// Produced by Jack Orville Rose Jr
import * as THREE from 'three';
export class PlanarReflection {
  // y: surface height. scale: size against the inner picture. hide: objects left out of the mirror
  constructor(sim, { y = 0, scale = .5, hide = [], far = 0, bias = .02 } = {}) { this.sim = sim; this.y = y; this.scale = scale; this.hide = hide; this.bias = bias; this.far = far; this.cam = new THREE.PerspectiveCamera(); this.rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, depthBuffer: true });
    this.matrix = new THREE.Matrix4(); this.uniforms = { tRefl: { value: this.rt.texture }, uReflM: { value: this.matrix }, uReflK: { value: 1 } }; this.enabled = true; this._p = new THREE.Plane(); this._v = new THREE.Vector4(); this._q = new THREE.Vector4(); }
  render(renderer, scene, camera) { // call from beforeRender
    this.uniforms.uReflK.value = this.enabled ? 1 : 0; if (!this.enabled) return; const k = this.scale * [.5, .7, 1, 1.4][this.sim.q], w = Math.max(64, this.sim.post.w * k | 0), h = Math.max(64, this.sim.post.h * k | 0); if (this.rt.width !== w || this.rt.height !== h) this.rt.setSize(w, h);
    const c = this.cam, y = this.y; camera.updateMatrixWorld(); const S = new THREE.Matrix4().makeScale(1, -1, 1); S.elements[13] = 2 * y; const flip = new THREE.Matrix4().makeScale(1, -1, 1);
    c.matrixAutoUpdate = false; c.matrixWorld.copy(S).multiply(camera.matrixWorld).multiply(flip); c.matrixWorldInverse.copy(c.matrixWorld).invert(); c.matrix.copy(c.matrixWorld); c.matrixWorldAutoUpdate = false; c.near = camera.near; c.far = this.far || camera.far; c.projectionMatrix.copy(camera.projectionMatrix);
    this._p.setComponents(0, 1, 0, -(y - this.bias)); this._p.applyMatrix4(c.matrixWorldInverse); const cp = this._v.set(this._p.normal.x, this._p.normal.y, this._p.normal.z, this._p.constant), P = c.projectionMatrix, e = P.elements, q = this._q; q.x = (Math.sign(cp.x) + e[8]) / e[0]; q.y = (Math.sign(cp.y) + e[9]) / e[5]; q.z = -1; q.w = (1 + e[10]) / e[14]; cp.multiplyScalar(2 / cp.dot(q)); e[2] = cp.x; e[6] = cp.y; e[10] = cp.z + 1; e[14] = cp.w; c.projectionMatrixInverse.copy(P).invert();
    this.matrix.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(P).multiply(c.matrixWorldInverse).multiply(new THREE.Matrix4());
    const vis = this.hide.map(o => o.visible); this.hide.forEach(o => o.visible = false); const su = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false; renderer.setRenderTarget(this.rt); renderer.clear(); renderer.render(scene, c); renderer.setRenderTarget(null); renderer.shadowMap.autoUpdate = su; this.hide.forEach((o, i) => o.visible = vis[i]); }
  dispose() { this.rt.dispose(); }
}
