// Garbage Truck - one material and one mesh builder for almost everything, so whole blocks draw in one call.
// Produced by Jack Orville Rose Jr
import * as THREE from 'three';
import { NOISE_GLSL, worldPos } from '../../core/materials.js';

export const LAYERS = ['flat', 'planks', 'brick', 'plaster', 'slate_roof', 'concrete', 'wood', 'asphalt', 'paving', 'lawn', 'gravel', 'bark', 'metal_worn', 'shingle', 'refuse', 'litter'];
const L = Object.fromEntries(LAYERS.map((n, i) => [n, i])), OWN = new Set(['lawn', 'shingle', 'refuse', 'litter']);
export const MAXLAMP = 18;
// s: picture repeats per metre. r: roughness. m: metal. k: 1 keeps the photo colour, 0 keeps only its light and dark so paint can be any colour
export const M = {
  paint: { l: L.flat, s: 1, r: .55, m: 0, k: 0 }, gloss: { l: L.flat, s: 1, r: .24, m: 0, k: 0 }, plastic: { l: L.plaster, s: 1.4, r: .5, m: 0, k: 0 }, rubber: { l: L.plaster, s: 3, r: .82, m: 0, k: 0 },
  siding: { l: L.planks, s: 2.1, su: .21, r: .72, m: 0, k: 0 }, planks: { l: L.planks, s: 1.4, r: .85, m: 0, k: 1 }, brick: { l: L.brick, s: 1.18, r: .92, m: 0, k: 1 }, brickP: { l: L.brick, s: 1.18, r: .72, m: 0, k: 0 }, plaster: { l: L.plaster, s: .34, r: .9, m: 0, k: 0 },
  slate: { l: L.slate_roof, s: .8, r: .62, m: 0, k: .8 }, shingle: { l: L.shingle, s: .62, r: .92, m: 0, k: 1 }, concrete: { l: L.concrete, s: .42, r: .9, m: 0, k: .6 }, wood: { l: L.wood, s: .9, r: .6, m: 0, k: 0 }, woodRaw: { l: L.wood, s: .8, r: .9, m: 0, k: 0, rot: 1 }, bark: { l: L.bark, s: .8, r: .92, m: 0, k: .55 },
  cabin: { l: L.flat, s: 1, r: .62, m: -1, k: 0 }, seat: { l: L.plaster, s: 3, r: .8, m: -1, k: 0 }, steel: { l: L.metal_worn, s: .9, r: .42, m: .9, k: 0 }, castiron: { l: L.concrete, s: 1.5, r: .62, m: .55, k: 0 }, chrome: { l: L.flat, s: 1, r: .08, m: 1, k: 0 }, glass: { l: L.flat, s: 1, r: .04, m: 0, k: 0 }, refuse: { l: L.refuse, s: .34, r: .7, m: 0, k: 1 }, lawn: { l: L.lawn, s: .62, r: .9, m: 0, k: 1 }
};
// emissive groups: which switch each glowing part listens to
export const G = { always: 0, lamp: 1, porch: 2, head: 3, tail: 4, brake: 5, reverse: 6, beacon: 7, work: 8, hazard: 9, yard: 10, carHead: 11 };

export async function loadKit(sim) {
  const n = sim.q >= 2 ? 1024 : 512, N = LAYERS.length, A = new Uint8Array(n * n * 4 * N), B = new Uint8Array(n * n * 4 * N), avg = new Float32Array(N), c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d', { willReadFrequently: true });
  const get = async url => { const im = new Image(); im.src = url; await im.decode(); g.drawImage(im, 0, 0, n, n); return g.getImageData(0, 0, n, n).data; };
  const jobs = LAYERS.map((name, i) => sim.assets._track((async () => { const off = i * n * n * 4;
    if (name === 'flat') { for (let k = 0; k < n * n * 4; k += 4) { A[off + k] = A[off + k + 1] = A[off + k + 2] = 214; A[off + k + 3] = 236; B[off + k] = B[off + k + 1] = 128; B[off + k + 2] = 255; } avg[i] = (214 / 255) ** 2.2; return; }
    const p = OWN.has(name) ? 'games/garbage/tex/' : 'assets/tex/'; const col = await get(`${p}${name}_col.jpg`); let s = 0; for (let k = 0; k < col.length; k += 4) { A[off + k] = col[k]; A[off + k + 1] = col[k + 1]; A[off + k + 2] = col[k + 2]; s += ((col[k] * .3 + col[k + 1] * .59 + col[k + 2] * .11) / 255) ** 2.2; } avg[i] = s / (n * n);
    const arm = await get(`${p}${name}_arm.jpg`); for (let k = 0; k < arm.length; k += 4) { A[off + k + 3] = arm[k + 1]; B[off + k + 2] = arm[k]; } const nor = await get(`${p}${name}_nor.jpg`); for (let k = 0; k < nor.length; k += 4) { B[off + k] = nor[k]; B[off + k + 1] = nor[k + 1]; B[off + k + 3] = 255; } })()));
  await Promise.all(jobs);
  const mk = d => { const t = new THREE.DataArrayTexture(d, n, n, N); t.format = THREE.RGBAFormat; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = sim.q >= 2 ? 8 : 2; t.needsUpdate = true; return t; };
  const U = { tA: { value: mk(A) }, tB: { value: mk(B) }, uAvg: { value: avg }, uEk: { value: new Float32Array(16).fill(1) }, uLampP: { value: Array.from({ length: MAXLAMP }, () => new THREE.Vector4(0, -999, 0, 0)) }, uLampC: { value: Array.from({ length: MAXLAMP }, () => new THREE.Vector4()) }, uNLamp: { value: 0 }, uWet: { value: .55 }, uWind: { value: 0 }, uHour: { value: 4.75 }, uTruck: { value: new THREE.Matrix4() }, uTime: { value: 0 }, uSee: { value: new THREE.Vector4(0, -999, 0, 0) }, uCab: { value: 0 } };
  return { U, dispose() { U.tA.value.dispose(); U.tB.value.dispose(); } };
}

// Lamps that are too far for a real light still light the ground, houses and leaves with the same formula.
const LAMP_PARS = `uniform vec4 uLampP[${MAXLAMP}], uLampC[${MAXLAMP}]; uniform int uNLamp;
vec3 farLamps(vec3 P, vec3 N, vec3 V, float rough, float wrap, out vec3 spec){ vec3 S = vec3(0.); spec = vec3(0.); float a2 = max(rough * rough, .004); a2 *= a2;
  for (int i = 0; i < uNLamp; i++) { vec3 v = uLampP[i].xyz - P; float d2 = dot(v, v); if (d2 > 1500.) continue; float inv = inversesqrt(d2); vec3 l = v * inv; float nl = clamp((dot(N, l) + wrap) / (1. + wrap), 0., 1.); if (nl <= 0.) continue;
    float w = d2 / 1450.; w = clamp(1. - w * w, 0., 1.); float k = uLampP[i].w * w * w / max(d2, .5); if (uLampC[i].w > .5) k *= smoothstep(.3, .92, l.y); S += uLampC[i].rgb * (k * nl);
    vec3 h = normalize(l + V); float nh = max(dot(N, h), 0.), f = nh * nh * (a2 - 1.) + 1., D = a2 / (3.1416 * f * f); spec += uLampC[i].rgb * (k * nl * min(D, 400.) * (.04 + .96 * pow(1. - max(dot(h, V), 0.), 5.)) * .25 / max(max(nl, dot(N, V)), .08)); }
  return S; }`;
const HORIZON = `
{ vec3 hr = inverseTransformDirection(reflect(-geometryViewDir, geometryNormal), viewMatrix); float az = atan(hr.z, hr.x), hz = .16 + .1 * sp_n(vec2(az * 2.2, vW.x * .03)) + .13 * sp_n(vec2(az * 6.5 + 9., vW.z * .03)) + .035 * sp_n(vec2(az * 40., hr.y * 30.)); float sharp = mix(.012, .5, roughnessFactor); radiance *= mix(.16, 1., smoothstep(hz - sharp, hz + sharp, hr.y + step(hr.y, -.02) * (.0))) ; }`;
const LAMP_USE = wrap => `{ vec3 lwn = inverseTransformDirection(normal, viewMatrix), lsp; vec3 le = farLamps(vW, lwn, normalize(cameraPosition - vW), roughnessFactor, ${wrap}, lsp); reflectedLight.directDiffuse += le * RECIPROCAL_PI * material.diffuseColor; reflectedLight.directSpecular += lsp; }`;
const KIT_PARS = `precision highp sampler2DArray; varying vec3 vW, vWN; varying vec2 vU; varying vec4 vK; varying float vE; uniform sampler2DArray tA, tB; uniform float uAvg[${LAYERS.length}], uWet, uTime, uCab; float g_rough, g_metal; vec3 g_nt; ${NOISE_GLSL}`;
const VPARS = `attribute vec4 aK; attribute float aE; varying vec4 vK; varying float vE; varying vec2 vU; uniform float uEk[16];`;
const VCODE = `vU = uv; vK = aK; { float eg = floor(aE / 100.); vE = (aE - eg * 100.) * uEk[int(eg)]; }
  #ifdef USE_INSTANCING_COLOR
  if (aK.w > 1.5) vColor.rgb = color.rgb;
  #endif
  if (aK.w > 1.5) vK.w -= 2.;`;

// kind: 'world' (houses, props), 'truck' (adds road dirt), 'limb' (people and animals that walk)
export function kitMaterial(kit, { kind = 'world', side = THREE.FrontSide, ...o } = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, side, ...o }); m.customProgramCacheKey = () => 'gkit' + kind; if (kind === 'truck') m.defines.TRUCK = 1; if (kind === 'limb') m.defines.LIMB = 1;
  m.onBeforeCompile = s => { Object.assign(s.uniforms, kit.U); worldPos(s);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${VPARS}
      #ifdef TRUCK
      uniform mat4 uTruck; varying vec3 vT;
      #endif
      #ifdef LIMB
      attribute vec4 aLimb; attribute vec4 aGait; ${LIMB_FN}
      #endif`).replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
      #ifdef LIMB
      objectNormal = limbRot(objectNormal, aLimb, aGait);
      #endif`).replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef LIMB
      transformed = limbPos(transformed, aLimb, aGait);
      #endif`).replace('#include <color_vertex>', '#include <color_vertex>\n' + VCODE).replace(/#include <project_vertex>/, `#include <project_vertex>`).replace(/\}\s*$/, `
      #ifdef TRUCK
      vT = (uTruck * vec4(vW, 1.)).xyz;
      #endif
      }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${KIT_PARS}\n${LAMP_PARS}
      #ifdef TRUCK
      varying vec3 vT;
      #endif`)
      .replace('#include <map_fragment>', `{ int li = int(vK.x + .5); vec4 A = texture(tA, vec3(vU, float(li))), B = texture(tB, vec3(vU, float(li))); vec3 al = pow(A.rgb, vec3(2.2)); float lum = dot(al, vec3(.3, .59, .11)) / uAvg[li]; vec3 col = mix(vec3(clamp(lum, .25, 1.7)), al, vK.w);
        g_nt = B.xyz * 2. - 1.; g_nt.xy *= li == 0 ? 0. : 1.; float ao = mix(1., B.z, .8); g_rough = clamp(vK.y * mix(.75, 1.15, A.a), .03, 1.); g_metal = max(vK.z, 0.);
        #ifdef TRUCK
          float up = clamp(vWN.y, 0., 1.), sk = sp_fbm(vec2((vT.x + vT.z) * 9., vT.y * .55)), bl = sp_fbm(vT.xz * 1.7 + vT.y * 1.3), low = smoothstep(1.7, .35, vT.y + (bl - .5) * 1.1), run = smoothstep(.5, .78, sk) * (1. - up) * .55, dust = smoothstep(.42, .8, bl) * (.25 + .5 * up); float d = clamp(max(low * .85, max(run, dust * .7)), 0., .92) * step(vE, .01) * smoothstep(.03, .2, vK.y) * step(-.5, vK.z);
          float sc = smoothstep(.735, .76, sp_n(vec2(vT.z * 31. + vT.y * 6., vT.y * 47.))) * smoothstep(.55, .7, sp_n(vT.zy * 2.3)); vec3 mud = mix(vec3(.052, .044, .034), vec3(.022, .02, .018), run); col = mix(col, vec3(.55) , sc * .35 * (1. - vK.w)); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * .8, bl * .3); col = mix(col, vec3(1.), d); diffuseColor.rgb = mix(diffuseColor.rgb, mud, d); g_rough = mix(g_rough, .78, d); g_metal *= 1. - d; g_rough = mix(g_rough, .2, smoothstep(.6, .75, sp_n(vT.xz * 5. + vT.y * 3.)) * up * .8);
        #else
          float gr = sp_fbm(vec2((vW.x + vW.z) * .9, vW.y * .35)) , wall = 1. - abs(vWN.y); col *= mix(1., mix(.72, 1.1, gr), .75 * step(.1, vK.y)); float ws = uWet * smoothstep(.35, .95, vWN.y) * step(-.5, vK.z); col *= 1. - .38 * ws * step(.3, vK.y); g_rough = mix(g_rough, g_rough * .38, ws);
        #endif
        diffuseColor.rgb *= col * ao; }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = g_rough;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = g_metal;')
      .replace('#include <normal_fragment_maps>', `if (abs(g_nt.x) + abs(g_nt.y) > .002) { vec3 q0 = dFdx(-vViewPosition), q1 = dFdy(-vViewPosition); vec2 s0 = dFdx(vU), s1 = dFdy(vU); vec3 q1p = cross(q1, normal), q0p = cross(normal, q0), T = q1p * s0.x + q0p * s1.x, Bt = q1p * s0.y + q0p * s1.y; float dt = max(dot(T, T), dot(Bt, Bt)); float sc = dt == 0. ? 0. : inversesqrt(dt); normal = normalize(T * (g_nt.x * sc) * faceDirection + Bt * (g_nt.y * sc) * faceDirection + normal * max(g_nt.z, .25)); }
        #ifdef TRUCK
        if (vK.y < .4 && vK.z < .5 && vK.z > -.5) { vec3 dp = vT * vec3(2.6, 2.2, 1.9); float e0 = sp_n(dp.zy + dp.x) , ex = sp_n(dp.zy + dp.x + vec2(.12, 0.)), ey = sp_n(dp.zy + dp.x + vec2(0., .12)); vec3 b3 = vT * vec3(9., 11., 8.); float f0 = sp_n(b3.zy + b3.x), fx = sp_n(b3.zy + b3.x + vec2(.2, 0.)), fy = sp_n(b3.zy + b3.x + vec2(0., .2)), ding = smoothstep(.66, .8, sp_n(vT.zy * 1.7 + 5.)); vec2 gd = vec2(ex - e0, ey - e0) * .16 + vec2(fx - f0, fy - f0) * .2 * ding; vec3 t1 = normalize(cross(normal, vec3(0., 1., .02))), t2 = cross(normal, t1); normal = normalize(normal + t1 * gd.x + t2 * gd.y); }
        #endif
        `)
      .replace('#include <lights_fragment_maps>', '#include <lights_fragment_maps>\n' + HORIZON).replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vColor.rgb * vE + (vK.z < -.5 ? diffuseColor.rgb * uCab : vec3(0.));')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\n${LAMP_USE('0.')}`); };
  return m;
}
// Walking cycle in the vertex shader. aLimb: xyz pivot, w kind (1 leg L, 2 leg R, 3 shin L, 4 shin R, 5 arm L, 6 arm R, 7 forearm L, 8 forearm R, 9 head, 10 tail). aGait: phase, swing amount, crouch, carry
const LIMB_FN = `
vec3 lrx(vec3 v, float a){ float c = cos(a), s = sin(a); return vec3(v.x, v.y * c - v.z * s, v.y * s + v.z * c); }
void limbAng(vec4 L, vec4 g, out float a, out float b, out vec3 kn){ a = b = 0.; kn = vec3(0.); float k = L.w, ph = g.x, sw = g.y; bool rt = mod(k, 2.) < .5; float p = ph + (rt ? 3.1416 : 0.);
  if (k > .5 && k < 4.5) { a = -sin(p) * sw; if (k > 2.5) b = max(0., sin(p + 1.3)) * sw * 1.5; } else if (k > 4.5 && k < 8.5) { a = sin(p) * sw * .8 - g.w * .9; if (k > 6.5) b = -.35 - sw * .7 - g.w * .7; } else if (k > 8.5 && k < 9.5) a = sin(ph * 2.) * .03 + g.z * .4; else if (k > 9.5) a = sin(ph * .5) * .3; }
vec3 limbRot(vec3 n, vec4 L, vec4 g){ float a, b; vec3 kn; limbAng(L, g, a, b, kn); return lrx(lrx(n, b), a); }
vec3 limbPos(vec3 v, vec4 L, vec4 g){ if (L.w < .5) { v.y += abs(sin(g.x)) * .03 * g.y; return v; } float a, b; vec3 kn; limbAng(L, g, a, b, kn); float seg = L.w > 2.5 && L.w < 4.5 || L.w > 6.5 && L.w < 8.5 ? (L.w < 4.5 ? .43 : .28) : 0.; vec3 q = v - L.xyz; if (seg > 0.) { q.y += seg; q = lrx(q, b); q.y -= seg; } q = lrx(q, a); return L.xyz + q + vec3(0., abs(sin(g.x)) * .03 * g.y, 0.); }`;

// Road, pavement, lawn. aK: layer, roughness, puddles 0..1, fallen leaves 0..1. aE: 1 on tarmac that carries wheels
export function groundMat(kit, mirror) {
  const scale = new Float32Array(LAYERS.length).fill(.4), rot = new Float32Array(LAYERS.length).fill(1); scale[L.asphalt] = .3; scale[L.paving] = .333; rot[L.paving] = 0; scale[L.lawn] = .5; scale[L.concrete] = .33; scale[L.gravel] = .55; scale[L.refuse] = .3; scale[L.litter] = .55;
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 }); m.customProgramCacheKey = () => 'gground' + !!mirror;
  m.onBeforeCompile = s => { Object.assign(s.uniforms, kit.U, { uScale: { value: scale }, uRot: { value: rot } }, mirror ? mirror.uniforms : {}); worldPos(s);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec4 aK; attribute float aE; varying vec4 vK; varying float vE; varying vec2 vU;`).replace('#include <color_vertex>', '#include <color_vertex>\nvK = aK; vE = aE; vU = uv;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${KIT_PARS}\nuniform float uScale[${LAYERS.length}], uRot[${LAYERS.length}]; vec3 g_nw; float g_ao, g_pud; ${LAMP_PARS} ${mirror ? 'uniform sampler2D tRefl; uniform mat4 uReflM; uniform float uReflK; uniform vec4 uReflP;' : ''}`)
      .replace('#include <map_fragment>', `{ int li = int(vK.x + .5); vec2 a = vW.xz * uScale[li], b = mat2(.8, -.6, .6, .8) * a * .73 + .37; float fl = float(li), k = smoothstep(.4, .6, sp_n(a * .6) * .7 + sp_n(a * 2.3) * .3) * uRot[li];
        vec4 A = texture(tA, vec3(a, fl)), B = texture(tB, vec3(a, fl)); if (uRot[li] > .5) { vec4 A2 = texture(tA, vec3(b, fl)), B2 = texture(tB, vec3(b, fl)); B2.xy = mat2(.8, .6, -.6, .8) * (B2.xy - .5) + .5; A = mix(A, A2, k); B = mix(B, B2, k); }
        vec3 col = pow(A.rgb, vec3(2.2)); vec3 nt = B.xyz * 2. - 1.; float rough = A.a * vK.y; g_ao = B.z; vec3 gn = normalize(vWN); float mac = sp_fbm(vW.xz * .11), fine = sp_fbm(vW.xz * .9); col *= mix(.68, 1.28, mac);
        float dist = length(cameraPosition - vW), nk = 1.;
        if (li == ${L.asphalt}) { float cr = abs(sp_fbm(vW.xz * .33 + 4.) - .5), c2 = abs(sp_fbm(vW.zx * .55 + 31.) - .47), w = .0016 + .003 * fine; float seal = (1. - smoothstep(w, w * 2.4, cr)) * smoothstep(.52, .62, mac), hair = (1. - smoothstep(.002, .006, c2)) * smoothstep(.42, .55, sp_n(vW.xz * .08 + 9.)); col = mix(col * 1.5, vec3(.012), seal * .85); rough = mix(rough, .7, seal); nk = .55 - seal * .3; col *= 1. - hair * .65; float patchy = smoothstep(.57, .575, sp_n(vW.xz * .11 + 50.)); col *= 1. - patchy * .28; }
        if (li == ${L.lawn}) { nk = .95; rough = .9; col *= mix(vec3(1.), vec3(1.35, 1.12, .6), smoothstep(.45, .75, sp_fbm(vW.zx * .23 + 3.)) * .7); }
        vec3 nw = normalize(gn + vec3(nt.x, 0., nt.y) * nk / max(nt.z, .3));
        float lit = 0.; if (vK.w > .01) { vec2 lu = vW.xz * .55; float m = texture(tA, vec3(lu, ${L.litter}.)).a, cl = smoothstep(1. - vK.w, 1.35 - vK.w, sp_fbm(vW.xz * .8 + 40.) * .55 + sp_n(vW.xz * 5.) * .45); lit = smoothstep(.35, .6, m) * cl; if (lit > .01) { vec3 lc = pow(texture(tA, vec3(lu, ${L.litter}.)).rgb, vec3(2.2)); vec3 ln = texture(tB, vec3(lu, ${L.litter}.)).xyz * 2. - 1.; col = mix(col, lc, lit); rough = mix(rough, .62, lit); nw = normalize(mix(nw, normalize(gn + vec3(ln.x, 0., ln.y) * 1.4), lit)); } }
        float pud = 0.; if (vK.z > .01) { float w = sp_fbm(vW.xz * .17 + 11.) + (g_ao - .5) * .05 + (vU.x > 0. ? 0. : -.0); float th = 1. - vK.z * .62; pud = smoothstep(th, th + .05, w) * smoothstep(.93, .985, gn.y) * (1. - lit * .85); } g_pud = pud;
        float damp = uWet * (li == ${L.lawn} ? .3 : 1.), ww = max(damp, pud); col *= mix(1., .5, ww * smoothstep(.05, .7, rough)); rough = mix(rough, li == ${L.lawn} ? .8 : mix(.34, .46, fine), damp); rough = mix(rough, .03, pud); nw = normalize(mix(nw, gn, max(pud * .97, damp * .28))); g_ao = mix(g_ao, 1., pud);
        diffuseColor.rgb *= col; g_nw = nw; g_rough = rough; }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(g_rough, .03, 1.);').replace('#include <normal_fragment_maps>', 'normal = normalize((viewMatrix * vec4(g_nw, 0.)).xyz);').replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\n${LAMP_USE('0.')}`)
      .replace('#include <aomap_fragment>', mirror ? `{ float off = abs(dot(vec4(vW, 1.), uReflP)); float rk = smoothstep(.6, .1, roughnessFactor) * uReflK * smoothstep(.42, .1, off) * smoothstep(.9, .97, vWN.y); reflectedLight.indirectDiffuse *= g_ao; reflectedLight.indirectSpecular *= mix(g_ao, 1., g_pud) * (1. - rk);
        if (rk > .003) { vec4 rc = uReflM * vec4(vW, 1.); vec2 ruv = rc.xy / rc.w + (g_nw.xz - vWN.xz) * vec2(.05, .16); float lod = clamp(roughnessFactor * 9. - .2, 0., 6.); vec3 rf = textureLod(tRefl, ruv, lod).rgb; if (lod > .6) { float st = .012 * lod; rf = rf * .28 + textureLod(tRefl, ruv + vec2(0., st), lod).rgb * .24 + textureLod(tRefl, ruv - vec2(0., st), lod).rgb * .24 + textureLod(tRefl, ruv + vec2(0., st * 2.2), lod + .5).rgb * .12 + textureLod(tRefl, ruv - vec2(0., st * 2.2), lod + .5).rgb * .12; }
        float ct = clamp(dot(normalize(cameraPosition - vW), g_nw), 0., 1.); float fr = .025 + .975 * pow(1. - ct, 5.); reflectedLight.indirectSpecular += min(rf, vec3(30.)) * fr * rk; } }` : 'reflectedLight.indirectDiffuse *= g_ao; reflectedLight.indirectSpecular *= mix(g_ao, 1., g_pud);'); };
  return m;
}

// Windows: a small room behind every pane, curtains, blinds, lamps and a soft television
export function windowMat(kit) {
  const m = new THREE.MeshStandardMaterial({ roughness: .06, metalness: 0, color: 0x05070a }); m.customProgramCacheKey = () => 'gwin';
  m.onBeforeCompile = s => { Object.assign(s.uniforms, kit.U); worldPos(s);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aW; varying vec4 vWi; varying vec2 vU; varying vec3 vTn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWi = aW; vU = uv; vTn = normalize(mat3(modelMatrix) * cross(vec3(0., 1., 0.), normal));');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW, vWN; varying vec4 vWi; varying vec2 vU; varying vec3 vTn; uniform float uHour, uTime; ${NOISE_GLSL} ${LAMP_PARS} vec3 g_room; float g_cur;`)
      .replace('#include <map_fragment>', `{ float seed = vWi.x, on = vWi.y, wide = vWi.z, tall = vWi.w; vec2 p = vU; vec3 V = normalize(vW - cameraPosition); vec3 d = vec3(dot(V, vTn), V.y, -dot(V, vWN)); d.z = max(d.z, .08);
        float lit = on >= 0. ? smoothstep(on, on + .012, uHour) : 0.; float kind = fract(seed * 7.31), tv = step(.86, kind) * step(0., on);
        vec3 o3 = vec3((p.x - .5) * wide, p.y * tall, 0.); vec3 lo = vec3(-1.9, -.85, 0.), hi = vec3(1.9, 1.75, 3.4); vec3 tm = max((lo - o3) / (d + vec3(1e-4)), (hi - o3) / (d + vec3(1e-4))); float t = min(tm.x, min(tm.y, tm.z)); vec3 q = o3 + d * t;
        vec3 wallc = mix(vec3(.62, .5, .36), mix(vec3(.45, .5, .46), vec3(.6, .42, .34), fract(seed * 3.7)), fract(seed * 5.1)); vec3 rc = wallc; if (t == tm.y) rc = q.y > 0.5 ? vec3(.72, .68, .6) : vec3(.2, .12, .07); vec3 lampP = vec3((fract(seed * 9.7) - .5) * 2.4, .55, 2.5); float ld = length(q - lampP); vec3 room = rc * (.12 + 1.5 / (1. + ld * ld * 2.2));
        if (t == tm.z) { vec2 f = q.xy - vec2((fract(seed * 11.3) - .5) * 2.2, .75); if (abs(f.x) < .42 && abs(f.y) < .3) room *= abs(f.x) > .38 || abs(f.y) > .26 ? .25 : .55; }
        float sh = length((o3.xy + d.xy * (2.5 / d.z) - lampP.xy) * vec2(1., 1.2)); room += vec3(1., .72, .4) * smoothstep(.2, .12, sh) * 2.6;
        vec3 warm = mix(vec3(1., .66, .34), vec3(1., .82, .6), fract(seed * 13.)); room *= warm;
        float fl = .55 + .3 * sin(uTime * 1.3 + seed * 40.) * sin(uTime * .77) + .15 * sp_n(vec2(uTime * 1.1, seed * 9.)); room = mix(room, (rc * .3 + .06) * vec3(.34, .52, 1.) * fl * 1.6, tv);
        float style = fract(seed * 17.9), cur = 0.; vec3 cc = mix(vec3(.8, .74, .62), mix(vec3(.5, .24, .2), vec3(.35, .42, .5), fract(seed * 23.)), step(.55, fract(seed * 29.)));
        float open = mix(.1, .36, fract(seed * 31.)); float ex = abs(p.x - .5), fold = .72 + .28 * sin(p.x * wide * 58. + sin(p.y * 5. + seed * 9.) * 1.2);
        if (style < .5) { cur = smoothstep(open - .012, open + .012, ex + .03 * sin(p.y * 3. + seed * 20.)); } else if (style < .72) { cur = step(1. - open * 1.8, p.y); fold = .9 + .1 * sin(p.y * 90.); cc = vec3(.78, .72, .6); } else if (style < .86) { float sl = fract(p.y * tall * 22.); cur = smoothstep(.22, .3, sl); fold = .55 + .5 * sl; cc = vec3(.75, .73, .68); }
        cc *= fold; vec3 back = room * cc * .75 + cc * warm * .16 * (1. - tv); vec3 inn = mix(room, back, cur * (style < .5 ? .93 : 1.)); g_room = inn * lit * mix(.5, 1.25, fract(seed * 37.)); g_cur = cur; diffuseColor.rgb = mix(vec3(.012), cc * .28, cur) ; }`)
      .replace('#include <lights_fragment_maps>', '#include <lights_fragment_maps>\n' + HORIZON).replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += g_room * .85;').replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\n${LAMP_USE('0.')}`); };
  return m;
}

// Trees and hedges: bark and leaves in one draw. aLeaf 1 on leaf cards
export function leafMat(kit, map) {
  const m = new THREE.MeshStandardMaterial({ map, alphaTest: .42, roughness: .78, metalness: 0, side: THREE.DoubleSide }); m.customProgramCacheKey = () => 'gleaf';
  m.onBeforeCompile = s => { Object.assign(s.uniforms, kit.U); worldPos(s);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aLeaf; varying float vLf; varying vec2 vU2; uniform float uWind;').replace('#include <color_vertex>', '#include <color_vertex>\n#ifdef USE_INSTANCING_COLOR\nif (aLeaf.x < .5) vColor.rgb = vec3(1.);\n#endif\nvLf = aLeaf.x; vU2 = aLeaf.yz;').replace('#include <begin_vertex>', `#include <begin_vertex>
      { vec4 wp0 = modelMatrix *
      #ifdef USE_INSTANCING
      instanceMatrix *
      #endif
      vec4(transformed, 1.); float hk = clamp(transformed.y * .1, 0., 1.4); hk *= hk; float ph = dot(wp0.xz, vec2(.31, .23)); transformed.x += (sin(uWind * .9 + ph) + .5 * sin(uWind * 2.1 + ph * 2.3)) * .09 * hk; transformed.z += cos(uWind * .75 + ph * 1.3) * .07 * hk; if (aLeaf.x > .5) { float q = dot(wp0.xyz, vec3(2.1, 1.7, 2.6)); transformed += vec3(sin(uWind * 3.1 + q), sin(uWind * 2.6 + q * 1.4) * .7, cos(uWind * 2.8 + q * .8)) * .022; } }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nprecision highp sampler2DArray; uniform vec4 uSee; varying vec3 vW, vWN; varying float vLf; varying vec2 vU2; uniform sampler2DArray tA; ${LAMP_PARS}`)
      .replace('#include <map_fragment>', `{ vec3 a = uSee.xyz - cameraPosition; float L2 = dot(a, a), h0 = clamp(dot(vW - cameraPosition, a) / L2, 0., 1.); float dd = length(vW - cameraPosition - a * h0), rr = uSee.w * mix(1., .75, h0); if (dd < rr && smoothstep(rr * .55, rr, dd) < (vLf > .5 ? .06 + .94 * vU2.y : .5)) discard; }
      if (vLf > .9) { vec3 fnn = normalize(cross(dFdx(vW), dFdy(vW))); if (abs(dot(fnn, normalize(cameraPosition - vW))) < .2 + .16 * vU2.x) discard; }
      if (vLf > .5) { vec4 t = texture2D(map, vMapUv); vec2 tx = vMapUv * 1024.; float ld = .5 * log2(max(dot(dFdx(tx), dFdx(tx)), dot(dFdy(tx), dFdy(tx))) + 1e-6); diffuseColor.a = t.a * (1. + max(0., ld) * .14); diffuseColor.rgb = t.rgb * (vLf < .9 ? .2 : 1.6) * mix(vec3(1.), mix(vec3(.62, 1.12, .62), vec3(1.32, .92, .6), vU2.x), .55 * step(.9, vLf)) * mix(.72, 1.22, vU2.y); } else { diffuseColor.rgb = pow(texture(tA, vec3(vU2, ${L.bark}.)).rgb, vec3(2.2)) * .55; diffuseColor.a = 1.; }`)
      .replace('#include <color_fragment>', 'diffuseColor.rgb *= vColor.rgb;')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\n${LAMP_USE('.0')}
        if (vLf > .5) { vec3 N = inverseTransformDirection(normal, viewMatrix), sp; vec3 th = farLamps(vW, -N, normalize(cameraPosition - vW), 1., .3, sp); reflectedLight.directDiffuse += th * .55 * diffuseColor.rgb * vec3(1.15, 1., .55) * RECIPROCAL_PI;
        #if NUM_SPOT_LIGHTS > 0
          vec3 bk = vec3(0.); IncidentLight il; for (int i = 0; i < NUM_SPOT_LIGHTS; i++) { getSpotLightInfo(spotLights[i], geometryPosition, il); bk += il.color * max(dot(-normal, il.direction), 0.); } reflectedLight.directDiffuse += bk * .5 * diffuseColor.rgb * vec3(1.2, 1., .5) * RECIPROCAL_PI;
        #endif
        #if NUM_DIR_LIGHTS > 0
          reflectedLight.directDiffuse += directionalLights[0].color * (max(dot(-normal, directionalLights[0].direction), 0.) * .8 + .14) * diffuseColor.rgb * vec3(1.2, 1., .5) * RECIPROCAL_PI;
        #endif
        }`); };
  return m;
}

// ---------------------------------------------------------------- mesh builder
const _v = new THREE.Vector3(), _n = new THREE.Vector3(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(1, 1, 1), _mm = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0);
const _c = new THREE.Color();
export class Geo {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.k = []; this.e = []; this.i = []; this.m = new THREE.Matrix4(); this.stack = []; this.mt = M.paint; this.col = [1, 1, 1]; this.em = 0; this.un = 0; this.lb = null; this.limb = [0, 0, 0, 0]; }
  get tris() { return this.i.length / 3; }
  use(mt, col = 0xffffff, em = 0, untint = 0) { this.mt = mt; _c.set(col); this.col = [_c.r, _c.g, _c.b]; this.em = em; this.un = untint; return this; }
  push(x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, s = 1) { this.stack.push(this.m.clone()); _mm.compose(_v.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz, 'YXZ')), _s.set(s, s, s)); this.m.multiply(_mm); return this; }
  pop() { this.m.copy(this.stack.pop()); return this; }
  v(x, y, z, nx, ny, nz, u, v) { _v.set(x, y, z).applyMatrix4(this.m); _n.set(nx, ny, nz).transformDirection(this.m); this.p.push(_v.x, _v.y, _v.z); this.n.push(_n.x, _n.y, _n.z); this.u.push(u * (this.mt.su || 1), v); this.c.push(this.col[0], this.col[1], this.col[2]); const m = this.mt; this.k.push(m.l, m.r, m.m, m.k + this.un * 2); this.e.push(this.em); if (this.lb) this.lb.push(...this.limb); return this.p.length / 3 - 1; }
  tri(a, b, c) { this.i.push(a, b, c); }
  // four corners, counter clockwise from the front
  quad(a, b, c, d, u0 = 0, v0 = 0) { _a.subVectors(b, a); _b.subVectors(d, a); const w = _a.length(), h = _b.length(), s = this.mt.s; _n.crossVectors(_a, _b).normalize(); const { x, y, z } = _n; const i = this.v(a.x, a.y, a.z, x, y, z, u0 * s, v0 * s); this.v(b.x, b.y, b.z, x, y, z, (u0 + w) * s, v0 * s); this.v(c.x, c.y, c.z, x, y, z, (u0 + w) * s, (v0 + h) * s); this.v(d.x, d.y, d.z, x, y, z, u0 * s, (v0 + h) * s); this.i.push(i, i + 1, i + 2, i, i + 2, i + 3); return this; }
  poly(pts, uv) { _a.subVectors(pts[1], pts[0]); _b.subVectors(pts[pts.length - 1], pts[0]); _n.crossVectors(_a, _b).normalize(); const { x, y, z } = _n, s = this.mt.s; const T = _a.clone().normalize(), B = new THREE.Vector3(x, y, z).cross(T); let f; pts.forEach((p, k) => { const d = p.clone().sub(pts[0]); const i = this.v(p.x, p.y, p.z, x, y, z, uv ? uv(p)[0] * s : d.dot(T) * s, uv ? uv(p)[1] * s : d.dot(B) * s); if (!k) f = i; if (k > 1) this.i.push(f, i - 1, i); }); return this; }
  // box standing on y0
  box(cx, y0, cz, w, h, d, skip = '') { const x0 = cx - w / 2, x1 = cx + w / 2, y1 = y0 + h, z0 = cz - d / 2, z1 = cz + d / 2, s = this.mt.s, f = (a, b, c, e, nx, ny, nz, ua, va, ub, vb) => { if (this.mt.rot) { const i = this.v(...a, nx, ny, nz, va * s, ua * s); this.v(...b, nx, ny, nz, va * s, ub * s); this.v(...c, nx, ny, nz, vb * s, ub * s); this.v(...e, nx, ny, nz, vb * s, ua * s); this.i.push(i, i + 1, i + 2, i, i + 2, i + 3); return; } const i = this.v(...a, nx, ny, nz, ua * s, va * s); this.v(...b, nx, ny, nz, ub * s, va * s); this.v(...c, nx, ny, nz, ub * s, vb * s); this.v(...e, nx, ny, nz, ua * s, vb * s); this.i.push(i, i + 1, i + 2, i, i + 2, i + 3); };
    if (!skip.includes('f')) f([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], 0, 0, 1, x0, y0, x1, y1); if (!skip.includes('b')) f([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], 0, 0, -1, -x1, y0, -x0, y1); if (!skip.includes('r')) f([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], 1, 0, 0, -z1, y0, -z0, y1); if (!skip.includes('l')) f([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], -1, 0, 0, z0, y0, z1, y1); if (!skip.includes('t')) f([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], 0, 1, 0, x0, -z1, x1, -z0); if (!skip.includes('u')) f([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], 0, -1, 0, x0, z0, x1, z1); return this; }
  // box about its centre with soft bevelled edges
  bbox(cx, cy, cz, w, h, d, r = .02) { const g = bevel(w, h, d, Math.min(r, w * .45, h * .45, d * .45)), b = this.p.length / 3, s = this.mt.s; for (let i = 0; i < g.p.length; i += 3) { const x = g.p[i], y = g.p[i + 1], z = g.p[i + 2], nx = g.n[i], ny = g.n[i + 1], nz = g.n[i + 2], ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz); const [u, v] = ax > ay && ax > az ? [z, y] : ay > az ? [x, z] : [x, y]; this.v(cx + x, cy + y, cz + z, nx, ny, nz, u * s, v * s); } for (const k of g.i) this.i.push(b + k); return this; }
  // pipe or cone between two points
  cyl(ax, ay, az, bx, by, bz, r0, r1 = r0, seg = 10, caps = 3) { _a.set(ax, ay, az); _b.set(bx, by, bz); const D = _b.clone().sub(_a), len = D.length(); D.normalize(); const X = Math.abs(D.y) < .99 ? new THREE.Vector3().crossVectors(UP, D).normalize() : new THREE.Vector3(1, 0, 0), Z = new THREE.Vector3().crossVectors(X, D), s = this.mt.s, b = this.p.length / 3, sl = (r0 - r1) / (len || 1), rm = Math.max(r0, r1);
    for (let i = 0; i <= seg; i++) { const a = i / seg * 6.28319, c = Math.cos(a), q = Math.sin(a), nx = X.x * c + Z.x * q, ny = X.y * c + Z.y * q, nz = X.z * c + Z.z * q; this.v(ax + nx * r0, ay + ny * r0, az + nz * r0, nx + D.x * sl, ny + D.y * sl, nz + D.z * sl, this.mt.rot ? 0 : a * rm * s, this.mt.rot ? a * rm * s : 0); this.v(bx + nx * r1, by + ny * r1, bz + nz * r1, nx + D.x * sl, ny + D.y * sl, nz + D.z * sl, this.mt.rot ? len * s : a * rm * s, this.mt.rot ? a * rm * s : len * s); if (i < seg) { const k = b + i * 2; this.i.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
    for (const e of [0, 1]) if (caps & (1 << e)) { const o = e ? [bx, by, bz] : [ax, ay, az], r = e ? r1 : r0, q = e ? 1 : -1; if (r < 1e-4) continue; const f = this.v(...o, D.x * q, D.y * q, D.z * q, 0, 0); for (let i = 0; i <= seg; i++) { const a = i / seg * 6.28319, c = Math.cos(a) * r, w = Math.sin(a) * r, k = this.v(o[0] + X.x * c + Z.x * w, o[1] + X.y * c + Z.y * w, o[2] + X.z * c + Z.z * w, D.x * q, D.y * q, D.z * q, c * s, w * s); if (i) e ? this.i.push(f, k, k - 1) : this.i.push(f, k - 1, k); } } return this; }
  tube(pts, r, seg = 6) { for (let i = 0; i + 1 < pts.length; i++) { const a = pts[i], b = pts[i + 1]; this.cyl(...a, ...b, r, r, seg, 0); } return this; }
  // profile [[radius, y], ...] from bottom to top, turned about y
  lathe(pr, seg = 16, hard = false) { const s = this.mt.s, b = this.p.length / 3, P = pr.length; if (hard) { for (let j = 0; j + 1 < P; j++) this.lathe([pr[j], pr[j + 1]], seg); return this; } let vv = 0; for (let j = 0; j < P; j++) { const A = pr[Math.max(0, j - 1)], B = pr[Math.min(P - 1, j + 1)]; let nr = B[1] - A[1], ny = A[0] - B[0]; const l = Math.hypot(nr, ny) || 1; nr /= l; ny /= l; if (j) vv += Math.hypot(pr[j][0] - pr[j - 1][0], pr[j][1] - pr[j - 1][1]); for (let i = 0; i <= seg; i++) { const a = i / seg * 6.28319, c = Math.cos(a), q = Math.sin(a); this.v(c * pr[j][0], pr[j][1], q * pr[j][0], c * nr, ny, q * nr, a * Math.max(.05, pr[j][0]) * s, vv * s); if (j && i < seg) { const k = b + j * (seg + 1) + i, o = k - seg - 1; this.i.push(o, k, o + 1, o + 1, k, k + 1); } } } return this; }
  lump(cx, cy, cz, rx, ry, rz, seed = 0) { const R = []; for (let j = 0; j <= 7; j++) { const t = j / 7 * Math.PI, y = -Math.cos(t), q = Math.sin(t), row = []; for (let i = 0; i <= 11; i++) { const a = (i % 11) / 11 * 6.28319, k = 1 + .17 * Math.sin(a * 3 + seed + j * 1.1) + .12 * Math.sin(a * 5 - j * 1.9 + seed * 2.3) + .08 * Math.sin(j * 2.7 + seed); row.push([cx + Math.cos(a) * q * rx * k, cy + y * ry * (1 + .12 * Math.sin(a * 2 + seed)), cz + Math.sin(a) * q * rz * k]); } R.push(row); } return this.grid(R, { flip: true, ring: true }); }
  ball(cx, cy, cz, rx, ry = rx, rz = rx, seg = 10, rows = 7) { const b = this.p.length / 3, s = this.mt.s; for (let j = 0; j <= rows; j++) { const t = j / rows * Math.PI, y = -Math.cos(t), r = Math.sin(t); for (let i = 0; i <= seg; i++) { const a = i / seg * 6.28319, x = Math.cos(a) * r, z = Math.sin(a) * r; this.v(cx + x * rx, cy + y * ry, cz + z * rz, x / rx, y / ry, z / rz, a * rx * s, t * ry * s); if (j && i < seg) { const k = b + j * (seg + 1) + i, o = k - seg - 1; this.i.push(o, k, o + 1, o + 1, k, k + 1); } } } return this; }
  // smooth skin over rows of points: R[j][i] = [x,y,z]. flip turns it inside out. ring closes each row
  grid(R, { flip = false, ring = false, uv = null } = {}) { const s = this.mt.s, b = this.p.length / 3, J = R.length, I = R[0].length, f = flip ? -1 : 1, sub = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]]; let vv = 0; for (let j = 0; j < J; j++) { let uu = 0; if (j) vv += Math.hypot(...sub(R[j][I >> 1], R[j - 1][I >> 1])); for (let i = 0; i < I; i++) { const L = ring ? R[j][(i + I - 2) % (I - 1)] : R[j][Math.max(0, i - 1)], r = ring ? R[j][(i + 1) % (I - 1)] : R[j][Math.min(I - 1, i + 1)], D = R[Math.max(0, j - 1)][i], U = R[Math.min(J - 1, j + 1)][i], a = sub(r, L), c = sub(U, D); let n = [a[1] * c[2] - a[2] * c[1], a[2] * c[0] - a[0] * c[2], a[0] * c[1] - a[1] * c[0]]; const l = Math.hypot(...n) || 1; n = n.map(q => q / l * f); if (i) uu += Math.hypot(...sub(R[j][i], R[j][i - 1])); const q = R[j][i], t = uv ? uv(q) : [uu, vv]; this.v(q[0], q[1], q[2], ...n, t[0] * s, t[1] * s); if (i && j) { const k = b + j * I + i, o = k - I; flip ? this.i.push(o - 1, k, o, o - 1, k - 1, k) : this.i.push(o - 1, o, k, o - 1, k, k - 1); } } } return this; }
  // flat outline [[x,y],...] counter clockwise seen from +z, pulled from z0 to z1
  ext(o, z0, z1, caps = 3) { const V = (x, y, z) => new THREE.Vector3(x, y, z); if (caps & 1) this.fan(o.map(p => V(p[0], p[1], z1)), 0, 0, 1); if (caps & 2) this.fan(o.map(p => V(p[0], p[1], z0)).reverse(), 0, 0, -1); for (let i = 0; i < o.length; i++) { const a = o[i], b = o[(i + 1) % o.length]; this.quad(V(a[0], a[1], z1), V(a[0], a[1], z0), V(b[0], b[1], z0), V(b[0], b[1], z1)); } return this; }
  fan(pts, nx, ny, nz) { // any simple outline, cut into triangles
    const flat = pts.map(p => Math.abs(nz) > .5 ? new THREE.Vector2(p.x, p.y) : Math.abs(nx) > .5 ? new THREE.Vector2(p.z, p.y) : new THREE.Vector2(p.x, p.z)), t = THREE.ShapeUtils.triangulateShape(flat, []), s = this.mt.s, b = this.p.length / 3; pts.forEach((p, i) => this.v(p.x, p.y, p.z, nx, ny, nz, flat[i].x * s, flat[i].y * s)); for (const [i, j, k] of t) { _a.subVectors(pts[j], pts[i]); _b.subVectors(pts[k], pts[i]); _a.cross(_b); if (_a.x * nx + _a.y * ny + _a.z * nz > 0) this.i.push(b + i, b + j, b + k); else this.i.push(b + i, b + k, b + j); } return this; }
  geom(g) { const P = g.attributes.position, N = g.attributes.normal, T = g.attributes.uv, b = this.p.length / 3, s = this.mt.s; for (let i = 0; i < P.count; i++) this.v(P.getX(i), P.getY(i), P.getZ(i), N.getX(i), N.getY(i), N.getZ(i), T ? T.getX(i) * s : 0, T ? T.getY(i) * s : 0); if (g.index) for (let i = 0; i < g.index.count; i++) this.i.push(b + g.index.getX(i)); else for (let i = 0; i < P.count; i++) this.i.push(b + i); return this; }
  build() { const g = new THREE.BufferGeometry(), F = (a, n) => new THREE.BufferAttribute(new Float32Array(a), n); g.setAttribute('position', F(this.p, 3)); g.setAttribute('normal', F(this.n, 3)); g.setAttribute('uv', F(this.u, 2)); g.setAttribute('color', F(this.c, 3)); g.setAttribute('aK', F(this.k, 4)); g.setAttribute('aE', F(this.e, 1)); if (this.lb) g.setAttribute('aLimb', F(this.lb, 4)); g.setIndex(this.p.length / 3 > 65535 ? new THREE.BufferAttribute(new Uint32Array(this.i), 1) : new THREE.BufferAttribute(new Uint16Array(this.i), 1)); g.computeBoundingSphere(); g.computeBoundingBox(); this.p = this.n = this.u = this.c = this.k = this.e = this.i = null; return g; }
}
const BC = new Map();
function bevel(w, h, d, r) { // 24 corner points, faces plus chamfers, rounded shading
  const key = `${w.toFixed(4)},${h.toFixed(4)},${d.toFixed(4)},${r.toFixed(4)}`; let g = BC.get(key); if (g) return g; const p = [], n = [], idx = [], X = w / 2, Y = h / 2, Z = d / 2, id = {}; const k = .28;
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) for (const ax of [0, 1, 2]) { const q = [sx * (X - (ax === 0 ? 0 : r)), sy * (Y - (ax === 1 ? 0 : r)), sz * (Z - (ax === 2 ? 0 : r))], m = [sx * (ax === 0 ? 1 : k), sy * (ax === 1 ? 1 : k), sz * (ax === 2 ? 1 : k)], l = Math.hypot(...m); id[`${sx}${sy}${sz}${ax}`] = p.length / 3; p.push(...q); n.push(m[0] / l, m[1] / l, m[2] / l); }
  const I = (a, b, c, x) => id[`${a}${b}${c}${x}`], tri = (a, b, c) => { const P = i => [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]], [A, B, C] = [P(a), P(b), P(c)], u = B.map((v, i) => v - A[i]), v = C.map((q, i) => q - A[i]), cr = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const o = cr[0] * (A[0] + B[0] + C[0]) + cr[1] * (A[1] + B[1] + C[1]) + cr[2] * (A[2] + B[2] + C[2]); o >= 0 ? idx.push(a, b, c) : idx.push(a, c, b); }, quad = (a, b, c, e) => { tri(a, b, c); tri(a, c, e); };
  for (const s of [-1, 1]) { quad(I(s, -1, -1, 0), I(s, 1, -1, 0), I(s, 1, 1, 0), I(s, -1, 1, 0)); quad(I(-1, s, -1, 1), I(1, s, -1, 1), I(1, s, 1, 1), I(-1, s, 1, 1)); quad(I(-1, -1, s, 2), I(1, -1, s, 2), I(1, 1, s, 2), I(-1, 1, s, 2)); for (const t of [-1, 1]) { quad(I(s, t, -1, 0), I(s, t, 1, 0), I(s, t, 1, 1), I(s, t, -1, 1)); quad(I(s, -1, t, 0), I(s, 1, t, 0), I(s, 1, t, 2), I(s, -1, t, 2)); quad(I(-1, s, t, 1), I(1, s, t, 1), I(1, s, t, 2), I(-1, s, t, 2)); for (const q of [-1, 1]) tri(I(s, t, q, 0), I(s, t, q, 1), I(s, t, q, 2)); } }
  g = { p, n, i: idx }; BC.set(key, g); return g;
}
export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export function rng(seed) { let s = seed | 0; const f = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; f.range = (a, b) => a + (b - a) * f(); f.pick = a => a[Math.floor(f() * a.length)]; f.chance = p => f() < p; return f; }
export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, smooth = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); }, damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export const TAU = Math.PI * 2;
