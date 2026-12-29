// ฉากท่าไม้ตาย: ภาพ 4 ช็อตจากสตอรี่บอร์ดของแต่ละตัว + แผนที่ความลึก → กล้องเคลื่อน 2.5 มิติแบบสโลว์โมชัน
// FEAT[id] = จุดเด่นของช็อต 1-3 ที่กล้องซูมเข้าไปหา [x,y,ซูม]
// CAM[id] = 4 ช็อต [x0,y0,ซูม0, x1,y1,ซูม1, เอียง(องศา), แรงลึก]  พิกัด 0..1 นับจากซ้ายบน
const CAM = {
  krai: [[.46, .32, 2.1, .56, .4, 1.2, -4, 1], [.45, .4, 1.12, .68, .42, 1.75, 2, 1.2], [.42, .42, 1.75, .66, .5, 1.3, -3, 1.3], [.57, .4, 2.3, .55, .55, 1.03, 0, 1.3]],
  phaen: [[.3, .82, 2, .52, .38, 1.55, -5, 1], [.55, .55, 1.9, .52, .5, 1.08, 5, 1.2], [.57, .7, 1.9, .57, .42, 1.12, 0, 1.2], [.62, .24, 2.1, .55, .5, 1.03, 0, 1.3]],
  thot: [[.52, .3, 2.2, .5, .38, 1.06, 3, 1], [.49, .72, 2, .5, .4, 1.08, 0, 1.3], [.52, .75, 1.6, .52, .4, 1.2, -2, 1.4], [.51, .2, 2, .51, .55, 1.03, 0, 1.3]],
  sida: [[.42, .34, 2.1, .62, .42, 1.3, -2, 1], [.52, .85, 2.2, .52, .5, 1.08, 6, 1.2], [.32, .66, 1.6, .56, .55, 1.12, -2, 1.2], [.52, .7, 2.2, .52, .5, 1.03, 0, 1.3]],
  rama: [[.36, .34, 2.1, .6, .38, 1.15, -3, 1], [.48, .72, 2, .47, .45, 1.1, 0, 1.2], [.28, .66, 1.9, .74, .3, 1.55, 6, 1.6], [.5, .5, 2.3, .5, .5, 1.03, 0, 1.3]],
  lak: [[.45, .32, 2.1, .6, .38, 1.2, -3, 1], [.22, .72, 1.8, .7, .34, 1.4, 3, 1.4], [.5, .4, 1.8, .5, .48, 1.12, -4, 1.3], [.5, .35, 2.3, .5, .52, 1.03, 0, 1.3]],
  aphai: [[.4, .32, 2.1, .54, .36, 1.15, -3, 1], [.3, .62, 1.5, .62, .36, 1.35, 3, 1.5], [.5, .5, 1.95, .52, .5, 1.1, 8, 1.3], [.24, .32, 2.1, .5, .5, 1.03, 0, 1.4]],
  phip: [[.34, .34, 2.1, .52, .38, 1.15, -2, 1], [.5, .7, 2.1, .5, .5, 1.05, 9, 1.1], [.5, .72, 1.8, .5, .5, 1.12, 0, 1.3], [.5, .66, 2.2, .5, .5, 1.03, 0, 1.3]],
  wan: [[.42, .32, 2.1, .54, .4, 1.15, 3, 1], [.5, .55, 2, .5, .45, 1.08, 0, 1.4], [.34, .5, 1.7, .56, .5, 1.12, -3, 1.3], [.53, .34, 2.4, .5, .52, 1.03, 0, 1.3]],
  sud: [[.5, .66, 1.9, .54, .5, 1.12, -3, 1.1], [.8, .3, 2.1, .55, .48, 1.1, 2, 1.3], [.45, .4, 1.9, .6, .46, 1.18, -3, 1.4], [.46, .4, 2, .5, .52, 1.03, 0, 1.4]],
  hanu: [[.56, .24, 2.1, .48, .34, 1.08, 3, 1.1], [.54, .24, 1.8, .6, .34, 1.06, -5, 1.5], [.3, .24, 1.6, .58, .32, 1.06, 3, 1.4], [.5, .8, 2.2, .5, .5, 1.03, 0, 1.4]],
  inda: [[.36, .32, 2.1, .58, .38, 1.2, 3, 1], [.5, .82, 2, .5, .45, 1.08, 0, 1.3], [.2, .62, 1.9, .66, .42, 1.3, 5, 1.6], [.5, .66, 2.3, .5, .5, 1.03, 0, 1.3]],
};
const FEAT = {
  krai: [[.84, .38, 1.75], [.66, .42, 1.6], [.7, .55, 1.6]], phaen: [[.52, .5, 1.6], [.55, .55, 1.55], [.57, .34, 1.7]], thot: [[.52, .32, 1.75], [.49, .24, 1.7], [.52, .3, 1.7]], sida: [[.72, .36, 1.6], [.52, .62, 1.6], [.58, .62, 1.6]],
  rama: [[.8, .4, 1.6], [.48, .3, 1.7], [.84, .26, 1.7]], lak: [[.78, .58, 1.65], [.76, .28, 1.7], [.55, .36, 1.6]], aphai: [[.52, .46, 1.7], [.78, .24, 1.6], [.52, .5, 1.6]], phip: [[.62, .34, 1.55], [.5, .6, 1.75], [.5, .5, 1.6]],
  wan: [[.72, .56, 1.6], [.5, .45, 1.7], [.57, .55, 1.55]], sud: [[.62, .3, 1.55], [.82, .3, 1.7], [.78, .36, 1.6]], hanu: [[.56, .24, 1.8], [.58, .2, 1.65], [.52, .26, 1.6]], inda: [[.8, .52, 1.65], [.5, .34, 1.6], [.86, .3, 1.7]],
};
// 5 จังหวะ: ภาพ 1 → ภาพ 2 → ตัวละครออกท่าเต็มจอ → ภาพ 3 → ภาพปิดท่า (วินาที)
const DUR = [1.75, 1.5, 2.1, 1.45, 1.9], PIC = [0, 1, 2, 2, 3], CINE = DUR.reduce((a, b) => a + b, 0);
const Cine = (() => {
  const sc = new T.Scene(), cm = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), s2 = new T.Scene(), c2 = new T.OrthographicCamera(-1, 1, 1, -1, .1, 40); c2.position.set(0, 1, 20);
  const U0 = v => ({ value: v }), u = { c: U0(null), d: U0(null), uC: U0(new T.Vector3(.5, .5, 1)), uI: U0(0), uA: U0(2), uR: U0(0), uP: U0(new T.Vector2()), uT: U0(0), uB: U0(0), uF: U0(0), uK: U0(0), uM: U0(0), uG: U0(new T.Color()), uH: U0(1), uS: U0(0), uX: U0(0), uW: U0(0), uL: U0(0), uE: U0(new T.Vector3(0, 0, 0)) };
  sc.add(new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `precision highp float;
uniform sampler2D c,d;uniform vec3 uC,uG,uE;uniform float uI,uA,uR,uT,uB,uF,uK,uM,uH,uS,uX,uW,uL;uniform vec2 uP;varying vec2 q;float gz;
vec2 cell(vec2 p){p=clamp(p,.004,.996);return vec2((mod(uI,2.)+p.x)/2.,1.-(floor(uI/2.)+p.y)/2.);}
float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
vec3 at(vec2 p){float z=0.;for(int i=0;i<5;i++){z=texture2D(d,cell(p+uP*(z-.45))).r;}gz=z;vec2 o=p+uP*(z-.45);vec3 k=texture2D(c,cell(o)).rgb;float l=smoothstep(.55,1.,max(k.r,max(k.g,k.b)));o+=l*vec2(sin(o.y*46.+uT*5.),cos(o.x*38.-uT*4.4))*.0022;return texture2D(c,cell(o)).rgb*(1.+l*.16*sin(uT*7.+o.x*18.));}
void main(){vec2 s=vec2(q.x,1.-q.y);float v=abs(s.y-.5)*2.;vec2 p=(s-.5);p.x*=uA;float r=uR;p=vec2(cos(r)*p.x-sin(r)*p.y,sin(r)*p.x+cos(r)*p.y);vec2 sp=p;p.x/=2.111;p=p/uC.z+uC.xy;
if(v>uH){vec3 g=vec3(0.);for(int i=0;i<8;i++){float f=float(i)*.785;g+=texture2D(c,cell(clamp(vec2(uC.x+(s.x-.5)*.3,s.y)+vec2(cos(f),sin(f))*.05,0.,1.))).rgb;}g/=8.;float e=smoothstep(uH,uH+.012,v);gl_FragColor=vec4(uH>.8?vec3(0.):g*.3*e*(1.-v*.5),1.);return;}
vec3 k;if(uB>.004){k=vec3(0.);float j=h(q+uT);for(int i=0;i<9;i++){float f=1.-uB*(float(i)+j)/9.;k+=at(uC.xy+(p-uC.xy)*f);}k/=9.;}
else{k=at(p);float z=gz;vec2 e=vec2(.0016,.0034)/uC.z*1.6;vec3 b=(texture2D(c,cell(p+vec2(e.x,0.))).rgb+texture2D(c,cell(p-vec2(e.x,0.))).rgb+texture2D(c,cell(p+vec2(0.,e.y))).rgb+texture2D(c,cell(p-vec2(0.,e.y))).rgb)*.25;k=clamp(k+(texture2D(c,cell(p)).rgb-b)*.7,0.,1.2);gz=z;}
if(uK>.001){float z=gz;vec2 e=(p-uC.xy)*uK*.05;k.r=at(p+e).r;k.b=at(p-e).b;gz=z;}
// ฉากหลังมืดลง ตัวเอกและแสงพลังลอยเด่น
float l=dot(k,vec3(.3,.59,.11)),fd=length((p-uE.xy)*vec2(2.111,1.)*uC.z),mk=max(smoothstep(.42,.68,gz)*smoothstep(1.15,.35,fd),max(smoothstep(.62,.9,l),smoothstep(.62,.12,fd)*.85));
k=mix(k,mix(l*mix(vec3(.16),uG*.42,.75),k*1.14,mk),uX);
k=mix(k,l*l*uG*.75+uG*.05,uW);
vec2 a=(s-.5)*vec2(uA,1.);float an=atan(a.y,a.x),fa=fract(an*46.),ln=step(.86,h(vec2(floor(an*46.),floor(uT*14.))))*smoothstep(.0,.5,fa)*smoothstep(1.,.5,fa)*smoothstep(.4,1.05,length(a)/max(.6,uA*.5));k+=ln*uS*mix(uG,vec3(1.),.5)*.8;
if(uL>.01){vec2 y=a*vec2(1.,3.2);y.x+=uT*2.6;float m=h(vec2(floor((a.y+a.x*.16)*38.),floor(uT*1.5)));k+=step(.8,m)*smoothstep(.2,1.,fract(a.x*.35+uT*(2.+m*3.)+m*7.))*mix(uG,vec3(1.),.35)*.55*uL;}
// สะเก็ดไฟลอย
for(int i=0;i<2;i++){float f=9.+float(i)*7.;vec2 g=a*f+vec2(sin(uT*.9+float(i))*.6,uT*(1.4+float(i))),n=floor(g);float w=h(n+float(i)*9.);vec2 o=fract(g)-.5-(vec2(h(n+3.),h(n+7.))-.5)*.7;k+=step(.8,w)*mix(uG,vec3(1.),.45)*(.0016/(dot(o,o)+.0012))*(.5+.5*sin(uT*9.+w*50.));}
// ประกายดาวที่จุดเด่น
if(uE.z>.01){vec2 e=(p-uE.xy)*vec2(2.111,1.)*uC.z;float n=.0032/(abs(e.x*e.y)*9.+dot(e,e)*.55+.0012);k+=mix(uG,vec3(1.),.6)*min(n,1.6)*uE.z*smoothstep(.75,.0,length(e));}
k*=1.-smoothstep(.55,1.25,length((s-.5)*vec2(1.5,1.3)))*.75;k=mix(k,k*k*(3.-2.*k),.1)*.96;k=mix(k,vec3(dot(k,vec3(.3,.6,.1))),uM);k=mix(k,mix(uG,vec3(1.),.75),uF);gl_FragColor=vec4(k,1.);}` })));
  // แสงแวบที่ปลายอาวุธ
  const gl = [[2.4, .1], [.1, 1.5], [.75, .75]].map(([x, y]) => { const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: FX.glowTex, transparent: true, blending: T.AdditiveBlending, depthTest: false, depthWrite: false })); m.w = [x, y]; m.renderOrder = 9; s2.add(m); return m; });
  let S = null, hero = null, gh = []; const box = document.createElement('div'); box.className = 'cine'; box.innerHTML = '<div class="ct"></div><div class="cn"><i></i><b></b></div><div class="sk">แตะเพื่อข้าม</div>';
  const out = x => 1 - (1 - x) ** 3, cl = (x, a, b) => Math.min(1, Math.max(0, (x - a) / (b - a))), wv = new T.Vector3();
  const drop = () => { for (const g of gh.splice(0)) { s2.remove(g); g.geometry.dispose(); g.material.dispose(); } if (hero) { s2.remove(hero.root); hero.geo.dispose(); hero.mesh.material.dispose(); hero.sh.material.dispose(); hero = null; } };
  function stop() { if (!S) return; S = null; drop(); box.remove(); document.body.classList.remove('incine'); }
  // ตัวละครเต็มจอ: ง้างช้ามาก → ฟาดเร็ว → ค้างให้เห็นปลายอาวุธ
  function strike(R, x, dt, A, band) {
    const f = S.f, an = ANIMS[MOVES[f.h.id][3]], hit = an.at / an.d, w = x < .56 ? hit * (.12 + .5 * (x / .56) ** 1.2) : x < .63 ? hit * (.62 + .4 * cl(x, .56, .63)) : hit * 1.02 + (1 - hit) * .42 * cl(x, .63, 1);
    if (!hero) { hero = new Model(f.h.id, { alt: f.m.opt.alt, shadow: f.m.opt.shadow }); hero.mirror = f.m.mirror; hero.root.position.set(0, 0, 0); s2.add(hero.root); hero.snap(sampleAnim(an, .06)); hero.glow.set(f.h.fx); }
    hero.update(Math.min(dt, .04), sampleAnim(an, w), 40); const go = x > .56, h = hero.B.h, sg = hero.mirror ? -1 : 1;
    if (go && x < .72 && (S.gt = (S.gt || 0) - dt) <= 0) { S.gt = .03; const g = hero.ghost(f.h.fx, 2); g.life = 1; s2.add(g); gh.push(g); } for (const g of gh) { g.life = Math.max(0, g.life - dt * 1.5); g.material.uniforms.uA.value = g.life * .5; g.position.x -= sg * dt * .35; }
    if (go && !S.hit) { S.hit = 1; Snd.play('cineBoom', { el: f.h.el, id: f.h.id, w: f.h.wp }); }
    const hd = hero.world('hd').clone(), tip = f.h.wp === 'bow' ? hero.world('hF', wv) : hero.tip(wv), z = out(cl(x, .54, .68)), H1 = .56 * h - x * .12, H2 = (A < 1 ? 1.5 : 1.12) * h - cl(x, .68, 1) * .2, half = H1 + (H2 - H1) * z, cx = hd.x * (1 - z) + (tip.x * .5 + hd.x * .2) * z, cy = (hd.y - .1) * (1 - z) + (Math.min(1.35 * h, Math.max(.9 * h, tip.y * .4 + .6 * h))) * z, sh = go ? Math.max(0, 1 - (x - .56) * 5) * .05 : 0, hv = half / (band < 1 ? band : 1);
    c2.left = -hv * A; c2.right = hv * A; c2.top = hv; c2.bottom = -hv; c2.position.set(cx + (Math.random() - .5) * sh, cy + (Math.random() - .5) * sh, 20); c2.updateProjectionMatrix();
    const e = go ? Math.max(.0, 1 - Math.abs(x - .7) * 3.2) : .35 * cl(x, .2, .5); for (const m of gl) { m.position.set(tip.x, tip.y, 1); m.scale.set(m.w[0] * (.4 + e) * h, m.w[1] * (.5 + e) * h, 1); m.material.color.set(f.h.fx).lerp(new T.Color('#fff'), .4); m.material.opacity = e; }
    return go;
  }
  return {
    get on() { return !!S; }, stop, el: box,
    start(f, name, flip) { const D = HD[f.h.id]; stop(); document.body.classList.add('incine'); S = { f, t: 0, i: -1, lt: 0, cam: CAM[f.h.id], ft: FEAT[f.h.id], name, D }; u.c.value = D.ult; u.d.value = D.dep; u.uG.value.set(f.h.fx); box.classList.toggle('r', !!flip); box.style.setProperty('--c', f.h.fx); box.querySelector('.cn b').textContent = name; box.querySelector('.cn i').textContent = f.h.n; document.body.append(box); box.classList.remove('nm'); },
    // t = เวลาที่ผ่านไปในฉาก
    draw(R, t, W, Hh) {
      if (!S) return false; let i = 0, a = t; while (i < 4 && a >= DUR[i]) a -= DUR[i++]; const x = Math.min(1, a / DUR[i]), P = PIC[i], q = S.cam[P], dt = Math.max(0, t - S.lt), last = i === 4, st = i === 2, F = last ? [q[3], q[4], 1.1] : S.ft[P]; S.lt = t;
      if (i !== S.i) { S.i = i; const e = box.querySelector('.ct'); e.textContent = st ? S.name : S.f.h.ult[P]; e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; box.classList.toggle('nm', last); box.classList.toggle('st', st); if (!st) drop(); Snd.play(last ? 'cineBoom' : 'cineShot', { el: S.f.h.el, id: S.f.h.id, w: S.f.h.wp, n: P }); }
      const A = W / Hh, bar = A > 1.9 ? .92 : .86, band = Math.min(1, A / (st ? .8 : 1.2)), va = A / band, z0 = Math.max(1, va / 2.111), inn = Math.max(0, 1 - x * 9), ou = Math.max(0, x * 9 - 8);
      // เห็นภาพกว้างก่อน → กระชากซูมเข้าจุดเด่น → ไหลช้าแบบสโลว์ (ช็อตปิดท่ากลับกัน: ซูมชิดแล้วระเบิดออก)
      const sn = out(cl(x, .2, .34)), cr = cl(x, .34, 1), m = last ? out(cl(x, 0, .3)) * .85 + x * .15 : sn; let z, cx, cy;
      if (last) { z = q[2] + (1.04 - q[2]) * m; cx = q[0] + (q[3] - q[0]) * m; cy = q[1] + (q[4] - q[1]) * m; } else if (st) { z = 1.5 + x * .25; cx = F[0]; cy = F[1]; } else { z = 1.05 + x * .15 + (F[2] - 1.08) * sn + cr * .16; cx = .5 + (F[0] - .5) * (A < 1 ? .35 + .65 * sn : sn); cy = q[4] + (F[1] - q[4]) * sn; }
      z = Math.max(1, z * (A < 1 ? .86 : 1)) * z0; const hw = va / 2.111 / z / 2, hh = .5 / z * (band >= .999 ? bar : 1); cx = Math.min(1 - hw - .012, Math.max(hw + .012, cx)); cy = Math.min(1 - hh - .012, Math.max(hh + .012, cy)); if (hw > .488) cx = .5;
      const sp = !last && !st ? cl(x, .2, .27) * (1 - cl(x, .29, .38)) : 0, sh = (last ? Math.max(0, 1 - x * 2.4) : sp) * .012, go = st && x > .56;
      u.uC.value.set(cx + (Math.random() - .5) * sh, cy + (Math.random() - .5) * sh, z * (band < .999 ? band : 1)); u.uA.value = A; u.uH.value = band >= .999 ? bar : band; u.uI.value = P; u.uR.value = q[6] * D2R * (last ? 1 - m : .35 + sn * .5); u.uP.value.set((x - .5) * .04 * q[7], (.5 - x) * .016 * q[7]); u.uT.value = t;
      u.uB.value = last ? inn * .45 : st ? .16 : inn * .22 + sp * .4 + ou * .2; u.uK.value = inn * .9 + sp * 1.4 + (last ? (1 - x) * .8 : 0); u.uF.value = Math.max(inn * (i ? .85 : .5), last ? Math.max(0, x * 7 - 6) : 0, st ? Math.max(0, 1 - Math.abs(x - .575) * 26) * .9 : 0); u.uM.value = last && x < .07 ? .8 : 0;
      u.uS.value = last || go ? 1 : sp + inn * .35; u.uX.value = last || st ? 0 : cl(x, .26, .42) * .92; u.uW.value = st ? 1 : 0; u.uL.value = st ? (go ? 1 : .45) : 0; u.uE.value.set(F[0], F[1], last || st ? 0 : cl(x, .3, .4) * (.55 + .45 * Math.sin(t * 9)) * (1 - cl(x, .85, 1)));
      R.setRenderTarget(null); R.autoClear = true; R.render(sc, cm);
      if (st) { strike(R, x, dt, A, band); R.autoClear = false; if (band < .999) { R.setScissorTest(true); const h = Hh * band; R.setScissor(0, (Hh - h) / 2, W, h); } R.render(s2, c2); R.setScissorTest(false); R.autoClear = true; }
      return true;
    },
  };
})();
