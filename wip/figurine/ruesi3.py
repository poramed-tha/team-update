import sys;sys.path.insert(0,'../rm')
import human as H;from human import *
# พระฤๅษี: ชายผ้า 19-20 ผ้าคลุม 21-23 เครา 24-25 (กลไก 26-30)
PR=dict(H.PROF);PR['w']=[(y,w*(1+.05*np.exp(-((y-24)/12.)**2))) for y,w in H.PROF['w']]
H.setup(NB=31,prof=PR,EC=A3(8.,25.6,20.9),gz=(14.8,25.4),eye=[(25.6,28.6),(21.8,30.6),(16.4,29.8),(11.6,27.4),(8.6,24.8),(9.8,22.0),(14.0,20.4),(19.2,20.6),(23.4,23.4)],EL=(22.6,.26),TL=((23.0,29.6),(26.4,30.4),(29.4,32.2)),MT=8.6,MW=7.2,MH=4.2,LIFT=.004)
from male import *
from kit6 import *
b0=H.hface0
def kf0(X): # จมูกโด่งใหญ่ โหนกแก้ม
    Y=ab(X);d=b0(X);d=smin(d,cone(Y,A3(0,27,38.6),A3(0,17.4,42.2),1.6,2.6),3.);d=smin(d,ell(Y,A3(0,16.4,42.8),np.array([3.6,2.8,3.8])),2.);d=smin(d,ell(Y,A3(3.4,15.4,40.4),np.array([2.3,2.0,2.8])),1.4);d=smin(d,ell(Y,A3(17,15.5,30.5),np.array([8,5.,6.])),6.);return smin(d,cone(Y,A3(5,32.5,40.2),A3(22,38,32.5),2.8,2.),3.6)
H.hface0=kf0;hf_=H.hface;hface=lambda X:hf_(X,kf0)
SK=A3(140,176,236);SD=A3(72,96,190);HC=A3(226,222,226);HL_=A3(255,255,255)
HF_=[([(22,54,24),(40,50,2),(44,22,-20)],8.4,2),([(28,42,16),(43,30,0),(42,2,-16)],7.2,2),([(31,30,8),(39,12,2),(37,-10,2)],5.6,2),([(30,30,-22),(46,2,-30),(38,-34,-34)],9.6,2),([(22,30,-36),(33,-4,-46),(27,-42,-42)],10,2),([(10,26,-42),(16,-8,-54),(12,-46,-46)],10.4,2),([(0,24,-44),(-3,-10,-56),(1,-50,-48)],9.4,1),([(12,60,22),(24,72,2),(20,84,-22)],7.4,2),([(4,60,26),(8,78,6),(4,88,-22)],7.4,2),([(29,20,12),(33,4,14),(30,-10,18)],4.4,2)]
hair=mkhair(HF_,[(0,50),(5,55),(12,55.5),(19,51),(25,43),(28.8,32),(29.6,18),(27,2),(18,-10),(0,-16)],g=2.6)
bun=mkbun((0,110,-29),(20.5,16.5,19),[([(-10,102,-20),(-20,112,-22),(-12,122,-30)],4.6,1),([(8,120,-26),(20,118,-30),(18,104,-36)],4.4,1)],base=((0,82,-19),(0,97,-28),15,13.5))
brow=browf([(5.0,31.4),(12,35.8),(19,38.6),(26,40.4)],3.0,f0=kf0,t=2.0)
def browW(X): # คิ้วขาวหนา ปลายปัดขึ้น
    Y=ab(X);d=None
    for P,r in(([(5.0,33.0,42.4),(13,38.4,41.6),(23,41.4,35)],3.2),([(14,37.4,40.6),(24,42.6,36),(32,47.0,27)],3.2),([(9,34.4,42.4),(17,39.6,40.4),(28,42.,31)],2.8)):e=horn(Y,P,r,.35,n=12);d=e if d is None else smin(d,e,1.4)
    return d
def mst(X): # หนวดขาวสองข้าง
    Y=ab(X);d=lk(Y,[(1.2,11.0,41.),(11,11.4,43.),(18.5,0.,38)],3.1,.5,14,2.0);d=smin(d,lk(Y,[(3,11.0,40.6),(15,10.,40.4),(25,3.,31)],2.7,.4,12,2.),1.6);return smin(d,lk(Y,[(1.6,10.6,41.6),(8,9.8,45),(12.5,-4.,41)],2.6,.4,12,2.),1.4)
def beard(X): # เครายาวเป็นช่อ
    Y=ab(X);d=lk(X,[(0,1.5,32),(0,-18,43),(1,-49,33)],10.5,.6,16,1.7)
    for P,r in(([(9,1,31),(15,-14,40),(6,-42,35)],9.),([(18,4,26),(22,-8,33),(13,-32,34)],7.6),([(25,8,19),(28,-4,24),(22,-22,29)],6.2),([(29.6,20,7),(31.5,6,14),(27.5,-10,22)],4.8)):d=smin(d,lk(Y,P,r,.5,14,1.8),2.2)
    a=X[:,0]*.42+.8*np.sin(X[:,1]*.09);d=d+.55*np.cos(a*1.9)*sm(4,-8,X[:,1]);m=hl.mouth2(X[:,0],X[:,1]);return smax(d,-np.maximum(m-2.0,22-X[:,2]),1.2)
ln=lambda X:X[:,1]-(.985+.80*X[:,0]);al_=lambda X:(mir(X)-S_)@du
bs=lambda X:np.where(X[:,0]>0,hl.skin(X),hl.torso(mir(X)))
def robe(X):b=bs(X);a=np.where(X[:,0]>0,al_(X),-9.);r=np.maximum(np.maximum(ln(X),.655-X[:,1]),a-.205);return smax(smax(b-.0150-.016*sm(.05,.20,a)*sm(-.01,.03,hl.torso(mir(X))-hl.arm(mir(X)))-.0008*np.sin(ln(X)*120),r,.005),-(b+.010),.002)
def tig(X): # หนังเสือพาดไหล่
    b=np.minimum(robe(X),bs(X)-.0150);x=X[:,0];a=np.where(x>0,al_(X),-9.);lo=.880+.80*np.minimum(x,.06)-.55*np.maximum(0,x-.06);r=np.maximum(np.maximum(X[:,1]-(1.000+.80*x),lo-X[:,1]),a-.150-.012*np.sin(X[:,2]*60));return smax(smax(b-.0145,r,.006),-(b+.006),.002)
skirt=skirtf((.150,.178,.196,.214,.250),(.128,.150,.160,.172,.206),y0=.120,amp=.0062)
_sh=shorts(.345,.086);pants=lambda X:np.maximum(_sh(X),skirt(X)+.014);H.setg(pants=pants)
MS=basems(hface,hair,bun,brow,pants);K=hl.KH;MS['face']=(mt(hface),*bb((-49,-8,-36),(49,86,54)),.54*K,20000);MS['hair']=(mt(hair),*bb((-62,-54,-72),(62,112,50)),.92*K,19000)
MS.update(browW=(mt(browW),*bb((-38,26,20),(38,52,50)),.5*K,3600),mst=(mt(mst),*bb((-28,-8,28),(28,18,50)),.5*K,4400),beard=(mt(beard),*bb((-38,-54,4),(38,28,56)),.72*K,11000),robe=(robe,(-.26,.63,-.20),(.42,1.10,.21),.0062,11000),tig=(tig,(-.27,.70,-.22),(.38,1.12,.23),.0060,7000),skirt=(skirt,(-.30,.10,-.24),(.30,.69,.26),.0085,9000))
M=meshes(MS,'#CUT','../rm/ruesi3.py')
#CUT
from male import *
from kit6 import *
hl.GEMC[:]=[A3(150,40,90),A3(255,150,210)]
CR=A3(198,220,238);CRD=A3(118,146,176);MR=A3(62,40,140);MRd=A3(32,18,78);TG=A3(44,140,232);BD=A3(34,56,104)
def tri(P,n,C,put): # ตรีศูลขาวกลางหน้าผาก
    x,y,z=np.abs(P[:,0]),P[:,1],P[:,2];d=np.minimum(np.abs(x)-.55+np.clip(y-49,0,9)*.18,99);d=np.maximum(d,np.maximum(36.5-y,y-52));u=np.abs(np.hypot(x,(y-46.2)*.92)-4.6)-.62-.0*y;u=np.maximum(u,y-46.4);w=np.maximum(np.abs(x-4.6+(y-46)*.10)-.62+np.clip(y-46,0,6)*.10,np.maximum(45.8-y,y-51.6));m=sm(.35,-.25,np.minimum(np.minimum(d,u),w))*(z>25);C=mx(C,A3(246,250,254),m);return put(C,A3(96,120,220),.30*np.exp(-((x-7)/3.)**2-((y-19)/2.4)**2)*(z>25))
facehead(M,SK,SD,HC,HL_,A3(120,120,216),A3(104,116,238),kf0,hface,hair,bun,A3(26,84,140),A3(60,170,230),R=5.2,tw=6.0,browc=A3(214,210,214),lo=.5,extra=tri)
GR,WT=A3(150,140,146),A3(250,247,248)
def wcol(V,F,k=1.):N=vn(V,F);return mx(GR,WT,sm(-.75,.55,N[:,1]*.6+N[:,2]*.7+.1))
for p in hl.Q:
    if p['name'] in('hair','bun'):V=p['V'];X=U_(V);a_=aoh(V,vn(V,p['F']),lo=.35);a_=[a_:=sma(a_,p['F']) for _ in range(9)][-1];k=np.arctan2(X[:,0],np.hypot(96-X[:,1],.6*(X[:,2]+20)));st=.5+.5*np.sin(k*46+1.4*np.sin(k*19));p['k']['col']=mx(GR*.80,WT,(a_*(.62+.38*st)*sm(-.9,.5,vn(V,p['F'])[:,1]+.35)).clip(0,1))
for q in('browW','mst'):V,F=M[q];putp(q,V,F,col=wcol(V,F),uvs=1.1)
V,F=M['beard'];ys=[1.062,.952,.830];W=chainW(V,ys,24,'hd',hl.NB);t=sm(1.02,1.062,V[:,1]);j=t*sm(20,30,U_(V)[:,2])*.75;W=W*(1-j)[:,None];W[:,hl.JB]+=j;hl.allh=beard;a=sma(aoh(V,vn(V,F),lo=.45),F);putp('beard',V,F,W,col=mx(GR*.9,WT,(a*.75+.25)*sm(-.9,.4,vn(V,F)[:,2]+.5*vn(V,F)[:,1])),uvs=1.)
c2=[BI['hd'],[[0,y,z] for y,z in zip(ys,(.170,.215,.175))],0,0]
# ลูกประคำรัดมวยผม + เครื่องทอง
ax=nz(A3(0,.9,-.44));e,g=frame(ax)[1:];c=A3(0,93,-25.5);S=[]
for i in range(18):a=2*np.pi*i/18;v,f=sph(c+(e*np.cos(a)+g*np.sin(a))*17.2,3.25,12,8);S.append((v,f,(glint(np.tile(GOLD,(len(v),1)),vn(v,f)) if i in(4,13) else BD*(.75+.9*sm(-.2,.9,vn(v,f)@nz(A3(-.3,.8,.5))))[:,None])))
V,F,C=cat(S);putp('bbd',M_(V),F,b=BI['hd'],col=C,uvs=1.6);brooch('bbr',c+A3(0,3,19.),(0,.2,1),7.,'hd',k=8,gem=.40)
earg((38.4,6.2,1.),1.05)
bodybase(M,SK,SD,CR*.8,CRD,uvs=1.0);feet(M,SK,SD,A3(40,66,110),1,sc=A3(46,72,120),nail=A3(176,206,246))
wr=lambda V,F:wsm(warm(V,wtorso(V)),F,6)
def gold_edge(C,m):return mx(C,GOLD*.95,m)
V,F=M['robe'];a=sma(ao(V,vn(V,F)),F);put('robe',V,F,wr(V,F),col=mx(CRD,CR,a*sm(-1.1,.5,vn(V,F)[:,1]+.4)),uvs=1.0)
def tp(p,n,C): # ลายเสือ
    s=C.max(1,keepdims=True)/232.;u=p[:,1]*88-p[:,0]*70+.9*np.sin(p[:,0]*44+p[:,2]*30)+.5*np.sin(p[:,2]*80);w=.05+.62*np.sin(p[:,0]*46+p[:,1]*52+p[:,2]*64+1.5*np.sin(u*.5));return mx(C,A3(16,22,34)*s,sm(.62,.80,np.sin(u)+w*.35)*.96)
V,F=M['tig'];a=sma(ao(V,vn(V,F)),F);put('tig',V,F,wr(V,F),col=mx(TG*.55,TG,a),post=tp,uvs=1.35)
bt=lambda X:np.minimum(robe(X),bs(X));tb=lambda X:np.minimum(tig(X),bs(X))
def sp(p,n,C): # ขอบผ้าลายทองพุ่ม
    y=p[:,1];a=np.arctan2(p[:,0]/1.15,p[:,2]-.012);t=((a*10/(2*np.pi))%1-.5);z=(y-.215)/.042;d=np.abs(t)*2.3+np.abs(z);s=C.max(1,keepdims=True)/238.;m=np.maximum(np.exp(-((d-.80)/.10)**2)*(np.abs(z)<1),np.exp(-((d-.36)/.10)**2));m=np.maximum(m,sm(.0042,.0028,np.abs(y-.160)));m=np.maximum(m,sm(.0030,.0018,np.abs(y-.148)));return mx(mx(C,A3(48,160,222)*s,m*.92),A3(60,74,92),sm(-.5,-.8,n[:,1]))
V,F=M['skirt'];a=sma(ao(V,vn(V,F)),F);put('skirt',V,F,wsm(wleg(V),F,14),col=mx(CRD,CR,a*sm(-.9,.3,np.cos(np.arctan2(V[:,0]/.2,(V[:,2]-.012)/.16)*9)+.55)),post=sp,uvs=1.15)
cull('body',robe,.003);cull('body',tig,.003);cull('robe',tig,.004);cull('pants',skirt,.004)
# เข็มขัดผ้าแดงเลือดหมู
bf=lambda X:smin(hl.torso(mir(X))-.020,ell(X,A3(0,.655,.012),np.array([.172,.10,.150])),.03);sash('waA',.692,.040,.016,150,.10,MR,MRd,b0=bf,nt=6000);BZ=bz+.172;knot('knt',(-.012,.690,BZ+.004),.036,MR*1.05,MRd,bw)
zf=lambda y,u:bz+.176+.052*sm(.66,.30,y)-.010*u*u+.005*np.cos(u*6.)
im=ptex(MR,MRd,w=320,h=1000,ys=(),b=18);[dia2(im,160,y,58,GOLD,MR) for y in(840,)];flame(im,160,690,150,tuple(map(float,GOLD)));panel('front',.036,.058,.680,.245,.225,zf,(19,20),(.40,.48),th=.013,im0=im,xc=-.012);f1=fch(zf,.68,.225)
hl.cloth_tex=lambda k:im2
im2=ptex(MR,MRd,w=300,h=900,ys=(),b=18);dia2(im2,150,760,44,GOLD,MR);panel('rsF',.026,.044,.680,.370,.345,lambda y,u:zf(y,u)-.014,(19,20),(.40,.48),th=.011,im0=im2,xc=.072)
# ผ้าคลุมหลัง
zz=H.PchipInterpolator([.12,.40,.70,.99],[-.345,-.315,-.235,-.150]);zc=lambda y,u:float(zz(np.clip(y,.12,.99)))+.030*u*u+.010*np.cos(u*7.5)*float(sm(.95,.5,y))
im=ctex(CR,CRD,n=0,bw=40,w=900,h=1100,dots=False,side=16);hl.FBG=tuple(map(float,CR));[flame(im,x,1010,150,(48,160,222)) for x in(150,450,750)];[dia2(im,x,950,26,A3(48,160,222),CR) for x in(300,600)]
c1=drape('cape',.095,.225,.985,.165,.140,zc,[.985,.70,.41,.140],21,'ch',cv2.GaussianBlur(im,(0,0),1.1),xc=.055,nu=44,nv=50,tc=CRD*.7,th=.011)
# ประคำไม้ + พระเครื่อง
ncl=[(0,.862,.15),(-.062,.905,.13),(-.098,.990,.06),(-.075,1.052,-.04),(0,1.066,-.085),(.075,1.060,-.04),(.098,.995,.06),(.062,.905,.13)];beads('nk',ncl,tb,30,.0165,wtb:=(lambda V,F:B(len(V),ch=1.)),True,[BD*1.25,BD,BD*1.1],.001)
pz=pzf(tb);wt1=lambda V,F=None:B(len(V),ch=1.);py=165.5;P=[(-7,-9),(7,-9),(7.6,4),(4,10),(0,13),(-4,10),(-7.6,4)];bodyunit(lambda:plaque('am1',P,A3(0,py,pz(py*.005)+1),(0,.10,1),(0,1,0),3.,1.8,both=False,sp=False,wf=wt1));bodyunit(lambda:plaque('am2',[(0,6),(3,3),(2.4,0),(4.6,-3),(5,-6),(-5,-6),(-4.6,-3),(-2.4,0),(-3,3)],A3(0,py,pz(py*.005)+3.2),(0,.10,1),(0,1,0),2.4,1.4,both=False,wf=wt1,nt=900))
# กำไลลูกไม้ + ทอง
o=H_-dw*.040
for s,q in((1,'N'),(-1,'F')):
    O=o*[s,1,1];X=dw*[s,1,1];e,g=frame(nz(X))[1:];S=[]
    for i in range(12):a=2*np.pi*i/12;v,f=sph(O+(e*np.cos(a)+g*np.sin(a))*.0465,.0115,10,7);S.append((v,f,BD*(.8+.9*sm(-.2,.9,vn(v,f)[:,1]))[:,None]))
    V,F,C=cat(S);put('wbd'+q,V,F,B(len(V),**{'e'+q:1.}),col=C,uvs=1.4)
gcuff('brc',H_-dw*.074,dw,'e',.0480,.014,9)
# น้ำเต้า ม้วนคัมภีร์ ถุงผ้า ข้างเอว
gc=A3(-.215,.560,.100);gourd('grd',gc,(-.12,1,0),1.25,A3(52,96,164),bw);e=None
for i in range(3):a=i*np.pi/3;frope('gn%d'%i,[gc+A3(0,-.055,0)+A3(np.cos(t)*np.cos(a),np.sin(t)*.92,np.cos(t)*np.sin(a))*.066 for t in np.linspace(-np.pi/2,1.5*np.pi,13)[:-1]],.0042,bw,A3(90,160,214),cl=True,m=54,k=150)
frope('gst',[gc+A3(.0,.075,0),gc+A3(.02,.11,.01),A3(-.165,.690,.11)],.0060,bw,A3(84,150,206),m=20)
for i,(o,axx) in enumerate(((A3(-.175,.585,-.150),(.9,.35,.1)),(A3(-.150,.545,-.170),(.85,.52,.1)))):
    lathe('scr%d'%i,[(0,-.095),(.013,-.095),(.015,-.090),(.015,-.078),(.027,-.076),(.027,.076),(.015,.078),(.015,.090),(.013,.095),(0,.095)],o,axx,'hips',seg=28,unit=False,col=A3(170,212,236),uvs=1.2,post=lambda p,n,C,o=o,X=nz(A3(*axx)):mx(mx(C,A3(48,84,140),sm(.074,.078,np.abs((p-o)@X))),A3(60,40,150),sm(.016,.013,np.abs((p-o)@X))))
def pch(X):q=(X-A3(-.060,.565,-.178))/.044;d=ell(q,A3(0,-.1,0),np.array([1.,1.0,.75]));d=smin(d,cone(q,A3(0,.7,0),A3(0,1.15,0),.42,.62),.35);a=np.arctan2(q[:,2],q[:,0]);return (d-.045*np.cos(a*9)*sm(.2,.9,q[:,1]))*.062
V,F=mesh(pch,(-.12,.49,-.24),(.0,.64,-.12),.0058,2600);put('pch',V,F,bw(V),col=A3(44,66,112)*(.55+.6*sm(-.7,.7,vn(V,F)[:,1]+.2))[:,None],uvs=1.2);frope('pcs',[A3(-.060,.597,-.178)+A3(np.cos(t),0,np.sin(t)*.8)*.025 for t in np.linspace(0,2*np.pi,9)[:-1]],.0065,bw,A3(80,150,206),cl=True,m=36)
buildhero('ruesi',[f1,c1,c2],dict(face=(mt(hface),2e-3),hair=(mt(hair),4e-3),body=(skin,2e-3),robe=(robe,2e-3),skirt=(skirt,2e-3)),pr=[[.25,0,0],[.30,.34,.30],[.30,.34,.30],[.22,.225,.17],[.22,.225,.17],[.2,.15,.1],[.2,.15,.1]])
