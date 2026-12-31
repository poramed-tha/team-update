import sys;sys.path.insert(0,'../rm')
import human as H;from human import *
# ซมพลา: ชายผ้าหน้า 19-20 (กลไก 21-25)
PR=dict(H.PROF);PR['w']=[(y,w*(1+.03*np.exp(-((y-12)/8.)**2)-.04*np.exp(-((y-0)/5.)**2))) for y,w in H.PROF['w']]
H.setup(NB=26,prof=PR,EC=A3(8.2,25.8,21.3),gz=(15.2,25.4),eye=[(25.8,31.0),(21.8,32.2),(16.4,31.0),(11.6,28.2),(8.6,25.2),(9.2,22.0),(12.8,19.6),(17.6,19.0),(22.0,20.8),(24.8,25.2)],EL=(22.8,.26),TL=((22.8,31.4),(26.2,32.2),(29.4,34.0)),MT=9.4,MW=8.0,MH=4.6,LIFT=-.004)
from male import *
from kit6 import *
b0=H.hface0
def kf0(X): # จมูกโต ปีกจมูกกว้าง ริมฝีปากอิ่ม
    Y=ab(X);d=b0(X);d=smin(d,ell(Y,A3(0,16.6,42.6),np.array([3.6,2.7,3.6])),2.2);d=smin(d,ell(Y,A3(3.4,15.6,40.6),np.array([2.5,2.1,2.9])),1.4);y=Y[:,1]-hl.LIFT*Y[:,0]**2;d=smin(d,ell(np.c_[Y[:,0],y,Y[:,2]],A3(0,10.9,37.4),np.array([6.6,1.6,2.6])),1.4);d=smin(d,ell(np.c_[Y[:,0],y,Y[:,2]],A3(0,3.6,36.4),np.array([5.4,1.9,2.6])),1.6);d=smin(d,cone(Y,A3(5,33,39.8),A3(22,38,32.5),2.4,1.8),3.4);return smax(d,-ell(Y,A3(2.6,14.6,43.6),np.array([1.1,.8,1.6])),.5)
H.hface0=kf0;hf_=H.hface;hface=lambda X:hf_(X,kf0,lip=.35)
SK=A3(58,88,146);SD=A3(24,38,80);HC=A3(26,22,28);HL_=A3(84,74,84)
# ผมหยิกฟู: ก้อนขดหลายร้อยก้อน
_r=np.random.default_rng(7);_n=330;_i=np.arange(_n)+.5;_ph=np.arccos(1-2*_i/_n);_th=np.pi*(1+5**.5)*_i;_u=np.c_[np.cos(_th)*np.sin(_ph),np.cos(_ph),np.sin(_th)*np.sin(_ph)];AC=A3(0,59,-10);AR=np.array([49.,42.,46.]);_c=AC+_u*AR*(1+_r.uniform(-.03,.05,(_n,1)))
FO=[(0,47),(8,48.5),(16,47),(23,42),(27.6,34),(28.8,24),(28.6,12),(24,-2),(14,-12),(0,-16)];_fo=spl(FO,30,False);_fo=np.r_[_fo,np.c_[-_fo[1:-1,0],_fo[1:-1,1]][::-1]]
_k=(_c[:,1]>18+np.clip(_c[:,2]+6,0,60)*.55)&~((polysd(_fo,_c[:,0],_c[:,1])<5.)&(_c[:,2]>4));_c=_c[_k];_rr=_r.uniform(7.6,9.8,len(_c));_ax=nz(_r.normal(size=(len(_c),3)));_tr=cKDTree(_c)
def hair(X):
    d=ell(X,AC,AR-1.5);dd,ii=_tr.query(X,k=4)
    for j in range(4):
        i=ii[:,j];q=X-_c[i];h=np.einsum('ij,ij->i',q,_ax[i]);e=q-h[:,None]*_ax[i];b=nz(np.cross(_ax[i],[.31,.72,.62]));g=np.cross(_ax[i],b);t=np.arctan2(np.einsum('ij,ij->i',e,g),np.einsum('ij,ij->i',e,b));s=np.linalg.norm(e,axis=1);r=dd[:,j]-_rr[i]-.75*np.sin(t+s*1.45)*sm(.5,2.5,s);d=smin(d,r,1.6)
    d=smax(d,-np.maximum(polysd(_fo,X[:,0],X[:,1]),2-X[:,2]),2.);return smax(d,-(hear(X)-1.2),1.)
brow=browf([(4.8,30.8),(11.5,35.0),(19,39.0),(27.4,39.8)],2.7,f0=kf0,t=1.5)
pants=shorts(.350,.114,.022);H.setg(pants=pants)
MS=basems(hface,hair,None,brow,pants,sol=True);MS['face']=(mt(hface),*bb((-49,-8,-36),(49,86,52)),.54*hl.KH,20000);MS['hair']=(mt(hair),*bb((-64,4,-70),(64,116,52)),.80*hl.KH,26000)
M=meshes(MS,'#CUT','../rm/ngo3.py')
#CUT
from male import *
from kit6 import *
RD=A3(44,34,188);RDD=A3(26,14,104);CR=A3(150,196,222);CRD=A3(84,128,166);BK=A3(40,46,62);BKD=A3(20,22,32);STR=A3(110,168,214);SDK=A3(40,74,116)
facehead(M,SK,SD,HC,HL_,A3(74,76,168),A3(60,76,190),kf0,hface,hair,None,A3(24,56,104),A3(50,110,190),R=5.5,tw=6.4,browc=A3(18,14,18),lo=.42)
V,F=M['hair'];hl.allh=lambda X:hair(X);_a=sma(aoh(V,vn(V,F),lo=.25),F)
for p in hl.Q:
    if p['name']=='hair':N=vn(p['V'],p['F']);p['k']['col']=mx(A3(8,6,10),A3(52,44,54),_a*sm(-.7,.9,N@nz(A3(-.25,.85,.45))))
# ชบาแดงข้างหู
def fl_(n,o,wf=None):V,F,C=o;putp(n,M_(V),F,b=BI['hd'],col=C*(.80+.24*sm(-.5,.7,vn(V,F)@nz(A3(-.3,.7,.6))))[:,None],uvs=1.8)
c=A3(-40,52,25);ax=nz(A3(-.62,.20,.78));V,F,C=flower(c,ax,[(5,20,12.5,20,.02,.10,0),(5,16,10,40,.0,.16,.5)],None,A3(40,20,150),A3(52,44,226),th=.9,nu=9,nv=10);C=mx(C,A3(26,12,120),.7*sm(9,3,np.linalg.norm(V-c,axis=1)));fl_('hib',(V,F,C))
S=[(*rod(c,c+ax*13+A3(0,2,0),1.0,.7,8,((0,1),(1,1))),A3(60,150,244))];e,g=frame(ax)[1:]
for i in range(12):a=i*2.4;q=c+ax*(8+i*.55)+(e*np.cos(a)+g*np.sin(a))*2.0;S.append((*sph(q,1.0,7,5),A3(70,210,250)))
fl_('sta',cat(S))
for i,(d,L) in enumerate(((A3(-.3,-.8,.3),15),(A3(-.5,.75,-.3),15))):plaque('lf%d'%i,[(0,0),(3.8,3),(4.6,7.5),(2.6,12),(0,L),(-2.6,12),(-4.6,7.5),(-3.8,3)],c-ax*1.5+d*5,ax,nz(d),2.0,1.2,both=False,nt=500,sp=False);hl.Q[-1]['k']['col']=A3(54,150,60)*(.6+.5*sm(-.5,.8,vn(hl.Q[-1]['V'],hl.Q[-1]['F'])[:,1]+.3))[:,None];hl.Q[-1]['k'].pop('post',None)
bodybase(M,SK,SD,BK,BKD,uvs=1.0);feet(M,SK,SD,A3(40,70,112),0,nail=A3(130,160,214))
# เชือกสาน แขน ข้อมือ ข้อเท้า
def rrope(n,o,ax,r,b,rr=.0085,c=STR,k=130):
    for s,q in((1,'N'),(-1,'F')):O=A3(*o)*[s,1,1];e,g=frame(nz(A3(*ax)*[s,1,1]))[1:];frope(n+q,[O+(e*np.cos(a)+g*np.sin(a))*r for a in np.linspace(0,2*np.pi,13)[:-1]],rr,lambda V,F,q=q:B(len(V),**{b+q:1.}),c,cl=True,m=64,k=k)
rrope('raA',S_+du*.118,du,.0600,'a',.0095);rrope('raB',S_+du*.138,du,.0590,'a',.0080);
rrope('rwA',H_-dw*.034,dw,.0425,'e',.0090);rrope('rwB',H_-dw*.054,dw,.0440,'e',.0075)
rrope('rkA',(F_[0]*1.01,.100,-.006),(-.03,1,-.03),.0480,'k',.0090);rrope('rkB',(F_[0]*1.01,.120,-.004),(-.03,1,-.03),.0470,'k',.0070)
for s,q in((1,'N'),(-1,'F')):
    d=nz(A3(-.75,.1,.66)*[s,1,1]);o=(S_+du*.128)*[s,1,1];[fang('fa%d'%i+q,o+(d*np.cos(t)+np.cross(du*[s,1,1],d)*np.sin(t))*.066-A3(0,.008,0),A3(0,-1,.1),.034,.0080,lambda V,q=q:B(len(V),**{'a'+q:1.}),cap=False) for i,t in enumerate((-.35,.35))]
    G3=lambda f,s_,y:FT(f,s_,y)*[s,1,1];lg=lambda X,s=s:hl.leg(X*[s,1,1]);wl=lambda V,F:wleg(V,False);putstrap('sa'+q,[G3(.085,-.052,.02),G3(.082,-.02,.07),G3(.078,.03,.06),G3(.080,.058,.02)],lg,.0085,.0065,wl,False,60,.0008);hl.P[-1]['k']['col']=STR*(.5+.5*sm(-.5,.8,vn(hl.P[-1]['V'],hl.P[-1]['F'])[:,1]+.35))[:,None];hl.P[-1]['k'].pop('post',None)
# สร้อยลูกปัด + เขี้ยว
sg=lambda X:skin(X);ncl=[(0,.925,.12),(-.050,.958,.10),(-.084,1.010,.04),(-.070,1.050,-.04),(0,1.060,-.08),(.070,1.050,-.04),(.084,1.010,.04),(.050,.958,.10)];beads('nk',ncl,sg,38,.0112,wb,True,[A3(120,190,226),A3(96,164,206),A3(150,212,238)],.001)
pz=pzf(sg);fw=wtorso
for i,(x,y,L) in enumerate(((0,.912,.070),(-.034,.928,.050),(.034,.928,.050))):fang('fg%d'%i,(x,y,(pz(y,x)+2.4)*.005),A3(x*2,-1,.05),L,.0115,fw,cap=True)
# สายกระบอกพาดไหล่ + กระบอกหวายสานหลัง + ลูกดอกแดง
bd=lambda X:hl.torso(mir(X))
for i,o in enumerate((0,.018)):putstrap('st%d'%i,[(-.080+o,1.040,.02),(-.045+o,.975,.11),(.02+o,.880,.14),(.085+o,.800,.12),(.140+o*.4,.755,.03),(.13+o*.3,.77,-.08),(.03+o,.86,-.13),(-.05+o,.97,-.12),(-.085+o,1.03,-.05)],bd,.0062,.0070,wsk,True,110,.001);hl.P[-1]['k']['col']=(A3(60,110,170) if i else STR)*(.55+.5*sm(-.5,.8,vn(hl.P[-1]['V'],hl.P[-1]['F'])[:,1]+.35))[:,None];hl.P[-1]['k'].pop('post',None)
ax=nz(A3(.42,.90,-.12));qc=A3(.035,.800,-.205);L_q=.21
def wv_(r,h,a):return .0030*np.sin(a*12+np.floor(h/.0105)*np.pi)*(r>.05)
hh=np.linspace(-L_q/2,L_q/2,44);prf=[(0,-L_q/2)]+[(.058+.010*(h+L_q/2)/L_q,h) for h in hh]+[(.052,L_q/2),(.052,L_q/2-.04),(0,L_q/2-.04)];lathe('quiv',prf,qc,ax,'ch',seg=72,unit=False,col=STR,mod=wv_,uvs=1.4,post=lambda p,n,C:(lambda h,a:C*(.62+.46*np.abs(np.sin(a*6+np.floor(h/.0105)*np.pi/2)))[:,None])((p-qc)@ax,(lambda q,e,g:np.arctan2(q@g,q@e))(p-qc,*frame(ax)[1:])))
e,g=frame(ax)[1:]
for n,h,r in(('qA',-.075,.0665),('qB',.0,.0690),('qC',.098,.0735)):frope(n,[qc+ax*h+(e*np.cos(a)+g*np.sin(a))*r for a in np.linspace(0,2*np.pi,13)[:-1]],.0082,lambda V,F:B(len(V),ch=1.),SDK*1.7,cl=True,m=70,k=130)
S=[]
for i in range(7):
    a=2*np.pi*i/6;o=qc+(e*np.cos(a)+g*np.sin(a))*.031*(i<6)+ax*L_q*.3;l=.135+.022*((i*5)%3);v,f=rod(o,o+ax*l,.0050,.0050,8,((0,1),(1,1)));S.append((v,f,A3(70,130,186)));v,f=rod(o+ax*(l+.036),o+ax*(l-.004),.0010,.0125,8,((0,1),(1,1)));S.append((v,f,A3(176,206,226)*(.6+.45*sm(-.5,.8,vn(v,f)[:,1]))[:,None]))
    for j in range(3):
        t=a+j*np.pi/3;d=e*np.cos(t)+g*np.sin(t);b=np.cross(d,ax);P=[(-1,0),(-1.1,.044),(-.4,.066),(.4,.066),(1.1,.044),(1,0)];v=np.array([o+ax*(l-.080+h)+d*x*.017+b*z*.0026 for z in(-1,1) for x,h in P]);f=[(0,1,2),(0,2,3),(0,3,4),(0,4,5)];f=f+[(p+6,r+6,q+6) for p,q,r in f];S.append((v,np.array(f),A3(44,34,206)))
V,F,C=cat(S);put('darts',V,F,B(len(V),ch=1.),col=C,uvs=1.2)
# ผ้าแดงคาดเอว ชายผ้าลายทอ
bf=lambda X:np.minimum(bd(X),hl.pants(X));sash('waA',.690,.044,.018,190,.10,RD,RDD,b0=bf,nt=6500);BZ=(bz+.152)
knot('knt',(.018,.690,BZ+.006),.034,RD*1.05,RDD,bw)
def wov(c,cs,l,w=1000,h=420,d=1.): # ลายทอเรขาคณิต
    im=np.zeros((h,w,3),np.uint8);im[:]=c;g=tuple(map(float,l))
    for y0 in range(40,h-70,74):
        for x in range(-40,w+40,80):o=40*((y0//74)%2);cv2.polylines(im,[np.array([(x+o,y0+37),(x+o+40,y0),(x+o+80,y0+37),(x+o+40,y0+74),(x+o,y0+37)])],False,g,7,cv2.LINE_AA);cv2.polylines(im,[np.array([(x+o+20,y0+37),(x+o+40,y0+18),(x+o+60,y0+37),(x+o+40,y0+56),(x+o+20,y0+37)])],False,g,6,cv2.LINE_AA)
    cv2.rectangle(im,(0,h-56),(w,h),tuple(map(float,cs)),-1)
    for x in range(0,w,36):cv2.fillPoly(im,[np.array([(x,h-6),(x+18,h-48),(x+36,h-6)])],g,cv2.LINE_AA)
    return cv2.GaussianBlur(im,(0,0),1.1)
TX=dict(rd=wov(RD*.92,RDD,A3(130,190,226)),cr=wov(CR,RD*.8,A3(54,60,170)));hl.cloth_tex=lambda k:TX[k]
hl.LAY.update(fB=.022,rs=.036);
for s,q in((1,'F'),(-1,'N')):petal('fA'+q,s*14,s*112,.320,.690,.170,.140,.116,'cr',.45,th=.011,nu=40,nv=18);petal('fB'+q,s*12,s*128,.395,.700,.188,.158,.112,'rd',.45,th=.012,nu=38,nv=14);petal('fC'+q,s*96,s*184,.350,.690,.170,.140,.092,'rd',.3,th=.010,nu=34)
for q in 'FN':under('fC'+q,'fA'+q);under('fA'+q,'fB'+q,.035);under('fC'+q,'fB'+q)
zf=lambda y,u:bz+.178+.066*sm(.66,.50,y)-.010*u*u+.006*np.cos(u*7.)*sm(.66,.5,y)
im=wov(RD,RDD,A3(120,184,226),320,1000);im[:560]=mx(RDD*1.2,RD,.6+.4*np.cos(np.linspace(0,1,320)*22))[None];im=cv2.GaussianBlur(im,(0,0),1.)
panel('front',.034,.052,.680,.330,.325,zf,(19,20),(.40,.48),th=.013,im0=im,xc=.012);f1=fch(zf,.68,.325)
buildhero('ngo',[f1],dict(face=(mt(hface),2e-3),body=(skin,2e-3),pants=(pants,2e-3)),pr=[[.18,0,0],[.185,.20,.16],[.185,.20,.16],[.18,.13,.08],[.18,.13,.08]])
