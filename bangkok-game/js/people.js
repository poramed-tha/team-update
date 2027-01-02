// โหลดคนที่อบจากข้อมูล MakeHuman (CC0): ผิว กระดูก กล้ามเนื้อหน้า ผม เสื้อผ้า
import * as THREE from 'three';
const dec = (s, T) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new T(u.buffer); };
// ลมที่ขยับผมและชายเสื้อ: ใช้ร่วมกันทุกวัสดุของคนเดียวกัน
const windChunk = `
#ifdef SWAY
 float sw=sway*sway; vec3 wp=transformed; float ph=uT*7.+position.y*13.+position.x*9.;
 vec3 fl=uWind+(vec3(sin(ph),sin(ph*1.3+2.)*.6,cos(ph*.9+1.))*.35+vec3(sin(ph*2.3+position.z*21.),0.,cos(ph*1.9))*.2)*uGust;
 transformed+=fl*sw*SWAY;
#endif`;
function windy(m, u, amp) {
  m.defines = { ...m.defines, SWAY: amp.toFixed(3) };
  m.onBeforeCompile = s => { s.uniforms.uWind = u.uWind; s.uniforms.uGust = u.uGust; s.uniforms.uT = u.uT; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float sway;uniform vec3 uWind;uniform float uGust,uT;').replace('#include <skinning_vertex>', '#include <skinning_vertex>' + windChunk); };
  m.customProgramCacheKey = () => 'sway' + amp + m.type; return m;
}
// ผิว: แสงซึมใต้ผิวแบบประหยัด (wrap แดงที่ขอบเงา) + ไรน้ำมันตามร่องผิว
function skinny(m) {
  m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
  #if NUM_DIR_LIGHTS>0
   float nl=dot(normal,directionalLights[0].direction); float wr=smoothstep(-.45,.25,nl)-smoothstep(.0,.55,nl); reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(.34,.075,.035)*directionalLights[0].color*wr*.33;
  #endif
   float fr=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.); reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.5,.26,.2)*fr*.35;`); };
  m.customProgramCacheKey = () => 'skin'; return m;
}
const texCache = {}, loader = new THREE.TextureLoader();
const tx = (url, srgb) => texCache[url] || (texCache[url] = loader.loadAsync(url).then(t => { t.flipY = true; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; }));

const cache = {};
async function data(dir, name) {
  const d = await (await fetch(`${dir}/${name}.json`)).json(); const T = {}; await Promise.all(Object.entries(d.tex).map(async ([k, f]) => T[k] = await tx(`${dir}/${f}`, !k.endsWith('_n')))); d.T = T;
  for (const p of d.parts) {
    const g = new THREE.BufferGeometry(); const A = (n, a, s, norm) => g.setAttribute(n, new THREE.BufferAttribute(a, s, norm)); const pos = dec(p.pos, Float32Array);
    A('position', pos, 3); const n8 = dec(p.nor, Int8Array), nf = new Float32Array(n8.length); for (let i = 0; i < nf.length; i++) nf[i] = n8[i] / 127; A('normal', nf, 3); A('uv', dec(p.uv, Float32Array), 2); A('skinIndex', dec(p.ji, Uint8Array), 4); A('skinWeight', dec(p.jw, Uint8Array), 4, true); if (p.sway) A('sway', dec(p.sway, Uint8Array), 1, true);
    g.setIndex(new THREE.BufferAttribute(dec(p.idx, Uint16Array), 1)); const names = Object.keys(p.morph); if (names.length) { g.morphTargetsRelative = true; g.morphAttributes.position = names.map(k => { const ix = dec(p.morph[k][0], Uint16Array), v = dec(p.morph[k][1], Int16Array), f = new Float32Array(pos.length); ix.forEach((i, j) => { f[i * 3] = v[j * 3] / 5e4; f[i * 3 + 1] = v[j * 3 + 1] / 5e4; f[i * 3 + 2] = v[j * 3 + 2] / 5e4; }); return new THREE.BufferAttribute(f, 3); }); }
    p.names = names; p.geo = g;
  } return d;
}
export async function loadPerson(dir, name, { shadow = true, low = false } = {}) {
  const d = await (cache[name] || (cache[name] = data(dir, name))); const root = new THREE.Group(), bones = d.bones.map(b => { const o = new THREE.Bone(); o.name = b[0]; return o; }), B = {}, rest = {};
  d.bones.forEach((b, i) => { const p = b[1] < 0 ? null : d.bones[b[1]]; bones[i].position.set(b[2] - (p ? p[2] : 0), b[3] - (p ? p[3] : 0), b[4] - (p ? p[4] : 0)); (p ? bones[b[1]] : root).add(bones[i]); B[b[0]] = bones[i]; rest[b[0]] = new THREE.Vector3(b[2], b[3], b[4]); });
  root.updateMatrixWorld(true); const sk = new THREE.Skeleton(bones), U = d.U && low ? d.U : (d.U = { uWind: { value: new THREE.Vector3() }, uGust: { value: 0 }, uT: { value: 0 } }), T = d.T, S = THREE.MeshStandardMaterial, P = THREE.MeshPhysicalMaterial;
  const mats = d.mats || (d.mats = {
    body: skinny(new S({ map: T.body, bumpMap: low ? null : T.body, bumpScale: .45, roughness: .52 })), eyes: new P({ map: T.eyes, alphaTest: .5, roughness: .06, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: 1.5 }), teeth: new S({ map: T.teeth || null, roughness: .25 }),
    hair: windy(new S({ map: T.hair, alphaTest: .42, side: 2, roughness: .44, bumpMap: low ? null : T.hair, bumpScale: 2.5, envMapIntensity: 1 }), U, d.amp || .1), eyebrows: new S({ map: T.eyebrows || null, transparent: true, depthWrite: false, side: 2, roughness: .8, polygonOffset: true, polygonOffsetFactor: -3 }), eyelashes: new S({ map: T.eyelashes || null, transparent: true, depthWrite: false, side: 2, roughness: .7, color: 0x222222 }),
    outfit: windy(new S({ map: T.outfit, normalMap: T.outfit_n || null, normalScale: new THREE.Vector2(1.5, 1.5), side: 2, roughness: .86 }), U, .045), shoes: new S({ map: T.shoes, normalMap: T.shoes_n || null, roughness: .5 }) });
  if (!low) mats.hair.alphaToCoverage = true;
  const meshes = d.parts.map(p => { const m = new THREE.SkinnedMesh(p.geo, mats[p.name]); m.name = p.name; m.bind(sk, new THREE.Matrix4()); m.frustumCulled = false; m.castShadow = shadow && !/eye|teeth/.test(p.name); m.receiveShadow = true; m.userData.names = p.names; root.add(m); return m; });
  const morphs = {}; for (const m of meshes) m.userData.names.forEach((n, i) => (morphs[n] || (morphs[n] = [])).push([m.morphTargetInfluences, i]));
  return { root, B, rest, ends: d.ends, h: d.h, U, meshes, mats, morph(n, v) { const a = morphs[n]; if (a) for (const [t, i] of a) t[i] = v; } };
}
