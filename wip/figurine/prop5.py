# ของคู่ใจฉากท่าไม้ตายชุดสาม: จระเข้ชาละวัน | ม้านิลมังกร | นาคบาศ | โลมา (ปั้นนูนจริง) → props
import sys;sys.path.insert(0,'../rm')
from wp5 import *
_s=open('../rm/prop4.py').read();exec(_s[_s.index('c_=lambda'):_s.index('def kuman')]);_h=_s[_s.index('def horse'):_s.index('def kuman')]
gl_=lambda V,F,k=1.:(V,F,glint(np.tile(GOLD*k,(len(V),1)),vn(V,F)))
def croc():
    TL=[((0,.42,-.55),.27),((0,.38,-1.0),.19),((.10,.34,-1.45),.13),((.34,.36,-1.80),.08),((.62,.46,-2.02),.03)]
    def body(X):
        Y=ab(X);d=ell(X,A3(0,.42,-.05),np.array([.38,.30,.68]));d=smin(d,chain(X,TL,.05),.10);d=smin(d,cone(X,A3(0,.48,.45),A3(0,.62,.86),.27,.22),.10);d=smin(d,ell(X,A3(0,.70,.98),np.array([.235,.150,.24])),.06)
        d=smin(d,chain(X,[((0,.735,1.12),.150),((0,.80,1.44),.100),((0,.835,1.76),.088)],.03),.05);d=smin(d,ell(X,A3(0,.865,1.80),np.array([.105,.065,.075])),.03) # ปากบน
        d=smin(d,ell(Y,A3(.125,.855,1.02),np.array([.078,.080,.090])),.03);d=smin(d,ell(Y,A3(.13,.90,1.03),np.array([.085,.045,.10])),.015)
        for P in([(.30,.42,.40),(.52,.30,.52),(.54,.06,.66)],[(.28,.38,-.45),(.54,.30,-.42),(.52,.06,-.30)]):
            d=smin(d,chain(Y,list(zip(P,(.125,.095,.060))),.03),.06)
            for a in(-.5,0,.5):q=A3(*P[2]);d=smin(d,cone(Y,q,q+A3(np.sin(a)*.13+.03,-.025,np.cos(a)*.13),.036,.022),.02)
        d=smax(d,-(np.linalg.norm(Y-A3(.045,.915,1.84),axis=1)-.018),.012);u=(X[:,2]*7.5)%1-.5;v=(np.abs(X[:,0])*8.5)%1-.5;return d-.010*np.cos(u*2*np.pi)*np.cos(v*2*np.pi)*sm(.40,.56,X[:,1])*sm(1.0,.8,X[:,2])
    jaw=lambda X:smin(ell(X,A3(0,.56,.98),np.array([.20,.10,.20])),chain(X,[((0,.535,1.10),.120),((0,.455,1.40),.082),((0,.415,1.68),.070)],.03),.05)
    mouth=lambda X:smin(cone(X*[.62,1,1],A3(0,.630,1.02),A3(0,.50,1.60),.055,.030),cone(X*[.62,1,1],A3(0,.645,1.04),A3(0,.755,1.62),.040,.030),.03)
    L=[];TQ=A3(150,172,52);TD=A3(92,104,30);BE=A3(150,206,206)
    V,F=mesh(body,(-.75,-.03,-2.15),(.80,1.05,1.98),.021,24000);N=vn(V,F);a=np.maximum(sm(.18,.52,V[:,1]+.25*N[:,1]),sm(.33,.42,np.abs(V[:,0])));C=mx(BE,mx(TD,TQ,sm(-.3,.8,N[:,1])),a);u=(V[:,2]*3.2+.5)%1-.5;t=np.arctan2(V[:,0],V[:,1]-.40)*2.2;v=(t+.5)%1-.5;d=np.abs(u)*1.0+np.abs(v)*.8;g=sm(.05,.025,np.abs(d-.30))*(V[:,2]<.75)*(V[:,2]>-1.7)*(N[:,1]>-.1)*(np.abs(V[:,0])<.36)*(V[:,1]>.30);gm=np.maximum(g,sm(.13,.08,d)*((V[:,2]<.75)*(V[:,2]>-1.7)*(N[:,1]>-.1)*(np.abs(V[:,0])<.36)*(V[:,1]>.30)));fg=gm[F].mean(1)>.5
    for K_m,q in((fg,1),(~fg,0)):
        f=F[K_m];u_=np.unique(f);m_=np.full(len(V),-1);m_[u_]=np.arange(len(u_));full=(glint(np.tile(GOLD,(len(V),1)),N) if q else c_(V,F,C,.5)[2]);L.append((V[u_],m_[f],full[u_]))
    V,F=mesh(jaw,(-.26,.30,.75),(.26,.70,1.80),.015,3600);N=vn(V,F);L.append(c_(V,F,mx(BE,TQ,sm(.0,.5,np.abs(N[:,0]))*.8),.55));V,F=mesh(mouth,(-.16,.42,.92),(.16,.80,1.68),.014,1500);L.append(c_(V,F,A3(84,70,196),.6))
    tn=lambda X:ell(X-A3(0,.545,1.38),A3(0,0,0),np.array([.055,.026,.20]));V,F=mesh(tn,(-.08,.5,1.15),(.08,.6,1.62),.011,900);L.append(c_(V,F,A3(140,120,240),.7))
    for s in(1,-1):
        for i in range(9): # ฟัน
            z=1.14+i*.072;w=.128-.055*i/8;k=1.25 if i in(2,6) else .85;y=.655+.165*i/8*.85
            for (x,y0,dy) in((s*w,y+.005,-1),(s*(w-.012),.605-.145*i/8,1)):
                if dy>0 and i==8:continue
                v,f=rod(A3(x,y0,z),A3(x*1.02,y0+dy*.082*k,z+.008),.019*k,.002,8,((0,1),(1,1)));L.append(c_(v,f,A3(226,246,252),.75))
        v,f=sph(A3(s*.165,.875,1.065),.050,18,12);L.append((v,f,np.tile(A3(30,190,250),(len(v),1))));v,f=mesh(lambda X:ell(X,A3(s*.192,.878,1.082),np.array([.026,.042,.016])),(s*.192-.04,.82,1.04),(s*.192+.04,.93,1.12),.007,260);L.append((v,f,np.tile(A3(16,16,24),(len(v),1))));v,f=sph(A3(s*.200,.898,1.100),.010,8,6);L.append((v,f,np.tile(A3(255,255,255),(len(v),1))))
    for i in range(17): # ครีบหลังทอง
        z=.62-i*.125;p=np.interp(-z,[-.62,.05,.55,1.0,1.45],[.80,.735,.69,.575,.475]);x0=np.interp(-z,[1.,1.45,1.8],[0,.10,.34]);k=1.-abs(i-6)*.05
        for s in((1,-1) if i<13 else (0,)):v,f=rod(A3(x0+s*.085*k,p-.055,z+.03),A3(x0+s*.105*k,p+.085*k,z-.055),.050*k,.004,8,((0,1),(.5,.72),(1,1)));L.append(gl_(v,f))
    return pack(L,{'pl':1})
def dark():
    h=_h.replace("G=A3(232,228,226)","G=A3(74,58,56)").replace("A3(250,246,244),.55","A3(196,92,26),.45").replace("np.tile(A3(30,26,30)","np.tile(A3(255,214,90)").replace("A3(52,30,150)","A3(150,80,28)").replace("A3(66,60,64)","A3(60,150,205)").replace("def horse","def horse2").replace("    return pack(L,{'pl':1})","    return L");o={};exec(h,globals(),o);L=o['horse2']()
    for s in(1,-1): # เขามังกรทอง + หนวดมังกร + ครีบแผง
        L.append(swirl([(s*.055,1.60,.70),(s*.085,1.72,.60),(s*.14,1.86,.50),(s*.13,2.02,.44),(s*.17,2.10,.30)],.030,.006,40,12));L.append(swirl([(s*.115,1.80,.54),(s*.19,1.88,.52),(s*.24,1.98,.56)],.018,.004,20,10));L.append(swirl([(s*.05,1.36,1.05),(s*.13,1.33,1.12),(s*.17,1.42,1.22),(s*.24,1.36,1.30)],.011,.003,26,8))
        for i in range(3):L.append(swirl([(s*.075,1.46-.03*i,.80-.07*i),(s*.14,1.47-.03*i,.72-.07*i),(s*.19,1.54-.04*i,.62-.08*i)],.022,.003,16,9,flat=.5))
    dia=[(0,.10),(.045,0),(0,-.11),(-.045,0)];n=nz(A3(0,.72,.69));L+=gemd((0,1.545,.905),n,(0,1,-1),.040,.085,A3(140,60,16),A3(255,206,120),.030)
    ch=lambda X:np.abs(np.linalg.norm((X-A3(0,1.06,.46))/[1,1.05,.9],axis=1)-.235)-.022
    for t in np.linspace(-1.1,1.1,7):p=A3(np.sin(t)*.200,1.02+.05*np.cos(t*2),.33+np.cos(t)*.225);L+=gemd(p,(np.sin(t),0,np.cos(t)),(0,1,0),.036,.058,A3(120,40,90) if abs(t)<.1 else A3(150,70,20),A3(255,150,220) if abs(t)<.1 else A3(255,200,120),.022)
    return pack(L,{'pl':1})
def naga():
    P=[(-.45,.09,-1.10),(-1.05,.12,-.55),(-1.15,.13,.25),(-.72,.13,.92),(0,.13,1.15),(.80,.14,.88),(1.18,.17,.15),(.98,.24,-.66),(.25,.44,-1.12),(-.55,.82,-1.05),(-1.05,1.10,-.80),(-.92,1.42,-.62),(-.82,1.56,-.38),(-.82,1.58,-.14)];C=spl(P,190,False);T=nz(np.gradient(C,axis=0));K=16;V=[];co=[];F=[];PU=A3(222,82,140);PD=A3(120,28,62);BE=A3(236,176,232);L=[];S=np.linspace(0,1,190);n0=A3(0,1,0)
    for i in range(190):
        n0=nz(n0-T[i]*(n0@T[i]));g=np.cross(T[i],n0);u=S[i];r=.030+.125*np.sin(np.pi*min(1,u*.86+.02)**.75)**.8+.045*np.exp(-((u-.93)/.05)**2);r*=.05 if i in(0,) else 1
        for j in range(K):
            b=2*np.pi*j/K;d=n0*np.cos(b)+g*np.sin(b);sc=abs(((i*.5+(j%2)*.5)%1)-.5)*2;V.append(C[i]+d*r*(1+.045*(sc-.5)));y=np.cos(b) if u<.70 else -d[2];co.append(mx(BE,mx(PD,PU,sc),1. if y>-.45 else .15))
    for i in range(189):
        for j in range(K):q,b,c,d=i*K+j,i*K+(j+1)%K,(i+1)*K+j,(i+1)*K+(j+1)%K;F+=[(q,b,c),(b,d,c)]
    V=np.array(V);F=np.array(F);F=F[:,::-1] if trimesh.Trimesh(V,F,process=False).volume<0 else F;L.append(c_(V,F,np.array(co),.6));h=C[-1]+A3(0,.0,.02)
    def head(X):
        X=X-h;Y=ab(X);d=ell(X,A3(0,.02,.06),np.array([.175,.135,.22]));d=smin(d,chain(X,[((0,.04,.18),.125),((0,.035,.36),.092),((0,.02,.50),.070)],.03),.05);d=smin(d,ell(Y,A3(.095,.105,.14),np.array([.055,.042,.075])),.025);d=smax(d,-(np.linalg.norm(Y-A3(.032,.055,.565),axis=1)-.014),.01);return d
    def jw(X):X=X-h;return smin(ell(X,A3(0,-.09,.05),np.array([.13,.07,.15])),chain(X,[((0,-.115,.12),.080),((0,-.205,.30),.060),((0,-.245,.44),.044)],.03),.04)
    for f,c in((head,PU),(jw,PU*.95)):V,F=mesh(f,(h-[.26,.36,.26]).tolist(),(h+[.26,.26,.66]).tolist(),.0125,5200);N=vn(V,F);L.append(c_(V,F,mx(mx(PD,c,sm(-.4,.6,N[:,1]+.3)),BE,sm(-.2,-.8,N[:,1])*.7),.62))
    mt_=lambda X:cone((X-h)*[.7,1,1],A3(0,-.035,.10),A3(0,-.105,.40),.050,.026);V,F=mesh(mt_,(h-[.14,.24,.0]).tolist(),(h+[.14,.1,.5]).tolist(),.012,900);L.append(c_(V,F,A3(120,60,190),.6))
    for s in(1,-1):
        for z,y,d,k in((.50,-.030,-1,1.2),(.38,-.045,-1,.7),(.28,-.06,-1,.6),(.42,-.215,1,.9),(.32,-.175,1,.6)):v,f=rod(h+A3(s*(.052+(.5-z)*.12),y,z),h+A3(s*(.050+(.5-z)*.12),y+d*.085*k,z+.01),.014*k,.002,8,((0,1),(1,1)));L.append(c_(v,f,A3(250,250,252),.8))
        v,f=sph(h+A3(s*.128,.105,.185),.034,14,10);L.append((v,f,np.tile(A3(120,240,255),(len(v),1))));v,f=sph(h+A3(s*.150,.106,.202),.015,10,8);L.append((v,f,np.tile(A3(60,14,30),(len(v),1))))
        L.append(swirl([h+A3(s*.09,.10,.02),h+A3(s*.15,.24,-.10),h+A3(s*.13,.40,-.14),h+A3(s*.17,.50,-.04)],.026,.004,26,10));L.append(swirl([h+A3(s*.15,.0,.0),h+A3(s*.28,.05,-.10),h+A3(s*.34,.18,-.14)],.028,.004,18,10,flat=.45));L.append(swirl([h+A3(s*.14,-.06,-.02),h+A3(s*.25,-.08,-.12),h+A3(s*.33,-.02,-.20)],.024,.004,18,10,flat=.45))
    for i in range(5):z=.30-i*.115;L.append(swirl([h+A3(0,.12+.01*i,z),h+A3(0,.24+.05*i,z-.06),h+A3(0,.33+.075*i,z-.02)],.030-.002*i,.003,18,10,flat=.5))
    return pack(L,{'pl':1})
def dolphin():
    def b(X):
        Y=ab(X);X=X-np.c_[X[:,0]*0,-.55*X[:,2]**2,X[:,0]*0];Y=ab(X);d=ell(X,A3(0,0,.05),np.array([.125,.140,.40]));d=smin(d,cone(X,A3(0,0,-.2),A3(0,.01,-.60),.095,.026),.06);d=smin(d,ell(X,A3(0,.015,.36),np.array([.095,.098,.12])),.04);d=smin(d,cone(X*[.8,1.2,1],A3(0,-.018,.45),A3(0,-.022,.58),.034,.020),.025)
        d=smin(d,ell((X-A3(0,.155,-.03))@np.array([[1,0,0],[0,.82,.57],[0,-.57,.82]]).T,A3(0,0,0),np.array([.016,.095,.060])),.035);d=smin(d,ell((Y-A3(.165,-.075,.13)),A3(0,0,0),np.array([.095,.018,.050])),.03);return smin(d,ell(Y-A3(.085,.015,-.64),A3(0,0,0),np.array([.105,.014,.050])),.03)
    V,F=mesh(b,(-.32,-.55,-.78),(.32,.32,.70),.0105,6500);N=vn(V,F);y=V[:,1]+.55*V[:,2]**2;C=mx(A3(250,240,232),A3(196,130,56),sm(-.055,.0,y+.02*np.sin(V[:,2]*9)));L=[c_(V,F,C,.62)]
    for s in(1,-1):z=.375;v,f=sph(A3(s*.082,-.55*z*z+.018,z),.016,12,8);L.append((v,f,np.tile(A3(30,20,20),(len(v),1))));v,f=sph(A3(s*.094,-.55*z*z+.024,z+.006),.005,8,6);L.append((v,f,np.tile(A3(255,255,255),(len(v),1))))
    return pack(L,{'pl':1})
W=dict(krai=dict(croc=croc),sud=dict(horse=dark),inda=dict(naga=naga),aphai=dict(dol=dolphin))
if __name__=='__main__':
    for id_ in sys.argv[1:]:
        pr=json.loads(json.dumps({k:f() for k,f in W[id_].items()},default=float))
        for fn in('../rm/%s_old.js'%id_,'../gt/heroes2/%s.js'%id_):
            s=open(fn).read();i=s.index('{');D,e=json.JSONDecoder().raw_decode(s[i:]);D['props']=pr;open(fn,'w').write(s[:i]+json.dumps(D,separators=(',',':'))+s[i+e:])
        print(id_,len(json.dumps(pr))//1024,'KB')
