# กระบองกลึง + ลายกนกนูนจริง: ความสูงลาย → ดันผิว (เงาขอบ) + แผนที่ทิศผิว (รายละเอียด) + ร่องเข้ม; ลายซ้ำรอบวง N ช่อง ใช้ภาพช่องเดียว
import sys,json,base64,cv2,numpy as np
from scipy.ndimage import gaussian_filter1d as g1
A=lambda *a:np.array(a,float);TW,TH=512,2048
def sm(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def bez(P,n=40):
    P=np.array(P,float);t=np.linspace(0,1,n)[:,None]
    while len(P.shape)==2 and len(P)>1 and P.shape[0]<=4:
        Q=[p[None]*np.ones((n,1)) for p in P]
        while len(Q)>1:Q=[a*(1-t)+b*t for a,b in zip(Q,Q[1:])]
        return Q[0]
def spiral(c,r0,r1,a0,a1,n=70):t=np.linspace(0,1,n);a=np.radians(a0+(a1-a0)*t);r=r0+(r1-r0)*t**.8;return np.c_[c[0]+r*np.cos(a),c[1]+r*np.sin(a)]
def stroke(H,X,Y,L,P,w0,w1,h,ridge=0.): # เส้นนูนหน้าตัดโค้ง เรียวปลาย
    P=np.array(P);n=len(P);w=w0+(w1-w0)*np.linspace(0,1,n)**1.3
    for dx in(-L,0,L):
        lo,hi=P.min(0)-w0*1.2+[dx,0],P.max(0)+w0*1.2+[dx,0];m=np.where((X[0]>=lo[0])&(X[0]<=hi[0]))[0];k=np.where((Y[:,0]>=lo[1])&(Y[:,0]<=hi[1]))[0]
        if not len(m) or not len(k):continue
        s=np.s_[k[0]:k[-1]+1,m[0]:m[-1]+1];x,y=X[s]-dx,Y[s];b=np.full(x.shape,9.)
        for i in range(n-1):
            a,d=P[i],P[i+1]-P[i];t=np.clip(((x-a[0])*d[0]+(y-a[1])*d[1])/(d@d+1e-12),0,1);b=np.minimum(b,np.hypot(x-a[0]-t*d[0],y-a[1]-t*d[1])/(w[i]+(w[i+1]-w[i])*t))
        q=np.sqrt(np.clip(1-b**2.6,0,1))*h*(1-ridge*np.exp(-(b/.22)**2));H[s]=np.maximum(H[s],q)
def leaf(H,X,Y,L,p,c,q,w,h):P=bez([p,c,q],26);n=len(P);t=np.linspace(0,1,n);k=int(n*.42);stroke(H,X,Y,L,P[:k+1],w*.45,w,h,.35);stroke(H,X,Y,L,P[k:],w,w*.08,h,.35)
def scroll(X,Y,L,y0,y1,band): # ช่องลาย กว้าง L สูง y0..y1 (เมตร)
    H=np.zeros_like(X);M=(y1-y0)/2;c=(y0+y1)/2;R=L/2
    for s in(1,-1):
        f=lambda x,y:(s*x*L,c+y*M);g=lambda P:[f(*p) for p in P]
        stroke(H,X,Y,L,bez(g([(0,-.93),(.13,-.70),(.36,-.66),(.40,-.30)])),.015*band,.013*band,.9) # เถาหลัก
        ce=f(.235,-.20);q=spiral((0,0),.170*L,.030*L,-8,-8+470);stroke(H,X,Y,L,np.c_[ce[0]+s*q[:,0],ce[1]+q[:,1]],.0145*band,.0085*band,1.)
        stroke(H,X,Y,L,[ce,(ce[0]+1e-4,ce[1])],.0135*band,.0135*band,1.1)
        ce=f(.26,.47);q=spiral((0,0),.135*L,.024*L,185,185-430);stroke(H,X,Y,L,np.c_[ce[0]+s*q[:,0],ce[1]+q[:,1]],.0125*band,.0075*band,.95)
        stroke(H,X,Y,L,[ce,(ce[0]+1e-4,ce[1])],.0105*band,.0105*band,1.05)
        stroke(H,X,Y,L,bez(g([(.065,-.46),(.02,.10),(.05,.30),(.125,.50)])),.011*band,.012*band,.85)
        for p,a,b,w in([(.41,-.42),(.52,-.52),(.47,-.86),.017],[(.27,-.60),(.34,-.80),(.25,-.97),.013],[(.40,.02),(.52,.12),(.47,.40),.016],[(.33,.72),(.44,.76),(.45,.97),.014],[(.14,.66),(.12,.84),(.22,.98),.014],[(.40,-.10),(.49,-.16),(.5,-.02),.010]):leaf(H,X,Y,L,f(*p),f(*a),f(*b),w*band,.9)
    f=lambda x,y:(x*L,c+y*M)
    leaf(H,X,Y,L,f(0,.12),f(0,.4),f(0,.99),.026*band,1.);leaf(H,X,Y,L,f(0,-.62),f(0,-.4),f(0,-.02),.021*band,1.)
    for x,y in((.5,.62),(.5,-.28),(0,.03)):stroke(H,X,Y,L,[f(x,y),(f(x,y)[0]+1e-4,f(x,y)[1])],.0125*band,.0125*band,1.)
    return H
def build(PR,HEAD,cs,N,hb,hh,brown,extra,out):
    # PR = [(r,z,ทรงแหลม?)…] เส้นรอบกลึงละเอียด
    P=[];
    for a,b in zip(PR,PR[1:]):n=max(2,int(np.hypot(b[0]-a[0],b[1]-a[1])/.0012));P+=[(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n) for i in range(n)]
    P=np.array(P+[PR[-1][:2]]);s=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];S=s[-1];t=(np.arange(TH)+.5)/TH*S;r=np.interp(t,s,P[:,0]);z=np.interp(t,s,P[:,1]);sg=.0016/S*TH
    r0,z0=r.copy(),z.copy();r=np.maximum(g1(r,sg,mode='nearest'),0);z=g1(z,sg,mode='nearest');dr,dz=np.gradient(r),np.gradient(z);ln=np.hypot(dr,dz)+1e-9;nr,nz=dz/ln,-dr/ln
    cz,R,z1,z2=HEAD;L=2*np.pi*R/N;x=((np.arange(TW)+.5)/TW-.5)*L;X,Y=np.meshgrid(x,t);u=x/L
    ih=lambda q:np.interp(q,z,t);a,b=ih(z1),ih(z2);H=scroll(X,Y,L,a+.012,b-.012,hb)*hh*((Y>a)&(Y<b));
    for e in(a,b):H=np.maximum(H,hh*.95*np.sqrt(np.clip(1-((Y-e)/.0095)**2,0,1)))
    U=np.tile(u,(TH,1));Z=np.tile(z[:,None],(1,TW))
    def beads(zc,n,rad,h): # ลูกประคำรอบวง
        i=np.argmin(abs(z-zc)+9*(r<.03));w=2*np.pi*r[i]/N;q=((U*n+.5)%1-.5)*w/n;H[:]=np.maximum(H,h*np.sqrt(np.clip(1-(q**2+(Y-t[i])**2)/rad**2,0,1)))
    def petals(za,zb,n,h,up=1): # กลีบบัว
        i,j=ih(za),ih(zb);v=(Y-i)/(j-i);v=v if up>0 else 1-v;q=np.abs((U*n+.5)%1-.5)*2;e=q-np.sqrt(np.clip(1-np.clip(v,0,1)**2.2,0,1))*.93;w=sm(.02,-.16,e);k=w*(1-.55*sm(-.22,-.34,e)*sm(-.60,-.44,e))*((v>0)&(v<1));H[:]=np.maximum(H,h*k)
    def wrap(za,zb,n,h): # เชือกหนังพันด้าม
        i,j=ih(za),ih(zb);v=(Y-i)/(j-i);q=np.abs((v*n+U)%1-.5)*2;H[:]+=h*np.sqrt(np.clip(1-q**4,0,1))*((v>0)&(v<1))
    extra(beads,petals,wrap)
    H=cv2.GaussianBlur(np.hstack([H]*3).astype(np.float32),(0,0),1.1)[:,TW:2*TW].astype(float)
    HB=cv2.GaussianBlur(np.hstack([H]*3).astype(np.float32),(0,0),sigmaX=8.5,sigmaY=6.5)[:,TW:2*TW]*1.05 # ผิวที่ดันจริงใช้ความสูงเกลี่ยแล้ว ขอบไม่หยัก รายละเอียดคมอยู่ในแผนที่ทิศผิว
    # ทิศผิวจากความสูง
    ds=np.maximum(2*np.pi*r/N/TW,1e-5)[:,None];gx=(np.roll(H,-1,1)-np.roll(H,1,1))/2/ds;gy=np.gradient(H,axis=0)/(S/TH);nn=np.dstack([-gx,-gy,np.ones_like(H)]);nn/=np.linalg.norm(nn,axis=2,keepdims=True)
    NM=np.round(nn[...,::-1]*127+128).clip(0,255).astype(np.uint8)
    # ร่อง/เงา: ที่ต่ำกว่าบริเวณรอบ ๆ เข้ม
    w3=lambda I,g:cv2.GaussianBlur(np.hstack([I]*3).astype(np.float32),(0,0),g)[:,TW:2*TW];cav=np.clip((w3(H,9)-H)/hh,0,1);cav2=np.clip((w3(H,3)-H)/hh*2,0,1);rim=np.clip((H-w3(H,7))/hh,0,1);wr=np.maximum(g1(r,14),0);pc=np.clip((g1(r,10,mode='nearest')-r)/.006,0,1)[:,None]*(r>.02)[:,None]
    GM,GD,GH=A(44,178,250),A(6,48,112),A(150,232,255);k=np.clip(cav*1.7+cav2*.7+pc*.8,0,1)[...,None];C=GM*(1-k)+GD*k;C=C+(GH-C)*(np.clip(rim*1.5,0,.85))[...,None];sp=235*(1-.75*k[...,0])
    if brown:m=((Z>brown[0])&(Z<brown[1])&(np.hypot(0,r)[:,None]<brown[2]));B=A(34,46,104)*(1-.75*np.clip(cav2+cav,0,1)[...,None])+A(20,28,40)*rim[...,None];C=np.where(m[...,None],B,C);sp=np.where(m,40,sp)
    # โครงผิว
    V=[];Nn=[];UV=[];F=[];o=0
    def grid(ta,tb,rows,seg,by=None):
        nonlocal o
        q=rows if by is None else by
        for c in range(N):
            for i in q:
                for j in range(seg+1):
                    uu=j/seg;x_=(uu*TW-.5);a=2*np.pi*(c+uu)/N;ii=min(max(i,0),TH-1);h=HB[ii,int(round(x_))%TW]*(r[ii]>.004);rr=r0_[ii]+nr[ii]*h;V.append((np.cos(a)*rr,np.sin(a)*rr,z0_[ii]+nz[ii]*h));Nn.append((np.cos(a)*nr[ii],np.sin(a)*nr[ii],nz[ii]));UV.append((uu,(ii+.5)/TH))
            for i in range(len(q)-1):
                for j in range(seg):p=o+i*(seg+1)+j;F.extend([(p,p+1,p+seg+1),(p+1,p+seg+2,p+seg+1)])
            o+=len(q)*(seg+1)
    r0_,z0_=r,z;ia,ib=int(a/S*TH),int(b/S*TH)
    def rows(i0,i1,tol): # แถวถี่ตรงที่โค้งหรือมีลาย
        k=np.abs(np.gradient(np.unwrap(np.arctan2(nz,nr))))*1.0+np.abs(np.gradient(H.max(1)))/.0045+1/90.;c=np.r_[0,np.cumsum(k[i0:i1])];n=max(4,int(c[-1]/tol));return np.unique(np.interp(np.linspace(0,c[-1],n+1),c,np.arange(i0,i1+1)).round().astype(int))
    segH=HS;grid(0,0,rows(0,ia,.62),max(10,50//N));grid(0,0,np.unique(np.linspace(ia,ib,54).round().astype(int)),segH);grid(0,0,rows(ib,TH-1,.62),max(10,50//N))
    V,Nn,UV,F=np.array(V),np.array(Nn),np.array(UV),np.array(F);e=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);F=F[np.linalg.norm(e,axis=1)>1e-10]
    fl=np.einsum('ij,ij->i',np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]),Nn[F[:,0]])<0;F[fl]=F[fl][:,::-1];assert len(V)<65536
    mx=np.abs(V).max()*1.001;bb=lambda a:base64.b64encode(a.tobytes()).decode();im=lambda I,q:'data:image/webp;base64,'+base64.b64encode(cv2.imencode('.webp',I,[cv2.IMWRITE_WEBP_QUALITY,q])[1].tobytes()).decode();C=C.clip(0,255).astype(np.uint8)
    d=dict(m=round(float(mx),5),geo='|'.join([bb(np.round(V/mx*32767).astype('<i2')),bb(np.round(Nn*127).astype('i1')),bb(np.round(UV*65535).astype('<u2')),bb(F.astype('<u2'))]),tex=im(C,90),nm=im(NM,93),sp=im(cv2.resize(sp.astype(np.uint8),(256,1024),interpolation=cv2.INTER_AREA),85))
    cv2.imwrite('../mace_%s.jpg'%out,np.rot90(np.vstack([np.hstack([C,NM])])));print(out,'verts',len(V),'tris',len(F),'KB',len(json.dumps(d))//1024);json.dump(d,open('../rm/%s_wpn.json'%out,'w'))
    for fn in('../rm/%s_old.js'%out,'../gt/heroes2/%s.js'%out): # ใส่ทั้งไฟล์ต้นทางและไฟล์เกม
        t_=open(fn).read();i=t_.index('{');D,e=json.JSONDecoder().raw_decode(t_[i:]);D['wpn']=d;open(fn,'w').write(t_[:i]+json.dumps(D,separators=(',',':'))+t_[i+e:])
def arc(cz,R,z1,z2,n=60):q=np.linspace(np.arcsin((z1-cz)/R),np.arcsin((z2-cz)/R),n);return [(R*np.cos(a),cz+R*np.sin(a)) for a in q]
HS=30
T=[(0,-.262),(.045,-.262),(.062,-.256),(.066,-.246),(.080,-.243),(.093,-.232),(.099,-.212),(.099,-.158),(.094,-.140),(.083,-.128),(.076,-.124),(.076,-.114),(.068,-.106),(.052,-.103),(.0425,-.100),(.0415,.100),(.050,.102),(.060,.106),(.066,.116),(.064,.128),(.058,.134),(.062,.150),(.078,.168),(.096,.176),(.108,.186),(.112,.200),(.108,.214),(.096,.222),(.088,.226),(.086,.238),(.094,.268),(.106,.284),(.120,.288),(.130,.298),(.130,.312),(.122,.320)]
T+=arc(.525,.25,.318,.735)+[(.135,.738),(.142,.746),(.142,.762),(.134,.770),(.112,.772),(.108,.778),(.114,.784),(.114,.800),(.106,.808),(.086,.810),(.080,.814),(.086,.820),(.086,.830),(.074,.838),(.052,.880),(.026,.930),(.006,.966),(0,.970)]
T=[(r*(.84 if z<-.105 else 1),-.103+(z+.103)*.60 if z<-.103 else z) for r,z in T]
if 'thot' in sys.argv:build(T,(.525,.25,.355,.655),0,5,1.2,.0190,(-.0995,.0995,.05),lambda b,p,w:(p(-.180,-.126,3,.0045),w(-.096,.096,9,.0035),b(.200,5,.0095,.0085),p(.236,.284,3,.005,-1),b(.304,6,.0085,.007),p(.668,.728,4,.0065),b(.754,6,.0075,.006),b(.792,5,.007,.0055)),'thot')
Q=[(0,-.150),(.012,-.146),(.026,-.128),(.036,-.112),(.050,-.106),(.060,-.094),(.062,-.082),(.054,-.070),(.046,-.066),(.050,-.060),(.050,-.052),(.042,-.047),(.0375,-.045),(.0365,.262),(.048,.265),(.054,.274),(.050,.284),(.060,.292),(.082,.300),(.092,.314),(.092,.336),(.084,.350),(.066,.358),(.056,.364),(.054,.376),(.064,.392),(.070,.406),(.078,.412),(.080,.424),(.074,.432)]
Q+=arc(.590,.172,.432,.742)+[(.080,.744),(.084,.752),(.080,.762),(.058,.766),(.046,.770),(.042,.782),(.026,.820),(.008,.856),(0,.860)]
if 'hanu' in sys.argv:build(Q,(.590,.172,.468,.692),0,4,.98,.0140,None,lambda b,p,w:(b(-.088,4,.007,.005),w(-.030,.250,7,.0022),p(.300,.350,3,.0045),p(.374,.410,3,.0035,-1),b(.421,6,.006,.005),p(.700,.738,3,.0045)),'hanu')
