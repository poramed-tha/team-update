// ฉากท่าไม้ตาย: ภาพ 4 ช็อตจากสตอรี่บอร์ดของแต่ละตัว + แผนที่ความลึก → กล้องเคลื่อน 2.5 มิติแบบสโลว์โมชัน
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
const DUR = [1.3, 1.15, 1.2, 1.45], CINE = DUR.reduce((a, b) => a + b, 0); // วินาทีต่อช็อต
const Cine = (() => {
  const sc = new T.Scene(), cm = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const u = { c: { value: null }, d: { value: null }, uC: { value: new T.Vector3(.5, .5, 1) }, uI: { value: 0 }, uA: { value: 2 }, uR: { value: 0 }, uP: { value: new T.Vector2() }, uT: { value: 0 }, uB: { value: 0 }, uF: { value: 0 }, uK: { value: 0 }, uM: { value: 0 }, uG: { value: new T.Color() }, uH: { value: 1 }, uS: { value: 0 }, uO: { value: 1 } };
  sc.add(new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, transparent: true, vertexShader: 'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `
uniform sampler2D c,d;uniform vec3 uC,uG;uniform float uI,uA,uR,uT,uB,uF,uK,uM,uH,uS,uO;uniform vec2 uP;varying vec2 q;
vec2 cell(vec2 p){p=clamp(p,.004,.996);return vec2((mod(uI,2.)+p.x)/2.,1.-(floor(uI/2.)+p.y)/2.);}
float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
vec3 at(vec2 p){float z=0.;for(int i=0;i<5;i++){z=texture2D(d,cell(p+uP*(z-.45))).r;}vec2 o=p+uP*(z-.45);vec3 k=texture2D(c,cell(o)).rgb;float l=smoothstep(.55,1.,max(k.r,max(k.g,k.b)));o+=l*vec2(sin(o.y*46.+uT*5.),cos(o.x*38.-uT*4.4))*.0022;return texture2D(c,cell(o)).rgb*(1.+l*.16*sin(uT*7.+o.x*18.));}
void main(){vec2 s=vec2(q.x,1.-q.y);float v=abs(s.y-.5)*2.;vec2 p=(s-.5);p.x*=uA;p.y/=1.;float r=uR;p=vec2(cos(r)*p.x-sin(r)*p.y,sin(r)*p.x+cos(r)*p.y);p.x/=2.111;p=p/uC.z+uC.xy;
if(v>uH){vec3 g=vec3(0.);for(int i=0;i<8;i++){float f=float(i)*.785;g+=texture2D(c,cell(clamp(vec2(uC.x+(s.x-.5)*.3,s.y)+vec2(cos(f),sin(f))*.05,0.,1.))).rgb;}g/=8.;float e=smoothstep(uH,uH+.012,v);gl_FragColor=vec4(uH>.8?vec3(0.):g*.3*e*(1.-v*.5),1.);return;}
vec3 k;if(uB>.004){k=vec3(0.);float j=h(q+uT);for(int i=0;i<9;i++){float f=1.-uB*(float(i)+j)/9.;k+=at(uC.xy+(p-uC.xy)*f);}k/=9.;}else k=at(p);
if(uK>.001){vec2 e=(p-uC.xy)*uK*.05;k.r=at(p+e).r;k.b=at(p-e).b;}
vec2 a=(s-.5)*vec2(uA,1.);float an=atan(a.y,a.x),fa=fract(an*46.),ln=step(.86,h(vec2(floor(an*46.),floor(uT*14.))))*smoothstep(.0,.5,fa)*smoothstep(1.,.5,fa)*smoothstep(.4,1.05,length(a)/max(.6,uA*.5));k+=ln*uS*mix(uG,vec3(1.),.5)*.8;
k*=1.-smoothstep(.55,1.25,length((s-.5)*vec2(1.5,1.3)))*.75;k=mix(k,k*k*(3.-2.*k),.1)*.96;k=mix(k,vec3(dot(k,vec3(.3,.6,.1))),uM);k=mix(k,mix(uG,vec3(1.),.75),uF);gl_FragColor=vec4(k,uO);}` })));
  let S = null; const box = document.createElement('div'); box.className = 'cine'; box.innerHTML = '<div class="ct"></div><div class="cn"><i></i><b></b></div><div class="sk">แตะเพื่อข้าม</div>';
  const out = x => 1 - (1 - x) ** 3, sm = x => x * x * (3 - 2 * x);
  function stop() { if (!S) return; S = null; box.remove(); document.body.classList.remove('incine'); }
  return {
    get on() { return !!S; }, stop, el: box,
    start(f, name, flip) { const D = HD[f.h.id]; stop(); document.body.classList.add('incine'); S = { f, t: 0, i: -1, cam: CAM[f.h.id], name, D }; u.c.value = D.ult; u.d.value = D.dep; u.uG.value.set(f.h.fx); box.classList.toggle('r', !!flip); box.style.setProperty('--c', f.h.fx); box.querySelector('.cn b').textContent = name; box.querySelector('.cn i').textContent = f.h.n; document.body.append(box); box.classList.remove('nm'); },
    // t = เวลาที่ผ่านไปในฉาก
    draw(R, t, W, Hh) {
      if (!S) return false; let i = 0, a = t; while (i < 3 && a >= DUR[i]) a -= DUR[i++]; const x = Math.min(1, a / DUR[i]), q = S.cam[i];
      if (i !== S.i) { S.i = i; const e = box.querySelector('.ct'); e.textContent = S.f.h.ult[i]; e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; box.classList.toggle('nm', i === 3); Snd.play(i === 3 ? 'cineBoom' : 'cineShot', { el: S.f.h.el, id: S.f.h.id, w: S.f.h.wp, n: i }); }
      // พุ่งเข้าเร็วช่วงต้น แล้วไหลช้า ๆ แบบสโลว์ ช็อตสุดท้ายกระแทกแล้วถอยออก
      const m = i === 3 ? out(x) * .8 + x * .2 : out(Math.min(1, x * 3)) * .62 + x * .38, A = W / Hh, inn = Math.max(0, 1 - x * 7), ou = Math.max(0, x * 7 - 6), L = (k, j) => q[k] + (q[j] - q[k]) * m, bar = W / Hh > 1.9 ? .92 : .86;
      const band = Math.min(1, W / Hh / 1.2), va = A / band, z0 = Math.max(1, va / 2.111); let z = Math.max(1, L(2, 5) * (A < 1 ? .85 : 1)) * z0, cx = q[0] + (q[3] - q[0]) * m * (A < 1 ? (i ? .7 : .25) : 1), cy = L(1, 4); const hw = va / 2.111 / z / 2, hh = .5 / z * (band >= .999 ? bar : 1); cx = Math.min(1 - hw - .012, Math.max(hw + .012, cx)); cy = Math.min(1 - hh - .012, Math.max(hh + .012, cy)); if (hw > .488) cx = .5;
      const sh = i === 3 ? Math.max(0, 1 - x * 2.4) * .012 : 0; u.uC.value.set(cx + (Math.random() - .5) * sh, cy + (Math.random() - .5) * sh, z); u.uA.value = A; u.uH.value = band >= .999 ? bar : band; u.uI.value = i; u.uR.value = q[6] * D2R * (1 - m); u.uP.value.set((m - .5) * .034 * q[7], (.5 - m) * .014 * q[7]); u.uT.value = t; u.uB.value = i === 3 ? inn * .45 : inn * .28 + ou * .22; u.uK.value = inn * 1.2 + (i === 3 ? (1 - x) * .8 : 0); u.uF.value = Math.max(inn * (i ? .85 : .5), i === 3 ? Math.max(0, x * 6 - 5) : 0); u.uM.value = i === 3 && x < .1 ? .8 : 0; u.uS.value = i === 2 || i === 3 ? 1 : .35 * inn; u.uO.value = 1;
      // เมื่อภาพเป็นแถบ (จอแนวตั้ง) สัดส่วนคิดจากความสูงแถบ
      u.uC.value.z = z * (band < .999 ? band : 1); R.setRenderTarget(null); R.autoClear = true; R.render(sc, cm); return true;
    },
  };
})();
