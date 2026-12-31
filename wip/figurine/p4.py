# ชิ้นส่วนนูนร่วมของ 4 ตัวชุดสอง: ดอกบัว อุบะ ผ้านุ่ง ลูกปัด ลายผ้า
import human as H
from human import *
def cat(L): # รวมเมช [(V,F,C)]
    V=[];F=[];C=[];m=0
    for v,f,c in L:V.append(v);F.append(np.asarray(f)+m);m+=len(v);C.append(np.tile(np.asarray(c,float),(len(v),1)) if np.ndim(c)==1 else c)
    return np.vstack(V),np.vstack(F),np.vstack(C)
def pet(c,ax,rad,L,w,el,curl,cup,c0,c1,th=.5,nu=7,nv=8,tipw=.9): # กลีบดอกหนาจริง โค้งห่อ
    ax=nz(ax);rad=nz(rad-ax*(rad@ax));s=np.cross(ax,rad);d=np.cos(el)*rad+np.sin(el)*ax;nn=nz(np.cross(d,s));nn=nn if nn@ax>0 else -nn;V=[];C=[]
    for sg in(1,-1):
        for j in range(nv):
            t=j/(nv-1);ww=w*np.sin(np.pi*(.10+.90*t)**tipw)**.72*(1-.10*t);ww=max(ww,.02*w)
            for i in range(nu):u=i/(nu-1)*2-1;e=1-.75*max(abs(u)**6,t**12);V.append(c+d*L*t+ax*curl*L*t*t+s*u*ww+nn*(cup*w*u*u*np.sin(np.pi*min(1,t*1.05+.05)**.8)+sg*th/2*e));C.append(mx(c0,c1,sm(.15,1.,t+.10*u*u))*(1.04 if sg>0 else .93)*(1-.10*np.exp(-(u/.10)**2)*(t<.9)))
    F=[];o=nu*nv
    for j in range(nv-1):
        for i in range(nu-1):a=j*nu+i;F+=[(a,a+nu,a+1),(a+1,a+nu,a+nu+1),(a+o,a+1+o,a+nu+o),(a+1+o,a+nu+1+o,a+nu+o)]
    E=list(range(nu))+[j*nu+nu-1 for j in range(1,nv)]+[(nv-1)*nu+i for i in range(nu-2,-1,-1)]+[j*nu for j in range(nv-2,0,-1)]
    for a,b in zip(E,E[1:]+E[:1]):F+=[(a,b,a+o),(b,b+o,a+o)]
    V=np.array(V);F=np.array(F);F=F[:,::-1] if trimesh.Trimesh(V,F,process=False).volume<0 else F;return V,F,np.array(C).clip(0,255)
PKB,PKT=A3(238,222,252),A3(176,108,244)
def flower(c,ax,lay,cen=None,c0=PKB,c1=PKT,th=.5,**k): # lay: (จำนวน,ยาว,กว้าง,มุมยก,งอ,ห่อ,เฟส)
    c=np.array(c,float);ax,e,g=frame(nz(np.array(ax,float)));o=[]
    for n,L,w,el,cu,cp,ph in lay:
        for i in range(n):a=2*np.pi*(i+ph)/n;o.append(pet(c,ax,e*np.cos(a)+g*np.sin(a),L,w,np.radians(el),cu,cp,c0,c1,th,**k))
    if cen:
        r,cc=cen;v,f=sph(A3(0,0,0),1.,14,8);v=v*[r,r,r*.8];v=c+v[:,:1]*e+v[:,1:2]*g+v[:,2:]*ax+ax*r*.5;o.append((v,f,cc))
        for i in range(10):a=2*np.pi*i/10;v,f=sph(c+(e*np.cos(a)+g*np.sin(a))*r*1.25+ax*r*1.1,r*.26,6,4);o.append((v,f,A3(60,190,250)))
    return cat(o)
def lotusF(c,ax,R,th=None):return flower(c,ax,[(8,R,R*.44,10,.24,.26,0),(8,R*.94,R*.44,36,.14,.34,.5),(7,R*.82,R*.38,60,.03,.42,.2),(5,R*.62,R*.30,77,-.06,.5,.6)],(R*.16,A3(70,200,236)),th=th or R*.045)
def bud(p,d,L,r,c0,c1,nu=8,nv=7):
    v,f=sph(A3(0,0,0),1.,nu,nv);ax,e,g=frame(nz(np.array(d,float)));t=(v[:,2]+1)/2;q=1-.55*sm(.45,1.,t);V=np.array(p,float)+(v[:,:1]*e+v[:,1:2]*g)*r*q[:,None]+ax*(t*L)[:,None];return V,f,mx(c0,c1,sm(.35,.95,t))
WHT,GRNL=A3(232,248,252),A3(80,170,120)
def uba(o,L,r=2.6,lv=3,n=5): # อุบะมะลิ ปลายจำปาชมพู (หน่วยหัว)
    o=np.array(o,float);S=[];h=L/(lv+1.25);y=0
    for k in range(lv):
        S.append(tuple([*sph(o-[0,y,0],r*.62,8,6),A3(70,180,236) if k==0 else GRNL]))
        for i in range(n):a=2*np.pi*(i+.5*k)/n;d=A3(np.cos(a)*.95,-.75,np.sin(a)*.95);S.append(bud(o+[0,-y-h*.10,0],d,h*.98,r*1.06,A3(196,236,232),WHT))
        S.append(tuple([*sph(o-[0,y+h*.62,0],r*.95,8,6),WHT*.97]));y+=h
    for i in range(4):a=2*np.pi*i/3;S.append(bud(o+[0,-y+h*.1,0],A3(np.cos(a)*.34,-1,np.sin(a)*.34) if i<3 else A3(0,-1,0),h*(1.25 if i<3 else 1.5),r*1.02,A3(240,238,252),A3(150,96,240)))
    return cat(S)
def chainW(V,ys,b0,par,nb): # น้ำหนักตามโซ่ (V,ys เมตร)
    W=np.zeros((len(V),nb));W[:,b0]=1;m=len(ys)-1
    for i in range(1,m):h=(ys[i-1]-ys[i+1])*.22;q=sm(ys[i]+h,ys[i]-h,V[:,1]);W[:,b0+i]=W[:,b0+i-1]*q;W[:,b0+i-1]*=1-q
    t=sm(ys[0]-.02,ys[0],V[:,1]);W*=(1-t)[:,None];W[:,BI[par]]+=t;return W
def gblob(L,b='hd',n='gb',uvs=1.6): # ลูกทองหลายลูกรวมชิ้น (หน่วยหัว)
    V,F,_=cat([(*sph(np.array(c,float),r,12,8),GOLD) for c,r in L]);putp(n,M_(V),F,b=BI[b],col=glint(np.tile(GOLD,(len(V),1)),vn(V,F)),uvs=uvs)
def beads(n,ctrl,f,m,r,wf,closed=True,cols=None,off=.003,big=None): # สร้อยลูกปัดแนบผิว
    _,_,_,C,_,_=strap(ctrl,f,r*.5,r*.3,closed,m,off+r*.5);o=[]
    for i,c in enumerate(C):k=1. if big is None or i%big else 1.45;cc=GOLD if cols is None else cols[i%len(cols)];v,q=sph(c,r*k,10,7);o.append((v,q,glint(np.tile(cc,(len(v),1)),nz(v-c)) if cols is None or i%len(cols)==0 else cc*(.7+.4*sm(-.4,.8,nz(v-c)[:,1]))[:,None]))
    V,F,c=cat(o);put(n,V,F,wf(V,F),col=c,uvs=1.4)
# ---------- ลายผ้า (BGR)
def lot2(im,cx,cy,s,c,bg): # ดอกบัวบาน
    q=lambda P,col:cv2.fillPoly(im,[(np.array(P)*16).astype(np.int32)],tuple(map(float,col)),cv2.LINE_AA,4);t=np.linspace(0,1,40)
    def one(an,L,w):
        a=np.radians(an);x=w*np.sin(np.pi*t**.75)**1.1;R=lambda k,o:[(cx+(u*np.cos(a)+(v*k+o)*np.sin(a))*s,cy-(-u*np.sin(a)+(v*k+o)*np.cos(a))*s) for u,v in np.r_[np.c_[x*k,t*L],np.c_[-x*k,t*L][::-1]]];q(R(1.12,-.03),bg);q(R(1.,0),c);q(R(.44,.06),bg);q(R(.26,.08),c)
    for an,L,w in((80,.62,.13),(-80,.62,.13),(54,.78,.16),(-54,.78,.16),(27,.92,.19),(-27,.92,.19),(0,1.05,.22)):one(an,L,w)
    for sg in(1,-1):
        for k in range(26):z=k/25;cv2.circle(im,(int((cx+sg*s*(.10+.62*z))*16),int((cy+s*(.10+.16*np.sin(z*5.2)))*16)),int(max(1.,s*.05*(1-z*.6))*16),tuple(map(float,c)),-1,cv2.LINE_AA,4)
def dia2(im,cx,cy,s,c,bg,k=1.35): # ประจำยาม
    for r,col in((1.,c),(.80,bg),(.60,c),(.26,bg),(.14,c)):cv2.fillPoly(im,[(np.array([(cx,cy-r*s*k),(cx+r*s,cy),(cx,cy+r*s*k),(cx-r*s,cy)])*16).astype(np.int32)],tuple(map(float,col)),cv2.LINE_AA,4)
    for x,y in((0,-.86),(0,.86),(.62,0),(-.62,0)):cv2.circle(im,(int((cx+x*s*.55)*16),int((cy+y*s*k*.42)*16)),int(s*.09*16),tuple(map(float,bg)),-1,cv2.LINE_AA,4)
def hemband(im,y0,y1,bg,kind='tri',n=24): # แถบเชิงทองลายกรวยเชิง
    H_,W_=im.shape[:2];g=tuple(map(float,GOLD));gd=tuple(map(float,GDK*.8));hi=tuple(map(float,GHI));cv2.rectangle(im,(0,y0),(W_,y1),gd,-1);h=y1-y0
    for a,b in((0,.13),(.87,1.)):cv2.rectangle(im,(0,int(y0+h*a)),(W_,int(y0+h*b)),g,-1);cv2.line(im,(0,int(y0+h*(a+.05))),(W_,int(y0+h*(a+.05))),hi,4)
    for i in range(n):
        x=W_*(i+.5)/n;dia2(im,x,y0+h*.5,W_/n*.40,GOLD,GDK*.62,min(1.5,h*.32/(W_/n*.40)))
        for s in(1,-1):cv2.fillPoly(im,[(np.array([(x+W_/n*.5-W_/n*.20,y0+h*(.5-.33*s)),(x+W_/n*.5+W_/n*.20,y0+h*(.5-.33*s)),(x+W_/n*.5,y0+h*(.5-.06*s))])*16).astype(np.int32)],g,cv2.LINE_AA,4)
def tilefn(im,n,k,y0=0.,cz=.0,dep=.0011): # ลายซ้ำรอบตัว: คืน (สี, หน้ากากทอง)
    m=((im[...,2].astype(int)>im[...,0].astype(int)*1.9)&(im[...,1]>105)).astype(np.float32);m=cv2.GaussianBlur(m,(0,0),1.6);h,w=m.shape
    def s(p):a=np.arctan2(p[:,0],p[:,2]-cz)/(2*np.pi)*n;u=(a%1)*w;v=((-(p[:,1]-y0)*k)%1)*h;return rm1(m,u,v,cv2.BORDER_WRAP)
    post=lambda p,n_,C:(lambda q,l:mx(C,GOLD*l,q*.95))(s(p),(C.max(1,keepdims=True)/max(1.,C.max())).clip(.45,1.05));return dict(post=post,ht=lambda p:s(p)*dep)
def gridmesh(P,O,cl=False): # ผิวหนา 2 ด้านจากตาราง P(ด้านนอก) O(ด้านใน) [nv,nu,3]
    nv,nu=P.shape[:2];V=np.vstack([P.reshape(-1,3),O.reshape(-1,3)]);o=nu*nv;F=[]
    for j in range(nv-1):
        for i in range(nu-1):a=j*nu+i;F+=[(a,a+nu,a+1),(a+1,a+nu,a+nu+1),(a+o,a+1+o,a+nu+o),(a+1+o,a+nu+1+o,a+nu+o)]
    E=([list(range(nu)),[(nv-1)*nu+i for i in range(nu)][::-1]] if cl else [list(range(nu))+[j*nu+nu-1 for j in range(1,nv)]+[(nv-1)*nu+i for i in range(nu-2,-1,-1)]+[j*nu for j in range(nv-2,0,-1)]+[0]])
    for e in E:
        for a,b in zip(e,e[1:]):F+=[(a,b,a+o),(b,b+o,a+o)]
    F=np.array(F);c=(P-O).reshape(-1,3);g=np.cross(V[F[0,1]]-V[F[0,0]],V[F[0,2]]-V[F[0,0]]);return V,(F if g@c[F[0,0]]>0 else F[:,::-1])
def patch(n,f,P0,off,th,im,wf,fold=None,tc=A3(16,10,40),uvs=1.2,edge=True,emb=.0042,**k): # แผ่นผ้าหนาแนบผิว f ตามตารางจุดเริ่ม
    nv,nu=P0.shape[:2];P=proj(P0.reshape(-1,3),f,off).reshape(nv,nu,3)
    for _ in range(2):
        A=P.copy();A[1:-1]=.5*P[1:-1]+.25*(P[2:]+P[:-2]);A[:,1:-1]=.5*A[:,1:-1]+.25*(A[:,2:]+A[:,:-2]);P=np.maximum(0,1)*A
    P=proj(P.reshape(-1,3),f,off).reshape(nv,nu,3);N=grad(f,P.reshape(-1,3)).reshape(nv,nu,3);u,v=np.meshgrid(np.linspace(0,1,nu),np.linspace(0,1,nv));e=np.minimum(np.minimum(u,1-u)*nu/2.2,np.minimum(v,1-v)*nv/2.2).clip(0,1) if edge else np.ones_like(u);t=th*(.35+.65*np.sqrt(e))
    if fold is not None:t=t+fold(u,v)*np.sqrt(e)
    V,F=gridmesh(P+N*t[...,None],P-N*.001);o=nu*nv;H_,W_=im.shape[:2];uv=np.c_[u.ravel()*(W_-1),v.ravel()*(H_-1)];put(n,V,F,wf(V,F),emb=emb,src=(im,np.vstack([uv,uv])),tint=(np.r_[np.zeros(o),np.full(o,.5)],tc),uvs=uvs,**k);return P+N*t[...,None]
def solid(sh,c,w=64,h=64):im=np.zeros((h,w,3),np.uint8);im[:]=c;return im
def ribbon(n,ctrl,f,wd,th,im,wf,m=70,nu=17,closed=False,fold=None,off=.002,**k): # ผ้าพาดกว้างมีจีบ ตามแนวเส้น | wd(t) ครึ่งกว้าง
    _,_,_,C,G,L=strap(ctrl,f,.01,.004,closed,m,off);a=np.linspace(-1,1,nu);t=np.linspace(0,1,m);w=np.array([wd(x) for x in t]);P=C[:,None]+G[:,None]*a[None,:,None]*w[:,None,None];return patch(n,f,P,off,th,im,wf,fold,**k)
def near(T,W0,k=6): # น้ำหนักจากผิวใกล้สุด
    def g(V,F=None):d,i=T.query(V,k=k);w=1/(d+.008)**2;return (W0[i]*w[...,None]).sum(1)/w.sum(1)[:,None]
    return g
def rigid(T,W0):return lambda V,F=None:np.tile(W0[T.query(V.mean(0),k=40)[1]].mean(0),(len(V),1))
def glyph(im,x,y,s,r,c,th): # อักขระยันต์
    k=r.integers(0,6);q=lambda P:cv2.polylines(im,[(np.array(P)*s*8+np.array([x,y])*8).astype(np.int32)],False,c,th,cv2.LINE_AA,3);t=np.linspace(0,1,24)
    if k==0:q(np.c_[-.35+.25*np.cos(t*6.2),.2+.25*np.sin(t*6.2)]);q([(-.1,.2),(-.1,-.45),(.35,-.45),(.35,.45)])
    elif k==1:q(np.c_[.4*np.cos(t*5+2),.4*np.sin(t*5+2)]);q([(.05,.1),(.4,.45)])
    elif k==2:q([(-.4,.45),(-.4,-.3),(0,.05),(.4,-.3),(.4,.45)]);q(np.c_[.4+.12*np.cos(t*6.2),-.42+.12*np.sin(t*6.2)])
    elif k==3:q(np.c_[-.4+.8*t,.35*np.sin(t*9)]);q([(-.4,0),(-.4,-.5)])
    elif k==4:q(np.c_[.3*np.cos(t*6.2),.15+.3*np.sin(t*6.2)]);q([(.3,.15),(.3,-.5),(-.3,-.5)])
    else:q(np.c_[-.3+.18*np.cos(t*6.2),-.2+.18*np.sin(t*6.2)]);q([(-.12,-.2),(-.12,.4),(.4,.4),(.4,-.4)])
def stupa(im,cx,y0,h,w,c,th,side=True): # ยันต์เจดีย์
    L=lambda P:cv2.polylines(im,[(np.array(P,float)*8).astype(np.int32)],False,c,th,cv2.LINE_AA,3);y1=y0+h;t=np.linspace(0,1,30)
    L([(cx,y0),(cx-w*.05,y0+h*.18),(cx+w*.05,y0+h*.18),(cx,y0)])
    for i in range(5):k=i/4;z=y0+h*(.18+.055*i);q=w*(.06+.13*k);L(np.c_[cx-q+2*q*t,z+h*.028*np.sin(t*np.pi)]);L([(cx-q,z),(cx-q*1.1,z+h*.05)]);L([(cx+q,z),(cx+q*1.1,z+h*.05)])
    b=.21+.27*np.sin(t*np.pi/2)**1.2;L(np.c_[cx-w*b,y0+h*(.45+.27*t)]);L(np.c_[cx+w*b,y0+h*(.45+.27*t)])
    for i in range(3):z=y0+h*(.72+.09*i);q=w*(.48+.10*i);L([(cx-q,z),(cx+q,z),(cx+q,z+h*.06),(cx-q,z+h*.06),(cx-q,z)])
    if side:
        for s in(1,-1):
            for a,b in((.42,.50),(.62,.62)):x=cx+s*w*a;L([(x,y0+h*b*.75),(x-w*.045,y0+h*(b*.75+.10)),(x+w*.045,y0+h*(b*.75+.10)),(x,y0+h*b*.75)]);L([(x,y0+h*(b*.75+.10)),(x,y0+h*.94)])
def yantra(w,h,seed,cx=None,st=None,rows=(),c=255,th=2): # แผ่นลายยันต์ (หน้ากาก)
    im=np.zeros((h,w),np.uint8);r=np.random.default_rng(seed)
    if st:stupa(im,*st,c,th)
    for x0,x1,y,s in rows:
        n=max(1,int((x1-x0)/s/1.15))
        for i in range(n):glyph(im,x0+(i+.5)*(x1-x0)/n,y,s,r,c,th)
    return cv2.GaussianBlur(im,(0,0),.7).astype(np.float32)/255
def hsmooth(X,k0=1.):return X
def rm1(im,u,v,bm=cv2.BORDER_CONSTANT):
    n=len(u);k=-n%1024;f=lambda a:np.pad(np.asarray(a,np.float32),(0,k),mode='edge').reshape(-1,1024);return cv2.remap(im.astype(np.float32),f(u),f(v),cv2.INTER_LINEAR,borderMode=bm).ravel()[:n]
def cull(n,cov,eps=.004): # ตัดผิวที่ซ่อนใต้ผ้าออก กันทะลุ
    e=[p for p in hl.P if p['name']==n][0];V,F=e['V'],e['F'];h=cov(V)<-eps;k=~h[F].all(1);F=F[k];u=np.unique(F);m=np.full(len(V),-1);m[u]=np.arange(len(u));N=len(V);e['V'],e['W'],e['F']=V[u],e['W'][u],m[F]
    for a,b in list(e['k'].items()):
        if isinstance(b,np.ndarray) and b.ndim and len(b)==N:e['k'][a]=b[u]
    print('cull',n,(~k).sum())
__all__=['rm1','cat','pet','PKB','PKT','flower','lotusF','bud','WHT','GRNL','cull','uba','chainW','gblob','beads','lot2','dia2','hemband','tilefn','gridmesh','patch','solid','ribbon','near','rigid','glyph','stupa','yantra']
