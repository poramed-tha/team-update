// ท่อเรนเดอร์: bloom + tone mapping + ปรับสีท้ายภาพ
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

const Grade = { uniforms: { tDiffuse: { value: null }, t: { value: 0 }, vig: { value: .3 }, warn: { value: 0 }, blur: { value: 0 } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec2 v;uniform sampler2D tDiffuse;uniform float t,vig,warn,blur;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+t)*43758.5453);}
  void main(){vec2 d=v-.5;vec3 c=texture2D(tDiffuse,v).rgb;if(blur>.001){for(int i=1;i<6;i++)c+=texture2D(tDiffuse,v-d*float(i)*blur*.022).rgb;c/=6.;}
  c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.12);c=mix(c,c*c*(3.-2.*c),.22);c*=1.-vig*smoothstep(.25,.85,length(d)*1.25);c=mix(c,vec3(.75,.05,.08),warn*smoothstep(.3,.75,length(d)));c+=(h(v)-.5)*.022;gl_FragColor=vec4(c,1.);}` };

export class RenderPipe {
  constructor(el, quality) {
    const r = this.r = new THREE.WebGLRenderer({ antialias: !quality, powerPreference: 'high-performance' }); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.info.autoReset = false; el.append(r.domElement);
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(62, 1, .15, 1300); this.q = quality; this.dpr = Math.min(devicePixelRatio || 1, quality ? 1.5 : 1.35); this.scale = 1; this.direct = !quality;
    const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: quality ? 2 : 0 }); this.comp = new EffectComposer(r, rt); this.comp.addPass(new RenderPass(this.scene, this.cam)); this.bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), .42, .55, .95); this.comp.addPass(this.bloom); this.comp.addPass(new OutputPass()); this.grade = new ShaderPass(Grade); this.comp.addPass(this.grade);
  }
  resize(w, h) { this.w = w; this.h = h; this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); const d = this.dpr * this.scale; this.r.setPixelRatio(d); this.r.setSize(w, h); if (!this.direct) { this.comp.setPixelRatio(d); this.comp.setSize(w, h); } }
  setWorld(w) { this.scene.fog = w.fogObj; this.r.toneMappingExposure = w.S.exp; this.scene.environment = w.env(this.r); this.scene.environmentIntensity = w.S.env; this.bloom.strength = w.night ? .5 : w.dark ? .34 : .16; this.bloom.threshold = w.night ? .9 : 1.25; }
  adapt(ms) { // ลดความละเอียดเมื่อเครื่องไม่ไหว ถ้ายังไม่พอให้ตัดขั้นตอนตกแต่งภาพออก
    this.avg = this.avg ? this.avg * .96 + Math.min(ms, 120) * .04 : ms; this.tick = (this.tick || 0) + 1; if (this.tick < 50) return; if (this.avg > 21) { this.tick = 0; if (!this.direct && this.avg > 30) { this.direct = true; this.resize(this.w, this.h); } else if (this.scale > .6) { this.scale = Math.max(.6, this.scale - (this.avg > 32 ? .2 : .1)); this.resize(this.w, this.h); } else if (!this.slow) { this.slow = true; this.r.shadowMap.autoUpdate = false; } } else if (this.avg < 12 && this.scale < 1) { this.scale = Math.min(1, this.scale + .1); this.tick = -400; this.resize(this.w, this.h); }
  }
  render(dt) { this.r.info.reset(); this.f = (this.f || 0) + 1; if (this.direct) { this.r.shadowMap.autoUpdate = false; if (this.f % (this.slow ? 4 : 2) === 0) this.r.shadowMap.needsUpdate = true; this.r.render(this.scene, this.cam); } else { this.grade.uniforms.t.value = (this.grade.uniforms.t.value + dt) % 10; this.comp.render(dt); } this.calls = this.r.info.render.calls; this.tris = this.r.info.render.triangles; }
}
