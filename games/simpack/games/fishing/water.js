// Fishing at Dawn - the lake surface: a true mirror with real depth, broken by swell, wind patches and rings.
// Produced by Jack Orville Rose Jr
import * as THREE from 'three';
import { SKY_GLSL, AIR } from './sky.js';
import { C, height, shoreDist } from './lake.js';
import { clamp, smooth } from './util.js';

// Mirror picture of the world with its depth, so mist can lie between the water and what it reflects
export class Mirror {
  constructor(sim, hide) { this.sim = sim; this.hide = hide; this.cam = new THREE.PerspectiveCamera(); this.cam.matrixAutoUpdate = this.cam.matrixWorldAutoUpdate = false; this.rt = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, depthBuffer: true }); this.rt.depthTexture = new THREE.DepthTexture(8, 8, THREE.UnsignedIntType); this.M = new THREE.Matrix4(); this.I = new THREE.Matrix4(); this.S = new THREE.Matrix4().makeScale(1, -1, 1); this._p = new THREE.Plane(); this._v = new THREE.Vector4(); this._q = new THREE.Vector4(); this.vis = []; this.B = new THREE.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1); }
  render(r, scene, camera) { const k = [.42, .55, .8, 1][this.sim.q], w = Math.max(64, this.sim.post.w * k | 0), h = Math.max(64, this.sim.post.h * k | 0); if (this.rt.width !== w || this.rt.height !== h) this.rt.setSize(w, h); const c = this.cam; camera.updateMatrixWorld(); c.matrixWorld.copy(this.S).multiply(camera.matrixWorld).multiply(this.S); c.matrixWorldInverse.copy(c.matrixWorld).invert(); c.near = camera.near; c.far = camera.far; c.projectionMatrix.copy(camera.projectionMatrix);
    this._p.setComponents(0, 1, 0, .012); this._p.applyMatrix4(c.matrixWorldInverse); const cp = this._v.set(this._p.normal.x, this._p.normal.y, this._p.normal.z, this._p.constant), P = c.projectionMatrix, e = P.elements, q = this._q; q.x = (Math.sign(cp.x) + e[8]) / e[0]; q.y = (Math.sign(cp.y) + e[9]) / e[5]; q.z = -1; q.w = (1 + e[10]) / e[14]; cp.multiplyScalar(2 / cp.dot(q)); e[2] = cp.x; e[6] = cp.y; e[10] = cp.z + 1; e[14] = cp.w; c.projectionMatrixInverse.copy(P).invert(); this.M.copy(P).multiply(c.matrixWorldInverse); this.I.copy(this.M).invert(); this.M.premultiply(this.B);
    this.hide.forEach((o, i) => { this.vis[i] = o.visible; o.visible = false; }); const su = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; r.setRenderTarget(this.rt); r.clear(); r.render(scene, c); r.setRenderTarget(null); r.shadowMap.autoUpdate = su; this.hide.forEach((o, i) => o.visible = this.vis[i]); }
  dispose() { this.rt.depthTexture.dispose(); this.rt.dispose(); }
}

// Every ring on the lake (rises, plops, drips, wakes, rain) is drawn into two slope maps: sharp near you, soft for the whole lake
const N = 640;
export class Ripples {
  constructor(sim) { this.sim = sim; const mk = n => new THREE.WebGLRenderTarget(n, n, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true }); const n = sim.q > 1 ? 1024 : 512; this.near = mk(n); this.far = mk(sim.q > 1 ? 1024 : 512); this.near.texture.anisotropy = this.far.texture.anisotropy = 4; this.box = new THREE.Vector4(0, 0, 60, 0); this.i = 0; this.t = 0;
    const g = this.g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); this.a = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4).setUsage(THREE.DynamicDrawUsage); this.b = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4).setUsage(THREE.DynamicDrawUsage); g.setAttribute('a', this.a); g.setAttribute('b', this.b); g.instanceCount = N; for (let i = 0; i < N; i++) this.a.array[i * 4 + 2] = -999;
    this.m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, uniforms: { box: { value: new THREE.Vector4() }, t: { value: 0 }, minL: { value: .05 } },
      vertexShader: `in vec4 a, b; uniform vec4 box; uniform float t, minL; out vec2 q; out vec4 k; void main(){ float age = t - a.z, L = max(b.x + age * .05, minL), c = b.y, w = L * (1.1 + age * .5) + age * .12, R = c * age + w * 2.2; k = vec4(age, a.w * exp(-age * b.z) * smoothstep(0., .08, age), L, w); q = position.xy * R; vec2 p = (a.xy + q - box.xy) / box.z * 2.; if (age < 0. || k.y < .0004 || age > 24.) p = vec2(9.); gl_Position = vec4(p, 0., 1.); }`,
      fragmentShader: `precision highp float; in vec2 q; in vec4 k; out vec4 o; uniform float minL; void main(){ float r = length(q) + 1e-4, front = k.x * .33 * 1.; float x = r - k.x * ${'SPEED'}; float e = exp(-x * x / (k.w * k.w)); float s = cos(6.2831853 / k.z * x) * e * k.y / sqrt(.35 + r * 1.6); s *= smoothstep(0., k.z * .5, r); o = vec4(q / r * s, 0., 0.); }`.replace('SPEED', '.36') }); this.mesh = new THREE.Mesh(g, this.m); this.mesh.frustumCulled = false; this.sc = new THREE.Scene(); this.sc.add(this.mesh); this.cam = new THREE.Camera(); }
  // amp: slope of the first ring (.02 drip, .15 rise, .5 big splash), len: wavelength in metres, decay per second
  add(x, z, amp = .1, len = .09, decay = .35, delay = 0) { const i = this.i = (this.i + 1) % N, A = this.a.array, B = this.b.array; A[i * 4] = x; A[i * 4 + 1] = z; A[i * 4 + 2] = this.t + delay; A[i * 4 + 3] = amp; B[i * 4] = len; B[i * 4 + 1] = .36; B[i * 4 + 2] = decay; this.dirty = true; }
  splash(x, z, k = 1) { this.add(x, z, .16 * k, .1 + .1 * k, .32); this.add(x, z, .2 * k, .16 + .16 * k, .3, .16); this.add(x, z, .14 * k, .08 + .05 * k, .4, .42); if (k > .8) this.add(x, z, .22, .5, .22, .1); }
  update(dt) { this.t += dt; }
  render(r, focus) { if (this.dirty) { this.a.needsUpdate = this.b.needsUpdate = true; this.dirty = false; } const u = this.m.uniforms, tx = this.box.z / this.near.width; u.t.value = this.t; this.box.x = Math.round(focus.x / tx) * tx; this.box.y = Math.round(focus.z / tx) * tx; u.box.value.copy(this.box); u.minL.value = tx * 3; const ac = r.autoClear, cc = r.getClearAlpha(); r.autoClear = true; r.setClearColor(0, 0); r.setRenderTarget(this.near); r.render(this.sc, this.cam); u.box.value.set(C.x, C.z, 290, 0); u.minL.value = .85; r.setRenderTarget(this.far); r.render(this.sc, this.cam); r.setRenderTarget(null); r.setClearColor(0, 1); r.autoClear = ac; }
  dispose() { this.near.dispose(); this.far.dispose(); this.g.dispose(); this.m.dispose(); }
}

export class Water {
  constructor(sim, { mirror, ripples, norTex, filmTex }) { this.sim = sim; const n = 384, d = new Uint16Array(n * n * 2), W = 290; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = C.x + ((i + .5) / n - .5) * W, z = C.z + ((j + .5) / n - .5) * W; d[(j * n + i) * 2] = THREE.DataUtils.toHalfFloat(height(x, z)); d[(j * n + i) * 2 + 1] = THREE.DataUtils.toHalfFloat(shoreDist(x, z)); } this.bed = new THREE.DataTexture(d, n, n, THREE.RGFormat, THREE.HalfFloatType); this.bed.minFilter = this.bed.magFilter = THREE.LinearFilter; this.bed.needsUpdate = true; norTex.anisotropy = 8;
    const u = this.u = { tSky: AIR.tSky, uSun: AIR.uSun, uSunC: AIR.uSunC, uLine: AIR.uLine, tRefl: { value: mirror.rt.texture }, tReflD: { value: mirror.rt.depthTexture }, uM: { value: mirror.M }, uI: { value: mirror.I }, tNor: { value: norTex }, tFilm: { value: filmTex }, tNear: { value: ripples.near.texture }, tFar: { value: ripples.far.texture }, uBox: { value: ripples.box }, tBed: { value: this.bed }, uT: { value: 0 }, uWind: { value: new THREE.Vector2(.3, .1) }, uRough: { value: .2 }, uBoat: { value: new THREE.Vector4(999, 999, 1, 0) }, uHb: { value: new Float32Array(33) }, uMist: { value: new THREE.Vector4(.02, .3, 0, .55) }, uMistA: { value: new THREE.Color() }, uMistS: { value: new THREE.Color() }, uPollen: { value: 1 }, uAmb: { value: new THREE.Color() }, uRain: { value: 0 }, uAer: { value: .0011 } };
    this.mat = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, transparent: true, depthWrite: true, uniforms: u, toneMapped: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.SrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
      vertexShader: 'out vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `precision highp float; precision highp sampler2D; in vec3 vW; out vec4 o; ${SKY_GLSL} uniform sampler2D tRefl, tReflD, tNor, tFilm, tNear, tFar, tBed; uniform mat4 uM, uI; uniform vec4 uBox, uBoat, uMist; uniform vec3 uSunC, uMistA, uMistS, uAmb; uniform float uT, uRough, uLine, uPollen, uRain, uAer; uniform vec2 uWind; uniform float uHb[33];
      float bay(vec2 p){ ivec2 i = ivec2(p) & 3; int m[16] = int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5); return (float(m[i.x + i.y * 4]) + .5) / 16.; }
      vec3 wpos(vec2 uv){ float d = textureLod(tReflD, uv, 0.).r; vec4 p = uI * vec4(vec3(uv, d) * 2. - 1., 1.); return p.xyz / p.w; }
      vec2 proj(vec3 p){ vec4 q = uM * vec4(p, 1.); return q.xy / max(q.w, 1e-3); }
      vec2 wn(vec2 p, float s, vec2 v){ return texture(tNor, p * s + v * uT).xy * 2. - 1.; }
      void main(){
        // the inside of the boat stays dry
        { vec2 q = vW.xz - uBoat.xy; q = vec2(q.x * uBoat.z + q.y * uBoat.w, -q.x * uBoat.w + q.y * uBoat.z); float l = (q.y / 1.8 + 1.) * 16.; if (l > 0. && l < 32.) { int li = int(l); if (abs(q.x) < mix(uHb[li], uHb[li + 1], l - float(li))) discard; } }
        vec3 V = cameraPosition - vW; float dist = length(V); V /= dist; vec2 P = vW.xz; vec2 fw = vec2(length(dFdx(P)), length(dFdy(P))); float fp = max(fw.x, fw.y);
        vec2 bed = texture(tBed, (P - vec2(${C.x.toFixed(1)}, ${C.z.toFixed(1)})) / ${W.toFixed(1)} + .5).rg; float dep = -bed.r, shore = -bed.g;
        // slopes: slow swell, drifting wind patches, rings
        vec2 s = vec2(0.); float a1 = exp(-fp * 2.2), a2 = exp(-fp * 4.5); 
        s += a1 * .0034 * vec2(.8, .6) * cos(dot(P, vec2(.8, .6)) * 2.3 + uT * 1.5); s += a1 * .0030 * vec2(-.5, .87) * cos(dot(P, vec2(-.5, .87)) * 3.1 - uT * 1.75 + 1.); s += a2 * .0026 * vec2(.96, -.28) * cos(dot(P, vec2(.96, -.28)) * 5.3 + uT * 2.3 + 2.); s += a2 * .0024 * vec2(.2, .98) * cos(dot(P, vec2(.2, .98)) * 6.7 - uT * 2.6 + .4);
        float pt = texture(tFilm, P * .0052 - uWind * uT * .0016).b * .65 + texture(tFilm, P * .017 - uWind * uT * .004 + .3).b * .35; float patchy = smoothstep(.66 - uRough * .42, .92 - uRough * .42, pt) * smoothstep(.0, 9., shore); float amp = mix(.007, .02 + .11 * uRough, patchy) + uRain * .02;
        vec2 wv = uWind * .035; vec2 m = wn(P, .27, wv) * .6 + wn(P.yx * vec2(1., -1.), .71, wv.yx * 1.9) * (.12 + .3 * patchy) + wn(P, .083, wv * .5) * .6; s += m * amp;
        vec2 rq = (P - uBox.xy) / uBox.z + .5; vec2 e = abs(rq - .5); float inN = smoothstep(.5, .44, max(e.x, e.y)); vec2 rs = texture(tFar, (P - vec2(${C.x.toFixed(1)}, ${C.z.toFixed(1)})) / 290. + .5).rg; if (inN > 0.) rs = mix(rs, texture(tNear, rq).rg, inN); s += clamp(rs, vec2(-.7), vec2(.7));
        float lost = amp * amp * .35 * (1. - exp(-fp * 1.4)) + .0000025; float sig = sqrt(lost);     // slope we can no longer see, kept as blur
        vec3 n = normalize(vec3(-s.x, 1., -s.y)); float ct = max(dot(V, n), .0); 
        vec2 uv0 = proj(vW); vec3 hit = wpos(clamp(uv0, .001, .999)); float D = clamp(length(hit - vW), .15, 900.);
        vec3 R = reflect(-V, n); R.y = max(R.y, .004); R = normalize(R); vec2 h = normalize(V.xz + 1e-5); vec3 acc = vec3(0.); float wt = 0., Dm = D; float j = bay(gl_FragCoord.xy); 
        vec2 uvC = proj(vW + R * D); { vec3 h2 = wpos(clamp(uvC, .001, .999)); float D2 = clamp(length(h2 - vW), .15, 900.); D = mix(D, D2, .75); }
        float lod = clamp(log2(1. + sig * 260.), 0., 4.);
        for (int i = 0; i < 6; i++) { float k = (float(i) + j) / 6. * 2. - 1.; vec2 sk = s + h * k * sig * 2.4; vec3 nk = normalize(vec3(-sk.x, 1., -sk.y)), Rk = reflect(-V, nk); Rk.y = max(Rk.y, .003); vec2 uv = proj(vW + normalize(Rk) * D); vec2 b = min(uv, 1. - uv); float ok = smoothstep(-.09, -.03, min(b.x, b.y)); vec3 c = textureLod(tRefl, clamp(uv, .002, .998), lod).rgb; if (ok < 1.) c = mix(skyLut(normalize(vec3(Rk.x, max(Rk.y, .03), Rk.z))), c, ok); float w = exp(-k * k * 1.6); acc += min(c, vec3(60.)) * w; wt += w; }
        vec3 rf = acc / wt;
        // mist between the water and the thing it mirrors
        { float L = min(D, 420.), f = uMist.y * max(R.y, .0015); float od = uMist.x * (1. - exp(-f * L)) / f; float T = exp(-od); float cs = dot(R, uSun), g = uMist.w; float ph = .0796 * (1. - g * g) / pow(1. + g * g - 2. * g * cs, 1.5); rf = rf * T + (uMistA + uMistS * ph) * (1. - T); }
        // sparkle of the low sun on ripples too small for the mirror picture
        { vec3 H = normalize(V + uSun); float nh = max(dot(n, H), 0.), a = lost * 2. + .00002, c2 = nh * nh, tn = (1. - c2) / c2; float Dg = exp(-tn / a) / (3.14159 * a * c2 * c2); vec2 us = proj(vW + uSun * 900.); float vis = smoothstep(uLine - 4., uLine + 4., 0.) * step(.99999, textureLod(tReflD, clamp(us, .001, .999), 0.).r); rf += uSunC * min(Dg / (4. * max(ct, .08) * 1.) * .25, 60.) * vis * smoothstep(.0003, .0022, lost) * max(uSun.y, 0.) * .8; }
        float F = .02 + .98 * pow(1. - max(ct, sig * .6), 5.); vec3 col = rf * F; float tr = 1. - F;
        // pollen and foam that gathers along the edge and in the lee
        { float a = texture(tFilm, P * .11 + rs * .02 - uWind * uT * .003).g, b = texture(tFilm, P * .37 + rs * .02).g; float edge = smoothstep(2.6, .0, shore) + .10 * smoothstep(.55, .9, texture(tFilm, P * .012).r) * smoothstep(40., 4., shore); float f = clamp(a * .8 + b * .9, 0., 1.) * edge * uPollen * exp(-fp * 1.5); float line = smoothstep(.05, .0, dep) * .15 * smoothstep(-.01, .004, dep); f = clamp(f * .55 + line, 0., .8); vec3 fc = vec3(.46, .42, .27) * (uAmb * 2.4 + uSunC * .2 * smoothstep(uLine - 4., uLine + 4., 0.) * max(uSun.y, .04)); col = mix(col, fc, f); tr *= 1. - f; }
        { float f = 1. - exp(-dist * uAer * .8); vec3 hz = skyLut(normalize(vec3(-V.x, .02, -V.z))); col = mix(col, hz * (1. - tr), f); }
        o = vec4(max(col, vec3(0.)), tr); }` });
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(320, 320, 1, 1).rotateX(-Math.PI / 2), this.mat); this.mesh.position.set(C.x, 0, C.z); this.mesh.renderOrder = 5; this.mesh.frustumCulled = false; sim.scene.add(this.mesh); }
  dispose() { this.bed.dispose(); }
}
export { clamp, smooth };
