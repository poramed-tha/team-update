import sys;sys.path.insert(0,'../rm')
import human as H;from human import *
# อินทรชิต: ผ้าหน้า 19-20 ผ้าคลุม 21-23 (กลไก 24-28)
PR=dict(H.PROF);PR['w']=[(y,w*(1+.05*np.exp(-((y-8)/9.)**2))) for y,w in H.PROF['w']]
H.setup(NB=29,prof=PR,EC=A3(8.,25.2,21.5),gz=(14.8,24.6),eye=[(25.6,29.4),(21.6,29.8),(16.6,28.2),(11.6,25.8),(8.4,23.8),(9.6,21.2),(14.0,19.0),(19.4,19.4),(23.6,23.4)],EL=(21.2,.36),TL=((23.2,31.0),(26.8,32.4),(30.2,35.0)),MT=9.0,MW=8.8,MH=4.8,LIFT=-.030)
from male import *
b0=H.hface0
def kf0(X):
    Y=ab(X);d=b0(X);d=smin(d,ell(Y,A3(0,18.4,43.2),np.array([5.0,3.8,4.8])),2.6);d=smin(d,ell(Y,A3(5.0,17.0,40.6),np.array([3.7,3.0,4.0])),1.5);d=smin(d,cone(Y,A3(5,31.6,40.),A3(24,38.,31.5),3.6,2.6),3.6);d=smin(d,cone(Y,A3(0,33,39.),A3(0,24,41.),1.5,2.4),3.);d=smin(d,ell(Y,A3(20,10,28),np.array([8.,6.5,7.5])),5.)
    return smax(d,-ell(Y,A3(3.7,15.6,44.),np.array([1.5,1.1,2.])),.7)
H.hface0=kf0;hf_=H.hface
def ear_(X):Y=ab(X);d=hear(X);q=(Y-A3(45,36,-10))@nz(A3(.75,-.1,.66));return smin(d,smax(cone(Y,A3(38,28,-1),A3(56,52,-19),8.4,.5),np.abs(q)-2.2,1.6),2.5)
hface=lambda X:hf_(X,kf0,ear_)
SK=A3(86,160,82);SD=A3(40,92,40);HC=A3(30,24,28);HL_=A3(82,66,78)
FO=[(0,53),(6,55),(13,54),(20,50),(27,43),(30,29),(30,12),(26,0),(18,-10),(0,-14)]
HF_=[([(30,50,22),(35.5,30,19),(31.5,10,18.5)],4.4,2),([(32,30,-14),(42,14,-22),(44,0,-20)],8.0,2),([(26,24,-30),(35,6,-38),(38,-6,-34)],8.4,2),([(16,22,-38),(22,4,-48),(25,-9,-44)],8.8,2),([(5,22,-42),(8,2,-51),(10,-11,-48)],8.8,2),([(0,20,-42),(-1,2,-52),(-1,-12,-50)],7.6,1),([(33,40,-6),(44,28,-14),(47,16,-14)],6.6,2)]
hair=mkhair(HF_,FO)
brow=browf([(4.4,27.6),(11,32.4),(19,37.4),(28.4,41.0)],2.9,f0=kf0,t=1.9)
tusk=lambda X:horn(ab(X),[(9.6,6.8,39.6),(17.6,.6,45.6),(20.6,13.6,41.2)],3.0,.5,n=18)
pants=puff(.205,.100,.113,pl=.0026,n=12);H.setg(pants=pants)
bd=lambda X:hl.torso(mir(X))
gt=lambda X:.900+.50*np.abs(X[:,0])
def gor(X): # กรองคอแผงอกทอง
    b=skin(X);Y=mir(X);d=X[:,1]-gt(X);t=.0115+.0045*sm(.016,.006,d)+.0035*sm(.004,.0,np.abs(d-.045)-.004);al=(Y-S_)@du
    return smax(smax(b-t,np.maximum(np.maximum(-d,al-.010),X[:,1]-1.060),.004),-(b+.006),.002)
def pau(X): # เกราะไหล่ทองผายออก
    Y=X*[-1,1,1];b=hl.arm(Y);al=(Y-S_)@du;up=Y[:,1]-(S_[1]-.034+.10*np.clip(-al,0,1));t=.018+.034*sm(-.02,.060,al)**1.5+.005*sm(.0045,.001,np.abs(al-.040))+.006*sm(.012,.004,np.abs(al-.062))
    d=smax(b-t,np.maximum(al-.070,-(al+.038)),.006);d=smax(d,-up,.008);return smax(d,-(b-.004-.9*(t-.018)),.003)
def slv(X):Y=X*[-1,1,1];b=hl.arm(Y);al=(Y-S_)@du;return smax(smax(b-.0085,np.maximum(np.maximum(al-.140,.020-al),.012-hl.torso(Y)),.004),-(b+.006),.002)
MS=basems(hface,hair,None,brow,pants,sol=False);MS['face']=(mt(hface),*bb((-62,-8,-36),(62,86,54)),.55*hl.KH,22000)
MS['tusk']=(mt(tusk),*bb((3,-6,28),(27,20,54)),.42*hl.KH,2200);MS['gor']=(gor,(-.26,.85,-.19),(.26,1.10,.21),.0052,9000);MS['pau']=(pau,(.08,.86,-.16),(.36,1.12,.16),.0050,5200);MS['slv']=(slv,(.14,.78,-.12),(.38,1.02,.12),.0050,2200)
M=meshes(MS,'#CUT','../rm/inda3.py')
#CUT
from male import *
hl.GEMC[:]=[A3(30,18,190),A3(70,60,250)]
PU=A3(150,44,96);PUD=A3(78,18,44);MR=A3(66,30,140);MRd=A3(36,14,76);IN=A3(140,62,56);IND=A3(74,28,26)
facehead(M,SK,SD,HC,HL_,A3(74,92,150),A3(80,140,96),kf0,hface,hair,None,A3(24,96,84),A3(50,226,200),R=5.0,tw=6.8,browc=A3(18,16,20),lo=.42)
V,F=M['tusk']
for s,q in((1,'F'),(-1,'N')):VV,FF=(V,F) if s>0 else (V*[-1,1,1],F[:,::-1]);putp('tusk'+q,VV,FF,col=mx(A3(150,176,200),A3(242,250,254),sm(-.5,.5,vn(VV,FF)[:,1]+.4)),uvs=1.3)
dia=lambda w,t,b:[(0,t),(.6,t*.86),(w*.52,t*.30),(w,0),(w*.52,-b*.42),(.5,-b*.93),(0,-b),(-.5,-b*.93),(-w*.52,-b*.42),(-w,0),(-w*.52,t*.30),(-.6,t*.86)]
lot=[(-3.6,-3),(0,-3.6),(3.6,-3),(4.0,1.4),(2.2,5.4),(0,9.4),(-2.2,5.4),(-4.0,1.4)]
wing=[(0,-4),(5,-3.4),(9,0),(11.0,5.5),(12.2,11),(7.8,8.2),(5.6,4.4),(1.8,2.2)]
# กระบังหน้าทอง
CA,CX=A3(0,51,-4.),nz(A3(0,1,-.12))
lathe('brim',[(33,-4.4),(40.4,-4.4),(42.4,-3),(42.4,-.6),(40.8,.8),(40.2,2.4),(40.6,9.6),(42.2,10.6),(42.2,13),(40,14.2),(34,14.2)],CA,CX,'hd',seg=76,uvs=1.5,post=lambda p,n,C:carve(p,C,M_(CA),CX,2.2*hl.KH,9.8*hl.KH,18))
_q=hl.Q[-1]['V'];_z=M_(CA)[2];_d=_q[:,2]-_z;_q[:,2]=_d*np.where(_d<0,1.30,1.12)+_z;zs_=lambda a:np.cos(a)*(45.6 if np.cos(a)>0 else 53.)-4
for i in range(15):
    an=(i+1)*2*np.pi/16;k=1.65 if i%2 else 1.25;f_=1.+.35*max(0,np.cos(an));plaque('crl%d'%i,[(a*k,b*k*f_) for a,b in lot],A3(np.sin(an)*38.4,66.4-.12*(zs_(an)+4),zs_(an)*.985),(np.sin(an),.12,np.cos(an)),(0,1,0),2.6,1.7,curv=.012,nt=560,both=False,holes=((0,.3*k,1.7*k),))
plaque('gemF2',dia(17,33,20),A3(0,61.,43.2),(0,.12,1),(0,1,0),3.0,2.0,both=False,curv=.014,nt=2800);plaque('gemF',dia(11.4,20,14.),A3(0,61,46.4),(0,.12,1),(0,1,0),3.2,2.1,both=False,gemr=(0,0,6.8,10.),curv=.014)
plaque('wing',[(x*1.35,y*1.4) for x,y in wing],A3(12.5,58.5,41.),(.36,.12,1),(0,1,0),2.6,1.8,curv=.012,nt=1500);plaque('gemB2',dia(11,15,13),A3(0,56,-59.4),(0,.1,-1),(0,1,0),2.6,1.8,both=False,curv=.012);plaque('gemB',dia(6.5,9,8),A3(0,56,-61.6),(0,.1,-1),(0,1,0),2.6,1.8,both=False,gemr=(0,0,3.6,4.8),curv=.012)
# ชฎายอดชั้น
TA,TX_=A3(0,84,-9),nz(A3(0,1,-.17))
lathe('chedi',[(0,-3),(26.4,-3),(28.4,-1.4),(28.4,2.2),(26.4,3.8),(24.6,5.2),(24.0,8.6),(25.2,9.8),(25.2,12.6),(22.4,14.4),(19.8,16.2),(19.2,19.4),(20.4,20.6),(20.4,23.2),(17.4,25),(15.2,27),(14.6,30),(15.8,31.2),(15.8,33.6),(12.8,35.4),(10.8,37.6),(10.2,40.4),(11.2,41.6),(11.2,43.8),(8.4,45.6),(6.4,49.6),(7.4,50.8),(7.4,52.8),(4.8,55),(3.2,62),(1.6,70),(.2,76)],TA,TX_,'hd',seg=66,uvs=1.4,mod=lambda r,h,a:(.8*np.abs(np.cos(a*9)) if 5<h<9 or 16<h<20 or 27<h<30.5 or 37<h<41 else 0),post=lambda p,n,C:carve(p,C,M_(TA),TX_,-1.4*hl.KH,2.4*hl.KH,18))
for i in range(12):an=(i+.5)*2*np.pi/12;ex=A3(np.sin(an),0,np.cos(an));plaque('ctl%d'%i,[(a*.95,b*1.05) for a,b in lot],TA+TX_*3.+(ex-TX_*(ex@TX_))*27.6,ex,TX_,2.2,1.4,curv=.012,nt=300,both=False)
# หูทองทรงปีก + ต่างหู
wA=[(-8,-9),(-9,2),(-6,12),(-1,20),(7,29),(17,38),(29,49),(25.5,35),(23,25),(20,15),(16,6),(10,-3),(3,-9),(-3,-12)];ER_=A3(40.,24.5,-1);EN=(.70,.02,.70)
plaque('wgA',[(x*.92,y*.92) for x,y in wA],ER_,EN,(0,1,0),3.8,2.8,curv=.004,nt=3400,holes=((0,2,4.6),(9,17,3.4)),sp=False);plaque('wgB',[(x*.52,y*.62+1) for x,y in wA],ER_+A3(.70,0,.70)*2.6,EN,(0,1,0),3.4,2.2,curv=.004,nt=1500,sp=False)
for s,q in((1,'F'),(-1,'N')):
    c=A3(42.5*s,3.4,2.);gblob([(tuple(c+[0,6.6,0]),2.3),(tuple(c+[0,-9,0]),1.5)],n='erb'+q);plaque('erd'+q,[(0,6),(3.9,0),(0,-7),(-3.9,0)],c,(s*.75,0,.66),(0,1,0),2.8,1.5,both=False,sp=False,nt=700,gemr=(0,-.2,2.,3.))
# ตัว
bodybase(M,SK,SD,IN,IND,uvs=.9)
_im=np.zeros((420,900,3),np.uint8);hl.FBG=(0.,0.,0.);[flame(_im,150+300*i,350,230,(255.,)*3) for i in range(3)]
feet(M,SK,SD,None,0,nail=A3(120,196,140))
gm=lambda V,F,k=1.:glint(np.tile(GOLD*k,(len(V),1)),vn(V,F))
def gpost(p,n,C):d=p[:,1]-gt(p);s=C.max(1,keepdims=True)/250.;t=np.abs((np.abs(p[:,0])*26+.25)%1-.5)*2;z=(d-.029)/.0125;q=t*.95+np.abs(z);C=mx(C,GDK*.6*s,sm(.0022,.0009,np.abs(d-.0135))*.9+sm(.0022,.0009,np.abs(d-.045))*.9);return mx(C,GDK*.6*s,(np.abs(z)<1.05)*(.95*np.exp(-((q-.82)/.10)**2)+.8*np.exp(-((q-.42)/.07)**2)))
GI=np.zeros((420,1000,3),np.uint8);hl.FBG=(0.,0.,0.);[flame(GI,x,y,z,(255.,)*3) for x,y,z in((500,350,250),(250,250,190),(750,250,190),(90,170,130),(910,170,130))];GI=cv2.GaussianBlur(cv2.Canny(cv2.GaussianBlur(GI[...,0],(0,0),1.5),60,160),(0,0),2.2).astype(np.float32)/90
_g0=gpost
def gpost(p,n,C):C=_g0(p,n,C);s=C.max(1,keepdims=True)/250.;return mx(C,GDK*.62*s,rm1(GI,(p[:,0]/.27+.5)*999,(1.060-p[:,1])*4300).clip(0,1)*.85)
V,F=M['gor'];put('gor',V,F,wsk(V,F),col=gm(V,F),post=gpost,uvs=1.6)
def ppost(p,n,C):Y=mir(p);al=(Y-S_)@du;s=C.max(1,keepdims=True)/250.;e,g=frame(du)[1:];a=np.arctan2((Y-S_)@g,(Y-S_)@e);t=np.abs((a*9/(2*np.pi))%1-.5)*2;z=(al-.012)/.022;q=t*.95+np.abs(z);C=mx(C,GDK*.6*s,sm(.0024,.001,np.abs(al-.038))*.9);return mx(C,GDK*.6*s,(np.abs(z)<1.05)*(.95*np.exp(-((q-.82)/.10)**2)+.8*np.exp(-((q-.42)/.07)**2)))
V,F=M['slv'];Vp,Fp=M['pau']
def spt(p,n,C):Y=mir(p);al=(Y-S_)@du;e,g=frame(du)[1:];a=np.arctan2((Y-S_)@g,(Y-S_)@e);t=np.abs((a*6/(2*np.pi))%1-.5)*2;z=(al-.100)/.026;d=t*.9+np.abs(z);return mx(C,GOLD*.95,(np.abs(z)<1.2)*(sm(.12,.07,np.abs(d-.74))+sm(.34,.27,d))*.9)
for s,q in((1,'F'),(-1,'N')):
    f=lambda V,F:(V,F) if s>0 else (V*[-1,1,1],F[:,::-1]);v,g_=f(V,F);put('slv'+q,v,g_,wsm(warm(v,wtorso(v)),g_,3),col=mx(PUD,PU*1.05,sm(-.8,.7,vn(v,g_)[:,1]+.2)),post=spt,uvs=1.3);v,g_=f(Vp,Fp);W_=B(len(v),**{'c'+q:.62,'a'+q:.38});put('pau'+q,v,g_,W_,col=gm(v,g_),post=ppost,uvs=1.6)
sg=lambda X:np.minimum(gor(X),skin(X)-.004)
for s,q in((1,'A'),(-1,'B')):
    putstrap('xs'+q,[(s*x,y,z) for x,y,z in((0,.918,.14),(.055,.878,.13),(.110,.840,.10),(.150,.812,.02),(.13,.80,-.07),(.06,.82,-.12),(0,.85,-.13))],bd,.0125,.0085,wsk,False,90,.001)
zz=np.linspace(.02,.30,260);pz=lambda y:zz[np.where(sg(np.c_[zz*0,zz*0+y,zz])<.004)[0][-1]]/.005+.6;BZ=(bz+.150)/.005
bodyunit(lambda:(plaque('pd2',dia(15,14,17),A3(0,189,pz(.945)),(0,.24,1),(0,1,0),2.8,1.9,both=False,wf=wtorso,curv=.008),plaque('pd',dia(9.4,9,10.6),A3(0,189,pz(.945)+2.4),(0,.24,1),(0,1,0),3.,1.9,both=False,gemr=(0,.2,5.2,6.2),wf=wtorso),plaque('pdw',[(x*.95,y*.95) for x,y in wing],A3(9,190,pz(.95)-1.5),(.40,.2,1),(0,1,0),2.2,1.6,wf=wtorso,nt=1100),
 plaque('cb2',dia(16,14,20),A3(0,196,-24.5),(0,.25,-1),(0,1,0),2.8,2.0,both=False,wf=wtorso,curv=.008),plaque('cb',dia(7,7,8),A3(0,196,-27.2),(0,.25,-1),(0,1,0),2.8,1.8,both=False,gemr=(0,0,3.8,4.4),wf=wtorso)))
gcuff('aml',S_+du*.148,du,'a',.0610,.015,9)
o=(H_-dw*.050);gcuff('brc',o,dw,'e',.0490,.040,7,gem=5.0,ge=(-.9,.2,.5));gcuff('bre',E_+dw*.048,dw,'e',.0540,.012,12)
gcuff('kn',(K_*.50+F_*.50)+A3(0,-.010,0),(-.03,1,-.02),'k',.0680,.015,12);gcuff('sh',(F_[0]*1.0,.150,.0),(-.03,1,-.02),'k',.0520,.024,8,gem=5.0,ge=(-.35,0,1));gcuff('ak',(F_[0]*1.01,.092,-.006),(-.03,1,-.03),'k',.0480,.010,11)
# เอว
bf=lambda X:np.minimum(bd(X),hl.pants(X));sash('waA',.692,.034,.012,250,.05,MR,MRd,b0=bf);belt('belt',.674,.0215,.0135,lambda X:bf(X)-.012);belt('beltT',.722,.0060,.0090,lambda X:bf(X)-.006)
bodyunit(lambda:(plaque('bk2',dia(24,19,21),A3(0,135.6,BZ),(0,.02,1),(0,1,0),3.4,2.3,both=False,curv=.010,nt=2800,wf=bw),plaque('bkw',[(x*1.05,y*1.0) for x,y in wing],A3(14,135,BZ-2.4),(.40,.0,1),(0,1,0),2.4,1.7,wf=bw,nt=1200),plaque('bk',dia(15,13.4,14),A3(0,135.6,BZ+3.),(0,.02,1),(0,1,0),3.6,2.2,both=False,gemr=(0,0,8.,8.4),curv=.010,wf=bw)))
def fl(c,cs,n,h=620,s=190):return ctex(c,cs,n=n,bw=66,h=h,dots=True,s=s,side=44)
TX=dict(pu=fl(PU,PUD,3),mr=fl(MR,MRd,3),mb=fl(MR,MRd,4,560,150));hl.cloth_tex=lambda k:TX[k]
for s,q in((1,'F'),(-1,'N')):
    petal('fA'+q,s*20,s*112,.330,.650,.152,.124,.112,'mr',.62,th=.011,nu=40,nv=22);petal('fB'+q,s*24,s*104,.225,.655,.176,.146,.112,'pu',.58,th=.011,nu=38,nv=20);petal('fC'+q,s*98,s*184,.300,.652,.170,.138,.090,'mb',.5,th=.010,nu=36,nv=20)
zf=lambda y,u:bz+.174+.082*sm(.64,.46,y)-.012*u*u
im=ptex(PU*.72,PUD,ys=((905,270),(560,190)),b=66);[dia2(im,260,y,z,GOLD,PU*.72) for y,z in((250,52),(400,40))]
panel('front',.054,.084,.652,.225,.205,zf,(19,20),(.40,.48),th=.013,im0=im);f1=[0,[[0,.65,zf(.65,0)],[0,.44,zf(.44,0)],[0,.205,zf(.205,0)]],1,.07]
zc=lambda y,u:-.160-.285*sm(.98,.26,y)+.020*np.cos(u*9.)*sm(.98,.45,y)+.020*u*u
w,h=1200,1300;im=np.zeros((h,w,3),np.uint8);im[:]=mx(PUD*1.15,PU*1.12,.55+.45*np.cos(np.linspace(0,1,w)*20))[None];g=tuple(map(float,GOLD));bg=PU*1.0;hl.FBG=tuple(map(float,bg))
flame(im,600,1100,430,g);flame(im,600,720,170,g);[flame(im,x,1140,230,g) for x in(215,985)];[dia2(im,x,y,46,GOLD,bg) for x,y in((400,900),(800,900),(330,1130),(870,1130))]
cv2.rectangle(im,(0,1190),(w,h),tuple(map(float,GOLD*.95)),-1);[cv2.line(im,(0,y),(w,y),tuple(map(float,GDK)),6,cv2.LINE_AA) for y in(1202,1284)];[dia2(im,x,1243,26,GDK,GOLD) for x in range(40,w,80)]
for x in(0,w-54):cv2.rectangle(im,(x,0),(x+54,h),g,-1);cv2.line(im,(x+(44 if x==0 else 10),0),(x+(44 if x==0 else 10),h),tuple(map(float,GDK)),6)
c1=drape('cape',.150,.285,.985,.150,.125,zc,[.985,.70,.41,.125],21,'ch',cv2.GaussianBlur(im,(0,0),1.1),nu=46,nv=52,tc=A3(60,26,120),th=.011)
buildhero('inda',[f1,c1],dict(face=(mt(hface),2e-3),hair=(mt(hair),4e-3),body=(skin,2e-3),pants=(pants,2e-3),gor=(gor,2e-3)),rest=.75,pr=[[.18,0,0],[.185,.22,.18],[.185,.22,.18],[.18,.14,.08],[.18,.14,.08]])
