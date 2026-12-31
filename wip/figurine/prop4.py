# ของคู่ใจขุนแผนในฉากท่าไม้ตาย: ม้าสีหมอก + กุมารทอง (ปั้นนูนจริง) → ฝังใน phaen.js เป็น props
import sys;sys.path.insert(0,'../rm')
from wp4 import *
c_=lambda V,F,c,lo=.62:(V,F,np.asarray(c,float)*(lo+(1.08-lo)*sm(-.7,.8,vn(V,F)@nz(A3(.3,.85,.4))))[:,None])
def chain(X,P,k=.02):
    d=None
    for (a,ra),(b,rb) in zip(P[:-1],P[1:]):e=cone(X,A3(*a),A3(*b),ra,rb);d=e if d is None else smin(d,e,k)
    return d
def lock(X,P,r0,r1=.004,n=12):
    P=np.array(P,float);t=np.linspace(0,1,n)[:,None];Q=(1-t)**2*P[0]+2*t*(1-t)*P[1]+t*t*P[2];r=r0+(r1-r0)*t[:,0]**2;d=None
    for i in range(n-1):e=cone(X,Q[i],Q[i+1],r[i],r[i+1]);d=e if d is None else smin(d,e,.008)
    return d
def horse():
    LG=[([(.10,.92,.36),(.105,.80,.62),(.10,.58,.70),(.10,.47,.66)],1),([(-.10,.92,.36),(-.105,.70,.50),(-.10,.62,.26),(-.10,.52,.17)],1),([(.12,.96,-.40),(.12,.66,-.50),(.11,.50,-.78),(.11,.36,-.86)],2),([(-.12,.96,-.40),(-.12,.64,-.42),(-.11,.44,-.64),(-.11,.30,-.70)],2)]
    def body(X):
        Y=ab(X);d=ell(X,A3(0,1.0,0),np.array([.195,.215,.46]));d=smin(d,ell(X,A3(0,1.03,.30),np.array([.185,.235,.22])),.08);d=smin(d,ell(X,A3(0,1.05,-.36),np.array([.205,.23,.23])),.08)
        d=smin(d,chain(X,[((0,1.10,.36),.185),((0,1.32,.55),.135),((0,1.52,.70),.105)],.04),.07);d=smin(d,chain(X,[((0,1.555,.755),.098),((0,1.47,.88),.078),((0,1.375,1.005),.060)],.03),.04)
        d=smin(d,ell(Y,A3(.045,1.50,.79),np.array([.045,.06,.06])),.03);d=smin(d,ell(X,A3(0,1.365,1.02),np.array([.058,.050,.050])),.02);d=smax(d,-(np.linalg.norm(Y-A3(.030,1.385,1.062),axis=1)-.014),.01);d=smax(d,-cone(Y,A3(.02,1.325,1.05),A3(.062,1.345,.98),.005,.005),.008)
        for P,k in LG:
            r=(.105,.062,.036,.031) if k==1 else (.135,.066,.038,.032);d=smin(d,chain(X,list(zip(P,r)),.03),.05)
            for p,q in((P[1],.058),(P[2],.043)):d=smin(d,np.linalg.norm(X-A3(*p),axis=1)-q,.025)
        return smin(d,chain(Y,[((.050,1.62,.715),.030),((.066,1.72,.715),.012)]),.012)
    def mane(X):
        d=None
        for i,t in enumerate(np.linspace(0,1,11)):
            b=A3(0,1.66,.70)*(1-t)+A3(0,1.27,.36)*t;s=1 if i%2 else -1;e=lock(X,[b+[0,.0,.0],b+[s*.07,.10,-.10],b+[s*.10,-.02-.03*(i%3),-.26-.04*(i%2)]],.052);d=e if d is None else smin(d,e,.012)
        return smin(d,lock(X,[(0,1.67,.74),(.03,1.70,.86),(.02,1.54,.90)],.036),.012)
    def tail(X):
        d=None
        for i in range(6):a=i-2.5;e=lock(X,[(0,1.14,-.55),(a*.03,1.30+.02*(i%2),-.82),(a*.055,1.02-.05*(i%3),-1.20-.05*(i%2))],.056);d=e if d is None else smin(d,e,.014)
        return d
    G=A3(232,228,226);L=[]
    V,F=mesh(body,(-.3,.24,-1.0),(.3,1.78,1.15),.013,13000);r=c_(V,F,G,.60);dp=.94+.06*np.cos(V[:,0]*31+V[:,1]*27)*np.cos(V[:,2]*25);C=r[2]*dp[:,None];mz=sm(.10,.03,np.linalg.norm(V-A3(0,1.35,1.04),axis=1))[:,None];C=C*(1-mz)+C*A3(.62,.58,.60)*mz
    kn=np.minimum.reduce([np.linalg.norm(V-A3(*P[-1]),axis=1) for P,_ in LG]);hs=sm(.20,.06,kn)[:,None];C=C*(1-.55*hs);L.append((V,F,C))
    for f,lo,hi in((mane,(-.25,1.05,-.1),(.25,1.85,1.0)),(tail,(-.3,.80,-1.4),(.3,1.45,-.45))):V,F=mesh(f,lo,hi,.0095,5200);L.append(c_(V,F,A3(250,246,244),.55))
    for P,_ in LG:p,q=A3(*P[2]),A3(*P[3]);d=nz(q-p);L.append(lat([(0,-.045),(.034,-.045),(.040,0),(.052,.050),(0,.050)],q+d*.020,d,A3(66,60,64),18))
    for s in(1,-1):
        v,f=sph(A3(s*.082,1.532,.800),.021,14,10);L.append((v,f,np.tile(A3(30,26,30),(len(v),1))));v,f=sph(A3(s*.098,1.541,.812),.007,8,6);L.append((v,f,np.tile(A3(255,255,255),(len(v),1))))
    sd=lambda X:smax(smax(body(X)-.020,-(body(X)-.004),.004),np.maximum(np.abs(X[:,2]+.03)-.22,np.maximum(.88-X[:,1],-9)),.006);V,F=mesh(sd,(-.32,.8,-.35),(.32,1.3,.35),.009,4600);e=(np.minimum(.22-np.abs(V[:,2]+.03),V[:,1]-.88)<.030)[:,None];L.append((V,F,np.where(e,glint(np.tile(GOLD,(len(V),1)),vn(V,F)),c_(V,F,A3(52,30,150))[2])))
    st=lambda X:smin(ell(X,A3(0,1.235,-.03),np.array([.135,.040,.19])),smin(ell(X,A3(0,1.285,-.20),np.array([.10,.055,.030])),ell(X,A3(0,1.30,.13),np.array([.045,.065,.030])),.03),.03);V,F=mesh(st,(-.2,1.1,-.3),(.2,1.42,.25),.009,2600);L.append(c_(V,F,A3(40,62,104)))
    for o,ax,r in(((0,1.17,.46),(0,.62,.78),.170),((0,1.43,.93),(0,-.68,.74),.078),((0,1.52,.80),(0,.25,-1.),.112)):
        ax=nz(A3(*ax));th=np.linspace(0,2*np.pi,40,endpoint=False);e1,e2=A3(1,0,0),np.cross(ax,A3(1,0,0));pts=[]
        for t in th:
            d=np.cos(t)*e1+np.sin(t)*e2;q=np.linspace(0,.30,150);b=body(A3(*o)+q[:,None]*d);pts.append(A3(*o)+d*(q[np.argmax(b>.003)]))
        for a,b in zip(pts,pts[1:]+pts[:1]):v,f=rod(a,b,.010,.010,7,((0,1),(1,1)));L.append((v,f,glint(np.tile(GOLD,(len(v),1)),vn(v,f))))
    return pack(L,{'pl':1})
def kuman():
    L=[]
    def b(X):
        Y=ab(X);d=ell(X,A3(0,.50,0),np.array([.150,.150,.142]));d=smin(d,ell(Y,A3(.055,.455,.075),np.array([.065,.055,.055])),.04);d=smin(d,ell(X,A3(0,.482,.138),np.array([.020,.017,.018])),.012);d=smin(d,ell(Y,A3(.152,.485,-.005),np.array([.020,.040,.028])),.01)
        d=smin(d,cone(X,A3(0,.36,0),A3(0,.40,0),.055,.055),.02);d=smin(d,ell(X,A3(0,.225,0),np.array([.108,.125,.088])),.04);d=smin(d,ell(X,A3(0,.18,.035),np.array([.10,.085,.080])),.03)
        d=smin(d,chain(Y,[((.10,.31,0),.040),((.165,.20,.03),.034),((.075,.135,.12),.030)],.01),.015);d=smin(d,chain(Y,[((.06,.09,.0),.062),((.19,.065,.06),.052),((.03,.045,.15),.040)],.015),.02);return smax(d,-cone(Y,A3(-.02,.430,.150),A3(.030,.438,.142),.0045,.003),.006)
    V,F=mesh(b,(-.27,-.02,-.17),(.27,.68,.23),.0068,9000);C=glint(np.tile(A3(96,206,255),(len(V),1)),vn(V,F));y=ab(V);br=((np.abs(y[:,1]-(.508-6.*(y[:,0]-.058)**2))<.0052)|(np.abs(y[:,1]-(.552-3.*(y[:,0]-.062)**2))<.0055))&(np.abs(y[:,0]-.06)<.034)&(V[:,2]>.08);C[br]=A3(20,44,90);L.append((V,F,C))
    hr=lambda X:smin(smax(ell(X,A3(0,.512,-.008),np.array([.158,.156,.150])),.585-X[:,1],.01),smin(ell(X,A3(0,.695,-.01),np.array([.046,.050,.046])),cone(X,A3(0,.64,-.01),A3(0,.67,-.01),.030,.030),.012),.012);V,F=mesh(hr,(-.18,.56,-.18),(.18,.76,.16),.0068,2400);L.append(c_(V,F,A3(40,46,74)))
    L.append(lat([(.030,-.012),(.044,-.012),(.049,0),(.044,.012),(.030,.012)],(0,.658,-.01),(0,1,0),None,26));L.append(lat([(.060,-.010),(.078,-.010),(.084,0),(.078,.010),(.060,.010)],(0,.362,.0),(0,1,.12),None,30))
    for s in(1,-1):L.append(lat([(.028,-.010),(.040,-.010),(.044,0),(.040,.010),(.028,.010)],(s*.112,.152,.085),(s*.5,.2,-.6),None,20))
    cl=lambda X:smax(ell(X,A3(0,.14,.02),np.array([.128,.085,.108])),X[:,1]-.175,.006);V,F=mesh(cl,(-.16,.03,-.12),(.16,.2,.16),.0075,1800);L.append(c_(V,F,A3(50,34,170)));return pack(L,{'pl':1})
pr=json.loads(json.dumps(dict(horse=horse(),kuman=kuman()),default=float))
for fn in('../rm/phaen_old.js','../gt/heroes2/phaen.js'):
    s=open(fn).read();i=s.index('{');D,e=json.JSONDecoder().raw_decode(s[i:]);D['props']=pr;open(fn,'w').write(s[:i]+json.dumps(D,separators=(',',':'))+s[i+e:])
print(len(json.dumps(pr))//1024,'KB')
