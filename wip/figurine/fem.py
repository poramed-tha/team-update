# ฐานตัวละครหญิง: โครงร่างเพรียว ผ้านุ่งยาว สไบ ผมเกล้า เครื่องทอง (โซ่ผ้าหลัง 19-21, กลไกหน้า 22-26)
import human as H;from human import *
for k,v in dict(aN=(-.150,.975,0),eN=(-.238,.788,-.010),hN=(-.312,.612,.038),cN=(-.045,1.0,.003),lN=(-.078,.560,.010),kN=(-.088,.330,.018),fN=(-.086,.098,-.012),tN=(-.112,.020,.135)).items():J[k]=A3(*v);J[k[0]+'F']=A3(-v[0],v[1],v[2])
S_,E_,H_=J['aN'],J['eN'],J['hN'];du=nz(E_-S_);dw=nz(H_-E_);L_,K_,F_,T_=J['lN'],J['kN'],J['fN'],J['tN'];fd=nz((T_-F_)*[1,0,1]);fs=np.array([fd[2],0,-fd[0]])
H.setg(S_=S_,E_=E_,H_=H_,du=du,dw=dw,L_=L_,K_=K_,F_=F_,T_=T_,fd=fd,fs=fs,TO=[(.034,.0165,.142,.0165),(.0085,.0118,.146,.0120),(-.0120,.0108,.139,.0112),(-.0300,.0100,.127,.0105),(-.0465,.0092,.112,.0097)])
leg0=hl.leg
def arm(X):d=ell(X,S_+[.010,-.008,0],np.array([.054,.058,.053]));d=smin(d,cone(X,S_,E_,.0445,.0360),.025);f=cone(X,E_,H_+dw*.012,.0355,.0280);return smin(d,f,.02)
def torso(X):
    d=ell(X,A3(0,.930,-.004),np.array([.122,.105,.084]));d=smin(d,ell(X,A3(0,.795,.004),np.array([.100,.170,.080])),.05);d=smin(d,ell(X,A3(0,.672,.010),np.array([.130,.075,.102])),.045)
    d=smin(d,ell(X,A3(-.046,.918,.048),np.array([.054,.050,.042])),.030);d=smin(d,cone(X,A3(0,.98,-.004),A3(0,1.13,.008),.050,.0455),.035);return smin(d,cone(X,A3(-.02,1.018,-.010),A3(-.120,.992,-.006),.036,.036),.035)
def skin(X):Y=mir(X);return smin(torso(Y),arm(Y),.028)
def skR(y):t=np.clip((.672-y)/.522,0,1);return np.interp(t,[0,.12,.3,.6,1],[.137,.156,.163,.166,.186]),np.interp(t,[0,.12,.3,.6,1],[.110,.128,.136,.141,.162])
def skirt(X): # ผ้านุ่งยาวถึงข้อเท้า จีบมนกว้าง
    y=np.clip(X[:,1],.10,.70);rx,rz=skR(y);x=X[:,0];z=X[:,2]-.012;t=np.arctan2(x/rx,z/rz);r=((np.abs(x)/rx)**2.2+(np.abs(z)/rz)**2.2)**(1/2.2);w=sm(.60,.34,y);d=(r-1)*np.minimum(rx,rz)*1.05-.0042*w*np.cos(t*11)*sm(.35,.9,np.abs(t));return smax(smax(d,X[:,1]-.672,.010),.140-X[:,1],.007)
pants=skirt
def leg(X): # เท้าเล็กเรียว
    d=cone(X,K_,F_+[0,.02,0],.044,.0325);d=smin(d,ell(X,FT(-.024,0,.032),np.array([.032,.034,.036])),.025);m=cone(X,FT(.0,0,.052),FT(.070,.003,.030),.033,.026);m=smin(m,cone(X,FT(.072,.022,.025),FT(.070,-.028,.021),.024,.020),.025);d=smin(d,m,.03);q=None
    for s,r0,l,r1 in hl.TO:e=cone(X,FT(.072,s*.92,.023),FT(l-r1,s*1.04,r1*.95),r0,r1);q=e if q is None else smin(q,e,.0012)
    d=smin(d,q,.007);return -smin(-d,X[:,1]-.0,.006)
FTY=.016
legU=lambda X:leg(X-A3(0,FTY,0)) # ยกบนพื้นรองเท้า
def sandal(X):
    p=X-np.array([F_[0],0,F_[2]]);f=p@fd;s=p@fs;y=p[:,1];q=np.c_[f,y*0,s];d=cone(q,A3(-.028,0,0),A3(.094,0,-.002),.037,.052);return smax(d,np.maximum(y-.0175,-y),.004)
H.setg(torso=torso,arm=arm,skin=skin,pants=skirt,leg=leg)
def yt(X):return .952+(X[:,0]+.105)*.62 # ขอบบนสไบเฉียง
def wrapf(alen=.105,th=.0125): # สไบห่มเฉียงคลุมไหล่ซ้าย
    def f(X):
        Y=mir(X);t=torso(Y);b=np.where(X[:,0]>.0,smin(t,arm(Y),.028),t);al=(Y-S_)@du;ar=sm(-.004,.012,t-arm(Y));o=np.maximum(X[:,1]-yt(X),np.maximum(.640-X[:,1],np.where(X[:,0]>.12,al-alen,-1)));return smax(smax(b-th-.004*ar*sm(.03,alen,al),o,.004),-(b+.010),.002)
    return f
def wsk_(V,F=None): # น้ำหนักผ้านุ่ง: ซ้าย-ขวาไล่กว้าง ไม่ฉีก
    s=sm(-.085,.085,V[:,0]);W=B(len(V));y=V[:,1];h=sm(-.075,.10,L_[1]-y);k=sm(-.10,.10,K_[1]-y)
    for g,q in((1-s,'N'),(s,'F')):W+=g[:,None]*B(len(V),hips=1-h,**{'l'+q:h*(1-k),'k'+q:h*k})
    return W
# ---------- ผม
FO=spl([(0,60),(7,62.5),(16,59),(23.5,48),(27.6,35),(28.6,22),(29.4,10),(26,0),(18,-10),(0,-14)],30,False);FO=np.r_[FO,np.c_[-FO[1:-1,0],FO[1:-1,1]][::-1]]
def lk(X,P,r0,r1=.5,n=16,p=2.1):
    P=np.array(P,float);t=np.linspace(0,1,n)[:,None];Q=(1-t)**2*P[0]+2*t*(1-t)*P[1]+t*t*P[2];r=r0+(r1-r0)*t[:,0]**p;d=None
    for i in range(n-1):e=cone(X,Q[i],Q[i+1],r[i],r[i+1]);d=e if d is None else smin(d,e,.10*r0+.1)
    return d
def hdome(X):d=ell(X,A3(0,49,-8),np.array([36.5,43.5,47.]));d=smin(d,ell(X,A3(0,28,-20),np.array([33.5,20,28])),8);return smin(d,ell(X,A3(0,62,16),np.array([29,21,25])),8)
def mkhair(LK,k=5.):
    def f(X):
        Y=ab(X);d=hdome(X);d=d-groove(X,1.4,9,(0,98,-24))*sm(6,-1,d);d=smax(d,-np.maximum(polysd(FO,X[:,0],X[:,1]),6-X[:,2]),1.8)
        for P,r,b in LK:d=smin(d,lk(Y if b==2 else X*[b,1,1],P,r),k)
        return smax(d,-(hear(X)-1.2),1.)
    return f
BC=A3(0,113,-42);BA=nz(A3(0,.90,-.44))
def bun(X):
    q=X-BC;d=ell(q,A3(0,0,0),np.array([28.5,27.5,30]));d=smin(d,cone(X,A3(0,82,-24),A3(0,95,-33),21,21),6);h=q@BA;e=q-h[:,None]*BA;t=np.arctan2(e[:,0],e@nz(np.cross(A3(1,0,0),BA)));s=np.linalg.norm(e,axis=1);return d-1.5*(np.sqrt(np.sin(t*5+h*.018)**2+.25)-.8)*sm(3,16,s)
hl.allsdf=lambda X:np.minimum(np.minimum(skin(X),skirt(X)),legU(mir(X)))
def basems(hair,brow,hf,wrap):
    return dict(face=(mt(hf),*bb((-49,-8,-36),(49,86,46)),.52*hl.KH,20000),hair=(mt(hair),*bb((-56,-14,-66),(56,104,54)),.85*hl.KH,15000),bun=(mt(bun),*bb((-34,66,-80),(34,146,0)),.85*hl.KH,5200),brow=(mt(brow),*bb((-33,26,12),(33,46,46)),.45*hl.KH,2200),
     body=(skin,(-.39,.55,-.13),(.39,1.13,.15),.0075,11000),wrap=(wrap,(-.20,.62,-.15),(.30,1.10,.16),.0058,9000),skirt=(skirt,(-.22,.12,-.18),(.22,.69,.20),.0072,9000),leg=(legU,(-.17,-.005,-.08),(-.02,.24,.17),.0045,5200),sandal=(sandal,(-.17,-.005,-.08),(-.02,.03,.17),.0045,1200))
#CUT
from p4 import *
FALL=["HC","HL_"]
HC=A3(30,26,40);HL_=A3(74,66,96)
dia=lambda w,t,b:[(0,t),(.6,t*.86),(w*.52,t*.30),(w,0),(w*.52,-b*.42),(.5,-b*.93),(0,-b),(-.5,-b*.93),(-w*.52,-b*.42),(-w,0),(-w*.52,t*.30),(-.6,t*.86)]
lot=[(-3.6,-3),(0,-3.6),(3.6,-3),(4.0,1.4),(2.2,5.4),(0,9.4),(-2.2,5.4),(-4.0,1.4)]
def star(n,r0,r1,w=1.,p=1.3): # ขอบดอกประจำยาม
    t=np.linspace(0,2*np.pi,n*8,endpoint=False)+np.pi/2;r=r0+(r1-r0)*np.abs(np.cos((t-np.pi/2)*n/2))**p;return np.c_[np.cos(t)*r*w,np.sin(t)*r]
bw=lambda V,F=None:B(len(V),hips=1.);wskn=lambda V,F:wsm(warm(V,wtorso(V)),F,4)
def bodyunit(f):
    kh,h0=hl.KH,hl.HD0;hl.KH,hl.HD0=.005,A3(0,0,0);f();hl.KH,hl.HD0=kh,h0
def brooch(n,c,nr,R,b=None,wf=None,k=8,gem=.42,up=(0,1,0),lay=2): # ดอกทองซ้อนชั้น ฝังพลอย
    nr=nz(A3(*nr));c=A3(*c);kw=dict(wf=wf) if wf else dict(b=BI[b])
    plaque(n+'a',star(k,R*.72,R),c,nr,up,R*.16+.6,R*.12+.5,both=False,sp=False,nt=1500 if R>8 else 700,**kw)
    if lay>1:plaque(n+'b',star(k,R*.50,R*.74),c+nr*(R*.14+.3),nr,up,R*.15+.6,R*.10+.5,both=False,sp=False,nt=1100 if R>8 else 500,gemr=(0,0,R*gem,R*gem*1.15),**kw)
def headgold(): # มงกุฎเกี้ยวรอบมวย + สายคาดผม
    BO=A3(0,88,-30);fv=nz(np.cross(A3(1,0,0),BA));ax=BA
    lathe('tiR',[(21,-5),(27.6,-5),(29.4,-3.6),(29.4,-1.4),(28,-.2),(27.4,1),(27.4,6),(28.6,7),(28.6,9),(26,10),(21,10)],BO,ax,'hd',seg=60,uvs=1.6,post=lambda p,n,C:carve(p,C,M_(BO),ax,.4*hl.KH,6.4*hl.KH,14))
    return BO,fv
def earr(gem=True,L=1.):
    for a,q in((1,'F'),(-1,'N')):
        V,F=sph(A3(34.6,12.2,3.2),2.2,16,10);putp('erA'+q,M_(V*[a,1,1]),F if a>0 else F[:,::-1],b=hl.HB,col=glint(np.tile(GOLD,(len(V),1)),nz((V-A3(34.6,12.2,3.2))*[a,1,1])),uvs=1.5)
    plaque('erD',np.c_[star(6,3.0,3.9)[:,0],star(6,3.0,3.9)[:,1]*1.35*L],A3(35.4,4.8,3.8),(.72,0,.70),(0,1,0),2.4,1.4,nt=900,gemr=(0,0,1.9,2.5) if gem else None);plaque('erT',[(0,2.0),(1.2,.4),(1.7,-1.2),(0,-4.4),(-1.7,-1.2),(-1.2,.4)],A3(35.4,-2.2*L,3.8),(.72,0,.70),(0,1,0),2.0,1.2,nt=500)
def headbase(M,SK,SD,lip,blush,f0,hf,ir,gl,wing=1.2,extra=None,R=5.9,tw=4.6):
    hl.allh=lambda X:np.minimum(np.minimum(hf(X),HAIR(X)),bun(X))
    V,F=M['face'];N=vn(V,F);a=sma(aoh(V,N,lo=.58),F);W=np.maximum(wsm(whead(V),F,1),0);putp('face',V,F,W,col=mx(SD,SK,a),post=facep(SK,SD,lip,f0=f0,blush=blush,wing=wing,extra=extra),uvs=1.9)
    for n in('hair','bun'):V,F=M[n];N=vn(V,F);P_=U_(V);a=sma(aoh(V,N,lo=.42),F);g=groove(P_,1.,9,(0,98,-24)) if n=='hair' else sm(-.4,.8,N@nz(A3(-.3,.9,.3)))-.2;putp(n,V,F,col=mx(HC*.45,HC,a)+(HL_-HC)*(sm(-.1,.35,g)*sm(20,75,P_[:,1])*.6+.3*sm(.2,.8,N@nz(A3(-.2,.8,.5))))[:,None],uvs=.9)
    V,F=M['brow'];putp('brow',V,F,col=A3(34,30,44),uvs=.8);eyeset(ir0=ir,glow=gl,R=R,lidc=mx(SD,SK,.85),skinc=SK);mouthbits(tw=tw)
def bodybase(M,SK,SD,wrapc,wrapp,skc,skp,wrap):
    V,F=M['body'];W=wsm(warm(V,wtorso(V)),F,14);N=vn(V,F);a=sma(ao(V,N),F);put('body',V,F,W,col=mx(SD*.95,SK,a),uvs=1.);cull('body',lambda X:np.minimum(np.minimum(wrap(X),skirt(X)),np.where(np.abs(X[:,0])<.17,X[:,1]-.84,1)),.001)
    V,F=M['wrap'];W=wsm(warm(V,wtorso(V)),F,12);N=vn(V,F);a=sma(ao(V,N)*(.70+.30*sm(-.5,.7,N@nz(A3(-.2,.7,.6)))),F);put('wrap',V,F,W,col=mx(wrapc*.62,wrapc*1.04,a),**wrapp,uvs=1.25)
    V,F=M['skirt'];W=wsm(wsk_(V),F,6);N=vn(V,F);a=sma(ao(V,N)*(.74+.26*sm(-.6,.6,N@nz(A3(-.3,.5,.8)))),F);a=a*(1-.75*sm(-.55,-.9,N[:,1])*(V[:,1]<.2));put('skirt',V,F,W,col=mx(skc*.55,skc*1.05,a),**skp,uvs=1.15);hl.PT,hl.PW=cKDTree(V),W
    V0,F0=M['leg'];N0=vn(V0,F0);a=ao(V0,N0);nl=np.zeros(len(V0))
    for s_,r0,l,r1 in hl.TO:c=FT(l-r1*.55,s_*1.04,r1*1.55+FTY);nl=np.maximum(nl,sm(1.05,.80,np.linalg.norm((V0-c)/[r1*.72,r1*.62,r1*.72],axis=1))*(N0[:,1]>.2))
    cl=mx(mx(SD,SK,.35+.65*a),A3(196,190,250),nl*.85);VS,FS=M['sandal']
    for s,q in((1,'N'),(-1,'F')):
        fl=lambda V,F:(V,F) if s>0 else (V*[-1,1,1],F[:,::-1]);V,F=fl(V0,F0);put('leg'+q,V,F,wleg(V,False),col=cl,uvs=1.0);V,F=fl(VS,FS);put('sol'+q,V,F,wleg(V,False),col=glint(np.tile(GOLD*.92,(len(V),1)),vn(V,F)),uvs=1.)
        lg=lambda X,s=s:legU(X*[s,1,1]);wl=lambda V,F:wleg(V,False);G3=lambda f,s_,y:FT(f,s_,y+FTY)*[s,1,1]
        putstrap('sa'+q,[G3(.064,-.044,.004),G3(.066,-.018,.055),G3(.066,.020,.055),G3(.068,.046,.004)],lg,.0105,.0060,wl,False,56,.0008);putstrap('sb'+q,[G3(.018,-.038,.010),G3(.030,-.016,.075),G3(.032,.016,.075),G3(.020,.038,.010)],lg,.0075,.0055,wl,False,56,.0008)
        putring('ank'+q,((F_[0])*s,.122,-.010),(0,1,0),.0385,.0385,.0085,.0070,lambda V,_:B(len(V),**{'k'+q:.4,'f'+q:.6}),9,both=False)
def belt2():
    putring('belt',(0,.668,.010),(0,1,0),.1465,.1185,.0190,.0125,bw,18,both=False,sg=96,e=A3(1,0,0));putring('beltT',(0,.699,.008),(0,1,0),.1330,.1070,.0065,.0095,lambda V,q:B(len(V),hips=.6,sp=.4),1,both=False,sg=96,e=A3(1,0,0))
def jewel(gemc,bangs=(.050,.028),arml=.085,right_only=False): # กำไลต้นแขน ข้อมือซ้อน
    c=S_+du*arml;putring('armlet',c,du,.0455,.0465,.0135,.0085,bone('a'),11,both=not right_only)
    for i,d in enumerate(bangs):c=H_-dw*d;putring('bng%d'%i,c,dw,.0345+.0030*(d/.05),.0355+.0030*(d/.05),.0085,.0085,bone('e'),9)
