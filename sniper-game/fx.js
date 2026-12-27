/* เอฟเฟกต์ภาพหลังเรนเดอร์: MSAA + HDR, เงาตามซอก (SSAO), แสงฟุ้ง, เกรดสีแบบฟิล์ม */
const FX = T => {
  const V2 = T.Vector2, vs = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), sc = new T.Scene(), q = new T.Mesh(new T.PlaneGeometry(2, 2)); q.frustumCulled = false; sc.add(q);
  const mk = (fs, un) => new T.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: Object.fromEntries(Object.entries(un).map(([k, v]) => [k, { value: v }])), depthTest: false, depthWrite: false });
  const lin = 'uniform sampler2D d;uniform float nr,fr;float dep(vec2 p){float z=texture2D(d,p).r;return nr*fr/(fr-z*(fr-nr));}';
  const ao = mk(`varying vec2 u;uniform vec2 px,tn;${lin}
    vec3 P(vec2 p){float z=dep(p);return vec3((p*2.-1.)*tn*z,-z);}
    void main(){vec3 p=P(u);if(-p.z>900.){gl_FragColor=vec4(1.);return;}
      vec3 a=P(u+vec2(px.x,0.))-p,b=p-P(u-vec2(px.x,0.)),c=P(u+vec2(0.,px.y))-p,e=p-P(u-vec2(0.,px.y));
      vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(e.z)?c:e));
      vec2 g=mod(gl_FragCoord.xy,4.);float r0=fract((g.x+g.y*4.)*.4375+.13),o=0.;
      float R=.9,rs=min(R/(-p.z)/tn.y*.5,.14);
      for(int i=0;i<12;i++){float f=(float(i)+r0)/12.,t=(float(i)*2.4+r0*6.283);vec3 s=P(u+vec2(cos(t)*tn.y/tn.x,sin(t))*rs*f)-p;float l=length(s);o+=max(0.,dot(n,s)/max(l,1e-4)-.12-.0006*-p.z/R*.5)*smoothstep(R*1.6,0.,l);}
      gl_FragColor=vec4(vec3(clamp(1.-o/12.*2.3,0.,1.)),1.);}`, { d: null, nr: 1, fr: 1, px: new V2(), tn: new V2() });
  const br = mk('varying vec2 u;uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int x=-1;x<=1;x+=2)for(int y=-1;y<=1;y+=2)c+=min(texture2D(t,u+vec2(x,y)*px).rgb,vec3(12.));c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.95,2.4,l),1.);}', { t: null, px: new V2() });
  const bl = mk('varying vec2 u;uniform sampler2D t;uniform vec2 dr;void main(){vec3 c=texture2D(t,u).rgb*.196;c+=(texture2D(t,u+dr*1.41).rgb+texture2D(t,u-dr*1.41).rgb)*.297;c+=(texture2D(t,u+dr*3.29).rgb+texture2D(t,u-dr*3.29).rgb)*.094;c+=(texture2D(t,u+dr*5.2).rgb+texture2D(t,u-dr*5.2).rgb)*.011;gl_FragColor=vec4(c,1.);}', { t: null, dr: new V2() });
  const out = mk(`varying vec2 u;uniform sampler2D t,a,b1,b2;uniform vec2 px;uniform float tm,ca,vg,th;
    void main(){vec2 k=u-.5;vec3 c=texture2D(t,u).rgb;
      if(ca>0.){c.r=texture2D(t,u+k*ca).r;c.b=texture2D(t,u-k*ca).b;}
      float o=0.;vec2 g0=(floor(u/px-.5)+.5)*px;for(int x=-1;x<3;x++)for(int y=-1;y<3;y++)o+=texture2D(a,g0+vec2(x,y)*px).r;
      c*=mix(1.,o/16.,.85);c+=texture2D(b1,u).rgb*.35+texture2D(b2,u).rgb*.4;
      float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,.9);c*=mix(vec3(.93,1.,1.06),vec3(1.05,1.,.95),smoothstep(0.,.8,l));
      if(th>0.){float h=smoothstep(3.2,6.,l),q=pow(clamp(l*.35,0.,1.),.6);c=mix(vec3(.03,.05,.12)+vec3(.13,.2,.34)*q,mix(vec3(1.5,.35,.08),vec3(2.2,1.7,.9),smoothstep(4.5,7.,l)),h);}c*=1.-vg*dot(k,k)*1.1;gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      float n=fract(sin(dot(gl_FragCoord.xy+tm,vec2(12.9898,78.233)))*43758.5453);gl_FragColor.rgb+=(n-.5)*.022;}`, { t: null, a: null, b1: null, b2: null, px: new V2(), tm: 0, ca: 0, vg: 1, th: 0 });
  let rt, ra, b = [], W = 0, H = 0;
  const tgt = (w, h) => new T.WebGLRenderTarget(Math.max(1, w | 0), Math.max(1, h | 0), { type: T.HalfFloatType, depthBuffer: false });
  function size(w, h) {
    if (w === W && h === H) return; W = w; H = h; for (const x of [rt, ra, ...b]) x?.dispose(); rt?.depthTexture?.dispose();
    rt = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, samples: 4 }); rt.depthTexture = new T.DepthTexture(w, h, T.UnsignedIntType);
    ra = tgt(w / 2, h / 2); b = [tgt(w / 4, h / 4), tgt(w / 4, h / 4), tgt(w / 16, h / 16), tgt(w / 16, h / 16)];
  }
  const pass = (gl, m, to) => { q.material = m; gl.setRenderTarget(to); gl.render(sc, cam); };
  return function render(gl, scene, c, o = {}) {
    size(gl.domElement.width, gl.domElement.height); gl.setRenderTarget(rt); gl.render(scene, c);
    const sh = gl.shadowMap.autoUpdate; gl.shadowMap.autoUpdate = false; const ty = Math.tan(c.fov * Math.PI / 360);
    let v = ao.uniforms; v.d.value = rt.depthTexture; v.nr.value = c.near; v.fr.value = c.far; v.px.value.set(1 / W, 1 / H); v.tn.value.set(ty * c.aspect, ty); pass(gl, ao, ra);
    br.uniforms.t.value = rt.texture; br.uniforms.px.value.set(1 / W, 1 / H); pass(gl, br, b[0]);
    const blur = (i, j) => { bl.uniforms.t.value = b[i].texture; bl.uniforms.dr.value.set(1 / b[i].width, 0); pass(gl, bl, b[j]); bl.uniforms.t.value = b[j].texture; bl.uniforms.dr.value.set(0, 1 / b[i].height); pass(gl, bl, b[i]); };
    blur(0, 1); bl.uniforms.t.value = b[0].texture; bl.uniforms.dr.value.set(2 / W, 0); pass(gl, bl, b[2]); blur(2, 3); blur(2, 3);
    v = out.uniforms; v.t.value = rt.texture; v.a.value = ra.texture; v.b1.value = b[0].texture; v.b2.value = b[2].texture; v.px.value.set(2 / W, 2 / H); v.tm.value = performance.now() % 997; v.ca.value = o.scope ? .0025 : 0; v.vg.value = o.scope ? 0 : 1; v.th.value = o.th ? 1 : 0;
    pass(gl, out, null); gl.shadowMap.autoUpdate = sh;
  };
};
