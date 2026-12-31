import sys;sys.path.insert(0,'../rm')
import human as H;from human import *
H.setup(NB=31) # โซ่: หน้า 19-20 ผ้าแดงหลัง 21-22 ผ้าขาว 23-25 หน้า(กลไก) 26-30
SK=A3(142,206,182);SD=A3(84,142,120);HC=A3(38,30,34);HL_=A3(92,74,82)
FO=spl([(0,58),(14,57),(22,53),(26.6,46),(29.2,38),(29.9,28),(29.5,14),(26,0),(18,-10),(0,-14)],30,False);FO=np.r_[FO,np.c_[-FO[1:-1,0],FO[1:-1,1]][::-1]]
HB_=[([(0,10,-32),(0,-2,-37),(2,-8,-31)],9,1),([(13,9,-31),(15,-2,-35),(21,-6,-30)],9,2),([(24,14,-24),(28,3,-30),(34,2,-37)],9,2),([(27,16,-14),(32,4,-17),(42,3,-19)],8,2),([(24,10,-8),(26,-3,-12),(33,-6,-11)],7,2),([(13,6,-12),(13,-5,-15),(19,-9,-11)],7,2),([(20,24,-32),(26,12,-42),(27,13,-50)],8,2)]
HF_=[([(16,57,34),(28,49,27.5),(34,38,17)],6,2),([(31.5,46,19),(33.0,32,18),(30.4,17,17.5)],4.6,2),([(8,59,38),(19,54,34),(28,43,25)],4.5,2)]
def hair(X):
    Y=ab(X);d=ell(Y,A3(0,42,-4),np.array([36.2,42,43.5]));d=smin(d,ell(Y,A3(0,18,-19),np.array([29,20,22])),6);d=locks(X,d,HB_,3.);d=d-groove(X,1.2,11,(0,100,-10))*sm(6,-1,d);d=smax(d,-np.maximum(polysd(FO,X[:,0],X[:,1]),6-X[:,2]),1.5);d=locks(X,d,HF_,1.6);return smax(d,-(hear(X)-1.2),1.)
brow=browf([(7.9,31.9),(17,37.4),(23.2,39.0),(28.2,36.6)],2.0,t=.9)
rho=lambda X:np.sqrt(X[:,0]**2*.92+(X[:,2]+.004)**2*1.25+((1.065-X[:,1])*.86)**2)
def colR(X):t=np.arctan2(X[:,0],X[:,2]);return .158+.0075*np.abs(np.cos(t*9))+.036*np.exp(-(t/.23)**2)-.012*np.exp(-((np.abs(t)-3.14)/.7)**2)
crr=lambda X:colR(X)-rho(X)
collar=lambda X:(lambda d:shell(skin,lambda X:np.maximum(-d,.079-rho(X)),.0125+.0050*sm(.0065,.0085,d)*0+.0055*np.exp(-((d-.0055)/.0045)**2)+.0045*np.exp(-((rho(X)-.088)/.006)**2)+.0035*np.exp(-((d-.050)/.004)**2),.003)(X))(crr(X))
allb=lambda X:np.minimum(np.minimum(skin(X),pants(X)),shleg(X));hl.allsdf=allb
hl.allh=lambda X:np.minimum(hface(X),hair(X))
MS=dict(face=(mt(hface),*bb((-49,-8,-36),(49,86,46)),.52*hl.KH,20000),hair=(mt(hair),*bb((-48,-14,-56),(48,88,44)),.85*hl.KH,15000),brow=(mt(brow),*bb((-32,26,12),(32,44,45)),.45*hl.KH,2600),
 body=(skin,(-.47,.55,-.16),(.47,1.13,.17),.0085,13000),pants=(pants,(-.29,.25,-.16),(.29,.72,.18),.009,7000),leg=(shleg,(-.30,-.005,-.10),(-.05,.36,.20),.0055,7000),collar=(collar,(-.26,.80,-.17),(.26,1.10,.18),.0055,9000))
M=meshes(MS,'#CUT','../rm/rama3.py')
#CUT
hl.GEMC[:]=[A3(70,130,10),A3(110,190,40)]
# ---------- หัว
V,F=M['face'];N=vn(V,F);a=sma(aoh(V,N,lo=.5),F);W=np.maximum(wsm(whead(V),F,1),0);putp('face',V,F,W,col=mx(SD,SK,a),post=facep(SK,SD,A3(96,132,150),blush=A3(120,164,190)),uvs=1.9)
V,F=M['hair'];N=vn(V,F);P_=U_(V);a=sma(aoh(V,N,lo=.45),F);g=groove(P_,1.,11,(0,100,-10));putp('hair',V,F,col=mx(HC*.45,HC,a)+(HL_-HC)*(sm(-.1,.35,g)*sm(25,75,P_[:,1])*.55)[:,None],uvs=.9)
V,F=M['brow'];putp('brow',V,F,col=A3(30,24,30),uvs=.8)
eyeset(lidc=mx(SD,SK,.8),skinc=SK);mouthbits()
sk0=lambda X:smin(ell(X,A3(0,42,-4),np.array([36.4,41.4,42.4])),hface0(X),3);hl.skm=mt(sk0)
pp=[(0,60,42),(11,61,39),(22,59.5,30),(31,55,17),(35.5,49.5,6)]
bp=[(35.8,55,2),(35.5,55,-14),(29,47.5,-31),(15,41.5,-42),(0,38,-45)]
for n,q in(('crown',[(-x,y,z) for x,y,z in pp[::-1]]+pp[1:]),('crownB',[(-x,y,z) for x,y,z in bp]+bp[::-1][1:])):
    band(n,q,4.6,3.6,.8,84,hl.skm);band(n+'t',[(x*.985,y+6.6,z*.985) for x,y,z in q],1.7,2.6,1.,64,hl.skm);band(n+'b',[(x*1.0,y-5.6,z*1.0) for x,y,z in q],1.2,2.2,.5,64,hl.skm)
dia=lambda w,t,b:[(0,t),(.6,t*.86),(w*.52,t*.30),(w,0),(w*.52,-b*.42),(.5,-b*.93),(0,-b),(-.5,-b*.93),(-w*.52,-b*.42),(-w,0),(-w*.52,t*.30),(-.6,t*.86)]
lot=[(-3.6,-3),(0,-3.6),(3.6,-3),(4.0,1.4),(2.2,5.4),(0,9.4),(-2.2,5.4),(-4.0,1.4)]
for i,(x,y,z,nr,k) in enumerate([(16.5,68.2,34.,(.42,.3,1),1.),(24.5,67.4,24.2,(.8,.3,.75),1.1),(31.8,64.,11,(1,.25,.35),1.5),(26.5,55.8,-33,(.75,.2,-.85),1.2),(14.5,50.,-42.2,(.4,.2,-1),1.1)]):plaque('lot%d'%i,[(a*k,b*k) for a,b in lot],A3(x,y,z),nr,(0,1,0),2.4,1.7,curv=.012,nt=800,holes=((0,.4*k,1.8*k),))
plaque('gemF2',dia(13.5,21.,20.),A3(0,67.,41.4),(0,.30,1),(0,1,0),2.4,1.8,both=False,curv=.016,nt=2200)
plaque('gemF',dia(9.8,16.,15.),A3(0,67.,44.),(0,.30,1),(0,1,0),2.8,2.0,both=False,gemr=(0,-.2,6.0,8.8),curv=.016)
for s_,q in((1,'F'),(-1,'N')):band('rib'+q,[(s_*x,y,z) for x,y,z in[(9,74,33),(9.5,80,22),(8.5,84,8)]],1.8,2.,.4,26,hl.skm)
wing=[(0,-4),(5,-3.4),(9,0),(11.0,5.5),(12.2,11),(7.8,8.2),(5.6,4.4),(1.8,2.2)]
plaque('wing',wing,A3(10.5,64.5,40.6),(.34,.28,1),(0,1,0),2.6,1.8,curv=.012,nt=1500)
kan=[(-12.5,-23),(-8.5,-20.5),(-4,-13.5),(4,-8.5),(10,-4.5),(12.6,1.5),(12.2,7),(18.5,11.5),(17.5,24.5),(9.5,17),(4,13.6),(-1.5,7),(-8,2.5),(-12.4,-4.5),(-14,-14)]
plaque('kan',kan,A3(39.5,45,1.),(1,.02,.30),(0,1,0),3.2,2.2,holes=((-5.5,-6,3.2),(4,2,3.4),(11.5,10.5,2.6)),curv=.006,nt=3000)
kan2=[(-10,-9),(-3,-10.5),(4.5,-6.5),(8.6,1),(8.5,8),(12.5,18.5),(3.5,12.5),(-4,6),(-9.5,0)]
plaque('kan2',kan2,A3(37.2,57.5,-22),(1,.05,-.42),(0,1,0),2.8,2.0,holes=((-2,-2,3.2),),curv=.006,nt=1600)
for n,y,r in(('erA',14.5,3.0),('erB',9.4,2.6)):V,F=sph(A3(34.5,y,4.5),r,16,10);[putp(n+q,M_(V*[a,1,1]),F if a>0 else F[:,::-1],b=hl.HB,col=glint(np.tile(GOLD,(len(V),1)),nz((V-A3(34.5,y,4.5))*[a,1,1])),uvs=1.5) for a,q in((1,'F'),(-1,'N'))]
plaque('gemB',dia(11,18,15),A3(0,42,-46.6),(0,.20,-1),(0,1,0),2.6,2.0,both=False,gemr=(0,-.3,5.0,7.2),curv=.013)
plaque('wingB',wing,A3(8,41,-45.4),(.35,.18,-1),(0,1,0),2.2,1.7,curv=.012,nt=1300)
CA=A3(0,87,-11);CX=A3(0,1,-.10)
def cmod(r,h,a): # กลีบบัวรอบชั้น
    return (.9*np.abs(np.cos(a*9)) if 1<h<9 and r>17 else .55*np.abs(np.cos(a*8)) if 14<h<20 and r>12 else .4*np.abs(np.cos(a*7)) if 26<h<30.5 else 0)
def cpost(p,n,C):
    o,ax=M_(CA),nz(CX)
    for h0,h1,n_ in((-4.5,.6,14),(2.6,9.2,18),(15.2,20.2,16),(26.4,30.4,14)):C=carve(p,C,o,ax,h0*.95*hl.KH,h1*.95*hl.KH,n_)
    return C
hd0,kh0=hl.HD0,hl.KH
lathe('chedi',[(r*.93,h*.95) for r,h in [(0,-8),(21.5,-8),(23.4,-6.8),(23.4,-5.2),(21.4,-4.4),(20.9,.4),(23.0,1.4),(23.0,2.8),(20.4,3.4),(18.8,6),(18.2,9),(15.6,10.2),(15.0,11.6),(17.2,12.6),(17.2,14.2),(15.2,15),(13.6,17.5),(12.4,20),(10.6,21.2),(10.2,22.6),(12.0,23.6),(12.0,25.2),(10.4,26),(9.4,28.4),(8.2,30.6),(6.8,31.6),(6.6,33),(8.0,34),(8.0,35.4),(6.2,36.6),(5.0,38.6),(4.6,40.2),(5.8,41.2),(5.8,42.4),(4.6,43.6),(3.6,47),(2.5,53),(1.4,59),(.2,65)]],CA,CX,'hd',seg=72,uvs=1.6,mod=cmod,post=cpost)
# ---------- ตัว
V,F=M['body'];W=wsm(warm(V,wtorso(V)),F,16);N=vn(V,F);a=sma(ao(V,N),F);put('body',V,F,W,col=mx(SD*.9,SK,a),uvs=1.)
V,F=M['pants'];W=wsm(wleg(V),F,8);N=vn(V,F);a=ao(V,N);hl.PT,hl.PW=cKDTree(V),W;put('pants',V,F,W,col=mx(CDK*.75,CRM*1.02,a),uvs=.9)
def legc(V,N):
    p=V-np.array([F_[0],0,F_[2]]);f=p@fd;y=V[:,1];a=ao(V,N);c=np.tile(A3(188,214,232),(len(V),1));sh=shoe(V)<shaft(V)+.004;top=glint(np.tile(GOLD,(len(V),1)),N);c=np.where(sh[:,None],top,c);c=mx(c,A3(40,72,120),sm(.019,.015,y));op=sm(.004,.0,np.abs(np.hypot((f-.035)*.9,(y-.075)*1.3)-.045)-.004)*sh;c=mx(c,GDK*.8,op*.8);bd=sm(.262,.255,y)*sm(.185,.192,y);c=mx(c,A3(52,92,44),bd);return c*(.55+.45*a)[:,None]
V0,F0=M['leg'];N0=vn(V0,F0)
for s,q in((1,'N'),(-1,'F')):
    V,F=(V0,F0) if s>0 else (V0*[-1,1,1],F0[:,::-1]);put('leg'+q,V,F,wleg(V,False),col=legc(V0,N0),uvs=1.1)
V,F=M['collar'];r=rho(V);t=np.arctan2(V[:,0],V[:,2]);N=vn(V,F);c=glint(np.tile(GOLD,(len(V),1)),N)
def colp(p,n,C):
    r=rho(p);d=colR(p)-r;t=np.arctan2(p[:,0],p[:,2]);s=C.max(1,keepdims=True)/252.;o=sum(np.exp(-((d-q)/.0018)**2) for q in(.009,.046,.053));C=mx(C,GDK*.8*s,.85*o.clip(0,1));k=np.abs((t*9/np.pi+.5)%1-.5);z=(((d-.028)/.034+.5)%1-.5)*2*(34/33);e=np.abs(k)*2.3+np.abs(z)*.95;C=mx(C,GDK*.8*s,.8*np.exp(-((e-.72)/.11)**2)*(np.abs(z)<1));return mx(C,GHI*s,.7*sm(.36,.22,e))
put('collar',V,F,wsm(warm(V,wtorso(V)),F,4),col=c,post=colp,uvs=1.3)
rings();bracer()
for y,h,n in((.268,.021,'cufA'),(.180,.013,'cufB')):putring(n,(K_[0]*.93+F_[0]*.07-.002 if y>.2 else F_[0]+.004,y,.012 if y>.2 else .002),(.03,1,-.03),.0735 if y>.2 else .057,.0735 if y>.2 else .057,h,.0105,bone('k'),14)
putring('belt',(0,.655,bz),(0,1,0),.1500,.1190,.024,.0105,lambda V,q:B(len(V),hips=1.),22,both=False,sg=96,e=A3(1,0,0))
zz=np.linspace(.02,.25,200);PZ=zz[np.where(skin(np.c_[zz*0,zz*0+.90,zz])<.012)[0][-1]]/.005+.6
bw=lambda V:B(len(V),hips=1.);kh,h0=hl.KH,hl.HD0
def bodyunit(f):
    hl.KH,hl.HD0=.005,A3(0,0,0);f();hl.KH,hl.HD0=kh,h0
bodyunit(lambda:(plaque('buckle',dia(13,17,16),A3(0,131,28.8),(0,.02,1),(0,1,0),3.6,2.2,both=False,gemr=(0,0,5.2,7.2),wf=bw),plaque('buckW',[(x*.8,y*.8) for x,y in wing],A3(7,130,27.6),(.35,0,1),(1,.25,0),2.4,1.6,wf=bw,nt=1300),
 plaque('pend2',dia(11.5,14.5,17.5),A3(0,180,PZ),(0,.16,1),(0,1,0),2.2,1.8,both=False,wf=wtorso),plaque('pend',dia(8.2,10.5,12.5),A3(0,180,PZ+2.),(0,.16,1),(0,1,0),2.8,1.8,both=False,gemr=(0,.4,4.6,6.4),wf=wtorso)))
R_=A3(44,30,164);RS=A3(26,16,84);G_=A3(56,96,30);GS=A3(28,50,16)
TX=dict(red=ctex(R_,RS,n=5,bw=120,s=120,yb=165),green=ctex(G_,GS,n=0,bw=34,dots=False),sash=ctex(A3(40,22,176),RS,n=0,bw=1,side=1,dots=False));hl.cloth_tex=lambda k:TX[k]
for s,q in((1,'F'),(-1,'N')):
    petal('grA'+q,s*8,s*106,.262,.640,.149,.117,.090,'green',.55);petal('grB'+q,s*90,s*185,.255,.639,.147,.115,.080,'green',.5)
    petal('rdA'+q,s*8,s*104,.215,.642,.153,.121,.096,'red',.62,th=.007);petal('rdB'+q,s*86,s*186,.212,.641,.151,.120,.086,'red',.5,th=.007)
c=np.linspace(0,2*np.pi,9)[:-1];putstrap('sash',[(np.sin(t)*.158,.624-.010*np.cos(t),bz+np.cos(t)*.126) for t in c],lambda X:np.minimum(pants(X),skin(X)),.0125,.012,lambda V,F:B(len(V),hips=1.),True,90,.010);hl.P[-1]['k'].update(col=np.tile(A3(44,26,178),(len(hl.P[-1]['V']),1)),post=None);hl.P[-1]['k'].pop('post')
zf=lambda y,u:bz+.146+.070*sm(.64,.50,y)-.012*u*u
panel('front',.054,.102,.640,.310,.232,zf,(19,20),(.42,.50),im0=ptex(G_,GS,ys=((420,235),(660,245),(890,240)),b=70));f1=[0,[[0,.64,zf(.64,0)],[0,.46,zf(.46,0)],[0,.232,zf(.232,0)]],1,.075]
zb=lambda y,u:bz-.146-.050*sm(.64,.30,y)+.012*u*u
c1=drape('backR',.045,.085,.640,.285,.235,zb,[.64,.44,.235],21,'hips',ptex(R_,RS,ys=((560,170),(850,230)),b=52),xc=-.055,xs=-.03)
zc=lambda y,u:-.150-.205*sm(.80,.26,y)+.012*np.cos(u*7.5)*sm(.78,.40,y)+.010*u*u
WT=A3(206,228,242);im=ptex(WT,WT*.8,w=900,ys=((830,330),),b=44,cx=[450]);
for cx in(215,685):flame(im,cx,860,210,tuple(map(float,GOLD)))
c2=drape('cape',.055,.205,.800,.220,.185,zc,[.80,.60,.40,.185],23,'sp',im,xc=.045,xs=.105,tc=A3(60,70,90),nu=36)
quiver((.062,.915,-.186),(.60,.79,-.06),.300,.056,A3(34,52,66))
putstrap('qs',[(x,y,z) for x,y,z in[(.10,1.035,-.03),(.03,.96,-.12),(-.06,.86,-.12),(-.135,.76,-.04)]],skin,.0125,.0055,wb,False,80,.004);hl.P[-1]['k'].update(col=np.tile(A3(34,52,84),(len(hl.P[-1]['V']),1)));hl.P[-1]['k'].pop('post')
buildhero('rama',[f1,c1,c2],dict(face=(mt(hface),2e-3),hair=(mt(hair),4e-3),body=(skin,2e-3),pants=(pants,2e-3)))
