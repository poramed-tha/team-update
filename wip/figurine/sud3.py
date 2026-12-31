import sys;sys.path.insert(0,'../rm')
import human as H;from human import *
# สุดสาคร: เชือกหน้า 19-20 ผ้าคลุม 21-23 ชายผ้าโพก 24-25 26-27 (กลไก 28-32)
PR=dict(H.PROF);PR['w']=[(y,w*(1+.045*np.exp(-((y-10)/8.)**2)-.07*np.exp(-((y+1)/4.)**2))) for y,w in H.PROF['w']]
H.setup(NB=33,prof=PR,EC=A3(8.,24.6,21.5),gz=(15.6,24.0),eye=[(25.2,26.8),(22.6,30.2),(17.6,31.8),(12.2,30.0),(8.8,26.2),(8.0,22.8),(10.2,19.0),(14.8,17.4),(20.0,18.2),(23.8,21.6)],EL=(21.4,.15),TL=((22.8,28.4),(26.4,28.8),(29.6,30.8)),MT=9.2,MW=8.6,MH=4.4,LIFT=.042)
from male import *
b0=H.hface0
def kf0(X):Y=ab(X);return smin(b0(X),ell(Y,A3(17.5,11,31),np.array([7.6,6.4,6.6])),5)
H.hface0=kf0;hf_=H.hface;hface=lambda X:hf_(X,kf0)
SK=A3(152,200,248);SD=A3(88,130,214);HC=A3(38,32,36);HL_=A3(108,88,96)
HF_=[([(-3,84,34),(10,86,58),(34,52,44)],9.4,1),([(-5,84,34),(-20,82,56),(-35,50,40)],9.0,1),([(-2,82,38),(4,72,57),(13,55,52)],6.2,1),([(8,88,20),(46,86,34),(52,44,20)],9.8,2),([(14,86,4),(52,74,8),(56,48,-4)],9.6,2),([(30,48,24),(36.5,32,22),(33.5,13,20)],4.8,2),
 ([(34,46,-4),(48,32,-14),(57,38,-20)],7.0,2),([(32,34,-18),(44,14,-28),(51,14,-36)],7.2,2),([(24,24,-34),(32,4,-42),(38,-1,-47)],7.6,2),([(8,22,-40),(12,3,-48),(13,-6,-50)],8.0,2),([(4,84,32),(26,106,38),(44,98,30)],4.0,1),([(-6,84,30),(-24,104,34),(-38,90,38)],3.8,1)]
hair=mkhair(HF_,[(0,47),(6,50),(13,51),(20,48),(26,41),(28.6,29),(29.4,14),(26,0),(18,-10),(0,-14)])
bun=mkbun((0,114,-34),(17,17,18),[([(4,118,-40),(22,142,-46),(36,136,-56)],7.4,1),([(4,118,-40),(18,144,-42),(34,146,-38)],6.4,-1),([(0,120,-36),(4,146,-34),(12,152,-26)],5.6,1),([(2,112,-48),(12,122,-68),(24,112,-78)],7.0,1),([(2,112,-48),(12,118,-66),(20,104,-74)],6.8,-1),([(0,116,-44),(-3,138,-62),(-8,136,-76)],6.0,1)])
brow=browf([(5.0,31.2),(11.4,34.8),(19,38.2),(27,37.8)],2.5,f0=kf0,t=1.35)
yb=lambda X:45.8+.075*(X[:,2]-10)
hband,bknot,HBM=mkband(yb,6.2,2.7,kf0)
pants=puff(.228,.108,.116,pl=.0024,n=11);H.setg(pants=pants)
bd=lambda X:hl.torso(mir(X))
def vest(X): # เสื้อกั๊กหนังเปิดอก
    b=bd(X);x=np.abs(X[:,0]);op=np.where(X[:,2]>0,.030+.16*np.clip(X[:,1]-.80,0,1)+.30*np.clip(.80-X[:,1],0,1)-x,-1.);Y=mir(X);al=(Y-S_)@du;return smax(smax(smax(b-.0135,np.maximum(X[:,1]-1.052,.700-X[:,1]),.005),op,.005),np.maximum(-(b+.006),.0135-hl.arm(Y)),.003)
def scarf(X): # ผ้าพันคอฟ้าเป็นชั้น
    b=skin(X);y=X[:,1]-(1.030-.28*np.clip(X[:,2],-.05,.12));t=np.arctan2(X[:,0],X[:,2]);r=np.hypot(X[:,0],X[:,2]);p=.0075*np.sin(y*150+np.sin(t*2)*1.2)
    return smax(smax(b-.021-p,np.maximum(np.abs(y)-.036,r-.135),.010),-(b+.008),.002)
MS=basems(hface,hair,bun,brow,pants);MS.update(HBM);MS['vest']=(vest,(-.27,.68,-.19),(.27,1.08,.22),.0062,8000);MS['scarf']=(scarf,(-.17,.93,-.17),(.17,1.13,.20),.0060,5200)
M=meshes(MS,'#CUT','../rm/sud3.py')
#CUT
from male import *
BL=A3(166,98,38);BLD=A3(90,46,18);BLL=A3(248,232,206);GR=A3(170,170,168);GRD_=A3(126,116,106);NV=A3(96,54,30)
facehead(M,SK,SD,HC,HL_,A3(106,116,226),A3(110,134,250),kf0,hface,hair,bun,A3(24,66,130),A3(50,136,220),R=6.2,tw=6.4,browc=A3(28,24,32))
E_IM=np.zeros((260,1600,3),np.uint8);E_IM[:]=BL;curl(E_IM,800,130,88,BLL,BL);cv2.circle(E_IM,(800,130),112,tuple(map(float,BLL)),9,cv2.LINE_AA)
for s in(1,-1):
    for i in range(4):x=800+s*(190+i*95);cv2.polylines(E_IM,[np.array([(x,80),(x+s*42,130),(x,180)],np.int32)],False,tuple(map(float,BLL)),13,cv2.LINE_AA)
[cv2.line(E_IM,(0,y),(1600,y),tuple(map(float,BLL*.9)),7,cv2.LINE_AA) for y in(14,246)]
def bpost(p,n,C):P=U_(p);y=P[:,1]-yb(P);m=(P[:,2]>4);I=np.stack([rm1(E_IM[...,k].astype(np.float32),800+P[:,0]*21.,130-y*21.) for k in range(3)],1);return np.where((m&(np.abs(P[:,0])<37))[:,None],I*(C.max(1,keepdims=True)/BL.max()),C)
for n in('hband','bknot'):V,F=M[n];N=vn(V,F);a=sm(-.9,.7,N@nz(A3(-.2,.8,.4)));putp(n,V,F,b=hl.HB,col=mx(BLD,BL,a),uvs=1.8 if n=='hband' else 1.2,**({'post':bpost} if n=='hband' else {}))
lathe('btie',[(11,-4.6),(15.4,-4.6),(17.2,-3.4),(17.4,-1.2),(16.2,0),(17.4,1.2),(17.2,3.4),(15.4,4.6),(11,4.6)],A3(0,94,-26),A3(0,.80,-.60),'hd',seg=48,uvs=1.6)
# กางเกงสองสี ชายคลื่น
def wvt(b):
    im=np.zeros((420,1600,3),np.uint8);im[:]=b;im[250:]=BLL;waves(im,235,74,BLL,BL*1.1,8,1);waves(im,322,58,BL*1.25,BLL,9,-1,False);im[392:]=BLL*.94;return cv2.GaussianBlur(im,(0,0),1.).astype(np.float32)
WT=[wvt(NV),wvt(GR)]
def pt(p,n,C):
    Y=mir(p);a=(np.arctan2(Y[:,0]-K_[0],Y[:,2]-.004)/(2*np.pi)+.5);s=C.max(1,keepdims=True)/GR.max();v=(.395-p[:,1])*2560;O=[np.stack([rm1(W[...,k],a*1599,np.clip(v,0,419)) for k in range(3)],1) for W in WT];return np.where(p[:,:1]<0,O[0],O[1])*s
bodybase(M,SK,SD,GR,GRD_,ppost=pt,uvs=1.2)
feet(M,SK,SD,LTH,1,LTH*1.15)
gcf=lambda n,o,ax,b,r,h:leatherband(n,o,ax,b,[(r*.8,-h),(r+.004,-h),(r+.009,-h*.6),(r+.009,h*.6),(r+.004,h),(r*.8,h)],LTH*1.1)
for i,y in enumerate((.125,.152)):gcf('ank%d'%i,(F_[0]*1.01,y,-.004),(-.03,1,-.03),'k',.0510+.002*i,.0085)
V,F=M['vest'];N=vn(V,F);a=sm(-.8,.7,N@nz(A3(-.2,.8,.5)))
def vp(p,n,C):x=np.abs(p[:,0]);op=.030+.16*np.clip(p[:,1]-.80,0,1)+.30*np.clip(.80-p[:,1],0,1);d=np.where(p[:,2]>0,x-op,9.);d=np.minimum(d,p[:,1]-.700);C=mx(C,A3(74,116,168),sm(.013,.010,d)*.9);return mx(C,A3(150,200,230),sm(.0022,.0012,np.abs(d-.019))*(np.sin((p[:,1]+p[:,0])*420)>-.2)*.9)
put('vest',V,F,wsk(V,F),col=mx(A3(24,34,58),A3(48,72,116),a),post=vp,uvs=1.3);cull('body',vest,.003)
V,F=M['scarf'];N=vn(V,F);a=sm(-.8,.8,N@nz(A3(-.2,.8,.5)));put('scarf',V,F,wsk(V,F),col=mx(BLD,BL*1.06,a),uvs=1.1)
# ผ้าพันข้อมือฟ้า + เชือกหนัง
q0=np.linalg.norm(H_-E_);forearm(0,0,.075,q0-.022,'fwr',BL,BLD,.0085,nf=170,sl=-.4)
for i,h in enumerate((.082,q0-.030)):gcf('fl%d'%i,E_+dw*h,dw,'e',.0520-.004*i,.0065)
# สร้อยเปลือกหอย
sv=lambda X:np.minimum(skin(X),scarf(X));ncl=[(0,.950,.13),(-.040,.985,.12),(-.070,1.03,.08),(-.070,1.06,-.02),(0,1.065,-.08),(.070,1.06,-.02),(.070,1.03,.08),(.040,.985,.12)];beads('bead',ncl,sv,48,.0062,wb,True,[GOLD,A3(60,90,130),A3(90,130,180)],.001)
zz=np.linspace(.02,.30,260);pz=lambda y:zz[np.where(sv(np.c_[zz*0,zz*0+y,zz])<.006)[0][-1]];sc=A3(0,.925,pz(.925)+.010)
def shell(X):q=(X-sc)/.034;r=np.hypot(q[:,0],q[:,1]-.9);a=np.arctan2(q[:,0],-(q[:,1]-.9));R=1.95+.10*np.cos(a*13)*sm(.6,1.6,r);d=np.maximum(r-R,(np.abs(a)-.62)*np.maximum(r,.2));h=.42*np.sqrt(np.clip(1-((r-1.0)/1.05)**2,0,1))+.10*np.cos(a*13);return smax(d*.9,np.abs(q[:,2])-np.maximum(h,.05),.12)*.034
V,F=mesh(shell,(sc-[.05,.05,.03]).tolist(),(sc+[.05,.05,.03]).tolist(),.0024,3000);put('shell',V,F,wtorso(V),col=mx(A3(150,176,214),A3(238,246,253),sm(-.6,.7,vn(V,F)@nz(A3(-.3,.6,.7)))),uvs=2.)
# เข็มขัดเชือก ปม พู่
bf=lambda X:np.minimum(bd(X)-.0135,hl.pants(X));sash('waA',.688,.030,.010,260,.06,BLD*1.1,BLD*.6,b0=bf)
rp=lambda y:[(.17*np.sin(a),y,bz+.14*np.cos(a)) for a in np.linspace(0,2*np.pi,13)[:-1]];bff=lambda X:bf(X)-.010
rope('rpA',rp(.698),bff,.0100,170,True,bw,A3(70,136,204));rope('rpB',rp(.676),bff,.0100,170,True,bw,A3(80,148,214))
kc=A3(0,.688,bz+.158)
frope('kn1',[kc+A3(*v)*.030 for v in((-.2,0,.2),(-1.5,.9,.1),(-1.9,0,0),(-1.2,-.7,.3),(.2,.2,.6),(1.4,.9,.1),(1.9,0,0),(1.2,-.7,.2),(.1,-.1,.7))],.0092,bw,A3(80,148,214),cl=True,m=80);knot('kn2',kc+A3(0,0,.012),.020,A3(70,134,200),A3(30,64,110),bw)
zf=lambda y,u:bz+.158+.066*sm(.64,.46,y)
for i,(x,yl) in enumerate(((-.026,.455),(.024,.405))):
    ys=np.linspace(.675,yl,9);w=lambda V,F=None:chainW(V,[.65,.53,.40],19,'hips',33)
    frope('tl%d'%i,[(x*(1+.5*k/8),y,zf(y,0)) for k,y in enumerate(ys)],.0082,w,A3(76,142,208),m=50);p=A3(x*1.5,yl,zf(yl,0));lathe('ts%d'%i,[(0,.012),(.011,.010),(.0145,0),(.011,-.008),(.013,-.014),(.0185,-.060),(.016,-.066),(0,-.064)],p,(0,1,.0),'hips',seg=22,unit=False,col=A3(70,140,206),uvs=1.3,mod=lambda r,h,a:.0013*np.cos(a*11)*(h<-.012));hl.Q[-1]['W']=w(hl.Q[-1]['V'])
f1=[0,[[0,.65,zf(.65,0)],[0,.53,zf(.53,0)],[0,.360,zf(.36,0)]],1,.04]
def flp():im=ctex(BL,BLD,n=0,bw=0,h=560,dots=False,side=0);waves(im,400,60,BLL,BL,6,1);im[505:]=BLL;[cv2.rectangle(im,(x,0),(x+24,560),tuple(map(float,BLL)),-1) for x in(0,976)];return cv2.GaussianBlur(im,(0,0),1.)
TX=dict(fl=flp());hl.cloth_tex=lambda k:TX[k]
for s,q in((1,'F'),(-1,'N')):petal('fA'+q,s*20,s*100,.205,.655,.172,.142,.070,'fl',.5,th=.010,nu=30);petal('fB'+q,s*92,s*180,.185,.655,.170,.138,.056,'fl',.5,th=.010,nu=30)
# ถุงหนังสะพาย + น้ำเต้า
pc=A3(.214,.610,.055)
def pouch(X):q=X-pc;d=ell(q,A3(0,-.012,0),np.array([.044,.056,.060]));d=smin(d,cone(q,A3(0,.030,0),A3(0,.062,0),.026,.034),.018);return d-.0022*np.cos(np.arctan2(q[:,0],q[:,2])*12)*sm(.02,.04,q[:,1])
V,F=mesh(pouch,(pc-[.07,.09,.08]).tolist(),(pc+[.07,.09,.08]).tolist(),.0050,3600);a=sm(-.8,.7,vn(V,F)@nz(A3(.3,.8,.4)));put('pou',V,F,bw(V),col=mx(LTH*.55,A3(52,92,146),a),uvs=1.5);frope('pot',[pc+A3(.031*np.sin(t),.036,.031*np.cos(t)) for t in np.linspace(0,2*np.pi,9)[:-1]],.0062,bw,A3(90,156,216),cl=True,m=40)
gourd('grd',(-.205,.606,.050),(-.14,1,.05),.72,A3(46,106,168),bw);frope('grr',[A3(-.208,.624,.050)+A3(.028*np.sin(t),0,.028*np.cos(t)) for t in np.linspace(0,2*np.pi,9)[:-1]],.0042,bw,TAN,cl=True,m=30)
# ม้วนเสื่อสะพายหลัง
RC=A3(0,.915,-.232);wt=lambda V,F=None:B(len(V),ch=.8,sp=.2)
def spir(p,n,C):q=p-RC;r=np.hypot(q[:,1],q[:,2]);a=np.arctan2(q[:,1],q[:,2]);e=np.abs(n[:,0])>.6;k=np.abs(((r/.0135+a/(2*np.pi))%1)-.5);return mx(C,A3(54,96,140),np.where(e,sm(.36,.46,k),.35*sm(.8,1,np.sin(p[:,0]*380)))*.9)
lathe('roll',[(0,-.150),(.020,-.153),(.070,-.150),(.079,-.142),(.081,-.12),(.081,.12),(.079,.142),(.070,.150),(.020,.153),(0,.150)],RC,(1,0,0),'ch',seg=48,unit=False,col=A3(126,186,226),post=spir,uvs=1.6);hl.Q[-1]['W']=wt(hl.Q[-1]['V'])
for i,x in enumerate((-.082,.082)):
    lathe('rst%d'%i,[(.076,-.012),(.0855,-.012),(.0880,-.008),(.0880,.008),(.0855,.012),(.076,.012)],RC+A3(x,0,0),(1,0,0),'ch',seg=44,unit=False,col=LTH*1.15,uvs=1.2);hl.Q[-1]['W']=wt(hl.Q[-1]['V'])
    s=np.sign(x);braid('bst%d'%i,[(s*.075,.94,-.15),(s*.088,1.02,-.09),(s*.105,1.05,0),(s*.110,1.0,.08),(s*.128,.91,.10),(s*.150,.85,.02),(s*.120,.87,-.09)],lambda X:np.minimum(vest(X),skin(X)-.004),.0125,.0075,wsk,LTH*1.1,m=110,k=75,off=.002)
# ผ้าคลุมฟ้าชายคลื่น
zc=lambda y,u:-.158-.270*sm(.93,.30,y)+.018*np.cos(u*8.)*sm(.85,.45,y)+.015*u*u
w,h=1100,1300;im=np.zeros((h,w,3),np.uint8);im[:]=mx(BLD*1.25,BL*1.08,.6+.4*np.cos(np.linspace(0,1,w)*20))[None];im[1130:]=BLL;waves(im,1080,104,BLL,BL*1.08,6,1);waves(im,1185,74,BL*1.25,BLL,8,-1,False);im[1262:]=BLL
for x in(0,w-26):cv2.rectangle(im,(x,0),(x+26,h),tuple(map(float,BLL)),-1)
c1=drape('cape',.075,.215,.965,.225,.190,zc,[.965,.72,.45,.190],21,'ch',cv2.GaussianBlur(im,(0,0),1.1),xs=-.02,nu=40,nv=52,tc=BLD*.9,th=.011)
CH=[f1,c1]
im=np.zeros((900,300,3),np.uint8);im[:]=BL;cv2.rectangle(im,(0,0),(299,899),tuple(map(float,BLL)),34);curl(im,150,740,72,BLL,BL)
for i,(xc,xs,tp,b) in enumerate(((.012,.075,1.02,24),(-.012,-.050,1.055,26))):
    y0=1.258;zt=lambda y,u,k=i:-.276-.120*sm(1.27,1.0,y)-.014*np.sin((1.262-y)*20+k)+.008*u*u;ch=drape('hb%d'%i,.016,.044,y0,tp+.02,tp,zt,[y0,1.15,tp],b,'hd',im,xc=xc,xs=xs,nu=14,nv=28,th=.010,tc=BLD);ch[2]=0;CH.append(ch)
buildhero('sud',CH,dict(face=(mt(hface),2e-3),hair=(mt(hair),4e-3),bun=(mt(bun),4e-3),body=(skin,2e-3),pants=(pants,2e-3),vest=(vest,2e-3)),pr=[[.18,0,0],[.175,.21,.17],[.175,.21,.17],[.19,.16,.08],[.19,.16,.08]])
