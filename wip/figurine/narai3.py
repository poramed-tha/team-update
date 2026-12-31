import sys;sys.path.insert(0,'../rm')
import human as H;from human import *
# พระนารายณ์: ผ้าหน้า 19-20 ผ้าคลุม 21-23 (กลไก 24-28) สี่กร
PR=dict(H.PROF);PR['w']=[(y,w*(1-.10*np.exp(-((y-1.)/8.)**2)+.03*np.exp(-((y-14)/8.)**2))) for y,w in H.PROF['w']]
H.setup(NB=29,prof=PR,EC=A3(8.4,25.4,21.4),gz=(15.6,24.6),eye=[(25.4,29.4),(21.8,31.4),(16.6,30.8),(11.8,28.0),(8.8,24.8),(9.2,22.4),(12.4,20.2),(16.6,19.6),(20.8,20.8),(23.8,24.0)],EL=(21.6,.22),TL=((22.6,30.2),(26.2,31.2),(30.0,33.4)),MT=9.8,MW=6.8,MH=3.8,LIFT=.034)
from male import *
from kit6 import *
b0=H.hface0
def kf0(X):Y=ab(X);d=b0(X);d=smin(d,cone(Y,A3(0,30,39.8),A3(0,17.6,41.4),1.1,1.5),3.);return smin(d,ell(Y,A3(0,16.2,42.0),np.array([2.7,2.0,2.6])),1.6)
H.hface0=kf0;hf_=H.hface;hface=lambda X:hf_(X,kf0)
SK=A3(242,178,146);SD=A3(200,112,88);HC=A3(36,28,36);HL_=A3(100,78,96)
HF_=[([(3,62,38),(17,58,48),(29,39,38)],7.0,2),([(26,56,30),(34,40,26),(31,14,18)],5.0,2),([(33,34,-8),(45,20,-16),(52,4,-10)],9.0,2),([(32,26,-22),(42,6,-32),(54,-12,-28)],9.4,2),([(26,24,-32),(34,0,-44),(46,-22,-46)],9.8,2),([(16,20,-40),(22,-4,-52),(30,-28,-56)],10.0,2),([(4,20,-44),(6,-4,-56),(14,-32,-60)],10.0,2),([(0,18,-44),(-2,-6,-58),(-4,-34,-60)],8.6,1),([(33,40,-10),(43,26,-14),(43,8,-8)],6.4,2)]
hair=mkhair(HF_,[(0,56),(6,56),(13,53),(20,48),(26,41),(29,29),(29.6,14),(26,0),(18,-10),(0,-14)])
brow=browf([(5.4,33.0),(11.5,35.8),(19,38.4),(27.0,38.0)],2.0,f0=kf0,t=1.25)
pants=puff(.190,.102,.118,pl=.0030,n=12);H.setg(pants=pants)
XR,XE,XW=(-.10,.985,-.060),(-.372,.930,-.105),(-.470,1.135,-.070)
xa=xarmf(XR,XE,XW)
def slash(X): # ผ้าขาวพาดเฉียง
    b=hl.torso(mir(X));y=X[:,1]-(.930+.72*X[:,0]);return smax(smax(b-.0085,np.abs(y)-.044,.005),-(b+.008),.002)
MS=basems(hface,hair,None,brow,pants,sol=True);MS['hair']=(mt(hair),*bb((-74,-52,-80),(74,112,60)),.95*hl.KH,20000)
MS['xa']=(xa,(-.56,.82,-.20),(-.03,1.20,.02),.0062,4200);MS['slash']=(slash,(-.24,.70,-.19),(.24,1.10,.21),.0058,5200)
M=meshes(MS,'#CUT','../rm/narai3.py')
#CUT
from male import *
from kit6 import *
hl.GEMC[:]=[A3(190,60,20),A3(255,160,80)]
WH=A3(238,244,250);WHD=A3(176,190,210);BL=A3(150,62,38);BLD=A3(92,32,18)
def tl(P,n,C,put): # เครื่องหมายพระนารายณ์กลางหน้าผาก
    x,y,z=np.abs(P[:,0]),P[:,1],P[:,2];f=(z>20)*1.;u=np.abs(x-2.3-.05*np.clip(y-38,0,20)*.6);w=sm(.95,.55,u)*sm(37.2,38.2,y)*sm(49.,48.,y);w=np.maximum(w,sm(.95,.55,np.abs(np.hypot(x,(y-38.2)*1.)-2.3))*(y<38.2));C=mx(C,A3(250,252,254),f*w*.96);return mx(C,A3(60,200,250),f*sm(.9,.5,x)*sm(36.8,37.8,y)*sm(47.5,46.,y))
facehead(M,SK,SD,HC,HL_,A3(150,96,176),A3(210,130,170),kf0,hface,hair,None,A3(140,70,30),A3(250,190,110),R=5.5,tw=5.4,browc=A3(30,22,26),lo=.52,extra=tl)
brim(54.,.985);chedi((0,86.5,-9),1.,1.12);wingear((40.5,24.5,-1),k=1.0);earg((39.4,1.8,2.),1.15)
bodybase(M,SK,SD,WH,WHD,ppost=lambda p,n,C:pt(p,n,C),uvs=1.1)
_im=np.zeros((420,900,3),np.uint8);hl.FBG=(0.,0.,0.);[flame(_im,150+300*i,330,250,(255.,)*3) for i in range(3)];cv2.rectangle(_im,(0,372),(900,388),(255,)*3,-1);PT_=_im[...,0].astype(np.float32)/255
def pt(p,n,C):Y=mir(p);a=(np.arctan2(Y[:,0]-K_[0],Y[:,2]-.004)/(2*np.pi)+.5);m=rm1(PT_,a*899,(.42-p[:,1])*2050);return mx(C,GOLD*.98*(C.max(1,keepdims=True)/250.),m*.85)
feet(M,SK,SD,GOLD*.9,1,nail=A3(240,206,190))
xarm(M,SK,SD,XR,XE,XW)
V,F=M['slash'];a=sm(-.8,.7,vn(V,F)[:,1]+.35);put('slash',V,F,wsk(V,F),col=mx(WHD,WH*1.02,a),uvs=1.2)
sg=lambda X:smin(slash(X),skin(X)-.002,.016)
for n,o in(('A',.046),('B',-.046)):putstrap('sl'+n,[(x,.930+.72*x+o,z) for x,z in((.150,.05),(.09,.13),(0,.14),(-.09,.13),(-.150,.05),(-.150,-.05),(-.09,-.12),(0,-.13),(.09,-.12),(.150,-.05))],lambda X:np.minimum(slash(X),hl.torso(mir(X))-.007),.0100,.0085,wsk,True,140,.001)
ncl=[(0,.955,.12),(-.050,.985,.09),(-.088,1.030,.02),(-.070,1.066,-.05),(0,1.068,-.09),(.070,1.066,-.05),(.088,1.030,.02),(.050,.985,.09)]
putstrap('collar',ncl,sg,.0220,.0125,wb,True,110,.002);putstrap('colE',[(x*1.03,y-.031,z) for x,y,z in ncl],sg,.0055,.0100,wb,True,110,.002)
pz=pzf(sg);BZ=(bz+.150)/.005
bodyunit(lambda:(bjewel('pd',(0,187,pz(.935)),(0,.24,1),1.,1.,wtorso),bjewel('cb',(0,199,-24.5),(0,.30,-1),1.,.7,wtorso)))
gcuff('aml',S_+du*.128,du,'a',.0605,.024,8,gem=5.4,ge=(-1,.1,.45));o=(H_-dw*.046);gcuff('brc',o,dw,'e',.0480,.034,7,gem=4.6,ge=(-.9,.2,.5));gcuff('bre',E_+dw*.054,dw,'e',.0530,.010,12)
gcuff('ak1',(F_[0]*1.0,.168,.0),(-.03,1,-.02),'k',.0560,.020,9,gem=4.6,ge=(-.35,0,1));gcuff('ak2',(F_[0]*1.01,.100,-.006),(-.03,1,-.03),'k',.0480,.012,10)
for s,q in((1,'N'),(-1,'F')): # หัวรองเท้าทองงอน
    C_=lambda f,s_,y:FT(f,s_,y)*[s,1,1];f=lambda X,s=s:(lambda Y:smax(leg(Y)-.0065,-((Y-np.array([F_[0],0,F_[2]]))@fd-.062),.004))(X*[s,1,1]);lo_=np.minimum(C_(.05,-.08,-.01),C_(.18,.08,.09));hi_=np.maximum(C_(.05,-.08,-.01),C_(.18,.08,.09));V,F=mesh(f,(lo_-.03).tolist(),(hi_+.03).tolist(),.0045,1800);put('toe'+q,V,F,wleg(V,False),col=gm(V,F),uvs=1.3)
bf=lambda X:np.minimum(np.minimum(slash(X),hl.torso(mir(X))),hl.pants(X));sash('waA',.700,.032,.012,250,.05,WH,WHD,b0=bf);belt('belt',.674,.0230,.0135,lambda X:bf(X)-.012);belt('beltT',.726,.0060,.0090,lambda X:bf(X)-.006)
bodyunit(lambda:buckle(BZ))
wv_=ctex(WH,WHD,n=4,bw=60,h=620,dots=True,s=150,side=40);TX=dict(bl=fl(BL,BLD,3),wh=wv_,w2=ctex(WH,WHD,n=3,bw=60,h=560,dots=True,s=170,side=40));hl.cloth_tex=lambda k:TX[k]
hl.LAY.update(fB=.022,rs=.036);
cull('body',slash,.0035)
for s,q in((1,'F'),(-1,'N')):petal('fA'+q,s*18,s*122,.315,.652,.170,.140,.118,'wh',.62,th=.011,nu=42,nv=22);petal('fB'+q,s*18,s*92,.415,.660,.188,.158,.118,'bl',.6,th=.011,nu=36,nv=18);petal('fC'+q,s*98,s*184,.300,.652,.170,.140,.092,'w2',.5,th=.010,nu=34)
for q in 'FN':under('fC'+q,'fA'+q);under('fA'+q,'fB'+q)
zf=zfr(.172,.084);im=ptex(BL,BLD,ys=(),b=62);lot2(im,260,740,210,GOLD,BL);flame(im,260,430,230,tuple(map(float,GOLD)));dia2(im,260,140,44,GOLD,BL)
panel('front',.056,.088,.652,.225,.205,zf,(19,20),(.40,.48),th=.013,im0=im);f1=fch(zf)
# ผ้าคลุมขาวเดินทอง ผืนกลางฟ้าลายบัวทอง
zc=lambda y,u:-.158-.240*sm(.98,.26,y)+.018*np.cos(u*9.)*sm(.98,.45,y)+.018*u*u
w,h=1200,1300;im=np.zeros((h,w,3),np.uint8);im[:]=mx(WHD,WH,.70+.30*np.cos(np.linspace(0,1,w)*20))[None];g=tuple(map(float,GOLD));cv2.rectangle(im,(340,0),(860,h),tuple(map(float,BL)),-1)
for x in(330,846):cv2.rectangle(im,(x,0),(x+24,h),g,-1)
lot2(im,600,1010,250,GOLD,BL);flame(im,600,660,300,g);dia2(im,600,240,60,GOLD,BL);hl.FBG=tuple(map(float,WH));[flame(im,x,1120,230,g) for x in(180,1020)];[flame(im,x,820,130,g) for x in(180,1020)]
cv2.rectangle(im,(0,1190),(w,h),tuple(map(float,GOLD*.95)),-1);[cv2.line(im,(0,y),(w,y),tuple(map(float,GDK)),6,cv2.LINE_AA) for y in(1202,1284)];[dia2(im,x,1243,26,GDK,GOLD) for x in range(40,w,80)]
for x in(0,w-40):cv2.rectangle(im,(x,0),(x+40,h),g,-1)
c1=drape('cape',.120,.270,.985,.160,.135,zc,[.985,.70,.41,.135],21,'ch',cv2.GaussianBlur(im,(0,0),1.1),nu=46,nv=52,tc=WHD*.8,th=.011)
# ดอกบัวในมือซ้าย
p=H_*[-1,1,1]+dw*[-1,1,1]*.062+A3(0,0,.004);ax=nz(A3(.34,.42,.84));S=[(*rod(p-ax*.085,p+ax*.125,.0062,.0072,10,((0,1),(1,1))),A3(50,150,70)),lotusF(p+ax*.125,ax,.072)]
e,g_=frame(ax)[1:]
for a in(0,2.1,4.2):S.append(pet(p+ax*.118,ax,e*np.cos(a)+g_*np.sin(a),.058,.022,-.15,-.1,.2,A3(40,130,60),A3(70,180,100),.003))
V,F,C=cat(S);put('lotusH',V,F,B(len(V),hF=1.),col=C*(.80+.25*sm(-.6,.7,vn(V,F)[:,1]))[:,None],uvs=1.7)
# จักรสุทรรศน์ (มือขวาบน) + สังข์ทอง (มือซ้ายบน)
u=nz(A3(*XW)-A3(*XE));wch=lambda V:B(len(V),ch=1.)
c=A3(*XW)+u*.155+A3(-.004,.02,.012);ax=nz(A3(.10,.93,.36));S=[];e,g_=frame(ax)[1:];R=.128
def ring_(R,r,n=56,m=9):
    V=[c+(e*np.cos(a)+g_*np.sin(a))*(R+r*np.cos(b))+ax*r*np.sin(b)*1.2 for a in np.linspace(0,2*np.pi,n,endpoint=False) for b in np.linspace(0,2*np.pi,m,endpoint=False)];F=[]
    for i in range(n):
        for j in range(m):a,b,x,y=i*m+j,((i+1)%n)*m+j,i*m+(j+1)%m,((i+1)%n)*m+(j+1)%m;F+=[(a,b,x),(b,y,x)]
    V=np.array(V);F=np.array(F);F=F[:,::-1] if trimesh.Trimesh(V,F,process=False).volume<0 else F;S.append((V,F,gm(V,F,1.04)))
ring_(R,.0088);ring_(R*.78,.0050);ring_(R*.30,.0062)
for i in range(8):
    a=2*np.pi*i/8;d=e*np.cos(a)+g_*np.sin(a);v,f=rod(c+d*R*.28,c+d*R*.98,.0052,.0066,8,((0,1),(1,1)));S.append((v,f,gm(v,f)));v,f=rod(c+d*R*1.02,c+d*R*1.30,.0120,.0012,6,((0,1),(1,1)));S.append((v,f,gm(v,f)));d2=e*np.cos(a+.3927)+g_*np.sin(a+.3927);v,f=sph(c+d2*R*1.12,.0085,10,7);S.append((v,f,gm(v,f)))
v,f=sph(c,.021,16,10);S.append((v,f,A3(240,150,70)*(.6+.5*sm(-.6,.8,nz(v-c)[:,1]))[:,None]));v,f=rod(A3(*XW)+u*.075,c,.0062,.0062,8,((0,1),(1,1)));S.append((v,f,gm(v,f)));V,F,C=cat(S);put('chak',V,F,wch(V),col=C,uvs=1.6)
u2=u*[-1,1,1];q=A3(-XW[0],*XW[1:])+u2*.150+A3(0,.02,.010);ax=nz(A3(.10,1,.05));e,g_=frame(ax)[1:]
def conch(X):
    p=(X-q);h=p@ax;x=p@e;y=p@g_;a=np.arctan2(y,x);r=np.hypot(x,y);R_=np.interp(h,[-.105,-.07,-.02,.03,.055,.085,.115],[.006,.022,.046,.056,.040,.020,.004]);d=(r-R_*(1+.10*np.cos(a-h*38)))*.7;d=np.maximum(d,np.abs(h-.005)-.112);return smax(d,-ell(np.c_[x-.045,y,h+.012],A3(0,0,0),np.array([.022,.016,.058])),.008)
V,F=mesh(conch,(q-.15).tolist(),(q+.15).tolist(),.0050,3600);h_=(V-q)@ax;put('conch',V,F,wch(V),col=mx(mx(A3(196,190,214),A3(248,248,252),sm(-.7,.6,vn(V,F)[:,1]+.3)),A3(60,176,238),sm(.050,.056,h_)*.0),uvs=1.7)
lathe('conT',[(0,.054),(.044,.054),(.047,.058),(.047,.064),(.036,.070),(.034,.078),(.025,.084),(.024,.092),(.015,.098),(.013,.108),(.006,.114),(.007,.120),(0,.128)],q,ax,'ch',seg=30,unit=False,uvs=1.6)
buildhero('narai',[f1,c1],dict(face=(mt(hface),2e-3),hair=(mt(hair),4e-3),body=(skin,2e-3),pants=(pants,2e-3),slash=(slash,2e-3)),pr=[[.18,0,0],[.185,.22,.18],[.185,.22,.18],[.18,.14,.08],[.18,.14,.08]])
