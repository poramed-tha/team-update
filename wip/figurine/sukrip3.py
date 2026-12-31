import sys;sys.path.insert(0,'../rm')
import human as H;from human import *
# สุครีพ: ผ้าหน้า 19-20 หาง 21-25 (กลไก 26-30)
PR=dict(H.PROF);PR['w']=[(y,w*(1+.05*np.exp(-((y-10)/9.)**2))) for y,w in H.PROF['w']]
H.setup(NB=31,prof=PR,EC=A3(8.,27.6,20.6),gz=(14.6,27.4),eye=[(25.6,32.2),(21.4,32.4),(16.2,30.6),(11.4,27.8),(8.6,25.6),(10.0,23.0),(14.4,21.4),(19.6,22.0),(23.6,25.8)],EL=(23.4,.34),TL=((23.0,33.2),(26.4,34.4),(29.6,37.0)),MT=8.4,MW=10.4,MH=4.8,LIFT=-.020)
from male import *
from kit6 import *
b0=H.hface0
def kf0(X): # ปากวานรยื่นมน สันคิ้วหนา จมูกแบนเล็ก
    Y=ab(X);d=b0(X);d=smin(d,ell(Y,A3(0,8.6,33.),np.array([17.5,10.8,14.6])),6.5);d=smin(d,cone(Y,A3(4,35.2,40.4),A3(23,40.2,33.),3.8,2.8),4.);d=smin(d,cone(Y,A3(0,33,40.),A3(0,19,45.),2.4,2.4),4.);d=smin(d,ell(Y,A3(0,17.6,46.6),np.array([4.6,2.7,2.8])),2.);d=smin(d,ell(Y,A3(21,17,28),np.array([8.5,7.5,8.])),5.)
    return smax(d,-ell(Y,A3(2.4,16.6,49.2),np.array([1.3,1.0,1.6])),.6)
H.hface0=kf0;hf_=H.hface
ear_=lambda X:hear(X,A3(37.5,27.5,-3.),1.72,-46.)
hface=lambda X:hf_(X,kf0,ear_)
SK=A3(148,190,246);SD=A3(74,104,206);FR=A3(38,48,182);FD=A3(20,20,96);HC=A3(30,34,146);HL_=A3(64,84,226)
HF_=[([(29,30,20),(36,16,24),(40,4,20)],6.6,2),([(27,16,24),(34,3,26),(33,-9,24)],6.2,2),([(31,42,18),(37.,30,17),(37,18,20)],5.4,2),([(33,24,-14),(45,8,-20),(47,-4,-18)],8.0,2),([(28,20,-28),(37,2,-36),(41,-10,-32)],8.4,2),([(18,20,-38),(24,0,-48),(28,-13,-44)],8.8,2),([(6,20,-42),(9,-2,-52),(12,-15,-48)],8.8,2),([(0,18,-42),(-1,-3,-52),(-1,-16,-50)],7.6,1),([(22,8,28),(26,-4,30),(22,-12,30)],4.6,2)]
hair=mkhair(HF_,[(0,54),(6,55),(13,53),(20,50),(26,44),(29,30),(28.4,16),(24,2),(16,-8),(0,-14)])
brow=browf([(4.8,29.6),(11,34.0),(19,38.8),(27.6,41.4)],2.8,f0=kf0,t=1.8)
fgs=lambda X:horn(ab(X),[(5.7,9.6,43.8),(6.0,7.4,45.8),(5.9,4.9,46.0)],1.55,.25,n=8)
pants=puff(.205,.106,.120,pl=.0030,n=11);H.setg(pants=pants)
bd=lambda X:hl.torso(mir(X))
def pau(X): # เกราะไหล่ทองซ้อนชั้น
    Y=mir(X);b=hl.arm(Y);al=(Y-S_)@du;t=.0165+.030*sm(-.02,.066,al)**1.5+.006*sm(.0045,.001,np.abs(al-.034))+.007*sm(.012,.004,np.abs(al-.074));up=Y[:,1]-(S_[1]-.050+.10*np.clip(-al,0,1))
    d=smax(b-t,np.maximum(al-.082,-(al+.046)),.006);d=smax(d,-up,.008);return smax(d,-(b-.004-.9*(t-.0165)),.003)
MS=basems(hface,hair,None,brow,pants,sol=False);MS['face']=(mt(hface),*bb((-66,-8,-36),(66,86,56)),.56*hl.KH,22000);MS['pau']=(pau,(-.38,.84,-.17),(-.07,1.12,.17),.0050,5200)
MS['fg']=(mt(fgs),*bb((-11,1,38),(11,12,50)),.34*hl.KH,900);MS['brow']=(mt(brow),*bb((-34,24,12),(34,50,54)),.45*hl.KH,2800)
M=meshes(MS,'#CUT','../rm/sukrip3.py')
#CUT
from male import *
from kit6 import *
hl.GEMC[:]=[A3(70,130,20),A3(150,240,100)]
GN=A3(62,96,26);GND=A3(34,54,12);CRM=A3(168,206,226);CRD=A3(96,136,166);MR=A3(48,34,140);MRd=A3(28,16,80)
def mask(P): # หน้าสีเนื้อรูปหัวใจ ขนแดงรอบ
    x,y=np.abs(P[:,0]),P[:,1];a=np.hypot((x-13.5)/13.6,(y-27.5)/11.8);b=np.hypot(x/19.5,(y-8.)/13.5);c=np.hypot(x/9.,(y-22)/12.);m=np.maximum.reduce([sm(1.10,.92,a),sm(1.08,.94,b),sm(1.1,.9,c)]);return m
def fx_(P,n,C,put):
    x,y,z=np.abs(P[:,0]),P[:,1],P[:,2];s=np.sin(P[:,0]*1.9+2.2*np.sin(y*.37+P[:,0]*.13)+1.1*np.sin(y*.83-z*.2))*np.sin(y*.55+1.7*np.sin(P[:,0]*.45));m=mask(P)*sm(8,16,z);e=sm(33,37,x)*sm(-2,2,z);inn=sm(39,42,x)*sm(-1.5,3.5,z)*sm(12.,8.,np.hypot((y-27)/1.25,(z-1)*.9));m=np.maximum(m,inn*.9);C=mx(C,put(C,mx(FD*1.3,FR,.62+.38*s),np.ones(len(x))),1-m);C=mx(C,A3(40,54,120),sm(.8,-.2,ell(np.c_[x,y,z],A3(2.4,16.6,49.2),np.array([1.5,1.2,1.8])))*.9);return put(C,A3(110,140,236),.35*np.exp(-((x-11)/8)**2-((y-3)/4)**2)*(z>25))
facehead(M,SK,SD,HC,HL_,A3(96,104,190),A3(110,130,240),kf0,hface,hair,None,A3(24,72,150),A3(50,150,240),R=4.9,tw=8.0,browc=A3(20,18,40),lo=.44,extra=fx_)
for p in hl.Q:
    if p['name'] in('teethU','tongue'):p['V']=p['V']+A3(0,0,5.0*hl.KH)
V,F=M['fg'];g=U_(V)[:,1]>4.4+.0;up=[F[(U_(V)[F].mean(1)[:,2]>45.2)],F[(U_(V)[F].mean(1)[:,2]<=45.2)]]
W=np.zeros((len(V),hl.NB));k=(U_(V)[:,0]*0+1)>0;lw=(np.abs(U_(V)[:,0])>7.0);W[~lw,hl.HB]=1;W[lw,hl.JB]=1;putp('fang',V,F,W,col=A3(240,248,252),uvs=1.2)
brim(52.,.985);chedi((0,85,-9),1.,.86);wingear((46,30,1),(.70,.02,.70),.86);earg((44,8,4),1.0)
def bpost(p,n,C): # อกหน้าท้องสีเนื้อ ขนแดงแขนข้างหลัง
    x,y,z=np.abs(p[:,0]),p[:,1],p[:,2];m=sm(.150,.112,x+np.clip(y-.93,0,1)*.45)*sm(-.005,.045,z)*sm(1.05,1.01,y);s=C.max(1,keepdims=True)/max(SK.max(),1);q=(H_-mir(p))@dw;h=sm(.058,.036,q);m=np.maximum(m,h);f=(.86+.12*np.sin(np.arctan2(p[:,2],p[:,0]-.0)*26+2.2*np.sin(p[:,1]*62)+1.3*np.sin(p[:,1]*140+p[:,0]*40)))[:,None];return mx(FR*f*s.clip(.35,1.05),C,m)
bodybase(M,SK,SD,MR,MRd,post=bpost,uvs=1.0)
def lpost(p,n,C):Y=mir(p);m=sm(.085,.060,p[:,1])*sm(-.03,.03,(Y-F_)@fd);s=C.max(1,keepdims=True)/max(SK.max(),1);return mx(FR*s.clip(.35,1.05),C,m)
feet(M,SK,SD,None,0,nail=A3(180,206,244))
for p in hl.P:
    if p['name'] in('legN','legF'):p['k']['post']=lpost
V0,F0=M['pau']
def ppost(p,n,C):Y=mir(p);al=(Y-S_)@du;s=C.max(1,keepdims=True)/250.;e,g=frame(du)[1:];a=np.arctan2((Y-S_)@g,(Y-S_)@e);t=np.abs((a*9/(2*np.pi))%1-.5)*2;z=(al-.004)/.026;q=t*.95+np.abs(z);C=mx(C,GDK*.6*s,sm(.0024,.001,np.abs(al-.046))*.9);return mx(C,GDK*.6*s,(np.abs(z)<1.05)*(.95*np.exp(-((q-.82)/.10)**2)+.8*np.exp(-((q-.42)/.07)**2)))
for s,q in((1,'N'),(-1,'F')):v,f=(V0,F0) if s>0 else (V0*[-1,1,1],F0[:,::-1]);put('pau'+q,v,f,B(len(v),**{'c'+q:.60,'a'+q:.40}),col=gm(v,f),post=ppost,uvs=1.5)
# สายทองไขว้อก จี้มรกต
for s,q in((1,'A'),(-1,'B')):putstrap('xs'+q,[(s*x,y,z) for x,y,z in((-.075,1.03,.03),(-.045,.985,.10),(0,.925,.14),(.060,.868,.13),(.115,.820,.10),(.150,.79,.02),(.13,.79,-.07),(.06,.83,-.12),(0,.88,-.13),(-.05,.95,-.12),(-.08,1.01,-.05))],bd,.0165,.0095,wsk,True,120,.001+.0014*(s>0))
sg=lambda X:np.minimum(bd(X)-.010,skin(X));pz=pzf(sg);BZ=(bz+.150)/.005
bodyunit(lambda:(bjewel('pd',(0,185,pz(.925)),(0,.20,1),1.05,1.,wtorso),bjewel('cb',(0,177,-26.5),(0,.05,-1),.9,.8,wtorso)))
gcuff('aml',S_+du*.150,du,'a',.0625,.017,9);o=(H_-dw*.056);gcuff('brc',o,dw,'e',.0500,.034,7,gem=4.6,ge=(-.9,.2,.5));gcuff('bre',E_+dw*.046,dw,'e',.0550,.011,12)
gcuff('ak1',(F_[0]*1.0,.150,.0),(-.03,1,-.02),'k',.0560,.022,9);gcuff('ak2',(F_[0]*1.01,.092,-.006),(-.03,1,-.03),'k',.0500,.011,10)
bf=lambda X:np.minimum(bd(X),hl.pants(X));sash('waA',.700,.034,.012,250,.05,MR,MRd,b0=bf);belt('belt',.674,.0230,.0135,lambda X:bf(X)-.012);belt('beltT',.726,.0060,.0090,lambda X:bf(X)-.006);bodyunit(lambda:buckle(BZ))
def cr():im=ctex(CRM,CRD,n=0,bw=66,h=620,dots=True,side=44);cv2.rectangle(im,(170,0),(830,470),tuple(map(float,GN)),-1);cv2.rectangle(im,(170,0),(830,470),tuple(map(float,GOLD)),16);hl.FBG=tuple(map(float,GN));[flame(im,x,430,190,tuple(map(float,GOLD))) for x in(330,670)];return im
TX=dict(gn=fl(GN,GND,3),cr=cr(),g2=fl(GN,GND,4,520,150));hl.cloth_tex=lambda k:TX[k]
hl.LAY.update(fB=.022,rs=.036);
for s,q in((1,'F'),(-1,'N')):petal('fA'+q,s*18,s*118,.300,.652,.172,.142,.120,'cr',.62,th=.011,nu=42,nv=22);petal('fB'+q,s*18,s*96,.395,.660,.190,.160,.122,'g2',.6,th=.011,nu=36,nv=18);petal('fC'+q,s*98,s*184,.285,.655,.172,.142,.100,'gn',.5,th=.010,nu=36)
zf=zfr(.176,.088);im=ptex(GN,GND,ys=(),b=66);flame(im,260,905,250,tuple(map(float,GOLD)));flame(im,260,560,190,tuple(map(float,GOLD)));dia2(im,260,260,54,GOLD,GN);dia2(im,260,110,38,GOLD,GN)
panel('front',.056,.090,.652,.235,.215,zf,(19,20),(.40,.48),th=.013,im0=im);f1=fch(zf,y1=.215)
for s,q in((1,'F'),(-1,'N')): # ชายผ้าคาดแดงสองข้างหัวเข็มขัด
    im=ptex(MR,MRd,w=300,h=900,ys=(),b=30);[dia2(im,150,y,40,GOLD,MR) for y in(780,640)];petal('rs'+q,s*12,s*40,.420,.655,.206,.176,.130,'rs',.5,th=.010,nu=18,nv=16) if TX.setdefault('rs',im) is not None else 0
for q in 'FN':under('fC'+q,'fA'+q);under('fA'+q,'fB'+q);under('fA'+q,'rs'+q);under('fB'+q,'rs'+q)
# หาง
D,_=json.JSONDecoder().raw_decode((lambda t:t[t.index('{'):])(open('../rm/hanu_old.js').read()));cp=np.array(D['c'][1][1])-np.array(D['j']['hips'])+J['hips']+A3(0,-.045,.03);cp=(cp-cp[0])*[1,1.05,1]+cp[0]
Q=np.vstack([cp[:-1],cp[-2]*.10+cp[-1]*.90,cp[-1]]);sL=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Q,axis=0),axis=1))];cs=CubicSpline(sL,Q);n=70;K=20;u=np.linspace(0,1,n);C=cs(u*sL[-1]);T=nz(np.gradient(C,axis=0));V=[];F=[];n0=nz(np.cross(T[0],[1.,.02,.03]))
for i in range(n):
    n0=nz(n0-T[i]*(n0@T[i]));g=np.cross(T[i],n0);r=(np.interp(u[i],[0,.25,.6,.85,.96,1],[.047,.041,.036,.034,.027,.004]))
    for j in range(K):a=2*np.pi*j/K;V.append(C[i]+(n0*np.cos(a)+g*np.sin(a))*r*(1+.045*np.sin(a*5+i*.7)))
for i in range(n-1):
    for j in range(K):a,b,c_,d=i*K+j,i*K+(j+1)%K,(i+1)*K+j,(i+1)*K+(j+1)%K;F+=[(a,b,c_),(b,d,c_)]
V=np.array(V);F=np.array(F);F=F[:,::-1] if trimesh.Trimesh(V,F,process=False).volume<0 else F;L=np.interp(np.repeat(u*sL[-1],K),np.r_[sL[:-2],sL[-1]],np.arange(len(sL)-1));W=np.zeros((len(V),hl.NB));W[:,21]=1
for a in range(1,5):q=sm(a-.45,a+.45,L);W[:,21+a]=W[:,20+a]*q;W[:,20+a]*=1-q
g=np.repeat(u,K)[:,None];N=vn(V,F);put('tail',V,F,W,col=(mx(HC,FR*1.12,sm(-.7,.7,N[:,1]))*(.9+.12*np.sin(g*160+np.tile(np.arange(K),n)[:,None]))),uvs=.8)
buildhero('sukrip',[f1,[0,cp.tolist(),0,0]],dict(face=(mt(hface),2e-3),hair=(mt(hair),4e-3),body=(skin,2e-3),pants=(pants,2e-3)),rest=.7,pr=[[.18,0,0],[.17,.2,.2],[.17,.2,.2],[.17,.16,.13],[.17,.12,.09],[.17,.10,.08],[.17,.08,.06]])
