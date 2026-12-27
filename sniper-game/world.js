/* ฉากเมือง ตัวละคร และวัสดุ ทั้งหมดสร้างด้วยโค้ด (หน่วยเป็นเมตร) */
const T = window.THREE;
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const EYE = 24;              // ความสูงจุดซุ่มยิง
const CW = 5.5, FH = 4, G0 = 5, COLS = 8;  // ช่องหน้าต่าง, ความสูงชั้น, ชั้นล่าง, จำนวนช่อง
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

const World = (() => {
  if (!T) return null;
  const U = { night: { value: 0 }, wet: { value: 0 }, time: { value: 0 } };

  /* ---------- เนื้อผิว: ใส่ลายจากพิกัดโลก จึงคมเท่ากันทุกขนาด ---------- */
  function grain(size, fn) {
    const c = document.createElement('canvas'); c.width = c.height = size;
    const g = c.getContext('2d'); fn(g, size);
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 16; return t;
  }
  /* noise หลายชั้น วนต่อกันได้ไม่มีรอยต่อ */
  const clouds = (n, oct, fn) => (g, s) => {
    const r = rng(n), H = new Float32Array(s * s); let amp = 1, sum = 0;
    for (let c = oct[0]; c <= oct[1]; c *= 2) { const L = Float32Array.from({ length: c * c }, r), k = c / s; for (let y = 0; y < s; y++) { const v = y * k, j = v | 0; let fy = v - j; fy = fy * fy * (3 - 2 * fy); const a = j * c, b = ((j + 1) % c) * c; for (let x = 0; x < s; x++) { const w = x * k, i = w | 0; let f = w - i; f = f * f * (3 - 2 * f); const e = (i + 1) % c; H[y * s + x] += amp * ((L[a + i] * (1 - f) + L[a + e] * f) * (1 - fy) + (L[b + i] * (1 - f) + L[b + e] * f) * fy); } } sum += amp; amp *= oct[2]; }
    const d = g.createImageData(s, s); for (let i = 0; i < s * s; i++) { const v = fn(H[i] / sum, r, i % s, i / s | 0, s); d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v; d.data[i * 4 + 3] = 255; } g.putImageData(d, 0, 0);
  };
  const tConc = grain(1024, (g, s) => { clouds(3, [4, 512, .72], (h, r) => 222 + (h - .5) * 150 - (h < .33 ? (.33 - h) * 500 : 0) + (r() - .5) * 14)(g, s); const r = rng(5); g.strokeStyle = '#0005'; for (let i = 0; i < 7; i++) { let x = r() * s, y = r() * s; g.lineWidth = .8 + r(); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 26; k++) g.lineTo(x += (r() - .4) * 22, y += (r() - .3) * 22); g.stroke(); } });
  const tAsph = grain(1024, (g, s) => { clouds(7, [4, 512, .86], (h, r) => 190 + (h - .5) * 260 + (r() > .93 ? 38 : 0) + (r() - .5) * 46)(g, s); });
  const tWave = grain(512, clouds(13, [4, 64, .55], h => h * 255));
  const tFold = grain(512, clouds(17, [3, 192, .5], h => 40 + h * 190));
  const tWood = grain(512, (g, s) => { const r = rng(9); g.fillStyle = '#6b3d1f'; g.fillRect(0, 0, s, s); for (let i = 0; i < 420; i++) { const y = r() * s, a = r() * 6; g.strokeStyle = r() > .5 ? `rgba(30,12,4,${r() * .35})` : `rgba(190,120,66,${r() * .3})`; g.lineWidth = .5 + r() * 2.2; g.beginPath(); for (let x = 0; x <= s; x += 16) g.lineTo(x, y + Math.sin(x / 90 + a) * 7 + Math.sin(x / 31 + a) * 2); g.stroke(); } });
  const tCamo = c => grain(512, (g, s) => { const q = c.map(x => new T.Color(x)); const r = rng(21), n = 9, L = Array.from({ length: n * n }, r); const d = g.createImageData(s, s); const at = (x, y) => { const i = x | 0, j = y | 0, f = x - i, h = y - j, v = (a, b) => L[(a % n) + (b % n) * n]; return (v(i, j) * (1 - f) + v(i + 1, j) * f) * (1 - h) + (v(i, j + 1) * (1 - f) + v(i + 1, j + 1) * f) * h; }; for (let i = 0; i < s * s; i++) { const x = i % s / s * n, y = (i / s | 0) / s * n, h = at(x, y) * .7 + at(x * 2.7 + 3, y * 2.7) * .3 + (r() - .5) * .02, k = q[h < .4 ? 0 : h < .52 ? 1 : h < .64 ? 2 : 3]; k.getRGB(tmpC, T.SRGBColorSpace); const z = .92 + r() * .1; d.data.set([tmpC.r * 255 * z, tmpC.g * 255 * z, tmpC.b * 255 * z, 255], i * 4); } g.putImageData(d, 0, 0); });
  const tmpC = { r: 0, g: 0, b: 0 };

  function worldMat(o, tex, scale, extra = '', bump = 1) {
    const m = new T.MeshStandardMaterial(o); m.envMapIntensity = o.metalness ? 1 : .55;
    m.onBeforeCompile = s => {
      s.uniforms.uT = { value: tex }; s.uniforms.uS = { value: scale }; s.uniforms.uNight = U.night; s.uniforms.uWet = U.wet; s.uniforms.uTime = U.time; s.uniforms.uB = { value: bump };
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;varying vec3 vWN;')
        .replace('#include <project_vertex>', `#include <project_vertex>
        vec4 wq=vec4(transformed,1.);vec3 wn=objectNormal;
        #ifdef USE_INSTANCING
        wq=instanceMatrix*wq;wn=mat3(instanceMatrix)*wn;
        #endif
        vWP=(modelMatrix*wq).xyz;vWN=normalize(mat3(modelMatrix)*wn);`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vWP;varying vec3 vWN;uniform sampler2D uT;uniform float uS,uNight,uWet,uTime,uB;
        float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}`)
        .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 an=abs(vWN);vec2 wuv=an.y>.6?vWP.xz:(an.x>an.z?vWP.zy:vWP.xy);
        float tx=texture2D(uT,wuv*uS).r;diffuseColor.rgb*=tx*1.12*(.8+.4*texture2D(uT,wuv*uS*.13+.37).r);
        if(an.y<.6&&uB<1.5){float sk=texture2D(uT,vec2(wuv.x*.31,wuv.y*.018)).r;diffuseColor.rgb*=mix(.62,1.08,smoothstep(.55,.9,sk));diffuseColor.rgb*=.72+.28*smoothstep(0.,2.2,vWP.y);}float win=0.;vec3 glow=vec3(0.);` + extra)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {vec2 e=vec2(1.6/1024.,0.);float hx=texture2D(uT,wuv*uS+e.xy).r-tx,hy=texture2D(uT,wuv*uS+e.yx).r-tx;
        vec3 tu=(an.y<.6&&an.x>an.z)?vec3(0.,0.,1.):vec3(1.,0.,0.),tv=an.y>.6?vec3(0.,0.,1.):vec3(0.,1.,0.);
        normal=normalize(normal-mat3(viewMatrix)*(tu*hx+tv*hy)*uB*2.2*(1.-win));BUMP}`.replace('BUMP', extra === WATER ? `
        vec2 a1=wuv*.06+uTime*vec2(.012,.02),a2=wuv*.17-uTime*vec2(.03,.011);vec2 k=vec2(2./512.,0.);
        vec2 w=vec2(texture2D(uT,a1+k.xy).r-texture2D(uT,a1-k.xy).r,texture2D(uT,a1+k.yx).r-texture2D(uT,a1-k.yx).r)+.7*vec2(texture2D(uT,a2+k.xy).r-texture2D(uT,a2-k.xy).r,texture2D(uT,a2+k.yx).r-texture2D(uT,a2-k.yx).r);
        normal=normalize(mat3(viewMatrix)*normalize(vec3(-w.x*2.6,1.,-w.y*2.6)));` : ''))
        .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor=mix(roughnessFactor,.07,win);
        if(vWN.y>.6)roughnessFactor=mix(roughnessFactor,.06+.4*smoothstep(.72,.9,tx),uWet*.85);`)
        .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor=mix(metalnessFactor,.22,win);')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=glow;');
    };
    m.customProgramCacheKey = () => extra + 'w'; return m;
  }
  const WATER = '\n/*water*/diffuseColor.rgb=diffuse;', RIB = '\nfloat rb=an.y>.6?0.:abs(fract(wuv.x*3.4)-.5)*2.;diffuseColor.rgb*=.55+.5*smoothstep(.18,.5,rb);diffuseColor.rgb*=mix(1.,.62,smoothstep(.62,.8,1.-tx)*.8);';
  const FAC = `
    if(an.y<.6){
      vec2 cell=vec2(2.8,3.6),q=wuv/cell,id=floor(q),f=fract(q),w=fwidth(q)+1e-5;
      vec2 a=smoothstep(vec2(.13,.2)-w,vec2(.13,.2)+w,f)*(1.-smoothstep(vec2(.87,.82)-w,vec2(.87,.82)+w,f));
      float r=h21(id+floor(vWN.xz*7.+.5)+19.),r2=fract(r*37.7),far=smoothstep(.5,1.4,max(w.x,w.y));
      win=a.x*a.y;
      float bar=1.-smoothstep(.014,.014+w.x,abs(f.x-.5));bar=max(bar,(1.-smoothstep(.01,.01+w.y,abs(f.y-.62)))*step(.4,r2));
      float edge=min(min(f.x-.13,.87-f.x)*cell.x,min(f.y-.2,.82-f.y)*cell.y);
      diffuseColor.rgb*=1.-.35*smoothstep(-.22,0.,edge)*(1.-win)*step(f.y,.2);
      win*=1.-bar*.85;win=mix(win,.42,far);
      vec3 rd=normalize(vWP-cameraPosition);vec2 rt=vec2(an.x>an.z?rd.z:rd.x,rd.y);float rn=max(-dot(rd,normalize(vWN)),.02);
      vec2 p=f*cell,tt=(mix(vec2(0.),cell,step(0.,rt))-p)/(rt+sign(rt+1e-6)*1e-5);float dz=3.2+r2*2.5,t=min(min(tt.x,tt.y),dz/rn);
      vec3 hp=vec3(p+rt*t,rn*t);
      vec3 wc=mix(vec3(.72,.66,.55),vec3(.5,.62,.62),step(.5,r2));wc=mix(wc,vec3(.75,.5,.4),step(.85,r2));
      vec3 ic=wc;if(t==tt.y)ic=rt.y>0.?vec3(.85):vec3(.36,.24,.16);
      if(t<tt.x&&t<tt.y){vec2 b=hp.xy;ic*=.92;
        if(b.x>.5+r&&b.x<1.4+r&&b.y<1.1+r2)ic=vec3(.3,.19,.12);
        if(abs(b.x-1.9+r)<.35&&abs(b.y-2.)<.28)ic=mix(vec3(.2,.4,.45),vec3(.7,.35,.2),r2);}
      ic*=exp(-hp.z*.22);
      float on=step(.6,r)*uNight,cur=step(.55,r2)*step(f.x,.16+.22*r)+step(.35,r2)*step(.84-.2*r,f.x);
      cur=min(cur+step(.86,r2)*step(.82-.55*r,f.y),1.);float fold=.8+.2*sin(wuv.x*46.);
      vec3 lc=mix(vec3(1.,.7,.4),vec3(.8,.92,1.),step(.84,r));
      vec3 light=on*lc*(1.1+r*1.2)+(1.-uNight)*vec3(.17,.18,.19)*(hp.z<1.2?1.6:1.)+.012;
      vec3 vis=mix(ic,vec3(.82,.77,.66)*fold*.8,cur);
      glow=win*vis*light;glow=mix(glow,vec3(.35)*wc*light*win,far);
      diffuseColor.rgb=mix(diffuseColor.rgb,mix(diffuseColor.rgb*.4+vec3(.12),vec3(.16,.2,.21),win),max(win,bar*a.x*a.y*(1.-far)));
    }`;
  const M = {
    fac: worldMat({ color: 0xffffff, roughness: .85 }, tConc, .12, FAC),
    conc: worldMat({ color: 0xffffff, roughness: .82 }, tConc, .25),
    asph: worldMat({ color: 0x55585a, roughness: .95 }, tAsph, .35, '', 1.6),
    room: worldMat({ color: 0xffffff, roughness: .9 }, tConc, .3),
    metal: new T.MeshStandardMaterial({ color: 0xffffff, roughness: .38, metalness: .75 }),
    dark: new T.MeshStandardMaterial({ color: 0x1b1f20, roughness: .55, metalness: .4 }),
    paint: new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: .32, metalness: .35, clearcoat: 1, clearcoatRoughness: .06 }),
    glass: new T.MeshStandardMaterial({ color: 0x1c2a2e, roughness: .05, metalness: .85 }),
    pane: new T.MeshStandardMaterial({ color: 0x4a6468, roughness: .04, metalness: .9, transparent: true, opacity: .72 }),
    leaf: worldMat({ color: 0xffffff, roughness: .95 }, tAsph, .9, '', 3),
    bush: worldMat({ color: 0xffffff, roughness: .75, side: T.DoubleSide }, tAsph, .9, '\n/*bush*/'),
    water: worldMat({ color: 0x24403a, roughness: .09, metalness: 0 }, tWave, .05, WATER, 2),
    cont: worldMat({ color: 0xffffff, roughness: .55, metalness: .25 }, tConc, .22, RIB),
    steel: worldMat({ color: 0xffffff, roughness: .5, metalness: .35 }, tConc, .4),
    lamp: new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffe2b0, emissiveIntensity: 0 }),
    red: new T.MeshStandardMaterial({ color: 0x400000, emissive: 0xff1808, emissiveIntensity: 3 }),
    blue: new T.MeshStandardMaterial({ color: 0x000040, emissive: 0x1040ff, emissiveIntensity: 3 })
  };

  /* ---------- ท้องฟ้า ---------- */
  const skyMat = new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new T.Color() }, hor: { value: new T.Color() }, sun: { value: new T.Color() }, dir: { value: V(0, 1, 0) }, cl: { value: .4 }, night: U.night },
    vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d;uniform vec3 top,hor,sun,dir;uniform float cl,night;
      float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
      void main(){vec3 v=normalize(d);float y=max(v.y,0.);
        vec3 c=mix(hor,top,pow(smoothstep(0.,.62,y),.62));float s=max(dot(v,normalize(dir)),0.);
        c+=sun*(pow(s,6.)*.22+pow(s,900.)*6.*(1.-night));
        vec2 p=v.xz/(y+.16)*1.25;float f=smoothstep(1.-cl,1.25-cl*.4,fb(p)+.18);
        float lit=clamp((fb(p+normalize(dir).xz*.18)-fb(p))*2.4+.55,0.,1.);
        c=mix(c,mix(hor*.62+top*.12,hor*.55+sun*.62,1.-lit),f*smoothstep(.015,.2,y)*.85);
        float st=step(.9975,h(floor(v.xy*420.)))*smoothstep(.5,1.,night)*(1.-f)*smoothstep(.1,.4,y);c+=st*.7;
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });

  /* ---------- รูปทรงใช้ร่วม ---------- */
  const BOX = new T.BoxGeometry(1, 1, 1), CYL = new T.CylinderGeometry(1, 1, 1, 24), BALL = new T.SphereGeometry(1, 32, 24);
  const ROCK = (() => { const g = new T.IcosahedronGeometry(1, 4), p = g.attributes.position, v = V(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + .13 * Math.sin(v.x * 7 + v.y * 4) * Math.cos(v.z * 8 - v.y * 5) + .06 * Math.sin(v.x * 19 + v.z * 23); p.setXYZ(i, v.x * k, v.y * k, v.z * k); } g.attributes.normal.copyArray(p.array); g.normalizeNormals(); return g; })();
  /* พุ่มใบไม้: ใบเล็กจำนวนมากรอบทรงกลม */
  const LEAF = (() => { const r = rng(31), P = [], N = [], I = [], a = V(), b = V(), c = V(), n = V(); for (let i = 0; i < 420; i++) { n.set(r() - .5, r() - .5, r() - .5).normalize(); c.copy(n).multiplyScalar(.55 + r() * .55); a.set(r() - .5, r() - .5, r() - .5).cross(n).normalize(); b.copy(n).cross(a).addScaledVector(n, (r() - .5) * 1.4).normalize(); const s = .085 + r() * .06, k = P.length / 3; for (const [u, v] of [[0, -1.3], [.6, 0], [0, 1.3], [-.6, 0]]) { P.push(c.x + (a.x * u + b.x * v) * s, c.y + (a.y * u + b.y * v) * s, c.z + (a.z * u + b.z * v) * s); N.push(n.x, n.y * .8 + .25, n.z); } I.push(k, k + 1, k + 2, k, k + 2, k + 3); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setIndex(I); return g; })();
  const ext = (pts, w, b) => { const s = new T.Shape(); s.moveTo(...pts[0]); for (const p of pts.slice(1)) p.length > 2 ? s.quadraticCurveTo(...p) : s.lineTo(...p); const g = new T.ExtrudeGeometry(s, { depth: w - 2 * b, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 10 }); g.translate(0, 0, -(w - 2 * b) / 2); return g; };
  const CARB = ext([[-2.2, .35], [-2.25, .75], [-2.1, .92, -1.7, .95], [-1.1, 1], [1, .98], [1.9, .88, 2.2, .72], [2.25, .4], [2.1, .3], [-2.1, .3]], 1.8, .09);
  const CARG = ext([[-1.55, .96], [-1.05, 1.36, -.8, 1.4], [.1, 1.42], [.35, 1.4, 1.05, .96]], 1.5, .1);

  /* ---------- ตัวละคร ---------- */
  const mats = {}; const mat = (c, r = .8, m = 0) => mats[c + '/' + r + '/' + m] ||= new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
  const TORSO = new T.LatheGeometry([[0, .86], [.15, .87], [.165, .95], [.15, 1.06], [.175, 1.2], [.205, 1.34], [.2, 1.4], [.14, 1.46], [.065, 1.49], [.06, 1.54], [0, 1.54]].map(p => new T.Vector2(...p)), 32); TORSO.scale(1, 1, .66);
  const add = (g, geo, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const LIMB = new T.LatheGeometry([[.0, -.5], [.8, -.5], [.86, -.42], [1.04, -.2], [1.08, 0], [1, .2], [.9, .4], [.88, .5], [0, .5]].map(p => new T.Vector2(...p)), 24);
  const limb = (g, a, b, r, m) => {
    const A = V(...a), B = V(...b), L = A.distanceTo(B), o = new T.Mesh(LIMB, m);
    o.scale.set(r, L, r); o.position.copy(A).lerp(B, .5); o.quaternion.setFromUnitVectors(V(0, 1, 0), A.clone().sub(B).normalize()); o.castShadow = o.receiveShadow = true; g.add(o);
    add(g, BALL, m, ...a, r * .95, r * .95, r * .95); add(g, BALL, m, ...b, r * .8, r * .8, r * .8);
  };
  /* ศีรษะปั้นจากทรงกลม: เบ้าตา จมูก ปาก คาง ขากรรไกร */
  const HEAD = (() => {
    const g = new T.SphereGeometry(1, 72, 56), p = g.attributes.position, G = (x, s) => Math.exp(-x * x / (2 * s * s));
    for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i), f = Math.max(z, 0) ** 1.5;
      let d = .3 * G(x, .11) * G(y + .16, .13) * f + .12 * G(x, .08) * G(y - .1, .2) * f - .13 * (G(x - .36, .15) + G(x + .36, .15)) * G(y - .12, .11) * f + .07 * G(y - .33, .1) * f + .07 * G(x, .2) * G(y + .46, .05) * f + .06 * G(x, .18) * G(y + .58, .05) * f + .13 * G(x, .22) * G(y + .8, .16) * f + .06 * (G(x - .5, .16) + G(x + .5, .16)) * G(y + .12, .16) * f;
      const jaw = y < -.1 ? 1 - .3 * (-y - .1) ** 1.2 : 1; p.setXYZ(i, x * jaw * .083, y * .125, (z * (y < -.3 && z < 0 ? .7 : 1) + d) * .1); }
    g.computeVertexNormals(); return g; })();
  const HAIRG = new T.SphereGeometry(1, 40, 24, 0, 7, 0, 1.75), cloth = {};
  const fab = (c, k = 2) => cloth[c + '/' + k] ||= (() => { const b = tFold.clone(); b.repeat.set(k, k * .6); b.needsUpdate = true; return new T.MeshStandardMaterial({ color: c, roughness: .92, bumpMap: b, bumpScale: 1.6, envMapIntensity: .5 }); })();
  const SHIRTS = [0xe9e4d8, 0xc9a94a, 0x7fa9b8, 0xb9b4a8], SKIN = [0xb48a6c, 0xc9a184, 0x957054], HAIR = [0x14100d, 0x241710, 0x33302e];
  /* kind: taker คนร้าย, boss หัวหน้า, friend สายตำรวจ, host ตัวประกัน, cop พลซุ่มยิง */
  function human(kind, r, o = {}) {
    const kneel = o.kneel, root = new T.Group(), body = new T.Group(), armed = kind !== 'host', gearUp = armed && kind !== 'boss'; root.add(body);
    const skin = new T.MeshPhysicalMaterial({ color: SKIN[r() * 3 | 0], roughness: .52, sheen: .2, sheenColor: new T.Color(0xd99a80), sheenRoughness: .6, envMapIntensity: .6 });
    const shirt = fab(kind === 'boss' ? 0xe8e4da : gearUp ? [0x2a302e, 0x393029, 0x272b33][r() * 3 | 0] : o.w ? o.w > 1 ? 0xe6e1d5 : 0x1f6d6a : SHIRTS[r() * 4 | 0]), pant = fab(kind === 'boss' ? 0xded9cd : gearUp ? 0x24282a : o.w ? 0x23262b : [0x33475e, 0x514a42, 0x35353b][r() * 3 | 0]), boot = mat(0x14110f, .5), web = fab(0x3b382c, 4);
    const tor = add(body, TORSO, shirt, 0, 0, 0); if (o.w) tor.scale.set(.88, 1, .95);
    add(body, BALL, pant, 0, .93, 0, .165, .1, .115); add(body, CYL, mat(0x1c1712, .5), 0, .965, 0, .163, .035, .112); add(body, BOX, mat(0xa58b52, .3, .9), 0, .965, .111, .04, .03, .01);
    if (gearUp) {
      add(body, TORSO, web, 0, .07, 0, 1.08, .92, 1.2); for (const s of [-1, 1]) { add(body, BOX, web, s * .11, 1.42, .0, .05, .025, .24).rotation.z = -s * .25; }
      for (const x of [-.095, 0, .095]) { add(body, BOX, web, x, 1.1, .15, .075, .13, .05); add(body, BOX, mat(0x17191a, .5, .3), x, 1.18, .15, .055, .05, .025); add(body, BOX, mat(0x201f19, .9), x, 1.15, .177, .075, .035, .006); }
      add(body, BOX, mat(0x111314, .5), .14, 1.32, .11, .045, .1, .03); add(body, CYL, mat(0x111314, .5), .155, 1.42, .11, .005, .14, .005); add(body, BOX, web, -.17, .95, .05, .07, .12, .1);
    } else if (kind === 'boss') { // สูทขาว ปกเสื้อ เนกไทแดง
      add(body, TORSO, shirt, 0, -.02, 0, 1.1, 1.01, 1.12); add(body, BOX, fab(0xf6f4ee), 0, 1.32, .128, .09, .2, .02); add(body, BOX, fab(0x8c1710), 0, 1.27, .142, .035, .28, .012);
      for (const s of [-1, 1]) add(body, BOX, shirt, s * .06, 1.31, .14, .05, .24, .012).rotation.z = s * .24;
    } else { add(body, CYL, shirt, 0, 1.475, 0, .078, .04, .072); for (let i = 0; i < 5; i++) add(body, BALL, mat(0xf4f1e8, .3), 0, 1.02 + i * .085, .117 + (i > 2 ? .012 : i * .004), .006, .006, .004); }
    add(body, CYL, skin, 0, 1.515, -.008, .053, .11, .056); const hd = new T.Group(); hd.position.y = 1.64; body.add(hd);
    const covered = kind === 'taker' || kind === 'friend';
    if (covered) { const hood = fab(kind === 'taker' ? 0x8a1a13 : 0x101112, 3); add(hd, HEAD, hood, 0, 0, 0, 1.1, 1.08, 1.08); add(hd, CYL, hood, 0, -.115, -.005, .07, .1, .072); add(hd, BALL, skin, 0, .014, .044, .063, .02, .066); }
    else {
      add(hd, HEAD, skin, 0, 0, 0); for (const s of [-1, 1]) { add(hd, BALL, skin, s * .083, -.008, -.008, .012, .03, .02); add(hd, BOX, mat(0x1a120d, .9), s * .031, .037, .0925, .029, .0045, .008).rotation.z = -s * .1; }
      const hair = mat(kind === 'boss' ? 0x9a9791 : HAIR[r() * 3 | 0], .5), h = add(hd, HAIRG, hair, 0, .016, -.012, .0925, .13, .112); h.rotation.x = -.3;
      if (o.w) { add(hd, BALL, hair, 0, -.06, -.06, .088, .17, .06); for (const s of [-1, 1]) add(hd, BALL, hair, s * .074, -.05, -.012, .022, .12, .045); }
      for (const [y, h] of [[-.054, .0042], [-.0615, .0052]]) add(hd, BALL, mat(0x93594b, .5), 0, y, .0945, .021, h, .0095);
      if (kind === 'cop') { const cp = fab(0x20262b, 3); add(hd, HAIRG, cp, 0, .03, -.005, .1, .115, .115); add(hd, BOX, cp, 0, .055, .13, .13, .012, .08); }
    }
    for (const s of [-1, 1]) { add(hd, BALL, mat(0xe9e4dc, .2), s * .031, .015, covered ? .0935 : .0815, .0115, .0068, .0105); add(hd, BALL, mat(0x1a0f08, .08), s * .031, .015, covered ? .1022 : .0902, .0052, .0056, .0032); if (!covered) for (const [y, h] of [[.0225, .0052], [.0085, .0035]]) add(hd, BALL, skin, s * .031, y, .084, .0145, h, .0118); }
    if (kind === 'friend') { const g = new T.MeshStandardMaterial({ color: 0x24c26a, emissive: 0x17b85a, emissiveIntensity: .8, roughness: .7 }); for (const s of [-1, 1]) add(body, CYL, g, s * .243, 1.29, .035, .075, .085, .075).rotation.set(.32, 0, s * .36); }
    const glove = armed && kind !== 'boss' ? mat(0x191714, .8) : skin, hand = (x, y, z) => { add(body, BALL, glove, x, y, z, .04, .047, .034); for (let i = 0; i < 4; i++) add(body, BALL, glove, x + (i - 1.5) * .017, y + .022, z + .03, .0095, .012, .026); };
    if (armed && !o.det) {
      limb(body, [-.185, 1.385, 0], [-.285, 1.16, .08], .058, shirt); limb(body, [-.29, 1.16, .08], [-.05, 1.2, .33], .05, shirt); hand(-.04, 1.2, .35); limb(body, [.185, 1.385, 0], [.29, 1.13, 0], .058, shirt); limb(body, [.3, 1.13, 0], [.1, 1.14, .24], .05, shirt); hand(.09, 1.14, .26);
      const g = new T.Group(), k = mat(0x131516, .38, .65), wd = mat(0x5a3118, .55); g.position.set(.02, 1.19, .3); g.rotation.set(0, -.9, .1); body.add(g);
      if (kind === 'boss') { add(g, BOX, k, .02, .03, .06, .03, .045, .2); add(g, BOX, k, .02, -.03, -.01, .03, .1, .045); }
      else { add(g, BOX, k, 0, .01, 0, .045, .07, .32); add(g, BOX, k, 0, .055, .0, .03, .02, .3); add(g, BOX, wd, 0, .005, .24, .05, .055, .18); add(g, CYL, k, 0, .025, .42, .0095, .36, .0095).rotation.x = Math.PI / 2; add(g, BOX, k, 0, .05, .5, .008, .05, .014); add(g, BOX, k, 0, -.075, .07, .032, .12, .06).rotation.x = -.2; add(g, BOX, k, 0, -.16, .095, .032, .1, .055).rotation.x = -.5; add(g, BOX, wd, 0, -.06, -.07, .035, .1, .045).rotation.x = .3; add(g, BOX, wd, 0, -.02, -.27, .04, .1, .22); }
    } else if (o.det) { // ชูรีโมตจุดระเบิด
      limb(body, [.2, 1.4, 0], [.34, 1.3, .12], .062, shirt); limb(body, [.34, 1.3, .12], [.3, 1.56, .2], .05, shirt); hand(.3, 1.59, .2); add(body, BOX, mat(0x1b1d1e, .5), .3, 1.65, .22, .05, .12, .035); add(body, BALL, M.red, .3, 1.72, .225, .017, .017, .017); limb(body, [-.2, 1.4, 0], [-.31, 1.14, -.02], .062, shirt); limb(body, [-.31, 1.14, -.02], [-.24, .93, .1], .05, shirt); hand(-.24, .92, .1);
    } else for (const s of [-1, 1]) { limb(body, [s * .175, 1.39, 0], [s * .35, 1.52, .04], .052, shirt); limb(body, [s * .35, 1.52, .04], [s * .13, 1.7, -.03], .036, skin); add(body, BALL, skin, s * .105, 1.72, -.03, .04, .045, .05); }
    const legs = [];
    for (const s of [-1, 1]) {
      const g = new T.Group(); g.position.set(s * .09, .9, 0); body.add(g); legs.push(g);
      const foot = (y, z, rx) => { const f = new T.Group(); f.position.set(0, y, z); f.rotation.x = rx; g.add(f); add(f, BALL, boot, 0, .01, .08, .05, .042, .12); add(f, BOX, boot, 0, -.025, .05, .09, .022, .24); add(f, CYL, boot, 0, .06, -.015, .055, .13, .06); };
      if (kneel) { limb(g, [0, 0, 0], [0, -.37, .1], .088, pant); limb(g, [0, -.37, .1], [0, -.39, -.33], .06, pant); foot(-.38, -.36, 1.3); }
      else { limb(g, [0, 0, 0], [0, -.42, .02], .09, pant); limb(g, [0, -.42, .02], [0, -.8, 0], .064, pant); foot(-.85, 0, 0); if (gearUp) add(g, BALL, web, 0, -.42, .055, .055, .07, .035); }
    }
    const C = { kind, taker: kind === 'taker' || kind === 'boss', host: kind === 'host', root, body, legs, kneel, down: false, fall: 0, crouch: kneel ? .45 : 0, hits: [[0, 1.64, 0, .13, 1], [0, 1.4, 0, .19, 0], [0, 1.22, 0, .2, 0], [0, 1.04, 0, .18, 0], [-.09, .84, 0, .11, 0], [.09, .84, 0, .11, 0]] };
    if (!kneel) for (const y of [.64, .44, .24]) for (const s of [-.09, .09]) C.hits.push([s, y, 0, .09, 0]);
    pose(C); return C;
  }
  function pose(C) {
    const c = C.crouch; C.body.position.y = -c;
    if (!C.kneel) for (const l of C.legs) l.scale.y = (.9 - c) / .9;
    C.root.rotation.x = -C.fall * 1.5;
  }

  /* ---------- สร้างฉากต่อภารกิจ ---------- */
  function build(scene, renderer, ms) {
    const P = ms.place, street = P !== 'river' && P !== 'port', W = new T.Group(), D = ms.d, E = ms.env, r = rng(ms.seed), cols = [], bk = new Map(); scene.add(W);
    const m4 = new T.Matrix4(), q = new T.Quaternion(), eu = new T.Euler(), col = new T.Color();
    const put = (geo, m, x, y, z, sx, sy, sz, c = 0xffffff, ry = 0) => {
      let l = bk.get(m)?.get(geo); if (!l) { if (!bk.has(m)) bk.set(m, new Map()); bk.get(m).set(geo, l = []); }
      l.push([m4.compose(V(x, y, z), q.setFromEuler(eu.set(0, ry, 0)), V(sx, sy, sz)).clone(), c]);
    };
    const solid = (x, y, z, a, b, c) => cols.push([x - a / 2, y - b / 2, z - c / 2, x + a / 2, y + b / 2, z + c / 2]);
    const box = (m, x, y, z, a, b, c, k, ry = 0) => { put(BOX, m, x, y, z, a, b, c, k, ry); solid(x, y, z, a, b, c); };
    const cyl = (m, x, y, z, rad, h, k) => put(CYL, m, x, y, z, rad, h, rad, k);

    // แสงและฟ้า
    U.night.value = E.night; U.wet.value = E.wet || 0;
    const u = skyMat.uniforms, sd = V(...E.dir).normalize(); u.top.value.set(E.top); u.hor.value.set(E.hor); u.sun.value.set(E.sun); u.dir.value.copy(sd); u.cl.value = E.cl;
    const sky = new T.Mesh(new T.SphereGeometry(1500, 48, 32), skyMat); W.add(sky);
    scene.fog = new T.FogExp2(new T.Color(E.hor), E.fog);
    const pm = new T.PMREMGenerator(renderer), es = new T.Scene(); es.add(new T.Mesh(sky.geometry, skyMat)); const rt = pm.fromScene(es, 0, 1, 3000); pm.dispose();
    scene.environment = rt.texture;
    const sun = new T.DirectionalLight(E.sun, E.si); sun.target.position.set(0, 10, -D); sun.position.copy(sun.target.position).addScaledVector(sd, 160); sun.castShadow = true;
    sun.shadow.mapSize.set(4096, 4096); Object.assign(sun.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48, near: 10, far: 320 }); sun.shadow.camera.updateProjectionMatrix(); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03;
    W.add(sun, sun.target, new T.HemisphereLight(new T.Color(E.top).lerp(new T.Color(0xfff1dc), E.night > .9 ? .25 : .6), 0x8a7f70, E.amb));

    // พื้น ถนน ทางเท้า
    const water = (x, y, z, a, b) => { const o = new T.Mesh(new T.PlaneGeometry(a, b), M.water); o.rotation.x = -Math.PI / 2; o.position.set(x, y, z); o.receiveShadow = true; W.add(o); };
    if (P === 'river') { box(M.asph, 0, -.5, -D - 484, 1600, 1, 1000); box(M.asph, 0, -.5, 80, 1600, 1, 188); water(0, -2.2, -D / 2, 1600, D + 60); box(M.conc, 0, -1.4, -D + 15.5, 900, 3.4, 1, 0xa8a294); for (let x = -80; x < 80; x += 2.4) { cyl(M.metal, x, .75, -D + 15.4, .035, 1.1, 0xe9e5da); } box(M.metal, 0, 1.3, -D + 15.4, 160, .07, .07, 0xe9e5da); }
    else if (P === 'port') { box(M.conc, 0, -.5, -D / 2 + 20, 1600, 1, D + 100, 0x7d807d); water(0, -2.4, -D - 330, 1600, 640); }
    else box(M.asph, 0, -.5, -400, 1600, 1, 1600, 0xffffff);
    if (street) for (const s of [-1, 1]) box(M.conc, s * 17, .08, -(D - 22) / 2 - 2, 10, .3, D - 26, 0xa9a59b);
    if (P !== 'port') box(M.conc, 0, .06, -D + 4, 74, .28, 16, 0xb8b2a4);
    if (street) for (let z = -4; z > -D + 26; z -= 6) put(BOX, M.conc, 0, .03, z, .18, .06, 3, 0xf0ece0);
    if (street) for (const s of [-6, 6]) put(BOX, M.conc, s, .03, -(D - 26) / 2, .14, .06, D - 30, 0xe9c64a);
    if (street) for (let x = -10; x <= 10; x += 1.3) put(BOX, M.conc, x, .03, -D + 23, .65, .06, 4, 0xf0ece0);

    // ตึกข้างทางและเส้นขอบฟ้า
    const tint = [0xc9b79d, 0xa9b0ad, 0xd8d0c0, 0x9c7f6c, 0x8b979b, 0xe2dccf, 0xb98f78];
    const off = P === 'river' ? 34 : 0; if (P !== 'port') for (const s of [-1, 1]) for (let z = P === 'river' ? -D + 6 : 6; z > -D - 60;) {
      const w = 16 + r() * 14, h = 16 + r() * 34, dd = 20 + r() * 6, k = tint[r() * 7 | 0], x = s * (24 + off + dd / 2 + (z < -D + 32 ? 14 : 0));
      box(M.fac, x, h / 2, z - w / 2, dd, h, w - .6, k);
      box(M.conc, x, h + .5, z - w / 2, dd + .5, 1, w - .2, k); box(M.conc, x - s * 3, h + 2.2, z - w / 2, 6, 3, 5, 0xaaa59a);
      cyl(M.metal, x + s * 4, h + 3, z - w / 2 + 3, 1.4, 4, 0x9da5a6);
      const fx = x - s * dd / 2; // ระเบียง แอร์ กันสาด ท่อ
      for (let y = 3.6; y < h - 2; y += 3.6) { put(BOX, M.conc, fx - s * .12, y + .1, z - w / 2, .35, .22, w - .6, k); for (let q = z - 2; q > z - w + 2; q -= 2.8) { const v = r(); if (v < .22) { put(BOX, M.steel, fx - s * .28, y + .5, q, .42, .6, .85, 0xd3d1c8); put(CYL, M.dark, fx - s * .5, y + .5, q, .02, .02, .02); } else if (v < .3) { put(BOX, M.conc, fx - s * .6, y + .06, q, 1.2, .14, 2.5, 0xcfc8ba); for (let b = -1.2; b <= 1.2; b += .2) put(BOX, M.metal, fx - s * 1.15, y + .6, q + b, .03, .95, .03, 0x4d5352); put(BOX, M.metal, fx - s * 1.15, y + 1.1, q, .05, .05, 2.5, 0x4d5352); } } }
      put(CYL, M.steel, fx - s * .12, h / 2, z - .8, .08, h, .08, 0xb8b2a2); if (z > -D + 40) put(BOX, M.steel, fx - s * .9, 4.1, z - w / 2, 1.9, .1, w * .7, [0x8d3a28, 0x2f6b66, 0xc9b27a][r() * 3 | 0]);
      z -= w;
    }
    for (let i = 0; i < 90; i++) { const a = (i / 90 - .5) * 2.6, R = D + 110 + r() * 420, h = 25 + r() ** 3 * 190, w = 16 + r() * 22; put(BOX, M.fac, Math.sin(a) * R, h / 2, -Math.cos(a) * R, w, h, w, tint[r() * 7 | 0], 0); }

    // ตึกเป้าหมาย: ห้องจริงทุกช่อง
    const bare = P === 'site';
    const n = ms.floors, bw = COLS * CW, fz = -D, H = G0 + (n - 1) * FH, wc = ms.wall, act = new Map();
    for (const s of ms.spots) if (s.k === 'win') act.set(s.f + '_' + s.c, s);
    const spots = [], lights = [], objs = [];
    if (P !== 'port') {
    if (!bare) box(M.fac, 0, H / 2, fz - 20, bw, H, 22, wc); else for (let c = 0; c <= COLS; c += 2) for (const z of [-14, -24, -30]) box(M.conc, c * CW - bw / 2, H / 2, fz + z, .8, H, .8, wc);
    for (let f = 0; f <= n; f++) { const y = f ? G0 + (f - 1) * FH : 0; box(M.conc, 0, y - .1, fz - (f === n || bare ? 15.4 : 4.4), bw + .8, .4, f === n || bare ? 31.6 : 9.6, bare ? 0xa8a298 : f === n ? 0xb9b3a7 : 0xded8cb); }
    for (let c = 0; c <= COLS; c++) { const x = c * CW - bw / 2; box(M.conc, x, H / 2, fz + .1, .9, H, .8, wc); box(M.room, x, H / 2, fz - 4.5, .2, H, 8.4, 0xe6dcc6); }
    if (!bare) for (let c = 0; c < COLS; c++) { // ล็อบบี้
      const x = (c + .5) * CW - bw / 2; put(BOX, M.pane, x, 2.4, fz + .05, CW - .9, 4.4, .08); solid(x, 2.4, fz, CW, 4.8, .1); put(BOX, M.dark, x, 2.4, fz + .1, .08, 4.6, .12);
    }
    for (let f = 1; f < n; f++) for (let c = 0; c < COLS; c++) {
      const x = (c + .5) * CW - bw / 2, y = G0 + (f - 1) * FH + .1, a = act.get(f + '_' + c);
      box(M.conc, x, y + .35, fz + .1, CW - .8, .7, .45, wc); box(M.conc, x, y + 3.5, fz + .1, CW - .8, .7, .5, wc);
      put(BOX, M.conc, x, y + .74, fz + .22, CW - .8, .08, .75, 0xefe9dc);
      put(BOX, M.metal, x, y + 3.1, fz + .02, CW - .9, .09, .12, 0x4a4f50);
      if (!a && bare) { if (r() < .3) box(M.conc, x + r() * 2 - 1, y + .4, fz - 3 - r() * 3, 1.2, .8, .9, 0x9a7b55); if (r() < .25) { put(BOX, M.leaf, x, y + 1.9, fz + .1, CW - 1, 2.4, .04, [0x2d6a4e, 0x35618a][r() * 2 | 0]); solid(x, y + 1.9, fz + .1, CW - 1, 2.4, .04); } }
      else if (!a) {
        put(BOX, M.pane, x, y + 1.93, fz - .02, CW - .9, 2.36, .05); solid(x, y + 1.93, fz, CW - .9, 2.4, .08); put(BOX, M.metal, x, y + 1.93, fz + .04, .08, 2.36, .1, 0x4a4f50);
        const cw = .5 + r() * 1.5; for (const s of [-1, 1]) put(BOX, M.room, x + s * (CW / 2 - .45 - cw / 2), y + 1.93, fz - .3, cw, 2.4, .06, [0xd8cdb6, 0xa8472f, 0x7f9a92][(f + c) % 3]);
      } else {
        box(M.room, x, y + 1.9, fz - 7.6, CW - .2, 3.8, .2, [0xcdd8cf, 0xe7d3b2, 0xd9c4bd][c % 3]);
        box(M.conc, x - 1.6, y + .95, fz - 7, 1.1, 1.9, .7, 0x8b6b4e); box(M.conc, x + 1.3, y + .4, fz - 6, 1.7, .8, .8, 0x6b4a33);
        put(BOX, M.dark, x + 1.3, y + 1.05, fz - 6, .7, .45, .05); put(BOX, M.conc, x + .4, y + 2.2, fz - 7.46, 1.3, .9, .05, 0x2f6f73);
        put(BOX, M.lamp, x, y + 3.62, fz - 3.5, 1.8, .06, .4);
        const L = new T.PointLight(0xffe0b8, E.room, 9, 1.6); L.position.set(x, y + 3.2, fz - 1.5); W.add(L); L.base = E.room; lights.push(L);
      }
    }
    // ดาดฟ้า
    for (const s of [-1, 1]) box(M.conc, s * (bw / 2), H + .4, fz - 15, .4, .9, 31, wc);
    box(M.conc, 0, H + .25, fz + .2, bw + .6, .6, .4, wc);
    for (let i = 0; i < 5; i++) { const x = -16 + i * 8; box(M.metal, x, H + .95, fz - 13, 2.4, 1.6, 1.8, 0xb7bdbd); put(CYL, M.dark, x, H + 1.8, fz - 13, .7, .12, .7); }
    box(M.conc, 10, H + 2, fz - 20, 9, 4, 7, 0xcfc7b8); cyl(M.metal, 7, H + 9, fz - 18, .09, 10, 0xd84a35);
    }
    // ป้าย
    const c = document.createElement('canvas'); c.width = 2048; c.height = 256; const g = c.getContext('2d'); g.fillStyle = ms.sign[1]; g.fillRect(0, 0, 2048, 256); g.fillStyle = '#fffaf0'; g.font = '700 150px "Chakra Petch",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ms.sign[0], 1024, 138);
    const st = new T.CanvasTexture(c); st.colorSpace = T.SRGBColorSpace; st.anisotropy = 16;
    const sg = new T.Mesh(new T.BoxGeometry(17, 2.1, .4), new T.MeshStandardMaterial({ map: st, emissiveMap: st, emissive: 0xffffff, emissiveIntensity: E.night * .9, roughness: .4 })); P === 'port' ? sg.position.set(0, 24.6, fz - 27) : sg.position.set(0, 4.7, fz + .85); sg.castShadow = true; W.add(sg);

    // ต้นไม้ เสาไฟ รถ
    const greens = [0x5d7a3a, 0x6f8b43, 0x4c6b36];
    if (street) for (const s of [-1, 1]) for (let z = -16; z > -D + 34; z -= 13) {
      const x = s * 15, h = 5 + r() * 1.5; cyl(M.conc, x, h / 2 - .5, z, .16, h, 0x5a4636);
      for (let i = 0; i < 8; i++) { const a = [x + (r() - .5) * 2.8, h + r() * 2.1, z + (r() - .5) * 2.8], q = 1.1 + r() * .7; put(LEAF, M.bush, ...a, q, q * .85, q, greens[r() * 3 | 0], r() * 6); put(ROCK, M.leaf, ...a, q * .6, q * .5, q * .6, 0x2c3d1e, r() * 6); }
      cyl(M.metal, s * 12.8, 4, z - 6, .08, 8, 0x3e4647); put(BOX, M.metal, s * 11.9, 8, z - 6, 2, .1, .14, 0x3e4647); put(BOX, M.lamp, s * 11.1, 7.92, z - 6, .7, .08, .22);
    }
    const paint = [0xd9d6cd, 0x2a3235, 0xa32419, 0x2b5c74, 0xc7a13a, 0x6d7577], car = (x, z, ry, k, cop) => {
      put(CARB, M.paint, x, .05, z, 1, 1, 1, k, ry); put(CARG, M.glass, x, .05, z, 1, 1, 1, 0xffffff, ry);
      const cs = Math.cos(ry), sn = Math.sin(ry), at = (a, b) => [x + a * cs + b * sn, z - a * sn + b * cs];
      for (const a of [-1.35, 1.35]) for (const b of [-.8, .8]) { const [wx, wz] = at(a, b), l = bk.get(M.dark)?.get(CYL) || (put(CYL, M.dark, 0, -9, 0, .1, .1, .1), bk.get(M.dark).get(CYL)); l.push([new T.Matrix4().compose(V(wx, .36, wz), new T.Quaternion().setFromEuler(new T.Euler(Math.PI / 2, ry, 0, 'YXZ')), V(.35, .22, .35)), 0xffffff]); }
      for (const b of [-.62, .62]) { let p = at(2.3, b); put(BOX, M.lamp, p[0], .72, p[1], .08, .14, .34, 0xffffff, ry); p = at(-2.29, b); put(BOX, M.red, p[0], .8, p[1], .06, .12, .34, 0xffffff, ry); }
      if (cop) { let p = at(-.1, -.3); put(BOX, M.red, p[0], 1.56, p[1], .28, .14, .55, 0xffffff, ry); p = at(-.1, .3); put(BOX, M.blue, p[0], 1.56, p[1], .28, .14, .55, 0xffffff, ry); }
      const lx = Math.abs(cs) * 4.4 + Math.abs(sn) * 1.7, lz = Math.abs(sn) * 4.4 + Math.abs(cs) * 1.7; solid(x, .55, z, lx, .9, lz); solid(x - .25 * cs, 1.2, z + .25 * sn, lx * .5, .45, lz * .5 + .4);
    };
    if (street) for (const s of [-1, 1]) for (let z = -12; z > -D + 36; z -= 7 + r() * 9) car(s * 9.6, z, s * Math.PI / 2, paint[r() * 6 | 0]);
    if (street) { car(-9, -D + 27, .5, 0xf2efe6, 1); car(7, -D + 28, 2.8, 0xf2efe6, 1); car(17, -D + 26, .2, 0xf2efe6, 1); }
    if (street) for (const s of [-1, 1]) { // เสาไฟฟ้าและสายไฟริมถนน
      const px = s * 20.4; for (let z = -8; z > -D + 34; z -= 24) { cyl(M.conc, px, 4.6, z, .15, 9.2, 0xb1aca0); put(BOX, M.steel, px, 8.4, z, 1.9, .12, .12, 0x8d8a80); put(CYL, M.steel, px + .3, 6.9, z, .28, .8, .28, 0x8b938f);
        if (z - 24 > -D + 34) for (let w = 0; w < 6; w++) for (let i = 0; i < 8; i++) { const sag = t => 8.5 - (w > 2 ? 1 + w * .12 : 0) - 3.2 * t * (1 - t) * (.6 + w * .1), a = i / 8, b = (i + 1) / 8, x = px + (w % 3 - 1) * .75; const A = V(x, sag(a), z - 24 * a), B = V(x, sag(b), z - 24 * b); let l = bk.get(M.dark)?.get(CYL); if (!l) { put(CYL, M.dark, 0, -9, 0, .1, .1, .1); l = bk.get(M.dark).get(CYL); } l.push([new T.Matrix4().compose(A.clone().lerp(B, .5), new T.Quaternion().setFromUnitVectors(V(0, 1, 0), B.sub(A).normalize()), V(.016, 3.05, .016)), 0x111111]); } }
    }
    const palm = (x, z) => { const h = 7 + r() * 2; for (let i = 0; i < 6; i++) put(CYL, M.conc, x + i * i * .015, h / 6 * (i + .5), z, .17 - i * .012, h / 6 + .05, .17 - i * .012, 0x7d6a50); for (let i = 0; i < 11; i++) { const a = i / 11 * 6.28 + r(); for (let k = 0; k < 4; k++) { const d = .5 + k * .75; put(ROCK, M.leaf, x + .4 + Math.cos(a) * d, h + .25 - k * k * .17, z - Math.sin(a) * d, .55, .06, .2 - k * .03, 0x5d7f3c, a); } } };
    if (P === 'river') { for (let x = -66; x <= 66; x += 11) if (Math.abs(x) > 26) palm(x, -D + 12.5);
      for (const [bx, bz, c] of [[-22, -62, 0x8b2f1d], [15, -88, 0x2c5f6b], [38, -50, 0xc08a35]]) { // เรือหางยาว
        for (let i = 0; i < 9; i++) { const u = i / 8, w = Math.sin(Math.PI * Math.min(1, u * .8 + .16)); put(BOX, M.steel, bx - 6 + u * 12, -1.9 + (u ** 4) * 1.5 + (1 - u) ** 4 * .4, bz, 1.6, .5, 1.6 * w, i % 2 ? c : 0xd8cfb8); } put(BOX, M.leaf, bx, -.1, bz, 6, .08, 1.7, 0xe0d7bd); for (const q of [-2.8, 0, 2.8]) for (const w of [-.7, .7]) put(BOX, M.metal, bx + q, -.9, bz + w, .06, 1.6, .06, 0x6a6f6d); }
      for (const x of [-20, -13, 13, 20]) { put(CYL, M.steel, x, 1.3, -D + 10, .04, 2.5, .04, 0xe7e2d6); put(new T.ConeGeometry(1.6, .6, 10), M.leaf, x, 2.7, -D + 10, 1, 1, 1, 0xf0e6cf); box(M.steel, x, .75, -D + 10, .9, .06, .9, 0xffffff); } }
    if (P === 'site') { // ปั้นจั่น นั่งร้าน กองวัสดุ
      const cx = 30, Y = 0xd9a520, bar = (x, y, z, a, b, c) => put(BOX, M.steel, x, y, z, a, b, c, Y); for (const i of [-.9, .9]) for (const j of [-.9, .9]) bar(cx + i, 24, fz + 2 + j, .16, 48, .16); for (let y = 1; y < 48; y += 2) { for (const j of [-.9, .9]) { bar(cx, y, fz + 2 + j, 1.8, .1, .1); bar(cx + j, y, fz + 2, .1, .1, 1.8); } } bar(cx - 16, 48.4, fz + 1.2, 62, .2, .2); bar(cx - 16, 48.4, fz + 2.8, 62, .2, .2); bar(cx - 16, 50, fz + 2, 62, .16, .16); for (let x = cx - 46; x < cx + 15; x += 2) { bar(x, 49.2, fz + 2, .1, 1.7, .1); bar(x, 48.4, fz + 2, .1, .1, 1.6); } put(BOX, M.conc, cx + 13, 47, fz + 2, 3, 2.6, 2, 0x8d8a83); put(CYL, M.dark, cx - 38, 40, fz + 2, .04, 17, .04); put(BOX, M.steel, cx - 38, 31.4, fz + 2, 4, .5, .5, 0x9a5a35);
      for (const x of [-24, -26]) for (const z of [1, 2.4]) cyl(M.metal, x, H / 2, fz + z, .05, H, 0xc3a24b); for (let y = 2; y < H; y += 2) { put(BOX, M.conc, -25, y, fz + 1.7, 2.2, .08, 1.5, 0x9a7b55); put(BOX, M.metal, -25, y + 1, fz + 2.4, 2, .05, .05, 0xc3a24b); }
      for (let i = 0; i < 9; i++) put(ROCK, M.leaf, -14 + r() * 5, .2, -D + 9 + r() * 5, 1.4 + r(), .7 + r() * .6, 1.4, 0xb79a6c, r() * 6); for (let i = 0; i < 14; i++) put(CYL, M.steel, 14 + (i % 5) * .5, .4 + (i / 5 | 0) * .4, -D + 9, .2, .4, .2, 0x8f5a35); }
    if (P === 'port') {
      const CC = [0x9c3524, 0x2b6078, 0xc08a2d, 0x3d6b4d, 0x84888a, 0xb5633a, 0xd4cfc2], con = (x, y, z, k = CC[r() * 7 | 0], ry = 0) => { const a = ry ? 2.44 : 12.2, c = ry ? 12.2 : 2.44; box(M.cont, x, y + 1.3, z, a, 2.56, c, k); for (const i of [-1, 1]) for (const j of [-1, 1]) put(BOX, M.steel, x + i * (a / 2 - .06), y + 1.3, z + j * (c / 2 - .06), .16, 2.6, .16, k); };
      for (const [x, h] of [[-26, 3], [-13, 2], [0, 4], [13, 3], [26, 1]]) for (let l = 0; l < h; l++) con(x, l * 2.6, fz);
      for (const s of [-1, 1]) for (let z = -14; z > -D + 34; z -= 13) for (let i = 0; i < 3; i++) for (let l = 0, h = 1 + r() * 5 | 0; l < h; l++) con(s * (24 + i * 2.7), l * 2.6, z, undefined, 1);
      for (const x of [-52, -39, 39, 52]) for (let l = 0, h = 2 + r() * 4 | 0; l < h; l++) con(x, l * 2.6, fz - 3);
      const cr = (x, z, a, b, c, y, k = 0xb8401f) => put(BOX, M.steel, x, y, z, a, b, c, k); // เครนหน้าท่า เรือสินค้า
      for (const cx of [-34, 34]) { for (const i of [-8, 8]) for (const j of [-7, 7]) cr(cx + i, fz - 26 + j, 1.3, 34, 1.3, 17); for (const j of [-7, 7]) { cr(cx, fz - 26 + j, 17, 1.4, 1.2, 12); cr(cx, fz - 26 + j, 17, 1.4, 1.2, 33); } cr(cx, fz - 40, 2.2, 1.8, 78, 35.5); for (const i of [-1.2, 1.2]) cr(cx + i, fz - 40, .3, .3, 74, 38.4); cr(cx, fz - 28, 1, 13, 1, 42); cr(cx, fz - 18, 4, 3, 4, 33.5, 0xd8d3c6); }
      for (let i = 0; i < 12; i++) cr(-66 + i * 12, fz - 58, 12.1, 13, 24 - (i > 9 ? (i - 9) * 7 : 0), 4, 0x7a1f17); for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) for (let l = 0, h = 2 + r() * 4 | 0; l < h; l++) put(BOX, M.cont, -52 + i * 12.6, 11.8 + l * 2.6, fz - 50 - j * 2.6, 12.2, 2.56, 2.44, CC[r() * 7 | 0]); put(BOX, M.fac, -60, 22, fz - 58, 9, 24, 20, 0xe3dfd3); for (const i of [-8, 8]) cr(i, fz - 27, .4, 24, .4, 12, 0x6a6f6d);
      for (const x of [-20, 20]) { cyl(M.metal, x, 9, -D + 24, .14, 18, 0x565d5d); put(BOX, M.lamp, x, 18, -D + 23.6, 2.6, .5, .3); const L = new T.PointLight(0xffe3b8, 1500, 60, 1.7); L.position.set(x, 17, -D + 21); W.add(L); }
      for (let i = 0; i < 8; i++) put(BOX, M.conc, -28 + i * 8, .02, fz + 15.4, 4, .04, .18, 0xe9c64a);
    }
    if (P === 'tower') { // ลานจอดและเฮลิคอปเตอร์
      put(CYL, M.conc, -13, H + .5, fz - 17, 6.6, .5, 6.6, 0x5a5f60); for (const x of [-1.2, 1.2]) put(BOX, M.conc, -13 + x, H + .78, fz - 17, .4, .03, 3.4, 0xf4efe2); put(BOX, M.conc, -13, H + .78, fz - 17, 2.2, .03, .4, 0xf4efe2); for (let i = 0; i < 12; i++) put(BALL, M.lamp, -13 + Math.cos(i / 12 * 6.28) * 6.4, H + .85, fz - 17 + Math.sin(i / 12 * 6.28) * 6.4, .1, .1, .1);
      const h = new T.Group(); h.position.set(-13, H + 1, fz - 17); h.rotation.y = .5; W.add(h); const bo = new T.MeshPhysicalMaterial({ color: 0x23282b, roughness: .25, metalness: .5, clearcoat: 1 });
      add(h, BALL, bo, 0, 1.45, 0, 2.3, 1.05, .95); add(h, BALL, M.glass, 1.05, 1.55, 0, 1.3, .85, .86); add(h, CYL, bo, -3.6, 1.8, 0, .22, 4.4, .3).rotation.z = Math.PI / 2; add(h, BOX, bo, -5.7, 2.4, 0, .7, 1.5, .08); add(h, BOX, bo, 0, 2.5, 0, 1.6, .4, .7); add(h, CYL, M.metal, 0, 2.85, 0, .07, .5, .07); for (const s of [-1, 1]) { add(h, CYL, M.dark, 0, .15, s * .9, .05, 3.6, .05).rotation.z = Math.PI / 2; for (const x of [-.9, .9]) add(h, CYL, M.dark, x, .5, s * .75, .04, .8, .04); }
      const ro = new T.Group(); ro.position.y = 3.1; h.add(ro); for (let i = 0; i < 4; i++) { const b = new T.Group(); b.rotation.y = i * Math.PI / 2; ro.add(b); add(b, BOX, M.dark, 2.4, 0, 0, 4.8, .03, .22); } h.rotor = ro; W.rotor = ro; add(h, BALL, M.red, -5.7, 3.2, 0, .1, .1, .1);
    }
    if (ms.obj === 'power') { const g = new T.Group(), y = H + .1; g.position.set(15, y, fz - 1.3); W.add(g); add(g, BOX, mat(0x8d9594, .45, .5), 0, .95, 0, 1.3, 1.9, .7); add(g, BOX, mat(0x767e7d, .45, .5), 0, .95, .36, 1.1, 1.65, .03); add(g, BOX, mat(0xd9a520, .5), 0, 1.35, .385, .32, .3, .02); add(g, BALL, M.red, 0, 1.75, .4, .07, .07, .07); objs.push({ id: 'power', name: 'ตู้ไฟ', g, r: .6, o: V(0, 1, .2), pos: V(15, y + 1, fz - 1.1) }); }
    if (ms.obj === 'truck') { const g = new T.Group(); g.position.set(-58, 0, fz + 11.5); W.add(g); const cb = new T.MeshPhysicalMaterial({ color: 0x8c2f1c, roughness: .35, metalness: .3, clearcoat: .7 });
      add(g, BOX, M.dark, -1, .95, 0, 15, .3, 1); const bx = add(g, BOX, M.cont, -2.4, 2.45, 0, 12.2, 2.56, 2.44); bx.material = mat(0x2b6078, .6, .2); for (let x = -8.2; x < 3.5; x += .3) for (const s of [-1, 1]) add(g, BOX, bx.material, x, 2.45, s * 1.22, .12, 2.4, .06);
      add(g, BOX, cb, 5.6, 2, 0, 2.3, 2.5, 2.4); add(g, BOX, M.glass, 6.76, 2.55, 0, .05, .95, 2.1); for (const s of [-1, 1]) { add(g, BOX, M.glass, 5.9, 2.6, s * 1.21, 1.1, .8, .03); add(g, BOX, M.lamp, 6.78, 1.1, s * .9, .06, .25, .35); } add(g, BOX, M.dark, 6.78, 1.5, 0, .06, .7, 1.4); add(g, BOX, M.metal, 6.85, .7, 0, .25, .35, 2.4);
      add(g, BOX, M.dark, 6.1, 1.35, 1.22, .9, .6, .04); add(g, BALL, M.red, 6.1, 1.35, 1.27, .1, .1, .1); const wh = []; for (const x of [5.8, 1.6, -5.4, -6.8]) for (const s of [-1, 1]) { const w = add(g, CYL, mat(0x0f1011, .9), x, .52, s * 1, .52, .34, .52); w.rotation.x = Math.PI / 2; add(g, CYL, M.metal, x, .52, s * 1.18, .26, .03, .26).rotation.x = Math.PI / 2; }
      const c2 = document.createElement('canvas'); c2.width = 512; c2.height = 128; const q2 = c2.getContext('2d'); q2.fillStyle = '#2b6078'; q2.fillRect(0, 0, 512, 128); q2.fillStyle = '#fff'; q2.font = '700 96px "Chakra Petch",sans-serif'; q2.textAlign = 'center'; q2.fillText('NKRU 0417', 256, 96); const t2 = new T.CanvasTexture(c2); t2.colorSpace = T.SRGBColorSpace; add(g, new T.PlaneGeometry(3.2, .8), new T.MeshStandardMaterial({ map: t2, roughness: .6 }), -5.6, 3.1, 1.27);
      objs.push({ id: 'truck', name: 'รถบรรทุก', g, r: .62, o: V(6.1, 1.35, 1), pos: V() }); }

    // จุดเป้าหมายและตัวละคร
    const chars = [];
    for (const s of ms.spots) {
      const p = s.k === 'win' ? V((s.c + .5) * CW - bw / 2, G0 + (s.f - 1) * FH + .1, fz - 1.4) : s.k === 'roof' ? V(s.x, H + .1, fz - 2.5) : s.k === 'at' ? V(s.x, s.y, fz + s.z) : V(s.x, .2, fz + s.z);
      if (s.k === 'street') car(p.x, p.z + 1.9, 0, 0x33403f);
      if (s.b === 'duck' && s.k !== 'street') box(M.conc, p.x, p.y + .55, p.z + .75, 3, 1.1, .6, 0x7d5b40);
      const t = human(s.boss ? 'boss' : s.friend ? 'friend' : 'taker', r, { det: s.det }); t.root.position.copy(p); t.home = p.clone(); t.spot = s; t.ph = r() * 9; t.ox = 0; W.add(t.root); chars.push(t); spots.push({ pos: p.clone().add(V(0, 1.3, 0)), t });
      if (s.h) { const h = human('host', r, { kneel: s.h === 1, w: s.w }); h.root.position.copy(p).add(V(s.h === 1 ? .55 : 0, 0, .55)); h.home = h.root.position.clone(); h.root.scale.setScalar(.96); h.captor = t; t.hostage = h; W.add(h.root); chars.push(h); }
    }
    // ถุงลมบอกทิศบนดาดฟ้า
    const sock = new T.Group(); const sh = P === 'port' ? 10.4 : H, sx = P === 'port' ? 0 : -8; sock.position.set(sx, sh + 4.6, fz - (P === 'port' ? 0 : 4)); cyl(M.metal, sx, sh + 2.3, fz - (P === 'port' ? 0 : 4), .06, 4.8, 0xe8e4da);
    for (let i = 0; i < 5; i++) { const o = add(sock, new T.CylinderGeometry(.42 - i * .05, .37 - i * .05, .62, 24, 1, true), new T.MeshStandardMaterial({ color: i % 2 ? 0xf6f1e4 : 0xff4a2e, side: T.DoubleSide, roughness: .8 }), .31 + i * .62, 0, 0); o.rotation.z = Math.PI / 2; }
    W.add(sock);
    // ขอบดาดฟ้าฝั่งผู้เล่น
    put(BOX, M.conc, 0, EYE - .95, -1.9, 14, .5, .6, 0xa79f90);
    // พลซุ่มยิงบนดาดฟ้า เห็นเฉพาะในฉากเล่าเรื่อง
    const nest = new T.Group(), me = human('cop', rng(4)); me.root.quaternion.setFromEuler(new T.Euler(-Math.PI / 2, 0, 0)).multiply(new T.Quaternion().setFromEuler(new T.Euler(0, Math.PI, 0))); me.root.position.set(.12, EYE - .5, 1.1); me.legs.forEach((l, i) => l.rotation.z = i ? -.16 : .16); nest.add(me.root); const ng = rifle(); ng.position.set(-.06, EYE - .3, -.95); nest.add(ng); add(nest, BOX, M.conc, 0, EYE - .75, 2, 14, .1, 8); nest.visible = false; W.add(nest);
    // ฝน
    let rain = null;
    if (E.rain) { const a = []; for (let i = 0; i < 7000; i++) { const near = i % 3 < 1 ? 0 : 1, x = (r() - .5) * (near ? 60 : 24), y = r() * 45, z = near ? -D + 40 - r() * 45 : -3 - r() * 40; a.push(x, y, z, x + ms.wind * .012, y + (near ? .7 : .5), z); } const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.Float32BufferAttribute(a, 3)); rain = new T.Group(); const rm = new T.LineBasicMaterial({ color: 0xcfe0e2, transparent: true, opacity: .3 }); for (const y of [0, 45]) { const l = new T.LineSegments(bg, rm); l.position.y = y; l.frustumCulled = false; rain.add(l); } W.add(rain); }

    M.lamp.emissiveIntensity = E.night > .3 ? 5 : .5;
    for (const [m, gs] of bk) for (const [geo, l] of gs) { const o = new T.InstancedMesh(geo, m, l.length); l.forEach(([x, k], i) => { o.setMatrixAt(i, x); o.setColorAt(i, col.set(k)); }); o.castShadow = m !== M.pane && m !== M.lamp; o.receiveShadow = true; o.frustumCulled = false; W.add(o); }
    W.updateMatrixWorld(true);
    return {
      W, cols, chars, spots, sock, rain, H, objs, lights, nest,
      dispose() { scene.remove(W); rt.dispose(); sun.shadow.map?.dispose(); W.traverse(o => { if (o.isInstancedMesh) o.dispose(); if (o.geometry && ![BOX, CYL, BALL, ROCK, LEAF, CARB, CARG, TORSO, HEAD, HAIRG, LIMB].includes(o.geometry)) o.geometry.dispose(); }); st.dispose(); sg.material.dispose(); }
    };
  }

  /* ---------- ปืนมุมมองผู้เล่น และหัวกระสุน ---------- */
  const skins = {};
  function rifle(L = { len: .95, c: 'tan', r: .0135 }) {
    const g = new T.Group(), k = mat(0x17191a, .36, .75), pol = mat(0x9a9d9c, .22, .95), rub = mat(0x0c0d0d, .9), gl = new T.MeshPhysicalMaterial({ color: 0x1b2c4a, roughness: .02, metalness: .4, clearcoat: 1, iridescence: 1 });
    const sk = skins[L.c] ||= (() => { const m = L.c === 'wood' ? tWood.clone() : tCamo({ tan: [0x6d5d42, 0x8a7855, 0x9c8a66, 0x55492f], green: [0x2c3526, 0x465238, 0x5d6344, 0x1f241b], black: [0x1b1d1e, 0x232627, 0x2b2e2f, 0x161718] }[L.c]).clone(); m.colorSpace = T.SRGBColorSpace; m.repeat.set(2.4, L.c === 'wood' ? 7 : 2.4); m.needsUpdate = true; return new T.MeshPhysicalMaterial({ map: m, roughness: L.c === 'wood' ? .42 : .78, clearcoat: L.c === 'wood' ? .5 : 0, bumpMap: tAsph, bumpScale: L.c === 'wood' ? .1 : .5 }); })();
    const tube = (r, l, z, y, m = k, x = 0, r2) => { const o = add(g, r2 ? new T.CylinderGeometry(r2, r, 1, 40) : CYL, m, x, y, z, r2 ? 1 : r, l, r2 ? 1 : r); o.rotation.x = -Math.PI / 2; return o; };
    // พานท้ายและตัวปืน
    add(g, ext(L.box ? [[-.52, -.1], [-.52, .035], [-.3, .04], [-.26, .02], [-.14, .035], [.5, .03], [.5, -.022], [.12, -.03], [.02, -.045], [-.06, -.05], [-.1, -.17], [-.17, -.17], [-.15, -.05], [-.3, -.035], [-.42, -.1]] : [[-.55, -.1], [-.55, .03], [-.5, .05], [-.27, .052], [-.2, .028], [.55, .03], [.57, .0], [.55, -.03], [.1, -.05], [-.06, -.055], [-.12, -.07], [-.17, -.2], [-.25, -.2], [-.23, -.08], [-.36, -.075]], .062, .014), sk, 0, 0, 0).rotation.y = Math.PI / 2;
    add(g, BOX, rub, 0, -.035, .562, .06, .14, .022); add(g, BOX, k, 0, L.box ? .05 : .066, .36, .045, .03, .2); // พักแก้ม
    tube(.0245, .46, -.1, .055); add(g, BOX, k, 0, .088, -.1, .03, .012, .5); for (let i = 0; i < 20; i++) add(g, BOX, k, 0, .096, .13 - i * .024, .034, .008, .012); add(g, BOX, mat(0x060606), .0235, .06, -.06, .006, .018, .09);
    // ลำกล้อง
    const end = -.32 - L.len; tube(L.r * 1.5, L.len, -.32 - L.len / 2, .055, k, 0, L.r); if (!L.sup) for (let i = 0; i < 6; i++) add(g, BOX, mat(0x060707), Math.cos(i * 1.047) * L.r * 1.25, .055 + Math.sin(i * 1.047) * L.r * 1.25, -.5, .003, .003, .24);
    if (L.sup) { tube(.026, .34, end - .1, .055); for (const z of [.06, -.26]) tube(.027, .012, end + z, .055, pol); } else { const bw = L.brake ? .03 : .022; tube(bw, .13, end - .04, .055); for (const z of [0, -.035, -.07]) add(g, BOX, rub, 0, .055, end - z * -1 - .005, bw * 2.06, .017, .015); }
    // กล้องเล็ง
    tube(.0175, .4, -.12, .15); tube(.0175, .08, -.32, .15, k, 0, .032); tube(.032, .13, -.42, .15); tube(.0335, .01, -.482, .15); tube(.029, .003, -.487, .15, gl); tube(.026, .1, .1, .15); tube(.028, .03, .14, .15, rub); tube(.022, .003, .156, .15, gl); add(g, CYL, k, 0, .182, -.12, .0155, .034, .0155); add(g, CYL, pol, 0, .2, -.12, .0145, .003, .0145); for (const s of [-1, 1]) { const t = add(g, CYL, k, s * .032, .15, -.12, .0145, .03, .0145); t.rotation.z = Math.PI / 2; }
    for (const z of [-.23, -.01]) { add(g, BOX, k, 0, .116, z, .026, .032, .032); tube(.0225, .03, z, .15); for (const s of [-1, 1]) add(g, CYL, pol, s * .019, .15, z, .004, .02, .004); }
    // แม็กกาซีน ไก ลูกเลื่อน ขาทราย
    add(g, BOX, k, 0, L.box ? -.12 : -.085, -.09, .03, L.box ? .19 : .1, .085).rotation.x = L.box ? .14 : 0; const tg = add(g, new T.TorusGeometry(.03, .0035, 10, 28), k, 0, -.075, .06); tg.rotation.y = Math.PI / 2; add(g, BOX, k, 0, -.068, .055, .006, .028, .008).rotation.x = .3;
    if (!L.box) { const b = add(g, CYL, pol, .05, .042, .06, .006, .07, .006); b.rotation.z = -1.15; add(g, BALL, k, .086, .026, .06, .0145, .0145, .0145); tube(.012, .1, .12, .055, pol); }
    for (const s of [-1, 1]) { const a = [s * .022, -.02, -.52], b = [s * .1, -.26, -.58]; const A = V(...a), B = V(...b), o = add(g, CYL, k, 0, 0, 0, .008, A.distanceTo(B), .008); o.position.copy(A).lerp(B, .5); o.quaternion.setFromUnitVectors(V(0, 1, 0), B.sub(A).normalize()); add(g, BALL, rub, ...b, .014, .012, .018); }
    g.traverse(o => { o.castShadow = o.receiveShadow = false; o.frustumCulled = false; }); return g;
  }
  function slug() {
    const g = new T.Group(), b = new T.LatheGeometry([[0, 0], [.028, 0], [.036, .03], [.036, .12], [.03, .17], [.018, .225], [0, .26]].map(p => new T.Vector2(...p)), 40), o = new T.Mesh(b, mat(0xc9743a, .22, 1)); o.rotation.x = -Math.PI / 2; g.add(o);
    const w = new T.Mesh(new T.CylinderGeometry(.5, .03, 2.6, 40, 1, true), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .1, side: T.DoubleSide, depthWrite: false })); w.rotation.x = Math.PI / 2; w.position.z = 1.1; g.add(w); g.visible = false; return g;
  }
  return { build, pose, rifle, slug, M, U, human };
})();
