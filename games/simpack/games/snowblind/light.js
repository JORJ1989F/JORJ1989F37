// SimPack - Snowblind: light in a snowstorm. One set of lamps lights the ground, the truck, every flake and the haze between them.
// Produced by Jack Orville Rose Jr
import * as THREE from 'three';
import { worldPos, NOISE_GLSL } from '../../core/materials.js';
export const NL = 10, NIN = 4;
// windscreen: y and z at the bottom and the top edge, half widths, in the truck's own space
export const GLASS = { b: [1.300, -1.020], t: [1.800, -.560], wb: .800, wt: .700 };
const V = v => ({ value: v }), v3 = (...a) => new THREE.Vector3(...a), arr = n => Array.from({ length: n }, () => new THREE.Vector4());
const gl_ = Math.hypot(GLASS.t[0] - GLASS.b[0], GLASS.t[1] - GLASS.b[1]), uy = (GLASS.t[0] - GLASS.b[0]) / gl_, uz = (GLASS.t[1] - GLASS.b[1]) / gl_; GLASS.len = gl_; GLASS.up = [0, uy, uz]; GLASS.n = [0, uz, -uy];
const f3 = a => `vec3(${a.map(x => x.toFixed(4)).join(', ')})`;

export const makeUniforms = noise => ({ uNL: V(0), uLP: V(arr(NL)), uLD: V(arr(NL)), uLC: V(arr(NL)), uHP: V([v3(), v3()]), uFP: V(v3()), uBP: V(v3()), uHF: V(v3(0, 0, -1)), uHR: V(v3(1, 0, 0)), uHU: V(v3(0, 1, 0)), uHC: V(new THREE.Color(1, .915, .77)), uHA: V(new THREE.Color(.90, .945, 1.0)), uHK: V(new THREE.Vector2(1, 1)), uCabA: V(new THREE.Color(.012, .0088, .0056)), uLow: V(0), uHigh: V(0), uFogL: V(0), uBar: V(0), uSig: V(.03),
  uAmb: V(new THREE.Color(.006, .009, .015)), uMoon: V(new THREE.Color(0, 0, 0)), uMoonD: V(v3(.45, .42, -.7).normalize()), uOrg: V(v3()), uTime: V(0), uShT: V(null), uShM: V(new THREE.Matrix4()), uShOn: V(0), uW2C: V(new THREE.Matrix4()), uGlow: V(new THREE.Color(0, 0, 0)), uIn: V(arr(NIN)), uInC: V(arr(NIN)),
  uDen: V(new THREE.Vector4(.03, .03, .1, 0)), uCar: V(v3()), uCarF: V(v3(0, 0, -1)), uSlope: V(0), uInside: V(1), uFogAmb: V(new THREE.Color(.004, .006, .010)), uAir: V(.0105), uAirP: V(.034), uFlow: V(v3()), uWd: V(new THREE.Vector2(1, 0)), uGust: V(.5), tNoise: V(noise), uRoof: V(0), uRoofS: V(new THREE.Vector4(0, 0, 0, 0)) });

// ---- the beams, usable in vertex and fragment shaders ----
export const BEAMS = `
#define NL ${NL}
uniform int uNL; uniform vec4 uLP[NL], uLD[NL], uLC[NL]; uniform vec3 uHP[2], uFP, uBP, uHF, uHR, uHU, uHC, uHA, uCabA, uAmb, uMoon, uMoonD, uOrg, uGlow; uniform vec2 uHK; uniform float uLow, uHigh, uFogL, uBar, uSig, uTime;
// candela of one headlamp towards w: low beam with a sharp top edge that rises to the kerb, high beam a round core
float beam(vec3 w){ float f = dot(w, uHF); if (f < .1) return 0.; float x = dot(w, uHR) / f, y = dot(w, uHU) / f, cut = -.020 + clamp(x - .01, 0., .28) * .16;
  float lo = smoothstep(cut + .018, cut - .045, y) * exp(min(0., y + .03) * 5.) * (.24 * exp(-x * x / .85) + .62 * exp(-(x - .05) * (x - .05) / .055 - (y + .05) * (y + .05) / .0055)) + .006 * exp(-(x * x + y * y) * 2.);
  float hi = exp(-x * x / .026 - y * y / .0090) + .15 * exp(-x * x / .34 - y * y / .070);
  return uLow * lo + uHigh * hi; }
float fogBeam(vec3 w){ float f = dot(w, uHF); if (f < .1) return 0.; float x = dot(w, uHR) / f, y = dot(w, uHU) / f; return uFogL * smoothstep(-.012, -.085, y) * exp(min(0., y + .1) * 1.5) * exp(-x * x / 1.5); }
float barBeam(vec3 w){ float f = dot(w, uHF); if (f < .1) return 0.; float x = dot(w, uHR) / f, y = dot(w, uHU) / f; return uBar * exp(-x * x / .55 - (y + .04) * (y + .04) / .020); }
float cone(int i, vec3 toL){ return uLD[i].w > -1.5 ? smoothstep(uLD[i].w, uLC[i].w, dot(-toL, uLD[i].xyz)) : 1.; }
float win(float d, float r){ float q = d / r; q *= q; q = max(0., 1. - q * q); return q * q; }
const vec3 AMBER = vec3(1., .60, .17);
`;
// ---- how much snow hangs in the air at a point ----
export const AIR = `
uniform highp sampler3D tNoise; uniform vec4 uDen, uRoofS; uniform vec3 uCar, uCarF, uFlow; uniform vec2 uWd; uniform float uSlope, uGust;
float roadH(vec3 p){ return p.y - uCar.y - uSlope * dot(p - uCar, uCarF); }
float gustAt(vec3 p){ vec3 q = p - uFlow; float g = textureLod(tNoise, vec3(q.x, p.y * .5, q.z) * .018, 0.).r, m = textureLod(tNoise, vec3(q.x, p.y * 1.1 + g * 9., q.z) * .065, 0.).r; return mix(1., smoothstep(.36, .62, g * .58 + m * .42) * 2.0 + .10, uGust); }
// ribbons of drifting snow close to the ground, running with the wind
float ribbon(vec2 p){ vec2 a = vec2(dot(p, uWd), dot(p, vec2(-uWd.y, uWd.x))); float fl = dot(uFlow.xz, uWd) * 1.5; float w = textureLod(tNoise, vec3((a.x - fl * .6) * .045, a.y * .045, uTime * .03), 0.).r - .5; a.y += w * 5.; float r = textureLod(tNoise, vec3((a.x - fl) * .035, a.y * .24, uTime * .06), 0.).r, f = textureLod(tNoise, vec3((a.x - fl * 1.15) * .11, a.y * .85, uTime * .11 + .3), 0.).r; return smoothstep(.47, .68, r * .70 + f * .30); }
float under(vec3 p){ if (uRoofS.w <= 0.) return 0.; float x = dot(p - uCar, uCarF); return smoothstep(uRoofS.x - 2., uRoofS.x + 5., x) * smoothstep(uRoofS.y + 2., uRoofS.y - 5., x) * uRoofS.w; }
`;
const SHADOW = `uniform float uShOn; uniform sampler2D uShT; uniform mat4 uShM, uW2C;
const vec4 SUPK = vec4(1., 1./256., 1./65536., 1./16777216.) * (255./256.);
float shad1(vec3 s){ return step(s.z - .0009, dot(texture(uShT, s.xy), SUPK)); }
vec3 shC(vec3 p){ vec4 c = uShM * vec4(p, 1.); return c.w <= 0. ? vec3(-1.) : c.xyz / c.w; }
float shadowH(vec3 p){ if (uShOn < .5) return 1.; vec3 s = shC(p); if (any(lessThan(s.xy, vec2(.002))) || any(greaterThan(s.xy, vec2(.998))) || s.z > 1.) return 1.; return shad1(s); }
float shadowS(vec3 p){ if (uShOn < .5) return 1.; vec3 s = shC(p); if (any(lessThan(s.xy, vec2(.004))) || any(greaterThan(s.xy, vec2(.996))) || s.z > 1.) return 1.; const float e = .0011; return .2 * (shad1(s) + shad1(s + vec3(e, e*.4, 0.)) + shad1(s + vec3(-e, -e*.4, 0.)) + shad1(s + vec3(-e*.4, e, 0.)) + shad1(s + vec3(e*.4, -e, 0.))); }
`;
export const LAMPS = BEAMS + SHADOW;
// what the windows let through, for things inside the cab
export const CAB = `
const vec3 WP = vec3(0., ${GLASS.b[0].toFixed(3)}, ${GLASS.b[1].toFixed(3)}), WN = ${f3(GLASS.n)};
float cabVis(vec3 pw, vec3 ld){ vec3 p = (uW2C * vec4(pw, 1.)).xyz, r = mat3(uW2C) * ld; float v = 0.; float dn = dot(r, WN);
  if (dn > .03) { vec3 h = p + r * (dot(WP - p, WN) / dn); v = smoothstep(1.30, 1.35, h.y) * smoothstep(1.80, 1.75, h.y) * smoothstep(.80, .73, abs(h.x) + (h.y - 1.30) * .2); }
  if (abs(r.x) > .04) { float t = (sign(r.x) * .86 - p.x) / r.x; vec3 h = p + r * t; v = max(v, smoothstep(1.28, 1.33, h.y) * smoothstep(1.78, 1.73, h.y) * smoothstep(-.80, -.72, h.z - (h.y - 1.30) * .75) * smoothstep(.62, .56, h.z)); }
  if (r.z > .04) { float t = (.93 - p.z) / r.z; vec3 h = p + r * t; v = max(v, smoothstep(1.32, 1.36, h.y) * smoothstep(1.74, 1.70, h.y) * smoothstep(.66, .60, abs(h.x))); } return v; }
`;
const N = (v, d) => (v ?? d).toFixed(4);
const ADD = o => `
{ IncidentLight dl; dl.visible = true; float hE = 0.; vec3 hC = vec3(0.); vec3 nW = normalize((vec4(geometryNormal, 0.) * viewMatrix).xyz); ${o.shadow === false ? 'float sh = 1.;' : 'float sh = uLow + uHigh + uBar > 0. ? shadowS(vW) : 1.;'}
  ${o.cab ? '' : `#define PUT(W, COL, EE) { hE += EE; hC += COL * EE; dl.direction = (viewMatrix * vec4(W, 0.)).xyz; dl.color = COL * EE * ${N(o.gain, .62)}; RE_Direct(dl, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight); ${o.wrap ? `{ float nl = dot(nW, W); float wr = max(0., (nl + ${N(o.wrap)}) / (1. + ${N(o.wrap)})) - max(nl, 0.); reflectedLight.directDiffuse += COL * EE * ${N(o.gain, .62)} * max(wr, 0.) * vec3(.72, .86, 1.) * BRDF_Lambert(material.diffuseColor); }` : ''} }
  if (uLow + uHigh > 0.) for (int k = 0; k < 2; k++) { vec3 v = vW - uHP[k]; float d2 = dot(v, v), d = sqrt(d2); vec3 w = v / d; float b = (beam(w) + (uLow * .013 + uHigh * .004) * smoothstep(.40, .95, dot(w, uHF))) * (k == 0 ? uHK.x : uHK.y); if (b < .5) continue; float E = b / (d2 + 2.5) * exp(-uSig * d * .75) * sh; E /= 1. + E * ${N(o.soft, .030)}; PUT((-w), uHC, E) }
  if (uFogL > 0.) { vec3 v = vW - uFP; float d2 = dot(v, v), d = sqrt(d2); vec3 w = v / d; float E = fogBeam(w) / (d2 + 2.) * exp(-uSig * d * .75); if (E > .001) PUT((-w), AMBER, E) }
  if (uBar > 0.) { vec3 v = vW - uBP; float d2 = dot(v, v), d = sqrt(d2); vec3 w = v / d; float E = barBeam(w) / (d2 + 2.) * exp(-uSig * d * .75); E /= 1. + E * .03; if (E > .001) PUT((-w), vec3(.93, .97, 1.), E) }`}
  for (int i = 0; i < NL; i++) { if (i >= uNL) break; vec3 v = uLP[i].xyz - vW; float d2 = dot(v, v), d = sqrt(d2); if (d > uLP[i].w) continue; vec3 w = v / d; float E = cone(i, w) * win(d, uLP[i].w) / (d2 + .45) * exp(-uSig * d * .75); ${o.cab ? 'E *= cabVis(vW, w);' : ''} if (E * dot(uLC[i].rgb, vec3(1.)) < .0004) continue; dl.direction = (viewMatrix * vec4(w, 0.)).xyz; dl.color = uLC[i].rgb * E; RE_Direct(dl, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight); ${o.wrap ? `{ float nl = dot(nW, w); reflectedLight.directDiffuse += dl.color * (max(0., (nl + ${N(o.wrap)}) / (1. + ${N(o.wrap)})) - max(nl, 0.)) * BRDF_Lambert(material.diffuseColor); }` : ''} }
  ${o.cab ? `{ vec3 pc = (uW2C * vec4(vW, 1.)).xyz, nc = mat3(uW2C) * nW; // glow of the lit snow coming in through the glass
    vec3 toW = vec3(clamp(pc.x, -.55, .55), 1.56, -.78 - .20 * smoothstep(-.5, -1.0, pc.z)) - pc; float dw = length(toW); float k = max(0., dot(nc, toW / max(dw, .01)) * .75 + .25) / (.35 + dw * dw * 2.2); k *= smoothstep(-.02, .10, dot(WP - pc, WN) + .10 * step(1.285, pc.y)); reflectedLight.indirectDiffuse += uGlow * k * 2.2 * BRDF_Lambert(material.diffuseColor);
    reflectedLight.indirectDiffuse += uCabA * (.45 + .55 * dot(nc, vec3(0., -.25, .97)) + .25 * max(0., nc.y)) * smoothstep(1.5, .0, pc.z + .5) * BRDF_Lambert(material.diffuseColor);
    float side = max(0., -nc.x * sign(pc.x) * .3 + .5) * .40; reflectedLight.indirectDiffuse += uGlow * side * smoothstep(.90, 1.40, pc.y) * BRDF_Lambert(material.diffuseColor);
    for (int i = 0; i < ${NIN}; i++) { vec3 v = uIn[i].xyz - pc; float d2 = dot(v, v), d = sqrt(d2); dl.direction = (viewMatrix * vec4(transpose(mat3(uW2C)) * (v / d), 0.)).xyz; vec3 Ei = uInC[i].rgb * win(d, uIn[i].w) / (d2 + .012); float wl = clamp((dot(nc, v / d) + .55) / 1.55, 0., 1.); reflectedLight.directDiffuse += Ei * wl * wl * .95 * g_ao * BRDF_Lambert(material.diffuseColor); float r0 = material.roughness; material.roughness = max(r0, .5); vec3 k0 = reflectedLight.directDiffuse; dl.color = Ei * .55 * g_ao; RE_Direct(dl, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight); reflectedLight.directDiffuse = k0; material.roughness = r0; } reflectedLight.indirectDiffuse *= g_ao; reflectedLight.indirectSpecular *= g_ao; if (g_fz > 0.) { float fz = pow(1. - max(dot(normal, geometryViewDir), 0.), 2.6); reflectedLight.indirectDiffuse += (uGlow * .030 + uCabA * .35 + uInC[0].rgb * .10) * fz * g_ao; } }` : `${o.body ? 'vec3 nb = mat3(uW2C) * nW; reflectedLight.indirectDiffuse += uGlow * (.22 + .9 * max(0., -nb.z) + .5 * max(0., nb.y)) * 4. * BRDF_Lambert(material.diffuseColor);' : ''} reflectedLight.indirectDiffuse += uAmb * (.55 + .45 * nW.y) * g_ao * BRDF_Lambert(material.diffuseColor) * 3.14159;
    if (dot(uMoon, vec3(1.)) > 0.) { float nl = dot(nW, uMoonD); dl.direction = (viewMatrix * vec4(uMoonD, 0.)).xyz; dl.color = uMoon; RE_Direct(dl, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight); ${o.wrap ? 'reflectedLight.directDiffuse += uMoon * (max(0., (nl + .25) / 1.25) - max(nl, 0.)) * vec3(.7, .85, 1.) * BRDF_Lambert(material.diffuseColor);' : ''} }`}
  ${o.retro ? `{ totalEmissiveRadiance += diffuseColor.rgb * hC * ${N(+o.retro)}${o.retroMask ? ' * (' + o.retroMask + ')' : ''} * smoothstep(.02, .3, dot(geometryNormal, geometryViewDir)); }` : ''}
  ${o.after || ''} }
`;
// Every material in the sim goes through here. o: cab (inside), wrap (snow lets light in), retro (gives light back), gain, after, pars, map, nor, rough, emi
export function lit(U, m, o = {}) {
  const prev = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { prev?.call(m, s, r); Object.assign(s.uniforms, U, o.uniforms || {}); if (!s.vertexShader.includes('varying vec3 vW;')) worldPos(s);
    if (o.vpars) s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + o.vpars); if (o.vnor) s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + o.vnor); if (o.vmain) s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + o.vmain);
    const has = s.fragmentShader.includes('varying vec3 vW;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${has ? '' : 'varying vec3 vW; varying vec3 vWN;'}\n${LAMPS}float g_ao = 1., g_fz = 0.;\n${o.cab ? `uniform vec4 uIn[${NIN}], uInC[${NIN}];` + CAB : ''}${o.air ? AIR : ''}${o.noise ? NOISE_GLSL : ''}${o.pars || ''}`).replace('#include <lights_fragment_begin>', '#include <lights_fragment_begin>\n' + ADD(o));
    if (o.near) s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', 'if (uInside < .5) { float nd = length(vW - cameraPosition); if (nd < 4.2 && fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453) > smoothstep(2.2, 4.2, nd)) discard; }\n#include <map_fragment>').replace('#include <common>', '#include <common>\nuniform float uInside;');
    if (o.map) s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n' + o.map); if (o.rough) s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + o.rough); if (o.nor) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + o.nor); if (o.emi) s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + o.emi); };
  const id = [o.body, o.soft, o.near, o.cab, o.retro, o.retroMask, o.gain, o.after, o.pars, o.map, o.rough, o.nor, o.emi, o.vmain, o.vnor, o.shadow, o.wrap, o.air, o.noise].join('|'); m.customProgramCacheKey = () => id + (prev ? m.uuid : ''); return m; }
// snow lying on top of anything: add to a material's options. k: how easily it settles, wx: crusted on the windward side
export const settled = (k = .5, wx = .35) => ({ wrap: .25, noise: true, pars: 'float g_sn = 0.;', map: `{ vec3 nn = normalize(vWN); vec2 q = vW.xz + vW.y * .37; float n = sp_n(q * 3.1) * .55 + sp_n(q * 11. + vW.y * 5.) * .3 + sp_n(q * 37.) * .15; float up = nn.y + (n - .5) * .55, wd = dot(nn, normalize(vec3(-1., .1, -.25))) + (n - .5) * .8; g_sn = max(smoothstep(${N(1 - k)}, ${N(1.12 - k)}, up), smoothstep(${N(1 - wx)}, ${N(1.2 - wx)}, wd)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.80, .845, .90) * (.82 + .26 * n), g_sn); }`, rough: 'roughnessFactor = mix(roughnessFactor, .82, g_sn);', nor: '{ float ns = g_sn; vec3 up = (viewMatrix * vec4(0., 1., 0., 0.)).xyz; normal = normalize(normal + up * .35 * ns); }' });

// ---- the haze: fine snow too small to see as flakes. starts outside the cab, keeps beam shape ----
export function installFog(post, U) {
  const m = post.mFog, head = m.fragmentShader.slice(0, m.fragmentShader.indexOf('uniform vec3 camPos')); Object.assign(m.uniforms, U);
  m.fragmentShader = head + `uniform vec3 camPos; uniform float maxDist; uniform int steps; uniform vec3 uFogAmb; uniform float uInside, uAir, uAirP;
  ${LAMPS}${AIR}${CAB}
  float phase(float c, float g){ float k = g * g; return .030 + .0500 * (1. - k) / pow(max(1. + k - 2. * g * c, 1e-3), 1.5); }
  float baseDen(vec3 p){ return mix(uDen.x, uDen.y, clamp(dot(p - uCar, uCarF) / 90., 0., 1.)); }
  float dens(vec3 p){ float h = max(roadH(p), 0.), d = baseDen(p) * gustAt(p); d += uDen.z * exp(-h * 3.2) * (.18 + 1.2 * ribbon(p.xz)); return d * (1. - .985 * under(p)); }
  void main(){ float d = rawDepth(vUv); vec3 vp = viewPos(vUv, min(d, .99999)); float full = length(vp); vec3 rd = normalize((camWorld * vec4(vp, 0.)).xyz); float t0 = .02;
    if (uInside > .5) { vec3 o1 = (uW2C * vec4(camPos, 1.)).xyz, r = mat3(uW2C) * rd; float dn = dot(r, WN), tw = dn > .01 ? dot(WP - o1, WN) / dn : 1e3; vec3 lo = vec3(-.90, .3, -1.1), hi = vec3(.90, 1.88, .95), q = (mix(lo, hi, step(0., r)) - o1) / r; t0 = max(.02, min(tw, min(q.x, min(q.y, q.z)))); }
    float L = min(full, maxDist); if (L <= t0) { o = vec4(0., 0., 0., 1.); return; }
    float T = 1., j = bayer(gl_FragCoord.xy), n = float(steps); vec3 S = vec3(0.);
    for (int i = 0; i < steps; i++) { float u0 = float(i) / n, u1 = float(i + 1) / n, u = (float(i) + j) / n, R = L - t0; float t = t0 + R * u * u, dt = R * (u1 * u1 - u0 * u0); vec3 p = camPos + rd * t; float den = dens(p); if (den < 1e-5) continue;
      vec3 li = uFogAmb * (.75 + .5 * smoothstep(0., 12., roadH(p))) + uMoon * phase(dot(rd, uMoonD), .6) * 2.2;
      if (uLow + uHigh > 0.) { float sh = shadowH(p); for (int k = 0; k < 2; k++) { vec3 v = p - uHP[k]; float d2 = dot(v, v), dl = sqrt(d2); vec3 w = v / dl; float b = beam(w) * (k == 0 ? uHK.x : uHK.y); float c = -dot(rd, w); li += uAir * uHA * (b * sh / max(d2, .15) * exp(-uSig * dl) * phase(c, .55) + (uLow * .0010 + uHigh * .0014) * exp(-uSig * dl) / (dl + 1.2)); } }
      if (uFogL > 0.) { vec3 v = p - uFP; float d2 = dot(v, v), dl = sqrt(d2); vec3 w = v / dl; li += uAir * AMBER * (fogBeam(w) / max(d2, .25) * exp(-uSig * dl) * phase(-dot(rd, w), .55) + uFogL * .0006 * exp(-uSig * dl) / (dl + 1.)); }
      if (uBar > 0.) { vec3 v = p - uBP; float d2 = dot(v, v), dl = sqrt(d2); vec3 w = v / dl; li += uAir * vec3(.93, .97, 1.) * barBeam(w) / max(d2, .25) * exp(-uSig * dl) * phase(-dot(rd, w), .55); }
      float e = exp(-den * dt); S += T * li * (1. - e); T *= e; if (T < .003) break; }
    // every other lamp: samples spread by angle around the lamp, so halos are smooth at any distance
    for (int i = 0; i < NL; i++) { if (i >= uNL) break; vec3 v = uLP[i].xyz - camPos; float dv = length(v); if (dv > uLP[i].w * 1.6 || dot(uLC[i].rgb, vec3(1.)) < .001) continue; float b = dot(v, rd), h = sqrt(max(dv * dv - b * b, .0006 * dv * dv + .004)), a0 = atan((t0 - b) / h), a1 = atan((L - b) / h), sg = max(uSig * .6, dens(uLP[i].xyz)); if (sg < 1e-4) continue; float sum = 0., nn = gustAt(camPos + rd * clamp(b, t0, L)) * .7 + .3;
      for (int k = 0; k < 6; k++) { float t = b + h * tan(mix(a0, a1, (float(k) + j) / 6.)); vec3 p = camPos + rd * t, tl = uLP[i].xyz - p; float dl = length(tl); tl /= dl; float x = t - t0 + dl; sum += cone(i, tl) * win(dl, uLP[i].w) * (phase(dot(rd, tl), .62) * exp(-sg * x * .9) + .025 * exp(-sg * x * .42)); }
      S += uAirP * uLC[i].rgb * sg * nn * sum * (a1 - a0) / (h * 6.); }
    o = vec4(min(S, vec3(60.)), T); }`; m.needsUpdate = true; }

// ---------- the lamps of this frame. the ones that matter most are sent to the shaders ----------
export class Lamps { constructor(U) { this.U = U; this.a = []; this.n = 0; this.act = []; }
  clear() { this.n = 0; }
  // render space, colour, candela, reach, and for a spot its direction and edge cosines
  add(x, y, z, c, I, R, dx, dy, dz, co = -2, ci = 0) { const l = this.a[this.n] ||= { p: new THREE.Vector4(), d: new THREE.Vector4(), c: new THREE.Vector4(), w: 0, own: 0 }; this.n++; l.own = 0; l.p.set(x, y, z, R); l.c.set(c[0] * I, c[1] * I, c[2] * I, ci); const n = co > -1.5 ? 1 / Math.hypot(dx, dy, dz) : 0; l.d.set((dx || 0) * n, (dy || 0) * n, (dz || 0) * n, co); return l; }
  send(g) { const { U, a, act } = this, n = this.n; act.length = 0; for (let i = 0; i < n; i++) { const l = a[i], dx = l.p.x - g.x, dy = l.p.y - g.y, dz = l.p.z - g.z, d2 = dx * dx + dy * dy + dz * dz; l.w = l.own ? 1e6 : Math.max(l.c.x, l.c.y, l.c.z) / (d2 + 30) * (d2 > (l.p.w * 2.2) ** 2 ? .001 : 1); act.push(l); } act.sort((p, q) => q.w - p.w); const N = Math.min(NL, n); U.uNL.value = N; for (let i = 0; i < N; i++) { U.uLP.value[i].copy(act[i].p); U.uLD.value[i].copy(act[i].d); U.uLC.value[i].copy(act[i].c); } return N; } }
