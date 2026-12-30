// SimPack - Deep Fog: light in fog. One set of lamps lights every surface and the air itself,
// with real beam patterns, light lost on the way through the fog, and halos worked out per lamp.
// Produced by Jack Orville Rose Jr
import * as THREE from 'three';
import { worldPos, NOISE_GLSL } from '../../core/materials.js';
export const NL = 10, NIN = 3;
const V = v => ({ value: v }), v3 = () => new THREE.Vector3(), arr = n => Array.from({ length: n }, () => new THREE.Vector4());

export const makeUniforms = () => ({ uNL: V(0), uLP: V(arr(NL)), uLD: V(arr(NL)), uLC: V(arr(NL)), uHP: V([v3(), v3()]), uFP: V(v3()), uHF: V(v3()), uHR: V(v3()), uHU: V(v3()), uHC: V(new THREE.Color(1, .93, .80)), uHA: V(new THREE.Color(.87, .955, 1.04)), uCabA: V(new THREE.Color(.026, .0195, .0125)), uLow: V(0), uHigh: V(0), uFogL: V(0), uSig: V(.1),
  uAmb: V(new THREE.Color(.004, .005, .007)), uMoon: V(new THREE.Color(0, 0, 0)), uMoonD: V(new THREE.Vector3(.3, .5, -.8).normalize()), uOrg: V(v3()), uTime: V(0), uShT: V(null), uShM: V(new THREE.Matrix4()), uShOn: V(0), uW2C: V(new THREE.Matrix4()), uGlow: V(new THREE.Color(0, 0, 0)), uGlowUp: V(0), uIn: V(arr(NIN)), uInC: V(arr(NIN)),
  uDen: V(new THREE.Vector4(.1, .1, 40, 0)), uCar: V(v3()), uCarF: V(v3()), uInside: V(1), uFogAmb: V(new THREE.Color(.004, .005, .0065)), uWet: V(1), uVeil: V(1), uSnow: V(0), uFrost: V(0), uRainF: V(0), uAir: V(.004), uAirP: V(.034) });

// ---- lamps, shared by surfaces and fog ----
export const LAMPS = `
#define NL ${NL}
uniform int uNL; uniform vec4 uLP[NL], uLD[NL], uLC[NL]; uniform vec3 uHP[2], uFP, uHF, uHR, uHU, uHC, uHA, uCabA, uAmb, uMoon, uMoonD, uOrg, uGlow; uniform float uLow, uHigh, uFogL, uSig, uShOn, uTime, uGlowUp, uSnow, uFrost; uniform sampler2D uShT; uniform mat4 uShM, uW2C;
// candela of one headlamp towards w: low beam has a sharp top edge that rises to the kerb, high beam is a round core
float beam(vec3 w){ float f = dot(w, uHF); if (f < .1) return 0.; float x = dot(w, uHR) / f, y = dot(w, uHU) / f, cut = -.012 + clamp(x - .01, 0., .28) * .16;
  float lo = smoothstep(cut + .016, cut - .040, y) * exp(min(0., y + .03) * 6.) * (.21 * exp(-x * x / .75) + .62 * exp(-(x - .05) * (x - .05) / .045 - (y + .05) * (y + .05) / .0045)) + .005 * exp(-(x * x + y * y) * 2.);
  float hi = exp(-x * x / .022 - y * y / .0075) + .13 * exp(-x * x / .30 - y * y / .055);
  return uLow * lo + uHigh * hi; }
float fogBeam(vec3 w){ float f = dot(w, uHF); if (f < .1) return 0.; float x = dot(w, uHR) / f, y = dot(w, uHU) / f; return uFogL * smoothstep(-.015, -.075, y) * exp(min(0., y + .1) * 1.6) * exp(-x * x / 1.3); }
const vec4 SUPK = vec4(1., 1./256., 1./65536., 1./16777216.) * (255./256.);
float shad1(vec3 s){ return step(s.z - .0009, dot(texture(uShT, s.xy), SUPK)); }
vec3 shC(vec3 p){ vec4 c = uShM * vec4(p, 1.); return c.w <= 0. ? vec3(-1.) : c.xyz / c.w; }
float shadowH(vec3 p){ if (uShOn < .5) return 1.; vec3 s = shC(p); if (any(lessThan(s.xy, vec2(.002))) || any(greaterThan(s.xy, vec2(.998))) || s.z > 1.) return 1.; return shad1(s); }
float shadowS(vec3 p){ if (uShOn < .5) return 1.; vec3 s = shC(p); if (any(lessThan(s.xy, vec2(.004))) || any(greaterThan(s.xy, vec2(.996))) || s.z > 1.) return 1.; const float e = .0009; return .2 * (shad1(s) + shad1(s + vec3(e, e*.4, 0.)) + shad1(s + vec3(-e, -e*.4, 0.)) + shad1(s + vec3(-e*.4, e, 0.)) + shad1(s + vec3(e*.4, -e, 0.))); }
float cone(int i, vec3 toL){ return uLD[i].w > -1.5 ? smoothstep(uLD[i].w, uLC[i].w, dot(-toL, uLD[i].xyz)) : 1.; }
float win(float d, float r){ float q = d / r; q *= q; q = max(0., 1. - q * q); return q * q; }
`;
// what the windows let through, for things inside the car
export const CAB = `
const vec3 WP = vec3(0., .945, -.95), WN = vec3(0., .781, -.624);
float cabVis(vec3 pw, vec3 ld){ vec3 p = (uW2C * vec4(pw, 1.)).xyz, r = mat3(uW2C) * ld; float v = 0.; float dn = dot(r, WN);
  if (dn > .03) { vec3 h = p + r * (dot(WP - p, WN) / dn); v = smoothstep(.95, 1.0, h.y) * smoothstep(1.41, 1.36, h.y) * smoothstep(.76, .68, abs(h.x) + (h.y - .95) * .3); }
  if (abs(r.x) > .04) { float t = (sign(r.x) * .80 - p.x) / r.x; vec3 h = p + r * t; v = max(v, smoothstep(.92, .98, h.y) * smoothstep(1.38, 1.33, h.y) * smoothstep(-.78, -.70, h.z - (h.y - .95) * 1.15) * smoothstep(2., 1.9, h.z)); }
  if (r.z > .04) { float t = (2.2 - p.z) / r.z; vec3 h = p + r * t; v = max(v, smoothstep(.97, 1.02, h.y) * smoothstep(1.35, 1.30, h.y) * smoothstep(.64, .58, abs(h.x))); } return v; }
`;
const ADD = o => `
{ IncidentLight dl; dl.visible = true; float hE = 0.; ${o.shadow === false ? 'float sh = 1.;' : 'float sh = uLow + uHigh > 0. ? shadowS(vW) : 1.;'}
  ${o.cab ? '' : `for (int k = 0; k < 2; k++) { vec3 v = vW - uHP[k]; float d2 = dot(v, v), d = sqrt(d2); vec3 w = v / d; float b = beam(w) + (uLow * .013 + uHigh * .004) * smoothstep(.45, .95, dot(w, uHF)); if (b < .5) continue; float E = b / (d2 + 2.5) * exp(-uSig * d * .62) * sh; E /= 1. + E * ${(o.soft ?? .032).toFixed(4)}; hE += E; dl.direction = (viewMatrix * vec4(-w, 0.)).xyz; dl.color = uHC * E * ${(o.gain ?? .62).toFixed(2)}; RE_Direct(dl, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight); }
  if (uFogL > 0.) { vec3 v = vW - uFP; float d2 = dot(v, v), d = sqrt(d2); vec3 w = v / d; float E = fogBeam(w) / (d2 + 2.) * exp(-uSig * d * .62); if (E > .001) { hE += E; dl.direction = (viewMatrix * vec4(-w, 0.)).xyz; dl.color = vec3(1., .78, .42) * E * ${(o.gain ?? 1).toFixed(2)}; RE_Direct(dl, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight); } }`}
  for (int i = 0; i < NL; i++) { if (i >= uNL) break; vec3 v = uLP[i].xyz - vW; float d2 = dot(v, v), d = sqrt(d2); if (d > uLP[i].w) continue; vec3 w = v / d; float E = cone(i, w) * win(d, uLP[i].w) / (d2 + .45) * exp(-uSig * d * .62); ${o.cab ? 'E *= cabVis(vW, w);' : ''} if (E * dot(uLC[i].rgb, vec3(1.)) < .0004) continue; dl.direction = (viewMatrix * vec4(w, 0.)).xyz; dl.color = uLC[i].rgb * E; RE_Direct(dl, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight); }
  vec3 nW = normalize((vec4(geometryNormal, 0.) * viewMatrix).xyz);
  ${o.cab ? `{ vec3 pc = (uW2C * vec4(vW, 1.)).xyz, nc = mat3(uW2C) * nW; // glow of the lit fog coming in through the glass
    vec3 toW = vec3(clamp(pc.x, -.55, .55), 1.17, -.68 - .25 * smoothstep(-.4, -.9, pc.z)) - pc; float dw = length(toW); float k = max(0., dot(nc, toW / max(dw, .01)) * .75 + .25) / (.35 + dw * dw * 2.2); k *= smoothstep(-.02, .10, dot(vec3(0., .945, -.95) - pc, WN) + .10 * step(.93, pc.y)); reflectedLight.indirectDiffuse += uGlow * k * 2.2 * BRDF_Lambert(material.diffuseColor);
    reflectedLight.indirectDiffuse += uCabA * (.45 + .55 * dot(nc, vec3(0., -.25, .97)) + .25 * max(0., nc.y)) * smoothstep(1.5, .0, pc.z + .5) * BRDF_Lambert(material.diffuseColor);
    float side = max(0., -nc.x * sign(pc.x) * .3 + .5) * .40; reflectedLight.indirectDiffuse += uGlow * side * smoothstep(.55, 1.05, pc.y) * BRDF_Lambert(material.diffuseColor);
    for (int i = 0; i < ${NIN}; i++) { vec3 v = uIn[i].xyz - pc; float d2 = dot(v, v), d = sqrt(d2); dl.direction = (viewMatrix * vec4(transpose(mat3(uW2C)) * (v / d), 0.)).xyz; vec3 Ei = uInC[i].rgb * win(d, uIn[i].w) / (d2 + .012); float wl = clamp((dot(nc, v / d) + .55) / 1.55, 0., 1.); reflectedLight.directDiffuse += Ei * wl * wl * .95 * g_ao * BRDF_Lambert(material.diffuseColor); float r0 = material.roughness; material.roughness = max(r0, .5); vec3 k0 = reflectedLight.directDiffuse; dl.color = Ei * .55 * g_ao; RE_Direct(dl, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight); reflectedLight.directDiffuse = k0; material.roughness = r0; } reflectedLight.indirectDiffuse *= g_ao; reflectedLight.indirectSpecular *= g_ao; if (g_fz > 0.) { float fz = pow(1. - max(dot(normal, geometryViewDir), 0.), 2.6); reflectedLight.indirectDiffuse += (uGlow * .030 + uCabA * .35 + uInC[0].rgb * .10) * fz * g_ao; } }` : `${o.body ? 'vec3 nb = mat3(uW2C) * nW; reflectedLight.indirectDiffuse += uGlow * (.22 + .9 * max(0., -nb.z) + .5 * max(0., nb.y)) * 4. * BRDF_Lambert(material.diffuseColor);' : ''} reflectedLight.indirectDiffuse += uAmb * (.55 + .45 * nW.y) * BRDF_Lambert(material.diffuseColor) * 3.14159;
    if (dot(uMoon, vec3(1.)) > 0.) { dl.direction = (viewMatrix * vec4(uMoonD, 0.)).xyz; dl.color = uMoon; RE_Direct(dl, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight); }`}
  ${o.retro ? `{ float rt = hE; for (int i = 0; i < 0; i++) rt += 0.; totalEmissiveRadiance += diffuseColor.rgb * uHC * rt * ${(+o.retro).toFixed(3)}${o.retroMask ? ' * (' + o.retroMask + ')' : ''} * smoothstep(.02, .3, dot(geometryNormal, geometryViewDir)); }` : ''}
  ${o.after || ''} }
`;
// Every material in the sim goes through here. o: cab (inside the car), retro (gives light back), gain, after (GLSL), pars, map (GLSL after the colour map)
export function lit(U, m, o = {}) {
  const prev = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { prev?.call(m, s, r); Object.assign(s.uniforms, U, o.uniforms || {}); if (!s.vertexShader.includes('varying vec3 vW;')) worldPos(s);
    if (o.vpars) s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + o.vpars); if (o.vmain) s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + o.vmain);
    const has = s.fragmentShader.includes('varying vec3 vW;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${has ? '' : 'varying vec3 vW; varying vec3 vWN;'}\n${LAMPS}float g_ao = 1., g_fz = 0.;\n${o.cab ? `uniform vec4 uIn[${NIN}], uInC[${NIN}];` + CAB : ''}${o.noise ? NOISE_GLSL : ''}${o.pars || ''}`).replace('#include <lights_fragment_begin>', '#include <lights_fragment_begin>\n' + ADD(o));
    if (o.near) s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', 'if (uInside < .5) { float nd = length(vW - cameraPosition); if (nd < 4.2 && fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453) > smoothstep(2.2, 4.2, nd)) discard; }\n#include <map_fragment>').replace('#include <common>', '#include <common>\nuniform float uInside;');
    if (o.map) s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n' + o.map); if (o.rough) s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + o.rough); if (o.nor) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + o.nor); if (o.emi) s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + o.emi); };
  const id = [o.body, o.soft, o.near, o.cab, o.retro, o.retroMask, o.gain, o.after, o.pars, o.map, o.rough, o.nor, o.emi, o.vmain, o.shadow].join('|'); m.customProgramCacheKey = () => id + (prev ? m.uuid : ''); return m; }

// ---- the fog pass, replaces the engine's march for this sim: starts outside the car, keeps beam shape, no dotted halos ----
export function installFog(post, U) {
  const m = post.mFog, head = m.fragmentShader.slice(0, m.fragmentShader.indexOf('uniform vec3 camPos')); Object.assign(m.uniforms, U);
  m.fragmentShader = head + `uniform vec3 camPos; uniform float maxDist, time; uniform int steps; uniform sampler3D tNoise; uniform vec4 uDen; uniform vec3 uCar, uCarF, uFogAmb; uniform float uInside, uVeil, uAir, uAirP;
  ${LAMPS}${CAB}
  float phase(float c, float g){ float k = g * g; return .0796 * (1. - k) / pow(max(1. + k - 2. * g * c, 1e-3), 1.5); }
  vec3 N3(vec3 p){ vec3 w = vec3(.55, .03, .22) * time; return vec3(texture(tNoise, vec3(p.x, p.y * 1.5, p.z) * .035 - w * .035).r, texture(tNoise, vec3(p.x, p.y * 1.7, p.z) * .11 - w * .16).r, texture(tNoise, vec3(p.x, p.y * 1.4, p.z) * .32 - w * .42).r); }
  float baseDen(vec3 p){ return mix(uDen.x, uDen.y, clamp(dot(p - uCar, uCarF) / 70., 0., 1.)); }
  float dens(vec3 p){ vec3 n = N3(p); float a = n.x * .5 + n.y * .33 + n.z * .17; float d = baseDen(p) * mix(.30, 1.9, smoothstep(.30, .68, a)); d *= 1. + 1.5 * exp(-max(p.y - uCar.y, 0.) * 1.6) * smoothstep(.45, .75, n.y); return d * smoothstep(5., -8., p.y - uDen.z + (n.x - .5) * 16.); }
  void main(){ float d = rawDepth(vUv); vec3 vp = viewPos(vUv, min(d, .99999)); float full = length(vp); vec3 rd = normalize((camWorld * vec4(vp, 0.)).xyz); float t0 = .02;
    if (uInside > .5) { vec3 o1 = (uW2C * vec4(camPos, 1.)).xyz, r = mat3(uW2C) * rd; float dn = dot(r, WN), tw = dn > .01 ? dot(WP - o1, WN) / dn : 1e3; vec3 lo = vec3(-.86, .3, -1.), hi = vec3(.86, 1.43, 2.3), q = (mix(lo, hi, step(0., r)) - o1) / r; t0 = max(.02, min(tw, min(q.x, min(q.y, q.z)))); }
    float L = min(full, maxDist); if (L <= t0) { o = vec4(0., 0., 0., 1.); return; }
    float T = 1., j = bayer(gl_FragCoord.xy), n = float(steps); vec3 S = vec3(0.);
    for (int i = 0; i < steps; i++) { float u0 = float(i) / n, u1 = float(i + 1) / n, u = (float(i) + j) / n, R = L - t0; float t = t0 + R * u * u, dt = R * (u1 * u1 - u0 * u0); vec3 p = camPos + rd * t; float den = dens(p); if (den < 1e-5) continue;
      vec3 li = uFogAmb * exp(-max(uDen.z - p.y, 0.) * .075) + uMoon * phase(dot(rd, uMoonD), .5) * exp(-max(uDen.z - p.y, 0.) * uSig * .5);
      if (uLow + uHigh > 0.) { float sh = shadowH(p); for (int k = 0; k < 2; k++) { vec3 v = p - uHP[k]; float d2 = dot(v, v), dl = sqrt(d2); vec3 w = v / dl; float b = beam(w); float c = -dot(rd, w); li += uAir * uHA * (b * sh / max(d2, .12) * (exp(-uSig * dl) * phase(c, .55) + .055 * exp(-uSig * dl * .45))); 
          li += uAir * uHA * (uLow * .010 + uHigh * .010) * uVeil * exp(-1.0 * uSig * dl) / (dl + .8); } }
      if (uFogL > 0.) { vec3 v = p - uFP; float d2 = dot(v, v), dl = sqrt(d2); vec3 w = v / dl; float b = fogBeam(w) / max(d2, .25); li += uAir * vec3(1., .78, .42) * (b * (exp(-uSig * dl) * phase(-dot(rd, w), .55) + .03 * exp(-uSig * dl * .5)) + uFogL * .006 * uVeil * exp(-uSig * dl) / (dl + .8)); }
      float e = exp(-den * dt); S += T * li * (1. - e); T *= e; if (T < .003) break; }
    // every other lamp: samples spread by angle around the lamp, so halos are smooth at any distance
    for (int i = 0; i < NL; i++) { if (i >= uNL) break; vec3 v = uLP[i].xyz - camPos; float dv = length(v); if (dv > uLP[i].w * 1.6 || dot(uLC[i].rgb, vec3(1.)) < .001) continue; float b = dot(v, rd), h = sqrt(max(dv * dv - b * b, .0006 * dv * dv + .004)), a0 = atan((t0 - b) / h), a1 = atan((L - b) / h), sg = baseDen(uLP[i].xyz) * smoothstep(5., -8., uLP[i].y - uDen.z); if (sg < 1e-4) continue; float sum = 0., nn = .55 + .9 * smoothstep(.3, .7, N3(camPos + rd * clamp(b, t0, L)).y);
      for (int k = 0; k < 6; k++) { float t = b + h * tan(mix(a0, a1, (float(k) + j) / 6.)); vec3 p = camPos + rd * t, tl = uLP[i].xyz - p; float dl = length(tl); tl /= dl; float x = t - t0 + dl; sum += cone(i, tl) * win(dl, uLP[i].w) * (phase(dot(rd, tl), .62) * exp(-sg * x * .9) + .030 * exp(-sg * x * .42)); }
      S += uAirP * uLC[i].rgb * sg * nn * sum * (a1 - a0) / (h * 6.); }
    o = vec4(min(S, vec3(60.)), T); }`; m.needsUpdate = true; }
