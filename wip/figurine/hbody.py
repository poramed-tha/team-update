# หนุมาน: ปั้นลำตัว แขน ขา เท้า ชุดใหม่ทั้งหมดด้วยผิวเรียบ (SDF + ผิวคำนวณ) ตามสัดส่วนในชีต | หน่วยเมตร y ขึ้น z หน้า
from bf import *
from skimage.measure import marching_cubes
A3=lambda *p:np.array(p,float)
J=dict(hips=A3(0,.615,.015),sp=A3(0,.745,.012),ch=A3(0,.885,.008),nk=A3(0,1.035,.005),hd=A3(0,1.078,.012),cN=A3(-.06,1.0,.005),aN=A3(-.200,.972,.0),eN=A3(-.318,.775,-.012),hN=A3(-.402,.588,.040),lN=A3(-.098,.545,.012),kN=A3(-.142,.325,.022),fN=A3(-.158,.098,-.012),tN=A3(-.212,.020,.150))
for k in 'c a e h l k f t'.split():J[k+'F']=J[k+'N']*[-1,1,1]
# ---------- รูปทรงพื้นฐาน
def smin(a,b,k):h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
def cone(X,a,b,r0,r1,sc=(1,1,1)):
    s=np.array(sc,float);X=X/s;a=a/s;b=b/s;ab=b-a;t=np.clip(((X-a)@ab)/(ab@ab),0,1);return (np.linalg.norm(X-a-t[:,None]*ab,axis=1)-(r0+(r1-r0)*t))*s.min()
def ell(X,c,r):q=(X-c)/r;k0=np.linalg.norm(q,axis=1);k1=np.linalg.norm(q/r,axis=1);return k0*(k0-1)/np.maximum(k1,1e-6)
mir=lambda X:np.c_[-np.abs(X[:,0]),X[:,1:]]
S_,E_,H_=J['aN'],J['eN'],J['hN'];du=nz(E_-S_);dw=nz(H_-E_)
def arm(X):
    d=ell(X,S_+[.012,-.008,0],np.array([.076,.080,.074]))
    d=smin(d,cone(X,S_,E_,.060,.0465),.03);d=smin(d,ell(X,S_+du*.105+[0,0,.014],np.array([.052,.062,.050])),.028) # กล้ามต้นแขน
    f=cone(X,E_,H_+dw*.012,.0445,.0355);f=smin(f,cone(X,E_+dw*.03+[-.004,0,.0],E_+dw*.085,.0475,.044),.03);return smin(d,f,.02)
def torso(X):
    d=ell(X,A3(0,.925,.002),np.array([.168,.135,.112]));d=smin(d,ell(X,A3(0,.77,.010),np.array([.140,.170,.110])),.05)
    d=smin(d,ell(X,A3(0,.680,.012),np.array([.146,.075,.115])),.04)
    d=smin(d,ell(X,A3(-.066,.925,.070),np.array([.074,.058,.046])),.022) # อก
    d=smin(d,ell(X,A3(-.034,.808,.093),np.array([.034,.030,.022])),.014);d=smin(d,ell(X,A3(-.033,.752,.095),np.array([.033,.028,.021])),.014) # หน้าท้อง
    d=smin(d,cone(X,A3(0,.98,.0),A3(0,1.13,.010),.066,.060),.03);d=smin(d,cone(X,A3(-.03,1.035,-.012),A3(-.155,.995,-.008),.040,.040),.04)
    d=smin(d,ell(X,A3(-.085,.93,-.070),np.array([.075,.085,.045])),.03);return d # สะบัก
skin=lambda X:(lambda Y:smin(torso(Y),arm(Y),.034))(mir(X))
L_,K_,F_,T_=J['lN'],J['kN'],J['fN'],J['tN']
def pants(X):
    Y=mir(X);d=ell(Y,A3(0,.600,.012),np.array([.158,.105,.127]));t=cone(Y,L_+[-.018,-.02,.004],K_+[-.006,.045,.0],.112,.108);t=smin(t,cone(Y,K_+[0,.04,0],K_+[-.002,-.045,-.004],.100,.064),.03);d=smin(d,t,.030);return np.maximum(np.maximum(d,-(X[:,1]-.262)),X[:,1]-.650)
fd=nz((T_-F_)*[1,0,1]);fs=np.array([fd[2],0,-fd[0]]) # หน้า, ข้าง(+ = ด้านนิ้วโป้ง)
FT=lambda f,s,y:np.array([F_[0],0,F_[2]])+fd*f+fs*s+A3(0,y,0)
TO=[(.0445,.0205,.170,.0205),(.0120,.0145,.174,.0148),(-.0135,.0132,.165,.0138),(-.0365,.0124,.150,.0130),(-.0575,.0114,.131,.0120)] # ข้าง,รัศมีโคน,ปลาย,รัศมีปลาย
def leg(X):
    d=cone(X,K_,F_+[0,.02,0],.062,.041);d=smin(d,ell(X,(K_*.62+F_*.38)+[0,0,-.020],np.array([.050,.075,.046])),.03) # น่อง
    d=smin(d,ell(X,FT(-.030,0,.036),np.array([.040,.040,.046])),.03) # ส้น
    m=cone(X,FT(.0,0,.062),FT(.085,.004,.036),.041,.033);m=smin(m,cone(X,FT(.088,.030,.030),FT(.085,-.036,.025),.030,.025),.03);d=smin(d,m,.035)
    q=None
    for s,r0,l,r1 in TO:
        e=cone(X,FT(.088,s*.92,.027),FT(l-r1,s*1.06,r1*.92),r0,r1);q=e if q is None else smin(q,e,.0012)
    d=smin(d,q,.008);return smin(d,-X[:,1]*1.,-.0) if 0 else -smin(-d,X[:,1]-.0,.006) # พื้นเรียบ
def grad(f,X,e=6e-4):g=np.stack([f(X+np.eye(3)[i]*e)-f(X-np.eye(3)[i]*e) for i in range(3)],1);return nz(g)
import hashlib,os,sys
def grid(f,lo,hi,st): # คำนวณละเอียดเฉพาะแถบใกล้ผิว
    from scipy.ndimage import map_coordinates
    n=((hi-lo)/st).astype(int)+2;c=3;m=(n-1)//c+2;ax=[lo[i]+np.arange(m[i])*st*c for i in range(3)];C=f(np.stack(np.meshgrid(*ax,indexing='ij'),-1).reshape(-1,3)).reshape(m)
    V=np.empty(n,np.float32);J_=np.stack(np.meshgrid(np.arange(n[1]),np.arange(n[2]),indexing='ij'),-1).reshape(-1,2);I=[];T=[]
    for x in range(n[0]):
        v=map_coordinates(C,np.vstack([np.full(len(J_),x/c),J_[:,0]/c,J_[:,1]/c]),order=1,mode='nearest');V[x]=v.reshape(n[1],n[2]);k=np.where(np.abs(v)<st*c*1.9)[0];I.append(np.c_[np.full(len(k),x),J_[k]])
    I=np.vstack(I)
    for q in np.array_split(I,max(1,len(I)//60000)):V[q[:,0],q[:,1],q[:,2]]=f(lo+q*st)
    return V
def mesh(f,lo,hi,st,nt=None):
    lo,hi=np.array(lo,float),np.array(hi,float);V=grid(f,lo,hi,st)
    V,F,_,_=marching_cubes(V,0,spacing=(st,)*3);V=V+lo;F=F.astype(int);w=np.ones(len(V))
    for _ in range(3):
        V=smooth(V,F,w,2)
        for _ in range(2):V=V-grad(f,V)*f(V)[:,None]
    v=trimesh.Trimesh(V,F,process=False)
    if v.volume<0:F=F[:,::-1]
    if nt:
        V,F=simp(V,F,nt);V=V-grad(f,V)*f(V)[:,None]
    return V,F
def allsdf(X):return np.minimum(np.minimum(skin(X),pants(X)),leg(mir(X)))
def ao(V,N,ex=()):
    a=np.zeros(len(V))
    for h,w in((.012,.22),(.03,.28),(.06,.28),(.11,.22)):a+=w*np.clip(allsdf(V+N*h)/h,0,1)
    return .50+.50*np.clip(a,0,1)
def vn(V,F):return np.array(trimesh.Trimesh(V,F,process=False).vertex_normals)
# ---------- สี (BGR)
FUR=A3(240,243,252);PINK=A3(206,206,240);GOLD=A3(52,190,252);GDK=A3(20,104,186);GHI=A3(170,238,255);RED=A3(38,26,196);RDK=A3(24,12,110);CRM=A3(196,224,240);CDK=A3(120,170,205)
mx=lambda a,b,t:a*(1-np.asarray(t)[...,None])+b*np.asarray(t)[...,None]
NB=28;P=[]
def put(n,V,F,W,**k):P.append(dict(name=n,V=np.array(V,float),F=np.array(F,int),W=np.array(W,float),k=k))
# ---------- น้ำหนักกระดูก
def B(n,**w):
    W=np.zeros((n,NB))
    for k,v in w.items():W[:,BI[k]]=v
    return W
def wtorso(V):
    y=V[:,1];a=sm(.66,.74,y);b=sm(.79,.87,y);c=sm(1.02,1.08,y);return B(len(V),hips=1-a,sp=a*(1-b),ch=b*(1-c),nk=c)
def warm(V,W):
    for s,q in((-1,'N'),(1,'F')):
        Y=V*[-s,1,1] if s>0 else V;m=V[:,0]*s>0;S=J['aN'];E=J['eN'];H=J['hN'];ax=nz(A3(-1,-.55,0));an_=sm(-.012,.030,torso(Y)-arm(Y));t=sm(-.045,.045,(Y-S)@ax)*m*an_;cl=sm(-.13,-.02,(Y-S)@ax)*m*(1-t)*.45*sm(.90,.96,Y[:,1])
        e=sm(-.045,.045,(Y-E)@nz(du+dw));h=sm(-.02,.02,(Y-H)@dw)*0
        W=W*(1-t-cl)[:,None]+B(len(V),**{'c'+q:cl,'a'+q:t*(1-e),'e'+q:t*e*(1-h),'h'+q:t*e*h})
    return W
def wleg(V,hipw=True):
    W=B(len(V))
    s=sm(-.030,.030,V[:,0]) if hipw else (V[:,0]>0)*1.
    for g,q in((1-s,'N'),(s,'F')):
        Y=V if q=='N' else V*[-1,1,1];L,K,F=J['lN'],J['kN'],J['fN'];h=sm(-.085,.055,(L-Y)[:,1]+ .25*(np.abs(Y[:,0])-.1)) if hipw else np.ones(len(V));k=sm(-.05,.05,(Y-K)@nz(F-L));f=sm(-.026,.046,(F-Y)[:,1])
        W+=g[:,None]*B(len(V),hips=1-h,**{'l'+q:h*(1-k),'k'+q:h*k*(1-f),'f'+q:h*k*f})
    return W
# ---------- ผิวตัว
V,F=mesh(skin,(-.47,.55,-.16),(.47,1.13,.17),.0085,15000)
W=wsm(warm(V,wtorso(V)),F,5);N=vn(V,F);a=ao(V,N)
col=mx(A3(196,190,222),FUR,a)*1.;tip=sm(.68,.58,V[:,1])*(np.abs(V[:,0])>.2);col=mx(col,col*[.92,.92,1.0],tip*.8);ch=np.exp(-((np.abs(V[:,0])-.066)**2+(V[:,1]-.90)**2)/.0016)*(V[:,2]>.05);col=mx(col,PINK,ch*.0+.0)
def tattoo(p,n,C): # ลายก้นหอยแดงที่ไหล่
    Y=mir(p);c=S_+A3(-.052,.012,.030);nr=nz(A3(-.80,.25,.55));u=nz(np.cross([0,1,0],nr));v=np.cross(nr,u);x=(Y-c)@u/.036;y=(Y-c)@v/.036;r=np.hypot(x,y);th=np.arctan2(y,x);k=(r*1.65-th/(2*np.pi))%1;ln=sm(.20,.12,np.abs(k-.5))*sm(1.0,.93,r)*sm(.10,.2,r)*((n@np.eye(3)[1])<.95)*((np.where(p[:,0]>0,-1,1)[:,None]*n)[:,0]*-1<-.1 if False else 1);ln*=((n*np.c_[np.where(p[:,0]>0,-1,1),np.ones((len(p),2))])@nr>.2)
    return mx(C,A3(70,62,214),ln*.92)
put('body',V,F,W,col=col,post=tattoo,uvs=1.1)
# ---------- กางเกงพอง
V,F=mesh(pants,(-.29,.25,-.16),(.29,.72,.18),.009,8000);W=wsm(wleg(V),F,8);N=vn(V,F);a=ao(V,N)
PT=cKDTree(V);PW=W
def swirl(p,n,C):
    Y=mir(p);th=np.arctan2(-(Y[:,0]-K_[0]),Y[:,2]-.02);y=Y[:,1];o=np.zeros(len(p));sh=C.max(1)/255.
    for t0,y0,r0,dr in((.55,.455,.052,1),(1.75,.430,.050,-1),(2.7,.47,.045,1),(1.15,.365,.034,-1)):
        x=(th-t0)*.115*dr;z=y-y0;r=np.hypot(x,z)/r0;an=np.arctan2(z,x);k=(r*1.35-an/(2*np.pi))%1;w=.15*(1.1-.5*r);o=np.maximum(o,sm(w+.05,w,np.abs(k-.5))*sm(1.05,.92,r)*sm(.10,.22,r))
    return mx(C,A3(92,176,226)*sh[:,None],o*.8)
put('pants',V,F,W,col=mx(CDK*.75,CRM*1.02,a),post=swirl)
# ---------- แข้ง+เท้า
for s,q in((1,'N'),(-1,'F')):
    V,F=mesh(leg,(-.30,-.005,-.10),(-.05,.36,.20),.0045,9000);V=V-grad(leg,V)*leg(V)[:,None];W=wleg(V,False);N=vn(V,F);a=ao(V,N);x=(V-np.array([F_[0],0,F_[2]]))@fd;z=(V-np.array([F_[0],0,F_[2]]))@fs
    c=mx(A3(196,190,222),FUR,a);c=mx(c,c*A3(.90,.89,1.0),sm(.075,.135,x)*sm(.09,.05,V[:,1])*.9);gap=np.zeros(len(V));nail=np.zeros(len(V))
    for i,(ss,r0,l,r1) in enumerate(TO):
        t=sm(.088,l,x);sc=ss*(.92+.14*t);u=(z-sc)/(r1*.62);v_=(x-(l-r1*.42))/(r1*.55);nail=np.maximum(nail,sm(1.05,.75,np.hypot(u,v_))*(N[:,1]>.15))
        if i<4:s2=TO[i+1][0]*(.92+.14*t);g=(sc-r0*.95+s2+TO[i+1][1]*.95)/2;gap=np.maximum(gap,np.exp(-((z-g)/.0026)**2)*sm(.092,.118,x)*sm(.002,.008,V[:,1]))
    c=mx(c,A3(120,110,170),gap*.75);c=mx(c,A3(226,222,250),nail*.75);V=V+N*(nail*.0011)[:,None]
    if s<0:V=V*[-1,1,1];F=F[:,::-1];W=wleg(V,False)
    put('leg'+q,V,F,W,col=c,uvs=1.15)
# ---------- เครื่องทอง: วงแหวน / สาย / อัญมณี
def frame(ax):ax=nz(ax);e=nz(np.cross(ax,[0,0,1.] if abs(ax[2])<.8 else [1.,0,0]));return ax,e,np.cross(e,ax)
def ringprof(h,t):return [(-h,-.004),(-h,t*.55),(-h*.86,t),(-h*.62,t),(-h*.52,t*.55),(0,t*.62),(h*.52,t*.55),(h*.62,t),(h*.86,t),(h,t*.55),(h,-.004)]
def ring(c,ax,rx,ry,h,t,sg=56,e=None): # วงทองขอบคู่ พื้นกลางสลักลาย
    n=sg;ax,e0,g=frame(ax)
    if e is not None:e0=nz(e-ax*(e@ax));g=np.cross(e0,ax)
    pr=ringprof(h,t);m=len(pr);V=[];Q=[]
    for i in range(n):
        an=2*np.pi*i/n;d=np.cos(an)*e0*rx+np.sin(an)*g*ry;nr=nz(np.cos(an)*e0/rx+np.sin(an)*g/ry)
        for y,r in pr:V.append(c+d+nr*r+ax*y);Q.append((an,y/h))
    F=[]
    for i in range(n):
        for j in range(m):a,b,c_,d_=i*m+j,((i+1)%n)*m+j,i*m+(j+1)%m,((i+1)%n)*m+(j+1)%m;F+=[(a,b,c_),(b,d_,c_)]
    V=np.array(V);F=np.array(F);
    if trimesh.Trimesh(V,F,process=False).volume<0:F=F[:,::-1]
    return V,F,np.array(Q)
def goldcol(u,k): # u: -1..1 ตามกว้าง, k: ระยะตามยาว(ซ้ำต่อ 1)
    u=np.abs(u);c=mx(GOLD*.86,GOLD,sm(.5,.62,u));c=mx(c,GDK,np.exp(-((u-.54)/.07)**2)*.85);return c
def glint(c,N): # ประกายทองอบในสี
    y=N@nz(A3(-.25,.85,.45));y2=N@nz(A3(.7,.35,.6));c=c*(.66+.36*sm(-.6,.5,y))[:,None];return mx(mx(c,A3(26,120,214),.35*np.exp(-((y+.05)/.22)**2)),GHI,.85*sm(.80,.97,y)+.45*sm(.86,.98,y2)).clip(0,255)
def goldpost(getuv):
    def f(p,n,C):
        u,k,w=getuv(p);kk=(k%1)-.5;d=np.abs(kk)*1.15+np.abs(u)*.95;o=np.exp(-((d-.40)/.055)**2)*(np.abs(u)<.5);dot=sm(.15,.10,d);s=C.max(1,keepdims=True)/242.
        C=mx(C,GDK*s,o*.75);C=mx(C,GHI*s,dot*.7);return C
    return f
def putring(n,c,ax,rx,ry,h,t,wf,nk,both=True,**k):
    for s in((1,-1) if both else (1,)):
        V,F,Q=ring(np.array(c,float),np.array(ax,float),rx,ry,h,t,**k);cc=np.array(c,float);ax_,e0,g=frame(ax)
        if k.get('e') is not None:e0=nz(k['e']-ax_*(np.array(k['e'])@ax_));g=np.cross(e0,ax_)
        if s<0:V=V*[-1,1,1];F=F[:,::-1]
        def uv(p,s=s,cc=cc,ax_=ax_,e0=e0,g=g):q=(p*[s,1,1])-cc;return (q@ax_)/h,np.arctan2((q@g)/ry,(q@e0)/rx)/(2*np.pi)*nk,0
        N=vn(V,F);c0=glint(goldcol(Q[:,1],0),N);put(n+('N' if s>0 else 'F'),V,F,wf(V,'N' if s>0 else 'F'),col=c0,post=goldpost(uv),uvs=1.7)
bone=lambda b:(lambda V,q:B(len(V),**{b+q:1.}))
c=S_+du*.128;putring('armlet',c,du,.0600,.0610,.024,.0095,bone('a'),12)
c=H_-dw*.012;putring('wrist',c,dw,.0485,.0500,.030,.0105,bone('e'),11);
c=F_+A3(.0045,.052,.004);putring('ankle',c,nz(K_-F_),.0480,.0490,.018,.0095,bone('k'),12)
c=K_+A3(-.003,-.058,-.006);putring('cuff',c,nz(L_*0+A3(.04,1,-.03)),.0735,.0735,.020,.0095,bone('k'),16)
def proj(p,f,off=0.):
    p=np.array(p,float)
    for _ in range(60):p=p-grad(f,p)*(f(p)-off)[:,None]*.8
    return p
from scipy.interpolate import CubicSpline
def strap(ctrl,f,w,t,closed=False,m=90,off=.0015): # สายแบนโค้งแนบผิว ขอบมน
    Q=np.array(ctrl,float);Q=np.vstack([Q,Q[:1]]) if closed else Q;s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Q,axis=0),axis=1))];cs=CubicSpline(s,Q,bc_type='periodic' if closed else 'natural');u=np.linspace(0,s[-1],m,endpoint=not closed);C=proj(cs(u),f,off);kk=np.ones(m)
    for _ in range(4):
        A=.5*C+.25*(np.roll(C,1,0)+np.roll(C,-1,0));
        if not closed:A[0],A[-1]=C[0],C[-1]
        C=A
    C=proj(C,f,off);N=grad(f,C);T=np.roll(C,-1,0)-np.roll(C,1,0)
    if not closed:T[0]=C[1]-C[0];T[-1]=C[-1]-C[-2]
    T=nz(T);G=nz(np.cross(N,T));N=nz(np.cross(T,G));pr=[(-1,-.35),(-1,.5),(-.88,.95),(-.68,.95),(-.56,.55),(0,.62),(.56,.55),(.68,.95),(.88,.95),(1,.5),(1,-.35)];k=len(pr);V=[];q=[];L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]
    for i in range(m):
        for a,b in pr:V.append(C[i]+G[i]*a*w+N[i]*b*t);q.append((a,L[i]))
    F=[]
    for i in range(m if closed else m-1):
        j=(i+1)%m
        for l in range(k):a,b,c,d=i*k+l,j*k+l,i*k+(l+1)%k,j*k+(l+1)%k;F+=[(a,b,c),(b,d,c)]
    V=np.array(V);F=np.array(F);g=V[F].mean(1);nn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);o=g-C[(F[:,0]//k)]
    if np.einsum('ij,ij->i',nn,o).sum()<0:F=F[:,::-1]
    return V,F,np.array(q),C,G,L
def putstrap(n,ctrl,f,w,t,wf,closed=False,m=90,off=.0015):
    V,F,Q,C,G,L=strap(ctrl,f,w,t,closed,m,off);tr=cKDTree(C);N=vn(V,F)
    def uv(p):d,i=tr.query(p);r=p-C[i];T=nz(np.roll(C,-1,0)-np.roll(C,1,0));return np.einsum('ij,ij->i',r,G[i])/w,(L[i]+np.einsum('ij,ij->i',r,T[i]))/(w*2.4),0
    put(n,V,F,wf(V,F),col=glint(goldcol(Q[:,0],0),N),post=goldpost(uv),uvs=1.7)
wb=lambda V,F:wsm(warm(V,wtorso(V)),F,3)
sk=lambda X:skin(X)
putstrap('collar',[(0,.930,.12),(-.062,.975,.10),(-.108,1.022,.03),(-.080,1.055,-.05),(0,1.050,-.09),(.080,1.055,-.05),(.108,1.022,.03),(.062,.975,.10)],sk,.0205,.0085,wb,True,110)
for s,q in((1,'N'),(-1,'F')):putstrap('cross'+q,[(s*x,y,z) for x,y,z in[(.0,.905,.12),(-.075,.845,.115),(-.135,.785,.04),(-.115,.800,-.06),(-.040,.868,-.10),(.030,.925,-.10),(.090,.995,-.075),(.105,1.03,-.03)]],sk,.0165,.0075,wb,False,90,.0015+.0012*(s>0))
def gem(c,nr,r,hgt,wf,n,seg=4,up=A3(0,1,0)): # แหวนทองขนมเปียกปูน + พลอยแดงเจียระไน
    nr=nz(nr);u=nz(np.cross(up,nr));v=np.cross(nr,u);R=[(1.0,-.6),(1.0,.35),(.93,.62),(.80,.62),(.72,.34),(.70,.36),(.42,.86),(0,.98)];M=40;V=[];col=[];F=[]
    for r_,h in R:
        for i in range(M):
            an=2*np.pi*i/M;p=.72;d=np.array([np.sign(np.cos(an))*abs(np.cos(an))**(1/p*1.0),np.sign(np.sin(an))*abs(np.sin(an))**(1/p*1.0)]);d=d/(abs(d[0])**1.18+abs(d[1])**1.18)**(1/1.18);V.append(c+(u*d[0]*r*.86+v*d[1]*r*1.12)*r_+nr*h*hgt);col.append(GOLD if r_>.75 else GDK if r_>.715 else RED*(1.15 if (d[1]>0)^(d[0]>0) else .85) if r_>.1 else A3(120,110,255))
    k=len(R)
    for j in range(k-1):
        for i in range(M):a,b,c_,d_=j*M+i,j*M+(i+1)%M,(j+1)*M+i,(j+1)*M+(i+1)%M;F+=[(a,b,c_),(b,d_,c_)]
    V=np.array(V);F=np.array(F);col=np.array(col);N=vn(V,F);gd=(np.arange(len(V))//M<4);col[gd]=glint(col[gd],N[gd]);put(n,V,F,wf(V),col=col,uvs=2.4)
p=proj([(0,.905,.12)],sk,.003)[0];gem(p,A3(0,.05,1),.046,.022,wtorso,'gem')
# ---------- เข็มขัด ผ้าคาด ผ้าหน้า
bz=.012;putring('belt',(0,.640,bz),(0,1,0),.1500,.1190,.022,.0100,lambda V,q:B(len(V),hips=1.),22,both=False,sg=96,e=A3(1,0,0))
gem(A3(0,.638,bz+.128),A3(0,.02,1),.054,.022,lambda V:B(len(V),hips=1.),'buckle')
RIM=.0045
LAY={} # ดันชั้นนอกให้พ้นชั้นใน
PETS={}
def petal(n,t0,t1,L,y0,a0,b0,fl,kind,tip=.5,th=.0065,sh=0.,nu=32,nv=15): # ชายผ้าโค้งรอบสะโพก ปลายแหลม ขอบทอง
    V=[];Q=[]
    for sgn in(1,-1):
        for j in range(nv):
            v=j/(nv-1)
            for i in range(nu):
                u=i/(nu-1);an=np.radians(t0+(t1-t0)*u);k=1-abs((u-tip)/(tip if u<tip else 1-tip))**1.7;l=L*(.30+.70*k)*v;fr=np.sin(v*np.pi*.5);rm_=RIM*(sgn>0)*sm(.78,.83,v)*sm(1.0,.97,v);x=a0+fl*fr+sgn*th/2+rm_;z=b0+fl*.8*fr+sgn*th/2+rm_;e=1-min(1,(1-v)/.03,u/.02,(1-u)/.02);V.append((np.sin(an)*(x-sgn*th*.45*e),y0-l,bz+np.cos(an)*(z-sgn*th*.45*e)));Q.append((u,v))
    PETS[n]=(t0,t1,L,y0,a0,b0,tip)
    F=[];o=nu*nv
    for j in range(nv-1):
        for i in range(nu-1):a=j*nu+i;b=a+1;c_=a+nu;d_=c_+1;F+=[(a,c_,b),(b,c_,d_),(a+o,b+o,c_+o),(b+o,d_+o,c_+o)]
    E=[i for i in range(nu)]+[j*nu+nu-1 for j in range(1,nv)]+[(nv-1)*nu+i for i in range(nu-2,-1,-1)]+[j*nu for j in range(nv-2,0,-1)]
    for a,b in zip(E,E[1:]+E[:1]):F+=[(a,b,a+o),(b,b+o,a+o)]
    V=np.array(V);F=np.array(F);Q=np.array(Q);mg=(.010 if kind=='cream' else .019)+(.004 if 'A' in n else 0)+LAY.get(n[:2],0)+(.0105 if n[:2] in('rd','fl') or n[:3] in('puA','puD') else 0)
    M=(V[:o]+V[o:])/2;hf=(V[:o]-V[o:])/2;d0=nz((M-[0,0,bz])*[1,0,1]);r0=np.linalg.norm((M-[0,0,bz])*[1,0,1],axis=1).copy();r=r0.copy()
    for _ in range(40):
        X_=np.c_[d0[:,0]*r,M[:,1],bz+d0[:,2]*r];dd=pants(X_);r+=np.maximum(0,mg-dd)*.8
    G_=(r-r0).reshape(nv,nu)
    for _ in range(3):g2=cv2.GaussianBlur(G_.astype(np.float32),(0,0),1.6,borderType=cv2.BORDER_REPLICATE);G_=np.maximum(G_,g2)
    G_[0]*=.55 if n[:2] in('rd','fl') else .35;G_[1]=np.maximum(G_[1]*.8,0);M=M+d0*G_.ravel()[:,None];V=np.vstack([M+hf,M-hf]);g=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);m=(F<o).all(1);d=V[F].mean(1)*[1,0,1]
    if np.einsum('ij,ij->i',g[m],d[m]).sum()<0:F=F[:,::-1]
    im=cloth_tex(kind);H_t,W_t=im.shape[:2];xy=np.c_[Q[:,0]*(W_t-1),Q[:,1]*(H_t-1)]
    dd,ii=PT.query(V,k=6);ww=1/(dd+.01)**2;W=(PW[ii]*ww[...,None]).sum(1)/ww.sum(1)[:,None];top=sm(.12,.0,Q[:,1])*(1-LAY.get('nopin',0));W=W*(1-top)[:,None]+B(len(V),hips=1.)*top[:,None];lo=np.r_[np.ones(o),np.full(o,.55)]
    put(n,V,F,W,emb=.0042,src=(im,xy),tint=(1-lo,A3(20,16,50)),uvs=1.25)
FBG=None
def flame(im,cx,cy,s,c,up=1): # พุ่มข้าวบิณฑ์ + กนกม้วนสองข้าง
    bg=FBG if FBG is not None else im[int(np.clip(cy-s*.95,0,im.shape[0]-1)),int(cx+s*.62) if cx+s*.62<im.shape[1] else int(cx)].tolist()
    def bud(k,col,dy=0):
        t=np.linspace(0,1,50);w=.30*k*np.sin(np.pi*t**.62)**1.15*(1-.25*t);y=(-.10-1.02*t)*k+dy;p=np.r_[np.c_[w,y],np.c_[-w,y][::-1]]*s;cv2.fillPoly(im,[((p*[1,up]+[cx,cy])*16).astype(np.int32)],col,cv2.LINE_AA,4)
    bud(1.,c);bud(.70,bg,-.10);bud(.44,c,-.20)
    for sg in(1,-1):
        for k,(x0,y0,r0,w0,a0) in enumerate(((.05,-.02,.27,.085,1.),(.10,-.36,.17,.055,1.))):
            t=np.linspace(0,1,70);a=np.pi*(.95+1.75*t);r=r0*(1-t)**.75+.012;X=x0+r0+.0+np.cos(a)*r;Y=y0-r0*.25+np.sin(a)*r*-1*-1
            for x,y,w in zip(X,Y,w0*(.35+.65*np.sin(np.pi*np.clip(t*1.05,0,1))**.8)):cv2.circle(im,(int((cx+sg*x*s)*16),int((cy+y*up*s)*16)),max(8,int(w*.5*s*16)),c,-1,cv2.LINE_AA,4)
def cloth_tex(kind):
    w,h=1000,420;im=np.zeros((h,w,3),np.uint8);g=tuple(float(x) for x in GOLD);gd=tuple(float(x) for x in GDK);hi=(150,225,255)
    base,sh=(RED,RDK) if kind=='red' else (CRM,CDK);y=np.linspace(0,1,h)[:,None,None];im[:]=(sh*(.75)*(1-sm(0,.35,y))+base*sm(0,.35,y)).clip(0,255)
    c=g if kind=='red' else (88,170,226)
    for i in range(4):flame(im,125+i*250,h-105,175,c,1)
    cv2.rectangle(im,(0,h-62),(w,h),gd,-1);cv2.rectangle(im,(0,h-52),(w,h),g,-1);cv2.line(im,(0,h-46),(w,h-46),hi,5,cv2.LINE_AA)
    for x in range(0,w,40):cv2.circle(im,(x+20,h-24),7,gd,-1,cv2.LINE_AA)
    for x in(0,w-24):cv2.rectangle(im,(x,0),(x+24,h),g,-1)
    return cv2.GaussianBlur(im,(0,0),1.2)
for s,q in((1,'F'),(-1,'N')):
    petal('creamA'+q,s*10,s*112,.185,.628,.149,.117,.098,'cream',.50);petal('creamB'+q,s*92,s*184,.165,.627,.147,.115,.082,'cream',.50)
    petal('redA'+q,s*8,s*100,.105,.632,.153,.121,.088,'red',.55,th=.007);petal('redB'+q,s*86,s*185,.095,.631,.151,.120,.074,'red',.45,th=.007)
def panel(n,x0,x1,y0,y1,tipy,zf,bones,ks,back=False,th=.010,im0=None,xc=0.): # ผ้าหน้าทรงแหลม ลายกนก
    nu,nv=22,46;V=[];Q=[]
    for s in(1,-1):
        for j in range(nv):
            v=j/(nv-1)
            for i in range(nu):
                u=i/(nu-1)*2-1;w=x0+(x1-x0)*v**.8;ye=y1+(tipy-y1)*(1-abs(u))**.9;y=y0+(ye-y0)*v;e=max(0,1-min((1-abs(u))/.10,(1-v)/.035));V.append((u*w,y,zf(y,u)+s*(th/2*(1-.65*e))));Q.append(((u+1)/2,v))
    F=[];o=nu*nv
    for j in range(nv-1):
        for i in range(nu-1):a=j*nu+i;b=a+1;c_=a+nu;d_=c_+1;F+=[(a,c_,b),(b,c_,d_),(a+o,b+o,c_+o),(b+o,d_+o,c_+o)]
    E=list(range(nu))+[j*nu+nu-1 for j in range(1,nv)]+[(nv-1)*nu+i for i in range(nu-2,-1,-1)]+[j*nu for j in range(nv-2,0,-1)]
    for a,b in zip(E,E[1:]+E[:1]):F+=[(a,b,a+o),(b,b+o,a+o)]
    V=np.array(V);F=np.array(F)
    if trimesh.Trimesh(V,F,process=False).volume<0:F=F[:,::-1]
    W_,H=520,1000;im=np.zeros((H,W_,3),np.uint8);im[:]=RED;im[:180]=(RDK*.9+(RED-RDK*.9)*np.linspace(0,1,180)[:,None,None]);g=tuple(map(float,GOLD));gd=tuple(map(float,GDK));hi=(150,225,255)
    for y in(390,620):flame(im,W_//2,y,185,g)
    flame(im,W_//2,880,225,g);b=66;cv2.rectangle(im,(0,0),(b+10,H),gd,-1);cv2.rectangle(im,(W_-b-10,0),(W_,H),gd,-1);cv2.rectangle(im,(0,H-b-10),(W_,H),gd,-1);cv2.rectangle(im,(0,0),(b,H),g,-1);cv2.rectangle(im,(W_-b,0),(W_,H),g,-1);cv2.rectangle(im,(0,H-b),(W_,H),g,-1)
    cv2.line(im,(b-10,0),(b-10,H-b),hi,6);cv2.line(im,(W_-b+10,0),(W_-b+10,H-b),hi,6)
    for y in range(20,H-60,44):[cv2.circle(im,(x,y),8,gd,-1,cv2.LINE_AA) for x in(28,W_-28)]
    im=cv2.GaussianBlur(im,(0,0),1.2);im=im if im0 is None else im0;H,W_=im.shape[:2];V[:,0]+=xc;Q=np.array(Q);a,b_=bones;t=sm(ks[0],ks[1],V[:,1]);W=B(len(V));top=sm(y0-.03,y0,V[:,1]);W[:,a]=t*(1-top);W[:,b_]=(1-t);W[:,0]+=t*top;lo=np.r_[np.zeros(o),np.full(o,.5)] if not back else np.r_[np.full(o,.5),np.zeros(o)]
    put(n,V,F,W,emb=.0042,src=(im,np.c_[Q[:,0]*(W_-1),Q[:,1]*(H-1)]),tint=(lo,A3(16,10,40)),uvs=1.35)
panel('front',.046,.078,.632,.405,.350,lambda y,u:bz+.141+.072*sm(.63,.50,y)-.010*u*u,(19,20),(.45,.53))
panel('back',.040,.068,.632,.440,.390,lambda y,u:bz-.133-.060*sm(.63,.50,y)+.010*u*u,(26,27),(.47,.54),True)
