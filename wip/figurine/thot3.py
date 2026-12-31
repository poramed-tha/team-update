import sys;sys.path.insert(0,'../rm')
import human as H;from human import *
# ทศกัณฐ์: โซ่ หน้า 19-20 ผ้าคลุม 21-23 (กลไก 24-28)
for k,v in dict(aN=(-.232,.972,0),eN=(-.375,.785,-.012),hN=(-.475,.600,.045),cN=(-.075,1.0,0),lN=(-.120,.545,.012),kN=(-.182,.325,.024),fN=(-.205,.100,-.012),tN=(-.270,.020,.155)).items():J[k]=A3(*v);J[k[0]+'F']=A3(-v[0],v[1],v[2])
S_,E_,H_=J['aN'],J['eN'],J['hN'];du=nz(E_-S_);dw=nz(H_-E_);L_,K_,F_,T_=J['lN'],J['kN'],J['fN'],J['tN'];fd=nz((T_-F_)*[1,0,1]);fs=np.array([fd[2],0,-fd[0]])
H.setg(S_=S_,E_=E_,H_=H_,du=du,dw=dw,L_=L_,K_=K_,F_=F_,T_=T_,fd=fd,fs=fs)
arm0,tor0,leg0=hl.arm,hl.torso,hl.leg
def torso(X):s=np.array([1.30,1,1.14]);return tor0(X/s)
def arm(X):return arm0(X)-.0105
def skin(X):Y=mir(X);return smin(torso(Y),arm(Y),.045)
def pants(X):
    Y=mir(X);d=ell(Y,A3(0,.600,.012),np.array([.196,.105,.142]));t=cone(Y,L_+[-.02,-.02,.004],K_+[-.006,.045,0],.124,.120);t=smin(t,cone(Y,K_+[0,.04,0],K_+[-.002,-.045,-.004],.112,.074),.03);d=smin(d,t,.03);return np.maximum(np.maximum(d,-(X[:,1]-.262)),X[:,1]-.655)
def leg(X):return leg0(X)-.0045*sm(.0,.03,X[:,1])
H.setg(torso=torso,arm=arm,skin=skin,pants=pants,leg=leg)
PR=dict(w=[(-5,3),(-3.5,11),(-1.5,18.5),(2,25),(6,29),(12,31.6),(20,32.4),(30,31.4),(40,31.),(48,30),(58,25),(68,15),(76,6),(84,2)],f=[(-5,28),(-3.5,34.5),(-1,38.5),(3,41),(8,42.4),(14,43),(22,42),(30,41.5),(36,43),(45,42.5),(53,39),(60,33),(67,24),(75,10),(84,-6)],b=[(-5,18),(-3.5,12),(0,-2),(6,-13),(15,-20),(30,-23),(50,-23),(70,-14),(84,-4)])
H.setup(NB=29,EC=A3(6.5,31.5,24.5),ER=16.,gz=(12.8,31.4),prof=PR,eye=[(23.2,34.6),(20.5,37.4),(14.5,35.2),(9.4,31.8),(7.8,29.6),(10.2,27.4),(15,26.8),(20,28.6)],MT=16.6,MW=13.6,MH=10.6,LIFT=-.006,CR=1.2,EL=(25.4,.36),TL=((22,37.4),(25.5,38.4),(29.5,41.)),SM=.42,LV=40.)
SK=A3(66,140,94);SD=A3(26,72,42);PUR=A3(128,44,74);PUD=A3(66,18,36)
base0=H.hface0
def dface0(X): # หน้ายักษ์: สันคิ้วหนา จมูกบาน โหนกแก้ม ปากยื่น
    Y=ab(X);d=base0(X);d=smin(d,cone(Y,A3(5,33.0,42.5),A3(22,42.5,34.0),4.6,3.4),4.);d=smin(d,ell(Y,A3(0,23.4,45.),np.array([5.4,4.6,5.6])),3.);d=smin(d,ell(Y,A3(5.4,21.8,42.6),np.array([4.2,3.4,4.6])),1.6)
    d=smin(d,ell(Y,A3(21.5,21,30.5),np.array([9.5,7,8])),6);d=smin(d,ell(Y,A3(0,12.5,33),np.array([19.5,10.5,13.5])),5.);d=smin(d,cone(Y,A3(0,40,41.5),A3(0,30,43),1.6,2.4),3.)
    return smax(d,-ell(Y,A3(4.2,20.0,46.4),np.array([1.7,1.3,2.4])),.8)
H.hface0=dface0
dear=lambda X:smin(hear(X,A3(37.5,28,-4.),1.05,-46.),horn(ab(X),[(37,33,-5),(40,40,-7),(42,48,-10)],4.6,.4,n=10),3.)
df=lambda X:hface(X,dface0,dear,.9)
brow=browf([(6.4,31.4),(13,36.4),(20,40.8),(26,43.4)],3.0,f0=dface0,t=2.2)
def tusk(X):return horn(ab(X),[(9.5,14.5,43.2),(17,12.6,41.5),(24.5,18,35),(28.4,28.5,28)],4.3,.35,n=16)
rho=lambda X:np.sqrt((X[:,0]/1.32)**2*.92+((X[:,2]+.004)/1.12)**2*1.25+((1.065-X[:,1])*.86)**2)
def colR(X):t=np.arctan2(X[:,0]/1.3,X[:,2]);return .150+.006*np.abs(np.cos(t*7))+.036*np.exp(-(t/.26)**2)-.012*np.exp(-((np.abs(t)-3.14)/.7)**2)
collar=lambda X:(lambda d:shell(skin,lambda X:np.maximum(-d,.079-rho(X)),.0135+.0060*np.exp(-((d-.0055)/.0045)**2)+.0045*np.exp(-((rho(X)-.088)/.006)**2)+.0035*np.exp(-((d-.050)/.004)**2),.003)(X))(colR(X)-rho(X))
PX,PN=nz(A3(-.93,-.37,0)),nz(A3(-.37,.93,0))
def pq(X): # เกราะไหล่: แผ่นซ้อนปลายงอน (u ออกข้าง, h ขึ้น, z หน้าหลัง)
    q=mir(X)-(S_+A3(.012,.004,0));u,h,z=q@PX,q@PN,q[:,2];ru=np.where(u>0,.158,.092);t=np.clip(np.abs(u)/ru,0,1.6);w=np.abs(z)/.118;return u,h,z,np.where(u>0,np.sqrt(t**2*.55+w**2)+.45*t**2.2*.58,np.hypot(t,w))
def plate(u,h,z,e,dh,k,th):h0=.090+dh-3.0*u*u*(u<.075)-(u>=.075)*(.0169+(u-.075)*.45-9.*(u-.075)**2)-3.9*z*z;rim=.0062*np.exp(-((e-.93*k)/.055)**2);return smax((np.abs(h-h0)-th-rim)*.72,(e-k)*.085,.004)
def paul(X):u,h,z,e=pq(X);return smin(plate(u,h,z,e,0,.80,.0065),plate(u,h,z,e,-.014,1.0,.0085),.005)
WR=[(.545,1.150),(.665,1.005),(.695,.835),(.655,.675)];EL=[(.375,.985),(.430,.925),(.440,.855),(.420,.780)]
def xarm(i):
    r=A3(-.12,.985-.045*i,-.085);e=A3(-EL[i][0],EL[i][1],-.12);w=A3(-WR[i][0],WR[i][1],-.10);u=nz(w-e)
    def f(X):
        d=cone(X,r,e,.056,.0465);d=smin(d,ell(X,r*.55+e*.45+[0,.008,0],np.array([.085,.052,.050])),.03);g=cone(X,e,w+u*.012,.0445,.0325);g=smin(g,cone(X,e+u*.03,e+u*.08,.047,.042),.03);return smin(d,g,.02)
    return f
def greave(X):
    Y=mir(X);b=leg(Y);t=np.clip((X[:,1]-.075)/.19,0,1);a=(Y-F_)@fd;top=.268+.030*np.exp(-(a-.06)**2/.0022)*(a>-.02);y=X[:,1];rim=.0065*np.exp(-((y-top+.012)/.0085)**2)+.0065*np.exp(-((y-.088)/.008)**2)+.004*np.exp(-((y-.118)/.005)**2);return smax(smax(np.hypot((Y-(F_+(K_-F_)*((y-.1)/.225)[:,None]))[:,0],(Y-(F_+(K_-F_)*((y-.1)/.225)[:,None]))[:,2]+.004)-(.066+.034*t**1.2+rim),y-top,.004),.074-y,.004)
hl.allsdf=lambda X:np.minimum(np.minimum(skin(X),pants(X)),leg(mir(X)));hl.allh=lambda X:np.minimum(df(X),tusk(X))
MS=dict(face=(mt(df),*bb((-52,-8,-36),(52,86,54)),.52*hl.KH,22000),brow=(mt(brow),*bb((-34,24,12),(34,52,54)),.45*hl.KH,3400),tusk=(mt(tusk),*bb((3,4,18),(36,34,52)),.42*hl.KH,2200),
 body=(skin,(-.56,.55,-.18),(.56,1.13,.19),.0088,14000),pants=(pants,(-.36,.25,-.18),(.36,.72,.19),.009,7000),leg=(lambda X:leg(X),(-.38,-.005,-.12),(-.08,.36,.22),.0052,8000),collar=(collar,(-.32,.80,-.18),(.32,1.12,.19),.0058,9000),
 paul=(paul,(-.42,.88,-.15),(-.10,1.13,.15),.0045,6400),greave=(greave,(-.34,.06,-.13),(-.07,.31,.14),.0048,4200),**{'xa%d'%i:(xarm(i),(-.84,.58,-.19),(-.04,1.24,-.02),.0085,1700) for i in range(4)})
M=meshes(MS,'#CUT','../rm/thot3.py')
#CUT
hl.GEMC[:]=[A3(30,20,200),A3(60,50,240)]
V,F=M['face'];N=vn(V,F);a=sma(aoh(V,N,lo=.45),F);W=np.maximum(wsm(whead(V),F,1),0)
def dx(P,n,C,put):
    x,y,z=np.abs(P[:,0]),P[:,1],P[:,2];C=put(C,A3(60,120,60),.5*np.exp(-((x-5)/5)**2-((y-22)/4)**2)*(z>38));C=mx(C,A3(16,34,18),sm(.8,-.2,ell(np.c_[x,y,z],A3(4.2,20.0,46.4),np.array([1.9,1.5,2.6])))*.9)
    return put(C,A3(120,196,150),.35*np.exp(-((x-12)/9)**2-((y-41.5)/2.4)**2)*(z>25))
FP=facep(SK,SD,A3(54,48,196),f0=dface0,blush=A3(74,132,128),extra=dx)
putp('face',V,F,W,col=mx(SD,SK,a),post=FP,uvs=1.7)
V,F=M['brow'];putp('brow',V,F,col=A3(18,20,22),uvs=.8)
eyeset(ir0=A3(20,70,190),ir1=A3(10,10,60),glow=A3(40,120,240),R=4.9,lidc=mx(SD,SK,.75),skinc=SK);mouthbits(tw=10.6,tz=38.6)
V,F=M['tusk'];iv=lambda V,F:mx(A3(150,176,200),A3(236,246,252),sm(-.5,.5,vn(V,F)[:,1]+.4))
for s,q in((1,'F'),(-1,'N')):
    VV=V if s>0 else V*[-1,1,1];FF=F if s>0 else F[:,::-1];putp('tusk'+q,VV,FF,col=iv(VV,FF),uvs=1.2)
    for k,(p,l,r_) in enumerate((([(10.6,17.2,40.5),(10.8,12.5,41.6),(11.2,9.6,42.)],1,1.5),([(9.2,5.0,39.6),(9.5,8.5,40.6),(9.8,11.2,41.4)],0,1.6))):
        v,f=mesh(mt(lambda X:horn(X*[s,1,1],p,r_,.2,n=10)),*bb((min(6*s,16*s),2,36),(max(6*s,16*s),20,46)),.36*hl.KH,420);wj=np.zeros((len(v),hl.NB));wj[:,hl.HB if l else hl.JB]=1;putp('fg%s%d'%(q,k),v,f,wj,col=iv(v,f),uvs=1.2)
V,F=sph(A3(0,0,0),1.,24,12);V=V*[10,1.15,1.7];V[:,2]-=.03*V[:,0]**2*.4;W=np.zeros((len(V),hl.NB));W[:,hl.JB]=1;putp('teethL',M_(V+A3(0,6.9,39.4)),F,W,col=A3(236,244,250),uvs=1.)
dia=lambda w,t,b:[(0,t),(.6,t*.86),(w*.52,t*.30),(w,0),(w*.52,-b*.42),(.5,-b*.93),(0,-b),(-.5,-b*.93),(-w*.52,-b*.42),(-w,0),(-w*.52,t*.30),(-.6,t*.86)]
wing=[(0,-4),(5,-3.4),(9,0),(11.0,5.5),(12.2,11),(7.8,8.2),(5.6,4.4),(1.8,2.2)]
lot=[(-3.6,-3),(0,-3.6),(3.6,-3),(4.0,1.4),(2.2,5.4),(0,9.4),(-2.2,5.4),(-4.0,1.4)]
CA,CX=A3(0,46,6.5),A3(0,1,0)
PF=[(30,-5),(38.4,-5),(40,-3.6),(40,-1),(38.4,.4),(38.0,2),(38.0,11.5),(39.8,12.6),(39.8,15.4),(37.6,16.6),(35.6,20),(33.5,22),(31.,23),(32.4,24.2),(32.4,26.4),(29,28),(21.5,31),(22.6,32.2),(22.6,35.2),(16.4,38.4),(17.4,39.6),(17.4,42.4),(12,46),(12.8,47.2),(12.8,49.6),(8,55),(8.6,56),(8.6,58),(5.2,64),(3,72),(.2,82)]
def cpost(p,n,C):
    o,ax=M_(CA),nz(CX)
    for h0,h1,n_ in((1.6,11.8,18),(16.8,22.6,18),(32.2,35.2,14),(39.6,42.4,11)):C=carve(p,C,o,ax,h0*hl.KH,h1*hl.KH,n_)
    return C
lathe('chedi',PF,CA,CX,'hd',seg=72,uvs=1.5,post=cpost,mod=lambda r,h,a:(.8*np.abs(np.cos(a*9)) if 16<h<23 else 0))
plaque('gemF2',dia(13,30.,19.),A3(0,58.,46.6),(0,.10,1),(0,1,0),2.8,1.9,both=False,curv=.013,nt=2200);plaque('gemF',dia(9.2,17.,13.),A3(0,57.,49.6),(0,.10,1),(0,1,0),3.0,2.0,both=False,gemr=(0,-.2,5.4,8.2),curv=.013)
plaque('wing',[(x*1.2,y*1.15) for x,y in wing],A3(10.5,54.5,46.),(.28,.10,1),(0,1,0),2.8,1.9,curv=.012,nt=1500)
for i,(an,k) in enumerate(((38,1.35),(66,1.5),(100,1.7),(140,1.5))):t=np.radians(an);plaque('lot%d'%i,[(a*k,b*k) for a,b in lot],A3(np.sin(t)*39.4,64.5,6.5+np.cos(t)*39.4),(np.sin(t),.08,np.cos(t)),(0,1,0),2.6,1.8,curv=.012,nt=800,holes=((0,.4*k,1.8*k),))
flp=[(-7,9),(0,11),(7,9),(8.4,1),(6.0,-8),(1.0,-21),(-3,-10),(-7.6,-1)]
plaque('flap',flp,A3(35.6,37.,19.5),(.92,.0,.40),(0,1,0),2.6,1.8,curv=.008,nt=1500,holes=((.6,1.6,3.),))
for n,y,r in(('erA',14.,3.4),('erB',6.8,4.6)):V,F=sph(A3(38.0,y,3.),r,18,12);[putp(n+q,M_(V*[a,1,1]),F if a>0 else F[:,::-1],b=hl.HB,col=glint(np.tile(GOLD,(len(V),1)),nz((V-A3(38.,y,3.))*[a,1,1])),uvs=1.5) for a,q in((1,'F'),(-1,'N'))]
# ---------- หัวเล็ก 9 หัว: ชุดเดียวแล้ววางซ้ำ
MN=[]
def mini(n,V,F,**k):putp('mn'+n,V,F,**k);MN.append('mn'+n)
def lo(k,n):V,F=M[k];v,f=simp(V.copy(),F.copy(),n);return v,f
v,f=lo('face',2500);v=v-0;N=vn(v,f);mini('face',v,f,col=mx(SD,SK,sma(aoh(v,N,lo=.45),f)),post=FP,uvs=1.0)
v,f=lo('brow',260);mini('brow',v,f,col=A3(18,20,22),uvs=.6);v,f=lo('tusk',260)
for s,q in((1,'F'),(-1,'N')):
    VV,FF=(v,f) if s>0 else (v*[-1,1,1],f[:,::-1]);mini('tusk'+q,VV,FF,col=iv(VV,FF),uvs=.8);e=hl.Q[[p['name'] for p in hl.Q].index('eye'+q)];c=M_(hl.EC*[s,1,1]);sv,sf=sph(hl.EC*[s,1,1],hl.ER,16,9,2.0);mini('eye'+q,M_(sv),sf,col=A3(250,248,250),post=e['k']['post'],uvs=1.6)
tv,tf=sph(A3(0,0,0),1.,10,6);mini('tth',M_(tv*[10.6,1.3,2.2]+A3(0,15.8,39.6)),tf,col=A3(236,244,250),uvs=.6);mini('tth2',M_(tv*[9.4,1.3,2.2]+A3(0,7.1,39.8)),tf,col=A3(236,244,250),uvs=.6)
nq=len(hl.Q);lathe('mncr',[PF[i] for i in(0,1,3,4,6,7,8,9,11,13,14,15,16,17,18,19,20,21,22,23,25,26,28,30)],CA,CX,'hd',seg=26,uvs=.95,post=cpost);plaque('mngm',dia(11,26.,16.),A3(0,57.,47.),(0,.10,1),(0,1,0),3.2,2.0,both=False,gemr=(0,-.2,6.4,9.4),curv=.013,nt=420);MN+=[p['name'] for p in hl.Q[nq:]]
# ---------- ตัว
V,F=M['body'];W=wsm(warm(V,wtorso(V)),F,16);N=vn(V,F);a=sma(ao(V,N),F);put('body',V,F,W,col=mx(SD*.9,SK,a),uvs=1.)
V,F=M['pants'];W=wsm(wleg(V),F,8);N=vn(V,F);a=ao(V,N);hl.PT,hl.PW=cKDTree(V),W
def pp_(p,n,C): # ผ้าม่วงลายทองข้าวหลามตัด
    s=C.max(1,keepdims=True)/140.;q=mir(p);a=np.arctan2(q[:,2]-K_[2],q[:,0]-(L_[0]+K_[0])/2)*1.9;u=(a*.55+q[:,1]*9.5);w=(a*.55-q[:,1]*9.5);u=np.abs(u%1-.5);w=np.abs(w%1-.5);g=np.maximum(sm(.462,.480,u),sm(.462,.480,w));dt=sm(.115,.085,np.maximum(np.abs(u),np.abs(w)));return mx(C,GOLD*.92*s.clip(.6,1),np.maximum(g,dt)*.92)
put('pants',V,F,W,col=mx(PUD,PUR*1.05,a),post=pp_,uvs=1.0)
V0,F0=M['leg'];N0=vn(V0,F0);a=ao(V0,N0);nl=np.zeros(len(V0))
for s_,r0,l,r1 in TO:c=FT(l-r1*.55,s_*1.06,r1*1.55);nl=np.maximum(nl,sm(1.05,.80,np.linalg.norm((V0-c)/[r1*.72,r1*.62,r1*.72],axis=1))*(N0[:,1]>.2))
cl=mx(mx(SD,SK,a),A3(150,214,190),nl*.85)
for s,q in((1,'N'),(-1,'F')):
    V,F=(V0,F0) if s>0 else (V0*[-1,1,1],F0[:,::-1]);put('leg'+q,V,F,wleg(V,False),col=cl,uvs=1.0)
def gvp(p,n,C):return carve(mir(p),C,F_,K_-F_,.030,.135,7)
V0,F0=M['greave']
for s,q in((1,'N'),(-1,'F')):
    V,F=(V0,F0) if s>0 else (V0*[-1,1,1],F0[:,::-1]);put('grv'+q,V,F,B(len(V),**{'k'+q:1.}),col=glint(np.tile(GOLD,(len(V),1)),vn(V,F)),post=gvp,uvs=1.4)
V,F=M['collar'];r=rho(V);t=np.arctan2(V[:,0],V[:,2]);N=vn(V,F);c=glint(np.tile(GOLD,(len(V),1)),N)
def colp(p,n,C):
    r=rho(p);d=colR(p)-r;t=np.arctan2(p[:,0],p[:,2]);s=C.max(1,keepdims=True)/252.;o=sum(np.exp(-((d-q)/.0018)**2) for q in(.009,.046,.053));C=mx(C,GDK*.8*s,.85*o.clip(0,1));k=np.abs((t*7/np.pi+.5)%1-.5);z=(((d-.028)/.034+.5)%1-.5)*2*(34/33);e=np.abs(k)*2.3+np.abs(z)*.95;C=mx(C,GDK*.8*s,.8*np.exp(-((e-.72)/.11)**2)*(np.abs(z)<1));return mx(C,GHI*s,.7*sm(.36,.22,e))
put('collar',V,F,wsm(warm(V,wtorso(V)),F,4),col=c,post=colp,uvs=1.3)
rings(1.17);bracer(1.18)
V0,F0=M['paul']
def plp(p,n,C):
    u,h,z,e=pq(p);s=C.max(1,keepdims=True)/250.;a=np.arctan2(z,u);k=np.abs((a*6/np.pi+.5)%1-.5);w=np.abs(k)*2.1+np.abs((e-.44)/.23);C=mx(C,GDK*.62*s,.9*np.exp(-((w-.85)/.10)**2)*(e<.70));C=mx(C,GDK*.62*s,.8*np.exp(-((w-.45)/.08)**2)*(e<.70));C=mx(C,GHI*s,.7*sm(.36,.20,w));return mx(C,GDK*.6*s,.85*np.exp(-((e-.685)/.018)**2)+.8*np.exp(-((e-.17)/.018)**2)+.9*np.exp(-((e-.845)/.022)**2))
for s,q in((1,'N'),(-1,'F')):
    V,F=(V0,F0) if s>0 else (V0*[-1,1,1],F0[:,::-1]);put('paul'+q,V,F,B(len(V),**{'c'+q:.55,'a'+q:.45}),col=glint(np.tile(GOLD,(len(V),1)),vn(V,F)),post=plp,uvs=1.4)
    putstrap('cross'+q,[(s*x*1.26,y,z*1.12) for x,y,z in[(.0,.880,.12),(-.075,.835,.115),(-.135,.785,.04),(-.115,.800,-.06),(-.040,.868,-.10),(.030,.925,-.10),(.090,.995,-.075),(.105,1.03,-.03)]],skin,.0165,.0085,wb,False,90,.0015+.0012*(s>0))
    for i in range(4): # แขนเสริม
        V,F=M['xa%d'%i];V,F=(V,F) if s>0 else (V*[-1,1,1],F[:,::-1]);N=vn(V,F);W=B(len(V),**{'ch':.88,'c'+q:.12});a=.62+.38*sm(-.18,-.34,V[:,0]*s);put('xa%s%d'%(q,i),V,F,W,col=mx(SD,SK,a*sm(-1.1,.4,N[:,1]+.4)),uvs=.8)
        w=A3(-WR[i][0],WR[i][1],-.10);u=nz(w-A3(-EL[i][0],EL[i][1],-.12));k=.98;o=(w-u*.052)*[s,1,1];ax=u*[s,1,1]
        lathe('xb%s%d'%(q,i),[(.030,-.056),(.0500,-.056),(.0530,-.050),(.0530,-.043),(.0485,-.038),(.0465,.018),(.0490,.024),(.0520,.030),(.0520,.037),(.0470,.041),(.030,.041)],o,ax,'ch',seg=30,unit=False,post=lambda p,n,C,o=o,ax=ax:carve(p,C,o,ax,-.036,.016,7));hl.Q[-1]['W']=B(len(hl.Q[-1]['V']),**{'ch':.88,'c'+q:.12})
        c=(A3(-.12,.985-.045*i,-.085)*.35+A3(-EL[i][0],EL[i][1],-.12)*.65)*[s,1,1];ax2=(A3(-EL[i][0],EL[i][1],-.12)-A3(-.12,.985-.045*i,-.085))*[s,1,1]
        lathe('xr%s%d'%(q,i),[(.035,-.016),(.0580,-.016),(.0605,-.010),(.0570,-.005),(.0570,.005),(.0605,.010),(.0580,.016),(.035,.016)],c,ax2,'ch',seg=26,unit=False);hl.Q[-1]['W']=B(len(hl.Q[-1]['V']),**{'ch':.88,'c'+q:.12})
putring('belt',(0,.655,bz),(0,1,0),.1890,.1370,.030,.0125,lambda V,q:B(len(V),hips=1.),20,both=False,sg=96,e=A3(1,0,0))
zz=np.linspace(.02,.25,200);PZ=zz[np.where(skin(np.c_[zz*0,zz*0+.90,zz])<.012)[0][-1]]/.005+.6
bw=lambda V:B(len(V),hips=1.);kh,h0=hl.KH,hl.HD0
def bodyunit(f):
    hl.KH,hl.HD0=.005,A3(0,0,0);f();hl.KH,hl.HD0=kh,h0
bodyunit(lambda:(plaque('buckle',dia(17,20,19),A3(0,131,32.4),(0,.02,1),(0,1,0),3.6,2.2,both=False,gemr=(0,0,7.4,8.4),wf=bw),plaque('buckW',[(x*.8,y*.8) for x,y in wing],A3(9,130,31.2),(.35,0,1),(1,.25,0),2.4,1.6,wf=bw,nt=1300),
 plaque('pend2',dia(14,16,17.5),A3(0,180,PZ),(0,.16,1),(0,1,0),2.2,1.8,both=False,wf=wtorso),plaque('pend',dia(10.2,12.,13.),A3(0,180,PZ+2.),(0,.16,1),(0,1,0),2.8,1.8,both=False,gemr=(0,.4,5.6,7.0),wf=wtorso)))
def ft(b,s,n,sz,h=460,bw=60):
    im=ctex(b,s,n=0,bw=bw,h=h);[flame(im,int(1000*(i+.5)/n),h-bw-34-(i%2)*70,sz,tuple(map(float,GOLD))) for i in range(n)];return im
TX=dict(a=ft(PUR,PUD,4,205),b=ft(PUR*.9,PUD,5,150,420,52));hl.cloth_tex=lambda k:TX[k]
for s,q in((1,'F'),(-1,'N')):
    petal('puB'+q,s*6,s*110,.255,.640,.180,.132,.100,'b',.55);petal('puC'+q,s*92,s*184,.250,.639,.178,.130,.090,'b',.5)
    petal('puA'+q,s*10,s*108,.165,.643,.186,.137,.104,'a',.5,th=.009);petal('puD'+q,s*90,s*185,.160,.642,.184,.136,.092,'a',.5,th=.009)
zf=lambda y,u:bz+.166+.078*sm(.64,.50,y)-.012*u*u
panel('front',.062,.112,.640,.310,.215,zf,(19,20),(.42,.50),th=.012,im0=ptex(PUR,PUD,ys=((420,235),(660,245),(890,240)),b=74));f1=[0,[[0,.64,zf(.64,0)],[0,.46,zf(.46,0)],[0,.215,zf(.215,0)]],1,.08]
zc=lambda y,u:-.168-.190*sm(.98,.24,y)+.026*np.cos(u*11.)*sm(.98,.40,y)+.020*u*u
RC=A3(36,26,196);im=ptex(RC,RC*.62,w=1100,ys=((830,330),),b=50,cx=[550]);[flame(im,x,870,z,tuple(map(float,GOLD))) for x,z in((180,190),(355,230),(745,230),(920,190))]
c1=drape('cape',.150,.430,1.000,.200,.120,zc,[1.0,.72,.42,.120],21,'ch',im,nu=44,tc=A3(12,8,60))
def rot_(yaw,pit=0.,rol=0.):
    y,p,r=np.radians([yaw,pit,rol]);Y=np.array([[np.cos(y),0,np.sin(y)],[0,1,0],[-np.sin(y),0,np.cos(y)]]);Pm=np.array([[1,0,0],[0,np.cos(p),-np.sin(p)],[0,np.sin(p),np.cos(p)]]);Z=np.array([[np.cos(r),-np.sin(r),0],[np.sin(r),np.cos(r),0],[0,0,1]]);return Y@Pm@Z
c0=M_(A3(0,27,6));TS=[(rot_(yw,0,rl),k,c0,M_(A3(x,y,z))) for x,y,z,yw,rl,k in((0,92,-30,0,0,.70),(-53,32,-26,-20,3,.60),(53,32,-26,20,-3,.60),(-82,28,-46,-34,5,.60),(82,28,-46,34,-5,.60),(-40,76,-46,-14,3,.56),(40,76,-46,14,-3,.56),(-27,30,-74,-14,0,.60),(27,30,-74,14,0,.60))]
buildhero('thot',[f1,c1],dict(face=(mt(df),2e-3),body=(skin,2e-3),pants=(pants,2e-3),mnface=(mt(df),2e-3)),rest=.55,inst=[(MN,TS)])
