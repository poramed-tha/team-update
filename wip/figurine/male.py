# ฐานตัวละครชาย: ผม ลำตัว เท้า ผ้า เชือก หนัง ใช้ร่วมกันหลายตัว
import human as H;from human import *
fshell=lambda c0,w,t,nf,sl,b0=None:lambda X:(lambda b:smax(smax(b-t-.0028*np.sin((X[:,1]+sl*X[:,0])*nf),np.abs(X[:,1]-c0)-w,.004),-(b+.012),.002))((b0 or (lambda X:np.minimum(hl.torso(mir(X)),hl.pants(X))))(X))
def lk(X,P,r0,r1=.5,n=16,p=2.1): # ช่อผมหนา เรียวเฉพาะปลาย
    P=np.array(P,float);t=np.linspace(0,1,n)[:,None];Q=(1-t)**2*P[0]+2*t*(1-t)*P[1]+t*t*P[2];r=r0+(r1-r0)*t[:,0]**p;d=None
    for i in range(n-1):e=cone(X,Q[i],Q[i+1],r[i],r[i+1]);d=e if d is None else smin(d,e,.10*r0+.1)
    return d
def locks(X,d,L,k=2.5):
    Y=ab(X)
    for P,r,b in L:d=smin(d,lk(Y if b==2 else X*[b,1,1],P,r),k)
    return d
def hdome(X):d=ell(X,A3(0,50,-6),np.array([37,43,46.]));d=smin(d,ell(X,A3(0,24,-19),np.array([31.5,23,27])),7);return smin(d,ell(X,A3(0,60,18),np.array([30,20,26])),8)
FO0=[(0,52),(6,57),(13,58),(20,53),(26,42),(28.6,29),(29.4,14),(26,0),(18,-10),(0,-14)]
def mkhair(LK,FO=FO0,dome=hdome,k=2.6,g=1.5):
    fo=spl(FO,30,False);fo=np.r_[fo,np.c_[-fo[1:-1,0],fo[1:-1,1]][::-1]]
    def f(X):d=dome(X);d=d-groove(X,g,9,(0,96,-20))*sm(6,-1,d);d=smax(d,-np.maximum(polysd(fo,X[:,0],X[:,1]),6-X[:,2]),1.8);d=locks(X,d,LK,k);return smax(d,-(hear(X)-1.2),1.)
    return f
def mkbun(BC,R,LK=(),base=((0,84,-20),(0,97,-31),14.5,14),ax=(0,.9,-.44)):
    BC=A3(*BC);ax=nz(A3(*ax));u=nz(np.cross(A3(1,0,0),ax))
    def f(X):
        q=X-BC;d=ell(q,A3(0,0,0),np.array(R,float));d=smin(d,cone(X,A3(*base[0]),A3(*base[1]),base[2],base[3]),5);h=q@ax;e=q-h[:,None]*ax;t=np.arctan2(e[:,0],e@u);s=np.linalg.norm(e,axis=1);d=d-1.4*(np.sqrt(np.sin(t*5+h*.03)**2+.25)-.8)*sm(3,12,s)
        for P,r,b in LK:d=smin(d,lk(X*[b,1,1],P,r),3.)
        return d
    return f
def sole(X):Y=mir(X);p=Y-np.array([hl.F_[0],0,hl.F_[2]]);f=p@hl.fd;s=p@hl.fs;y=p[:,1];q=np.c_[f,y*0,s];d=np.minimum(cone(q,A3(-.036,0,0),A3(.110,0,0),.046,.064),9);return smax(d,np.maximum(y-.017,-y),.004)
def shorts(y0=.345,r1=.104,roll=.0): # กางเกงขาสั้นพองนิด ขอบพับหนา
    def f(X):
        Y=mir(X);d=ell(Y,A3(0,.600,.012),np.array([.158,.105,.127]));e=A3(K_[0]-.004,y0+.02,.006);t=cone(Y,L_+[-.018,-.02,.004],e,.112,r1);d=smin(d,t,.030);y=X[:,1];d=smax(d,y0-y,.006)
        if roll:q=np.hypot(Y[:,0]-e[0],Y[:,2]-e[2]);d=smin(d,smax(np.abs(q-r1)-.0095,np.abs(y-y0-roll/2)-roll/2,.007),.003)
        return np.maximum(d,y-.650)
    return f
def basems(hf,hair,bun,brow,pants,leg=None,sol=True,body=13000,by=1.13):
    hl.allsdf=lambda X:np.minimum(np.minimum(hl.skin(X),pants(X)),(leg or hl.leg)(mir(X)))
    m=dict(face=(mt(hf),*bb((-49,-8,-36),(49,86,46)),.52*hl.KH,20000),hair=(mt(hair),*bb((-64,-18,-66),(64,112,60)),.85*hl.KH,17000),brow=(mt(brow),*bb((-33,20,12),(33,48,48)),.45*hl.KH,2600),
     body=(hl.skin,(-.49,.55,-.19),(.49,by,.24),.0085,body),pants=(pants,(-.33,.12,-.22),(.33,.72,.28),.009,7000),leg=(leg or hl.leg,(-.30,-.005,-.10),(-.05,.39,.20),.0050,8000))
    if bun:m['bun']=(mt(bun),*bb((-46,64,-90),(46,150,14)),.8*hl.KH,6000)
    if sol:m['sole']=(sole,(-.30,-.005,-.12),(-.05,.03,.22),.0045,1500)
    return m

def mkband(yb,w,t,f0,kx=0,dome=hdome,r=.35): # ผ้าโพกหน้าผาก + ปมหลังศีรษะ
    def hband(X):b=smin(f0(X),dome(X),4.);y=X[:,1]-yb(X);return smax(smax(b-t-r*np.sin(y*1.15+X[:,0]*.03),np.abs(y)-w,1.4),-(b+1.5),.6)
    def bknot(X):
        q=X-A3(kx,yb(A3(0,0,-56)[None])[0],-56);Y=np.c_[np.abs(q[:,0]),q[:,1:]];d=ell(q,A3(0,0,0),np.array([5.2,5.4,4.2]));d=smin(d,ell(Y,A3(8.5,1.6,.6),np.array([6.4,4.8,2.9])),1.6);return d-.35*np.sin(np.arctan2(q[:,1],q[:,0])*5)
    y=yb(A3(0,0,-56)[None])[0];return hband,bknot,dict(hband=(mt(hband),*bb((-46,28,-62),(46,62,54)),.6*hl.KH,5200),bknot=(mt(bknot),*bb((-18,y-9,-64),(18,y+9,-46)),.5*hl.KH,1500))
def puff(y0=.20,r1=.100,w=.112,pl=.0030,n=13): # กางเกงโจง/พองรวบปลาย
    def f(X):
        Y=mir(X);d=ell(Y,A3(0,.600,.012),np.array([.160,.105,.128]));e=A3(K_[0]-.004,y0+.055,.004);t=cone(Y,L_+[-.018,-.02,.004],A3(K_[0]-.002,.345,.012),w,r1+.004);t=smin(t,cone(Y,A3(K_[0]-.002,.345,.012),e,r1+.004,r1-.012),.03);a=np.arctan2(Y[:,0]-e[0],Y[:,2]-e[2]);t=t-pl*np.cos(a*n)*sm(y0+.13,y0+.02,X[:,1]);t=smax(t,y0-X[:,1],.045);d=smin(d,t,.030);return np.maximum(d,X[:,1]-.650)
    return f
#CUT
import p4;from p4 import *
BRN=A3(38,54,84);MAR=A3(46,28,140);MRD=A3(26,14,78);NAV=A3(116,66,50);NVD=A3(62,32,24);TAN=A3(96,150,206);LTH=A3(44,60,92);LIN=A3(176,204,226);IVO=A3(206,232,246)
wv=lambda V,F:wsm(wtorso(V),F,3);bw=lambda V,F=None:B(len(V),hips=1.);wsk=lambda V,F:wsm(warm(V,wtorso(V)),F,4)
def bodyunit(f):
    kh,h0=hl.KH,hl.HD0;hl.KH,hl.HD0=.005,A3(0,0,0);f();hl.KH,hl.HD0=kh,h0
def facehead(M,SK,SD,HC,HL_,lip,blush,f0,hf,hair,bun,ir,gl,R=5.4,wing=1.,extra=None,tw=6.2,browc=A3(24,22,30),lo=.55,fang=()):
    hl.allh=lambda X:np.minimum(np.minimum(hf(X),hair(X)),bun(X) if bun else 99.)
    V,F=M['face'];N=vn(V,F);a=sma(aoh(V,N,lo=lo),F);W=np.maximum(wsm(whead(V),F,1),0);putp('face',V,F,W,col=mx(SD,SK,a),post=facep(SK,SD,lip,f0=f0,blush=blush,extra=extra,wing=wing),uvs=1.9)
    for n in('hair','bun'):
        if n not in M:continue
        V,F=M[n];N=vn(V,F);P_=U_(V);a=sma(aoh(V,N,lo=.42),F);g=groove(P_,1.,9,(0,96,-20)) if n=='hair' else sm(-.4,.8,N@nz(A3(-.3,.9,.3)))-.2;putp(n,V,F,col=mx(HC*.45,HC,a)+(HL_-HC)*(sm(-.1,.35,g)*sm(20,75,P_[:,1])*.65+.25*sm(.2,.8,N@nz(A3(-.2,.8,.5))))[:,None],uvs=.9)
    V,F=M['brow'];putp('brow',V,F,col=browc,uvs=.8);eyeset(ir0=ir,glow=gl,R=R,lidc=mx(SD,SK,.85),skinc=SK);mouthbits(tw=tw)
def bodybase(M,SK,SD,PC,PD,post=None,ppost=None,uvs=1.5,ht=None,pht=None):
    V,F=M['body'];W=wsm(warm(V,wtorso(V)),F,16);N=vn(V,F);a=sma(ao(V,N),F);put('body',V,F,W,col=mx(SD*.9,SK,a),uvs=uvs,**({'post':post} if post else {}),**({'ht':ht} if ht else {}))
    V,F=M['pants'];W=wsm(wleg(V),F,8);N=vn(V,F);a=ao(V,N);hl.PT,hl.PW=cKDTree(V),W;put('pants',V,F,W,col=mx(PD,PC,a),uvs=1.0,**({'post':ppost} if ppost else {}),**({'ht':pht} if pht else {}))
def feet(M,SK,SD,solc=None,straps=1,sc=None,nail=A3(196,216,250),legf=None,skinpost=None):
    legf=legf or hl.leg;V0,F0=M['leg'];N0=vn(V0,F0);a=ao(V0,N0);nl=np.zeros(len(V0))
    for s_,r0,l,r1 in hl.TO:c=FT(l-r1*.55,s_*1.06,r1*1.55);nl=np.maximum(nl,sm(1.05,.80,np.linalg.norm((V0-c)/[r1*.72,r1*.62,r1*.72],axis=1))*(N0[:,1]>.2))
    cl=mx(mx(SD,SK,a),nail,nl*.8)
    for s,q in((1,'N'),(-1,'F')):
        fl=lambda V,F:(V,F) if s>0 else (V*[-1,1,1],F[:,::-1]);V,F=fl(V0,F0);put('leg'+q,V,F,wleg(V,False),col=cl,uvs=1.0)
        lg=lambda X,s=s:legf(X*[s,1,1]);wl=lambda V,F:wleg(V,False);G3=lambda f,s_,y:FT(f,s_,y)*[s,1,1]
        if solc is not None:V,F=fl(*M['sole']);put('sol'+q,V,F,wleg(V,False),col=solc*1.15,uvs=.8)
        if straps:
            for n,ct,w in(('sa',[G3(.085,-.052,.02),G3(.082,-.02,.07),G3(.078,.03,.06),G3(.080,.058,.02)],.0095),('sb',[G3(.030,-.050,.02),G3(.045,-.02,.09),G3(.050,.02,.09),G3(.035,.052,.02)],.0085)):
                putstrap(n+q,ct,lg,w,.0065,wl,False,60,.0008);k=hl.P[-1]['k']
                if sc is not None:k['col']=sc*(.55+.6*sm(-.5,.8,vn(hl.P[-1]['V'],hl.P[-1]['F'])[:,1]+.35))[:,None];k.pop('post')
def sash(n,c0,w,t,nf,sl,c,cd,nt=5200,b0=None,wf=wv,z=1.,uvs=1.): # ผ้าคาดเอวมีจีบ
    V,F=mesh(fshell(c0,w,t,nf,sl,b0),(-.30*z,c0-w-.02,-.26*z),(.30*z,c0+w+.02,.30*z),.0055,nt);a=sm(-1,.6,vn(V,F)[:,1]+.4);put(n,V,F,wf(V,F),col=mx(cd,c,a),uvs=uvs)
def rope(n,ct,f,r=.0068,m=120,cl=True,wf=wv,c=TAN,off=.7,k=170): # เชือกฟั่น
    _,_,_,C,_,_=strap(ct,f,r,r,cl,m,r*off);T=nz(np.roll(C,-1,0)-np.roll(C,1,0));T[0]=nz(C[1]-C[0]) if not cl else T[0];T[-1]=nz(C[-1]-C[-2]) if not cl else T[-1];N=grad(f,C);G=np.cross(T,N);V=[];F=[];co=[];K=12;L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]
    for i in range(m):
        for j in range(K):a=2*np.pi*j/K;q=np.abs(np.sin(1.5*a+L[i]*k));V.append(C[i]+(N[i]*np.cos(a)+G[i]*np.sin(a))*r*(.72+.36*q));co.append(c*(.45+.62*q))
    for i in range(m if cl else m-1):
        for j in range(K):a,b,c_,d=i*K+j,((i+1)%m)*K+j,i*K+(j+1)%K,((i+1)%m)*K+(j+1)%K;F+=[(a,b,c_),(b,d,c_)]
    V=np.array(V);F=np.array(F);F=F[:,::-1] if trimesh.Trimesh(V,F,process=False).volume<0 else F;put(n,V,F,wf(V,F),col=np.array(co),uvs=1.3)
def frope(n,P,r,wf,c=TAN,K=10,m=60,cl=False,k=170): # เชือกลอยอิสระตามจุด
    P=np.array(P,float);P=np.vstack([P,P[:1]]) if cl else P;s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];C=CubicSpline(s,P,bc_type='periodic' if cl else 'natural')(np.linspace(0,s[-1],m,endpoint=not cl));T=np.gradient(C,axis=0) if not cl else np.roll(C,-1,0)-np.roll(C,1,0);T=nz(T);L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))];V=[];co=[];F=[];n0=nz(np.cross(T[0],[.3,.2,1.]))
    for i in range(m):
        n0=nz(n0-T[i]*(n0@T[i]));g=np.cross(T[i],n0)
        for j in range(K):a=2*np.pi*j/K;q=np.abs(np.sin(1.5*a+L[i]*k));V.append(C[i]+(n0*np.cos(a)+g*np.sin(a))*r*(.72+.36*q));co.append(c*(.45+.62*q))
    for i in range(m if cl else m-1):
        for j in range(K):a,b,c_,d=i*K+j,((i+1)%m)*K+j,i*K+(j+1)%K,((i+1)%m)*K+(j+1)%K;F+=[(a,b,c_),(b,d,c_)]
    V=np.array(V);F=np.array(F);F=F[:,::-1] if trimesh.Trimesh(V,F,process=False).volume<0 else F;put(n,V,F,wf(V,F),col=np.array(co),uvs=1.2)
def braid(n,ct,f,w,t,wf,c=LTH,cl=False,m=150,k=95,off=.0015,edge=1): # สายหนังถักนูน
    V,F,Q,C,G,L=strap(ct,f,w,t,cl,m,off);u,l=Q[:,0],Q[:,1];q=np.abs(np.sin(l*k+np.abs(u)*2.2));mid=sm(.86,.70,np.abs(u));N=vn(V,F);V=V+N*(q*mid*t*.45)[:,None];put(n,V,F,wf(V,F),col=c*(np.where(mid>.5,.45+.75*q,1.05 if edge else .5+.6*q)*(.8+.25*sm(-.4,.8,N[:,1])))[:,None],uvs=1.4)
def wrapc(n,base,c,cd,lo,hi,t=.006,nf=150,sl=.5,wf=None,nt=2600,reg=None): # ผ้าพันเกลียวแนบผิว
    f=lambda X:(lambda b:smax(smax(b-t-.0022*np.sin((X[:,1]+sl*X[:,0]+.35*X[:,2])*nf),reg(X),.004),-(b+.006),.002))(base(X))
    V,F=mesh(f,lo,hi,.0046,nt);s=.5+.5*np.sin((V[:,1]+sl*V[:,0]+.35*V[:,2])*nf);a=sm(-1,.7,vn(V,F)[:,1]+.5)*(.55+.45*s)
    for q,m in(('N',1),('F',-1)):V_=V*[m,1,1];F_=F if m>0 else F[:,::-1];put(n+q,V_,F_,wf(V_,F_,q),col=mx(cd,c,a),uvs=1.1)
def forearm(lo,hi,h0,h1,n,c,cd,t=.006,**k): # ผ้าพันแขน (ตามแกนปลายแขน)
    ax=dw;reg=lambda X:np.maximum(h0-(X-E_)@ax,(X-E_)@ax-h1);wrapc(n,hl.arm,c,cd,(H_-.09).tolist(),(E_+.09).tolist(),t,reg=reg,wf=lambda V,F,q:B(len(V),**{'e'+q:1.}),**k)
def leatherband(n,o,ax,b,prof,c,seg=40,mod=None,sides=((1,'N'),(-1,'F'))): # ปลอกหนัง
    for s,q in sides:lathe(n+q,prof,A3(*o)*[s,1,1],A3(*ax)*[s,1,1],b+q,seg=seg,unit=False,col=c,uvs=1.2,**({'mod':mod} if mod else {}))
def fang(n,p,d,L,r,wf,c=IVO,cap=True): # เขี้ยวหุ้มปลอกทอง
    p=A3(*p);d=nz(A3(*d));Q=np.array([p+d*L*t+A3(0,0,1)*L*.22*np.sin(t*1.5)*t for t in np.linspace(0,1,9)]);S=[]
    for i in range(8):v,f=rod(Q[i],Q[i+1],r*(1-.95*(i/8)**1.4),r*(1-.95*((i+1)/8)**1.4),12,((0,1),(1,1)));S.append((v,f,c*(.75+.3*sm(-.6,.7,vn(v,f)[:,1]))[:,None]))
    if cap:v,f=rod(p-d*r*.9,p+d*r*.9,r*1.25,r*1.25,14,((0,.8),(.2,1.08),(.8,1.08),(1,.8)));S.append((v,f,glint(np.tile(GOLD,(len(v),1)),vn(v,f))))
    V,F,C=cat(S);put(n,V,F,wf(V),col=C,uvs=1.5)
def gourd(n,o,ax,k,c,wf): # น้ำเต้า
    pr=[(0,0),(.030,.002),(.046,.014),(.053,.034),(.049,.055),(.034,.070),(.022,.078),(.025,.086),(.032,.098),(.030,.112),(.018,.124),(.010,.130),(.010,.142),(.014,.146),(.013,.156),(0,.160)];lathe(n,[(r*k,(h-.08)*k) for r,h in pr],o,ax,'hips',seg=30,unit=False,col=c,uvs=1.3);hl.Q[-1]['W']=wf(hl.Q[-1]['V'])
def plaid(w,h,c,cd,ln,n=4,fr=90,lw=10): # ผ้าขาวม้า + ชายครุย
    im=np.zeros((h,w,3),np.uint8);im[:]=c;ov=im.astype(np.float32);p=w/n
    for i in range(n+1):x=int(i*p);ov[:,max(0,x-int(p*.22)):x+int(p*.22)]*=.72
    for y in range(0,h,int(p)):ov[max(0,y-int(p*.22)):y+int(p*.22)]*=.72
    im=ov.clip(0,255).astype(np.uint8);L=tuple(map(float,ln))
    for i in range(n):x=int((i+.5)*p);cv2.line(im,(x,0),(x,h),L,lw,cv2.LINE_AA)
    for y in range(int(p/2),h,int(p)):cv2.line(im,(0,y),(w,y),L,lw,cv2.LINE_AA)
    if fr:
        for x in range(0,w,16):cv2.rectangle(im,(x,h-fr),(x+16,h),tuple(map(float,(ln if x%32 else c)*(.8 if x%32 else .7))),-1)
        cv2.rectangle(im,(0,h-fr-14),(w,h-fr),tuple(map(float,cd)),-1)
    return cv2.GaussianBlur(im,(0,0),1.)
def knot(n,p,s,c,cd,wf,hgt=1.): # ปมผ้า
    p=A3(*p)
    def f(X):q=(X-p)/s;d=ell(q,A3(0,0,0),np.array([1.05,.85,.75]));a=np.arctan2(q[:,1],q[:,0]);r=np.hypot(q[:,0],q[:,1]);d=d-.10*np.sin(a*2+r*5.5)*sm(.1,.5,r);Y=np.c_[np.abs(q[:,0]),q[:,1:]];d=smin(d,ell(Y,A3(1.05,.22,-.15),np.array([.62,.46,.42])),.16);return d*s
    V,F=mesh(f,(p-s*2.2).tolist(),(p+s*2.2).tolist(),s*.10,2600);a=sm(-1,.8,vn(V,F)@nz(A3(-.2,.8,.5)));put(n,V,F,wf(V),col=mx(cd,c,a),uvs=1.3)

def curl(im,x,y,r,c,bg,sg=1): # เกลียวคลื่น
    g=lambda v:tuple(map(float,v));cv2.circle(im,(int(x),int(y)),int(r),g(c),-1,cv2.LINE_AA);cv2.circle(im,(int(x+sg*r*.06),int(y+r*.10)),int(r*.72),g(bg),-1,cv2.LINE_AA);t=np.linspace(0,1,60);a=np.pi*(-.1+2.3*t);q=r*(.62*(1-t)+.08);P=np.c_[x+sg*np.cos(a)*q,y+.08*r-np.sin(a)*q];cv2.polylines(im,[(P*16).astype(np.int32)],False,g(c),max(2,int(r*.17)),cv2.LINE_AA,4)
def waves(im,y,r,c,bg,n,sg=1,foam=True,lo=None): # แถวคลื่นเต็มความกว้าง
    h,w=im.shape[:2];g=lambda v:tuple(map(float,v));R=np.random.default_rng(5);p=w/n
    if lo is not None:cv2.rectangle(im,(0,int(y)),(w,h),g(lo),-1)
    for i in range(n+1):
        x=(i+.5)*p;k=1. if i%2 else .74
        for j in(-1,1):cv2.circle(im,(int(x+j*r*.95),int(y+r*.35)),int(r*.55*k),g(c),-1,cv2.LINE_AA);cv2.circle(im,(int(x+j*r*.95),int(y+r*.48)),int(r*.38*k),g(bg),-1,cv2.LINE_AA)
        curl(im,x,y,r*k,c,bg,sg)
        if foam:
            for _ in range(2):a=R.uniform(-1,1)*p*.42;cv2.circle(im,(int(x+a),int(y-r*R.uniform(1.15,1.8))),max(2,int(r*R.uniform(.07,.14))),g(c),-1,cv2.LINE_AA)
def gcuff(n,o,ax,b,r,h,k=8,gem=None,ge=None,col=None,sides=((1,'N'),(-1,'F')),t=.007): # กำไลทองกว้าง ขอบนูนสองข้าง สลักลาย
    for s,q in sides:
        O,X=A3(*o)*[s,1,1],nz(A3(*ax)*[s,1,1]);pr=[(r*.8,-h),(r+t*.5,-h),(r+t*1.35,-h*.86),(r+t*1.35,-h*.72),(r+t*.55,-h*.58),(r+t*.8,-h*.3),(r+t*.9,0),(r+t*.8,h*.3),(r+t*.55,h*.58),(r+t*1.35,h*.72),(r+t*1.35,h*.86),(r+t*.5,h),(r*.8,h)]
        lathe(n+q,pr,O,X,b+q,seg=52,unit=False,uvs=1.5,post=lambda p,n_,C,O=O,X=X:carve(p,C,O,X,-h*.56,h*.56,k))
        if gem is not None:
            d=nz(A3(*ge)*[s,1,1]);d=nz(d-X*(d@X));plaque(n+'g'+q,[(0,1.35*gem),(gem,0),(0,-1.35*gem),(-gem,0)],(O+d*(r+t*.5))/hl.KH*0+U_((O+d*(r+t*.6))[None])[0],d,X,2.4,1.3,both=False,sp=False,nt=900,gemr=(0,0,gem*.62,gem*.86),wf=lambda V,F=None,q=q:B(len(V),**{b+q:1.}))
def belt(n,y,w,t,f,wf=None,m=120,dz=0.): # เข็มขัดทองแนบเอว
    putstrap(n,[(.17*np.sin(a),y+dz*np.cos(a),bz+.14*np.cos(a)) for a in np.linspace(0,2*np.pi,13)[:-1]],f,w,t,wf or (lambda V,F:B(len(V),hips=1.)),True,m,.001)
def hloop(n,ct,f,w,t,off=.4,m=120,closed=True): # แถบทองแนบศีรษะ (หน่วยหัว)
    putstrap(n,[M_(A3(*p)[None])[0] for p in ct],mt(f),w*hl.KH,t*hl.KH,lambda V,F:B(len(V),hd=1.),closed,m,off*hl.KH)
def mirp(P):return [(-x,y,z) for x,y,z in P[::-1] if abs(x)>.01]+list(P)
__all__=['lk', 'locks', 'hdome', 'mkhair', 'mkbun', 'sole', 'shorts', 'basems', 'mkband', 'puff', 'bodyunit', 'facehead', 'bodybase', 'feet', 'sash', 'rope', 'frope', 'braid', 'wrapc', 'forearm', 'leatherband', 'fang', 'gourd', 'plaid', 'knot', 'curl', 'waves', 'gcuff','hloop','mirp', 'belt', 'fshell', 'FO0', 'BRN', 'MAR', 'MRD', 'NAV', 'NVD', 'TAN', 'LTH', 'LIN', 'IVO', 'wv', 'bw', 'wsk']+p4.__all__
