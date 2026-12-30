// Garbage Truck - the sky from deep night through blue hour to sunrise, with clouds from a real dawn photo.
// Produced by Jack Orville Rose Jr
import * as THREE from 'three';
import { NOISE_GLSL } from '../../core/materials.js';
import { lerp, smooth, clamp } from './kit.js';
// hour, zenith, horizon, sunward glow, cloud light, stars, env strength, exposure, fog density, fog ambient
const K = [
  [4.5, [.0042, .0068, .0165], [.0185, .0185, .024], [.0185, .0185, .024], [.0145, .0138, .016], 1, 2.8, 1.8, .0085, [.0024, .0027, .0036]],
  [5.3, [.0056, .0095, .0235], [.0195, .0225, .032], [.026, .03, .044], [.018, .0185, .024], .9, 2.5, 1.65, .0095, [.003, .0036, .0052]],
  [5.8, [.011, .022, .056], [.032, .05, .086], [.085, .085, .1], [.032, .037, .055], .35, 1.75, 1.32, .011, [.01, .015, .026]],
  [6.2, [.05, .098, .22], [.15, .2, .29], [.42, .3, .24], [.17, .16, .2], 0, 1.45, .95, .011, [.05, .068, .1]],
  [6.5, [.12, .22, .46], [.34, .41, .54], [1.7, .8, .36], [.72, .44, .38], 0, 1.2, .72, .0085, [.085, .1, .14]],
  [6.72, [.17, .32, .68], [.5, .56, .68], [3.6, 1.7, .62], [1.6, .84, .5], 0, 1.05, .62, .0062, [.12, .125, .14]],
  [7.1, [.22, .42, .86], [.74, .8, .9], [3.8, 2.2, 1.05], [2.0, 1.4, 1.0], 0, 1, .5, .0045, [.2, .21, .23]],
  [8.0, [.3, .5, .92], [.95, 1.0, 1.05], [3.2, 2.4, 1.6], [2.2, 1.9, 1.6], 0, 1, .42, .0045, [.36, .38, .4]]];
export class Sky {
  constructor(sim, tex) { this.sim = sim; const u = this.u = { zen: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, glow: { value: new THREE.Color() }, cld: { value: new THREE.Color() }, sun: { value: new THREE.Vector3() }, stars: { value: 1 }, disc: { value: 0 }, t: { value: tex }, time: { value: 0 } };
    const m = this.mat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: true, uniforms: u, vertexShader: 'varying vec3 d; void main(){ d = position; vec4 p = projectionMatrix * vec4(mat3(modelViewMatrix) * position, 1.); gl_Position = p.xyww; }', fragmentShader: `varying vec3 d; uniform vec3 zen, hor, glow, cld, sun; uniform float stars, disc, time; uniform sampler2D t; ${NOISE_GLSL}
      void main(){ vec3 v = normalize(d); float h = max(v.y, 0.), s = max(dot(normalize(v.xz + 1e-4), normalize(sun.xz)), 0.); vec3 c = mix(hor, zen, pow(h, .42)); float g = exp(-h * 5.) * pow(s, 3.) + .35 * exp(-h * 9.) * s; c += glow * g; float cs = max(dot(v, sun), 0.); c += glow * (pow(cs, 60.) * .7 + pow(cs, 700.) * 3.) * step(.001, disc);
        float a = atan(v.z, v.x) / 6.28318 + .5 + .012 * time * .001; vec2 uv = vec2(fract(a + .444), .5 + asin(clamp(v.y, .02, 1.)) / 3.14159); vec3 p = texture2D(t, uv).rgb; float l = dot(p, vec3(.3, .5, .2)), b = texture2D(t, vec2(uv.x, min(.97, uv.y + .06)), 3.5).b * .55 + .16; float bu = uv.x, bl = max(smoothstep(.77, .82, bu), max(smoothstep(.03, .0, bu), smoothstep(.15, .175, bu) * smoothstep(.26, .235, bu))); float r = smoothstep(.02, .35, p.r / max(p.b, .01) - .55) ; float k = clamp(r * 1.1, 0., 1.) * smoothstep(mix(.15, .33, bl), mix(.34, .46, bl), v.y); float lum = clamp(l / b * .75, .35, 1.5); c = mix(c, (cld * (.5 + 1.1 * pow(s, 1.5) * exp(-h * 1.6)) + c * .45) * lum, k * .8);
        if (stars > .01 && v.y > .04) { vec2 q = v.xz / (v.y + .35) * 92.; vec2 i = floor(q); float n = sp_h(i); vec2 o = vec2(sp_h(i + 3.1), sp_h(i + 7.7)) - .5; float e = length(fract(q) - .5 - o * .7); c += vec3(.8, .88, 1.) * step(.972, n) * smoothstep(.11, .0, e) * stars * (1. - k) * (n - .972) * 6. * smoothstep(.04, .3, v.y); }
        if (disc > .001) c += vec3(1., .62, .3) * smoothstep(.99985, .99993, cs) * disc; if (v.y < 0.) c = mix(c, hor * .3, smoothstep(0., -.12, v.y)); gl_FragColor = vec4(c, 1.); }` });
    this.mesh = new THREE.Mesh(new THREE.SphereGeometry(100, 40, 24), m); this.mesh.frustumCulled = false; this.mesh.renderOrder = -10; sim.scene.add(this.mesh); this.es = new THREE.Scene(); this.em = new THREE.Mesh(this.mesh.geometry, m); this.es.add(this.em); this.pm = new THREE.PMREMGenerator(sim.renderer); this.last = -9; this.sunCol = new THREE.Color(); this.dir = u.sun.value; this.st = {}; }
  set(hour) { let i = 0; while (i < K.length - 2 && hour > K[i + 1][0]) i++; const A = K[i], B = K[i + 1], t = clamp((hour - A[0]) / (B[0] - A[0])), u = this.u, c = (o, k) => o.setRGB(lerp(A[k][0], B[k][0], t), lerp(A[k][1], B[k][1], t), lerp(A[k][2], B[k][2], t)); c(u.zen.value, 1); c(u.hor.value, 2); c(u.glow.value, 3); c(u.cld.value, 4); u.stars.value = lerp(A[5], B[5], t); const s = this.st; s.env = lerp(A[6], B[6], t); s.exp = lerp(A[7], B[7], t); s.fog = lerp(A[8], B[8], t); s.amb = [0, 1, 2].map(k => lerp(A[9][k], B[9][k], t));
    // sun comes up in the east (+x), a little south
    const el = (hour - 6.66) * .2, az = .12 + (hour - 6.6) * .22; this.dir.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az)); s.sun = smooth(6.66, 6.95, hour); s.el = el; u.disc.value = smooth(6.6, 6.7, hour) * 60; this.sunCol.setRGB(1, lerp(.5, .78, smooth(6.66, 7.2, hour)), lerp(.22, .52, smooth(6.66, 7.3, hour)));
    if (Math.abs(hour - this.last) > (hour > 5.6 ? .035 : .12)) { this.last = hour; const d = u.disc.value; u.disc.value = 0; const n = this.pm.fromScene(this.es, 0, .1, 200); u.disc.value = d; const o = this.rt; this.rt = n; this.sim.scene.environment = n.texture; o?.dispose(); } return s; }
  dispose() { this.rt?.dispose(); this.pm.dispose(); }
}
