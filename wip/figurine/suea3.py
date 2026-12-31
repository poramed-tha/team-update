import sys;sys.path.insert(0,'../rm')
import human as H;from human import *
# ผีเสื้อสมุทร: ผ้าหน้า 19-20 ผมยาว 21-23 (กลไก 24-28)
for k,v in dict(aN=(-.226,.968,0),eN=(-.360,.780,-.010),hN=(-.452,.596,.045),cN=(-.072,1.0,0),lN=(-.114,.545,.012),kN=(-.160,.325,.022),fN=(-.176,.100,-.012),tN=(-.240,.020,.150)).items():J[k]=A3(*v);J[k[0]+'F']=A3(-v[0],v[1],v[2])
S_,E_,H_=J['aN'],J['eN'],J['hN'];du=nz(E_-S_);dw=nz(H_-E_);L_,K_,F_,T_=J['lN'],J['kN'],J['fN'],J['tN'];fd=nz((T_-F_)*[1,0,1]);fs=np.array([fd[2],0,-fd[0]])
H.setg(S_=S_,E_=E_,H_=H_,du=du,dw=dw,L_=L_,K_=K_,F_=F_,T_=T_,fd=fd,fs=fs)
arm0,leg0=hl.arm,hl.leg
def torso(X):d=ell(X,A3(0,.950,.0),np.array([.200,.110,.122]));d=smin(d,ell(X,A3(0,.790,.010),np.array([.180,.170,.138])),.06);d=smin(d,ell(X,A3(0,.665,.014),np.array([.200,.090,.150])),.05);d=smin(d,ell(X,A3(-.070,.915,.078),np.array([.092,.066,.064])),.05);d=smin(d,cone(X,A3(0,.98,0),A3(0,1.13,.010),.076,.068),.035);return smin(d,cone(X,A3(-.03,1.03,-.010),A3(-.170,.995,-.006),.045,.047),.05)
def arm(X):return arm0(X)-.0105
def skin(X):Y=mir(X);return smin(torso(Y),arm(Y),.045)
def leg(X):return leg0(X)-.0055*sm(.0,.03,X[:,1])
H.setg(torso=torso,arm=arm,skin=skin,leg=leg)
PR=dict(H.PROF);PR['w']=[(y,w*(1+.10*np.exp(-((y-7)/8.)**2)+.03)) for y,w in H.PROF['w']]
H.setup(NB=29,prof=PR,EC=A3(8.2,27.0,21.2),gz=(15.2,26.4),eye=[(26.8,32.6),(22.6,33.4),(17.0,31.4),(12.0,28.2),(8.8,25.2),(10.0,22.2),(14.4,20.4),(19.8,21.0),(24.2,25.6)],EL=(22.8,.34),TL=((24.0,33.4),(27.4,35.6),(30.6,39.0)),MT=10.4,MW=8.6,MH=5.2,LIFT=-.010)
from male import *
from kit6 import *
b0=H.hface0
def kf0(X): # จมูกยักษ์สั้นกว้าง ริมฝีปากอิ่ม
    Y=ab(X);d=b0(X);d=smin(d,ell(Y,A3(0,17.2,42.0),np.array([4.0,2.9,3.6])),2.4);d=smin(d,ell(Y,A3(3.8,16.0,40.2),np.array([2.7,2.2,2.8])),1.5);y=Y[:,1]-hl.LIFT*Y[:,0]**2;d=smin(d,ell(np.c_[Y[:,0],y,Y[:,2]],A3(0,12.0,37.6),np.array([7.4,1.8,2.7])),1.4);d=smin(d,ell(np.c_[Y[:,0],y,Y[:,2]],A3(0,3.8,36.8),np.array([6.4,2.1,2.8])),1.6);d=smin(d,cone(Y,A3(5,33,40.4),A3(23,40,32.6),3.2,2.2),3.8);return smax(d,-ell(Y,A3(2.8,14.8,43.4),np.array([1.2,.8,1.6])),.5)
H.hface0=kf0;hf_=H.hface;eh=lambda X:hear(X,A3(36.8,23.5,-2.),1.30,-46.);hface=lambda X:hf_(X,kf0,eh,.35)
SK=A3(156,166,92);SD=A3(92,92,36);HC=A3(44,28,34);HL_=A3(120,84,92)
def wl(X,P,r0,r1=.8,n=22,p=2.4): # ช่อผมลอนตามเส้นคลื่น
    Q=spl(P,n,False);t=np.linspace(0,1,n);r=r0*(.72+.40*np.sin(np.pi*np.minimum(1,t*1.15)))*(1-t**p)+r1;d=None
    for i in range(n-1):e=cone(X,Q[i],Q[i+1],r[i],r[i+1]);d=e if d is None else smin(d,e,.9)
    return d
HF_=[([(20,56,24),(36,46,18),(37,20,18)],7.0,2),([(28,40,18),(38,24,18),(33,4,24)],5.2,2),([(30,34,0),(45,18,-6),(42,-8,-10)],8.4,2),([(26,26,-26),(42,2,-30),(38,-18,-30)],9.6,2),([(12,24,-40),(18,-4,-50),(14,-18,-44)],10.5,2)]
hair=mkhair(HF_,[(0,52),(7,50),(14,47),(21,42),(26.6,34),(29,24),(29.4,12),(26,-2),(16,-12),(0,-16)],g=1.6)
WL=[[(26,52,-14),(47,34,-20),(44,12,-26),(52,-10,-36),(44,-34,-42),(53,-54,-42)],[(24,46,-26),(44,16,-34),(38,-8,-36),(47,-30,-38),(38,-52,-40),(48,-72,-38)],[(18,40,-36),(31,6,-50),(26,-20,-48),(35,-42,-52),(26,-64,-50),(33,-84,-50)],[(10,36,-42),(17,0,-58),(12,-26,-54),(20,-50,-60),(12,-72,-56),(18,-90,-58)],[(30,42,-6),(47,24,-10),(43,6,-18),(50,-6,-28),(46,-18,-32),(52,-28,-30)]]
_r=[9.5,10.5,11,11,6.5]
def mane(X):
    Y=ab(X);d=wl(X,[(0,34,-42),(3,0,-60),(-3,-28,-58),(3,-54,-63),(-2,-82,-60)],10.5)
    for P,r in zip(WL,_r):d=smin(d,wl(Y,P,r),2.6)
    return smax(d,-(X[:,2]*0+(ell(X,A3(0,20,-4),np.array([33,60,30.])))),2.)
brow=browf([(4.6,32.2),(11.5,37.2),(19.5,41.6),(28.4,43.0)],2.5,f0=kf0,t=1.6)
tusk=lambda X:horn(X,[(11.6,7.2,36.4),(16.4,4.4,43.2),(17.4,15.6,41.0)],3.8,.4,n=16)
def wrap(X):b=skin(X);y=X[:,1];hi=.946+.022*np.exp(-((np.abs(X[:,0])-.075)/.045)**2)*(X[:,2]>0);return smax(smax(torso(mir(X))-.0105-.0016*np.sin((y+.55*X[:,0])*120),np.maximum(y-hi,.838-y),.004),-(b+.010),.002)
skirt=skirtf((.172,.196,.210,.222,.246),(.142,.164,.172,.180,.200),y0=.135,amp=.0050);pants=shorts(.345,.110);H.setg(pants=pants)
MS=basems(hface,hair,None,brow,pants,sol=False);K=hl.KH
MS.update(face=(mt(hface),*bb((-56,-8,-36),(56,86,50)),.56*K,21000),body=(skin,(-.54,.55,-.19),(.54,1.13,.24),.0090,12000),leg=(leg,(-.33,-.005,-.12),(-.06,.39,.21),.0052,8000),mane=(mt(mane),*bb((-74,-100,-84),(74,66,12)),1.25*K,22000),tusk=(mt(tusk),*bb((7,0,32),(22,21,49)),.42*K,1300),wrap=(wrap,(-.24,.81,-.18),(.24,1.02,.21),.0058,6500),skirt=(skirt,(-.30,.11,-.24),(.30,.69,.26),.0085,8000))
M=meshes(MS,'#CUT','../rm/suea3.py')
#CUT
from male import *
from kit6 import *
hl.GEMC[:]=[A3(70,130,10),A3(170,250,120)]
PU=A3(104,44,82);PD=A3(52,18,42);MG=A3(84,34,126);MGd=A3(42,14,66);TL_=A3(126,112,24);TLd=A3(66,56,8);PE=A3(214,234,246);PK=A3(130,120,250)
def scl(p,k): # เกล็ดซ้อน
    u=p[:,0]*k;v=p[:,1]*k;r=np.floor(v);x=(u+.5*(r%2))%1-.5;y=v%1;return np.clip(1-np.abs(np.hypot(x*1.05,(1-y)*.98-.0)-.62)/.13,0,1)*(y>.0)
def fe(P,n,C,put):x,y,z=np.abs(P[:,0]),P[:,1],P[:,2];C=put(C,A3(120,116,44),.45*sm(24,33,x)*sm(24,34,y)*scl(np.c_[P[:,0]+z*.8,y],.22));return put(C,A3(96,60,72),.55*np.exp(-((x-18)/9)**2-((y-34.5)/3.)**2)*(z>14))
facehead(M,SK,SD,HC,HL_,A3(60,42,206),A3(140,110,150),kf0,hface,hair,None,A3(40,140,40),A3(90,240,120),R=5.4,tw=6.8,browc=A3(28,16,20),lo=.5,extra=fe)
V,F=M['tusk'];iv=lambda V,F:mx(A3(160,184,210),A3(240,248,253),sm(-.5,.5,vn(V,F)[:,1]+.4))
for s,q in((1,'F'),(-1,'N')):VV,FF=(V,F) if s>0 else (V*[-1,1,1],F[:,::-1]);putp('tusk'+q,VV,FF,b=hl.JB,col=iv(VV,FF),uvs=1.4)
V,F=M['mane'];ys=[1.10,.930,.760,.590];W=chainW(V,ys,21,'hd',hl.NB);hl.allh=mane;N=vn(V,F);a=sma(aoh(V,N,lo=.35),F);putp('mane',V,F,W,col=mx(HC*.35,HC*1.1,a)+(HL_-HC)*(.55*sm(.25,.9,N@nz(A3(-.2,.75,-.5))))[:,None],uvs=.85);c1=[BI['hd'],[[0,y,z] for y,z in zip(ys,(-.10,-.245,-.270,-.275))],0,0]
brim(50.,.985,n=13,fk=1.15);plaque('crT',[(0,30),(5,20),(9,14),(6,8),(11,3),(7,-3),(0,-6),(-7,-3),(-11,3),(-6,8),(-9,14),(-5,20)],A3(0,76,35),(0,.10,1),(0,1,0),3.2,2.2,curv=.01,both=False,gemr=(0,8,3.6,4.8),nt=2600)
for s,q in((1,'F'),(-1,'N')):plaque('crS'+q,[(0,20),(4,12),(6,5),(4,-3),(0,-5),(-4,-3),(-6,5),(-4,12)],A3(s*19,73,29),(s*.45,.10,.9),(s*.12,1,0),2.8,1.9,curv=.01,both=False,nt=1100)
earg((38.6,5.0,1.),1.35)
# ปะการัง หอยเชลล์ มุก ประดับผมสองข้าง
def shell(n,c,ax,up,R,b=None,wf=None,k=1.,cc=(A3(206,222,250),A3(176,176,248))): # หอยเชลล์นูนเป็นริ้ว
    c=A3(*c);ax=nz(A3(*ax));up=A3(*up);up=nz(up-ax*(up@ax));u=np.cross(up,ax)
    def f(X):q=X-c;x,y,z=q@u/R,q@up/R,q@ax/R;a=np.arctan2(x,y+.62);r=np.hypot(x,y+.62);h=.34*np.sqrt(np.clip(1-(np.abs(a)/1.12)**2.4,0,1))*np.sqrt(np.clip(1-((r-.75)/.92)**2,0,1))*(1+.16*np.cos(a*15));d=np.maximum(np.abs(z)-h,np.maximum(r-1.50-.045*np.cos(a*15),np.abs(a)-1.16));return smin(d*.7,np.maximum(ell(np.c_[x,y,z],A3(0,-.62,.02),np.array([.42,.17,.16])),-9),.08)*R
    V,F=mesh(f,(c-R*1.5).tolist(),(c+R*1.5).tolist(),R*.062,1500);q=V-c;a=np.arctan2(q@u,q@up+.62*R);r=np.hypot(q@u,q@up+.62*R)/R;C=mx(cc[1],cc[0],.5+.5*np.cos(a*15));C=mx(C,A3(236,244,252),.6*sm(.6,1.4,r));C=C*(.70+.36*sm(-.6,.8,vn(V,F)@nz(up*.6+ax*.7)))[:,None]
    if wf is None:putp(n,M_(V),F,b=BI[b],col=C,uvs=1.6)
    else:put(n,V,F,wf(V,F),col=C,uvs=1.6)
_g=np.random.default_rng(4)
def coral(c,d,L,r,dep,S):
    e=c+d*L;v,f=rod(c,e,r,r*.80,9,((0,1),(1,1)));S.append((v,f,mx(A3(70,44,214),A3(112,100,252),sm(-.5,.8,vn(v,f)[:,1]))));v,f=sph(e,r*.84,9,6);S.append((v,f,A3(150,140,255)))
    if dep:
        a,b=frame(d)[1:]
        for t,ph in((.62,0),(1.,2.4),(.86,4.3)):h=ph+_g.uniform(-.4,.4);coral(c+d*L*t,nz(d*.80+(a*np.cos(h)+b*np.sin(h))*.72),L*.70,r*.74,dep-1,S)
for s,q in((1,'F'),(-1,'N')):
    S=[];o=A3(s*39,44,14)
    for d in((s*.55,.75,.25),(s*.9,.15,.20),(s*.75,-.35,.35)):coral(o,nz(A3(*d)),9.6,3.1,2,S)
    V,F,C=cat(S);putp('cor'+q,M_(V),F,b=BI['hd'],col=C,uvs=1.2);shell('shl'+q,o+A3(s*4.0,-1.,8.),(s*.72,.05,.70),(s*.25,1,0),7.2,'hd');S=[]
    for j,(dx,n) in enumerate(((0,6),(5,4))):
        for i in range(n):v,f=sph(o+A3(s*(5.5+dx*.3)-s*0,-8-i*4.3,9-dx+np.sin(i*.8)*.6),2.05 if i<n-1 else 2.6,10,7);S.append((v,f,PE*(.72+.32*sm(-.5,.8,vn(v,f)@nz(A3(-.3,.8,.5))))[:,None]))
    V,F,C=cat(S);putp('prl'+q,M_(V),F,b=BI['hd'],col=C,uvs=1.4)
def bpost(p,n,C):
    Y=mir(p);al=(Y-S_)@du;s=C.max(1,keepdims=True)/166.;m=sm(-.05,-.01,al)*sm(.145,.09,al)*sm(.02,-.02,hl.arm(Y)-torso(Y)+.0);e,g=frame(du)[1:];a=np.arctan2((Y-S_)@g,(Y-S_)@e);q=np.c_[a*.0605,-al,al*0];k=scl(q,42.);return mx(C,A3(108,108,34)*s,m*(.35+.60*k))
bodybase(M,SK,SD,TL_,TLd,post=bpost,uvs=1.0);feet(M,SK,SD,None,0,nail=A3(50,34,44))
for s,q in((1,'N'),(-1,'F')): # เล็บเท้าแหลม
    for i,(s_,r0,l,r1) in enumerate(hl.TO):p=FT(l-.010,s_*1.06,r1*1.15)*[s,1,1];fang('tc%d'%i+q,p,A3(fd[0]*s,-.18,fd[2]),.030,r1*.72,lambda V,s=s:wleg(V,False),c=A3(74,54,64),cap=False)
wtk=lambda V,F:wsm(wtorso(V),F,3)
def gp(p): # ลายทองเถา
    a=np.arctan2(p[:,0],p[:,2]-.005)*14/(2*np.pi);v=p[:,1]/.055;r=np.floor(v);u=a+.5*(r%2);x=u%1-.5;y=v%1-.5;q=np.hypot(x,y);t=np.arctan2(y,x);return np.maximum(sm(.03,-.01,np.abs(q-.22-.13*np.cos(t*4))-.03),sm(.08,.05,q))
V,F=M['wrap'];a=sma(ao(V,vn(V,F)),F);put('wrap',V,F,wtk(V,F),col=mx(PD,PU,a*sm(-1.,.4,vn(V,F)[:,1]+.4)),post=lambda p,n,C:mx(C,GOLD*.9*(C.max(1,keepdims=True)/104.).clip(.4,1.05),gp(p)*.85),uvs=1.3)
cull('body',wrap,.003);cull('pants',skirt,.004)
for _e in hl.P:
    if _e['name'][:3]=='leg':_v=_e['V'];_e['V']=_v-vn(_v,_e['F'])*(.016*sm(.145,.20,_v[:,1]))[:,None]
wf_=lambda X:np.minimum(wrap(X),torso(mir(X)));ring=lambda y,h=0.:[(.21*np.sin(a),y+h*np.exp(-((np.abs(np.sin(a))*.2-.075)/.045)**2)*(np.cos(a)>0),.18*np.cos(a)) for a in np.linspace(0,2*np.pi,33)[:-1]]
putstrap('wrT',ring(.944,.020),wf_,.0085,.0085,wtk,True,150,.001);putstrap('wrB',ring(.846),wf_,.0110,.0085,wtk,True,140,.001)
wsf=lambda X:np.minimum(wf_(X),skin(X));ch1=lambda V,F=None:B(len(V),ch=1.)
beads('nkG',[(0,.985,.13),(-.060,1.006,.10),(-.098,1.040,.03),(-.078,1.068,-.05),(0,1.075,-.09),(.078,1.068,-.05),(.098,1.040,.03),(.060,1.006,.10)],wsf,36,.0112,ch1,True,None,.001);beads('nkP',[(0,.868,.17),(-.080,.905,.15),(-.135,.985,.06),(-.085,1.052,-.05),(0,1.060,-.09),(.085,1.052,-.05),(.135,.985,.06),(.080,.905,.15)],wsf,54,.0088,ch1,True,[PE,PE*.94],.002)
pz=pzf(wsf);py=189;bodyunit(lambda:bjewel('pd',(0,py,pz(py*.005)+1),(0,.15,1),1.0,1.,ch1));shell('shP',(0,.852,pz(.852)*.005+.012),(0,-.1,1),(0,-1,0),.024,wf=ch1)
gcuff('aml',S_+du*.150,du,'a',.0720,.022,9);o=H_-dw*.054;gcuff('brc',o,dw,'e',.0560,.026,7,gem=4.6,ge=(-.9,.2,.5));gcuff('bre',H_-dw*.108,dw,'e',.0610,.013,9);gcuff('ak1',(F_[0]*1.0,.112,.0),(-.03,1,-.02),'k',.0600,.018,9);gcuff('ak2',(F_[0]*1.01,.084,-.006),(-.03,1,-.03),'k',.0545,.010,10)
# ผ้านุ่งชั้นใน เขียวน้ำทะเลลายคลื่น
im=np.zeros((420,1000,3),np.uint8);im[:]=TL_;waves(im,250,60,A3(206,206,120),TL_,6,foam=True,lo=None);im[330:]=TLd;[cv2.circle(im,(x,375),9,tuple(map(float,GOLD)),-1,cv2.LINE_AA) for x in range(20,1000,40)];cv2.rectangle(im,(0,404),(1000,420),tuple(map(float,GOLD)),-1);cv2.rectangle(im,(0,328),(1000,340),tuple(map(float,GOLD)),-1);IW=im.astype(np.float32)
def skp(p,n,C):a=(np.arctan2(p[:,0]/1.15,p[:,2]-.012)/(2*np.pi)*3)%1;v=(.37-p[:,1])/.235;m=(v>0);o=np.stack([rm1(IW[...,i].copy(),a*999,v.clip(0,1)*419,cv2.BORDER_REPLICATE) for i in range(3)],1);C=mx(C,A3(40,34,14),sm(-.5,-.8,n[:,1]));return np.where((m&(n[:,1]>-.6))[:,None],o*(C.max(1,keepdims=True)/126.).clip(.3,1.1),C)
V,F=M['skirt'];a=sma(ao(V,vn(V,F)),F);put('skirt',V,F,wsm(wleg(V),F,14),col=mx(TLd,TL_,a),post=skp,uvs=1.4)
bf=lambda X:np.minimum(np.minimum(torso(mir(X)),skirt(X)),pants(X));sash('waA',.700,.034,.012,250,.05,PU,PD,b0=bf);belt('belt',.672,.0240,.0135,lambda X:bf(X)-.012);belt('beltT',.728,.0060,.0090,lambda X:bf(X)-.006);BZ=(bz+.178)/.005
bodyunit(lambda:buckle(BZ,134.4,1.25));shell('shB',(0,.716,BZ*.005+.020),(0,.05,1),(0,1,0),.036,wf=bw)
rich=lambda c,cs,n,h,s:fl(c,cs,n,h,s);TX=dict(pu=rich(PU,PD,3,700,210),mg=rich(MG,MGd,3,700,210));hl.cloth_tex=lambda k:TX[k]
hl.LAY['fB']=.016;_e=[p for p in hl.P if p['name']=='skirt'][0];hl.PT,hl.PW=cKDTree(_e['V']),_e['W'];hl.LAY['fA']=-.006
for s,q in((1,'F'),(-1,'N')):petal('fA'+q,s*15,s*100,.400,.655,.196,.168,.094,'pu',.62,th=.012,nu=40,nv=22);petal('fB'+q,s*70,s*184,.480,.660,.204,.176,.108,'mg',.55,th=.012,nu=42,nv=22)
for q in 'FN':under('fA'+q,'fB'+q)
zf=zfr(.196,.076);im=ptex(PU,PD,ys=(),b=66);[flame(im,260,y,z,tuple(map(float,GOLD))) for y,z in((910,260),(600,210))];[dia2(im,260,y,z,GOLD,PU) for y,z in((300,54),(150,38))]
panel('front',.062,.100,.652,.225,.205,zf,(19,20),(.40,.48),th=.013,im0=im);f1=fch(zf,y1=.205)
# ตาข่ายมุกและเชือกคลุมสะโพก
def hp(a,y,o=.040):v=np.clip((.66-y)/.46,0,1);fr=np.sin(v*np.pi*.5);return A3(np.sin(a)*(.204+.108*fr+o),y,bz+np.cos(a)*(.176+.086*fr+o))
S1=[];S2=[];nd=[]
for s in(1,-1):
    A=np.radians(np.linspace(26,176,8))*s
    for r,(y0,dy) in enumerate(((.655,.075),(.590,.080),(.520,.078))):
        A_=A if r%2==0 else (A[:-1]+A[1:])/2
        for i in range(len(A_)-1):
            P=[hp(A_[i]+(A_[i+1]-A_[i])*t,y0-dy*4*t*(1-t)) for t in np.linspace(0,1,14)]
            for j,p in enumerate(P[:-1] if i<len(A_)-2 else P):v,f=sph(p,.0066 if j%4 else .0092,7,5);(S1 if 1 else S2).append((v,f,(PE if r%2==0 or j%4==0 else A3(128,186,226))*(.70+.34*sm(-.5,.8,vn(v,f)@nz(A3(-.3,.8,.5))))[:,None]))
            if r==2 and i%2==0:nd.append(P[4])
            if r==0 and i%3==1:nd.append(P[4])
V,F,C=cat(S1);put('net',V,F,B(len(V),hips=1.),col=C,uvs=1.1)
for i,p in enumerate(nd):d=nz(A3(p[0],0,p[2]-bz));shell('ns%d'%i,p+d*.006-A3(0,.016,0),d,(0,-1,0),.021,wf=bw)
buildhero('suea',[f1,c1],dict(face=(mt(hface),2e-3),hair=(mt(hair),4e-3),body=(skin,2e-3),skirt=(skirt,2e-3)),pr=[[.20,0,0],[.215,.262,.225],[.215,.262,.225],[.262,.225,.175],[.262,.225,.175]])
