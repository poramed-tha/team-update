import sys;sys.path.insert(0,'../rm')
from fem import *;import fem
# วันทอง: หน้ารูปไข่แก้มอิ่ม ตาหวานเฉี่ยวหางตาชี้ คิ้วตรงเข้ม ปากอิ่มแดง ไฝเสน่ห์ใต้ตา
PR=dict(w=[(-5,2),(-3.6,7.4),(-2,12.6),(1,19.2),(5,25.2),(10,28.8),(15,29.6),(20,29.4),(30,28.8),(40,28.6),(50,27.8),(60,23.5),(70,15),(78,6),(84,2)],f=[(-5,24),(-3.5,29.5),(-1,33.8),(3,36.8),(6,38.2),(11,39.6),(15,40.0),(23,39.4),(29,40.4),(36,42.4),(45,42.6),(53,39.8),(60,33),(67,24),(75,10),(84,-6)],b=H.PROF['b'])
H.setup(NB=27,prof=PR,EC=A3(8.2,25.2,21.2),gz=(15.0,24.6),eye=[(25.4,28.8),(22,30.0),(17.4,30.0),(12.6,28.6),(9.2,26.4),(8.2,24.2),(10.0,21.4),(14.0,20.0),(18.8,20.6),(23.0,24.0)],EL=(22.4,.20),TL=((22.2,29.4),(25.8,29.8),(29.6,32.2)),MT=9.0,MW=5.8,MH=4.0,LIFT=.016)
SK=A3(166,200,252);SD=A3(120,146,226)
b0=H.hface0
def f0(X):Y=ab(X);d=b0(X);return smin(d,ell(Y,A3(0,-1.6,32.5),np.array([5.5,2.2,4.])),4.)
H.hface0=f0;_hf=H.hface;hf=lambda X:_hf(X,f0,lip=.34)
HAIR=mkhair([([(-4,80,32),(24,82,44),(33,42,27)],9.8,1),([(-2,88,14),(44,86,22),(43,38,6)],11.6,1),([(-4,80,32),(-20,78,41),(-30,48,29)],8.0,1),([(-5,87,14),(-39,85,22),(-41,45,8)],10.4,1),([(32,60,4),(46,44,-2),(38,20,-16)],9.2,2),([(31.5,42,18),(36.0,26,18.5),(29.0,8,21)],3.4,2),([(28,28,-16),(35,18,-18),(31,8,-24)],6.0,2)]);fem.HAIR=HAIR
brow=browf([(6.4,34.6),(13,36.6),(20,38.2),(27.0,36.8)],1.75,f0=f0,t=.7)
WR=wrapf(.135,.0145)
MS=basems(HAIR,brow,hf,WR)
M=meshes(MS,'#CUT','../rm/wan3.py')
#CUT
from p4 import *
hl.GEMC[:]=[A3(30,20,206),A3(70,60,244)]
PNK=A3(128,74,196);PKD=A3(78,34,132);MAG=A3(96,48,186);GN=A3(66,86,34);GNL=A3(150,206,110)
mole=lambda P,n,C,put:mx(C,A3(36,40,70),.9*sm(.85,.45,np.hypot(P[:,0]-20.5,P[:,1]-15.2))*(P[:,2]>10))
headbase(M,SK,SD,A3(66,48,214),A3(124,122,248),f0,hf,A3(28,58,120),A3(60,116,200),wing=1.35,R=5.5,extra=mole,tw=4.8)
BO,fv=headgold();e1=A3(1,0,0)
crest=[(-17,-5),(-9,-7),(0,-7.6),(9,-7),(17,-5),(18,0),(14,4.6),(11.6,3.4),(10.6,9),(7,7.6),(5.6,13.6),(3,12.4),(0,22),(-3,12.4),(-5.6,13.6),(-7,7.6),(-10.6,9),(-11.6,3.4),(-14,4.6),(-18,0)]
CP=BO+fv*30.5+BA*6;CN=nz(fv+BA*.10)
plaque('crsA',crest,CP,CN,BA,3.0,2.2,both=False,curv=.012,nt=3000,sp=False,holes=((-9.4,.6,2.4),(9.4,.6,2.4)));brooch('crsG',CP+CN*2.6+BA*1.5,CN,6.6,'hd',up=BA,gem=.46,k=6)
for i,(an,k) in enumerate(((44,.80),(70,.70),(96,.66),(122,.66),(150,.70))):
    t=np.radians(an);d=fv*np.cos(t)+e1*np.sin(t);plaque('crl%d'%i,[(a*k*1.3,b*k) for a,b in lot],BO+d*29+BA*7,nz(d+BA*.05),BA,2.4,1.6,curv=.012,nt=500)
for s,q in((1,'F'),(-1,'N')):brooch('gfl'+q,(s*41,64,-14),(s*.86,.2,.35),8.6,'hd',k=5,gem=.30)
hl.skm=mt(lambda X:smin(hdome(X)-1.0,HAIR(X),2.))
for i,w in enumerate((0,4.6)):band('hb%d'%i,[(-40,44,-20-w),(-41,58,-15-w),(-34,78,-8-w),(-18,90,-2-w),(0,94,0-w),(18,90,-2-w),(34,78,-8-w),(41,58,-15-w),(40,44,-20-w)],1.7,2.2,.6,96,hl.skm)
earr()
# ---------- บัวข้างหู อุบะมะลิ
def fl(n,o):V,F,C=o;putp(n,M_(V),F,b=BI['hd'],col=C*(.80+.24*sm(-.5,.7,vn(V,F)@nz(A3(-.3,.7,.6))))[:,None],uvs=1.5)
FV=lambda c,ax,R:flower(c,ax,[(5,R,R*.50,16,.16,.20,0),(5,R*.72,R*.40,40,.10,.3,.5)],(R*.20,A3(60,190,244)),th=R*.07)
for n,c,ax,R in(('fA',(-45,57,-6),(-.80,.16,.58),12.5),('fB',(-46,43.5,-3),(-.82,-.05,.55),11.0),('fC',(-44,52,-18),(-.92,.05,-.35),9.0)):fl(n,FV(c,ax,R))
for i,(a,b,r) in enumerate(((-42,66,2),(-47,49,7),(-44,38,-12))):plaque('lvs%d'%i,[(-2.4,-4),(2.4,-4),(3.4,1),(0,10),(-3.4,1)],A3(a,b,r),(-.8,.1,.6),nz(A3(-.5,(1 if b>50 else -.7),.3)),2.0,1.3,both=False,nt=460)
fl('uba',uba((-46.5,38,-2),42,3.1,4))
# ---------- ลายผ้า
def tileA(): # ลายยกทองข้าวหลามตัด
    im=np.zeros((480,480,3),np.uint8);im[:]=GN;g=tuple(map(float,GOLD))
    for a in(-480,0,480):cv2.line(im,(a,0),(a+480,480),g,9,cv2.LINE_AA);cv2.line(im,(a+480,0),(a,480),g,9,cv2.LINE_AA)
    for x,y in((0,240),(480,240),(240,0),(240,480)):dia2(im,x,y,58,GOLD,GN)
    for x,y in((0,0),(480,0),(0,480),(480,480),(240,240)):dia2(im,x,y,40,GOLD,GN)
    return im
def tileB():
    im=np.zeros((400,300,3),np.uint8);im[:]=PNK
    for x,y in((0,0),(300,0),(150,200),(0,400),(300,400)):dia2(im,x,y,62,GOLD,PNK)
    for x,y in((150,0),(0,200),(300,200),(150,400)):dia2(im,x,y,24,GOLD,PNK)
    return im
bodybase(M,SK,SD,PNK,tilefn(tileB(),9,9.0,.7,dep=.0006),GN*1.05,tilefn(tileA(),8,7.6,.14,.012),WR)
# ขอบทองสไบ
wtop=[(-.105,.948,.035),(-.055,.975,.09),(.0,1.012,.075),(.040,1.040,.030),(.045,1.042,-.02),(.0,1.012,-.070),(-.055,.975,-.080),(-.105,.948,-.035)]
wq=lambda X:np.minimum(WR(X),skin(X)-.002)
putstrap('wtE',wtop,wq,.0085,.0075,wb,True,110,.0008)
cA=S_*[-1,1,1]+du*[-1,1,1]*.133;putring('wtA',cA,du*[-1,1,1],.0585,.0600,.0100,.0075,lambda V,q:B(len(V),aF=1.),9,both=False)
# ผ้าคาดเฉียงมีจีบนูน (ชั้นบนสไบ)
def rich(c,cs,w,h,tile=None,b=26):
    im=np.zeros((h,w,3),np.uint8);im[:]=mx(cs,c,.72+.28*np.cos(np.linspace(0,1,w)*np.pi*4))[None]
    for x in(0,w-b):cv2.rectangle(im,(x,0),(x+b,h),tuple(map(float,GOLD)),-1)
    return im
im=rich(PNK*.97,PKD,320,1100);[dia2(im,160,y,46,GOLD,PNK*.97) for y in range(70,1100,128)]
ribbon('sbF',[(-.105,.700,.09),(-.075,.765,.10),(-.020,.850,.12),(.045,.935,.12),(.098,1.010,.055),(.118,1.030,-.01),(.100,1.005,-.07)],wq,lambda t:.034+.014*t,.0070,im,wskn,m=70,nu=24,fold=lambda u,v:.0045*(np.cos((u-.5)*np.pi*5)*.5+.5),off=.001)
# จีบหน้านาง ชายพกโค้งขอบทอง เชิงผ้า
nsk=near(hl.PT,hl.PW)
yy=np.linspace(.664,.150,44);uu=np.linspace(-1,1,19);P0=np.array([[(u*np.interp(y,[.15,.664],[.062,.034]),y,.22) for u in uu] for y in yy])
im=ptex(GN*1.12,GN*.6,w=460,h=1400,ys=(),b=44);[dia2(im,230,y,54,GOLD,GN*1.12) for y in range(120,1220,168)];hemband(im,1230,1400,GN,n=5)
patch('pleat',skirt,P0,.001,.0125,im,nsk,fold=lambda u,v:.0045*(np.abs(u-.5)>.40)+.0022*np.cos((u-.5)*np.pi*6)*sm(0,.4,v),uvs=1.35)
im=ptex(MAG,PKD,w=360,h=900,ys=(),b=40);[dia2(im,180,y,40,GOLD,MAG) for y in(110,250,390,530)];lot2(im,180,790,140,GOLD,MAG)
y2=np.linspace(.664,.300,34);P1=np.array([[(u*np.interp(y,[.30,.664],[.036,.024]),y-(1-abs(u))*.030*(.664-y)/.364,.24) for u in uu[::2]] for y in y2]);patch('pltR',lambda X:skirt(X)-.0165,P1,.001,.0085,im,nsk,uvs=1.35)
for s,q in((1,'F'),(-1,'N')):
    im=rich(GN*1.05,GN*.6,220,900,b=40);[dia2(im,110,y,38,GOLD,GN*1.05) for y in range(60,900,112)]
    ribbon('hpA'+q,[(s*.030,.628,.16),(s*.075,.592,.15),(s*.130,.548,.10),(s*.165,.530,.02),(s*.130,.545,-.09),(s*.045,.572,-.13),(0,.580,-.14)],skirt,lambda t:.024,.0085,im,nsk,m=64,nu=13,off=.0012)
    ribbon('hpB'+q,[(s*.028,.650,.16),(s*.085,.632,.14),(s*.145,.605,.07),(s*.150,.600,-.03),(s*.090,.612,-.11),(0,.620,-.13)],skirt,lambda t:.016,.0105,rich(MAG,PKD,200,800,b=30),nsk,m=60,nu=13,off=.0015)
im=np.zeros((180,2400,3),np.uint8);im[:]=GN;hemband(im,0,180,GN,n=26);im=im[::-1].copy()
ribbon('hem',[(.20*np.sin(t),.180,.012+.18*np.cos(t)) for t in np.linspace(0,2*np.pi,17)[:-1]],skirt,lambda t:.0300,.0055,cv2.rotate(im,cv2.ROTATE_90_CLOCKWISE),nsk,m=110,nu=9,off=.0008,closed=True) if 0 else None
def hemw(p,n,C): # เชิงผ้าทองนูน
    y=(p[:,1]-.150)/.098;m=(y>0)&(y<1);t=np.arctan2(p[:,0],p[:,2]-.012)/(2*np.pi)*16;k=np.abs(t%1-.5)*2;s=(C.max(1,keepdims=True)/118.).clip(.45,1.1);d=k+np.abs(y-.5)*2.2;g=mx(np.tile(GDK*.75,(len(p),1)),GOLD,np.maximum.reduce([sm(.12,.07,np.abs(d-.78)),sm(.36,.28,d),sm(.13,.10,np.abs(y-.07)*2),sm(.13,.10,np.abs(y-.93)*2)]));return np.where(m[:,None],g*s,C)
k=[p for p in hl.P if p['name']=='skirt'][0]['k'];p1=k['post'];k['post']=lambda p,n,C:hemw(p,n,p1(p,n,C))
k['ht']=(lambda h:lambda p:np.where((p[:,1]>.150)&(p[:,1]<.248),0,h(p)))(k['ht'])
for y in(.150,.250):putstrap('hmr%d'%(y*1000),[(.21*np.sin(t),y,.012+.19*np.cos(t)) for t in np.linspace(0,2*np.pi,17)[:-1]],skirt,.0055,.0065,nsk,True,120,.0006)
# เข็มขัดทอง หัวดอกบัวพลอยชมพู โซ่ลูกประคำทอง
bt=lambda X:np.minimum(skirt(X),wq(X))
belt2()
zz=np.linspace(.02,.30,280);pz=lambda y,x=0.:zz[np.where(np.minimum(bt(np.c_[zz*0+x,zz*0+y,zz]),skin(np.c_[zz*0+x,zz*0+y,zz]))<.003)[0][-1]]/.005+.6
bodyunit(lambda:(brooch('bk',(0,134.5,pz(.67)+1.8),(0,.02,1),11.5,wf=bw,k=8,gem=.44),brooch('pd',(0,186.6,pz(.93)+.6),(0,.26,1),6.4,wf=wtorso,k=8,gem=.46),plaque('pdT',[(0,2.2),(1.8,.4),(2.2,-1.6),(0,-6),(-2.2,-1.6),(-1.8,.4)],A3(0,178.6,pz(.89)+.4),(0,.05,1),(0,1,0),2.2,1.4,both=False,nt=460,wf=wtorso)))
putstrap('dgs',[(.004,.925,.12),(-.006,.860,.12),(-.012,.780,.11),(-.006,.705,.12)],wq,.0058,.0070,wskn,False,60,.0008)
ncl=[(0,.955,.12),(-.040,.985,.09),(-.066,1.028,.02),(-.052,1.056,-.045),(0,1.058,-.075),(.052,1.056,-.045),(.066,1.028,.02),(.040,.985,.09)]
beads('nk',ncl,wq,50,.0068,wb,True,None,.001);putstrap('nk2',[(x*.88,y+.017,z*.9) for x,y,z in ncl],wq,.0052,.0062,wb,True,96,.001)
jewel(None,(.050,.026),right_only=True);
for s,q in((1,'N'),):o=(S_+du*.085+frame(du)[2]*0)*[s,1,1];d=nz(A3(-.88,.30,.36))*[s,1,1];bodyunit(lambda:brooch('amb'+q,(o+d*.052)/.005,d,4.6,wf=lambda V,F=None:B(len(V),**{'a'+q:1.}),k=6,gem=.40))
# ---------- ชายสไบยาวหลัง ลายบัวใหญ่
w,h=760,1500;im=np.zeros((h,w,3),np.uint8);im[:]=mx(PKD*1.1,PNK,.74+.26*np.cos(np.linspace(0,1,w)*18))[None];g=tuple(map(float,GOLD))
for a in range(-h,h+400,220):cv2.line(im,(0,a),(w,a+w),g,9,cv2.LINE_AA);cv2.line(im,(w,a),(0,a+w),g,9,cv2.LINE_AA)
for j in range(14):
    for x in((190,570) if j%2 else (0,380,760)):dia2(im,x,20+j*110,50,GOLD,PNK)
hemband(im,1240,1380,PNK,n=9);[cv2.rectangle(im,(x,1384),(x+22,1500),g,-1) for x in range(0,760,40)];[cv2.rectangle(im,(x,0),(x+30,h),g,-1) for x in(0,w-30)];im=cv2.GaussianBlur(im,(0,0),1.1)
zc=lambda y,u:-.108-.150*sm(1.0,.20,y)-.045*sm(.72,.55,y)+.014*np.cos(u*9.)*sm(1.0,.75,y)*sm(.1,.5,y)+.016*u*u
c1=drape('cape',.056,.112,1.012,.135,.125,zc,[1.012,.72,.42,.125],19,'ch',im,xc=.092,xs=.010,nu=40,nv=50,th=.010,vp=.95,tc=A3(60,30,110))
buildhero('wan',[c1],dict(face=(mt(hf),2e-3),hair=(mt(HAIR),4e-3),bun=(mt(bun),4e-3),wrap=(WR,2e-3),skirt=(skirt,2e-3)))
