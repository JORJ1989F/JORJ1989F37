// Camper Van in the Rain - small shared helpers.
// Produced by Jack Orville Rose Jr
import * as THREE from 'three';
export const TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); }, damp = (a, b, k, dt) => b + (a - b) * Math.exp(-k * dt), angDiff = (a, b) => { let d = (b - a) % TAU; return d > Math.PI ? d - TAU : d < -Math.PI ? d + TAU : d; };
export const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export function rng(s = 1) { const f = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; f.r = (a, b) => a + (b - a) * f(); f.pick = a => a[f() * a.length | 0]; f.g = () => (f() + f() + f() - 1.5) * .82; return f; }
const h2 = (i, j) => { let n = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
export const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return lerp(lerp(h2(i, j), h2(i + 1, j), u), lerp(h2(i, j + 1), h2(i + 1, j + 1), u), v); };
export const fbm = (x, y, o = 4) => { let s = 0, a = .5, n = 0; for (let k = 0; k < o; k++) { s += a * noise(x, y); n += a; x = x * 2.03 + 17.1; y = y * 2.03 + 5.3; a *= .5; } return s / n; };
export const noise3 = (x, y, z) => { const k = Math.floor(z), f = z - k, w = f * f * (3 - 2 * f); return lerp(noise(x + k * 57.3, y + k * 31.7), noise(x + (k + 1) * 57.3, y + (k + 1) * 31.7), w); };
// keyframes [[x, ...values], ...] -> interpolated values
export const keys = (K, x, out = []) => { let i = 0; while (i < K.length - 2 && x > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], t = smooth(a[0], b[0], x); for (let k = 1; k < a.length; k++) out[k - 1] = lerp(a[k], b[k], t); return out; };
export const hm = h => { const m = Math.floor(h * 60 + 1e-6), H = Math.floor(m / 60) % 24, M = m % 60; return `${(H + 11) % 12 + 1}:${String(M).padStart(2, '0')} ${H < 12 ? 'am' : 'pm'}`; };
export const compass = a => ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(((a % TAU + TAU) % TAU) / TAU * 8) % 8];
