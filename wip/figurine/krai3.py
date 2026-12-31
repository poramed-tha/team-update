import sys;sys.path.insert(0,'../rm')
import human as H;from human import *
# ไกรทอง: โซ่ ชายผ้าหน้า 19-20 ชายผ้าโพก 21-22,23-24 (กลไก 25-29)
PR=dict(H.PROF);PR['w']=[(y,w*(1-.09*np.exp(-((y-2)/9.)**2))) for y,w in H.PROF['w']]
H.setup(NB=30,prof=PR,EC=A3(8.,25.6,21.5),gz=(15.0,25.0),eye=[(24.6,28.2),(21.6,30.2),(17,30.4),(12,28.4),(8.8,25.8),(8.2,23.4),(10.2,20.6),(14.5,19.0),(19.2,19.6),(23.0,23.0)],EL=(21.6,.16),TL=((22.2,28.8),(25.6,28.6),(28.8,29.8)),MT=9.4,MW=7.4,MH=4.0,LIFT=-.004)
from male import *
b0=H.hface0
def kf0(X):Y=ab(X);d=b0(X);d=smin(d,cone(Y,A3(0,27,38.8),A3(0,17.2,41.4),1.1,1.7),3.);return d
H.hface0=kf0;hf_=H.hface;hface=lambda X:hf_(X,kf0)
SK=A3(140,188,244);SD=A3(76,116,204);HC=A3(38,38,48);HL_=A3(96,98,132)
HF_=[([(3,80,36),(15,74,55),(25.5,45,48)],8.6,2),([(-1,80,38),(-8,68,58),(-7,46,51)],6.6,1),([(8,82,30),(38,80,38),(41,42,24)],10.5,2),([(14,86,14),(46,78,10),(46,46,0)],10.5,2),([(31,50,20),(35.5,32,20),(30.5,12,19)],4.6,2),([(34,40,-8),(42,28,-22),(44,16,-32)],7.4,2),([(33,56,-2),(43,48,-14),(50,46,-30)],7.0,2),
 ([(20,26,-32),(26,8,-42),(33,2,-46)],7.8,2),([(8,24,-40),(12,6,-48),(12,-4,-50)],8.0,2),([(0,24,-42),(-3,8,-50),(-4,-3,-48)],7.6,1),([(8,82,30),(24,102,38),(37,96,38)],3.8,1),([(-6,82,28),(-20,100,34),(-30,92,40)],3.6,1)]
hair=mkhair(HF_,[(0,47),(6,50),(13,51),(20,48),(26,41),(28.6,29),(29.4,14),(26,0),(18,-10),(0,-14)])
bun=mkbun((0,112,-35),(20.5,20.5,21.5),[([(4,122,-46),(16,120,-58),(22,111,-60)],4.8,1),([(4,116,-52),(13,108,-62),(20,101,-60)],4.4,-1),([(2,126,-34),(10,133,-34),(17,131,-38)],3.2,1),([(6,124,-38),(14,129,-42),(20,125,-46)],3.0,-1)])
brow=browf([(4.6,29.2),(11,33.2),(19,37.2),(27,38.6)],2.75,f0=kf0,t=1.4)
yb=lambda X:45.5+.055*(X[:,2]-10)
def hband(X):b=smin(kf0(X),hdome(X),4.);y=X[:,1]-yb(X);return smax(smax(b-2.7-.35*np.sin(y*1.15+X[:,0]*.03),np.abs(y)-5.6,1.4),-(b+1.5),.6)
def bknot(X):
    q=X-A3(0,42.2,-56);Y=np.c_[np.abs(q[:,0]),q[:,1:]];d=ell(q,A3(0,0,0),np.array([5.2,5.4,4.2]));d=smin(d,ell(Y,A3(8.5,1.6,.6),np.array([6.4,4.8,2.9])),1.6);return d-.35*np.sin(np.arctan2(q[:,1],q[:,0])*5)
pants=shorts(.352,.106,.030);H.setg(pants=pants);torso0=torso
def torso(X): # อกและซิกซ์แพ็กชัด
    d=torso0(X);d=smin(d,ell(X,A3(-.068,.926,.082),np.array([.070,.050,.050])),.009)
    for y in(.862,.808,.752):d=smin(d,ell(X,A3(-.034,y,.101),np.array([.031,.025,.025])),.006)
    return d
def arm(X):d=ell(X,S_+[.010,-.006,0],np.array([.080,.084,.078]));d=smin(d,cone(X,S_,E_,.062,.047),.03);d=smin(d,ell(X,S_+du*.105+[0,0,.016],np.array([.055,.064,.053])),.026);f=cone(X,E_,H_+dw*.012,.0475,.0365);f=smin(f,cone(X,E_+dw*.03+[-.004,0,.0],E_+dw*.090,.052,.046),.03);return smin(d,f,.02)
def skin(X):Y=mir(X);return smin(torso(Y),arm(Y),.034)
H.setg(torso=torso,arm=arm,skin=skin)
hl.allh=lambda X:np.minimum(np.minimum(hface(X),hair(X)),bun(X))
MS=basems(hface,hair,bun,brow,pants,sol=False);MS['hband']=(mt(hband),*bb((-46,28,-62),(46,58,54)),.6*hl.KH,5200);MS['bknot']=(mt(bknot),*bb((-18,34,-64),(18,52,-46)),.5*hl.KH,1500)
M=meshes(MS,'#CUT','../rm/krai3.py')
#CUT
from male import *
RD=A3(66,48,186);RDD=A3(34,20,96);DK=A3(48,48,62);DKD=A3(20,20,28);OLV=A3(66,112,150);OLD=A3(30,52,78)
def scar(P,n,C,put):
    m=0
    for a,b,w in(((-24,15.5),(-15,6.5),.55),((-23.5,8.),(-15.5,14.5),.5),((-20.5,17),(-18.2,11.),.34),((-24.5,11.2),(-20,10.2),.30)):m=np.maximum(m,sm(w+.35,w,polyl(np.array([a,b],float),P[:,0],P[:,1])))
    return put(C,A3(52,48,176),m*(P[:,2]>18)*.95)
facehead(M,SK,SD,HC,HL_,A3(96,112,214),A3(104,132,238),kf0,hface,hair,bun,A3(30,84,148),A3(50,140,214),R=5.8,extra=scar,tw=5.6)
def bpost(p,n,C): # ผ้าโพกลายตาราง
    P=U_(p);y=P[:,1]-yb(P);a=np.arctan2(P[:,0],P[:,2]);u=a*6.5;s=(C.max(1,keepdims=True)/186.);m=np.maximum(sm(.10,.05,np.abs((u%1)-.5)),np.maximum(sm(.42,.2,np.abs(y-2.)),sm(.42,.2,np.abs(y+2.))));C=C*(1-.22*sm(.30,.22,np.abs((u+.5)%1-.5)))[:,None];return mx(C,A3(110,120,226)*s,m*.55)
for n in('hband','bknot'):V,F=M[n];N=vn(V,F);a=sm(-.9,.7,N@nz(A3(-.2,.8,.4)));putp(n,V,F,b=hl.HB,col=mx(RDD,RD,a),post=bpost if n=='hband' else None,uvs=1.2) if n=='hband' else putp(n,V,F,b=hl.HB,col=mx(RDD,RD,a),uvs=1.2)
lathe('btie',[(12,-5),(16.2,-5),(17.6,-3),(16.6,-1),(17.8,1),(16.6,3),(17.2,5),(12,5)],A3(0,93,-26),A3(0,.80,-.60),'hd',seg=44,col=LTH*1.2,uvs=1.2,mod=lambda r,h,a:.35*np.cos(a*22+h)*(r>13))
YB=np.zeros((560,640),np.uint8);stupa(YB,320,16,520,400,255,8);YB=cv2.GaussianBlur(YB,(0,0),1.).astype(np.float32)/255
def skp(p,n,C): # ยันต์กลางหลังส่วนบน + แผลเป็นไหล่
    x,y,z=p.T;m=rm1(YB,(.085-x)*3760,(1.035-y)*3760)*(z<0)*sm(.1,.3,-n[:,2]);C=mx(C,A3(48,48,92),m*.85);t=np.zeros(len(p))
    for a,b in(((.196,1.0),(.232,.945)),((.215,.972),(.200,.950)),((.222,.962),(.238,.968))):t=np.maximum(t,0*sm(.0024,.0010,polyl(np.array([a,b]),x,y))*(z>0))
    return mx(C,A3(70,84,190),t*.6)
def hem(p,n,C): # ขอบกางเกงปักลาย
    Y=mir(p);t=np.arctan2(Y[:,0]-K_[0],Y[:,2]-.006)*9/(2*np.pi);y=p[:,1];k=np.abs((t%1)-.5)*2;b=np.maximum(sm(.0030,.0014,np.abs(y-.392)),sm(.0030,.0014,np.abs(y-.418)));z=sm(.0036,.0016,np.abs(y-.405-.0085*(k*2-1)));d=(y<.43);h=(y>.352)&(y<.384);C=mx(C,A3(74,128,176),np.maximum(b,z)*d*.9);return mx(C,C*1.35+A3(6,14,22),h*.75)
bodybase(M,SK,SD,DK,DKD,post=skp,ppost=hem)
feet(M,SK,SD,None,0)
# ผ้าพันแข้ง + พันปลายแขน + ปลอกหนัง
wrapc('cwr',hl.leg,LIN,A3(92,118,148),(-.24,.09,-.10),(-.08,.30,.10),.0068,175,.55,reg=lambda X:np.maximum(.112-X[:,1],X[:,1]-.262),wf=lambda V,F,q:wleg(V,False),nt=3400)
o=E_+dw*.0;q0=np.linalg.norm(H_-E_);forearm(0,0,.046,q0-.036,'fwr',LIN,A3(92,118,148),.0100,nf=185,sl=-.4)
for n,h,r in(('lbA',.042,.0565),('lbB',q0-.040,.0470)):
    for i in range(3):leatherband('%s%d'%(n,i),E_+dw*(h+(i-1)*.0125),dw,'e',[(r*.8,-.0075),(r+.006,-.0072),(r+.0100,-.004),(r+.0100,.004),(r+.006,.0072),(r*.8,.0075)],LTH*(1.05-.1*(i%2)),mod=lambda r_,h_,a:.0014*np.cos(a*26+h_*300))
c=S_+du*.118
for i in range(2):leatherband('ab%d'%i,c+du*(i*.020-.010),du,'a',[(.045,-.010),(.0625,-.0096),(.0665,-.005),(.0665,.005),(.0625,.0096),(.045,.010)],LTH*1.1,mod=lambda r_,h_,a:.0016*np.cos(a*24+h_*260))
for s,q in((1,'N'),(-1,'F')):
    e,g=frame(du)[1:]
    for i,t in enumerate((.2,1.0,1.8)):
        d=e*np.cos(t)+g*np.sin(t);d=d if d[2]>0 else -d;fang('fa%s%d'%(q,i),(c+d*.069+du*.004)*[s,1,1],(du*.95+d*.2)*[s,1,1],.036,.0068,lambda V,q=q:B(len(V),**{'a'+q:1.}))
# สายสะพายหนังถักไขว้
for s,q,of in((1,'A',.0015),(-1,'B',.0075)):braid('str'+q,[(s*x,y,z) for x,y,z in[(-.120,.700,.06),(-.075,.775,.12),(.0,.868,.13),(.075,.955,.11),(.112,1.02,.03),(.098,1.03,-.05),(.070,.96,-.11),(.045,.89,-.12)]],skin,.0165 if q=='A' else .0135,.0085,wsk,m=170,off=of)
# สร้อยลูกปัด เหรียญ และเขี้ยว
ncl=[(0,.935,.12),(-.050,.975,.10),(-.086,1.030,.03),(-.070,1.060,-.05),(0,1.058,-.09),(.070,1.060,-.05),(.086,1.030,.03),(.050,.975,.10)];beads('bead',ncl,skin,46,.0088,wb,True,[BRN*.8,BRN*.55,A3(60,130,190)],.001)
zz=np.linspace(.02,.25,200);pz=lambda y,x=0.:zz[np.where(skin(np.c_[zz*0+x,zz*0+y,zz])<.008)[0][-1]]
lathe('med',[(0,-.006),(.030,-.006),(.034,-.002),(.034,.003),(.031,.006),(.027,.0062),(.0245,.003),(.0235,.003),(.021,.0056),(.018,.0056),(.016,.003),(.010,.005),(0,.0075)],(0,.915,pz(.915)+.008),(0,.18,1),'ch',seg=46,unit=False,uvs=2.,mod=lambda r,h,a:.0012*np.cos(a*12)*((r>.015)&(r<.022)))
for i,x in enumerate((-.052,.052)):y=.962;fang('fn%d'%i,(x,y,pz(y,x)+.008),(x*.8,-1,.12),.040,.0080,lambda V:wtorso(V))
# เอว: ผ้าคาดแดง ปม ชายผ้าขาวม้า ชายซ้อนสีเขียวน้ำตาล
sash('waO',.700,.030,.011,300,.05,OLV*.9,OLD);sash('waA',.664,.026,.021,290,-.06,RD,RDD)
def flap():im=ctex(OLV,OLD,n=0,bw=0,h=520,dots=False,side=18);[cv2.line(im,(0,y),(1000,y),tuple(map(float,TAN)),w,cv2.LINE_AA) for y,w in((505,26),(455,8),(385,8))];[cv2.polylines(im,[np.array([(x,440),(x+25,400),(x+50,440)],np.int32)],False,tuple(map(float,TAN)),8,cv2.LINE_AA) for x in range(0,1000,50)];return cv2.GaussianBlur(im,(0,0),1.)
TX=dict(flap=flap());hl.cloth_tex=lambda k:TX[k]
for s,q in((1,'F'),(-1,'N')):petal('flA'+q,s*14,s*112,.150,.655,.158,.128,.060,'flap',.62,th=.010,nu=36,nv=18);petal('flB'+q,s*98,s*184,.110,.655,.156,.126,.045,'flap',.5,th=.010)
zf=lambda y,u:bz+.150+.070*sm(.64,.50,y)-.010*u*u+.0045*np.cos(u*7)*sm(.64,.5,y)
panel('front',.040,.062,.650,.395,.388,zf,(19,20),(.47,.55),im0=plaid(520,1000,RD,RDD,A3(120,130,232),4,110));f1=[0,[[0,.65,zf(.65,0)],[0,.51,zf(.51,0)],[0,.388,zf(.388,0)]],1,.05]
panel('frontB',.022,.032,.650,.450,.442,lambda y,u:zf(y,u)+.014,(19,20),(.47,.55),im0=plaid(400,800,RD*.92,RDD,A3(120,130,232),3,90),xc=-.030)
knot('kn',(0,.664,bz+.158),.036,RD*1.05,RDD,bw)
# ข้องสานสะพายหลัง: ลายสานนูนจริง
BC_,BR=A3(0,.655,-.235),A3(.130,.132,.096)
def bask(X):d=ell(X,BC_,BR);d=smin(d,cone(X,BC_+[0,.08,.0],BC_+[0,.142,.004],.062,.056,(1,1,.85)),.03);return smax(d,X[:,1]-(BC_[1]+.140),.006)
def weave(p):a=np.arctan2(p[:,0],-(p[:,2]-BC_[2]))*11/np.pi;y=(p[:,1]-BC_[1])*62;u,v=(a+y)/2,(a-y)/2;r=np.maximum(sm(.36,.20,np.abs(u%1-.5)),sm(.36,.20,np.abs(v%1-.5)));o=((np.floor(u)+np.floor(v))%2);return r,o
V,F=mesh(bask,(-.16,.50,-.35),(.16,.82,-.11),.0062,4200);N=vn(V,F);a=.55+.45*sm(-.8,.7,N@nz(A3(0,.6,-.7)))
bb1=lambda V,F=None:B(len(V),sp=.55,hips=.45)
put('bask',V,F,bb1(V),col=TAN*a[:,None],post=lambda p,n,C:C*(.30+.78*weave(p)[0]*(.86+.14*weave(p)[1]))[:,None],ht=lambda p:weave(p)[0]*.0034,uvs=1.9)
frope('brim',[(BC_[0]+.060*np.sin(t),BC_[1]+.138,BC_[2]+.004-.051*np.cos(t)) for t in np.linspace(0,2*np.pi,13)[:-1]],.0085,bb1,TAN*1.05,cl=True,m=70)
for s in(1,-1):frope('bsl%d'%s,[(s*.050,.80,-.222),(s*.060,.845,-.175),(s*.052,.885,-.135)],.0070,bb1,LTH*1.3,m=26)
gourd('grd',(.212,.612,.075),(.16,1,.06),.80,A3(44,112,176),bw);frope('grr',[(.215,.632,.103),(.245,.632,.075),(.215,.632,.047),(.185,.632,.075)],.0045,bw,TAN,cl=True,m=30)
# ชายผ้าโพกปลิวหลังศีรษะ
CH=[f1]
for i,(xc,xs,tp,b) in enumerate(((.012,.075,.985,21),(-.012,-.040,1.03,23))):
    im=plaid(300,900,RD,RDD,A3(120,130,232),2,0);y0=1.262;zt=lambda y,u,k=i:-.272-.135*sm(1.27,1.0,y)-.018*np.sin((1.262-y)*22+k)+.008*u*u
    ch=drape('tl%d'%i,.016,.046,y0,tp+.02,tp,zt,[y0,1.14,tp],b,'hd',im,xc=xc,xs=xs,nu=14,nv=30,th=.010,tc=A3(30,16,80));ch[2]=0;CH.append(ch)
buildhero('krai',CH,dict(face=(mt(hface),2e-3),hair=(mt(hair),4e-3),bun=(mt(bun),4e-3),body=(skin,2e-3),pants=(pants,2e-3)),pr=[[.16,0,0],[.155,.19,.18],[.155,.19,.18],[.16,.10,.08],[.16,.10,.08]])
