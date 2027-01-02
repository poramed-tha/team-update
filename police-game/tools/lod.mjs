// ทำโมเดลรุ่นเบาสำหรับใช้ในเกม: ลดสามเหลี่ยม + ย่อพื้นผิว (ใช้: node tools/lod.mjs)
import { NodeIO, PropertyType } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { prune, weld, simplifyPrimitive, textureCompress, dedup } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';
import { statSync } from 'fs';
await MeshoptSimplifier.ready;
const P = 'public/models/', R = (o = {}) => ({ skin: .45, uniform: .6, teeth: .3, lock: 1, hair: 1, eye: .5, metal: .4, cord: .4, ...o });
const drop = ['teeth', 'tongue', 'mouth'];
const jobs = [
  ['ton', 'g_ton', R({ cloth: .6, boot: .5 }), 1024, []], ['praew', 'g_praew', R({ skin: .4, uniform: 1 }), 1024, []],
  ['ton', 'g_cop', R({ skin: .22, uniform: .3, boot: .2, lock: .45, hair: .5, cord: .15, cloth: .35, leather: .4, gun: .4, metal: .25, eye: .2 }), 512, [...drop, 'chev', 'tag', 'crown', 'st1', 'st2', 'st3']],
  ['headman', 'g_headman', R({ skin: .4, uniform: .45 }), 1024, drop], ['waen', 'g_waen', R({ skin: .25, uniform: .8, boot: .25, lock: .45, eye: .2, gun: .3, metal: .25 }), 512, drop],
  ...['w2', 'w3', 'w4', 'w5'].map(n => [n, 'g_' + n, R({ skin: n === 'w3' ? .25 : .22, uniform: n === 'w2' ? .5 : .75, boot: .25, lock: .45, hair: .7, eye: .2, gun: .4 }), 512, drop]),
  ['v1', 'g_v1', R({ skin: .2, uniform: .7, sole: .5 }), 512, []], ['v2', 'g_v2', R({ skin: .2, uniform: .22, hair: .6, cloth: .3, sole: .5 }), 512, []], ['f1', 'g_f1', R({ skin: .2, uniform: .6, hair: .5, sole: .5 }), 512, []],
];
await Promise.all(jobs.map(async ([src, out, ratio, tex, rm]) => {
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS), d = await io.read(P + src + '.glb'); let a = 0, b = 0;
  for (const m of d.getRoot().listMeshes()) for (const p of m.listPrimitives()) { const n = p.getMaterial().getName(); if (rm.includes(n)) { p.dispose(); continue; } const c = p.getIndices().getCount() / 3; a += c; const r = ratio[n] ?? 1; if (tex <= 512) for (const t of p.listTargets()) p.removeTarget(t); if (r < 1) simplifyPrimitive(p, { simplifier: MeshoptSimplifier, ratio: r, error: .02 }); b += p.getIndices().getCount() / 3; }
  for (const n of d.getRoot().listNodes()) { const m = n.getMesh(); if (m && !m.listPrimitives().length) n.dispose(); }
  await d.transform(dedup({ propertyTypes: [PropertyType.TEXTURE, PropertyType.ACCESSOR] }), prune({ keepAttributes: true, keepLeaves: true }), textureCompress({ encoder: sharp, resize: [tex, tex], quality: 84 })); await io.write(P + out + '.glb', d);
  console.log(out, Math.round(a), '->', Math.round(b), (statSync(P + out + '.glb').size / 1024 | 0) + ' KB');
}));
