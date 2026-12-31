import sys;sys.path.insert(0,'../rm')
import human as H;from human import *
# ขุนช้าง: ชายผ้าคาด 19-20 (กลไก 21-25) ร่างอวบพุงกลม
for k,v in dict(aN=(-.232,.968,0),eN=(-.372,.782,-.008),hN=(-.462,.600,.050),cN=(-.075,1.0,0),lN=(-.118,.545,.012),kN=(-.168,.325,.022),fN=(-.180,.100,-.012),tN=(-.244,.020,.150)).items():J[k]=A3(*v);J[k[0]+'F']=A3(-v[0],v[1],v[2])
S_,E_,H_=J['aN'],J['eN'],J['hN'];du=nz(E_-S_);dw=nz(H_-E_);L_,K_,F_,T_=J['lN'],J['kN'],J['fN'],J['tN'];fd=nz((T_-F_)*[1,0,1]);fs=np.array([fd[2],0,-fd[0]])
H.setg(S_=S_,E_=E_,H_=H_,du=du,dw=dw,L_=L_,K_=K_,F_=F_,T_=T_,fd=fd,fs=fs)
arm0,leg0=hl.arm,hl.leg
def torso(X):d=ell(X,A3(0,.945,.004),np.array([.205,.120,.140]));d=smin(d,ell(X,A3(0,.765,.030),np.array([.238,.190,.212])),.06);d=smin(d,ell(X,A3(-.082,.935,.092),np.array([.088,.062,.054])),.035);d=smin(d,cone(X,A3(0,.98,0),A3(0,1.12,.010),.090,.082),.04);d=smin(d,cone(X,A3(-.03,1.03,-.010),A3(-.180,.995,-.006),.050,.050),.05);return smax(d,-ell(X,A3(0,.752,.246),np.array([.010,.014,.014])),.008)
def arm(X):return arm0(X)-.0120
def skin(X):Y=mir(X);return smin(torso(Y),arm(Y),.045)
def leg(X):return leg0(X)-.0060*sm(.0,.03,X[:,1])
def pants(X): # กางเกงพองถึงเข่า
    Y=mir(X);d=ell(Y,A3(0,.600,.018),np.array([.215,.110,.180]));e=A3(K_[0]-.004,.335,.012);t=cone(Y,L_+[-.02,-.02,.004],e,.142,.138);a=np.arctan2(Y[:,0]-e[0],Y[:,2]-e[2]);t=t-.0035*np.cos(a*13)*sm(.36,.27,X[:,1]);t=smax(t,.246-X[:,1],.075);return np.maximum(smin(d,t,.03),X[:,1]-.655)
H.setg(torso=torso,arm=arm,skin=skin,pants=pants,leg=leg)
PR=dict(w=[(-7,4),(-5,16),(-2,26),(2,32),(7,35),(13,35.4),(20,33.8),(28,31.6),(38,30.6),(46,29.),(54,25.),(61,18.),(66,10),(70,3),(84,1)],f=[(-7,26),(-5,33.),(-2,37.4),(3,39.6),(8,40.2),(14,40.4),(22,39.9),(30,41.),(38,42.2),(46,41.8),(54,38.6),(62,32),(70,22),(77,9),(83,-5)],b=[(-7,16),(-4,8),(0,-8),(6,-20),(15,-28),(30,-34),(50,-34),(68,-22),(83,-5)])
H.setup(NB=26,EC=A3(8.4,27.4,22.),ER=16.,prof=PR,gz=(15.0,26.6),eye=[(25.4,27.4),(21.6,30.4),(16.0,31.0),(11.0,28.8),(8.6,25.6),(10.4,23.0),(15.0,22.4),(20.4,23.0),(23.8,24.8)],EL=(23.4,.16),TL=((22.0,29.6),(24.4,29.0),(26.2,29.6)),MT=7.4,MW=10.4,MH=5.0,LIFT=.026)
from male import *
from kit6 import *
b0=H.hface0
def kf0(X): # แก้มย้อย คางสองชั้น จมูกกลมโต
    Y=ab(X);d=smin(smax(b0(X),X[:,1]-54,16.),ell(X,A3(0,36,-.5),np.array([32.4,38.5,39.5])),7.);d=smin(d,ell(Y,A3(21,10,27),np.array([14.,10.,13.])),6.);d=smin(d,ell(Y,A3(0,-4.4,29),np.array([16,5.4,10])),4.);d=smin(d,ell(Y,A3(0,17.6,42.6),np.array([4.6,3.6,4.2])),2.2);d=smin(d,ell(Y,A3(4.2,16.2,40.4),np.array([2.9,2.4,3.0])),1.5);d=smin(d,cone(Y,A3(5,33.5,40.),A3(22,40.5,33.),3.,2.4),4.);return smax(d,-ell(Y,A3(2.8,14.8,43.6),np.array([1.1,.8,1.5])),.5)
H.hface0=kf0;hf_=H.hface;eh=lambda X:hear(X,A3(38.0,22.0,-1.),1.36,-44.);hface=lambda X:hf_(X,kf0,eh)
SK=A3(146,186,244);SD=A3(78,106,206);HC=A3(28,24,28);HL_=A3(74,66,72)
_L=[([(0,25,-40),(30,28,-44),(43,23,-14)],9.,7.),([(0,11,-45),(36,16,-50),(50,11,-15)],11.,8.5),([(0,-3,-41),(30,-3,-46),(43,-1,-18)],9.5,7.)]
def hair(X): # หัวล้านกลาง ผมข้างและท้ายทอยม้วนเป็นลอนใหญ่
    Y=ab(X);h=kf0(X);r=np.maximum(X[:,1]-(38+.10*X[:,2]),X[:,2]-(11-.20*np.abs(X[:,1]-28)));r=np.maximum(r,-8-X[:,1]);d=smax(h-3.2,r,2.4)
    a=np.arctan2(Y[:,0],-X[:,2]-4)
    for P,q0,q1 in _L:d=smin(d,lk(Y,P,q0,q1,14,1.2)-.9*np.sin(a*13+X[:,1]*.42),2.0)
    for x,y,z,q in((45,23,-13,8.6),(50,10,-14,9.6),(44,-2,-17,7.8)):p=Y-A3(x,y,z);n=np.linalg.norm(p,axis=1);t=np.arctan2(p[:,1],p[:,2]);d=smin(d,n-q-1.3*np.sin(t+n*.95)*sm(1.,4,n),1.8)
    d=smin(d,lk(Y,[(33,36,12),(36.5,28,8),(36,19,8)],3.2,.4,10),2.);d=smax(d,-(h+1.),1.);return smax(d,-(eh(X)-1.2),1.)
brow=browf([(4.6,33.0),(11.5,38.4),(19,42.2),(28,41.0)],3.4,f0=kf0,t=2.0)
def mst(X):Y=ab(X);d=lk(Y,[(.2,11.2,42.6),(9.5,8.0,46.),(17.5,9.8,42.)],3.7,1.9,18,1.4);return smin(d,lk(Y,[(16.6,9.4,42.6),(24,9.6,38.5),(23.2,17.,38.2)],2.1,.35,14,1.6),1.2)
al_=lambda X:(mir(X)-S_)@du
opn=lambda y:np.interp(y,[.62,.74,.90,1.03],[.128,.122,.080,.062])
def jack(X): # เสื้อคลุมเปิดอก แขนกว้าง
    Y=mir(X);b=skin(X);a=al_(X);w=sm(-.01,.03,torso(Y)-arm(Y));r=np.maximum(np.maximum(.640-X[:,1],X[:,1]-1.062),np.where(w>.02,a-.205,-9));f=np.minimum(opn(X[:,1])-np.abs(X[:,0]),X[:,2]+.02);return smax(smax(smax(b-.0165-.017*sm(.05,.20,a)*w-.008*sm(.78,.64,X[:,1]),r,.004),f,.004),-(b+.010),.002)
def inn(X):b=skin(X);return smax(smax(b-.0065,np.maximum(np.maximum(.868+.30*np.abs(X[:,0])-X[:,1],X[:,1]-1.005-.35*np.abs(X[:,0])),np.maximum(np.abs(X[:,0])-.13,.02-X[:,2])),.004),-(b+.008),.002)
MS=basems(hface,hair,None,brow,pants);K=hl.KH
MS.update(face=(mt(hface),*bb((-56,-12,-40),(56,86,54)),.56*K,21000),body=(skin,(-.55,.55,-.21),(.55,1.13,.28),.0090,13000),pants=(pants,(-.34,.22,-.21),(.34,.70,.25),.0088,8000),leg=(leg,(-.33,-.005,-.12),(-.06,.39,.21),.0052,8000),sole=(H.sole if 0 else sole,(-.33,-.005,-.13),(-.06,.03,.22),.0045,1500),mst=(mt(mst),*bb((-36,2,28),(36,28,52)),.5*K,3600),jack=(jack,(-.46,.61,-.24),(.46,1.10,.28),.0068,15000),inn=(inn,(-.15,.86,.0),(.15,1.06,.24),.0046,3600))
M=meshes(MS,'#CUT','../rm/chang3.py')
#CUT
from male import *
from kit6 import *
hl.GEMC[:]=[A3(34,14,170),A3(110,80,255)]
MR=A3(58,36,112);MRd=A3(30,16,58);RD=A3(66,38,166);RDD=A3(34,16,92);GN=A3(60,84,34);GND=A3(30,46,14);CRM=A3(190,212,230);G2=A3(70,178,232)
def broc(u,v): # ลายดอกพุ่มทองสลับแถว
    r=np.floor(v);u=u+.5*(r%2);x=np.abs(u%1-.5);y=np.abs(v%1-.5);d=x*1.05+y*.95;t=np.arctan2(v%1-.5,u%1-.5);q=np.hypot(u%1-.5,v%1-.5);f=q-.17-.10*np.abs(np.cos(t*3));m=np.maximum(np.exp(-((d-.49)/.028)**2)*.75,sm(.03,-.02,np.abs(f)-.022));return np.maximum(m,sm(.075,.05,q))
def bpat(p,k=1.):
    Y=mir(p);a=al_(p);arm_=(torso(Y)-arm(Y)>.0)&(a>.0);e,g=frame(du)[1:];th=np.arctan2((Y-S_)@g,(Y-S_)@e);u=np.where(arm_,th*8/(2*np.pi),np.arctan2(p[:,0],p[:,2]-.01)*18/(2*np.pi));v=np.where(arm_,a/.058,p[:,1]/.058)*k;return broc(u,v)
facehead(M,SK,SD,HC,HL_,A3(100,110,214),A3(108,120,244),kf0,hface,hair,None,A3(24,50,96),A3(50,120,190),R=5.0,tw=8.2,browc=A3(20,18,24),lo=.55)
V,F=M['mst'];putp('mst',V,F,col=mx(A3(12,10,14),A3(62,56,62),sm(-.2,.9,vn(V,F)@nz(A3(-.2,.85,.45)))),uvs=1.2)
earg((40.5,2.8,2.),1.55)
def bp(p,n,C):x,y=np.abs(p[:,0]),p[:,1];return mx(C,SD*.8,.55*np.exp(-((x/.012)**2+((y-.752)/.015)**2))*(p[:,2]>.15))
bodybase(M,SK,SD,GN,GND,post=bp,ppost=lambda p,n,C:mx(C,G2*(C.max(1,keepdims=True)/90.).clip(.4,1.05),.92*broc(np.arctan2(mir(p)[:,0]-K_[0]*.75,p[:,2]-.01)*9/(2*np.pi),p[:,1]/.062)),uvs=1.0);feet(M,SK,SD,A3(26,30,44),1,sc=A3(30,30,42),nail=A3(180,208,248))
wr=lambda V,F:wsm(warm(V,wtorso(V)),F,6)
V,F=M['jack'];a=sma(ao(V,vn(V,F)),F);put('jack',V,F,wr(V,F),col=mx(MRd,MR,a),post=lambda p,n,C:mx(C,G2*(C.max(1,keepdims=True)/112.).clip(.35,1.05),.95*bpat(p)),uvs=1.25)
V,F=M['inn'];put('inn',V,F,wsk(V,F),col=mx(CRM*.6,CRM,sm(-.9,.4,vn(V,F)[:,1]+.5)),uvs=1.)
bj=lambda X:np.minimum(jack(X),skin(X))
jz=lambda y,x:(lambda z:z[np.where(bj(np.c_[z*0+x,z*0+y,z])<.002)[0][-1]])(np.linspace(0,.34,300))
for s,q in((1,'F'),(-1,'N')): # สาบทองกว้าง
    yy=np.array([1.040,1.0,.94,.88,.82,.76,.70,.655]);putstrap('trm'+q,[(s*(opn(y)+.018),y,jz(y,s*(opn(y)+.018))) for y in yy],bj,.0185,.0085,wsk,False,90,.001);putstrap('trl'+q,[(s*(opn(y)+.0385),y,jz(y,s*(opn(y)+.0385))) for y in yy],bj,.0042,.0095,wsk,False,90,.001)
aa=np.linspace(.42,2*np.pi-.42,17);putstrap('hem',[(.26*np.sin(a),.658,.01+.24*np.cos(a)) for a in aa],bj,.0165,.0085,wsk,False,130,.001);putstrap('hem2',[(.26*np.sin(a),.684,.01+.24*np.cos(a)) for a in aa],bj,.0038,.0095,wsk,False,130,.001)
for h,w,t in((.183,.0190,.0085),(.152,.0040,.0090)):
    for s,q in((1,'N'),(-1,'F')):e,g=frame(nz(du*[s,1,1]))[1:];o=(S_+du*h)*[s,1,1];putstrap('cf%d'%int(h*1000)+q,[o+(e*np.cos(b)+g*np.sin(b))*.10 for b in np.linspace(0,2*np.pi,13)[:-1]],bj,w,t,lambda V,F:wsm(warm(V,wtorso(V)),F,3),True,90,.001)
cull('body',jack,.003)
cl=[(0,.985,.12),(-.070,1.015,.08),(-.100,1.060,.0),(-.07,1.078,-.07),(0,1.085,-.10),(.07,1.078,-.07),(.100,1.060,.0),(.070,1.015,.08)]
# สร้อยทองลูกใหญ่ + จี้ทับทิม
ncl=[(0,.950,.16),(-.055,.985,.13),(-.098,1.035,.05),(-.080,1.075,-.05),(0,1.085,-.10),(.080,1.075,-.05),(.098,1.035,.05),(.055,.985,.13)];ni=lambda X:np.minimum(np.minimum(bj(X),inn(X)),skin(X));beads('nk',ncl,ni,34,.0128,lambda V,F:B(len(V),ch=1.),True,None,.001);pz=pzf(ni);py=184.;bodyunit(lambda:brooch('pd',(0,py,pz(py*.005)+1.),(0,.22,1),12.5,None,lambda V,F=None:B(len(V),ch=1.),k=10,gem=.46));bodyunit(lambda:plaque('pdg',[(5.2*np.cos(t),6.4*np.sin(t)) for t in np.linspace(0,2*np.pi,25)[:-1]],A3(0,py,pz(py*.005)+4.4),(0,.22,1),(0,1,0),3.4,2.6,both=False,sp=False,gemr=(0,0,4.2,5.2),wf=lambda V,F=None:B(len(V),ch=1.),nt=900))
gcuff('brc',H_-dw*.052,dw,'e',.0520,.018,9,gem=3.6,ge=(-.9,.2,.5));gcuff('brd',H_-dw*.084,dw,'e',.0555,.008,9)
# ผ้าคาดพุงแดง ปมใหญ่ ชายลายทอง
bf=lambda X:np.minimum(torso(mir(X))-.022,pants(X)+.004);sash('waA',.655,.052,.018,170,.10,RD,RDD,b0=bf,nt=7500,z=1.15);kz=(pzf(lambda X:np.minimum(bf(X)-.018,skin(X)))(.655))*.005
knot('knt',(.045,.655,kz+.014),.042,RD*1.06,RDD,bw)
zf=lambda y,u:kz-.004+.020*sm(.64,.45,y)-.040*sm(.45,.25,y)-.010*u*u+.006*np.cos(u*7.)
def hang(w):
    im=ptex(RD,RDD,w=w,h=1000,ys=(),b=20);cv2.rectangle(im,(0,860),(w,1000),tuple(map(float,GDK)),-1);cv2.rectangle(im,(0,872),(w,985),tuple(map(float,RDD)),-1);[dia2(im,x,928,40,GOLD,RDD) for x in range(w//6,w,w//3)];cv2.rectangle(im,(0,858),(w,872),tuple(map(float,GOLD)),-1);flame(im,w//2,840,150,tuple(map(float,GOLD)));return im
panel('front',.045,.072,.640,.275,.265,zf,(19,20),(.40,.48),th=.014,im0=hang(400),xc=.040);f1=fch(zf,.64,.265);im3=hang(340);hl.cloth_tex=lambda k:im3;panel('rsF',.030,.050,.640,.380,.355,lambda y,u:zf(y,u)-.016,(19,20),(.40,.48),th=.012,im0=im3,xc=.132)
PV=M_(A3(0,-7,6)) # สัดส่วนอวบเตี้ยตามชีต: ตัวกว้าง พุงยื่น ขาสั้น หัวโต
def fat(X,W):
    x,y,z=X.T;ar=sum(W[:,BI[k+q]] for k in 'aeh' for q in 'NF').clip(0,1);hd=(W[:,BI['hd']]+W[:,24+0:].sum(1)*0+W[:,hl.NB-5:].sum(1)*(hl.NB-5>BI['hd'])).clip(0,1);a=np.abs(x);sg=np.sign(x)
    sat=lambda v,c:v/(1+(v/c)**4)**.25
    lo=sm(.27,.20,y);dx=.58*((1-lo)*sat(a,.205)+lo*.142*sm(0,.06,a));dy=-.130*((y-.14)/.48).clip(0,1);dz=z*(.40*sm(.25,.42,y)*sm(1.06,.84,y)+.06*sm(.25,.42,y))
    B_=np.c_[x+sg*dx,y+dy,z+dz];A_=np.c_[x+sg*.113*sm(0,.06,a),y-.130,z*1.16];S=PV+(X-PV)*[1.31,1.10,1.19]+[0,-.130,0]
    A_=S_*0+A_;return B_*(1-ar-hd)[:,None]+A_*ar[:,None]+S*hd[:,None]
buildhero('chang',[f1],dict(face=(mt(hface),2e-3),body=(skin,2e-3),pants=(pants,2e-3),jack=(jack,2e-3)),pr=[[.33,0,0],[.29,.28,.23],[.29,.28,.23],[.22,.15,.11],[.22,.15,.11]],warp=fat)
