/* ฉากเมือง ตัวละคร และวัสดุ ทั้งหมดสร้างด้วยโค้ด (หน่วยเป็นเมตร) */
const T = window.THREE;
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const EYE = 24;              // ความสูงจุดซุ่มยิง
const CW = 5.5, FH = 4, G0 = 5, COLS = 8;  // ช่องหน้าต่าง, ความสูงชั้น, ชั้นล่าง, จำนวนช่อง
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

const World = (() => {
  if (!T) return null;
  const U = { night: { value: 0 }, wet: { value: 0 } };

  /* ---------- เนื้อผิว: ใส่ลายจากพิกัดโลก จึงคมเท่ากันทุกขนาด ---------- */
  function grain(size, fn) {
    const c = document.createElement('canvas'); c.width = c.height = size;
    const g = c.getContext('2d'); fn(g, size);
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 16; return t;
  }
  const speck = (g, s, base, amp, n) => {
    const r = rng(n), d = g.createImageData(s, s);
    for (let i = 0; i < s * s; i++) { const v = base + (r() - .5) * amp; d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v; d.data[i * 4 + 3] = 255; }
    g.putImageData(d, 0, 0);
    for (let i = 0; i < 160; i++) {
      const x = r() * s, y = r() * s, q = 20 + r() * s * .2, a = g.createRadialGradient(x, y, 0, x, y, q), k = r() > .5 ? '255,255,255' : '0,0,0';
      a.addColorStop(0, `rgba(${k},.07)`); a.addColorStop(1, `rgba(${k},0)`); g.fillStyle = a; g.fillRect(x - q, y - q, q * 2, q * 2);
    }
  };
  const tConc = grain(1024, (g, s) => { speck(g, s, 226, 36, 3); g.strokeStyle = '#0002'; g.lineWidth = 3; g.strokeRect(0, 0, s, s); });
  const tAsph = grain(1024, (g, s) => speck(g, s, 205, 100, 7));

  function worldMat(o, tex, scale, extra = '') {
    const m = new T.MeshStandardMaterial(o); m.envMapIntensity = o.metalness ? 1 : .55;
    m.onBeforeCompile = s => {
      s.uniforms.uT = { value: tex }; s.uniforms.uS = { value: scale }; s.uniforms.uNight = U.night; s.uniforms.uWet = U.wet;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;varying vec3 vWN;')
        .replace('#include <project_vertex>', `#include <project_vertex>
        vec4 wq=vec4(transformed,1.);vec3 wn=objectNormal;
        #ifdef USE_INSTANCING
        wq=instanceMatrix*wq;wn=mat3(instanceMatrix)*wn;
        #endif
        vWP=(modelMatrix*wq).xyz;vWN=normalize(mat3(modelMatrix)*wn);`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vWP;varying vec3 vWN;uniform sampler2D uT;uniform float uS,uNight,uWet;
        float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}`)
        .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 an=abs(vWN);vec2 wuv=an.y>.6?vWP.xz:(an.x>an.z?vWP.zy:vWP.xy);
        float tx=texture2D(uT,wuv*uS).r;diffuseColor.rgb*=tx*1.05;float win=0.;vec3 glow=vec3(0.);` + extra)
        .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor=mix(roughnessFactor,.07,win);
        if(vWN.y>.6)roughnessFactor=mix(roughnessFactor,.06+.4*smoothstep(.72,.9,tx),uWet*.85);`)
        .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor=mix(metalnessFactor,.75,win);')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=glow;');
    };
    m.customProgramCacheKey = () => extra + 'w'; return m;
  }
  const FAC = `
    if(an.y<.6){
      vec2 cell=vec2(2.8,3.6),q=wuv/cell,id=floor(q),f=fract(q),w=fwidth(q)+1e-5;
      vec2 a=smoothstep(vec2(.13,.2)-w,vec2(.13,.2)+w,f)*(1.-smoothstep(vec2(.87,.82)-w,vec2(.87,.82)+w,f));
      float r=h21(id+floor(vWN.xz*7.+.5)+19.);
      win=a.x*a.y;
      float mul=1.-smoothstep(.012-w.x*.0,.012+w.x,abs(f.x-.5));
      win*=1.-mul*.8;
      win=mix(win,.42,smoothstep(.5,1.4,max(w.x,w.y)));
      vec3 gl=mix(vec3(.10,.15,.17),vec3(.62,.58,.5),step(.72,r)*step(f.y,.2+r*.55)*.7);
      diffuseColor.rgb=mix(diffuseColor.rgb,gl,win);
      glow=win*step(.62,r)*uNight*mix(vec3(1.,.66,.34),vec3(.75,.88,1.),step(.86,r))*(.35+r*.7);
    }`;
  const M = {
    fac: worldMat({ color: 0xffffff, roughness: .85 }, tConc, .12, FAC),
    conc: worldMat({ color: 0xffffff, roughness: .82 }, tConc, .25),
    asph: worldMat({ color: 0x55585a, roughness: .95 }, tAsph, .35),
    room: worldMat({ color: 0xffffff, roughness: .9 }, tConc, .3),
    metal: new T.MeshStandardMaterial({ color: 0xffffff, roughness: .38, metalness: .75 }),
    dark: new T.MeshStandardMaterial({ color: 0x1b1f20, roughness: .55, metalness: .4 }),
    paint: new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: .32, metalness: .35, clearcoat: 1, clearcoatRoughness: .06 }),
    glass: new T.MeshStandardMaterial({ color: 0x1c2a2e, roughness: .05, metalness: .85 }),
    pane: new T.MeshStandardMaterial({ color: 0x4a6468, roughness: .04, metalness: .9, transparent: true, opacity: .72 }),
    leaf: worldMat({ color: 0xffffff, roughness: .95 }, tAsph, .9),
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
  const ROCK = (() => { const g = new T.IcosahedronGeometry(1, 4), p = g.attributes.position, v = V(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + .13 * Math.sin(v.x * 7 + v.y * 4) * Math.cos(v.z * 8 - v.y * 5) + .06 * Math.sin(v.x * 19 + v.z * 23); p.setXYZ(i, v.x * k, v.y * k, v.z * k); } g.computeVertexNormals(); return g; })();
  const ext = (pts, w, b) => { const s = new T.Shape(); s.moveTo(...pts[0]); for (const p of pts.slice(1)) p.length > 2 ? s.quadraticCurveTo(...p) : s.lineTo(...p); const g = new T.ExtrudeGeometry(s, { depth: w - 2 * b, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 10 }); g.translate(0, 0, -(w - 2 * b) / 2); return g; };
  const CARB = ext([[-2.2, .35], [-2.25, .75], [-2.1, .92, -1.7, .95], [-1.1, 1], [1, .98], [1.9, .88, 2.2, .72], [2.25, .4], [2.1, .3], [-2.1, .3]], 1.8, .09);
  const CARG = ext([[-1.55, .96], [-1.05, 1.36, -.8, 1.4], [.1, 1.42], [.35, 1.4, 1.05, .96]], 1.5, .1);

  /* ---------- ตัวละคร ---------- */
  const mats = {}; const mat = (c, r = .8, m = 0) => mats[c + '/' + r + '/' + m] ||= new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
  const TORSO = new T.LatheGeometry([[0, .86], [.15, .87], [.165, .95], [.15, 1.06], [.175, 1.2], [.205, 1.34], [.2, 1.4], [.14, 1.46], [.065, 1.49], [.06, 1.54], [0, 1.54]].map(p => new T.Vector2(...p)), 32); TORSO.scale(1, 1, .66);
  const add = (g, geo, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const limb = (g, a, b, r, m, r2 = r * .82) => {
    const A = V(...a), B = V(...b), L = A.distanceTo(B), o = new T.Mesh(new T.CylinderGeometry(r2, r, L, 16), m);
    o.position.copy(A).lerp(B, .5); o.quaternion.setFromUnitVectors(V(0, 1, 0), B.clone().sub(A).normalize()); o.castShadow = true; g.add(o);
    add(g, BALL, m, ...a, r, r, r); add(g, BALL, m, ...b, r2, r2, r2);
  };
  const SHIRTS = [0xf3efe4, 0xe9c84a, 0x8fc7d8, 0xf0a7a0], SKIN = [0xc98d63, 0xe0b087, 0xa86e48], HAIR = [0x17120f, 0x2b1c12, 0x3a3a3a];
  function human(taker, r, kneel) {
    const root = new T.Group(), body = new T.Group(); root.add(body);
    const skin = mat(SKIN[r() * 3 | 0], .6), shirt = taker ? mat([0x2b3230, 0x3a2f28, 0x262b36][r() * 3 | 0], .9) : mat(SHIRTS[r() * 4 | 0], .85), pant = mat(taker ? 0x23272a : [0x39506b, 0x5b5348, 0x3d3d44][r() * 3 | 0], .9), boot = mat(0x14110f, .5);
    add(body, TORSO, shirt, 0, 0, 0);
    if (taker) { // เสื้อเกราะ ซองกระสุน หมวกไหมพรม
      const vest = mat(0x4a4636, .95); add(body, TORSO, vest, 0, .06, 0, 1.09, .93, 1.16);
      for (const x of [-.09, 0, .09]) add(body, BOX, mat(0x35322a, .9), x, 1.1, .155, .07, .13, .05);
      const hood = mat(0x7a1712, .95); add(body, BALL, hood, 0, 1.64, 0, .108, .142, .122); add(body, CYL, hood, 0, 1.52, 0, .075, .1, .075);
      add(body, BALL, skin, 0, 1.655, .02, .084, .03, .107); 
    } else {
      add(body, BALL, skin, 0, 1.64, 0, .1, .136, .115); add(body, CYL, skin, 0, 1.52, 0, .055, .09, .055);
      add(body, BALL, mat(HAIR[r() * 3 | 0], .7), 0, 1.68, -.025, .109, .118, .112); add(body, BALL, skin, 0, 1.62, .105, .018, .026, .022);
      add(body, BOX, mat(0x7a3a30, .7), 0, 1.565, .098, .045, .01, .012);
      add(body, BOX, mat(0xb9b4a6, .6), 0, 1.6 - .035, .108, .11, .045, .012); // เทปปิดปาก
    }
    for (const s of [-1, 1]) { add(body, BALL, mat(0xffffff, .3), s * .036, 1.66, taker ? .118 : .102, .015, .01, .009); add(body, BALL, mat(0x0c0a08, .2), s * .036, 1.66, taker ? .1255 : .1095, .0065, .0075, .005); }
    const sl = [-.2, 1.4, 0], sr = [.2, 1.4, 0];
    if (taker) {
      limb(body, sl, [-.29, 1.16, .08], .06, shirt); limb(body, [-.29, 1.16, .08], [-.05, 1.2, .33], .05, shirt); add(body, BALL, boot, -.04, 1.2, .35, .045, .045, .05);
      limb(body, sr, [.3, 1.13, .0], .06, shirt); limb(body, [.3, 1.13, 0], [.1, 1.14, .24], .05, shirt); add(body, BALL, boot, .09, 1.14, .26, .045, .045, .05);
      const g = new T.Group(), k = mat(0x101213, .4, .6), wd = mat(0x5e3318, .6); g.position.set(.02, 1.19, .3); g.rotation.set(0, -.9, .1); body.add(g);
      add(g, BOX, k, 0, .01, 0, .045, .07, .32); add(g, BOX, wd, 0, .005, .22, .05, .05, .16); add(g, CYL, k, 0, .025, .38, .011, .34, .011).rotation.x = Math.PI / 2; add(g, BOX, k, 0, -.09, .06, .035, .17, .06).rotation.x = -.3; add(g, BOX, wd, 0, -.02, -.24, .04, .09, .2);
    } else {
      for (const s of [-1, 1]) { limb(body, [s * .2, 1.4, 0], [s * .37, 1.53, .04], .055, shirt); limb(body, [s * .37, 1.53, .04], [s * .13, 1.7, -.03], .042, skin); add(body, BALL, skin, s * .1, 1.72, -.03, .045, .04, .05); }
    }
    const legs = [];
    for (const s of [-1, 1]) {
      const g = new T.Group(); g.position.set(s * .09, .9, 0); body.add(g); legs.push(g);
      if (kneel) { limb(g, [0, 0, 0], [0, -.37, .1], .085, pant); limb(g, [0, -.37, .1], [0, -.39, -.35], .06, pant); add(g, BOX, boot, 0, -.37, -.4, .09, .09, .2); }
      else { limb(g, [0, 0, 0], [0, -.42, .02], .085, pant); limb(g, [0, -.42, .02], [0, -.8, 0], .062, pant); add(g, BOX, boot, 0, -.85, .05, .095, .1, .27); }
    }
    const C = { taker, root, body, legs, kneel, down: false, fall: 0, crouch: kneel ? .45 : 0, hits: [[0, 1.64, 0, .13, 1], [0, 1.4, 0, .19, 0], [0, 1.22, 0, .2, 0], [0, 1.04, 0, .18, 0], [-.09, .84, 0, .11, 0], [.09, .84, 0, .11, 0]] };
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
    const W = new T.Group(), D = ms.d, E = ms.env, r = rng(ms.seed), cols = [], bk = new Map(); scene.add(W);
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
    box(M.asph, 0, -.5, -400, 1600, 1, 1600, 0xffffff);
    for (const s of [-1, 1]) box(M.conc, s * 17, .08, -(D - 22) / 2 - 2, 10, .3, D - 26, 0xa9a59b);
    box(M.conc, 0, .06, -D + 4, 74, .28, 16, 0xb8b2a4);
    for (let z = -4; z > -D + 26; z -= 6) put(BOX, M.conc, 0, .03, z, .18, .06, 3, 0xf0ece0);
    for (const s of [-6, 6]) put(BOX, M.conc, s, .03, -(D - 26) / 2, .14, .06, D - 30, 0xe9c64a);
    for (let x = -10; x <= 10; x += 1.3) put(BOX, M.conc, x, .03, -D + 23, .65, .06, 4, 0xf0ece0);

    // ตึกข้างทางและเส้นขอบฟ้า
    const tint = [0xc9b79d, 0xa9b0ad, 0xd8d0c0, 0x9c7f6c, 0x8b979b, 0xe2dccf, 0xb98f78];
    for (const s of [-1, 1]) for (let z = 6; z > -D - 60;) {
      const w = 16 + r() * 14, h = 16 + r() * 34, dd = 20 + r() * 6, k = tint[r() * 7 | 0], x = s * (24 + dd / 2 + (z < -D + 32 ? 14 : 0));
      box(M.fac, x, h / 2, z - w / 2, dd, h, w - .6, k);
      box(M.conc, x, h + .5, z - w / 2, dd + .5, 1, w - .2, k); box(M.conc, x - s * 3, h + 2.2, z - w / 2, 6, 3, 5, 0xaaa59a);
      cyl(M.metal, x + s * 4, h + 3, z - w / 2 + 3, 1.4, 4, 0x9da5a6); z -= w;
    }
    for (let i = 0; i < 90; i++) { const a = (i / 90 - .5) * 2.6, R = D + 110 + r() * 420, h = 25 + r() ** 3 * 190, w = 16 + r() * 22; put(BOX, M.fac, Math.sin(a) * R, h / 2, -Math.cos(a) * R, w, h, w, tint[r() * 7 | 0], 0); }

    // ตึกเป้าหมาย: ห้องจริงทุกช่อง
    const n = ms.floors, bw = COLS * CW, fz = -D, H = G0 + (n - 1) * FH, wc = ms.wall, act = new Map();
    for (const s of ms.spots) if (s.k === 'win') act.set(s.f + '_' + s.c, s);
    box(M.fac, 0, H / 2, fz - 20, bw, H, 22, wc);
    for (let f = 0; f <= n; f++) { const y = f ? G0 + (f - 1) * FH : 0; box(M.conc, 0, y - .1, fz - 4.4, bw + .8, .4, 9.6, f === n ? 0xb9b3a7 : 0xded8cb); }
    for (let c = 0; c <= COLS; c++) { const x = c * CW - bw / 2; box(M.conc, x, H / 2, fz + .1, .9, H, .8, wc); box(M.room, x, H / 2, fz - 4.5, .2, H, 8.4, 0xe6dcc6); }
    for (let c = 0; c < COLS; c++) { // ล็อบบี้
      const x = (c + .5) * CW - bw / 2; put(BOX, M.pane, x, 2.4, fz + .05, CW - .9, 4.4, .08); solid(x, 2.4, fz, CW, 4.8, .1); put(BOX, M.dark, x, 2.4, fz + .1, .08, 4.6, .12);
    }
    const spots = [], lights = [];
    for (let f = 1; f < n; f++) for (let c = 0; c < COLS; c++) {
      const x = (c + .5) * CW - bw / 2, y = G0 + (f - 1) * FH + .1, a = act.get(f + '_' + c);
      box(M.conc, x, y + .35, fz + .1, CW - .8, .7, .45, wc); box(M.conc, x, y + 3.5, fz + .1, CW - .8, .7, .5, wc);
      put(BOX, M.conc, x, y + .74, fz + .22, CW - .8, .08, .75, 0xefe9dc);
      put(BOX, M.metal, x, y + 3.1, fz + .02, CW - .9, .09, .12, 0x4a4f50);
      if (!a) {
        put(BOX, M.pane, x, y + 1.93, fz - .02, CW - .9, 2.36, .05); solid(x, y + 1.93, fz, CW - .9, 2.4, .08); put(BOX, M.metal, x, y + 1.93, fz + .04, .08, 2.36, .1, 0x4a4f50);
        const cw = .5 + r() * 1.5; for (const s of [-1, 1]) put(BOX, M.room, x + s * (CW / 2 - .45 - cw / 2), y + 1.93, fz - .3, cw, 2.4, .06, [0xd8cdb6, 0xa8472f, 0x7f9a92][(f + c) % 3]);
      } else {
        box(M.room, x, y + 1.9, fz - 7.6, CW - .2, 3.8, .2, [0xcdd8cf, 0xe7d3b2, 0xd9c4bd][c % 3]);
        box(M.conc, x - 1.6, y + .95, fz - 7, 1.1, 1.9, .7, 0x8b6b4e); box(M.conc, x + 1.3, y + .4, fz - 6, 1.7, .8, .8, 0x6b4a33);
        put(BOX, M.dark, x + 1.3, y + 1.05, fz - 6, .7, .45, .05); put(BOX, M.conc, x + .4, y + 2.2, fz - 7.46, 1.3, .9, .05, 0x2f6f73);
        put(BOX, M.lamp, x, y + 3.62, fz - 3.5, 1.8, .06, .4);
        const L = new T.PointLight(0xffe0b8, E.room, 9, 1.6); L.position.set(x, y + 3.2, fz - 1.5); W.add(L);
      }
    }
    // ดาดฟ้า
    for (const s of [-1, 1]) box(M.conc, s * (bw / 2), H + .4, fz - 15, .4, .9, 31, wc);
    box(M.conc, 0, H + .25, fz + .2, bw + .6, .6, .4, wc);
    for (let i = 0; i < 5; i++) { const x = -16 + i * 8; box(M.metal, x, H + .95, fz - 13, 2.4, 1.6, 1.8, 0xb7bdbd); put(CYL, M.dark, x, H + 1.8, fz - 13, .7, .12, .7); }
    box(M.conc, 10, H + 2, fz - 20, 9, 4, 7, 0xcfc7b8); cyl(M.metal, 7, H + 9, fz - 18, .09, 10, 0xd84a35);
    // ป้าย
    const c = document.createElement('canvas'); c.width = 2048; c.height = 256; const g = c.getContext('2d'); g.fillStyle = ms.sign[1]; g.fillRect(0, 0, 2048, 256); g.fillStyle = '#fffaf0'; g.font = '700 150px "Chakra Petch",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ms.sign[0], 1024, 138);
    const st = new T.CanvasTexture(c); st.colorSpace = T.SRGBColorSpace; st.anisotropy = 16;
    const sg = new T.Mesh(new T.BoxGeometry(17, 2.1, .4), new T.MeshStandardMaterial({ map: st, emissiveMap: st, emissive: 0xffffff, emissiveIntensity: E.night * .9, roughness: .4 })); sg.position.set(0, 4.7, fz + .85); sg.castShadow = true; W.add(sg);

    // ต้นไม้ เสาไฟ รถ
    const greens = [0x5d7a3a, 0x6f8b43, 0x4c6b36];
    for (const s of [-1, 1]) for (let z = -16; z > -D + 34; z -= 13) {
      const x = s * 15, h = 5 + r() * 1.5; cyl(M.conc, x, h / 2 - .5, z, .16, h, 0x5a4636);
      for (let i = 0; i < 6; i++) put(ROCK, M.leaf, x + (r() - .5) * 2.6, h + r() * 1.9, z + (r() - .5) * 2.6, 1.1 + r() * .8, 1 + r() * .5, 1.1 + r() * .8, greens[r() * 3 | 0], r() * 6);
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
    for (const s of [-1, 1]) for (let z = -12; z > -D + 36; z -= 7 + r() * 9) car(s * 9.6, z, s * Math.PI / 2, paint[r() * 6 | 0]);
    car(-9, -D + 27, .5, 0xf2efe6, 1); car(7, -D + 28, 2.8, 0xf2efe6, 1); car(17, -D + 26, .2, 0xf2efe6, 1);

    // จุดเป้าหมายและตัวละคร
    const chars = [];
    for (const s of ms.spots) {
      const p = s.k === 'win' ? V((s.c + .5) * CW - bw / 2, G0 + (s.f - 1) * FH + .1, fz - 1.4) : s.k === 'roof' ? V(s.x, H + .1, fz - 2.5) : V(s.x, .2, fz + s.z);
      if (s.k === 'street') car(p.x, p.z + 1.9, 0, 0x33403f);
      if (s.b === 'duck' && s.k !== 'street') box(M.conc, p.x, p.y + .55, p.z + .75, 3, 1.1, .6, 0x7d5b40);
      const t = human(true, r); t.root.position.copy(p); t.home = p.clone(); t.spot = s; t.ph = r() * 9; t.ox = 0; W.add(t.root); chars.push(t); spots.push({ pos: p.clone().add(V(0, 1.3, 0)), t });
      if (s.h) { const h = human(false, r, s.h === 1); h.root.position.copy(p).add(V(s.h === 1 ? .55 : 0, 0, .55)); h.home = h.root.position.clone(); h.root.scale.setScalar(.96); h.captor = t; t.hostage = h; W.add(h.root); chars.push(h); }
    }
    // ถุงลมบอกทิศบนดาดฟ้า
    const sock = new T.Group(); sock.position.set(-8, H + 4.6, fz - 4); cyl(M.metal, -8, H + 2.3, fz - 4, .06, 4.8, 0xe8e4da);
    for (let i = 0; i < 5; i++) { const o = add(sock, new T.CylinderGeometry(.42 - i * .05, .37 - i * .05, .62, 24, 1, true), new T.MeshStandardMaterial({ color: i % 2 ? 0xf6f1e4 : 0xff4a2e, side: T.DoubleSide, roughness: .8 }), .31 + i * .62, 0, 0); o.rotation.z = Math.PI / 2; }
    W.add(sock);
    // ขอบดาดฟ้าฝั่งผู้เล่น
    put(BOX, M.conc, 0, EYE - .95, -1.9, 14, .5, .6, 0xa79f90);
    // ฝน
    let rain = null;
    if (E.rain) { const a = []; for (let i = 0; i < 7000; i++) { const near = i % 3, x = (r() - .5) * (near ? 60 : 24), y = r() * 45, z = near ? -D + 40 - r() * 45 : -3 - r() * 40; a.push(x, y, z, x + ms.wind * .012, y + (near ? .7 : .5), z); } const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.Float32BufferAttribute(a, 3)); rain = new T.Group(); const rm = new T.LineBasicMaterial({ color: 0xcfe0e2, transparent: true, opacity: .3 }); for (const y of [0, 45]) { const l = new T.LineSegments(bg, rm); l.position.y = y; l.frustumCulled = false; rain.add(l); } W.add(rain); }

    M.lamp.emissiveIntensity = E.night > .3 ? 5 : .5;
    for (const [m, gs] of bk) for (const [geo, l] of gs) { const o = new T.InstancedMesh(geo, m, l.length); l.forEach(([x, k], i) => { o.setMatrixAt(i, x); o.setColorAt(i, col.set(k)); }); o.castShadow = m !== M.pane; o.receiveShadow = true; o.frustumCulled = false; W.add(o); }
    W.updateMatrixWorld(true);
    return {
      W, cols, chars, spots, sock, rain, H,
      dispose() { scene.remove(W); rt.dispose(); sun.shadow.map?.dispose(); W.traverse(o => { if (o.isInstancedMesh) o.dispose(); if (o.geometry && ![BOX, CYL, BALL, ROCK, CARB, CARG, TORSO].includes(o.geometry)) o.geometry.dispose(); }); st.dispose(); sg.material.dispose(); }
    };
  }

  /* ---------- ปืนมุมมองผู้เล่น และหัวกระสุน ---------- */
  function rifle() {
    const g = new T.Group(), k = mat(0x17191a, .42, .7), tan = mat(0x8c7a58, .75), gl = mat(0x35505a, .05, .9);
    const tube = (r, l, z, y, m = k, x = 0) => { const o = add(g, CYL, m, x, y, z, r, l, r); o.rotation.x = Math.PI / 2; return o; };
    add(g, ext([[-.55, -.09], [-.55, .03], [-.2, .045], [.55, .03], [.55, -.03], [.1, -.05], [-.1, -.06], [-.17, -.2], [-.25, -.2], [-.24, -.07]], .07, .012), tan, 0, 0, 0).rotation.y = Math.PI / 2;
    tube(.024, .5, -.1, .055); tube(.0135, .95, -.95, .055); tube(.024, .16, -1.46, .055); for (const z of [-1.42, -1.46, -1.5]) add(g, BOX, mat(0x050505), 0, .055, z, .052, .016, .014);
    tube(.018, .42, -.12, .135); tube(.032, .13, -.38, .135); tube(.026, .1, .1, .135); tube(.029, .004, -.446, .135, gl); add(g, CYL, k, 0, .165, -.12, .014, .04, .014); tube(.013, .04, -.12, .135, k, .03).rotation.set(0, 0, Math.PI / 2);
    for (const z of [-.24, 0]) add(g, BOX, k, 0, .1, z, .04, .06, .03);
    add(g, BOX, k, 0, -.09, -.12, .036, .1, .1); const b = add(g, CYL, k, .055, .05, .04, .007, .08, .007); b.rotation.z = -1.2; add(g, BALL, k, .095, .035, .04, .014, .014, .014);
    for (const s of [-1, 1]) limb(g, [s * .02, -.02, -.5], [s * .1, -.24, -.56], .009, k);
    g.traverse(o => { o.castShadow = o.receiveShadow = false; o.frustumCulled = false; }); return g;
  }
  function slug() {
    const g = new T.Group(), b = new T.LatheGeometry([[0, 0], [.028, 0], [.036, .03], [.036, .12], [.03, .17], [.018, .225], [0, .26]].map(p => new T.Vector2(...p)), 40), o = new T.Mesh(b, mat(0xc9743a, .22, 1)); o.rotation.x = -Math.PI / 2; g.add(o);
    const w = new T.Mesh(new T.CylinderGeometry(.5, .03, 2.6, 40, 1, true), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .1, side: T.DoubleSide, depthWrite: false })); w.rotation.x = Math.PI / 2; w.position.z = 1.1; g.add(w); g.visible = false; return g;
  }
  return { build, pose, rifle, slug, M, human };
})();
