// SimPack - photo-scanned materials: loaders, untiled ground, wet surfaces, wind.
// Produced by Jack Orville Rose Jr
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';

export const NOISE_GLSL = `
float sp_h(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float sp_n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(sp_h(i), sp_h(i + vec2(1., 0.)), f.x), mix(sp_h(i + vec2(0., 1.)), sp_h(i + 1.), f.x), f.y); }
float sp_fbm(vec2 p){ return sp_n(p) * .5 + sp_n(p * 2.03 + 7.1) * .27 + sp_n(p * 4.1 + 3.3) * .15 + sp_n(p * 8.3) * .08; }`;

export class Assets {
  constructor(renderer, base = './assets/') { this.r = renderer; this.base = base; this.cache = new Map(); this.manager = new THREE.LoadingManager(); this.done = 0; this.total = 0; this.onProgress = () => {}; this.aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy()); this.gltf = new GLTFLoader(this.manager); this.disposables = []; }
  _track(p) { this.total++; const f = () => { this.done++; this.onProgress(this.done, this.total); }; p.then(f, f); return p; }
  _once(k, f) { if (!this.cache.has(k)) this.cache.set(k, this._track(f())); return this.cache.get(k); }
  // Any image under assets/. srgb for colour pictures.
  tex(path, { srgb = false, repeat = true } = {}) { return this._once('t' + path + srgb, () => new THREE.TextureLoader().loadAsync(this.base + path).then(t => { if (srgb) t.colorSpace = THREE.SRGBColorSpace; if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = this.aniso; this.disposables.push(t); return t; })); }
  async maps(name) { const [col, nor, arm] = await Promise.all([this.tex(`tex/${name}_col.jpg`, { srgb: true }), this.tex(`tex/${name}_nor.jpg`), this.tex(`tex/${name}_arm.jpg`)]); return { col, nor, arm }; }
  // UV-mapped PBR material. repeat [u,v]; other options go to MeshPhysicalMaterial / MeshStandardMaterial
  async pbr(name, { repeat = [1, 1], normal = 1, physical = false, ...o } = {}) { const m = await this.maps(name), c = t => { const x = t.clone(); x.repeat.set(repeat[0], repeat[1]); x.needsUpdate = true; this.disposables.push(x); return x; }, arm = c(m.arm); const M = new (physical ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial)({ map: c(m.col), normalMap: c(m.nor), aoMap: arm, roughnessMap: arm, metalnessMap: arm, roughness: 1, metalness: 1, ...o }); M.normalScale.setScalar(normal); return M; }
  // Sky photo. returns { map, env } : map for scene.background, env for scene.environment
  hdr(name) { return this._once('h' + name, () => new HDRLoader().loadAsync(`${this.base}hdr/${name}.hdr`).then(t => { t.mapping = THREE.EquirectangularReflectionMapping; const g = new THREE.PMREMGenerator(this.r), env = g.fromEquirectangular(t).texture; g.dispose(); this.disposables.push(t, env); return { map: t, env }; })); }
  // Light the world from any scene you build (sky dome + lamps): returns an env texture. Call again when the light changes a lot.
  envFrom(scene, sigma = .02, near = .1, far = 400) { const g = new THREE.PMREMGenerator(this.r), t = g.fromScene(scene, sigma, near, far); g.dispose(); this.disposables.push(t); return t.texture; }
  model(name) { return this._once('m' + name, () => this.gltf.loadAsync(`${this.base}models/${name}.glb`).then(g => { g.scene.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; for (const m of [].concat(o.material)) for (const k in m) if (m[k]?.isTexture) m[k].anisotropy = this.aniso; } }); return g; })); }
  dispose() { this.disposables.forEach(d => d.dispose?.()); this.cache.clear(); }
}

// Ground that never looks tiled. World-space mapping on XZ, two blended samples, big-scale tone changes, live wetness and puddles.
// opts: { scale: tiles per metre, macro: 0..1 tone variation, wet, puddles, puddleScale, tint, normal, uniforms, extra: GLSL run with vec3 col, float rough, vec3 nw (world normal), float ao, vec3 vW }
export async function groundMaterial(assets, name, { scale = .35, macro = .5, wet = 0, puddles = 0, puddleScale = .12, tint = 0xffffff, normal = 1, uniforms = {}, extra = '', pars = '', reflection = null, ...o } = {}) {
  const t = await assets.maps(name), u = { tCol: { value: t.col }, tNor: { value: t.nor }, tArm: { value: t.arm }, uScale: { value: scale }, uMacro: { value: macro }, uWet: { value: wet }, uPud: { value: puddles }, uPudS: { value: puddleScale }, uNor: { value: normal }, uTime: { value: 0 }, ...(reflection ? reflection.uniforms : {}), ...uniforms };
  const m = new THREE.MeshStandardMaterial({ color: tint, roughness: 1, metalness: 0, ...o }); m.userData.u = u; m.customProgramCacheKey = () => 'ground' + !!reflection + extra + pars;
  m.onBeforeCompile = s => { Object.assign(s.uniforms, u); worldPos(s);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vW; uniform sampler2D tCol, tNor, tArm; uniform float uScale, uMacro, uWet, uPud, uPudS, uNor, uTime; vec3 g_nw; float g_rough, g_ao, g_pud; ${NOISE_GLSL} ${reflection ? 'uniform sampler2D tRefl; uniform mat4 uReflM; uniform float uReflK;' : ''} ${pars}`)
      .replace('#include <map_fragment>', `{ vec2 a = vW.xz * uScale, b = mat2(.8, -.6, .6, .8) * a * .71 + .37; float k = smoothstep(.38, .62, sp_n(a * .55) * .7 + sp_n(a * 2.3) * .3);
        vec3 col = mix(texture2D(tCol, a).rgb, texture2D(tCol, b).rgb, k); vec3 na = texture2D(tNor, a).xyz * 2. - 1., nb = texture2D(tNor, b).xyz * 2. - 1.; nb.xy = mat2(.8, .6, -.6, .8) * nb.xy; vec3 nt = normalize(mix(na, nb, k)); vec3 arm = mix(texture2D(tArm, a).rgb, texture2D(tArm, b).rgb, k);
        float mac = sp_fbm(vW.xz * .09); col *= mix(1., mix(.62, 1.32, mac), uMacro); float rough = arm.g; g_ao = arm.r; vec3 gn = normalize(vWN); vec3 nw = normalize(gn + vec3(nt.x, 0., nt.y) * uNor / max(nt.z, .3));
        float pud = 0.; if (uPud > 0.) { float w = sp_fbm(vW.xz * uPudS + 11.) + (arm.r - .5) * .06; pud = smoothstep(1. - uPud - .02, 1. - uPud + .05, w) * step(.9, gn.y); } g_pud = pud;
        float ww = max(uWet, pud); col *= mix(1., .48, ww * smoothstep(.05, .7, rough)); rough = mix(rough, mix(.42, .16, uWet), uWet * .85); rough = mix(rough, .035, pud); nw = normalize(mix(nw, gn, max(pud * .97, uWet * .25)));
        ${extra}
        diffuseColor.rgb *= col; g_nw = nw; g_rough = rough; }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(g_rough, .03, 1.);').replace('#include <normal_fragment_maps>', 'normal = normalize((viewMatrix * vec4(g_nw, 0.)).xyz);')
      .replace('#include <aomap_fragment>', reflection ? '#include <aomap_fragment>' : 'reflectedLight.indirectDiffuse *= g_ao; reflectedLight.indirectSpecular *= mix(g_ao, 1., g_pud);')
      .replace('varying vec3 vW;', 'varying vec3 vW; varying vec3 vWN;');
    if (reflection) s.fragmentShader = s.fragmentShader.replace('#include <aomap_fragment>', `{ float rk = smoothstep(.62, .12, roughnessFactor) * uReflK * smoothstep(.8, .98, vWN.y); reflectedLight.indirectDiffuse *= g_ao; reflectedLight.indirectSpecular *= mix(g_ao, 1., g_pud) * (1. - rk);
        vec4 rc = uReflM * vec4(vW, 1.); vec2 ruv = rc.xy / rc.w + (g_nw.xz - vWN.xz) * vec2(.05, .16); float lod = clamp(roughnessFactor * 9. - .2, 0., 6.); vec3 rf = textureLod(tRefl, ruv, lod).rgb; if (lod > .6) { float st = .012 * lod; rf = rf * .28 + textureLod(tRefl, ruv + vec2(0., st), lod).rgb * .24 + textureLod(tRefl, ruv - vec2(0., st), lod).rgb * .24 + textureLod(tRefl, ruv + vec2(0., st * 2.2), lod + .5).rgb * .12 + textureLod(tRefl, ruv - vec2(0., st * 2.2), lod + .5).rgb * .12; }
        float ct = clamp(dot(normalize(cameraPosition - vW), g_nw), 0., 1.); float fr = .025 + .975 * pow(1. - ct, 5.); reflectedLight.indirectSpecular += min(rf, vec3(40.)) * fr * rk; }`);
    m.userData.shader = s; };
  return m;
}
// adds vW (world position) and vWN (world normal) varyings to any built-in material; instancing aware
export function worldPos(s) { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; varying vec3 vWN;').replace('#include <project_vertex>', `#include <project_vertex>
  { vec4 w = vec4(transformed, 1.); vec3 n = objectNormal; 
  #ifdef USE_INSTANCING
  w = instanceMatrix * w; n = mat3(instanceMatrix) * n;
  #endif
  vW = (modelMatrix * w).xyz; vWN = normalize(mat3(modelMatrix) * n); }`); }
// Sway for leaves, grass, plants. amount in metres at height h. windU is a shared { value: seconds }
export function sway(material, windU, { amount = .08, speed = 1.2, height = 1, freq = .6 } = {}) { const prev = material.onBeforeCompile; material.onBeforeCompile = (s, r) => { prev?.call(material, s, r); s.uniforms.uWind = windU; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWind;').replace('#include <begin_vertex>', `#include <begin_vertex>
  { vec4 wp0 = modelMatrix * 
  #ifdef USE_INSTANCING
  instanceMatrix * 
  #endif
  vec4(transformed, 1.); float hk = clamp(transformed.y / ${height.toFixed(3)}, 0., 1.5); hk *= hk; float ph = dot(wp0.xz, vec2(${freq.toFixed(3)}, ${(freq * .8).toFixed(3)})); transformed.x += (sin(uWind * ${speed.toFixed(3)} + ph) + .5 * sin(uWind * ${(speed * 2.7).toFixed(3)} + ph * 2.3)) * ${amount.toFixed(4)} * hk; transformed.z += cos(uWind * ${(speed * .8).toFixed(3)} + ph * 1.3) * ${(amount * .7).toFixed(4)} * hk; }`); }; material.customProgramCacheKey = () => 'sway' + amount + speed + height + freq + (material.name || material.uuid); return material; }
// Soft round / streak sprites drawn once in code: 'soft', 'spark', 'smoke', 'ring'
export function sprite(kind = 'soft', n = 128) { const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), m = n / 2; if (kind === 'smoke') { for (let i = 0; i < 46; i++) { const a = Math.random() * 6.28, r = Math.random() ** .7 * m * .55, x = m + Math.cos(a) * r, y = m + Math.sin(a) * r, s = m * (.18 + Math.random() * .3), q = g.createRadialGradient(x, y, 0, x, y, s); q.addColorStop(0, 'rgba(255,255,255,.13)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, n, n); } } else { const q = g.createRadialGradient(m, m, 0, m, m, m); if (kind === 'ring') { q.addColorStop(.72, 'rgba(255,255,255,0)'); q.addColorStop(.84, 'rgba(255,255,255,.9)'); q.addColorStop(.95, 'rgba(255,255,255,0)'); } else { q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(kind === 'spark' ? .12 : .3, `rgba(255,255,255,${kind === 'spark' ? .7 : .45})`); q.addColorStop(1, 'rgba(255,255,255,0)'); } g.fillStyle = q; g.fillRect(0, 0, n, n); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
