# หนุมาน: ปั้นหัวจริงทั้งหัวตามชีต (หน่วยในไฟล์ = พิกเซลชีต, แปลงเป็นเมตรด้วย KH) แกน X ขวา Y=211-py Z หน้า
import hbody as hb
from hbody import *
KH=.00702;HD0=J['hd']-A3(0,0,3*KH)
M_=lambda p:np.asarray(p,float)*KH+HD0;U_=lambda X:(X-HD0)/KH
mt=lambda f:(lambda X:f(U_(X))*KH) # sdf พิกเซล → เมตร
ab=lambda X:np.c_[np.abs(X[:,0]),X[:,1:]]
smax=lambda a,b,k:-smin(-a,-b,k)
def horn(X,P,r0,r1=.6,fl=1.,n=14): # ช่อผมโค้งปลายแหลม
    P=np.array(P,float);t=np.linspace(0,1,n)[:,None];Q=(1-t)**2*P[0]+2*t*(1-t)*P[1]+t*t*P[2];r=r0+(r1-r0)*t[:,0]**.85;d=None
    for i in range(n-1):e=cone(X,Q[i],Q[i+1],r[i],r[i+1]);d=e if d is None else smin(d,e,.10*r0+.1)
    return d
def polysd(P,x,y):
    P=np.array(P,float);d=np.full(len(x),1e9);s=np.ones(len(x));n=len(P);q=np.c_[x,y]
    for i in range(n):
        a,b=P[i],P[(i+1)%n];e=b-a;w=q-a;t=np.clip(w@e/(e@e),0,1);r=w-t[:,None]*e;d=np.minimum(d,(r**2).sum(1));c1=q[:,1]>=a[1];c2=q[:,1]<b[1];c3=e[0]*w[:,1]>e[1]*w[:,0];s=np.where((c1&c2&c3)|(~c1&~c2&~c3),-s,s)
    return s*np.sqrt(d)
def spl(P,n=90,closed=True):
    P=np.array(P,float);Q=np.vstack([P,P[:1]]) if closed else P;s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Q,axis=0),axis=1)**.7)];return CubicSpline(s,Q,bc_type='periodic' if closed else 'natural')(np.linspace(0,s[-1],n,endpoint=not closed))
# ---------- ใบหน้า
EC=A3(15.6,27.4,27.2);ER=11.0;EA=np.radians(17) # ลูกตา
def eye2(x,y): # ช่องตารูปอัลมอนด์ เฉียงขึ้นด้านหางตา ขอบบนตัดเฉียงแบบขึงขัง
    a=x-EC[0]-.7;b=y-EC[1]+.2;u=a*np.cos(EA)+b*np.sin(EA);v=-a*np.sin(EA)+b*np.cos(EA)
    up=np.hypot(u+1.0,v+11.6)-17.0;lo=np.hypot(u-.6,v-8.0)-13.7;return smax(up,lo,1.0),u,v
MT=14.2;MW=16.;MH=10.4
mh=lambda x:MH*np.clip(1-(x/MW)**2,0,1)**.62
def mouth2(x,y):
    ax=np.abs(x);top=MT+.9*np.exp(-((ax-10)/4.)**2)-.6*np.exp(-(ax/3.5)**2);return polysd(MP,ax,y-(top-MT)*np.clip((y-MT+4)/4,0,1))
_t=np.linspace(0,1,15);_x=MW*np.sin(_t*np.pi/2);MP=np.r_[np.c_[_x,MT-mh(_x)],np.c_[-_x[1:-1],MT-mh(_x[1:-1])][::-1]][:]
MP=np.r_[np.c_[-_x[::-1],MT-mh(_x[::-1])],np.c_[_x[1:],MT-mh(_x[1:])]]
def face0(X):
    Y=ab(X);d=ell(Y,A3(0,31,1),np.array([35.5,35,40.]))
    d=smin(d,ell(Y,A3(0,13.5,20),np.array([23.5,15.5,27.])),9) # ปากยื่น
    d=smin(d,ell(Y,A3(20.5,16.0,19.5),np.array([13.0,12.0,14.5])),6) # แก้ม
    d=smin(d,ell(Y,A3(0,3.8,26.5),np.array([14.5,7.0,14.5])),5) # คาง
    d=smax(d,-ell(Y,EC+[.6,1.0,15.5],np.array([13.5,9.5,8.2])),5.) # เบ้าตาบุ๋ม
    d=smin(d,np.linalg.norm(Y-EC,axis=1)-ER-1.75,2.2) # หนังตาหุ้มลูกตา
    d=smin(d,cone(Y,A3(0,36,37.5),A3(0,23,45.),2.7,3.4),4.5) # ดั้ง
    d=smin(d,ell(Y,A3(0,20.6,47.6),np.array([4.6,3.5,4.6])),1.8);d=smin(d,ell(Y,A3(4.1,19.6,46.0),np.array([2.7,2.5,3.5])),1.3) # ปลายจมูก ปีกจมูก
    d=smin(d,ell(Y,A3(0,15.9,44.2),np.array([11.5,3.6,5.2])),2.6) # ริมฝีปากบนอูม
    return d
def brow(X):
    Y=ab(X);d=horn(Y,[(6.2,34.6,41.2),(14.5,41.6,43.0),(29.5,45.0,27.5)],4.9,1.5,n=14);return d
def tufts(X):
    Y=ab(X);d=None
    for P,r in(([(27,16,12),(34,10,11),(41.5,8.5,5)],6.6),([(24,9,14),(31,2.5,13),(37.5,.5,8)],6.0),([(20,4,15),(25,-3,15),(30,-6.0,11)],5.2)):
        e=horn(Y,P,r,.7);d=e if d is None else smin(d,e,1.2)
    return d
def face(X):
    Y=ab(X);d=face0(X);d=smin(d,tufts(X),3.2);d=smin(d,brow(X),1.5)
    e,u,v=eye2(Y[:,0],Y[:,1]);fr=Y[:,2]>EC[2]-4
    d=d-1.15*np.exp(-((e-1.5)/1.35)**2)*fr # ขอบเปลือกตาอูม
    s=np.linalg.norm(Y-EC,axis=1);d=smax(d,-np.maximum(e-.42*np.clip(s-2.2-ER,0,6),EC[2]-3-Y[:,2]),1.1);d=np.maximum(d,-(s-ER-.10)) if 0 else d
    m=mouth2(X[:,0],X[:,1]);d=d-.6*np.exp(-((m-1.3)/1.3)**2)*(Y[:,2]>18) # ริมฝีปาก
    cav=smax(m-1.6*sm(44,34,Y[:,2]),ell(X,A3(0,9.5,24),np.array([24,16,24.5]))-6,2.);cav=np.maximum(cav,14-X[:,2]);d=smax(d,-cav,1.5)
    d=smax(d,-ell(Y,A3(2.9,18.3,50.2),np.array([1.45,1.15,2.8])),.7) # รูจมูก
    return d
# ---------- หู
EU=nz(A3(.80,0,-.60));EN=nz(A3(.60,0,.80));E0=A3(31.5,0,9.);EP=spl([(-2,37.5),(8,41.0),(19,42.6),(32.5,45.5),(33.4,44.0),(29.5,34),(24.5,24),(17,15.5),(8,10.5),(-1,11.5),(-3,24)],56)
def ear(X):
    Y=ab(X);r=Y-E0;u=r@EU;n=r@EN-.012*(u-10)**2+.002*(Y[:,1]-26)**2;d2=polysd(EP,u,Y[:,1]);i=np.clip(-d2,0,20)
    fr=1.5+1.9*np.exp(-((i-2.0)/1.7)**2)-4.8*sm(2.8,8.5,i)*sm(-3,9,u);fr+=2.2*np.exp(-((np.hypot((u-9)/1.15,Y[:,1]-25)-6.0)/1.5)**2)*sm(0,7,Y[:,1]-u*.1-15)*sm(17,12,u) # สันในใบหู
    fr+=2.2*np.exp(-((u-2.5)/4.)**2-((Y[:,1]-24)/4.5)**2);bk=-2.0-5.2*sm(1,9,i);return smax(smax(d2,(n-fr)*.75,1.3),(bk-n)*.8,1.6)
# ---------- ผม
FO=spl([(0,37),(9,45.5),(18.5,50.5),(28,47),(33.5,36),(34,24),(31,12),(24,0),(0,-9)],26,False);FO=np.r_[FO,np.c_[-FO[1:-1,0],FO[1:-1,1]][::-1]]
SP=[([(0,56,22),(0,78,27),(0,91,8)],11,1),([(8,56,20),(13,74,23),(14,85,8)],10,2),([(20,53,14),(28,66,15),(30,76,2)],10,2),([(0,60,14),(0,84,14),(0,98,-12)],18,1),([(15,58,8),(20,80,6),(23,92,-9)],16.5,2),([(28,48,2),(38,60,1),(43,75,-11)],14.5,2),([(0,62,-14),(0,66,-55),(0,86,-49)],17,1),([(15,56,-14),(27,57,-46),(27,74,-46)],15,2),([(27,52,-10),(41,50,-28),(42.5,63,-35)],12,2),([(26,20,-10),(36,18,-28),(33,3,-33)],13.5,2),([(9,22,-20),(13,14,-41),(11,-2,-36)],16,2)]
def hair(X):
    Y=ab(X);d=ell(Y,A3(0,41,-7),np.array([38.5,36,38.]))
    for P,r,_ in SP:d=smin(d,horn(Y if _==2 else X,P,r,.5,n=14),3.8)
    a=np.arctan2(X[:,0],np.hypot(96-X[:,1],.55*(X[:,2]-4)));d=d-(1.35*(np.sqrt(np.sin(a*11)**2+.30)-.85))*sm(6,-1,d)*sm(4,20,np.abs(X[:,0])+np.abs(X[:,1]-90)*.6)
    d=smin(d,1e3+d,1) if 0 else d
    f=polysd(FO,X[:,0],X[:,1]);d=smax(d,-np.maximum(f,2-X[:,2]),2.);return d
allh=lambda X:np.minimum(np.minimum(face(X),ear(X)),hair(X))
def aoh(V,N,f=None,lo=.42):
    f=f or allh
    P=U_(V);a=np.zeros(len(P))
    for h,w in((1.2,.24),(3,.28),(6.5,.28),(12,.20)):a+=w*np.clip(f(P+N*h)/h,0,1)
    return lo+(1-lo)*np.clip(a*1.08,0,1)
def sma(a,F,it=5): # เกลี่ยเงาให้เนียน
    from scipy.sparse import coo_matrix
    n=len(a);E=np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);A=coo_matrix((np.ones(2*len(E)),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),(n,n)).tocsr();d=np.asarray(A.sum(1)).ravel()+1
    for _ in range(it):a=(A@a+a)/d
    return a
CR=1.9;LIFT=0.;JP=A3(0,17,3) # แกนขากรรไกร
def jaw(p):
    x,y,z=p.T;y=y-LIFT*np.minimum(np.abs(x),MW)**2;h=mh(x)+CR*sm(.5*MW,.8*MW,np.abs(x))*sm(1.03*MW,.93*MW,np.abs(x));w=(1-np.clip(np.abs(x)/22,0,1)**2)**1.2;w=np.where(np.abs(x)<MW,np.maximum(h/MH,w*sm(0,1,np.abs(x)/MW)*0),0);w=np.maximum(w,.55*sm(23,9,np.abs(x))*sm(6,0,y))
    t=sm(MT-.2,MT-np.maximum(h,2.5)+.4,y);return np.minimum(1,w*np.clip(41/(np.clip(z,18,60)-3),.8,1.6)*t)*sm(8,20,z)*(1-.38*sm(3,-5,y))
HB=BI['hd'];JB,LN,LF,GN,GF=28,29,30,31,32
def whead(V):
    w=jaw(U_(V));W=np.zeros((len(V),NBH));W[:,HB]=1-w;W[:,JB]=w;return W
NBH=33;Q=[]
def putp(n,V,F,W=None,b=None,**k):
    if W is None:W=np.zeros((len(V),NBH));W[:,HB if b is None else b]=1
    Q.append(dict(name=n,V=np.array(V,float),F=np.array(F,int),W=W,k=k))
bb=lambda a,b:(tuple(M_(a)),tuple(M_(b)))
# สีหน้า
WH=A3(230,234,246);SHD=A3(168,160,206);PK=A3(186,190,248);RP=A3(74,64,222);LINE=A3(26,18,34);LIP=A3(150,142,232)
def facepost(V,F):
    def f(p,n,C):
        P=U_(p);x=np.abs(P[:,0]);y=P[:,1];z=P[:,2];fr=sm(10,18,z);e,u,v=eye2(x,y);s=C/255.
        def put(C,c,m):m=np.clip(m,0,1)[:,None];return C*(1-m)+c*s*1.02*m
        br=sm(1.6,-.4,brow(P));sf=face0(P)
        C=put(C,PK,fr*.55*np.exp(-((x-18)/9)**2-((y-15)/6)**2)) # แก้มอมชมพู
        C=put(C,PK,fr*.55*sm(4,1,mouth2(P[:,0],y)-1.2)*(1-br))
        # แต้มแดงรอบตา: ใต้คิ้ว + หางตา + ขีดกลางหน้าผาก
        C=put(C,RP,fr*.86*sm(4.6,2.2,e)*sm(-1.0,2.2,v+.12*u)*(1-br));C=put(C,RP,fr*.8*sm(1.5,.4,np.abs(v-1.2-.16*(u-8)))*sm(7,9,u)*sm(15.5,11.5,u)*(1-br))
        C=put(C,RP,fr*.72*sm(1.5,.5,np.abs(x-2.5-.32*(y-36)))*sm(33.5,36,y)*sm(47,42,y)*(1-br))
        C=put(C,RP,fr*.42*np.exp(-((x-7.5)/3.2)**2-((y-30)/4.5)**2)*(1-br)) # แดงหัวตา
        for cx,cy,L,b in((24.5,17.6,5.2,.06),(23.5,14.6,3.9,.07)):a=x-cx;C=put(C,RP,fr*.85*sm(1.15,.45,np.abs(y-cy-.35*a+b*a*a))*sm(L,L-1.6,np.abs(a)))
        C=put(C,LIP,fr*.7*sm(1.9,.7,mouth2(P[:,0],y))) # ริมฝีปาก
        ns=np.minimum(ell(np.c_[x,y,z],A3(0,20.6,47.6),np.array([4.6,3.5,4.6])),ell(np.c_[x,y,z],A3(4.1,19.6,46.0),np.array([2.7,2.5,3.5])));C=put(C,A3(120,112,236),.9*sm(1.0,-.1,ns)*sm(23.8,21.4,y))
        C=mx(C,A3(36,20,90),sm(.7,-.3,ell(np.c_[x,y,z],A3(2.9,18.3,50.2),np.array([1.45,1.15,2.8]))))
        dw=1-sm(4.2,2.4,np.linalg.norm(np.c_[x,y,z]-EC,axis=1)-ER);C=mx(C,LINE,fr*(1-dw)*(sm(1.25,.45,e)*sm(-1.8,.6,v)+.75*sm(.7,.1,e)*sm(.6,-1.8,v)).clip(0,1)) # ขอบตา
        C=mx(C,LINE,fr*sm(1.0,.3,np.abs(v-.3-.13*(u-8)))*sm(8,9.2,u)*sm(12.8,10.5,u))
        inn=sm(-.9,-2.4,sf)*(mouth2(P[:,0],y)<2.6)*(z>10)*(y<20);dp=sm(40,24,z);C=mx(C,mx(A3(70,52,176),A3(26,12,66),dp),inn);return C
    return f
MS=[(face,(-45,-9,-34),(45,68,56),.66,25000),(ear,(-62,6,-24),(62,50,22),.62,7500),(hair,(-46,-6,-58),(46,94,46),.9,17000)]
import subprocess,hashlib,os,sys # ปั้น 3 ชิ้นใหญ่แยกโปรเซส เก็บผลไว้ใช้ซ้ำถ้ารูปทรงไม่เปลี่ยน
_s=open('../rm/hhead.py').read();_h=lambda i:'../rm/_m%d_%s.npz'%(i,hashlib.md5(_s[:_s.index('# สีหน้า')].encode()).hexdigest()[:10])
if 'HP' in os.environ:
    i=int(os.environ['HP']);f,a,b,st,n=MS[i];V,F=mesh(mt(f),*bb(a,b),st*KH,n);np.savez(_h(i),V=V,F=F);sys.exit()
_p=[subprocess.Popen([sys.executable,'../rm/hhead.py'],env=dict(os.environ,HP=str(i),OPENBLAS_NUM_THREADS='1',OMP_NUM_THREADS='1')) for i in range(3) if not os.path.exists(_h(i))]
for q in _p:q.wait()
M3=[(lambda z:(z['V'],z['F']))(np.load(_h(i))) for i in range(3)]
V,F=M3[0];N=vn(V,F);a=sma(aoh(V,N),F);P_=U_(V)
W=whead(V);W=np.maximum(wsm(W,F,1),0);kp=(P_[:,2]>-20)|(P_[:,1]<8);F=F[kp[F].any(1)];u_=np.unique(F);ix=-np.ones(len(V),int);ix[u_]=np.arange(len(u_));V,W,a,F=V[u_],W[u_],a[u_],ix[F]
putp('face',V,F,W,col=mx(SHD,WH,a),post=facepost(V,F),uvs=2.0)
V,F=M3[1];N=vn(V,F);a=sma(aoh(V,N,lo=.35),F);P_=ab(U_(V));r=P_-E0;u=r@EU;i=np.clip(-polysd(EP,u,P_[:,1]),0,20);Nn=N*np.c_[np.sign(V[:,0]),np.ones((len(V),2))];ins=sm(1.6,4.2,i)*sm(-.1,.35,Nn@EN)
c=mx(SHD,WH,a);c=mx(c,mx(A3(96,82,214),A3(172,172,250),a),ins);c=mx(c,PK*.98,.6*(1-ins)*sm(.3,-.3,Nn@EN)*sm(4,14,i));putp('ear',V,F,col=c,uvs=1.3)
V,F=M3[2];N=vn(V,F);a=sma(aoh(V,N,lo=.5),F);P_=U_(V);a=a*(.86+.14*sm(5,45,P_[:,1]));an=np.arctan2(P_[:,0],np.hypot(96-P_[:,1],.55*(P_[:,2]-4)));a*=.95+.05*np.cos(an*30)
putp('hair',V,F,col=mx(A3(158,150,184),A3(238,238,246),a),uvs=.9)
# ---------- ลูกตา เปลือกตา
def sph(c,r,nu=48,nv=28,cap=np.pi):
    V=[c+r*A3(0,0,1)];F=[]
    for j in range(1,nv+1):
        t=cap*j/nv
        for i in range(nu):f=2*np.pi*i/nu;V.append(c+r*A3(np.sin(t)*np.cos(f),np.sin(t)*np.sin(f),np.cos(t)))
    for i in range(nu):F.append((0,1+i,1+(i+1)%nu))
    for j in range(nv-1):
        for i in range(nu):a=1+j*nu+i;b=1+j*nu+(i+1)%nu;F+=[(a,a+nu,b),(b,a+nu,b+nu)]
    return np.array(V),np.array(F)
GZ=A3(-.10,-.02,1) # มองเข้าหากลางเล็กน้อย
for s,gb,lb,nm in((-1,GN,LN,'N'),(1,GF,LF,'F')):
    c=EC*[s,1,1];V,F=sph(c,ER,44,26,2.0);g=nz(GZ*[s,1,1]+A3(-s*.0,0,0))
    def irpost(p,n,C,c=c,g=g,s=s):
        d=nz(U_(p)-c);e1=nz(np.cross([0,1,0],g));e2=np.cross(g,e1);x=d@e1*ER;y=d@e2*ER;x=np.where(d@g>0,x,99);r=np.hypot(x,y*.96);th=np.arctan2(y,x)
        up=eye2(np.abs(U_(p)[:,0]),U_(p)[:,1]);w=mx(A3(250,248,250),A3(176,160,196),sm(-2.8,.2,up[0])*.8+.25*sm(0,4,up[2]));R=6.9
        ir=mx(A3(24,72,156),A3(6,10,26),sm(-4.2,.2,y));ir=ir*(.90+.10*np.cos(th*26))[:,None];ir=mx(ir,A3(70,160,240),.65*np.exp(-((y+3.0)/1.5)**2)*sm(4.9,3.6,r));ir=mx(ir,A3(10,8,20),sm(R-1.1,R-.2,r));o=mx(w,ir,sm(R+.18,R-.18,r));o=mx(o,A3(8,6,12),sm(3.9,3.5,r))
        o=mx(o,A3(255,255,255),sm(1.65,1.3,np.hypot(x+1.7,y-2.1)));return mx(o,A3(250,250,255),.9*sm(.9,.6,np.hypot(x-1.9,y+2.0)))
    putp('eye'+nm,M_(V),F,b=gb,col=A3(250,248,250),post=irpost,uvs=3.2)
    # เปลือกตาบน: เปลือกทรงกลม พับเก็บใต้คิ้ว หมุนลงมาปิด
    r=ER+.75;nu,nv=26,14;V=[];hh=[]
    for k,rr in((0,r),(1,r-.5)):
        for j in range(nv):
            for i in range(nu):
                az=(i/(nu-1)*2-1)*1.32;el=-.52+(j/(nv-1))*1.45;V.append(c+rr*A3(np.sin(az)*np.cos(el),np.sin(el),np.cos(az)*np.cos(el)));hh.append((az,el))
    F=[];o=nu*nv
    for j in range(nv-1):
        for i in range(nu-1):a=j*nu+i;b=a+1;d=a+nu;e=d+1;F+=[(a,b,d),(b,e,d),(a+o,d+o,b+o),(b+o,d+o,e+o)]
    for i in range(nu-1):F+=[(i,i+o,i+1),(i+1,i+o,i+1+o)]
    V=np.array(V);hh=np.array(hh);e=hh[:,1];cc=mx(PK*.97,WH*.97,sm(-.3,.5,e));cc=mx(cc,LINE,sm(-.36,-.44,e))
    up=np.radians(78);R=np.array([[1,0,0],[0,np.cos(up),np.sin(up)],[0,-np.sin(up),np.cos(up)]]);V=(V-c)@R.T+c # พักไว้ด้านบน
    putp('lid'+nm,M_(V),F,b=lb,col=cc,uvs=1.6)
# ---------- ฟัน ลิ้น
lipz=lambda x:43.0-.052*x*x
def tooth(x,y0,l,w,d,up,zoff=0.):
    V,F=sph(A3(0,0,0),1.,14,10);t=np.clip(-V[:,1],0,1);V=V*[w,l,d];V[:,0]*=1-.55*np.clip(-V[:,1]/l,0,1)**1.5*(l>2.6);V[:,2]*=1-.5*np.clip(-V[:,1]/l,0,1)*(l>2.6)
    if up:V[:,1]*=-1;F=F[:,::-1]
    an=-np.arctan(-.104*x);V=np.c_[V[:,0]*np.cos(an)+V[:,2]*np.sin(an)*-1*-1,V[:,1],-V[:,0]*np.sin(an)+V[:,2]*np.cos(an)];return V+A3(x,y0,lipz(x)+zoff),F
TV=[];TF=[];n0=0
for x,l,w in[(-9.4,4.6,1.75),(9.4,4.6,1.75)]+[(q,1.45,1.5) for q in(-6.4,-3.9,-1.3,1.3,3.9,6.4)]:V,F=tooth(x,MT-.4,l,w,1.3,False);TV.append(V);TF.append(F+n0);n0+=len(V)
V=np.vstack(TV);c=mx(A3(176,186,214),A3(250,253,255),sm(MT+1.,MT-2.4,V[:,1]));putp('teethU',M_(V),np.vstack(TF),col=c,uvs=1.6)
TV=[];TF=[];n0=0
for x,l,w in[(-8.2,3.3,1.45),(8.2,3.3,1.45)]:V,F=tooth(x,MT-mh(np.array([x]))[0]+.9,l,w,1.15,True,-1.2);TV.append(V);TF.append(F+n0);n0+=len(V)
V=np.vstack(TV);W=np.zeros((len(V),NBH));w=mh(V[:,0])/MH;W[:,JB]=w;W[:,HB]=1-w;putp('teethL',M_(V),np.vstack(TF),W,col=mx(A3(176,186,214),A3(250,253,255),sm(4,7,V[:,1])),uvs=1.6)
V,F=sph(A3(0,0,0),1.,40,28);V=V*[9.6,3.6,12.5];V[:,1]-=1.1*np.exp(-(V[:,0]/1.6)**2)*(V[:,1]>0)*sm(12,4,V[:,2]);V[:,1]+=.012*V[:,0]**2;V=V+A3(0,6.6,28.2);W=np.zeros((len(V),NBH));W[:,JB]=.85;W[:,HB]=.15;putp('tongue',M_(V),F,W,col=mx(A3(84,70,196),A3(138,130,250),sm(26,40,V[:,2])*.7+.3*sm(5,10,V[:,1])),uvs=1.5)
# ---------- มงกุฎทอง
sk0=lambda X:smin(ell(X,A3(0,31,1),np.array([35.5,35,40.])),ell(ab(X),A3(0,41,-7),np.array([38.5,36,38.])),3.);skm=mt(sk0);skb=mt(lambda X:ell(ab(X),A3(0,41,-7),np.array([39.5,37,40.5])))
def band(n,P,w,t,off,m=100,skm=skm):
    V,F,q,C,G,L=strap([M_(p) for p in P],skm,w*KH,t*KH,False,m,off*KH);tr=cKDTree(C);N=vn(V,F)
    def uv(p):d,i=tr.query(p);r=p-C[i];T=nz(np.roll(C,-1,0)-np.roll(C,1,0));return np.einsum('ij,ij->i',r,G[i])/(w*KH),(L[i]+np.einsum('ij,ij->i',r,T[i]))/(w*KH*2.6),0
    putp(n,V,F,col=glint(goldcol(q[:,0],0),N),post=goldpost(uv),uvs=1.6)
pp=[(0,39,42),(8.5,46.5,40),(18.5,52.,32),(28.5,48,22),(34.5,37,14),(36,24,13),(33.,13,15)]
band('crown',[(-x,y,z) for x,y,z in pp[::-1]]+pp[1:],3.6,3.6,.2,150)
bp=[(35,44,15),(39,43,-4),(34,45,-28),(17,47,-44),(0,36,-50)]
band('crownB',[(-x,y,z) for x,y,z in bp]+bp[::-1][1:],3.4,3.8,1.0,130,skb)
GEMC=[A3(44,24,214),A3(72,48,246)]
def plaque(n,poly,c,nr,up,hgt,bev,cols=None,curv=0.,both=True,gemr=None,holes=(),sp=True,b=None,nt=2400,wf=None): # แผ่นทองนูนขอบคม + ร่อง/อัญมณี
    P=spl(poly,64) if sp else np.array(poly,float);lo,hi=P.min(0)-2,P.max(0)+2;nr=nz(np.array(nr,float));up=np.array(up,float);v_=nz(up-nr*(up@nr));u_=np.cross(v_,nr)
    def f2(q):d=polysd(P,q[:,0],q[:,1]);return d
    def f(X):
        q=X-c;x,y,z=q@u_,q@v_,q@nr;z=z+curv*x*x;d=f2(np.c_[x,y]);i=np.clip(-d,0,99);h=hgt*(1-np.clip(1-i/bev,0,1)**2)**.5;h=h-.85*np.exp(-((i-bev*1.25)/.55)**2)
        for hx,hy,hr in holes:k=np.hypot(x-hx,y-hy);h=h-1.3*np.exp(-((k-hr)/.6)**2)+.9*sm(hr,0,k)
        if gemr is not None:
            g=(np.abs(x-gemr[0])/gemr[2]+np.abs(y-gemr[1])/gemr[3]);h=np.where(g<1.02,hgt-.6+3.0*np.clip(1.02-g,0,.42)/.42,h)
        return smax(smax(d,(z-h)*.7,.6),-z-1.2,.5)
    KH_,HD_=KH,np.array(HD0);r=max(np.abs(P).max()+3,8);V,F=mesh(mt(f),tuple(M_(np.array(c)-r)),tuple(M_(np.array(c)+r)),.42*KH*(1.3 if r>16 else 1),nt);N=vn(V,F);q=U_(V)-c;x,y=q@u_,q@v_;d=f2(np.c_[x,y])
    def post(p,n_,C):
        q=(p-HD_)/KH_-c;x,y=q@u_,q@v_;i=-f2(np.c_[x,y]);C=mx(C,GDK*.7,.8*np.exp(-((i-bev*1.25)/.6)**2))
        for hx,hy,hr in holes:C=mx(C,GDK*.7,.8*np.exp(-((np.hypot(x-hx,y-hy)-hr)/.6)**2))
        if gemr is not None:
            gx,gy=(x-gemr[0])/gemr[2],(y-gemr[1])/gemr[3];g=np.abs(gx)+np.abs(gy);k=np.where(gy>0,np.where(gx<0,1.25,1.0),np.where(gx<0,.88,.68));R=GEMC[0]*k[:,None];R=np.where((g<.60)[:,None],GEMC[1]*1.0,R);R=mx(R,A3(235,225,255),sm(.22,.10,np.hypot(gx+.12,(gy-.30)*1.2)));C=mx(C,GDK*.55,sm(1.16,1.06,g));C=mx(C,R,sm(1.03,.98,g))
        return C
    for s in((1,-1) if both else (1,)):
        VV=V.copy();FF=F
        if s<0:P2=U_(V);P2[:,0]*=-1;VV=M_(P2);FF=F[:,::-1]
        put_=(lambda g:lambda p,n_,C,s=s:g(p*[s,1,1],n_,C))(post);putp(n+('F' if s>0 else 'N'),VV,FF,None if wf is None else wf(VV),b if np.ndim(b)==0 else b[0 if s>0 else 1],col=glint(np.tile(GOLD,(len(VV),1)),vn(VV,FF)),post=put_,uvs=1.7)
dia=lambda w,t,b:[(0,t),(.6,t*.86),(w*.52,t*.30),(w,0),(w*.52,-b*.42),(.5,-b*.93),(0,-b),(-.5,-b*.93),(-w*.52,-b*.42),(-w,0),(-w*.52,t*.30),(-.6,t*.86)]
plaque('gemF',dia(9.4,18.5,14.5),A3(0,51.5,42.0),(0,.42,1),(0,1,0),2.6,2.0,both=False,gemr=(0,-.4,6.0,8.6),curv=.02)
wing=[(0,-4),(5,-3.4),(10,0),(12.5,5.5),(14.2,11),(8.8,8.2),(6.4,4.4),(2.2,2.2)]
plaque('wing',wing,A3(6.5,49.,40.5),(.28,.42,1),(0,1,0),2.2,1.7,curv=.012)
leaf=[(-6.5,-6),(0,-8),(6.5,-5.5),(8.3,1),(5.2,7),(1.6,12),(.4,18.5),(-1.8,12.5),(-6.6,7.5),(-8.6,1)]
plaque('leafS',leaf,A3(37.8,51.0,14.0),(.93,.30,.42),(0,1,-.12),2.6,2.0,holes=((0,0,3.6),),curv=.01)
curl=[(-5.6,-1),(-3.4,-6.6),(2.6,-7.4),(6.6,-3.0),(5.6,2.4),(6.0,9),(9.8,18.5),(2.6,13.5),(-2.2,7.0)]
plaque('curl',curl,A3(35.2,19.5,14.5),(.90,-.05,.52),(0,1,0),2.8,2.0,holes=((.4,-1.6,3.0),),curv=.008)
plaque('gemB',dia(10,19,15),A3(0,47,-49.),(0,.22,-1),(0,1,0),2.6,2.1,both=False,holes=(),curv=.015)
plaque('wingB',wing,A3(7,46.5,-45.5),(.35,.25,-1),(0,1,0),2.2,1.7,curv=.012) if 0 else None
RIG=dict(b=[M_(JP).tolist()]+[M_(EC*[s,1,1]).tolist() for s in(-1,1)]*2,up=78.,cl=float(np.degrees(np.arctan2(MH-.2,42.)))*1.16)
