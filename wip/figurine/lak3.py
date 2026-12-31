import sys;sys.path.insert(0,'../rm')
import human as H;from human import *
# พระลักษมณ์: โซ่ หน้า 19-20 ผ้าหลัง 21-23 (กลไก 24-28)
H.setup(NB=29,EC=A3(8.,24.8,21.5),gz=(14.6,24.3),eye=[(x,y-2.) for x,y in EYE],MT=8.4,MW=6.6,MH=4.0,LIFT=-.006)
SK=A3(172,208,253);SD=A3(108,142,216);HC=A3(38,30,42);HL_=A3(96,80,100)
FO=spl([(0,56),(8,57),(16,54.5),(22,48),(26.4,38),(28.6,28),(29.4,14),(26,0),(18,-10),(0,-14)],30,False);FO=np.r_[FO,np.c_[-FO[1:-1,0],FO[1:-1,1]][::-1]]
HF_=[([(2,70,40),(17,63,37),(33,52,26),(46,46,12),(48,63,9)],8.6,2),([(24,54,30),(34,42,19),(44,38,6),(47,49,0)],7.4,2),([(31,48,18),(32.4,32,17.5),(29.8,14.5,17)],4.8,2),([(20,24,-32),(20,8,-34),(8,2,-32)],9,2)]
def hdome(X):d=ell(X,A3(0,50,-4),np.array([37,44,44.]));d=smin(d,ell(X,A3(0,24,-17),np.array([31.5,23,26])),7);return smin(d,ell(X,A3(0,60,18),np.array([30,20,26])),8)
def hair(X):
    Y=ab(X);d=hdome(X);d=d-groove(X,1.3,10,(0,96,-14))*sm(6,-1,d);d=smax(d,-np.maximum(polysd(FO,X[:,0],X[:,1]),6-X[:,2]),1.8);d=locks(X,d,HF_,2.);return smax(d,-(hear(X)-1.2),1.)
def bun(X):
    q=X-A3(0,113,-31);d=np.linalg.norm(q/A3(1,.98,1.04),axis=1)-21.5;a=np.arctan2(q[:,0],q[:,1]+q[:,2]*.0+30);d=smin(d,cone(X,A3(0,90,-14),A3(0,104,-24),15.5,15),5);t=np.arctan2(q[:,1],q[:,2]);return d-1.0*(np.sqrt(np.sin((np.arctan2(q[:,0],np.hypot(q[:,1],q[:,2])))*6)**2+.3)-.85)
brow=browf([(4.2,29.2),(13,33.8),(20,36.6),(25.5,35.4)],2.1,t=.9)
nr_=lambda X:np.sqrt(X[:,0]**2*.92+(X[:,2]+.004)**2*1.25+((1.065-X[:,1])*.86)**2)
hl.allsdf=lambda X:np.minimum(np.minimum(skin(X),pants(X)),shleg(X));hl.allh=lambda X:np.minimum(np.minimum(hface(X),hair(X)),bun(X))
MS=dict(face=(mt(hface),*bb((-49,-8,-36),(49,86,46)),.52*hl.KH,20000),hair=(mt(hair),*bb((-52,-14,-56),(52,100,50)),.85*hl.KH,15000),bun=(mt(bun),*bb((-28,68,-60),(28,140,4)),.8*hl.KH,5000),brow=(mt(brow),*bb((-32,22,12),(32,44,45)),.45*hl.KH,2600),
 body=(skin,(-.47,.55,-.16),(.47,1.13,.17),.0085,13000),pants=(pants,(-.29,.25,-.16),(.29,.72,.18),.009,7000),leg=(shleg,(-.30,-.005,-.10),(-.05,.36,.20),.0055,7000))
M=meshes(MS,'#CUT','../rm/lak3.py')
#CUT
hl.GEMC[:]=[A3(70,130,10),A3(110,190,40)]
V,F=M['face'];N=vn(V,F);a=sma(aoh(V,N,lo=.55),F);W=np.maximum(wsm(whead(V),F,1),0);putp('face',V,F,W,col=mx(SD,SK,a),post=facep(SK,SD,A3(126,134,224),blush=A3(140,150,244)),uvs=1.9)
for n in('hair','bun'):V,F=M[n];N=vn(V,F);P_=U_(V);a=sma(aoh(V,N,lo=.45),F);g=groove(P_,1.,10,(0,96,-14)) if n=='hair' else sm(-.4,.8,N@nz(A3(-.3,.9,.3)))-.2;putp(n,V,F,col=mx(HC*.45,HC,a)+(HL_-HC)*(sm(-.1,.35,g)*sm(25,75,P_[:,1])*.6)[:,None],uvs=.9)
V,F=M['brow'];putp('brow',V,F,col=A3(28,24,32),uvs=.8)
eyeset(ir0=A3(40,80,170),glow=A3(70,120,220),lidc=mx(SD,SK,.85),skinc=SK);mouthbits(tw=5.2)
hl.skm=mt(lambda X:smin(hdome(X)-.4,hface0(X),3))
dia=lambda w,t,b:[(0,t),(.6,t*.86),(w*.52,t*.30),(w,0),(w*.52,-b*.42),(.5,-b*.93),(0,-b),(-.5,-b*.93),(-w*.52,-b*.42),(-w,0),(-w*.52,t*.30),(-.6,t*.86)]
wing=[(0,-4),(5,-3.4),(9,0),(11.0,5.5),(12.2,11),(7.8,8.2),(5.6,4.4),(1.8,2.2)]
pp=[(0,74,46),(12,73.5,42),(23,70,33),(33,64,18),(37.5,60,2)]
def bnd(n,q,w,m):band(n,q,w,3.4,.8,m,hl.skm);band(n+'t',[(x,y+w*1.35,z*.99) for x,y,z in q],1.4,2.6,1.,m*2//3,hl.skm);band(n+'b',[(x,y-w*1.25,z) for x,y,z in q],1.2,2.3,.6,m*2//3,hl.skm)
bnd('crown',[(-x,y,z) for x,y,z in pp[::-1]]+pp[1:],4.2,84);bp=[(38,61,4),(36.5,57,-16),(29,54,-33),(15,51,-45),(0,50,-48)];bnd('crownB',[(-x,y,z) for x,y,z in bp]+bp[::-1][1:],3.0,84)
plaque('gemF2',dia(12.5,30.,19.),A3(0,74.,47.4),(0,.16,1),(0,1,0),2.6,1.8,both=False,curv=.014,nt=2200);plaque('gemF',dia(9.0,18.,14.),A3(0,73.5,50.2),(0,.16,1),(0,1,0),2.8,1.9,both=False,gemr=(0,-.2,5.0,7.0),curv=.014)
plaque('wing',[(x*1.15,y) for x,y in wing],A3(10.5,72.5,46.),(.30,.20,1),(0,1,0),2.6,1.8,curv=.012,nt=1500)
lf=[(-12,-3.5),(-5,-4.6),(4,-3.6),(10,1.5),(16,9.5),(6,6.2),(-2,4.),(-9,2.6)]
plaque('leafS',lf,A3(39.5,62.,2),(1,.12,.05),(0,1,0),2.8,2.,curv=.006,nt=1500);plaque('leafS2',lf,A3(36.5,69,14),(.93,.2,.42),(0,1,0),2.4,1.8,curv=.006,nt=1300)
plaque('gemB',dia(11,15,13),A3(0,50.5,-49.6),(0,.10,-1),(0,1,0),2.6,2.0,both=False,gemr=(0,-.3,4.6,6.2),curv=.013)
BO,BX=A3(0,95.5,-17.5),A3(0,.88,-.47)
lathe('bunR',[(15,-7),(19.6,-7),(21,-5.8),(21,-4.2),(19.4,-3.2),(18.6,-2.2),(18.4,2.6),(19.4,3.6),(21,4.4),(21,6),(19.8,7),(15,7)],BO,BX,'hd',seg=56,uvs=1.6,post=lambda p,n,C:carve(p,C,M_(BO),BX,-3.*hl.KH,3.4*hl.KH,12))
plaque('bunL',[(-9,-8),(0,-10),(9,-8),(9.5,0),(5,9),(0,24),(-5,9),(-9.5,0)],A3(0,102,1.5),(0,.40,1),(0,1,0),2.6,1.9,both=False,curv=.02,nt=2000,holes=((0,0,3.6),))
for n,y,r in(('erA',12.5,2.3),):V,F=sph(A3(34.0,y,3.),r,16,10);[putp(n+q,M_(V*[a,1,1]),F if a>0 else F[:,::-1],b=hl.HB,col=glint(np.tile(GOLD,(len(V),1)),nz((V-A3(34.,y,3.))*[a,1,1])),uvs=1.5) for a,q in((1,'F'),(-1,'N'))]
plaque('erD',[(0,5.4),(1.8,1.5),(4.2,-1),(0,-6.6),(-4.2,-1),(-1.8,1.5)],A3(34.4,5.6,3.4),(.6,0,.8),(0,1,0),2.2,1.4,nt=900)
# ---------- ตัว
V,F=M['body'];W=wsm(warm(V,wtorso(V)),F,16);N=vn(V,F);a=sma(ao(V,N),F);put('body',V,F,W,col=mx(SD*.9,SK,a),uvs=1.)
V,F=M['pants'];W=wsm(wleg(V),F,8);N=vn(V,F);a=ao(V,N);hl.PT,hl.PW=cKDTree(V),W;put('pants',V,F,W,col=mx(CDK*.75,CRM*1.02,a),uvs=.9)
def legc(V,N):
    p=V-np.array([F_[0],0,F_[2]]);f=p@fd;y=V[:,1];a=ao(V,N);c=mx(SD,SK,.7+0*y)*1.1;sh=shoe(V)<shaft(V)+.004;top=glint(np.tile(GOLD,(len(V),1)),N);c=np.where(sh[:,None],top,c);c=mx(c,A3(40,72,120),sm(.019,.015,y));op=sm(.004,.0,np.abs(np.hypot((f-.035)*.9,(y-.075)*1.3)-.045)-.004)*sh;c=mx(c,GDK*.8,op*.8);return c*(.55+.45*a)[:,None]
V0,F0=M['leg'];N0=vn(V0,F0)
for s,q in((1,'N'),(-1,'F')):
    V,F=(V0,F0) if s>0 else (V0*[-1,1,1],F0[:,::-1]);put('leg'+q,V,F,wleg(V,False),col=legc(V0,N0),uvs=1.1)
for s,q in((1,'N'),(-1,'F')):
    V,F=mesh(lambda X:smax(np.abs(shoe(X)-.001)-.0045,np.abs((X-np.array([F_[0],0,F_[2]]))@fd-.052+.35*(X[:,1]-.05))-.0085,.002),(-.30,.015,-.06),(-.05,.12,.17),.0042,2200) if s>0 else (V*[-1,1,1],F[:,::-1]);put('stp'+q,V,F,wleg(V,False),col=glint(np.tile(GOLD,(len(V),1)),vn(V,F)),uvs=1.2)
rings();bracer()
for y,h,n in((.272,.024,'cufA'),(.180,.013,'cufB')):putring(n,(K_[0]*.93+F_[0]*.07-.002 if y>.2 else F_[0]+.004,y,.012 if y>.2 else .002),(.03,1,-.03),.0735 if y>.2 else .057,.0735 if y>.2 else .057,h,.0105,bone('k'),14)
putring('belt',(0,.655,bz),(0,1,0),.1500,.1190,.024,.0105,lambda V,q:B(len(V),hips=1.),22,both=False,sg=96,e=A3(1,0,0))
putring('beltB',(0,.655,bz),(0,1,0),.1555,.1245,.012,.012,lambda V,q:B(len(V),hips=1.),1,both=False,sg=96,e=A3(1,0,0))
V,F=mesh(shell(skin,lambda X:np.abs(X[:,1]-.712)-.040,.0085),(-.22,.64,-.16),(.22,.78,.17),.006,5200)
def wrp(p,n,C):s=C.max(1,keepdims=True)/92.;k=np.abs(((p[:,1]+.12*p[:,0])*46)%1-.5);C=mx(C,A3(24,44,14)*s,.6*sm(.40,.5,k));return mx(C,GOLD*.95,sm(.0355,.0365,np.abs(p[:,1]-.712)))
put('waist',V,F,wsm(wtorso(V),F,3),col=np.tile(A3(56,92,24),(len(V),1)),post=wrp,uvs=1.2)
zz=np.linspace(.02,.25,200);PZ=zz[np.where(skin(np.c_[zz*0,zz*0+.90,zz])<.012)[0][-1]]/.005+.6
bw=lambda V:B(len(V),hips=1.);kh,h0=hl.KH,hl.HD0
def bodyunit(f):
    hl.KH,hl.HD0=.005,A3(0,0,0);f();hl.KH,hl.HD0=kh,h0
bodyunit(lambda:(plaque('buckle',dia(14.5,18,17),A3(0,131,28.8),(0,.02,1),(0,1,0),3.6,2.2,both=False,gemr=(0,0,5.2,6.6),wf=bw),plaque('buckW',[(x*.8,y*.8) for x,y in wing],A3(7,130,27.6),(.35,0,1),(1,.25,0),2.4,1.6,wf=bw,nt=1300),
 plaque('pend2',dia(11.5,14.5,17.5),A3(0,182,PZ),(0,.16,1),(0,1,0),2.2,1.8,both=False,wf=wtorso),plaque('pend',dia(8.2,10.5,12.5),A3(0,182,PZ+2.),(0,.16,1),(0,1,0),2.8,1.8,both=False,gemr=(0,.4,4.6,6.4),wf=wtorso)))
# กรองคอทองสองชั้น + สไบเขียวขอบทอง
cl=[(0,.945,.12),(-.055,.985,.10),(-.094,1.030,.03),(-.074,1.058,-.05),(0,1.056,-.09),(.074,1.058,-.05),(.094,1.030,.03),(.055,.985,.10)]
putstrap('collar',cl,skin,.0170,.0105,wb,True,110);putstrap('collar2',[(x*1.0,y-.024,z) for x,y,z in cl],skin,.0070,.0085,wb,True,100,.002)
sb=[(-.125,.735,.06),(-.075,.80,.115),(.0,.865,.12),(.065,.945,.10),(.100,1.025,.0),(.075,1.03,-.07),(.0,.94,-.11),(-.08,.84,-.11),(-.135,.765,-.03)]
putstrap('sbG',sb,skin,.0290,.0065,wb,True,120,.0015)
def sbp(p,n,C):return C
k=hl.P[-1]['k'];k['col']=np.tile(A3(60,100,26),(len(hl.P[-1]['V']),1)).astype(float);k.pop('post')
for a,q in((1,'A'),(-1,'B')):putstrap('sbe'+q,[(x-a*.018,y+a*.022,z) for x,y,z in sb],skin,.0068,.0115,wb,True,120,.0015)
G_=A3(70,112,24);GS=A3(34,56,10);G2=A3(52,84,18)
def flap():
    im=ctex(G_,GS,n=0,bw=44,h=560,dots=False);[flame(im,x,y,k,tuple(map(float,GOLD))) for x,y,k in((330,470,190),(620,500,170),(480,250,150),(780,330,120))];return im
TX=dict(green=ctex(G2,GS*.8,n=0,bw=1,side=1,dots=False),flap=flap());hl.cloth_tex=lambda k:TX[k]
for s,q in((1,'F'),(-1,'N')):
    petal('grA'+q,s*4,s*106,.225,.640,.149,.117,.092,'green',.55);petal('grB'+q,s*90,s*185,.225,.639,.147,.115,.082,'green',.5)
    petal('flA'+q,s*24,s*124,.330,.643,.153,.121,.158,'flap',.36,th=.008,nu=40,nv=20);petal('flB'+q,s*104,s*180,.250,.642,.151,.120,.110,'flap',.5,th=.008)
zf=lambda y,u:bz+.150+.074*sm(.64,.50,y)-.012*u*u
im=ptex(G_,GS,ys=((880,250),),b=74);la=np.zeros((1000,520,3),np.uint8);gd=tuple(map(float,GOLD))
for a in range(-600,1300,104):cv2.line(im,(74,a),(446,a+300),gd,13,cv2.LINE_AA) if a+300<760 and a>40 else 0;cv2.line(im,(446,a),(74,a+300),gd,13,cv2.LINE_AA) if a+300<760 and a>40 else 0
panel('front',.050,.094,.640,.300,.225,zf,(19,20),(.42,.50),im0=im);f1=[0,[[0,.64,zf(.64,0)],[0,.46,zf(.46,0)],[0,.225,zf(.225,0)]],1,.07]
zc=lambda y,u:-.146-.140*sm(.66,.24,y)+.012*np.cos(u*6.)*sm(.66,.40,y)+.010*u*u
im=ptex(G_,GS,w=760,ys=((500,230),(800,380)),b=60,cx=[380]);[flame(im,x,900,190,gd) for x in(180,580)]
c1=drape('cape',.070,.150,.655,.215,.150,zc,[.655,.50,.33,.150],21,'hips',im,xc=-.020,xs=-.055,nu=34)
quiver((.062,.905,-.186),(.60,.79,-.06),.330,.058,A3(66,108,22))
buildhero('lak',[f1,c1],dict(face=(mt(hface),2e-3),hair=(mt(hair),4e-3),bun=(mt(bun),4e-3),body=(skin,2e-3),pants=(pants,2e-3)))
