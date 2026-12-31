import sys;sys.path.insert(0,'../rm')
import human as H;from human import *
# พิเภก: โซ่ หน้า 19-20 ผ้าคลุม 21-23 (กลไก 24-28)
for k,v in dict(aN=(-.212,.972,0),eN=(-.338,.780,-.012),hN=(-.428,.592,.042),cN=(-.068,1.0,0),lN=(-.108,.545,.012),kN=(-.158,.325,.022),fN=(-.176,.100,-.012),tN=(-.236,.020,.150)).items():J[k]=A3(*v);J[k[0]+'F']=A3(-v[0],v[1],v[2])
S_,E_,H_=J['aN'],J['eN'],J['hN'];du=nz(E_-S_);dw=nz(H_-E_);L_,K_,F_,T_=J['lN'],J['kN'],J['fN'],J['tN'];fd=nz((T_-F_)*[1,0,1]);fs=np.array([fd[2],0,-fd[0]])
H.setg(S_=S_,E_=E_,H_=H_,du=du,dw=dw,L_=L_,K_=K_,F_=F_,T_=T_,fd=fd,fs=fs)
arm0,tor0,leg0=hl.arm,hl.torso,hl.leg
def torso(X):s=np.array([1.13,1,1.06]);return tor0(X/s)
def arm(X):return arm0(X)-.003
def skin(X):Y=mir(X);return smin(torso(Y),arm(Y),.038)
def pants(X):
    Y=mir(X);d=ell(Y,A3(0,.600,.012),np.array([.172,.105,.132]));t=cone(Y,L_+[-.018,-.02,.004],K_+[-.006,.045,0],.112,.104);t=smin(t,cone(Y,K_+[0,.04,0],K_+[-.002,-.055,-.004],.096,.068),.03);d=smin(d,t,.03);return np.maximum(np.maximum(d,-(X[:,1]-.245)),X[:,1]-.652)
def leg(X):return leg0(X)-.003*sm(.0,.03,X[:,1])
H.setg(torso=torso,arm=arm,skin=skin,pants=pants,leg=leg)
# โครงหน้าเฉพาะตัว: กรามเหลี่ยมกว้างกว่าหน้าผาก คางสั้น จมูกบานแบน แก้มหนา
PR=dict(w=[(-5,4),(-3.8,14),(-1.5,23.5),(2,29.6),(7,32.8),(13,33.8),(20,33.0),(28,31.4),(38,30.6),(48,30),(58,25),(68,15),(76,6),(84,2)],f=[(-5,28),(-3.5,34.5),(-1,38.0),(3,40.4),(8,42.0),(14,42.6),(22,41.6),(30,41.),(36,42.4),(45,42.),(53,39),(60,33),(67,24),(75,10),(84,-6)],b=[(-5,18),(-3.5,12),(0,-2),(6,-15),(15,-23),(30,-26),(50,-26),(70,-16),(84,-4)])
H.setup(NB=29,EC=A3(7.5,28.5,24.5),ER=16.,gz=(14.0,27.6),prof=PR,eye=[(24.4,30.8),(21,32.6),(15.5,31.2),(10.4,28.6),(8.4,26.6),(10.6,23.6),(15.5,22.6),(21,24.8)],MT=11.6,MW=9.6,MH=6.0,LIFT=-.022,CR=1.,EL=(23.0,.32),TL=((22.4,32.6),(25.5,33.6),(28.5,35.4)),SM=.6,LV=40.)
SK=A3(98,150,72);SD=A3(52,86,34);GRN=A3(66,96,34);GRD=A3(36,54,16);CR=A3(196,222,244);CRS=A3(128,164,200);MAR=A3(50,30,138);MRD=A3(26,14,78)
base0=H.hface0
def dface0(X):
    Y=ab(X);d=base0(X);d=smin(d,cone(Y,A3(5,33.5,42.),A3(23,40.,33.5),4.2,3.0),4.);d=smin(d,ell(Y,A3(0,20.4,44.4),np.array([6.2,4.4,5.4])),3.);d=smin(d,ell(Y,A3(6.6,18.8,41.4),np.array([4.6,3.6,4.6])),1.6)
    d=smin(d,ell(Y,A3(23.5,14,28.5),np.array([9.5,8,9])),6);d=smin(d,ell(Y,A3(0,9.,34.5),np.array([14.5,7.,10.])),5.);d=smin(d,cone(Y,A3(0,38,41.),A3(0,27,42.4),1.8,2.8),3.);d=smin(d,ell(Y,A3(0,-1.2,34),np.array([9,4,6])),4.)
    return smax(d,-ell(Y,A3(4.8,16.8,45.4),np.array([1.9,1.3,2.4])),.8)
H.hface0=dface0
df=lambda X:hface(X,dface0,lambda X:hear(X,A3(36.5,25,-3.),1.0,-46.),.9)
brow=browf([(5.0,32.6),(12,36.4),(20,39.6),(27,41.6)],2.7,f0=dface0,t=2.0)
def browW(X): # ขนคิ้วขาวหนาเป็นช่อ ปลายงอน
    Y=ab(X);d=None
    for P,r in(([(5.6,37.4,46.),(14,41.6,45),(23,43.6,37)],2.9),([(15,41.4,43.5),(25,45.,38),(33,50.8,30)],3.1),([(20,42.4,40.5),(29,43.6,34),(37,46.6,27)],2.7),([(9,39.6,45.5),(15,45.0,44.6),(21,49.6,41)],2.2)):e=horn(Y,P,r,.35,n=12);d=e if d is None else smin(d,e,1.4)
    return d
tusk=lambda X:horn(ab(X),[(9.4,7.4,40.0),(13.6,4.4,45.6),(15.2,18.4,43.6)],3.1,.4,n=16)
FO=spl([(0,56),(12,57),(24,54),(31,46),(33,30),(33,10),(28,-4),(14,-12)],30,False);FO=np.r_[FO,np.c_[-FO[1:-1,0],FO[1:-1,1]][::-1]]
def hdome(X):d=ell(X,A3(0,46,-4),np.array([37.5,44,40]));return smin(d,ell(X,A3(0,22,-17),np.array([33,26,27])),7)
def hair(X):
    Y=ab(X);d=hdome(X);d=d-groove(X,1.5,11,(0,92,-10))*sm(5,-1,d);d=smax(d,-np.maximum(polysd(FO,X[:,0],X[:,1]),4-X[:,2]),1.8)
    for P,r in(([(26,22,-22),(31,8,-28),(34,3,-31)],7),([(12,16,-36),(15,6,-40),(17,0,-41)],8),([(2,14,-38),(3,5,-42),(1,-1,-42)],8)):d=smin(d,horn(Y,P,r,.4,n=12),2.5)
    return smax(d,-(hear(X,A3(36.5,25,-3.),1.0,-46.)-1.2),1.)
def vcut(X):return np.maximum(np.abs(X[:,0]+.012)-np.clip(.012+.34*(X[:,1]-.775),0,.2),-X[:,2]) # ช่องคอวี
fold=lambda X:0.
def robe(X):
    Y=mir(X);b=skin(X);al=(Y-S_)@du;ar=sm(-.01,.02,torso(Y)-arm(Y));ff=.006*sm(.10,.175,al)*ar;o=np.maximum(X[:,1]-1.060+.35*np.abs(X[:,0])*0,np.maximum(.640-X[:,1],np.minimum(al-.178,.03)-3*np.maximum(0,arm(Y)-torso(Y)+.004)));return smax(smax(smax(b-.0160-ff-fold(X),o,.004),-vcut(X),.004),-(b+.010),.002)
def inner(X):b=skin(X);return smax(smax(b-.0065-.0010*np.sin((X[:,1]+X[:,0])*170),np.maximum(np.maximum(vcut(X)-.022,X[:,1]-1.03),np.maximum(.66-X[:,1],np.abs(X[:,0])-.135)),.003),-(b+.008),.002)
cowl_=lambda X:np.minimum(robe(X),skin(X)-.012)
hl.allsdf=lambda X:np.minimum(np.minimum(skin(X),pants(X)),leg(mir(X)));hl.allh=lambda X:np.minimum(np.minimum(df(X),tusk(X)),hair(X))
MS=dict(face=(mt(df),*bb((-52,-8,-36),(52,86,54)),.52*hl.KH,22000),brow=(mt(brow),*bb((-34,24,12),(34,50,54)),.45*hl.KH,2600),browW=(mt(browW),*bb((-42,30,20),(42,58,54)),.48*hl.KH,4600),tusk=(mt(tusk),*bb((2,-2,28),(34,28,54)),.42*hl.KH,2000),hair=(mt(hair),*bb((-46,-16,-56),(46,96,30)),.95*hl.KH,9000),
 body=(skin,(-.51,.55,-.17),(.51,1.13,.18),.0088,11000),robe=(robe,(-.42,.62,-.18),(.42,1.09,.20),.0062,14000),inner=(inner,(-.16,.64,.0),(.16,1.06,.19),.0055,3600),pants=(pants,(-.33,.23,-.17),(.33,.72,.19),.009,7000),leg=(leg,(-.34,-.005,-.12),(-.07,.36,.21),.0052,8000))
M=meshes(MS,'#CUT','../rm/phip3.py')
#CUT
from p4 import *
hl.GEMC[:]=[A3(30,20,200),A3(60,50,240)]
V,F=M['face'];N=vn(V,F);a=sma(aoh(V,N,lo=.45),F);W=np.maximum(wsm(whead(V),F,1),0)
def dx(P,n,C,put):
    x,y,z=np.abs(P[:,0]),P[:,1],P[:,2];C=put(C,A3(96,132,62),.5*np.exp(-((x-5.5)/5)**2-((y-19)/4)**2)*(z>38));C=mx(C,A3(24,40,14),sm(.8,-.2,ell(np.c_[x,y,z],A3(4.8,16.8,45.4),np.array([2.1,1.5,2.6])))*.9);return put(C,A3(150,206,124),.38*np.exp(-((x-12)/9)**2-((y-49)/4.)**2)*(z>25))
putp('face',V,F,W,col=mx(SD,SK,a),post=facep(SK,SD,A3(88,84,176),f0=dface0,blush=A3(104,140,100),extra=dx),uvs=1.8)
V,F=M['brow'];putp('brow',V,F,col=A3(22,22,24),uvs=.8);V,F=M['browW'];N=vn(V,F);putp('browW',V,F,col=mx(A3(150,160,184),A3(236,242,250),sm(-.6,.6,N[:,1]+.35*N[:,2])),uvs=1.1)
V,F=M['hair'];N=vn(V,F);a=sma(aoh(V,N,lo=.45),F);putp('hair',V,F,col=mx(A3(14,12,16),A3(36,32,38),a),uvs=.8)
eyeset(ir0=A3(30,48,120),ir1=A3(10,10,40),glow=A3(60,90,190),R=5.2,lidc=mx(SD,SK,.8),skinc=SK);mouthbits(tw=7.6,tz=38.0)
V,F=M['tusk'];iv=lambda V,F:mx(A3(170,190,210),A3(244,250,253),sm(-.5,.5,vn(V,F)[:,1]+.4))
for s,q in((1,'F'),(-1,'N')):VV,FF=(V,F) if s>0 else (V*[-1,1,1],F[:,::-1]);putp('tusk'+q,VV,FF,col=iv(VV,FF),uvs=1.3)
# ---------- แว่นผลึกม่วงตาขวา
MC=A3(-16.6,28.6,43.4);MX=nz(A3(-.27,.02,1))
lathe('mono',[(12.2,-4.5),(14.0,-4.5),(15.6,-2.8),(15.9,-.6),(14.8,1.0),(14.9,2.4),(13.6,3.4),(12.2,2.6),(12.0,.4)],MC,MX,'hd',seg=60,uvs=2.,mod=lambda r,h,a:(.35*np.cos(a*24) if r>15.4 else 0))
def lens(p,n,C):
    P=U_(p)-MC;e=nz(np.cross([0,1,0],MX));g=np.cross(MX,e);x,y=P@e/12.4,P@g/12.4;r=np.hypot(x,y);c=mx(A3(236,150,120),A3(150,30,92),sm(-.75,.65,y+.35*x));c=mx(c,A3(255,226,206),.85*np.exp(-((x-.12)/.42)**2-((y+.38)/.30)**2));c=mx(c,A3(110,20,60),sm(.62,1.0,r)*.75)
    R=np.random.default_rng(3)
    for _ in range(26):u,v=R.uniform(-.8,.8,2);c=mx(c,A3(255,245,250),sm(.045,.015,np.abs(x-u)+np.abs(y-v)))
    return mx(c,A3(255,255,255),.95*sm(.20,.12,np.hypot((x+.42)*.75+(y-.46)*.4,(y-.46)*1.5)))
v,f=sph(A3(0,0,0),1.,40,16,np.pi*.5);ax_,e_,g_=frame(MX);lv=MC+(v[:,:1]*e_+v[:,1:2]*g_)*12.6+v[:,2:]*4.6*ax_-ax_*1.2;f=f if trimesh.Trimesh(lv,f,process=False).face_normals[0]@MX>0 else f[:,::-1];putp('lensC',M_(lv),f,col=A3(200,90,130),post=lens,uvs=3.)
def wire(n,P,r=.95,b='hd'):
    Q=spl(P,26,False);L=[(*rod(a,b_,r,r,9,((0,1),(1,1))),GOLD) for a,b_ in zip(Q[:-1],Q[1:])];V,F,_=cat(L);putp(n,M_(V),F,b=BI[b],col=glint(np.tile(GOLD,(len(V),1)),vn(V,F)),uvs=1.4)
wire('mwA',[(-31.5,25,37),(-35,18,27),(-37.5,15,14),(-39,20,3)],1.15);wire('mwB',[(-4.,31,45.6),(-1.5,32.6,46.6),(1.5,31.6,46.4)],1.2);gblob([((-31.2,25.4,37.4),2.1),((-3.8,31,46),1.7)],n='mwC')
# ---------- มงกุฎ
dia=lambda w,t,b:[(0,t),(.6,t*.86),(w*.52,t*.30),(w,0),(w*.52,-b*.42),(.5,-b*.93),(0,-b),(-.5,-b*.93),(-w*.52,-b*.42),(-w,0),(-w*.52,t*.30),(-.6,t*.86)]
lot=[(-3.6,-3),(0,-3.6),(3.6,-3),(4.0,1.4),(2.2,5.4),(0,9.4),(-2.2,5.4),(-4.0,1.4)]
CA,CX=A3(0,51,-1.),nz(A3(0,1,-.10))
lathe('brim',[(33,-4),(41.2,-4),(43,-2.6),(43,-.2),(41.4,1.2),(40.8,2.6),(40.8,9.4),(42.4,10.4),(42.4,12.8),(40.2,14),(36,14)],CA,CX,'hd',seg=72,uvs=1.5,post=lambda p,n,C:carve(p,C,M_(CA),CX,2.4*hl.KH,9.6*hl.KH,18))
_q=hl.Q[-1]['V'];_z=M_(CA)[2];_q[:,2]=(_q[:,2]-_z)*1.07+_z
for i in range(13):
    an=(i+1)*2*np.pi/14;k=1.42 if i%2 else 1.15;c_=CA+CX*15+A3(np.sin(an)*38.6,0,np.cos(an)*41.)*1.;plaque('crl%d'%i,[(a*k,b*k) for a,b in lot],c_-A3(0,.10*(c_[2]-2),0),(np.sin(an),.10,np.cos(an)),(0,1,0),2.4,1.6,curv=.012,nt=420,both=False)
plaque('gemF2',dia(14,27.,19.),A3(0,61.,46.4),(0,.10,1),(0,1,0),3.0,2.0,both=False,curv=.012,nt=2200);plaque('gemF',dia(10.4,17.,13.5),A3(0,60.5,49.8),(0,.10,1),(0,1,0),3.2,2.1,both=False,gemr=(0,-.2,6.4,8.6),curv=.012)
TA,TX_=A3(0,81,-7),nz(A3(0,1,-.17))
lathe('chedi',[(0,-3),(25,-3),(26.4,-1.2),(26.4,2.4),(24.4,4),(22.4,5.4),(23.6,6.6),(23.6,10.2),(20.6,12),(18.8,14.5),(18.2,17),(19.4,18.2),(19.4,21.4),(16.4,23.2),(14.6,26),(14,29),(15,30.2),(15,33),(12.4,34.6),(10.6,38),(10,41),(10.8,42),(10.8,44.4),(8.4,46),(6.6,51),(7.2,52),(7.2,54),(5,56),(3.4,63),(1.8,71),(.2,78)],TA,TX_,'hd',seg=64,uvs=1.4,mod=lambda r,h,a:(.9*np.abs(np.cos(a*8)) if 12<h<17 or 23.5<h<29 or 35<h<41 else 0),post=lambda p,n,C:carve(carve(p,C,M_(TA),TX_,6.4*hl.KH,10.4*hl.KH,14),C*0+C,M_(TA),TX_,18*hl.KH,21.6*hl.KH,12) if 0 else carve(p,C,M_(TA),TX_,6.4*hl.KH,10.4*hl.KH,14))
# ---------- ปีกหูทอง
wA=[(-7,-8),(-8.5,2),(-6,12),(-1,20),(6,27),(15,35),(26,45),(24,33),(22.5,25),(27,27),(23,17),(19,11),(22.5,11.5),(16,3),(9,-3),(2,-9)]
wB=[(-6,8),(-8.5,-2),(-7,-13),(-1,-21),(8,-24.5),(17,-21),(24,-13),(28,-4),(19,-8.5),(12,-9),(8,-4),(4,2)]
ER_=A3(39.,28,2);EN=(.66,.0,.75)
plaque('wgA',wA,ER_,EN,(0,1,0),4.2,3.0,curv=.004,nt=3200,holes=((0,2,4.4),),sp=False);plaque('wgB',wB,ER_-A3(.4,4,0),EN,(0,1,0),3.8,2.8,curv=.004,nt=2400,holes=((.5,-12,4.2),),sp=False)
plaque('wgC',[(-3.4,-4),(-3.8,4),(1,12),(8,19),(17,29),(14,17),(8,7),(3,-2)],ER_+A3(EN[0],0,EN[2])*2.6,EN,(0,1,0),3.4,2.2,curv=.004,nt=1500,sp=False)
plaque('fhm',[(0,8.4),(1.3,3.2),(3.0,-.6),(1.1,-2.6),(0,-7.6),(-1.1,-2.6),(-3.0,-.6),(-1.3,3.2)],A3(0,41.4,43.6),(0,.06,1),(0,1,0),1.6,1.0,both=False,curv=.01,nt=900)
# ---------- ตัว
V,F=M['body'];W=wsm(warm(V,wtorso(V)),F,16);N=vn(V,F);a=sma(ao(V,N),F);put('body',V,F,W,col=mx(SD*.9,SK,a),uvs=.8)
cg=lambda p,C:(C.max(1,keepdims=True)/250.).clip(.4,1.05)
V,F=M['robe'];W=wsm(warm(V,wtorso(V)),F,14);N=vn(V,F);a=sma(ao(V,N)*(.62+.38*sm(-.5,.7,N@nz(A3(-.2,.8,.5)))),F);put('robe',V,F,W,col=mx(CRS*.85,CR*1.08,a),uvs=1.1)
V,F=M['inner']
def gpt(p,n,C):u=(p[:,1]-p[:,0]*.9)*20;w=(p[:,1]+p[:,0]*.9)*20;d=np.maximum(np.abs(u%1-.5),np.abs(w%1-.5));return mx(C,GOLD*.92,sm(.12,.09,d)*.9+sm(.485,.495,d)*.55)
put('inner',V,F,wsm(warm(V,wtorso(V)),F,4),col=mx(GRD,GRN*1.15,sm(-.5,.6,vn(V,F)[:,1]+.4)),post=gpt,uvs=1.2)
cull('body',lambda X:np.minimum(robe(X),inner(X)),.001)
rb=lambda X:np.minimum(robe(X),skin(X)-.0160);wsk=lambda V,F:wsm(warm(V,wtorso(V)),F,4)
for s,q in((1,'A'),(-1,'B')):putstrap('vee'+q,[(-.012+s*(.012+.34*(y-.775))+s*.004,y,.14) for y in(.782,.84,.90,.96,1.01)]+[(-.012+s*.105,1.045,.03)],rb,.0100,.0085,wb,False,64,.001)
V,F=M['pants'];W=wsm(wleg(V),F,8);N=vn(V,F);a=ao(V,N);hl.PT,hl.PW=cKDTree(V),W;RG=rigid(hl.PT,W);put('pants',V,F,W,col=mx(GRD*.8,GRN*1.05,a),uvs=.8)
V0,F0=M['leg'];N0=vn(V0,F0);a=ao(V0,N0);nl=np.zeros(len(V0))
for s_,r0,l,r1 in TO:c=FT(l-r1*.55,s_*1.06,r1*1.55);nl=np.maximum(nl,sm(1.05,.80,np.linalg.norm((V0-c)/[r1*.72,r1*.62,r1*.72],axis=1))*(N0[:,1]>.2))
cl=mx(mx(SD,SK,a),A3(170,220,170),nl*.85);sh_=sm(.112,.118,V0[:,1]);cl=mx(cl,mx(GRD,GRN*1.05,a),sh_)
def shp(p,n,C):Y=mir(p);t=np.arctan2(Y[:,0]-F_[0],Y[:,2]-F_[2]);y=(p[:,1]-.185)/.05;k=np.abs((t*6/(2*np.pi))%1-.5)*2;d=k*.9+np.abs(y);return mx(C,GOLD*.9,(sm(.09,.05,np.abs(d-.62))+sm(.24,.18,d))*(np.abs(y)<1.05)*.9)
for s,q in((1,'N'),(-1,'F')):
    V,F=(V0,F0) if s>0 else (V0*[-1,1,1],F0[:,::-1]);put('leg'+q,V,F,wleg(V,False),col=cl,post=shp,uvs=1.0)
    putring('ank'+q,(F_[0]*s*1.0+.002*s,.122,-.006),(.03*s,1,-.03),.0545,.0545,.0155,.0105,lambda V,_:B(len(V),**{'k'+q:1.}),12,both=False);putring('cuf'+q,((K_[0]*.93+F_[0]*.07)*s,.252,.012),(.03*s,1,-.03),.0735,.0735,.0165,.0105,lambda V,_:B(len(V),**{'k'+q:1.}),14,both=False)
    o=(H_-dw*.047)*[s,1,1];ax=dw*[s,1,1]
    def bp(p,n,C,o=o,ax=ax):q_=p-o;h=(q_@ax)/.034;e,g=frame(ax)[1:];t=np.arctan2(q_@g,q_@e);k=np.abs((t*5/(2*np.pi))%1-.5)*2;d=k*.95+np.abs(h);return mx(C,GOLD*.92,(sm(.10,.06,np.abs(d-.72))+sm(.30,.24,d))*(np.abs(h)<1.1)*.92)
    lathe('brc'+q,[(.036,-.058),(.0560,-.056),(.0580,-.040),(.0572,-.01),(.0585,.03),(.0600,.056),(.036,.058)],o,ax,'e'+q,seg=48,unit=False,col=GRN*1.1,post=bp,uvs=1.2)
    for i,h in enumerate((-.055,.056)):lathe('brg%s%d'%(q,i),[(.045,h-.0100),(.0615,h-.0100),(.0655,h-.0055),(.0630,h),(.0655,h+.0055),(.0615,h+.0100),(.045,h+.0100)],o,ax,'e'+q,seg=48,unit=False,mod=lambda r,h,a:.0012*np.cos(a*14)*(r>.064))
c=S_+du*.170;putring('armlet',c,du,.0720,.0730,.0185,.0110,lambda V,q:B(len(V),**{'a'+q:.75,'e'+q:.25}),14)
# ---------- คอ เข็มขัด
ncl=[(0,.985,.12),(-.050,1.010,.09),(-.078,1.045,.02),(-.062,1.070,-.05),(0,1.072,-.08),(.062,1.070,-.05),(.078,1.045,.02),(.050,1.010,.09)]
putstrap('collar',ncl,rb,.0200,.0110,wb,True,110,.001);putstrap('collarE',[(x*1.0,y-.026,z) for x,y,z in ncl],rb,.0060,.0095,wb,True,110,.002)
zz=np.linspace(.02,.30,260);pz=lambda y:zz[np.where(np.minimum(rb(np.c_[zz*0,zz*0+y,zz]),inner(np.c_[zz*0,zz*0+y,zz]))<.004)[0][-1]]/.005+.6
kh,h0=hl.KH,hl.HD0;bw=lambda V:B(len(V),hips=1.)
def bodyunit(f):
    hl.KH,hl.HD0=.005,A3(0,0,0);f();hl.KH,hl.HD0=kh,h0
def fshell(c0,w,t,nf,sl):return lambda X:(lambda b:smax(smax(b-t-.0024*np.sin((X[:,1]+sl*X[:,0])*nf),np.maximum(np.abs(X[:,1]-c0)-w,np.abs(X[:,0])-.205),.004),-(b+.012),.002))(np.minimum(skin(X),pants(X)))
V,F=mesh(fshell(.700,.040,.0215,260,.08),(-.28,.62,-.19),(.28,.79,.21),.006,5200);put('waA',V,F,wsm(wtorso(V),F,3),col=mx(MRD,MAR*1.1,sm(-1,.6,vn(V,F)[:,1]+.4)),uvs=1.)
putring('belt',(0,.668,bz),(0,1,0),.1800,.1420,.0205,.0120,lambda V,q:bw(V),20,both=False,sg=96,e=A3(1,0,0));putring('beltT',(0,.734,bz-.002),(0,1,0),.1640,.1280,.0070,.0100,lambda V,q:B(len(V),hips=.3,sp=.7),1,both=False,sg=96,e=A3(1,0,0))
BZ=(bz+.156)/.005
bodyunit(lambda:(plaque('buckle2',dia(21,19,18),A3(0,136.5,BZ+.6),(0,.02,1),(0,1,0),3.2,2.2,both=False,curv=.010,nt=2400,wf=bw),plaque('buckle',dia(14.5,14,13.5),A3(0,136.5,BZ+3.6),(0,.02,1),(0,1,0),3.4,2.1,both=False,gemr=(0,0,7.2,7.2),curv=.010,wf=bw),plaque('pend2',dia(13.4,12.5,14.5),A3(0,194,pz(.97)),(0,.30,1),(0,1,0),2.4,1.8,both=False,wf=wtorso),plaque('pend',dia(9.0,8.6,10.2),A3(0,194,pz(.97)+2.2),(0,.30,1),(0,1,0),2.8,1.8,both=False,gemr=(0,.2,4.6,5.2),wf=wtorso)))
# ---------- ชายเสื้อครีม + ผ้าแดงข้าง + ผ้าหน้าเขียว
def crm(h=700,n=3):
    im=ctex(CR,CRS,n=0,bw=64,h=h,dots=True,side=34);[flame(im,int(1000*(i+.5)/n),h-150,190,tuple(map(float,GOLD))) for i in range(n)];return im
mr=ctex(MAR,MRD,n=0,bw=40,h=760,dots=False,side=40);[dia2(mr,500,y,60,GOLD,MAR) for y in(200,360,520,660)]
TX=dict(crm=crm(),crB=crm(640,4),mar=mr,mrB=ctex(MAR*.8,MRD*.8,n=0,bw=30,h=500,dots=False));hl.cloth_tex=lambda k:TX[k]
for s,q in((1,'F'),(-1,'N')):
    petal('puB'+q,s*16,s*150,.390,.645,.172,.140,.112,'mrB',.6,th=.007);petal('puA'+q,s*20,s*112,.430,.648,.178,.147,.158,'crm',.62,th=.010,nu=40,nv=22);petal('puD'+q,s*100,s*182,.400,.646,.176,.144,.122,'crB',.5,th=.010,nu=36,nv=20)
petal('stlL',14,50,.400,.652,.188,.158,.165,'mar',.62,th=.010,nu=22,nv=24)
zf=lambda y,u:bz+.172+.082*sm(.64,.46,y)-.012*u*u
im=ptex(GRN,GRD,ys=((900,270),),b=62);[dia2(im,260,y,z,GOLD,GRN) for y,z in((210,44),(340,58),(480,44))];cv2.line(im,(260,120),(260,600),tuple(map(float,GOLD)),7,cv2.LINE_AA)
panel('front',.054,.088,.650,.210,.190,zf,(19,20),(.40,.48),th=.012,im0=im);f1=[0,[[0,.65,zf(.65,0)],[0,.44,zf(.44,0)],[0,.190,zf(.190,0)]],1,.07]
# ---------- ผ้าพาดแดง + ผ้าคลุมไหล่ครีมมีจีบ + ผ้าคลุมหลังเขียวขอบครีม
ed=lambda c,cs,w,h,b=26:(lambda im:(cv2.rectangle(im,(0,0),(b,h),tuple(map(float,GOLD)),-1),cv2.rectangle(im,(w-b,0),(w,h),tuple(map(float,GOLD)),-1),im)[-1])(np.tile(mx(cs,c,(.70+.30*np.cos(np.linspace(0,1,w)*np.pi*4)))[None],(h,1,1)).clip(0,255).astype(np.uint8).copy())
st=ed(MAR,MRD,300,900,24);[dia2(st,150,y,46,GOLD,MAR) for y in range(90,900,150)]
ribbon('stole',[(.060,.690,.16),(.064,.80,.15),(.078,.92,.13),(.098,1.01,.06),(.100,1.045,-.02),(.095,1.02,-.09)],rb,lambda t:.026+.006*t,.0085,st,wsk,m=60,nu=18,fold=lambda u,v:.0030*(np.cos((u-.5)*np.pi*4)*.5+.5),off=.002)
cw=ed(CR,CRS,500,1200,34)
def cow(n,D,off,k): # ผ้าคลุมไหล่พาดหลังเป็นชั้น
    ribbon(n,[(-.165*k,1.02,.075),(-.195*k,1.025,.0),(-.150*k,.985-D*.6,-.095),(0,.955-D,-.135),(.150*k,.985-D*.6,-.095),(.195*k,1.025,.0),(.165*k,1.02,.075)],rb,lambda t:.034+.020*np.sin(np.pi*t),.0100,cw,wsk,m=80,nu=26,fold=lambda u,v:.0070*(np.cos((u+.04*np.sin(v*9))*np.pi*5)*.5+.5),off=off)
cow('cwA',.020,.004,1.0);cow('cwB',-.045,.012,.86)
zc=lambda y,u:-.178-.285*sm(.98,.30,y)+.022*np.cos(u*9.)*sm(.98,.45,y)+.020*u*u
w,h=1100,1200;im=np.zeros((h,w,3),np.uint8);im[:]=mx(CRS,CR,.6+.4*np.cos(np.linspace(0,1,w)*20))[None];P_=np.array([(300,0),(800,0),(945,1010),(155,1010)]);g=tuple(map(float,GOLD));cv2.fillPoly(im,[P_],tuple(map(float,GRN*1.12)),cv2.LINE_AA);cv2.polylines(im,[P_],True,g,20,cv2.LINE_AA);lot2(im,550,900,290,GOLD,GRN*1.12);[(lot2(im,x,930,120,GOLD,GRN*1.12)) for x in(270,830)];dia2(im,550,330,86,GOLD,GRN*1.12)
for sg in(1,-1):
    for y,z in((210,150),(470,130)):cv2.ellipse(im,(550+sg*130,y),(z,40),sg*-28,0,300,g,12,cv2.LINE_AA)
hemband(im,1070,1200,CR,n=12);[cv2.rectangle(im,(x,0),(x+30,h),g,-1) for x in(0,w-30)];im=cv2.GaussianBlur(im,(0,0),1.1)
c1=drape('cape',.105,.255,.985,.150,.120,zc,[.985,.70,.41,.120],21,'ch',im,nu=44,nv=52,tc=A3(40,60,24),th=.011)
# ---------- สมุดโหราศาสตร์ห้อยเอวซ้าย
BKC=A3(28,42,66)
def book():
    c=A3(43.5,112.5,24);nr=nz(A3(.86,.12,.5));up=A3(0,1,0);cov=[(-10,-13.5),(10,-13.5),(10,13.5),(-10,13.5)]
    for i,(d,k,h) in enumerate(((0,1.,1.4),(6.6,1.,1.4))):
        plaque('bk%d'%i,[(x*k,y*k) for x,y in cov],c+nr*d,nr,up,h,1.0,both=False,sp=False,wf=RG,nt=900);kk=hl.Q[-1]['k'];V=hl.Q[-1]['V'];kk['col']=np.tile(BKC,(len(V),1))
        def cp(p,n,C,c=c+nr*d):
            q=p/.005-c;u=nz(np.cross(up,nr));x,y=q@u,q@up;b=np.maximum(np.abs(x)-10,np.abs(y)-13.5);r=np.hypot(x,y*1.);t=np.arctan2(y,x);s=np.abs(((t/(2*np.pi)*8)%1)-.5)*2;return mx(BKC*(.6+.6*sm(-.6,.8,n[:,1]+n[:,2]))[:,None],GOLD,np.maximum.reduce([sm(.35,.15,np.abs(b+1.6)),sm(.4,.15,np.abs(r-3.6)),sm(.5,.1,np.abs(r-(5.0+2.6*s))),sm(1.2,.8,r)]))
        kk['post']=cp;kk['uvs']=1.8
    V=[];q=[(-9.2,-12.6),(9.2,-12.6),(9.2,12.6),(-9.2,12.6)];u=nz(np.cross(up,nr))
    for d in(.6,6.2):
        for x,y in q:V.append(c+nr*d+u*x+up*y)
    V=np.array(V);F=np.array([(0,1,2),(0,2,3),(4,6,5),(4,7,6),(0,4,5),(0,5,1),(1,5,6),(1,6,2),(2,6,7),(2,7,3),(3,7,4),(3,4,0)]);F=F if trimesh.Trimesh(V,F).volume>0 else F[:,::-1];putp('bkp',M_(V),F,RG(M_(V)),col=A3(176,214,238),post=lambda p,n,C:C*(.80+.20*sm(-.2,.6,np.sin(((p/.005-c)@nr)*7)))[:,None],uvs=1.4)
bodyunit(book)
buildhero('phip',[f1,c1],dict(face=(mt(df),2e-3),hair=(mt(hair),4e-3),robe=(robe,2e-3),pants=(pants,2e-3)),rest=.75,pr=[[.18,0,0],[.19,.22,.18],[.19,.22,.18],[.19,.15,.08],[.19,.15,.08]])
