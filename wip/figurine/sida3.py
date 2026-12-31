import sys;sys.path.insert(0,'../rm')
from fem import *;import fem
# นางสีดา: หน้ารูปหัวใจ คางเรียวเล็ก ตากลมหวาน คิ้วโก่งบาง ยิ้มละมุน
PR=dict(w=[(-5,1.6),(-3.6,4.6),(-2,8.6),(1,14.6),(5,20.4),(10,25.4),(15,28.0),(20,28.9),(30,29.0),(40,29.2),(50,28.4),(60,24),(70,15),(78,6),(84,2)],f=[(-5,25),(-3.5,30.5),(-1,34.4),(3,36.8),(6,37.8),(11,39.0),(15,39.5),(23,39.4),(29,40.8),(36,42.4),(45,42.4),(53,39.5),(60,33),(67,24),(75,10),(84,-6)],b=H.PROF['b'])
H.setup(NB=27,prof=PR,EC=A3(8.2,25.6,21.0),gz=(14.6,25.4),eye=[(23.4,27.2),(21.4,30.0),(17.6,31.4),(13.0,30.8),(9.6,28.4),(8.4,25.4),(9.8,22.2),(13.4,20.4),(18.0,20.6),(21.6,23.4)],EL=(24.2,.08),TL=((22.0,29.6),(24.8,29.2),(27.6,30.2)),MT=8.8,MW=5.4,MH=3.6,LIFT=.034)
SK=A3(174,207,254);SD=A3(134,160,232)
b0=H.hface0
def f0(X):Y=ab(X);d=b0(X);return smin(d,ell(Y,A3(0,-1.6,32.5),np.array([4.6,2.6,4.])),4.)
H.hface0=f0;_hf=H.hface;hf=lambda X:_hf(X,f0,lip=.22)
HAIR=mkhair([([(1.6,78,32),(22,79,41),(31,45,28)],9.2,2),([(3,86,14),(40,86,22),(41,43,8)],10.8,2),([(32,62,6),(45,46,0),(38,22,-16)],9.0,2),([(31.5,42,18),(35.4,28,18.5),(31.0,12,19.5)],3.6,2),([(28,28,-16),(35,18,-18),(31,8,-24)],6.0,2)]);fem.HAIR=HAIR
brow=browf([(7.4,36.2),(13,38.8),(19.5,39.2),(25.6,36.2)],1.3,f0=f0,t=.7)
WR=wrapf(.100)
MS=basems(HAIR,brow,hf,WR)
M=meshes(MS,'#CUT','../rm/sida3.py')
#CUT
from p4 import *
hl.GEMC[:]=[A3(130,40,226),A3(186,110,250)]
PNK=A3(186,112,236);PKD=A3(120,56,176);MAG=A3(142,58,196);GN=A3(70,112,38);GNL=A3(150,206,110)
headbase(M,SK,SD,A3(120,84,232),A3(142,134,250),f0,hf,A3(40,70,128),A3(80,130,206),wing=1.15,R=5.7)
BO,fv=headgold();e1=A3(1,0,0)
crest=[(-15,-6),(-9,-7.6),(0,-8.4),(9,-7.6),(15,-6),(15.6,0),(11.6,5),(9.2,3.6),(8.6,12),(5.2,10),(3.6,21),(0,34),(-3.6,21),(-5.2,10),(-8.6,12),(-9.2,3.6),(-11.6,5),(-15.6,0)]
CP=BO+fv*30.5+BA*7;CN=nz(fv+BA*.10)
plaque('crsA',crest,CP,CN,BA,3.0,2.2,both=False,curv=.010,nt=3400,sp=False);brooch('crsG',CP+CN*2.6-BA*.5,CN,9.6,'hd',up=BA,gem=.50)
plaque('crsT',[(0,9),(2.6,2),(3.4,-3),(0,-5),(-3.4,-3),(-2.6,2)],CP+CN*2.4+BA*15.5,CN,BA,2.2,1.5,both=False,nt=600)
lf=[(-4.6,-4),(0,-5),(4.6,-4),(5.6,1),(3.6,5),(4.2,9),(0,17),(-3.0,9),(-4.6,6),(-5.6,1)]
for i,(an,k) in enumerate(((36,1.10),(64,.92),(92,.80),(122,.85),(150,1.0))):
    t=np.radians(an);d=fv*np.cos(t)+e1*np.sin(t);plaque('crl%d'%i,[(a*k,b*k) for a,b in lf],BO+d*29+BA*8,nz(d+BA*.05),BA,2.4,1.7,curv=.012,nt=800,holes=((0,.6*k,1.9*k),))
brooch('crb',BO-fv*30.4+BA*4,-fv,8.6,'hd',up=BA,k=6)
hl.skm=mt(lambda X:smin(hdome(X)-1.0,HAIR(X),2.))
for i,w in enumerate((0,4.6)):band('hb%d'%i,[(-40,44,-20-w),(-41,58,-15-w),(-34,78,-8-w),(-18,90,-2-w),(0,94,0-w),(18,90,-2-w),(34,78,-8-w),(41,58,-15-w),(40,44,-20-w)],1.7,2.2,.6,96,hl.skm)
earr()
# ---------- บัวข้างหู อุบะมะลิ
def fl(n,o):V,F,C=o;putp(n,M_(V),F,b=BI['hd'],col=C*(.80+.24*sm(-.5,.7,vn(V,F)@nz(A3(-.3,.7,.6))))[:,None],uvs=1.5)
fl('lotN',lotusF((-44,51,-8),(-.80,.18,.58),17.5));fl('lotF',flower((44,50,-14),(.86,.16,.40),[(7,10.5,3.8,18,.22,.22,0),(6,8.6,3.3,46,.05,.3,.5),(4,6.2,2.5,70,-.05,.4,.2)],(1.9,A3(70,200,236)),th=.45))
for s,z,n in((-1,-7,'N'),(1,-14,'F')):
    for i,(a,b,r) in enumerate(((s*39,62,z-3),(s*45,63,z+5),(s*40,40,z-8))):plaque('lvs%s%d'%(n,i),[(-2.4,-4),(2.4,-4),(3.4,1),(0,11),(-3.4,1)],A3(a,b,r),(s*.8,.1,.6),nz(A3(s*.5,(1 if b>50 else -.7),-.2)),2.0,1.3,both=False,nt=460)
    fl('uba'+n,uba((s*46.5,40 if s<0 else 41,z+2),37 if s<0 else 33,3.1))
# ---------- ลายผ้า
def tileA(): # ลายก้านแย่งดอกบัว
    im=np.zeros((512,384,3),np.uint8);im[:]=GN;g=tuple(map(float,GOLD))
    for dx,dy in((0,0),(192,256),(384,0),(0,512),(384,512),(-192,256)):lot2(im,192+dx,200+dy,150,GOLD,GN)
    for dx,dy in((0,256),(384,256),(192,0),(192,512)):dia2(im,dx,dy,40,GOLD,GN)
    return im
def tileB():
    im=np.zeros((400,300,3),np.uint8);im[:]=PNK
    for x,y in((0,0),(300,0),(150,200),(0,400),(300,400)):lot2(im,x,y+30,78,GOLD,PNK)
    for x,y in((150,0),(0,200),(300,200),(150,400)):dia2(im,x,y,20,GOLD,PNK)
    return im
bodybase(M,SK,SD,PNK,tilefn(tileB(),7,7.4,.7,dep=.0004),GN*1.05,tilefn(tileA(),9,8.4,.14,.012,dep=.0008),WR)
# ขอบทองสไบ
wtop=[(-.105,.948,.035),(-.055,.975,.09),(.0,1.012,.075),(.040,1.040,.030),(.045,1.042,-.02),(.0,1.012,-.070),(-.055,.975,-.080),(-.105,.948,-.035)]
wq=lambda X:np.minimum(WR(X),skin(X)-.002)
putstrap('wtE',wtop,wq,.0085,.0075,wb,True,110,.0008)
cA=S_*[-1,1,1]+du*[-1,1,1]*.098;putring('wtA',cA,du*[-1,1,1],.0605,.0625,.0100,.0075,lambda V,q:B(len(V),aF=1.),9,both=False)
# ผ้าคาดเฉียงมีจีบนูน (ชั้นบนสไบ)
def rich(c,cs,w,h,tile=None,b=26):
    im=np.zeros((h,w,3),np.uint8);im[:]=mx(cs,c,.72+.28*np.cos(np.linspace(0,1,w)*np.pi*4))[None]
    for x in(0,w-b):cv2.rectangle(im,(x,0),(x+b,h),tuple(map(float,GOLD)),-1)
    return im
im=rich(PNK*.97,PKD,320,1100);[lot2(im,160,y,58,GOLD,PNK*.97) for y in range(90,1100,170)]
ribbon('sbF',[(-.105,.700,.09),(-.075,.765,.10),(-.020,.850,.12),(.045,.935,.12),(.098,1.010,.055),(.118,1.030,-.01),(.100,1.005,-.07)],wq,lambda t:.034+.014*t,.0070,im,wskn,m=70,nu=24,fold=lambda u,v:.0045*(np.cos((u-.5)*np.pi*5)*.5+.5),off=.001)
# จีบหน้านาง ชายพกโค้งขอบทอง เชิงผ้า
nsk=near(hl.PT,hl.PW)
yy=np.linspace(.664,.150,44);uu=np.linspace(-1,1,19);P0=np.array([[(u*np.interp(y,[.15,.664],[.062,.034]),y,.22) for u in uu] for y in yy])
im=ptex(GN*1.12,GN*.6,w=460,h=1400,ys=(),b=44);[lot2(im,230,y,z,GOLD,GN*1.12) for y,z in((230,78),(470,98),(740,122),(1040,150))];[dia2(im,230,y,22,GOLD,GN*1.12) for y in(330,585,870)];hemband(im,1230,1400,GN,n=5)
patch('pleat',skirt,P0,.001,.0125,im,nsk,fold=lambda u,v:.0045*(np.abs(u-.5)>.40)+.0022*np.cos((u-.5)*np.pi*6)*sm(0,.4,v),uvs=1.35)
for s,q in((1,'F'),(-1,'N')):
    im=rich(GN*1.05,GN*.6,220,900,b=40);[dia2(im,110,y,38,GOLD,GN*1.05) for y in range(60,900,112)]
    ribbon('hpA'+q,[(s*.030,.628,.16),(s*.075,.592,.15),(s*.130,.548,.10),(s*.165,.530,.02),(s*.130,.545,-.09),(s*.045,.572,-.13),(0,.580,-.14)],skirt,lambda t:.024,.0085,im,nsk,m=64,nu=13,off=.0012)
    ribbon('hpB'+q,[(s*.028,.650,.16),(s*.085,.632,.14),(s*.145,.605,.07),(s*.150,.600,-.03),(s*.090,.612,-.11),(0,.620,-.13)],skirt,lambda t:.016,.0105,rich(MAG,PKD,200,800,b=30),nsk,m=60,nu=13,off=.0015)
im=np.zeros((180,2400,3),np.uint8);im[:]=GN;hemband(im,0,180,GN,n=26);im=im[::-1].copy()
ribbon('hem',[(.20*np.sin(t),.180,.012+.18*np.cos(t)) for t in np.linspace(0,2*np.pi,17)[:-1]],skirt,lambda t:.0300,.0055,cv2.rotate(im,cv2.ROTATE_90_CLOCKWISE),nsk,m=110,nu=9,off=.0008,closed=True) if 0 else None
def hemw(p,n,C): # เชิงผ้าทองนูน
    y=(p[:,1]-.150)/.062;m=(y>0)&(y<1);t=np.arctan2(p[:,0],p[:,2]-.012)/(2*np.pi)*22;k=np.abs(t%1-.5)*2;s=(C.max(1,keepdims=True)/118.).clip(.45,1.1);d=k+np.abs(y-.5)*2.2;g=mx(np.tile(GDK*.75,(len(p),1)),GOLD,np.maximum.reduce([sm(.12,.07,np.abs(d-.78)),sm(.36,.28,d),sm(.13,.10,np.abs(y-.07)*2),sm(.13,.10,np.abs(y-.93)*2)]));return np.where(m[:,None],g*s,C)
k=[p for p in hl.P if p['name']=='skirt'][0]['k'];p1=k['post'];k['post']=lambda p,n,C:hemw(p,n,p1(p,n,C))
k['ht']=(lambda h:lambda p:np.where((p[:,1]>.150)&(p[:,1]<.212),0,h(p)))(k['ht'])
for y in(.150,.214):putstrap('hmr%d'%(y*1000),[(.21*np.sin(t),y,.012+.19*np.cos(t)) for t in np.linspace(0,2*np.pi,17)[:-1]],skirt,.0055,.0065,nsk,True,120,.0006)
# เข็มขัดทอง หัวดอกบัวพลอยชมพู โซ่ลูกประคำทอง
bt=lambda X:np.minimum(skirt(X),wq(X))
belt2()
zz=np.linspace(.02,.30,280);pz=lambda y,x=0.:zz[np.where(np.minimum(bt(np.c_[zz*0+x,zz*0+y,zz]),skin(np.c_[zz*0+x,zz*0+y,zz]))<.003)[0][-1]]/.005+.6
bodyunit(lambda:(brooch('bk',(0,134.5,pz(.67)+1.8),(0,.02,1),11.5,wf=bw,k=8,gem=.44),brooch('pd',(0,186.6,pz(.93)+.6),(0,.26,1),6.4,wf=wtorso,k=8,gem=.46),plaque('pdT',[(0,2.2),(1.8,.4),(2.2,-1.6),(0,-6),(-2.2,-1.6),(-1.8,.4)],A3(0,178.6,pz(.89)+.4),(0,.05,1),(0,1,0),2.2,1.4,both=False,nt=460,wf=wtorso)))
beads('chn',[(.045,.650,.15),(.095,.612,.13),(.150,.585,.05),(.158,.590,-.03),(.120,.640,-.09)],lambda X:skirt(X)-.012,34,.0062,lambda V,F:nsk(V),False,None,.002);beads('chM',[(-.045,.650,.15),(-.095,.612,.13),(-.150,.585,.05),(-.158,.590,-.03),(-.120,.640,-.09)],lambda X:skirt(X)-.012,34,.0062,lambda V,F:nsk(V),False,None,.002)
ncl=[(0,.955,.12),(-.040,.985,.09),(-.066,1.028,.02),(-.052,1.056,-.045),(0,1.058,-.075),(.052,1.056,-.045),(.066,1.028,.02),(.040,.985,.09)]
beads('nk',ncl,wq,50,.0068,wb,True,None,.001);putstrap('nk2',[(x*.88,y+.017,z*.9) for x,y,z in ncl],wq,.0052,.0062,wb,True,96,.001)
jewel(None,(.054,.034,.016));
for s,q in((1,'N'),(-1,'F')):o=(S_+du*.085+frame(du)[2]*0)*[s,1,1];d=nz(A3(-.88,.30,.36))*[s,1,1];bodyunit(lambda:brooch('amb'+q,(o+d*.052)/.005,d,4.6,wf=lambda V,F=None:B(len(V),**{'a'+q:1.}),k=6,gem=.46))
# ---------- ชายสไบยาวหลัง ลายบัวใหญ่
w,h=1000,1300;im=np.zeros((h,w,3),np.uint8);im[:]=mx(PKD*1.1,PNK,.72+.28*np.cos(np.linspace(0,1,w)*22))[None];g=tuple(map(float,GOLD));lot2(im,500,1000,330,GOLD,PNK);dia2(im,500,430,86,GOLD,PNK);dia2(im,500,190,52,GOLD,PNK);[lot2(im,x,y,k,GOLD,PNK) for x,y,k in((170,1010,120),(830,1010,120),(230,620,86),(770,620,86))]
hemband(im,1150,1300,PNK,n=14);[cv2.rectangle(im,(x,0),(x+30,h),g,-1) for x in(0,w-30)];im=cv2.GaussianBlur(im,(0,0),1.1)
zc=lambda y,u:-.108-.150*sm(1.0,.20,y)-.045*sm(.72,.55,y)+.014*np.cos(u*9.)*sm(1.0,.75,y)*sm(.1,.5,y)+.016*u*u
c1=drape('cape',.050,.215,1.012,.130,.105,zc,[1.012,.72,.42,.105],19,'ch',im,xc=.085,xs=-.075,nu=40,nv=50,th=.010,vp=.95,tc=A3(110,60,160))
buildhero('sida',[c1],dict(face=(mt(hf),2e-3),hair=(mt(HAIR),4e-3),bun=(mt(bun),4e-3),wrap=(WR,2e-3),skirt=(skirt,2e-3)))
