// Drowned Town - unpacks the sculpted meshes in models.bin. Produced by Jack Orville Rose Jr
import * as THREE from 'three';
export async function loadModels() {
  const b = await (await fetch(new URL('./models.bin', import.meta.url))).arrayBuffer(), n = new DataView(b).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), base = 4 + n, out = {};
  for (const k in head) { const h = head[k], q = new Uint16Array(b, base + h.p, h.nv * 3), N = new Int8Array(b, base + h.n, h.nv * 3), P = new Float32Array(h.nv * 3), F = new Float32Array(h.nv * 3); for (let i = 0; i < h.nv * 3; i++) { P[i] = h.lo[i % 3] + q[i] / 65535 * (h.hi[i % 3] - h.lo[i % 3]); F[i] = N[i] / 127; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(F, 3)); g.setAttribute('uv', new THREE.BufferAttribute(h.u != null ? new Float32Array(b.slice(base + h.u, base + h.u + h.nv * 8)) : new Float32Array(h.nv * 2), 2)); g.setIndex(new THREE.BufferAttribute(h.nv < 65536 ? new Uint16Array(b.slice(base + h.i, base + h.i + h.ni * 2)) : new Uint32Array(b.slice(base + h.i, base + h.i + h.ni * 4)), 1)); out[k] = g; }
  return out;
}
