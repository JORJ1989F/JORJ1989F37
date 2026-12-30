// SimPack - Home Aquarium: water optics. True refraction through the front glass, caustics, mirrors, surface, light shafts, glass.
// Produced by Jack Orville Rose Jr
import * as THREE from 'three';

// Tank in real metres. Floor glass at y = 0, front glass at z = +HZ.
export const HX = .6, HZ = .25, TOP = .55, FULL = .5;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- shared uniforms ----------
export const U = {
  uT: { value: 0 }, uLevel: { value: FULL }, uGlassZ: { value: HZ }, uCaus: { value: null }, uCausK: { value: 1 }, uSunC: { value: new THREE.Color() }, uSunDir: { value: V3(.07, 1, .3).normalize() }, uAbs: { value: V3(.55, .2, .26) }, uScat: { value: new THREE.Color(.010, .021, .020) },
  uHaze: { value: .55 }, uFlow: { value: 1 }, uWv: { value: [] }, uRip: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, 0, 99, 0)) }, uAmbK: { value: new THREE.Color(1, 1, 1) }, uLeafAlgae: { value: 0 }, uSide: { value: 0 }, uClip: { value: new THREE.Vector2(HX, 9) }, uShA: { value: new THREE.Vector2(1, 0) }, uShB: { value: new THREE.Vector2(0, 1) }
};
const NW = 10; { let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; const LAM = [.135, .1, .078, .062, .05, .041, .034, .028, .022, .017]; for (let i = 0; i < NW; i++) { const a = i * 2.399963 + .7 + r() * .5, k = 6.283 / LAM[i], w = Math.sqrt(9.81 * k + 7.3e-5 * k ** 3) * .55; U.uWv.value.push(new THREE.Vector4(Math.cos(a) * k, Math.sin(a) * k, w, LAM[i] ** 1.9 * .05)); } }

export const WAVE = `
uniform vec4 uWv[${NW}]; uniform vec4 uRip[4]; uniform float uT, uFlow;
vec3 wave(vec2 p){ p += .012 * vec2(sin(p.y * 11. + uT * .31), sin(p.x * 8. - uT * .23)); vec3 r = vec3(0.);
  for (int i = 0; i < ${NW}; i++) { float ph = dot(uWv[i].xy, p) - uWv[i].z * uT + float(i) * 1.7; r += uWv[i].w * vec3(sin(ph), cos(ph) * uWv[i].xy); }
  r *= uFlow * (.62 + .55 * smoothstep(-.7, .6, p.x));
  for (int i = 0; i < 4; i++) { vec4 q = uRip[i]; if (q.z > 4.) continue; vec2 e = p - q.xy; float d = length(e) + 1e-4, c = .2 * q.z, w = .014 + .03 * q.z, g = exp(-pow((d - c) / w, 2.)) * q.w * exp(-q.z * 1.3), ph = 190. * (d - c); r += g * vec3(sin(ph), cos(ph) * 190. * e / d); }
  return r; }`;
export const TANK_VERT = `
uniform float uGlassZ, uLevel, uSide; varying vec2 vXp;
// Where a point under water appears to be, seen from the air through one flat face (Snell, solved per vertex).
// uSide: 0 front glass, 1 the surface from above, 2 right pane, 3 left pane
vec3 tankSee(vec3 p, out vec3 X){ vec3 c = cameraPosition, q = p; float G = uGlassZ, sg = uSide > 2.5 ? -1. : 1.; if (uSide > 1.5) { c = vec3(c.z, c.y, c.x * sg); q = vec3(p.z, p.y, p.x * sg); G = ${HX.toFixed(2)}; } else if (uSide > .5) { c = c.xzy; q = p.xzy; G = uLevel; }
  float h = c.z - G, d = G - q.z; X = cameraPosition; vXp = vec2(0.); if (d <= 1e-5 || h <= 1e-4 || p.y > uLevel + .0006) return p;
  vec2 e = q.xy - c.xy; float r = length(e); const float n = 1.333; vec3 x, a; float da = d / n; if (r < 1e-5) { x = vec3(q.xy, G); a = vec3(q.xy, G - da); } else {
  float s = r * h / (h + da); for (int i = 0; i < 4; i++) { float A = s * s + h * h, t = r - s, B = t * t + d * d, ia = 1. / sqrt(A), ib = 1. / sqrt(B); s -= (s * ia - n * t * ib) / (h * h * ia / A + n * d * d * ib / B); s = clamp(s, 0., r); }
  vec2 u = e / r; x = vec3(c.xy + u * s, G); a = vec3(c.xy + u * (s + s / h * da), G - da); } vXp = x.xy;
  if (uSide > 1.5) { X = vec3(x.z * sg, x.y, x.x); return vec3(a.z * sg, a.y, a.x); } if (uSide > .5) { X = x.xzy; return a.xzy; } X = x; return a; }`;
export const TANK_FRAG = `
varying vec2 vXp; uniform vec2 uClip; void paneClip(){ if (abs(vXp.x) > uClip.x || abs(vXp.y) > uClip.y) discard; }
uniform float uLevel, uCausK, uHaze; uniform sampler2D uCaus; uniform vec3 uAmbK, uAbs, uScat, uSunDir;
vec2 causUV(vec3 p){ float dep = max(uLevel - p.y, 0.); vec2 q = p.xz + uSunDir.xz * .75 * (dep - .0); return vec2(q.x / ${(HX * 2).toFixed(3)} + .5, q.y / ${(HZ * 2).toFixed(3)} + .5); }
// light that is left after the surface, the water above and the ripples
vec3 tankSun(vec3 p){ float dep = uLevel - p.y; if (dep < 0.) return vec3(1.); vec2 c = texture2D(uCaus, causUV(p)).rg; float k = mix(c.x, c.y, smoothstep(.14, .4, dep)); k = 1. + (k - 1.) * uCausK * smoothstep(0., .09, dep);
  float ends = smoothstep(.66, .42, abs(p.x)); return exp(-dep * uAbs * vec3(1.5, 1.2, 1.2)) * max(k, 0.) * mix(.45, 1., ends) * mix(1., .72, dep / .5); }
vec3 waterHaze(vec3 col, float path, float y){ if (path < 0.) return col; vec3 a = exp(-path * (uAbs + uHaze)); float g = .35 + .9 * exp(-max(uLevel - y, 0.) * 3.2); return col * a + uScat * g * (1. - exp(-path * (uHaze * 2.2 + .5))); }`;

export const NOISE3 = `
float nh(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(nh(i), nh(i + vec3(1,0,0)), f.x), mix(nh(i + vec3(0,1,0)), nh(i + vec3(1,1,0)), f.x), f.y), mix(mix(nh(i + vec3(0,0,1)), nh(i + vec3(1,0,1)), f.x), mix(nh(i + vec3(0,1,1)), nh(i + vec3(1,1,1)), f.x), f.y), f.z); }
vec3 bumpN(vec3 n, vec3 p, float h, float k){ vec3 dx = dFdx(p), dy = dFdy(p), a = cross(dy, n), b = cross(n, dx); float d = dot(dx, a); vec3 g = sign(d) * (dFdx(h) * a + dFdy(h) * b); float l = length(g); g *= min(1., abs(d) * 1.6 / max(k * l, 1e-12)); return normalize(abs(d) * n - k * g); }
float fb3(vec3 p){ return n3(p) * .55 + n3(p * 2.1 + 3.) * .28 + n3(p * 4.3 + 7.) * .17; }`;

// The lamp is a metre long and nine centimetres deep, so shadows are crisp where things touch and melt away with distance.
export const CFG = { taps: 12 };
const SHADOW = () => `
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
uniform vec2 uShA, uShB; float shD(sampler2D m, vec2 q){ return any(lessThan(q, vec2(0.))) || any(greaterThan(q, vec2(1.))) ? 1. : unpackRGBAToDepth(texture2D(m, q)); }
float tankShadow(sampler2D m, vec4 co){ vec3 p = co.xyz / co.w; if (p.z > 1.) return 1.; float z = p.z - .0008, dc = shD(m, p.xy), a0 = 6.2832 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))), c0 = step(z, dc), sb = (1. - c0) * dc, n = 1. - c0; for (int i = 0; i < 6; i++) { float r = sqrt((float(i) + .5) / 6.), a = a0 + float(i) * 2.399963; float d = shD(m, p.xy + uShA * cos(a) * r * .035 + uShB * sin(a) * r * .012); if (d < z) { sb += d; n++; } }
  if (n < .5) return 1.; float h = (z - sb / n) * 1.5, px = clamp(h * .42, .0009, .10), pz = clamp(h * .13, .0008, .035), s = 0.; for (int i = 0; i < ${CFG.taps}; i++) { float r = sqrt((float(i) + .5) / ${CFG.taps}.), a = a0 + 1.3 + float(i) * 2.399963; s += step(z, shD(m, p.xy + uShA * cos(a) * r * px + uShB * sin(a) * r * pz)); } return s / ${CFG.taps}.; }
#endif`;
const LIGHTS = () => { const c = THREE.ShaderChunk.lights_fragment_begin, i = c.indexOf('#if ( NUM_DIR_LIGHTS > 0 )'); return c.slice(0, i).replace('normalize( vViewPosition )', 'normalize( vWV )') + c.slice(i).replace(/getShadow\( directionalShadowMap[^;]*vDirectionalShadowCoord\[ i \] \)/, 'tankShadow( directionalShadowMap[ i ], vDirectionalShadowCoord[ i ] )').replace('RE_Direct( directLight, geometryPosition', 'directLight.color *= tankSun(vW); TANKSUN g_sun = directLight.color; g_sd = directLight.direction;\n\t\tRE_Direct( directLight, geometryPosition').replace('irradiance += getHemisphere', 'irradiance += getHemisphere'); };
// Makes any built-in material belong to the tank: refraction, caustics, haze, optional deformation and leaf glow.
// o: { key, vpars, vnormal, vert, fpars, color, normal (GLSL that edits world normal nw), rough, metal, after, trans }
export function tank(m, o = {}) {
  const uni = { ...U, ...(o.uniforms || {}) }; m.userData.u = uni; m.customProgramCacheKey = () => 'tank' + (o.key || '');
  m.onBeforeCompile = s => { Object.assign(s.uniforms, uni);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vW, vWN, vWV; varying float vPath; ${TANK_VERT}\n${o.vpars || ''}`).replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n${o.vnormal || ''}`).replace('#include <begin_vertex>', `#include <begin_vertex>\n${o.vert || ''}`)
      .replace('#include <project_vertex>', `vec4 mvPosition; { vec4 w = vec4(transformed, 1.); vec3 wn = objectNormal;
        #ifdef USE_INSTANCING
        w = instanceMatrix * w; mat3 imn = mat3(instanceMatrix); wn = imn * (wn / vec3(dot(imn[0], imn[0]), dot(imn[1], imn[1]), dot(imn[2], imn[2])));
        #endif
        w = modelMatrix * w; ${o.keep ? `w.xz = clamp(w.xz, vec2(-${HX - .002}, -${HZ - .002}), vec2(${HX - .002}, ${HZ - .003}));` : ''} vec3 X, ap = tankSee(w.xyz, X); vW = w.xyz; vWN = normalize(mat3(modelMatrix) * wn); vWV = mat3(viewMatrix) * (X - w.xyz); vPath = w.y > uLevel + .0006 ? -1. : length(X - w.xyz); mvPosition = viewMatrix * vec4(ap, 1.); gl_Position = projectionMatrix * mvPosition; }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW, vWN, vWV; varying float vPath; vec3 g_sun = vec3(0.), g_sd = vec3(0., 1., 0.), g_nw; float g_ao = 1., g_rough = 1., g_metal = 0.; ${TANK_FRAG}\n${o.fpars || ''}`)
      .replace('#include <map_fragment>', `paneClip();\n#include <map_fragment>\n g_nw = normalize(vWN) * (gl_FrontFacing ? 1. : -1.); g_rough = roughness; g_metal = metalness; ${o.color || ''}`)
      .replace('#include <shadowmap_pars_fragment>', '#include <shadowmap_pars_fragment>\n' + SHADOW()).replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(g_rough, .04, 1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = g_metal;')
      .replace('#include <normal_fragment_maps>', 'normal = normalize((viewMatrix * vec4(g_nw, 0.)).xyz);')
      .replace('#include <lights_physical_fragment>', o.wet ? '#include <lights_physical_fragment>' : THREE.ShaderChunk.lights_physical_fragment.replace(/vec3\( 0\.04 \)/g, 'vec3( .011 )').replace(/specularF90 = 1\.0/g, 'specularF90 = .35')).replace('#include <lights_fragment_begin>', LIGHTS().replace('TANKSUN', o.sun || '')).replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        { ${o.trans ? `float bk = dot(-normal, g_sd); reflectedLight.directDiffuse += g_sun * diffuseColor.rgb * diffuseColor.rgb * ${(o.trans).toFixed(2)} * (max(bk, 0.) + .22) * vec3(1.1, 1.15, .7);` : ''} ${o.lit || ''}
          vec3 lv = mix(.52, 1.15, smoothstep(0., .5, vW.y)) * uAmbK * g_ao; reflectedLight.indirectDiffuse *= lv; reflectedLight.indirectSpecular *= lv; reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3(.62, .47, .30) * uAmbK * .24 * exp(-max(vW.y - .03, 0.) * 7.) * max(0., .42 - g_nw.y * .6) * mix(.5, 1., g_ao); }`)
      .replace('#include <opaque_fragment>', `${o.after || ''}\n#include <opaque_fragment>\n gl_FragColor.rgb = waterHaze(gl_FragColor.rgb, vPath, vW.y);`); };
  return m;
}
// shadow material with the same bending as the picture
export function tankDepth(o = {}, side = THREE.DoubleSide) { const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side }); const uni = { ...U, ...(o.uniforms || {}) }; m.customProgramCacheKey = () => 'tankd' + (o.key || ''); m.onBeforeCompile = s => { Object.assign(s.uniforms, uni); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n#define SHADOWPASS\n${o.vpars || ''}`).replace('#include <begin_vertex>', `#include <begin_vertex>\n${o.vert || ''}`); if (o.dfrag) s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + (o.dpars || '')).replace('#include <map_fragment>', o.dfrag); }; return m; }



// ---------- caustics: a grid of light rays bent by the ripples, drawn where they land ----------
export class Caustics {
  constructor(q) { const w = [512, 768, 1024, 1536][q]; this.rt = new THREE.WebGLRenderTarget(w, w * HZ / HX | 0, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, depthBuffer: false });
    const g = new THREE.PlaneGeometry(HX * 2.24, HZ * 2.5, [90, 120, 150, 240][q], [38, 50, 63, 100][q]); this.m = [.22, .46].map((dep, i) => new THREE.ShaderMaterial({ uniforms: { ...U, dep: { value: dep } }, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, depthTest: false, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: `${WAVE} uniform float dep; varying vec2 a, b; void main(){ vec3 w = wave(position.xy); a = position.xy; vec2 q = position.xy - w.yz * dep * .25; b = q; vec2 L = vec2(${HX.toFixed(2)}, ${HZ.toFixed(2)}); q = clamp(q, -L * 1.2, L * 1.2); gl_Position = vec4(q / L, 0., 1.); }`,
      fragmentShader: `varying vec2 a, b; void main(){ float o = abs(dFdx(a.x) * dFdy(a.y) - dFdx(a.y) * dFdy(a.x)), n = abs(dFdx(b.x) * dFdy(b.y) - dFdx(b.y) * dFdy(b.x)); float k = min(o / max(n, o * .11), 9.); gl_FragColor = vec4(${i ? '0., k' : 'k, 0.'}, 0., 1.); }` }));
    this.mesh = new THREE.Mesh(g, this.m[0]); this.mesh.frustumCulled = false; this.sc = new THREE.Scene(); this.sc.add(this.mesh); this.cam = new THREE.Camera(); this.rt.texture.wrapS = this.rt.texture.wrapT = THREE.MirroredRepeatWrapping; U.uCaus.value = this.rt.texture; }
  render(r) { const ac = r.autoClear, cc = r.getClearColor(this._c ||= new THREE.Color()).clone(), ca = r.getClearAlpha(); r.setClearColor(0, 0); r.setRenderTarget(this.rt); r.autoClear = false; r.clear(); this.mesh.material = this.m[0]; this.rt.texture.generateMipmaps = false; r.render(this.sc, this.cam); this.rt.texture.generateMipmaps = true; this.mesh.material = this.m[1]; r.render(this.sc, this.cam); r.autoClear = ac; r.setClearColor(cc, ca); r.setRenderTarget(null); }
  dispose() { this.rt.dispose(); this.m.forEach(m => m.dispose()); this.mesh.geometry.dispose(); }
}

// ---------- mirrors: the side panes and the underside of the surface are total internal reflection ----------
export const MIRROR_LAYER = 1;
export class Mirrors {
  constructor(sim) { this.sim = sim; this.n = 0; this.list = ['top', 'left', 'right'].map(id => { const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: true, samples: sim.q >= 2 ? 2 : 0 }); const cam = new THREE.PerspectiveCamera(); cam.matrixAutoUpdate = false; cam.matrixWorldAutoUpdate = false; cam.layers.set(MIRROR_LAYER); if (id !== 'top') cam.layers.enable(2); return { id, rt, cam, S: new THREE.Matrix4(), m: new THREE.Matrix4(), tex: { value: rt.texture }, mu: null, mesh: null }; }); this.list.forEach(k => k.mu = { value: k.m }); this.b = new THREE.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1); this.v = V3(0, 0, 0); this.col = new THREE.Color(); }
  get(id) { return this.list.find(k => k.id === id); }
  one(k, r, scene, camera) { const q = this.sim.q, sc = (k.id === 'top' ? .6 : .72) * [.55, .8, 1, 1.2][q], w = Math.max(64, this.sim.post.w * sc | 0), h = Math.max(64, this.sim.post.h * sc | 0); if (k.rt.width !== w || k.rt.height !== h) k.rt.setSize(w, h);
    const lv = U.uLevel.value, S = k.S.identity(), F = (this._f ||= new THREE.Matrix4()).identity(), sg = k.id === 'left' ? -1 : 1, out = k.id !== 'top' && !this.above && camera.position.x * sg > HX + .012; if (k.out) k.out.visible = out; if (this.above && k.id === 'top') return; if (out) { /* seen from outside: no mirroring */ } else if (k.id === 'top') { S.elements[5] = -1; S.elements[13] = 2 * lv; F.makeScale(1, -1, 1); } else { S.elements[0] = -1; S.elements[12] = k.id === 'left' ? -2 * HX : 2 * HX; F.makeScale(-1, 1, 1); }
    const c = k.cam; c.matrixWorld.copy(S).multiply(camera.matrixWorld).multiply(F); c.matrixWorldInverse.copy(c.matrixWorld).invert(); c.matrix.copy(c.matrixWorld); c.near = camera.near; c.far = camera.far; c.projectionMatrix.copy(camera.projectionMatrix); c.projectionMatrixInverse.copy(camera.projectionMatrixInverse); k.m.copy(this.b).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse).multiply(S);
    // only draw the part of the picture where this pane shows
    let x0 = 1, x1 = 0, y0 = 1, y1 = 0; const v = this.v, zb = HZ - (2 * HZ) / 1.333 * .72; for (let i = 0; i < 8; i++) { const sx = i & 1 ? 1 : -1; if (k.id === 'top') v.set(sx * HX * 1.02, lv + (i & 4 ? .012 : -.012), i & 2 ? HZ : zb); else if (this.above) { x0 = y0 = 0; x1 = y1 = 1; break; } else v.set(sg * (HX + (out ? .01 : 0)), i & 4 ? 0 : lv, i & 2 ? HZ : out ? -HZ : zb); v.applyMatrix4(k.m); if (v.z > 1 || v.z < 0) { x0 = y0 = 0; x1 = y1 = 1; break; } x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
    const pad = k.id === 'top' ? .06 : .015; x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(1, x1 + pad); y1 = Math.min(1, y1 + pad); if (x1 <= x0 || y1 <= y0) return; k.rt.scissorTest = true; k.rt.scissor.set(x0 * w | 0, y0 * h | 0, Math.ceil((x1 - x0) * w), Math.ceil((y1 - y0) * h));
    const su = r.shadowMap.autoUpdate, bg = scene.background; scene.background = null; r.shadowMap.autoUpdate = false; k.mesh.visible = false; r.getClearColor(this.col); const ca = r.getClearAlpha(); r.setClearColor(this.deep || 0x030606, 1); if (out) { U.uSide.value = sg > 0 ? 2 : 3; U.uClip.value.set(HZ, 9); } else U.uClip.value.set(99, 99); r.setRenderTarget(k.rt); r.clear(); r.render(scene, c); r.setRenderTarget(null); r.setClearColor(this.col, ca); if (out) U.uSide.value = 0; U.uClip.value.set(HX, this.above ? HZ : 9); k.mesh.visible = !out; r.shadowMap.autoUpdate = su; scene.background = bg; }
  render(r, scene, camera) { const now = this.list.find(k => k.out && k.out.visible !== (!this.above && camera.position.x * (k.id === 'left' ? -1 : 1) > HX + .012)); this.one(now || this.list[this.n++ % 3], r, scene, camera); /* one mirror a frame, so no frame costs more than another */ }
  dispose() { this.list.forEach(k => k.rt.dispose()); }
}

const VERT_OUT = `varying vec3 vP, vA; varying vec3 vX; ${TANK_VERT} void main(){ vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; vec3 X; vA = tankSee(w.xyz, X); vX = X; gl_Position = projectionMatrix * viewMatrix * vec4(vA, 1.); }`;

// Underside of the surface (seen from inside the water) and side panes
export function buildSurfaces(scene, mir) {
  const top = mir.get('top'), g = new THREE.PlaneGeometry(HX * 2, HZ * 2, 48, 24).rotateX(Math.PI / 2);
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...U, tR: top.tex, mR: top.mu, uBar: { value: new THREE.Color(20, 22, 24) }, uSky: { value: new THREE.Color(.01, .012, .016) } }, vertexShader: VERT_OUT,
    fragmentShader: `varying vec3 vP, vA, vX; uniform sampler2D tR; uniform mat4 mR; uniform vec3 uBar, uSky; ${TANK_FRAG} ${WAVE}
      void main(){ paneClip(); vec3 w = wave(vP.xz); vec3 n = normalize(vec3(-w.y, 1., -w.z)); vec3 D = normalize(vP - vX); float path = length(vP - vX);
        vec4 q = mR * vec4(vA, 1.); float vd = distance(cameraPosition, vA); vec2 uv = q.xy / q.w; float gl = max(abs(D.y), .06); float rs = smoothstep(0., .05, ${HZ.toFixed(3)} - vP.z + .004); vec2 wo = vec2(w.y, w.z * .6) / vd * rs; vec3 r = vec3(0.); for (int i = 0; i < 6; i++) { float k = float(i) - 2.5; vec2 o = uv + wo * (.155 + k * .017) + vec2(.0009 * k, .0021 * k) * rs; r += texture2D(tR, clamp(o, .001, .999)).rgb; } r = max(r / 6., vec3(0.)); r = mix(r, vec3(dot(r, vec3(.3, .5, .2))) * vec3(.85, 1., .92), .16);
        // light through the surface: only steeper than the critical angle
        float ci = clamp(dot(D, n), 0., 1.), s2 = 1.777 * (1. - ci * ci); vec3 tr = vec3(0.); float F = 1.; if (s2 < 1.) { float ct = sqrt(1. - s2), a = (1.333 * ci - ct) / (1.333 * ci + ct), b = (1.333 * ct - ci) / (1.333 * ct + ci); F = clamp(.5 * (a * a + b * b), 0., 1.);
          vec3 T = refract(D, -n, 1.333); vec3 h = vP + T * ((.655 - vP.y) / max(T.y, .02)); float bar = smoothstep(.56, .53, abs(h.x)) * smoothstep(.052, .036, abs(h.z - .05)); tr = mix(uSky, uBar, bar); }
        vec3 c = r * F * vec3(.80, .88, .86) + tr * (1. - F); c = waterHaze(c, path, vP.y); gl_FragColor = vec4(c, 1.); }` });
  const s = new THREE.Mesh(g, m); s.position.y = FULL; s.frustumCulled = false; s.layers.enable(MIRROR_LAYER); scene.add(s); top.mesh = s;
  const out = { surface: s, sides: [] };
  for (const id of ['left', 'right']) { const k = mir.get(id), sg = id === 'left' ? 1 : -1, gg = new THREE.PlaneGeometry(HZ * 2, 1, 20, 16).rotateY(sg * Math.PI / 2).translate(0, .5, 0);
    const mm = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...U, tR: k.tex, mR: k.mu, uAlg: { value: 0 } }, vertexShader: VERT_OUT, fragmentShader: `varying vec3 vP, vA, vX; uniform sampler2D tR; uniform mat4 mR; uniform float uAlg; ${TANK_FRAG} ${NOISE3}
      void main(){ paneClip(); vec4 q = mR * vec4(vA, 1.); vec3 r = max(texture2D(tR, clamp(q.xy / q.w, .001, .999)).rgb, vec3(0.)); vec3 sun = tankSun(vP); float al = smoothstep(.75 - uAlg * .7, 1.1 - uAlg * .5, fb3(vP * 60.) * .8 + fb3(vP * 14.) * .5); vec3 c = r * vec3(.86, .93, .9);
        c = mix(c, vec3(.05, .085, .02) * (.4 + sun), al * min(1., uAlg * 1.6) * .8); float sil = smoothstep(.0035, .001, ${HZ.toFixed(3)} - vP.z) + smoothstep(.0035, .001, vP.z + ${HZ.toFixed(3)}); c = mix(c, c * .3 + vec3(.01, .014, .013), sil * .8); gl_FragColor = vec4(waterHaze(c, length(vP - vX), vP.y), 1.); }` });
    const p = new THREE.Mesh(gg, mm); p.position.x = -sg * HX; p.scale.y = FULL; p.frustumCulled = false; p.layers.enable(MIRROR_LAYER); scene.add(p); k.mesh = p; out.sides.push(p);
    const om = new THREE.ShaderMaterial({ uniforms: { ...U, tR: k.tex, mR: k.mu, uRoom: { value: new THREE.Color(.05, .04, .03) } }, vertexShader: 'varying vec3 vP; void main(){ vP = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }', fragmentShader: `varying vec3 vP; uniform sampler2D tR; uniform mat4 mR; uniform vec3 uRoom; uniform float uLevel; void main(){ vec4 q = mR * vec4(vP, 1.); vec3 c = texture2D(tR, clamp(q.xy / q.w, .001, .999)).rgb; vec3 V = normalize(vP - cameraPosition); float k = abs(V.x), F = .08 + .92 * pow(1. - k, 5.); c = c * vec3(.86, .95, .91) * (1. - F) + uRoom * F; float e = smoothstep(.0035, .001, ${HZ.toFixed(3)} - abs(vP.z)); c = mix(c, c * .25 + vec3(.004, .010, .008), e * .85); gl_FragColor = vec4(max(c, vec3(0.)), 1.); }` });
    const oq = new THREE.Mesh(new THREE.PlaneGeometry(HZ * 2, 1).rotateY(-sg * Math.PI / 2).translate(0, .5, 0), om); oq.position.x = -sg * (HX + .0101); oq.scale.y = FULL; oq.visible = false; oq.frustumCulled = false; scene.add(oq); k.out = oq; (out.outs ||= []).push(oq); }
  // the surface seen from above: lamp and room mirrored on the ripples, clear water below
  const tm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { ...U, uBar: m.uniforms.uBar, uRoomC: { value: new THREE.Color(.03, .026, .022) } }, vertexShader: 'varying vec3 vP; void main(){ vP = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }', fragmentShader: `varying vec3 vP; uniform vec3 uBar, uRoomC; ${WAVE} void main(){ vec3 w = wave(vP.xz); vec3 n = normalize(vec3(-w.y, 1., -w.z)), V = normalize(vP - cameraPosition), R = reflect(V, n); float c = clamp(dot(-V, n), 0., 1.), F = .02 + .98 * pow(1. - c, 5.); vec3 h = vP + R * ((.655 - vP.y) / max(R.y, .05)); float bar = smoothstep(.56, .50, abs(h.x)) * smoothstep(.055, .03, abs(h.z + .20)); vec3 col = (uRoomC * (.6 + .8 * R.z) + uBar * bar * .55) * F * step(0., R.y); gl_FragColor = vec4(col, F); }` });
  const tq = new THREE.Mesh(new THREE.PlaneGeometry(HX * 2, HZ * 2).rotateX(-Math.PI / 2), tm); tq.visible = false; tq.renderOrder = 9; tq.frustumCulled = false; scene.add(tq); out.topSkin = tq;
  out.view = above => { tq.visible = above; s.visible = !above; mir.above = above; U.uSide.value = above ? 1 : 0; U.uClip.value.set(HX, above ? HZ : 9); };
  out.setLevel = y => { s.position.y = tq.position.y = y; out.sides.forEach(p => p.scale.y = y); out.outs.forEach(p => p.scale.y = y); }; return out;
}

// ---------- light shafts: slices of lit water, broken up by ripples and by the real shadow map ----------
export function buildShafts(scene, light, q) {
  const n = [4, 7, 11, 16][q], P = [], I = [], NX = 16, NY = 6; for (let k = 0; k < n; k++) { const z = HZ - .02 - (k + .5) / n * (HZ * 2 - .03), o = P.length / 3; for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) P.push(-HX + i / NX * HX * 2, j / NY, z); for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = o + j * (NX + 1) + i; I.push(a, a + 1, a + NX + 1, a + 1, a + NX + 2, a + NX + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I);
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { ...U, tShadow: { value: null }, mS: { value: light.shadow.matrix }, uK: { value: .06 / n * 10 }, uCol: { value: new THREE.Color(1, 1, 1) } }, vertexShader: VERT_OUT.replace('position, 1.', 'position.x, position.y * uLevel, position.z, 1.'),
    fragmentShader: `varying vec3 vP, vA, vX; uniform sampler2D tShadow; uniform mat4 mS; uniform float uK; uniform vec3 uCol; ${TANK_FRAG} uniform float uT;
      void main(){ paneClip(); float dep = uLevel - vP.y; vec2 uv = causUV(vP); uv.x -= vP.x * dep * .16; vec2 c = textureLod(uCaus, uv, 3.2).rg * .6 + textureLod(uCaus, uv * .5 + .2, 3.).rg * .4; float k = mix(c.x, c.y, smoothstep(.05, .45, dep)); k = pow(clamp(k * .62, 0., 3.), 2.2);
        vec4 s = mS * vec4(vP, 1.); float d = dot(texture2D(tShadow, s.xy), vec4(1., 1./256., 1./65536., 1./16777216.) * (255./256.)); float sh = s.x < 0. || s.x > 1. || s.y < 0. || s.y > 1. ? 1. : step(s.z - .002, d);
        float e = smoothstep(.6, .52, abs(vP.x)) * exp(-dep * 2.4) * smoothstep(0., .02, dep); gl_FragColor = vec4(uCol * k * sh * e * uK * exp(-length(vP - vX) * .8), 0.); }` });
  const s = new THREE.Mesh(g, m); s.frustumCulled = false; s.renderOrder = 4; scene.add(s); return s;
}
