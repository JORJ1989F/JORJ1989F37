// SimPack - film pipeline: HDR scene, contact shading, volumetric light, bloom, depth of field, grade.
// Produced by Jack Orville Rose Jr
import * as THREE from 'three';

const VERT = `out vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;
const COMMON = `
precision highp float; precision highp sampler3D; in vec2 vUv; out vec4 o;
uniform sampler2D tDepth; uniform mat4 invProj, camWorld; uniform vec2 nearFar;
float rawDepth(vec2 uv){ return texture(tDepth, uv).r; }
vec3 viewPos(vec2 uv, float d){ vec4 p = invProj * vec4(vec3(uv, d) * 2. - 1., 1.); return p.xyz / p.w; }
float linZ(vec2 uv){ float d = rawDepth(uv); return nearFar.x * nearFar.y / (nearFar.y - d * (nearFar.y - nearFar.x)); }
float bayer(vec2 p){ ivec2 i = ivec2(p) & 3; int m[16] = int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5); return (float(m[i.x + i.y * 4]) + .5) / 16.; }
`;
const MAXL = 8;

// One tileable 3D noise volume, shared by every sim.
let noise3D;
export function getNoise3D() {
  if (noise3D) return noise3D;
  const n = 48, data = new Uint8Array(n * n * n), lat = {};
  let s = 1337; const rnd = () => (s = Math.imul(s ^ s >>> 15, 2246822519) + 0x9E3779B9 | 0, ((s ^ s >>> 13) >>> 0) / 4294967296);
  for (const f of [4, 8, 16]) { lat[f] = new Float32Array(f * f * f); for (let i = 0; i < f * f * f; i++) lat[f][i] = rnd(); }
  const sm = t => t * t * (3 - 2 * t);
  const val = (x, y, z, f) => {
    const L = lat[f], X = x * f / n, Y = y * f / n, Z = z * f / n, a = X | 0, b = Y | 0, c = Z | 0, u = sm(X - a), v = sm(Y - b), w = sm(Z - c);
    const g = (i, j, k) => L[(a + i) % f + ((b + j) % f) * f + ((c + k) % f) * f * f];
    const m = (p, q, t) => p + (q - p) * t;
    return m(m(m(g(0,0,0), g(1,0,0), u), m(g(0,1,0), g(1,1,0), u), v), m(m(g(0,0,1), g(1,0,1), u), m(g(0,1,1), g(1,1,1), u), v), w);
  };
  for (let z = 0, i = 0; z < n; z++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++, i++) data[i] = 255 * (val(x, y, z, 4) * .55 + val(x, y, z, 8) * .3 + val(x, y, z, 16) * .15);
  noise3D = new THREE.Data3DTexture(data, n, n, n);
  noise3D.format = THREE.RedFormat; noise3D.minFilter = noise3D.magFilter = THREE.LinearFilter;
  noise3D.wrapS = noise3D.wrapT = noise3D.wrapR = THREE.RepeatWrapping; noise3D.unpackAlignment = 1; noise3D.needsUpdate = true;
  return noise3D;
}

export class Post {
  constructor(renderer) {
    this.r = renderer; this.quality = 'high'; this.w = this.h = 0; this.outW = this.outH = 0;
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.scene = new THREE.Scene(); this.scene.add(this.quad);
    // ---- everything a sim may tune, live ----
    this.exposure = 1;
    this.bloom = { strength: .55, threshold: 1.0, knee: .6, radius: .75 };
    this.ao = { enabled: true, radius: .6, strength: 1.0 };
    this.dof = { enabled: false, focus: 5, range: 2, max: 1.0 };          // max: blur size, 1 is about 1.6% of the picture height
    this.grade = { contrast: 1.04, saturation: 1.04, tint: new THREE.Color(1, 1, 1), lift: new THREE.Color(0, 0, 0), vignette: .28, grain: .035, aberration: .0, sharpen: .35 };
    this.fog = {
      enabled: false, steps: 28, maxDist: 90, density: .02, base: 0, falloff: .0, noise: .5, noiseScale: .06, wind: new THREE.Vector3(.3, 0, .1),
      albedo: new THREE.Color(1, 1, 1), ambient: new THREE.Color(.02, .025, .035), anisotropy: .55,
      sunDir: new THREE.Vector3(0, 1, 0), sunColor: new THREE.Color(0, 0, 0), shafts: 0, shaftScale: .25, shadowLight: null, skyDepth: true
    };
    this.fogLights = [];            // THREE.SpotLight / THREE.PointLight that should be visible in the air
    this.custom = null;             // { uniforms:{}, glsl:'vec2 simWarp(vec2 uv){..} vec3 simColor(vec3 c, vec2 uv){..}' }
    this.fade = 1; this.time = 0; this.userGrain = 1; this.userBrightness = 1;
    this._mats(); 
  }
  _mat(frag, uniforms, defines = {}) { return new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader: COMMON + frag, uniforms: { tDepth: { value: null }, invProj: { value: new THREE.Matrix4() }, camWorld: { value: new THREE.Matrix4() }, nearFar: { value: new THREE.Vector2() }, ...uniforms }, defines, depthTest: false, depthWrite: false, toneMapped: false }); }
  _mats() {
    const U = v => ({ value: v }), V2 = () => U(new THREE.Vector2());
    this.mAO = this._mat(`uniform float radius, projY; uniform vec2 res;
      void main(){ float d = rawDepth(vUv); if (d >= .99999) { o = vec4(1.); return; }
        vec3 p = viewPos(vUv, d); vec2 px = 1. / res;
        float dr = rawDepth(vUv + vec2(px.x, 0.)), dl = rawDepth(vUv - vec2(px.x, 0.)), du = rawDepth(vUv + vec2(0., px.y)), db = rawDepth(vUv - vec2(0., px.y));
        vec3 dx = abs(dr - d) < abs(dl - d) ? viewPos(vUv + vec2(px.x, 0.), dr) - p : p - viewPos(vUv - vec2(px.x, 0.), dl);
        vec3 dy = abs(du - d) < abs(db - d) ? viewPos(vUv + vec2(0., px.y), du) - p : p - viewPos(vUv - vec2(0., px.y), db);
        vec3 n = normalize(cross(dx, dy)); float a0 = bayer(gl_FragCoord.xy) * 6.2831853, occ = 0.;
        float rad = clamp(radius * projY / -p.z, 3. * px.y, .18);
        for (int i = 0; i < NS; i++) { float t = (float(i) + bayer(gl_FragCoord.yx + 1.)) / float(NS), a = a0 + float(i) * 2.399963; vec2 q = vUv + vec2(cos(a) * res.y / res.x, sin(a)) * rad * t;
          vec3 v = viewPos(q, rawDepth(q)) - p; float l = length(v) + 1e-4; occ += max(0., dot(n, v / l) - .06 - .0015 * -p.z) * smoothstep(1., .25, l / radius); }
        o = vec4(clamp(1. - 1.9 * occ / float(NS), 0., 1.)); }`, { radius: U(1), projY: U(1), res: V2() }, { NS: 12 });
    this.mFog = this._mat(`
      uniform vec3 camPos, wind, albedo, ambient, sunDir, sunColor; uniform float density, base, falloff, noiseAmt, noiseScale, g, maxDist, time, shafts, shaftScale; uniform int steps; uniform bool skyDepth;
      uniform sampler3D tNoise; uniform int nL; uniform vec4 lPos[${MAXL}], lDir[${MAXL}], lCol[${MAXL}];
      uniform sampler2D tShadow; uniform mat4 shadowMat; uniform bool hasShadow;
      const vec4 UPK = vec4(1., 1./256., 1./65536., 1./16777216.) * (255./256.);
      float shadow(vec3 p){ vec4 c = shadowMat * vec4(p, 1.); vec3 s = c.xyz / c.w; if (c.w <= 0. || any(lessThan(s.xy, vec2(0.))) || any(greaterThan(s.xy, vec2(1.))) || s.z > 1.) return 1.; return step(s.z - .002, dot(texture(tShadow, s.xy), UPK)); }
      float phase(float c, float k){ float k2 = k * k; return .0796 * (1. - k2) / pow(max(1. + k2 - 2. * k * c, 1e-3), 1.5); }
      void main(){ float d = rawDepth(vUv); vec3 vp = viewPos(vUv, min(d, .99999)); float L = min(length(vp), maxDist); if (!skyDepth && d >= .99999) { o = vec4(0., 0., 0., 1.); return; }
        vec3 rd = normalize((camWorld * vec4(vp, 0.)).xyz); float T = 1.; vec3 S = vec3(0.); float j = bayer(gl_FragCoord.xy); float prev = 0.;
        for (int i = 0; i < steps; i++) { float u = (float(i) + j) / float(steps); float t = L * u * u; float u1 = float(i + 1) / float(steps), u0 = float(i) / float(steps); float dt = L * (u1 * u1 - u0 * u0);
          vec3 p = camPos + rd * t; float n = texture(tNoise, p * noiseScale - wind * time * noiseScale).r * .7 + texture(tNoise, p * noiseScale * 3.1 - wind * time * noiseScale * 1.7).r * .3;
          float den = density * mix(1., smoothstep(.22, .72, n) * 1.8, noiseAmt) * (falloff > 0. ? exp(-max(p.y - base, 0.) * falloff) : 1.);
          if (den < 1e-6) continue; vec3 li = ambient;
          float sc = dot(rd, sunDir); vec3 sun = sunColor * phase(sc, g);
          if (dot(sunColor, sunColor) > 0.) { if (shafts > 0.) { vec3 q = p - sunDir * (p.y - base) / max(sunDir.y, .05); float k = texture(tNoise, vec3(q.xz * shaftScale, time * .05)).r; sun *= mix(1., smoothstep(.42, .66, k) * 2.6, shafts); }
            #ifdef SUNSHADOW
            sun *= shadow(p);
            #endif
            li += sun; }
          for (int k = 0; k < nL; k++) { vec3 v = lPos[k].xyz - p; float d2 = dot(v, v), dl = sqrt(d2); if (dl > lPos[k].w) continue; vec3 ld = v / dl;
            float a = 1. / max(d2, .04); float win = 1. - pow(dl / lPos[k].w, 4.); a *= win * win; if (lDir[k].w > -1.5) a *= smoothstep(lDir[k].w, lCol[k].w, dot(-ld, lDir[k].xyz));
            #ifdef SPOTSHADOW
            if (k == 0) a *= shadow(p);
            #endif
            li += lCol[k].rgb * a * phase(dot(rd, ld), g); }
          float e = exp(-den * dt); S += T * li * albedo * (1. - e); T *= e; if (T < .004) break; }
        o = vec4(min(S, vec3(60.)), T); }`,
      { camPos: U(new THREE.Vector3()), wind: U(new THREE.Vector3()), albedo: U(new THREE.Color()), ambient: U(new THREE.Color()), sunDir: U(new THREE.Vector3()), sunColor: U(new THREE.Color()), density: U(0), base: U(0), falloff: U(0), noiseAmt: U(0), noiseScale: U(0), g: U(0), maxDist: U(50), time: U(0), shafts: U(0), shaftScale: U(.2), steps: U(24), skyDepth: U(true), tNoise: U(getNoise3D()), nL: U(0),
        lPos: U(Array.from({ length: MAXL }, () => new THREE.Vector4())), lDir: U(Array.from({ length: MAXL }, () => new THREE.Vector4())), lCol: U(Array.from({ length: MAXL }, () => new THREE.Vector4())), tShadow: U(null), shadowMat: U(new THREE.Matrix4()), hasShadow: U(false) });
    this.mBlur = this._mat(`uniform sampler2D t; uniform vec2 px; void main(){ float z = linZ(vUv); vec4 s = vec4(0.); float w = 0.;
        for (int y = 0; y < 4; y++) for (int x = 0; x < 4; x++) { vec2 q = vUv + (vec2(x, y) - 1.5) * px; float k = 1. / (1e-3 + abs(linZ(q) - z) / z * 24. + .04); s += texture(t, q) * k; w += k; } o = s / w; }`, { t: U(null), px: V2() });
    this.mCombine = this._mat(`uniform sampler2D tScene, tAO, tFog; uniform bool useAO, useFog; uniform float aoK; uniform vec2 lpx;
      vec4 up(sampler2D t){ float z = linZ(vUv); vec4 s = vec4(0.); float w = 0.; for (int i = 0; i < 4; i++) { vec2 q = vUv + (vec2(i & 1, i >> 1) - .5) * lpx; float k = 1. / (abs(linZ(q) - z) / z * 40. + .02); s += texture(t, q) * k; w += k; } return s / w; }
      void main(){ vec3 c = texture(tScene, vUv).rgb; c = max(c, vec3(0.)); if (any(isnan(c)) || any(isinf(c))) c = vec3(0.);
        if (useAO) { float a = mix(1., up(tAO).r, aoK); float l = dot(c, vec3(.3)); c *= mix(a, 1., smoothstep(.6, 3., l)); }
        if (useFog) { vec4 f = up(tFog); c = c * f.a + f.rgb; } o = vec4(min(c, vec3(500.)), 1.); }`, { tScene: U(null), tAO: U(null), tFog: U(null), useAO: U(false), useFog: U(false), aoK: U(1), lpx: V2() });
    this.mDown = this._mat(`uniform sampler2D t; uniform vec2 px; uniform float thr, knee; uniform bool first;
      vec3 s(vec2 q){ vec3 c = min(texture(t, vUv + q * px).rgb, vec3(80.)); if (first) { float b = max(c.r, max(c.g, c.b)); float k = clamp(b - thr + knee, 0., 2. * knee); k = k * k / (4. * knee + 1e-4); c *= max(k, b - thr) / max(b, 1e-4); c /= 1. + max(c.r, max(c.g, c.b)) * .04; } return c; }
      void main(){ vec3 c = s(vec2(0.)) * .125; c += (s(vec2(-2., 2.)) + s(vec2(2., 2.)) + s(vec2(-2., -2.)) + s(vec2(2., -2.))) * .03125; c += (s(vec2(0., 2.)) + s(vec2(-2., 0.)) + s(vec2(2., 0.)) + s(vec2(0., -2.))) * .0625; c += (s(vec2(-1., 1.)) + s(vec2(1., 1.)) + s(vec2(-1., -1.)) + s(vec2(1., -1.))) * .125; o = vec4(c, 1.); }`, { t: U(null), px: V2(), thr: U(1), knee: U(.5), first: U(false) });
    this.mUp = this._mat(`uniform sampler2D t, tb; uniform vec2 px; uniform float k; void main(){ vec3 c = texture(t, vUv).rgb * 4.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) if (x != 0 || y != 0) c += texture(t, vUv + vec2(x, y) * px).rgb * ((x == 0 || y == 0) ? 2. : 1.); o = vec4(texture(tb, vUv).rgb + c / 16. * k, 1.); }`, { t: U(null), tb: U(null), px: V2(), k: U(.7) });
    this.mDof = this._mat(`uniform sampler2D t; uniform float focus, range, maxR, aspect;
      float coc(float z){ return clamp((z - focus) / range * (focus / max(z, .01)) , -1., 1.); }
      void main(){ float zc = linZ(vUv), c0 = coc(zc), r0 = abs(c0) * maxR; vec4 s = vec4(texture(t, vUv).rgb, 1.); float a0 = bayer(gl_FragCoord.xy) * 6.283;
        for (int i = 1; i < NT; i++) { float r = sqrt(float(i) / float(NT)) * maxR, a = a0 + float(i) * 2.399963; vec2 q = vUv + vec2(cos(a) / aspect, sin(a)) * r; float z = linZ(q), c = abs(coc(z)) * maxR; if (z > zc) c = min(c, r0 * 1.2 + .0004); float w = smoothstep(r - .0012, r + .0012, c); vec3 k = min(texture(t, q).rgb, vec3(12.)); s += vec4(k, 1.) * w * (1. + .25 * dot(k, vec3(.33))); }
        o = vec4(s.rgb / s.a, clamp(abs(c0) * 1.6, 0., 1.)); }`, { t: U(null), focus: U(5), range: U(2), maxR: U(.016), aspect: U(1.7) }, { NT: 34 });
    this.finalFrag = custom => `uniform sampler2D t, tBloom, tDof; uniform float exposure, bloomK, contrast, saturation, vignette, grain, aberr, sharpen, time, fade, bright, aspect; uniform vec3 tint, lift; uniform vec2 px, ipx; uniform bool useDof;
      ${custom || 'vec2 simWarp(vec2 uv){ return uv; } vec3 simColor(vec3 c, vec2 uv){ return c; }'}
      vec3 agx(vec3 v){ const mat3 A = mat3(.856627153315983, .137318972929847, .11189821299995, .0951212405381588, .761241990602591, .0767994186031903, .0482516061458583, .101439036467562, .811302368396859);
        const mat3 B = mat3(1.1271005818144368, -.1413297634984383, -.14132976349843826, -.11060664309660323, 1.157823702216272, -.11060664309660294, -.016493938717834573, -.016493938717834257, 1.2519364065950405);
        v = A * max(v, vec3(1e-10)); v = clamp((log2(v) + 12.47393) / 16.5, 0., 1.); vec3 x2 = v * v, x4 = x2 * x2; v = 15.5 * x4 * x2 - 40.14 * x4 * v + 31.96 * x4 - 6.868 * x2 * v + .4298 * x2 + .1191 * v - .00232;
        v = pow(max(vec3(0.), v), vec3(1.)); float l = dot(v, vec3(.2126, .7152, .0722)); v = l + 1.22 * (v - l); return pow(max(B * v, vec3(0.)), vec3(2.2)); }
      float h(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      vec3 get(vec2 uv){ vec3 c = texture(t, uv).rgb; if (useDof) { vec4 d = texture(tDof, uv); c = mix(c, d.rgb, smoothstep(.04, .5, d.a)); } return c; }
      void main(){ vec2 uv = simWarp(vUv); vec3 c; vec2 e = uv - .5; if (aberr > 0.) { vec2 k = e * dot(e, e) * aberr; c = vec3(get(uv + k).r, get(uv).g, get(uv - k).b); } else c = get(uv);
        if (sharpen > 0.) { vec3 n = texture(t, uv + vec2(ipx.x, 0.)).rgb + texture(t, uv - vec2(ipx.x, 0.)).rgb + texture(t, uv + vec2(0., ipx.y)).rgb + texture(t, uv - vec2(0., ipx.y)).rgb; vec3 b = texture(t, uv).rgb; vec3 dlt = (b * 4. - n) * .25; c += clamp(dlt * sharpen, -c * .35, c * .35 + .02); }
        c += texture(tBloom, uv).rgb * bloomK; c = simColor(c, uv); c *= exposure; vec2 v = e * vec2(mix(1., aspect, .35), 1.); c *= 1. - vignette * smoothstep(.12, .85, dot(v, v) * 2.4);
        c = agx(c * tint); c = pow(max(c, vec3(0.)), vec3(1. / 2.2)); float l = dot(c, vec3(.2126, .7152, .0722)); c = l + (c - l) * saturation; c = (c - .5) * contrast + .5 + lift; c = pow(max(c, vec3(0.)), vec3(1. / bright));
        float g = h(floor(vUv / px * min(1., 1920. * px.x)) + fract(time * 7.13) * 431.) - .5; c += g * grain * (1. - .55 * l); c += (h(vUv / px + 7.) - .5) / 255.; o = vec4(clamp(c, 0., 1.) * fade, 1.); }`;
    const fu = () => ({ t: U(null), tBloom: U(null), tDof: U(null), exposure: U(1), bloomK: U(.5), contrast: U(1), saturation: U(1), vignette: U(.3), grain: U(.03), aberr: U(0), sharpen: U(.3), time: U(0), fade: U(1), bright: U(1), aspect: U(1.7), tint: U(new THREE.Color()), lift: U(new THREE.Color()), px: V2(), ipx: V2(), useDof: U(false) });
    this.finalUniforms = fu; this.mFinal = this._mat(this.finalFrag(), fu());
  }
  setCustom(c) { this.custom = c; this.mFinal.dispose(); this.mFinal = this._mat(this.finalFrag(c && c.glsl), { ...this.finalUniforms(), ...(c ? c.uniforms : {}) }); }
  setQuality(q) {
    this.quality = q; const t = { low: [0, 10, 0, 18, .25], medium: [2, 14, 8, 24, .25], high: [4, 22, 12, 40, .5], ultra: [4, 36, 18, 64, .5] }[q];
    [this.samples, this.fogSteps, this.aoSamples, this.dofTaps, this.lowScale] = t;
    if (this.aoSamples) this.mAO.defines.NS = this.aoSamples; this.mDof.defines.NT = this.dofTaps; this.mAO.needsUpdate = this.mDof.needsUpdate = true; const { w, h, outW, outH } = this; this.w = 0; if (w) this.setSize(w, h, outW, outH);
  }
  setSize(w, h, outW, outH) {
    this.outW = outW; this.outH = outH; if (w === this.w && h === this.h) return; this.w = w; this.h = h; this._free();
    const o = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, generateMipmaps: false }, rt = (a, b, x) => new THREE.WebGLRenderTarget(Math.max(2, a | 0), Math.max(2, b | 0), { ...o, ...x });
    this.tScene = rt(w, h, { depthBuffer: true, samples: this.samples || 0 }); this.tScene.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType);
    const L = this.lowScale || .5; this.tLowA = rt(w * L, h * L); this.tLowB = rt(w * L, h * L); this.tAO = rt(w * L, h * L); this.tHDR = rt(w, h); this.tDof = rt(w / 2, h / 2);
    this.mips = []; let a = w / 2, b = h / 2; for (let i = 0; i < 6 && b > 6; i++, a /= 2, b /= 2) this.mips.push([rt(a, b), rt(a, b)]);
  }
  _free() { for (const k of ['tScene', 'tLowA', 'tLowB', 'tAO', 'tHDR', 'tDof']) { this[k]?.depthTexture?.dispose(); this[k]?.dispose(); } (this.mips || []).flat().forEach(m => m.dispose()); }
  _pass(m, target) { this.quad.material = m; this.r.setRenderTarget(target); this.r.render(this.scene, this.cam); }
  _cam(m, c) { const u = m.uniforms; u.tDepth.value = this.tScene.depthTexture; u.invProj.value.copy(c.projectionMatrixInverse); u.camWorld.value.copy(c.matrixWorld); u.nearFar.value.set(c.near, c.far); }
  render(scene, camera) {
    const r = this.r, { w, h } = this, q = this.quality; r.setRenderTarget(this.tScene); r.render(scene, camera); const auto = r.autoClear;
    const useAO = this.ao.enabled && this.aoSamples > 0, f = this.fog, useFog = f.enabled && f.density > 0;
    if (useAO) { const u = this.mAO.uniforms; this._cam(this.mAO, camera); u.radius.value = this.ao.radius; u.projY.value = camera.projectionMatrix.elements[5] * .5; u.res.value.set(this.tAO.width, this.tAO.height); this._pass(this.mAO, this.tLowA); this._blur(this.tLowA, this.tAO, camera); }
    if (useFog) this._fog(camera);
    { const u = this.mCombine.uniforms; this._cam(this.mCombine, camera); u.tScene.value = this.tScene.texture; u.tAO.value = this.tAO.texture; u.tFog.value = this.tLowB.texture; u.useAO.value = useAO; u.useFog.value = useFog; u.aoK.value = this.ao.strength; u.lpx.value.set(1 / this.tAO.width, 1 / this.tAO.height); this._pass(this.mCombine, this.tHDR); }
    if (this.bloom.strength > 0) { let src = this.tHDR; const d = this.mDown.uniforms, up = this.mUp.uniforms; d.thr.value = this.bloom.threshold; d.knee.value = this.bloom.knee;
      this.mips.forEach((m, i) => { d.t.value = src.texture; d.px.value.set(1 / src.width, 1 / src.height); d.first.value = i === 0; this._pass(this.mDown, m[0]); src = m[0]; });
      let low = src; for (let i = this.mips.length - 2; i >= 0; i--) { up.t.value = low.texture; up.tb.value = this.mips[i][0].texture; up.px.value.set(1 / low.width, 1 / low.height); up.k.value = this.bloom.radius; this._pass(this.mUp, this.mips[i][1]); low = this.mips[i][1]; } this.bloomTex = low.texture; }
    const useDof = this.dof.enabled && q !== 'low';
    if (useDof) { const u = this.mDof.uniforms; this._cam(this.mDof, camera); u.t.value = this.tHDR.texture; u.focus.value = this.dof.focus; u.range.value = this.dof.range; u.maxR.value = .016 * this.dof.max; u.aspect.value = w / h; this._pass(this.mDof, this.tDof); }
    const u = this.mFinal.uniforms, g = this.grade; u.t.value = this.tHDR.texture; u.tBloom.value = this.bloomTex; u.tDof.value = this.tDof.texture; u.useDof.value = useDof; u.exposure.value = this.exposure; u.bloomK.value = this.bloom.strength / this.mips.length * 1.6; u.contrast.value = g.contrast; u.saturation.value = g.saturation; u.vignette.value = g.vignette; u.grain.value = g.grain * this.userGrain; u.aberr.value = g.aberration; u.sharpen.value = g.sharpen; u.time.value = this.time % 100; u.fade.value = this.fade; u.bright.value = this.userBrightness; u.aspect.value = w / h; u.tint.value.copy(g.tint); u.lift.value.copy(g.lift); u.px.value.set(1 / this.outW, 1 / this.outH); u.ipx.value.set(1 / w, 1 / h);
    this._cam(this.mFinal, camera); this._pass(this.mFinal, null); r.autoClear = auto;
  }
  _blur(src, dst, camera) { const u = this.mBlur.uniforms; this._cam(this.mBlur, camera); u.t.value = src.texture; u.px.value.set(1 / src.width, 1 / src.height); this._pass(this.mBlur, dst); }
  _fog(camera) {
    const f = this.fog, u = this.mFog.uniforms, v = this._v ||= new THREE.Vector3(), v2 = this._v2 ||= new THREE.Vector3(); this._cam(this.mFog, camera); camera.getWorldPosition(u.camPos.value);
    u.wind.value.copy(f.wind); u.albedo.value.copy(f.albedo); u.ambient.value.copy(f.ambient); u.sunDir.value.copy(f.sunDir).normalize(); u.sunColor.value.copy(f.sunColor); u.density.value = f.density; u.base.value = f.base; u.falloff.value = f.falloff; u.noiseAmt.value = f.noise; u.noiseScale.value = f.noiseScale; u.g.value = f.anisotropy; u.maxDist.value = f.maxDist; u.time.value = this.time; u.shafts.value = f.shafts; u.shaftScale.value = f.shaftScale; u.steps.value = Math.round(this.fogSteps * f.steps / 28); u.skyDepth.value = f.skyDepth;
    let list = this.fogLights.filter(l => l.visible && l.intensity > 0 && l.parent); const sl = f.shadowLight, on = sl && sl.castShadow && sl.shadow.map;
    if (list.length > MAXL) list = list.map(l => [l, l.getWorldPosition(v).distanceToSquared(u.camPos.value)]).sort((a, b) => a[1] - b[1]).slice(0, MAXL).map(a => a[0]);
    if (on && sl.isSpotLight) list = [sl, ...list.filter(l => l !== sl)].slice(0, MAXL);
    list.forEach((l, i) => { l.getWorldPosition(v); const k = l.intensity * (l.userData.air ?? 1); u.lPos.value[i].set(v.x, v.y, v.z, l.distance || 60); u.lCol.value[i].set(l.color.r * k, l.color.g * k, l.color.b * k, l.isSpotLight ? Math.cos(l.angle * (1 - l.penumbra)) : 0); if (l.isSpotLight) { l.target.getWorldPosition(v2).sub(v).normalize(); u.lDir.value[i].set(v2.x, v2.y, v2.z, Math.cos(l.angle)); } else u.lDir.value[i].set(0, 0, 0, -2); });
    u.nL.value = list.length; const want = on ? (sl.isSpotLight ? 'SPOTSHADOW' : 'SUNSHADOW') : ''; if (this._sh !== want) { this._sh = want; delete this.mFog.defines.SPOTSHADOW; delete this.mFog.defines.SUNSHADOW; if (want) this.mFog.defines[want] = 1; this.mFog.needsUpdate = true; }
    if (on) { u.tShadow.value = sl.shadow.map.texture; u.shadowMat.value.copy(sl.shadow.matrix); }
    this._pass(this.mFog, this.tLowA); this._blur(this.tLowA, this.tLowB, camera);
  }
  dispose() { this._free(); for (const m of [this.mAO, this.mFog, this.mBlur, this.mCombine, this.mDown, this.mUp, this.mDof, this.mFinal]) m.dispose(); noise3D?.dispose(); noise3D = null; }
}
