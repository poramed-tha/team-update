import sys;sys.path.insert(0,'../rm')
import human as H;from human import *
# ขุนแผน: โซ่ หน้า 19-20 ผ้าพาดหลัง 21-23 (กลไก 24-28)
PR=dict(H.PROF);PR['w']=[(y,w*(1-.09*np.exp(-((y-4)/9.)**2))) for y,w in H.PROF['w']] # กรามเรียวคม
H.setup(NB=29,prof=PR,EC=A3(8.,25.2,21.5),gz=(15.2,24.4),eye=[(24.8,28.6),(21.6,29.4),(17,28.4),(12,26.4),(8.8,24.4),(8.4,22.8),(10.4,20.6),(14.5,19.4),(19.2,20.2),(23.0,23.6)],EL=(20.6,.24),TL=((22.4,29.0),(26.0,29.6),(29.6,31.4)),MT=8.9,MW=8.4,MH=4.2,LIFT=.020)
b0=H.hface0
def pf0(X): # สันจมูกโด่งคม โหนกแก้มชัด คางเหลี่ยม
    Y=ab(X);d=b0(X);d=smin(d,cone(Y,A3(0,28,39.4),A3(0,17.6,42.6),1.0,1.7),3.);return smin(d,ell(Y,A3(2.4,15.6,40.4),np.array([1.9,1.6,2.3])),1.6)
H.hface0=pf0;hface_=H.hface;hface=lambda X:hface_(X,pf0)
hl.mouth2=lambda x,y:H.hmouth(x,y-.095*np.asarray(x)-.0052*np.clip(x,0,9)**2) # ยิ้มมุมปากข้างเดียว
SK=A3(146,190,246);SD=A3(84,120,204);HC=A3(34,30,42);HL_=A3(84,74,100)
FO=spl([(0,52),(6,57),(13,58),(20,53),(26,42),(28.6,29),(29.4,14),(26,0),(18,-10),(0,-14)],30,False);FO=np.r_[FO,np.c_[-FO[1:-1,0],FO[1:-1,1]][::-1]]
HF_=[([(2,74,38),(17,74,46),(27.5,50,37)],9.4,2),([(5,82,30),(38,82,36),(43.5,40,20)],12.0,2),([(14,86,14),(47,80,12),(50,46,1)],11.5,2),([(31,50,18),(33.4,32,18),(30.0,13,18.5)],4.8,2),([(33,60,2),(42,50,-16),(52,55,-36)],8.6,2),([(33,43,-10),(41,32,-26),(50,37,-46)],8.0,2),
 ([(14,28,-34),(18,8,-43),(26,0,-46)],9.6,2),([(4,26,-40),(6,8,-48),(3,-4,-47)],9.6,2),([(25,32,-26),(32,14,-32),(38,10,-37)],7.6,2),([(6,84,26),(17,107,38),(32,90,44)],5.2,1),([(20,72,36),(37,70,44),(43,53,37)],5.6,-1)]
def lk(X,P,r0,r1=.5,n=16,p=2.1): # ช่อผมหนา เรียวเฉพาะปลาย
    P=np.array(P,float);t=np.linspace(0,1,n)[:,None];Q=(1-t)**2*P[0]+2*t*(1-t)*P[1]+t*t*P[2];r=r0+(r1-r0)*t[:,0]**p;d=None
    for i in range(n-1):e=cone(X,Q[i],Q[i+1],r[i],r[i+1]);d=e if d is None else smin(d,e,.10*r0+.1)
    return d
def locks(X,d,L,k=2.5):
    Y=ab(X);g=np.arctan2(X[:,1]-60,X[:,2])
    for P,r,b in L:d=smin(d,lk(Y if b==2 else X*[b,1,1],P,r),k)
    return d
def hdome(X):d=ell(X,A3(0,50,-6),np.array([37,43,46.]));d=smin(d,ell(X,A3(0,24,-19),np.array([31.5,23,27])),7);return smin(d,ell(X,A3(0,60,18),np.array([30,20,26])),8)
def hair(X):
    Y=ab(X);d=hdome(X);d=d-groove(X,1.5,9,(0,96,-20))*sm(6,-1,d);d=smax(d,-np.maximum(polysd(FO,X[:,0],X[:,1]),6-X[:,2]),1.8);d=locks(X,d,HF_,2.6);return smax(d,-(hear(X)-1.2),1.)
BC=A3(0,107,-37)
def bun(X):
    q=X-BC;d=np.linalg.norm(q/A3(1.02,1.0,1.06),axis=1)-20.5;d=smin(d,cone(X,A3(0,84,-20),A3(0,97,-31),14.5,14),5);t=np.arctan2(q[:,0],np.hypot(q[:,1],q[:,2]));w=np.arctan2(q[:,1],q[:,2]);d=d-1.3*(np.sqrt(np.sin(t*5+.5*np.sin(w))**2+.3)-.85)
    for P,r in(([(4,116,-48),(22,112,-66),(34,100,-62)],6),([(-6,112,-52),(-16,100,-68),(-30,102,-72)],5),([(8,122,-34),(20,134,-38),(32,130,-46)],4.4),([(-8,122,-38),(-20,130,-44),(-28,124,-52)],3.8)):d=smin(d,lk(X,P,r),3.)
    return d
brow=browf([(4.4,28.0),(11,32.4),(19,36.6),(26.5,37.4)],2.35,f0=pf0,t=1.3)
hl.allsdf=lambda X:np.minimum(np.minimum(skin(X),pants(X)),leg(mir(X)));hl.allh=lambda X:np.minimum(np.minimum(hface(X),hair(X)),bun(X))
def sole(X):
    Y=mir(X);p=Y-np.array([F_[0],0,F_[2]]);f=p@fd;s=p@fs;y=p[:,1];q=np.c_[f,y*0,s];d=np.minimum(cone(q,A3(-.036,0,0),A3(.110,0,0),.046,.064),9);return smax(d,np.maximum(y-.017,-y),.004)
MS=dict(face=(mt(hface),*bb((-49,-8,-36),(49,86,46)),.52*hl.KH,20000),hair=(mt(hair),*bb((-62,-16,-60),(62,112,54)),.85*hl.KH,17000),bun=(mt(bun),*bb((-40,64,-80),(42,142,4)),.8*hl.KH,6000),brow=(mt(brow),*bb((-33,20,12),(33,44,46)),.45*hl.KH,2600),
 body=(skin,(-.47,.55,-.16),(.47,1.13,.17),.0085,13000),pants=(pants,(-.29,.25,-.16),(.29,.72,.18),.009,7000),leg=(leg,(-.30,-.005,-.10),(-.05,.36,.20),.0050,8000),sole=(sole,(-.30,-.005,-.12),(-.05,.03,.22),.0045,1500))
M=meshes(MS,'#CUT','../rm/phaen3.py')
#CUT
from p4 import *
BRN=A3(38,54,84);MAR=A3(46,28,140);MRD=A3(26,14,78);NAV=A3(116,66,50);NVD=A3(62,32,24);TAN=A3(96,150,206)
UN=np.zeros((600,300),np.uint8);t_=np.linspace(0,1,120);[cv2.polylines(UN,[(np.array(P)*8).astype(np.int32)],False,255,w,cv2.LINE_AA,3) for P,w in((np.c_[150+62*(1-t_*.86)*np.cos(t_*13.5-1.6),460+58*(1-t_*.86)*np.sin(t_*13.5-1.6)],36),(np.c_[150+34*np.sin(t_*12)*(1-t_)**.8,392-230*t_],34))];[cv2.circle(UN,(150,y),r,255,-1,cv2.LINE_AA) for y,r in((124,20),(82,16),(46,12))];UN=cv2.GaussianBlur(UN,(0,0),1.5).astype(np.float32)/255
def una(P,n,C,put):m=rm1(UN,P[:,0]/6.4*150+150,300-(P[:,1]-45.)/12.8*300)*(P[:,2]>25);return mx(C,A3(46,34,42),m*.95) # ยันต์อุณาโลม
V,F=M['face'];N=vn(V,F);a=sma(aoh(V,N,lo=.55),F);W=np.maximum(wsm(whead(V),F,1),0);putp('face',V,F,W,col=mx(SD,SK,a),post=facep(SK,SD,A3(104,122,222),f0=pf0,blush=A3(110,136,240),extra=una),uvs=1.9)
for n in('hair','bun'):V,F=M[n];N=vn(V,F);P_=U_(V);a=sma(aoh(V,N,lo=.42),F);g=groove(P_,1.,9,(0,96,-20)) if n=='hair' else sm(-.4,.8,N@nz(A3(-.3,.9,.3)))-.2;putp(n,V,F,col=mx(HC*.45,HC,a)+(HL_-HC)*(sm(-.1,.35,g)*sm(20,75,P_[:,1])*.65+.25*sm(.2,.8,N@nz(A3(-.2,.8,.5))))[:,None],uvs=.9)
V,F=M['brow'];putp('brow',V,F,col=A3(24,22,30),uvs=.8)
eyeset(ir0=A3(36,104,176),glow=A3(60,160,236),R=5.4,lidc=mx(SD,SK,.85),skinc=SK);mouthbits(tw=6.2)
dia=lambda w,t,b:[(0,t),(.6,t*.86),(w*.52,t*.30),(w,0),(w*.52,-b*.42),(.5,-b*.93),(0,-b),(-.5,-b*.93),(-w*.52,-b*.42),(-w,0),(-w*.52,t*.30),(-.6,t*.86)]
BO,BX=A3(0,90.5,-25.5),A3(0,.78,-.62)
lathe('bunC',[(13,-6),(17.6,-6),(18.8,-3),(18.0,-1),(18.9,1.5),(18.0,3),(18.4,5.5),(17,6.5),(13,6.5)],BO,BX,'hd',seg=48,col=MAR,uvs=1.3)
for k,h in(('a',-5.6),('b',6.)):lathe('bunG'+k,[(14,h-1.9),(18.6,h-1.9),(20.4,h-.9),(20.4,h+.9),(18.6,h+1.9),(14,h+1.9)],BO,BX,'hd',seg=52,uvs=1.4)
# ---------- ตัว + รอยสัก
def ring_(im,x,y,r,c,th,seed=1): # ยันต์วงกลม 8 ทิศ
    for q in(1.,.86,.40):cv2.circle(im,(int(x*8),int(y*8)),int(r*q*8),c,th,cv2.LINE_AA,3)
    g=np.random.default_rng(seed)
    for i in range(8):a=i*np.pi/4;glyph(im,x+np.cos(a)*r*.63,y+np.sin(a)*r*.63,r*.30,g,c,th);cv2.line(im,(int((x+np.cos(a+.39)*r*.40)*8),int((y+np.sin(a+.39)*r*.40)*8)),(int((x+np.cos(a+.39)*r*.86)*8),int((y+np.sin(a+.39)*r*.86)*8)),c,th,cv2.LINE_AA,3)
    glyph(im,x,y,r*.42,g,c,th)
YC=np.zeros((1080,1160),np.uint8) # อก+หน้าท้อง: x ±.145 (4000 px/ม.), y 1.005→.735
stupa(YC,235,60,400,300,255,11);stupa(YC,925,60,400,300,255,11);g_=np.random.default_rng(4)
for x0,x1,y,z in((60,440,510,74),(720,1100,510,74),(250,910,640,82),(250,910,740,82),(300,860,850,82),(300,860,950,78)):
    n=int((x1-x0)/z/1.08);[glyph(YC,x0+(i+.5)*(x1-x0)/n,y,z,g_,255,10) for i in range(n)]
for x in(225,935):cv2.line(YC,(x,590),(x,1000),255,8,cv2.LINE_AA)
YC=cv2.GaussianBlur(YC,(0,0),1.).astype(np.float32)/255
YB=np.zeros((1100,1040),np.uint8) # แผ่นหลังเต็ม: x ±.13, y 1.05→.775
stupa(YB,520,30,700,560,255,13)
for x0,x1,y,z in((40,250,250,74),(790,1000,250,74),(30,235,350,74),(805,1010,350,74),(20,210,450,74),(830,1020,450,74),(120,920,820,86),(120,920,925,86),(170,870,1025,80)):
    n=int((x1-x0)/z/1.08);[glyph(YB,x0+(i+.5)*(x1-x0)/n,y,z,g_,255,11) for i in range(n)]
YB=cv2.GaussianBlur(YB,(0,0),1.).astype(np.float32)/255
YA=np.zeros((560,1240),np.uint8) # รอบต้นแขน: แถบคู่ อักขระ และเจดีย์
[cv2.line(YA,(0,y),(1240,y),255,w) for y,w in((20,14),(48,7),(300,7),(330,14),(470,14),(498,7))];[glyph(YA,31+i*62,400,84,g_,255,10) for i in range(0,20)]
for i in range(4):stupa(YA,155+i*310,62,230,210,255,8,False);glyph(YA,i*310+5,130,80,g_,255,9);glyph(YA,i*310+5,230,80,g_,255,9)
YA=cv2.GaussianBlur(YA,(0,0),1.).astype(np.float32)/255
YR=np.zeros((400,400),np.uint8);ring_(YR,200,200,180,255,9);YR=cv2.GaussianBlur(YR,(0,0),1.).astype(np.float32)/255
smp1=rm1
def tatt(p,n,C): # หมึกเข้มเส้นหนา อ่านออกจากระยะเล่นจริง
    x,y,z=p.T;Y=mir(p);ar=sm(-.006,.004,torso(Y)-arm(Y));m=smp1(YC,(x+.145)*4000,(1.005-y)*4000)*(z>0)*(1-ar)*sm(.15,.35,n[:,2]);m=np.maximum(m,smp1(YB,(.13-x)*4000,(1.05-y)*4000)*(z<0)*(1-ar)*sm(.1,.3,-n[:,2]))
    e,g=frame(du)[1:];q=Y-S_;h=q@du;a_=np.arctan2(q@g,q@e)/(2*np.pi)+.5;m=np.maximum(m,smp1(YA,a_*1239,(h-.022)/.118*560)*ar)
    N_=n*np.c_[np.where(p[:,0]>0,-1,1),np.ones((len(p),2))];k=nz(A3(-.55,.55,.62));u_=nz(np.cross([0,1,0],k));v_=np.cross(k,u_);c=S_+k*.07;r=Y-c;m=np.maximum(m,smp1(YR,(r@u_)/.036*180+200,-(r@v_)/.036*180+200)*(N_@k>.45)*(h<.016));return mx(C,A3(46,36,40),m.clip(0,1)*.95)
V,F=M['body'];W=wsm(warm(V,wtorso(V)),F,16);N=vn(V,F);a=sma(ao(V,N),F);put('body',V,F,W,col=mx(SD*.9,SK,a),post=tatt,uvs=1.75)
V,F=M['pants'];W=wsm(wleg(V),F,8);N=vn(V,F);a=ao(V,N);hl.PT,hl.PW=cKDTree(V),W;PTW=near(hl.PT,W);RG=rigid(hl.PT,W)
def ppat(p,n,C): # ลายทองรอบปลายขา
    Y=mir(p);t=np.arctan2(Y[:,0]-K_[0],Y[:,2]-K_[2]);y=Y[:,1];s=(C.max(1,keepdims=True)/150.).clip(.5,1.1);k=np.abs((t*7/(2*np.pi))%1-.5)*2;pk=.330+.052*(1-k)**1.3;b=sm(.0040,.0022,np.abs(y-pk))+sm(.0036,.002,np.abs(y-pk+.011))+sm(.004,.002,np.abs(y-.292));d=np.abs(k)*.030+np.abs(y-.316)*1.1;b=b+sm(.0016,.0006,np.abs(d-.013))+sm(.006,.0045,d);return mx(C,GOLD*.90*s,b.clip(0,1)*(y<.40)*.95)
put('pants',V,F,W,col=mx(NVD,NAV,a),post=ppat,uvs=1.0)
V0,F0=M['leg'];N0=vn(V0,F0);a=ao(V0,N0);nl=np.zeros(len(V0))
for s_,r0,l,r1 in TO:c=FT(l-r1*.55,s_*1.06,r1*1.55);nl=np.maximum(nl,sm(1.05,.80,np.linalg.norm((V0-c)/[r1*.72,r1*.62,r1*.72],axis=1))*(N0[:,1]>.2))
cl=mx(mx(SD,SK,a),A3(196,216,250),nl*.8);VS,FS=M['sole']
for s,q in((1,'N'),(-1,'F')):
    fl=lambda V,F:(V,F) if s>0 else (V*[-1,1,1],F[:,::-1]);V,F=fl(V0,F0);put('leg'+q,V,F,wleg(V,False),col=cl,uvs=1.0);V,F=fl(VS,FS);put('sol'+q,V,F,wleg(V,False),col=BRN*1.15,uvs=.8)
    lg=lambda X,s=s:leg(X*[s,1,1]);wl=lambda V,F:wleg(V,False);G3=lambda f,s_,y:FT(f,s_,y)*[s,1,1]
    def bst(n,ct,w=.0085,cl_=False,t=.0065):putstrap(n+q,ct,lg,w,t,wl,cl_,60,.0008);k=hl.P[-1]['k'];k['col']=BRN*(.55+.6*sm(-.5,.8,vn(hl.P[-1]['V'],hl.P[-1]['F'])[:,1]+.35))[:,None];k.pop('post')
    bst('sa',[G3(.085,-.052,.02),G3(.082,-.02,.07),G3(.078,.03,.06),G3(.080,.058,.02)],.0095);bst('sb',[G3(.030,-.050,.02),G3(.045,-.02,.09),G3(.050,.02,.09),G3(.035,.052,.02)],.0085)
    for i,(y,tl) in enumerate(((.090,.10),(.150,.25),(.178,-.25),(.232,.10))):c=K_+(F_-K_)*((.325-y)/.227);bst('sc%d'%i,[(c+A3(.06*np.cos(t),tl*.06*np.cos(t),.06*np.sin(t)))*[s,1,1] for t in np.linspace(0,2*np.pi,9)[:-1]*s],.0075,True)
    putring('cuf'+q,(K_[0]*.93*s+F_[0]*.07*s,.268,.012),(.03*s,1,-.03),.0735,.0735,.0165,.0105,lambda V,_:B(len(V),**{'k'+q:1.}),14,both=False);k=hl.P[-1]['k'];
    o=(H_-dw*.047)*[s,1,1];ax=dw*[s,1,1]
    lathe('brc'+q,[(.036,-.058)]+[(.0545+.0030*(i%2)+.0035*abs(i-6)/6,-.056+i*.0095) for i in range(13)]+[(.036,.060)],o,ax,'e'+q,seg=48,unit=False,col=BRN*1.1,mod=lambda r,h,a:.0022*np.cos(a*2+h*60)*(r>.04),uvs=1.2)
    for i,h in enumerate((-.057,.058)):lathe('brg%s%d'%(q,i),[(.045,h-.0055),(.0600,h-.0055),(.0635,h-.0015),(.0635,h+.0015),(.0600,h+.0055),(.045,h+.0055)],o,ax,'e'+q,seg=48,unit=False)
# ---------- ผ้าคาดเอว เข็มขัด เชือก
def fshell(c0,w,t,nf,sl):return lambda X:(lambda b:smax(smax(b-t-.0028*np.sin((X[:,1]+sl*X[:,0])*nf),np.abs(X[:,1]-c0)-w,.004),-(b+.012),.002))(np.minimum(skin(X),pants(X)))
wv=lambda V,F:wsm(wtorso(V),F,3)
V,F=mesh(fshell(.706,.034,.0125,260,.10),(-.24,.64,-.17),(.24,.79,.19),.0055,5200);a=sm(-1,.6,vn(V,F)[:,1]+.4);put('waA',V,F,wv(V,F),col=mx(NVD*.75,NVD*1.35,a),uvs=1.0)
V,F=mesh(fshell(.664,.026,.0215,300,-.06),(-.25,.62,-.18),(.25,.72,.20),.0055,5200);a=sm(-1,.6,vn(V,F)[:,1]+.4);put('waB',V,F,wv(V,F),col=mx(MRD,MAR,a),uvs=1.0)
sk2=lambda X:np.minimum(skin(X),pants(X))-.022
def rope(n,ct,r=.0068,m=120,cl=True,f=sk2,wf=wv,c=TAN): # เชือกฟั่น
    _,_,_,C,_,_=strap(ct,f,r,r,cl,m,r*.7);T=nz(np.roll(C,-1,0)-np.roll(C,1,0));T[0]=nz(C[1]-C[0]);T[-1]=nz(C[-1]-C[-2]) if not cl else T[-1];N=grad(f,C);G=np.cross(T,N);V=[];F=[];co=[];K=12;L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]
    for i in range(m):
        for j in range(K):a=2*np.pi*j/K;q=np.abs(np.sin(1.5*a+L[i]*170));V.append(C[i]+(N[i]*np.cos(a)+G[i]*np.sin(a))*r*(.72+.36*q));co.append(c*(.45+.62*q))
    for i in range(m if cl else m-1):
        for j in range(K):a,b,c_,d=i*K+j,((i+1)%m)*K+j,i*K+(j+1)%K,((i+1)%m)*K+(j+1)%K;F+=[(a,b,c_),(b,d,c_)]
    V=np.array(V);F=np.array(F);F=F[:,::-1] if trimesh.Trimesh(V,F,process=False).volume<0 else F;put(n,V,F,wf(V,F),col=np.array(co),uvs=1.3)
rg=lambda y,k:[(.17*np.sin(t),y+k*np.cos(t),.012+.15*np.cos(t)) for t in np.linspace(0,2*np.pi,13)[:-1]]
rope('ropA',rg(.690,-.004));rope('ropB',rg(.642,.004))
kh,h0=hl.KH,hl.HD0
def bodyunit(f):
    hl.KH,hl.HD0=.005,A3(0,0,0);f();hl.KH,hl.HD0=kh,h0
bw=lambda V:B(len(V),hips=1.)
BZ=bz+.166
lathe('bkl',[(0,-.012),(.053,-.012),(.059,-.006),(.059,.003),(.054,.009),(.048,.0095),(.044,.0045),(.042,.004),(.037,.009),(.033,.0095),(.030,.006),(0,.006)],(0,.668,BZ),(0,.03,1),'hips',seg=56,unit=False,uvs=1.8,mod=lambda r,h,a:.0018*np.cos(a*16)*(r>.053))
bodyunit(lambda:(plaque('bkd',dia(7.6,7.6,7.6),A3(0,133.6,BZ/.005+1.6),(0,.03,1),(0,1,0),2.0,1.4,both=False,wf=bw,holes=((0,0,1.9),))))
# ตะกรุด + พระเครื่องห้อย
def takrut(n,p,ax,L,r,wf,cap=True):
    p=A3(*p);ax=nz(A3(*ax));pr=[(0,-L/2),(r*.9,-L/2),(r*1.18,-L/2+.004),(r*1.18,-L/2+.014),(r*.95,-L/2+.018),(r*.92,-L*.12),(r*1.02,-L*.10),(r*1.02,L*.10),(r*.92,L*.12),(r*.95,L/2-.018),(r*1.22,L/2-.013),(r*1.22,L/2-.003),(r*.8,L/2),(0,L/2)]
    lathe(n,pr,p,ax,'hips',seg=26,unit=False,uvs=1.7,post=lambda q,n_,C:carve(q,C,p,ax,-L*.10,L*.10,5));hl.Q[-1]['W']=wf(hl.Q[-1]['V'])
for n,p,ax,L,r in(('tkA',(.070,.592,.176),(-.10,1,-.25),.088,.0155),('tkB',(-.055,.606,.182),(.12,1,-.2),.066,.0115),('tkC',(.150,.640,.100),(-.9,.25,.55),.080,.0130),('tkD',(-.150,.655,.105),(.9,.30,.55),.085,.0130)):takrut(n,p,ax,L,r,RG if p[1]<.6 else (lambda V:bw(V)))
rect=lambda w,h:[(-w,-h),(w,-h),(w,h*.8),(w*.4,h),(-w*.4,h),(-w,h*.8)]
bodyunit(lambda:plaque('amH',rect(4.6,8.),A3(25,113.5,33.5),(.42,-.02,1),(0,1,0),3.0,1.7,both=False,sp=False,wf=RG,holes=((0,1.6,1.9),)))
# ---------- ผ้าหน้า ชายข้าง
def flap():
    im=ctex(NVD*1.25,NVD*.7,n=0,bw=52,h=520,dots=True,side=30);[flame(im,x,y,k,tuple(map(float,GOLD))) for x,y,k in((250,430,190),(500,440,210),(750,430,190))];return im
TX=dict(flap=flap());hl.cloth_tex=lambda k:TX[k]
for s,q in((1,'F'),(-1,'N')):petal('flA'+q,s*30,s*118,.190,.640,.156,.126,.082,'flap',.45,th=.010,nu=36,nv=18);petal('flB'+q,s*104,s*182,.150,.640,.154,.124,.066,'flap',.5,th=.010)
zf=lambda y,u:bz+.150+.070*sm(.64,.50,y)-.012*u*u+.004*np.cos(u*7)*sm(.62,.5,y)
im=ptex(MAR,MRD,ys=(),b=60);wy=yantra(520,1000,12,st=(260,300,470,300),rows=((110,410,815,38),(110,410,865,36),(130,390,240,36)),th=5);im=(im*(1-wy[...,None]*.95)+A3(232,240,250)*wy[...,None]*.95).astype(np.uint8)
panel('front',.048,.080,.640,.330,.300,zf,(19,20),(.44,.52),im0=im);f1=[0,[[0,.64,zf(.64,0)],[0,.48,zf(.48,0)],[0,.300,zf(.300,0)]],1,.06]
# ---------- ผ้าพาดบ่าแดงเลือดหมู: จีบนูนจริง พาดหน้า-ข้ามไหล่-ทิ้งหลัง
wsk=lambda V,F:wsm(warm(V,wtorso(V)),F,4)
def clo(w=500,h=1400,edge=(0,0)): # ผ้าแดงพร้อมขอบเข้ม
    im=np.zeros((h,w,3),np.uint8);x=np.linspace(0,1,w);im[:]=mx(MRD*1.15,MAR,(.62+.38*np.cos(x*np.pi*2*3.))[None,:]*np.ones((h,1)));
    for i,x0 in enumerate((0,w-16)):cv2.rectangle(im,(x0,0),(x0+16,h),tuple(map(float,GOLD*.88)),-1) if edge[i] else 0
    return cv2.GaussianBlur(im,(0,0),1.)
fo=lambda u,v:.0062*(np.cos((u+.05*np.sin(v*5))*np.pi*2*3.)*.5+.5)
ribbon('shw',[(.012,.668,.16),(.030,.735,.14),(.062,.835,.13),(.098,.940,.10),(.128,1.03,.02),(.115,1.03,-.07),(.100,.985,-.11),(.09,.93,-.12)],lambda X:np.minimum(skin(X),fshell(.706,.034,.0125,260,.10)(X)),lambda t:.034+.026*sm(.25,.62,t),.0080,clo(),wsk,m=74,nu=30,fold=fo,off=.0025)
zc=lambda y,u:-.120-.085*sm(1.0,.55,y)-.080*sm(.62,.22,y)+.013*np.cos(u*10.)*sm(1.02,.80,y)+.012*u*u
im=clo(600,1200);cv2.rectangle(im,(0,1160),(600,1200),tuple(map(float,GOLD*.88)),-1)
c1=drape('cape',.056,.092,1.010,.300,.255,zc,[1.01,.74,.48,.255],21,'ch',im,xc=.112,xs=.004,nu=40,nv=50,th=.011,tk=1.4,tc=A3(12,6,40))
# ---------- สร้อยลูกประคำ พระเครื่อง
ncl=[(0,.945,.12),(-.050,.985,.10),(-.086,1.030,.03),(-.070,1.060,-.05),(0,1.058,-.09),(.070,1.060,-.05),(.086,1.030,.03),(.050,.985,.10)]
sk3=lambda X:skin(X);beads('bead',ncl,sk3,44,.0095,wb,True,[GOLD,BRN*.9,BRN*.9],.001)
zz=np.linspace(.02,.25,200);pz=lambda y:zz[np.where(skin(np.c_[zz*0,zz*0+y,zz])<.010)[0][-1]]/.005+.6
bodyunit(lambda:(plaque('am1',rect(4.6,5.6),A3(0,185.5,pz(.927)),(0,.22,1),(0,1,0),2.8,1.6,both=False,sp=False,wf=wtorso,holes=((0,.2,2.2),)),plaque('am2',rect(5.0,7.0),A3(3.4,171.0,pz(.855)+.2),(0,.05,1),(0,1,0),2.8,1.7,both=False,sp=False,wf=wtorso,holes=((0,1.6,1.7),(0,-3.0,1.6)))))
buildhero('phaen',[f1,c1],dict(face=(mt(hface),2e-3),hair=(mt(hair),4e-3),bun=(mt(bun),4e-3),body=(skin,2e-3),pants=(pants,2e-3)))
