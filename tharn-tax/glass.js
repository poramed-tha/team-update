/* กระจกเหลว: ฉากอ่าวเขาหินปูน + การ์ดกระจกหักเหแสง + ละลายรวมกันตอนเปลี่ยนหน้า (WebGL2)
   ใช้: Glass.start(canvas), Glass.melt(swap), Glass.night(bool) */
const Glass = (() => {
  const VS = `#version 300 es
in vec2 a;out vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0,1);}`;
  const SCENE = `#version 300 es
precision highp float;in vec2 v;out vec4 o;
uniform sampler2D D,N;uniform float t,n,asp;uniform vec2 par;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+7.;a*=.5;}return s;}
const float H=.36;
vec3 above(vec2 u,out float lit){
  float y=clamp((u.y-H)/(1.-H),0.,1.);
  vec3 d=mix(mix(vec3(1.,.83,.66),vec3(.74,.88,.88),smoothstep(0.,.42,y)),vec3(.30,.63,.77),smoothstep(.3,1.,y));
  vec3 k=mix(mix(vec3(.20,.42,.50),vec3(.07,.21,.32),smoothstep(0.,.45,y)),vec3(.025,.075,.15),smoothstep(.35,1.,y));
  vec3 dusk=mix(vec3(.98,.52,.38),vec3(.25,.27,.45),smoothstep(0.,.7,y));
  float m=4.*n*(1.-n);vec3 c=mix(mix(d,k,n),dusk,m*.75);
  vec2 q=vec2(u.x*asp,u.y);
  vec2 sp=vec2(.60*asp,mix(.60,.16,n)),mp=vec2(.74*asp,mix(.2,.80,n));
  float sd=length(q-sp),md=length(q-mp);
  c+=(1.-n)*(vec3(1.,.80,.52)*exp(-sd*5.5)*.55+vec3(1.,.95,.82)*smoothstep(.052,.046,sd));
  c+=n*(vec3(.45,.62,.70)*exp(-md*7.)*.45);
  float disc=smoothstep(.044,.041,md);c=mix(c,vec3(.98,.95,.85)-.14*ns(q*42.),disc*n);
  float cl=smoothstep(.48,.82,fbm(vec2(u.x*asp*2.1+t*.006,u.y*6.5)))*smoothstep(.02,.35,y);
  c=mix(c,mix(vec3(1.,.96,.91),vec3(.17,.31,.41),n),cl*mix(.62,.4,n));
  if(n>.02){vec2 g=q*92.,i=floor(g);float r=h(i);
    float s=step(.982,r)*smoothstep(.42,.0,length(fract(g)-.5))*(.55+.45*sin(t*1.4+r*400.));c+=s*n*smoothstep(.12,.5,y)*(1.-disc)*(1.-cl);}
  vec2 tu=vec2(u.x,1.-u.y)+par*.4;vec4 a=mix(texture(D,tu),texture(N,tu),n);
  c=c*(1.-a.a)+a.rgb;lit=a.a;
  if(n>.05)for(int i=0;i<11;i++){float f=float(i),r=h(vec2(f,3.7)),z=.5+.5*r;
    float ly=fract(r*7.+t*(.006+.006*z));vec2 lp=vec2((h(vec2(f,9.1))+.012*sin(t*.35+f))*asp,H+.03+ly*.66);
    vec2 e=(q-lp)/z;float b=smoothstep(.0105,.0085,length(e*vec2(1.,.72)));float fade=smoothstep(0.,.08,ly)*smoothstep(1.,.82,ly)*n;
    c+=vec3(1.,.55,.20)*exp(-length(e)*62.)*.55*fade;c=mix(c,mix(vec3(1.,.50,.18),vec3(1.,.86,.52),smoothstep(.011,-.011,e.y)),b*fade);}
  return c;}
void main(){vec2 u=v+par*.25;float l;
  if(u.y>H){o=vec4(above(u,l),1);return;}
  float dep=(H-u.y)/H;
  float w=sin(u.y*420./(.35+dep*2.6)+t*1.1+sin(u.x*17.+t*.5)*1.6)*.5+ns(vec2(u.x*26./(.3+dep),u.y*150./(.3+dep)-t*.7))-.5;
  vec2 r=vec2(u.x+w*(.002+.012*dep),H+(H-u.y)*1.18+w*(.004+.020*dep));
  vec3 c=above(r,l);
  vec3 sea=mix(mix(vec3(.35,.70,.69),vec3(.06,.42,.47),dep),mix(vec3(.08,.24,.31),vec3(.015,.075,.12),dep),n);
  c=mix(c,sea,mix(.30,.74,smoothstep(0.,.9,dep)));
  float gx=mix(.60,.74,n);float gl=exp(-pow((u.x-gx)*asp/(.05+.16*dep),2.))*smoothstep(.25,.95,w+.35);
  c+=gl*mix(vec3(1.,.82,.58),vec3(.75,.85,.85),n)*mix(.55,.34,n);
  vec2 tu=vec2(v.x,1.-v.y)+par*.4;vec4 a=mix(texture(D,tu),texture(N,tu),n);c=c*(1.-a.a)+a.rgb;
  o=vec4(c,1);}`;
  const COMP = `#version 300 es
precision highp float;in vec2 v;out vec4 o;
uniform sampler2D S;uniform vec2 res;uniform vec4 R[20];uniform int N,F;uniform float K,W,I,t,n,px;uniform vec3 P;
float bx(vec2 p,vec4 r,float e){vec2 b=r.zw+e;float c=min(22.*px,min(b.x,b.y));vec2 q=abs(p-r.xy)-b+c;return length(max(q,0.))+min(max(q.x,q.y),0.)-c;}
float sm(float a,float b,float k){float g=max(k-abs(a-b),0.)/k;return min(a,b)-g*g*k*.25;}
float map(vec2 p){float d=1e4,f=1e4;
  for(int i=0;i<N;i++){float e=bx(p,R[i],i<F?0.:I);if(i<F)f=min(f,e);else d=K>.5?sm(d,e,K):min(d,e);}
  if(W>.01)d+=W*(sin(p.x*.011/px+t*3.1)+sin(p.y*.014/px-t*2.7)+.6*sin((p.x+p.y)*.021/px+t*4.));
  d=min(d,f);if(P.z>.5)d=sm(d,length(p-P.xy)-P.z,20.*px);return d;}
vec3 bl(vec2 u,float l){vec3 c=textureLod(S,u,l).rgb*2.;vec2 s=exp2(l)/vec2(textureSize(S,0))*.8;
  for(int i=0;i<8;i++){float a=float(i)*.7854+.3;c+=textureLod(S,u+vec2(cos(a),sin(a))*s*(i%2==0?1.:1.7),l).rgb;}return c/10.;}
void main(){vec2 p=vec2(v.x,1.-v.y)*res;vec2 u=v;vec3 bg=textureLod(S,u,0.).rgb;float d=map(p);
  if(d>1.){if(d<46.*px){float s=map(p-vec2(0,9.*px));bg*=1.-mix(.17,.38,n)*exp(-max(s,0.)/(13.*px));}o=vec4(bg,1);return;}
  float e=-d/px;vec2 g=vec2(0,1);
  if(e<34.){float h=1.2*px;g=vec2(map(p+vec2(h,0))-d,map(p+vec2(0,h))-d);g/=max(length(g),1e-4);}
  float r=pow(1.-clamp(e/30.,0.,1.),2.2);vec2 of=-g*r*46.*px/res*vec2(1,-1);float l=mix(3.6,.8,r);
  vec3 c=vec3(bl(u+of*1.10,l).r,bl(u+of,l).g,bl(u+of*.90,l).b);
  float lum=dot(c,vec3(.3,.6,.1));c=mix(vec3(lum),c,1.3);
  vec3 ti=mix(vec3(.965,.985,.985),vec3(.030,.095,.135),n);
  c=mix(c,ti,mix(mix(.72,.74,n),mix(.30,.36,n),r));
  float L=dot(g,normalize(vec2(-.55,-.83)));float rim=smoothstep(2.4,.3,e);
  c+=rim*(.08+.62*pow(max(L,0.),1.6)+.34*pow(max(-L,0.),2.))*mix(1.,.55,n);
  c+=smoothstep(16.,2.,e)*max(L,0.)*.09;
  o=vec4(mix(c,bg,smoothstep(-.5,1.,d)),1);}`;

  /* ---------- วาดเขาหินปูน หมู่บ้านกลางน้ำ เรือหางยาว ---------- */
  function rng(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }
  function paint(night) {
    const w = 2048, h = 1280, hz = h * (1 - .36), c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d');
    const far = night ? ['#1d4656', '#153a49', '#0b2733', '#071c26'] : ['#a9cdc9', '#7fb3ab', '#3f7f6c', '#245f50'];
    const lit = night ? ['#26525f', '#1f4a57', '#1d4350', '#17394a'] : ['#c4dcd3', '#a5cbbd', '#7fae8d', '#6b9f78'];
    const rock = night ? '#2c5361' : '#e9d9bd';
    function karst(cx, bw, bh, seed, L) {
      const r = rng(seed), left = [], right = [], N = 9;
      for (let i = 0; i <= N; i++) {
        const y = i / N, k = Math.pow(1 - Math.pow(y, 2.6), .52) * (.86 + .22 * r()) * (y < .08 ? .84 : 1);
        left.push([cx - bw * k * (.94 + .12 * r()), hz - bh * y]); right.push([cx + bw * k * (.94 + .12 * r()), hz - bh * y]);
      }
      const pts = [...left, ...right.reverse()];
      const path = () => { g.beginPath(); g.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [x, y] = pts[i]; g.quadraticCurveTo(a, b, (a + x) / 2, (b + y) / 2); } g.lineTo(...pts[pts.length - 1]); g.closePath(); };
      g.save(); path(); const gr = g.createLinearGradient(cx - bw, 0, cx + bw, 0); gr.addColorStop(0, lit[L]); gr.addColorStop(.55, far[L]); gr.addColorStop(1, far[L]); g.fillStyle = gr; g.fill(); g.clip();
      if (L > 0) {                                            // หน้าผาหินปูนเป็นริ้วแนวตั้ง
        for (let i = 0; i < 7 + L * 5; i++) { const x = cx - bw * .85 + r() * bw * 1.35, y = hz - bh * (.05 + r() * .55), l = bh * (.10 + r() * .24), t = bw * (.03 + r() * .07);
          g.globalAlpha = (night ? .35 : .5) * (.4 + .6 * r()) * (x < cx + bw * .2 ? 1 : .45); g.fillStyle = rock; g.beginPath(); g.ellipse(x, y, t, l / 2, (r() - .5) * .12, 0, 7); g.fill(); }
        g.globalAlpha = 1;
        const cl = L > 1 ? 260 : 90;                            // พุ่มไม้
        for (let i = 0; i < cl; i++) { const y = Math.pow(r(), .55), x = cx + (r() * 2 - 1) * bw, s = bw * (.035 + r() * .06), side = (x - cx) / bw;
          g.fillStyle = side < -.05 ? lit[L] : far[L]; g.globalAlpha = .55; g.beginPath(); g.ellipse(x, hz - bh * y * .99, s * 1.3, s, 0, 0, 7); g.fill(); }
        g.globalAlpha = night ? .5 : .28; g.fillStyle = night ? '#04121a' : '#123f3a'; g.beginPath(); g.moveTo(cx + bw * .3, hz - bh * 1.1); g.quadraticCurveTo(cx - bw * .05, hz - bh * .5, cx + bw * .35, hz); g.lineTo(cx + bw * 1.3, hz); g.lineTo(cx + bw * 1.3, hz - bh * 1.1); g.fill();
        g.globalAlpha = .5; g.fillStyle = night ? '#03101a' : '#1b4a45'; g.fillRect(cx - bw * 1.2, hz - bh * .035, bw * 2.4, bh * .035);
      }
      g.restore();
    }
    [[130, 95, 150], [330, 60, 230], [470, 110, 120], [930, 80, 190], [1060, 55, 120], [1330, 70, 160], [1650, 90, 210], [1900, 130, 150]].forEach((k, i) => karst(...k, 31 + i * 17, 0));
    [[60, 90, 300], [235, 62, 210], [830, 46, 250], [1480, 75, 270], [1760, 110, 330]].forEach((k, i) => karst(...k, 211 + i * 29, 1));
    [[690, 58, 390], [1950, 150, 560]].forEach((k, i) => karst(...k, 77 + i * 53, 2));
    [[1600, 62, 330]].forEach((k, i) => karst(...k, 991 + i * 13, 3));
    // หมู่บ้านไม้กลางน้ำ
    const r = rng(5), wall = night ? '#0d2029' : '#8a5a3c', roof = night ? '#091820' : '#c8674a', roof2 = night ? '#0c1d27' : '#5e7f83';
    for (let i = 0; i < 11; i++) {
      const x = 1090 + i * 38 + r() * 12, bw = 32 + r() * 12, bh = 17 + r() * 10, y = hz - 9;
      g.fillStyle = night ? '#061219' : '#5d3e2c'; for (let k = 0; k < 4; k++) g.fillRect(x + 2 + k * (bw - 6) / 3, y, 2.4, 12);
      g.fillStyle = wall; g.fillRect(x, y - bh, bw, bh); g.fillStyle = i % 3 ? roof : roof2; g.beginPath(); g.moveTo(x - 5, y - bh); g.lineTo(x + bw * .28, y - bh - 15); g.lineTo(x + bw * .72, y - bh - 15); g.lineTo(x + bw + 5, y - bh); g.fill();
      for (let k = 0; k < 2; k++) { const wx = x + 6 + k * (bw - 18), wy = y - bh * .72; if (night) { const q = g.createRadialGradient(wx + 3, wy + 4, 0, wx + 3, wy + 4, 26); q.addColorStop(0, 'rgba(255,180,90,.55)'); q.addColorStop(1, 'rgba(255,160,70,0)'); g.fillStyle = q; g.fillRect(wx - 24, wy - 22, 54, 52); } g.fillStyle = night ? '#ffd089' : '#4a2f22'; g.fillRect(wx, wy, 6.5, 8.5); }
    }
    // เรือหางยาว
    const bx = 1010, by = hz + 118; g.fillStyle = night ? 'rgba(2,12,18,.5)' : 'rgba(9,60,66,.35)'; g.beginPath(); g.ellipse(bx + 10, by + 15, 128, 9, 0, 0, 7); g.fill();
    g.fillStyle = night ? '#152c36' : '#7b4527'; g.beginPath(); g.moveTo(bx - 120, by - 6); g.quadraticCurveTo(bx - 20, by + 8, bx + 86, by - 8); g.quadraticCurveTo(bx + 128, by - 22, bx + 146, by - 62); g.quadraticCurveTo(bx + 142, by - 12, bx + 96, by + 12); g.quadraticCurveTo(bx - 10, by + 24, bx - 112, by + 13); g.fill();
    g.fillStyle = night ? '#24434e' : '#d9a066'; g.beginPath(); g.moveTo(bx - 120, by - 6); g.quadraticCurveTo(bx - 20, by + 8, bx + 86, by - 8); g.lineTo(bx + 88, by - 3); g.quadraticCurveTo(bx - 20, by + 14, bx - 118, by); g.fill();
    g.strokeStyle = night ? '#0e222b' : '#5b3520'; g.lineWidth = 3; for (const k of [-66, -20, 26]) { g.beginPath(); g.moveTo(bx + k, by + 2); g.lineTo(bx + k, by - 34); g.stroke(); }
    g.fillStyle = night ? '#1b3642' : '#fff1d6'; g.beginPath(); g.moveTo(bx - 80, by - 32); g.quadraticCurveTo(bx - 20, by - 48, bx + 42, by - 34); g.lineTo(bx + 40, by - 29); g.quadraticCurveTo(bx - 20, by - 41, bx - 80, by - 27); g.fill();
    for (const [i, col] of (night ? ['#a5503f', '#a57c3c', '#3f7f80'] : ['#e8553f', '#f6b63c', '#2fa7a0']).entries()) { g.strokeStyle = col; g.lineWidth = 4; g.beginPath(); g.moveTo(bx + 124 + i * 5, by - 22 - i * 9); g.lineTo(bx + 134 + i * 4, by - 18 - i * 9); g.stroke(); g.beginPath(); g.moveTo(bx + 137 + i * 2, by - 30 - i * 4); g.lineTo(bx + 134 + i * 3, by - 6 - i * 4); g.stroke(); }
    if (night) { const q = g.createRadialGradient(bx - 20, by - 22, 0, bx - 20, by - 22, 70); q.addColorStop(0, 'rgba(255,190,100,.7)'); q.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = q; g.fillRect(bx - 90, by - 92, 140, 140); g.fillStyle = '#ffdc9c'; g.beginPath(); g.arc(bx - 20, by - 24, 5, 0, 7); g.fill(); }
    return c;
  }

  let gl, cv, S, C, fbo, tex, mode = 'off', night = 0, nightTo = 0, small = false, sw = 0, sh = 0, last = 0, dirty = true, parity = 0;
  let ptr = { x: 0, y: 0, r: 0, tx: 0, ty: 0, on: false }, par = [0, 0], anim = null, shown = [], lost = false;
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), fine = matchMedia('(pointer: fine)');
  const ease = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x), wait = ms => new Promise(r => setTimeout(r, ms));

  function prog(fs) {
    const p = gl.createProgram();
    for (const [ty, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]]) { const s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); }
    gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
    const u = {}; return { p, u: k => u[k] === undefined ? (u[k] = gl.getUniformLocation(p, k)) : u[k] };
  }
  function image(unit, src) {
    const x = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, x); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }
  function init() {
    gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!gl) throw Error('no webgl2');
    S = prog(SCENE); C = prog(COMP);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    image(1, paint(false)); image(2, paint(true)); tex = gl.createTexture(); fbo = gl.createFramebuffer(); sw = 0;
  }
  const rects = sel => [...document.querySelectorAll(sel)].map(e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width / 2, h: r.height / 2 }; }).filter(r => r.w > 0 && r.y + r.h > -60 && r.y - r.h < innerHeight + 60);
  const near = (r, L) => L.reduce((b, q) => { const d = Math.hypot(q.x - r.x, q.y - r.y); return d < b[0] ? [d, q] : b; }, [1e9, r])[1];

  function frame(now) {
    requestAnimationFrame(frame); if (document.hidden || lost) return;
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    const pr = Math.min(devicePixelRatio || 1, small ? 1.25 : 1.5), W = Math.round(innerWidth * pr), H = Math.round(innerHeight * pr);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; dirty = true; }
    if (night !== nightTo) { night = calm.matches ? nightTo : nightTo > night ? Math.min(nightTo, night + dt / 1.5) : Math.max(nightTo, night - dt / 1.5); dirty = true; }
    let K = 0, I = 0, Wb = 0, cards;
    if (anim) { dirty = true; cards = anim(now); K = cards.K; I = cards.I; Wb = cards.W; cards = cards.L; }
    else cards = small ? [] : rects('.page .glass');
    const fixed = small ? [] : rects('.fixed.glass'); shown = cards;
    if (calm.matches && !anim) { const sig = JSON.stringify([cards, fixed]); if (!dirty && sig === frame.sig) return; frame.sig = sig; }
    const tm = calm.matches ? 40 : now / 1000;
    if (!calm.matches) { par[0] += ((ptr.tx / innerWidth - .5) * -.012 - par[0]) * .05; par[1] += ((ptr.ty / innerHeight - .5) * .008 - par[1]) * .05; }
    if (parity++ % 2 === 0 || dirty) {                       // ฉากหลังวาดครึ่งอัตราเฟรมก็พอ
      const k = small ? .6 : .62, a = Math.max(2, Math.round(W * k)), b = Math.max(2, Math.round(H * k));
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      if (a !== sw || b !== sh) { sw = a; sh = b; gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, a, b, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [q, z] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT], [gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT]]) gl.texParameteri(gl.TEXTURE_2D, q, z); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); }
      gl.viewport(0, 0, a, b); gl.useProgram(S.p); gl.uniform1i(S.u('D'), 1); gl.uniform1i(S.u('N'), 2); gl.uniform1f(S.u('t'), tm); gl.uniform1f(S.u('n'), ease(night)); gl.uniform1f(S.u('asp'), W / H); gl.uniform2f(S.u('par'), par[0], par[1]);
      gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.generateMipmap(gl.TEXTURE_2D);
    }
    ptr.x += (ptr.tx - ptr.x) * .16; ptr.y += (ptr.ty - ptr.y) * .16; ptr.r += ((ptr.on && !small && !calm.matches ? 11 : 0) - ptr.r) * .12;
    const L = [...fixed, ...cards].slice(0, 20), arr = new Float32Array(80); L.forEach((r, i) => arr.set([r.x * pr, r.y * pr, r.w * pr, r.h * pr], i * 4));
    gl.viewport(0, 0, W, H); gl.useProgram(C.p); gl.uniform1i(C.u('S'), 0); gl.uniform2f(C.u('res'), W, H); gl.uniform4fv(C.u('R[0]'), arr); gl.uniform1i(C.u('N'), L.length); gl.uniform1i(C.u('F'), fixed.length);
    gl.uniform1f(C.u('K'), K * pr); gl.uniform1f(C.u('W'), Wb * pr); gl.uniform1f(C.u('I'), I * pr); gl.uniform1f(C.u('t'), tm); gl.uniform1f(C.u('n'), ease(night)); gl.uniform1f(C.u('px'), pr); gl.uniform3f(C.u('P'), ptr.x * pr, ptr.y * pr, ptr.r * pr);
    gl.drawArrays(gl.TRIANGLES, 0, 3); dirty = false;
  }

  let run = 0;
  async function melt(swap) {                                 // ละลายรวม แล้วแยกเป็นหน้าใหม่
    const root = document.documentElement, me = ++run;
    if (mode !== 'gl' || calm.matches) { root.classList.remove('melt'); swap(); return; }
    let from = shown.length ? shown : rects('.page .glass'); const t0 = performance.now(), A = 200, B = 360, D = 260;
    root.classList.add('melt');
    let to = null, t1 = 0;
    anim = now => {
      if (!to) { const e = ease((now - t0) / A); return { L: from, K: 1 + 110 * e, I: 9 * e, W: 5 * e }; }
      const e = ease((now - t1) / B), f = ease((now - t1 - B * .8) / D), n = Math.max(from.length, to.length), L = [];
      for (let i = 0; i < n; i++) { const a = from[i] || near(to[i], from), b = to[i] || near(from[i], to), k = {}; for (const q of ['x', 'y', 'w', 'h']) k[q] = a[q] + (b[q] - a[q]) * e; L.push(k); }
      if (f >= 1 && me === run) anim = null;
      return { L: f > .6 ? L.slice(0, to.length) : L, K: 1 + 110 * (1 - f), I: 9 * (1 - f), W: 5 * (1 - f) };
    };
    await wait(A); if (me !== run) return;
    swap(); to = rects('.page .glass'); if (!to.length) to = from; if (!from.length) from = to; t1 = performance.now();
    await wait(B * .85); if (me === run) root.classList.remove('melt');
  }

  function start(canvas) {
    cv = canvas; const root = document.documentElement;
    const mq = matchMedia('(max-width: 860px)'), fit = () => { small = mq.matches; root.classList.toggle('flat', small || mode !== 'gl'); dirty = true; };
    mq.addEventListener('change', fit);
    addEventListener('pointermove', e => { ptr.tx = e.clientX; ptr.ty = e.clientY; if (!ptr.on) { ptr.x = ptr.tx; ptr.y = ptr.ty; } ptr.on = fine.matches; }, { passive: true });
    document.addEventListener('pointerleave', () => ptr.on = false);
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; });
    cv.addEventListener('webglcontextrestored', () => { init(); lost = false; dirty = true; });
    ptr.tx = innerWidth / 2; ptr.ty = innerHeight / 2;
    try { init(); mode = 'gl'; requestAnimationFrame(frame); } catch (e) { mode = 'css'; console.warn('ใช้กระจกแบบ CSS แทน', e.message); }
    fit();
  }
  return { start, melt, night: (v, now) => { nightTo = +v; if (now) night = nightTo; dirty = true; } };
})();
