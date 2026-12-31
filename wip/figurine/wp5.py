# อาวุธชุดสาม: หอกไกรทอง ปี่ทองพระอภัย ไม้เท้าสุดสาคร ศรอินทรชิต ฯลฯ → ฝังใน rm/<id>_old.js + heroes2
from wp4 import *
def tassel(p,c,L=.075,r=.013,n=14,d=A3(0,-1,0),K=1.):
    p=A3(*p);d=nz(d);ax,e,g=frame(d);S=[lat([(0,-.012*K),(r*.7,-.011*K),(r*1.1,-.004*K),(r*.8,.003*K),(r*1.15,.010*K),(r*.9,.016*K),(0,.017*K)],p,d,None,16)]
    for i in range(n):
        a=2*np.pi*i/n;q=.9 if i%2 else .5;o=p+d*.012*K+(e*np.cos(a)+g*np.sin(a))*r*q;b=o+d*L+(e*np.cos(a)+g*np.sin(a))*r*q*1.5;v,f=rod(o,b,.0046*K,.0034*K,6,((0,1),(1,1)));S.append((v,f,np.asarray(c)*(.75+.35*(i%3)/2)))
    return S
def cord(P,r,c,m=40,K=9,k=170,cl=False): # เชือกฟั่น (คืนเมช)
    P=np.array(P,float);P=np.vstack([P,P[:1]]) if cl else P;s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];C=CubicSpline(s,P,bc_type='periodic' if cl else 'natural')(np.linspace(0,s[-1],m,endpoint=not cl));T=nz(np.roll(C,-1,0)-np.roll(C,1,0) if cl else np.gradient(C,axis=0));L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))];V=[];co=[];F=[];n0=nz(np.cross(T[0],[.3,.2,1.]))
    for i in range(m):
        n0=nz(n0-T[i]*(n0@T[i]));g=np.cross(T[i],n0)
        for j in range(K):a=2*np.pi*j/K;q=np.abs(np.sin(1.5*a+L[i]*k));V.append(C[i]+(n0*np.cos(a)+g*np.sin(a))*r*(.72+.36*q));co.append(np.asarray(c)*(.45+.62*q))
    for i in range(m if cl else m-1):
        for j in range(K):a,b,c_,d=i*K+j,((i+1)%m)*K+j,i*K+(j+1)%K,((i+1)%m)*K+(j+1)%K;F+=[(a,b,c_),(b,d,c_)]
    V=np.array(V);F=np.array(F);F=F[:,::-1] if trimesh.Trimesh(V,F,process=False).volume<0 else F;return V,F,np.array(co)
Z=A3(0,0,1);O=(0,0,0)
rg_=lambda z,r,h=.007:lat([(r*.7,z-h),(r*1.18,z-h),(r*1.42,z-h*.35),(r*1.42,z+h*.35),(r*1.18,z+h),(r*.7,z+h)],O,Z,None,22)
def spear():
    L=[];W=A3(44,62,104);R_=A3(50,34,150);h=np.linspace(-.70,.80,60);L.append(lat([(0,-.70)]+[(.0165+.0013*np.sin(z*96),z) for z in h]+[(0,.80)],O,Z,W,18))
    for a,b in((.60,.68),(.30,.36),(-.34,-.26),(-.56,-.48)):z=np.linspace(a,b,18);L.append(lat([(.012,a)]+[(.0200+.0018*np.sin((q-a)*2*np.pi/.011),q) for q in z]+[(.012,b)],O,Z,R_,18))
    for z in(.70,.59,.575,.37,.29,-.25,-.35,-.47,-.57):L.append(rg_(z,.0175))
    L.append(lat([(0,-.80),(.018,-.80),(.0215,-.792),(.0215,-.725),(.024,-.715),(.024,-.70),(0,-.70)],O,Z,A3(70,150,190),22))
    def cup(X):r=np.hypot(X[:,0],X[:,1]);z=X[:,2];a=np.arctan2(X[:,1],X[:,0]);d=smin(ell(X,A3(0,0,.770),np.array([.036,.036,.030])),ell(X,A3(0,0,.822),np.array([.044,.044,.026])),.010);d=smin(d,cone(X,A3(0,0,.83),A3(0,0,.90),.030,.016),.02);d=d-.0030*np.cos(a*7+z*90);Y=np.c_[X[:,0],np.abs(X[:,1]),X[:,2]];return smin(d,cone(Y,A3(0,.026,.835),A3(0,.056,.905),.011,.004),.012)
    L.append(sdfm(cup,(-.06,-.075,.72),(.06,.075,.93),.0040,3600))
    # ใบหอกเหล็กสี่คม
    P=[(.842,.012),(.875,.050),(.905,.082),(.93,.078),(1.00,.058),(1.10,.030),(1.19,.0)];zz=np.linspace(.842,1.19,34);w=np.interp(zz,*np.array(P).T);S=[];C=[];K=6
    for i,z in enumerate(zz):
        th=.0165*(1-.85*i/33)
        for u,t in((-1,0),(-.72,.42),(0,1),(1,0),(.72,-.42) if 0 else (.72,.42),(0,-1)):pass
        for (u,t,c) in((-1,0,1.),(-.45,.62,.72),(0,1.,.95),(.45,.62,.80),(1,0,1.),(.45,-.62,.72),(0,-1.,.95),(-.45,-.62,.80)):S.append((t*th,u*max(w[i],.0008),z));C.append(A3(246,238,228)*c)
    F=[]
    for i in range(33):
        for j in range(8):a=i*8+j;b=i*8+(j+1)%8;F+=[(a,b,a+8),(b,b+8,a+8)]
    V=np.array(S);F=np.array(F);F=F[:,::-1] if trimesh.Trimesh(V,F,process=False).volume<0 else F;L.append((V,F,np.array(C)))
    for s in(1,-1): # กนกทองโคนใบ
        for q in(1,-1):Q=spl([(s*.013,q*.008,.850),(s*.017,q*.030,.885),(s*.015,q*.034,.930),(s*.0145,q*.014,.950),(s*.014,q*.006,.985)],14,False);[L.append((v,f,glint(np.tile(GOLD,(len(v),1)),vn(v,f)))) for a,b in zip(Q[:-1],Q[1:]) for v,f in[rod(a,b,.0046,.0040,7,((0,1),(1,1)))]]
    L+=tassel((0,-.030,.655),A3(56,40,178),.100,.016,16);L.append(cord([(0,-.018,.665),(0,-.030,.655),(0,-.024,.640)],.0045,GOLD,10))
    L.append(cord([(0,-.022,-.68),(0,-.075,-.70),(.01,-.115,-.64),(.01,-.095,-.56),(0,-.060,-.60),(-.01,-.095,-.66),(-.01,-.16,-.62),(0,-.165,-.54),(.01,-.12,-.55)],.0062,A3(96,150,206),60));return pack(L,{'pl':1})
def gemd(p,n,up,w,h,c0,c1,t=.008): # พลอยเหลี่ยมในกรอบทอง
    n=nz(A3(*n));up=A3(*up);up=nz(up-n*(up@n));u=np.cross(up,n);p=A3(*p);L=[]
    for k,z0,z1,g in((1.45,-.004,t*.5,None),(1.,t*.3,t*1.25,1)):
        R=[(0,h),(w*.62,h*.45),(w,0),(w*.62,-h*.45),(0,-h),(-w*.62,-h*.45),(-w,0),(-w*.62,h*.45)];V=[p+n*z1*1.0];F=[]
        for f,z in((.55,z1),(1.,(z0+z1)/2),(1.,z0)):V+=[p+(u*x+up*y)*k*f+n*z for x,y in R]
        for j in range(8):a,b=1+j,1+(j+1)%8;F+=[(0,a,b),(a,a+8,b),(b,a+8,b+8),(a+8,a+16,b+8),(b+8,a+16,b+16)]
        V=np.array(V)[np.array(F)].reshape(-1,3);F=np.arange(len(V)).reshape(-1,3);N=np.repeat(nz(np.cross(V[1::3]-V[0::3],V[2::3]-V[0::3])),3,0);F=F if (N@n).mean()>0 else F[:,::-1];N=N*np.sign((N@n).mean());L.append((V,F,glint(np.tile(GOLD,(len(V),1)),N) if g is None else mx(c0,c1,sm(-.2,.9,N@nz(up*.8+n*.6-u*.3)))))
    return L
def swirl(P,r0,r1,m=46,K=12,c=None,flat=1.,rib=3): # ก้านโค้งเรียว
    C=spl(P,m,False);T=nz(np.gradient(C,axis=0));V=[];F=[];n0=nz(np.cross(T[0],[1.,.02,.03]))
    for i in range(m):
        n0=nz(n0-T[i]*(n0@T[i]));g=np.cross(T[i],n0);t=i/(m-1);r=(r0*(1-t)+r1*t)*(1. if 0<i<m-1 else .05)
        for j in range(K):a=2*np.pi*j/K;q=1+.10*np.cos(a*rib+t*9);V.append(C[i]+(n0*np.cos(a)*flat+g*np.sin(a))*r*q)
    for i in range(m-1):
        for j in range(K):a,b,c_,d=i*K+j,i*K+(j+1)%K,(i+1)*K+j,(i+1)*K+(j+1)%K;F+=[(a,b,c_),(b,d,c_)]
    V=np.array(V);F=np.array(F);F=F[:,::-1] if trimesh.Trimesh(V,F,process=False).volume<0 else F;N=vn(V,F);return V,F,(glint(np.tile(GOLD,(len(V),1)),N) if c is None else np.asarray(c)*(.7+.4*sm(-.6,.8,N[:,2]))[:,None])
def flute():
    L=[];z=np.linspace(-.26,.40,90);r=.0195+.004*(z-.07)/.33;bn=[-.20,-.10,.0,.10,.20,.30];rr=r+sum(.0022*np.exp(-((z-b)/.006)**2) for b in bn)
    def md(r_,h,a):return -.0012*sm(.9,1.,np.cos(a*3+h*46))*(r_>.012)
    L.append(lat([(.010,-.255),(.010,-.262)]+[(a,b) for a,b in zip(rr,z)]+[(.014,.402),(.013,.34)],O,Z,None,30,md))
    for q,k in((-.262,1.1),(-.245,1.),(.392,1.25),(.372,1.1),(.055,1.),(.125,1.)):L.append(rg_(q,.0185*k,.0062))
    for i in range(6):q=-.03-.026*i if i<0 else .165+.030*i;v,f=mesh(lambda X,q=q:np.abs(np.hypot(X[:,1],X[:,2]-q)-.0062)-.0016+9*np.maximum(np.abs(X[:,0]+.022)-.004,0),(-.030,-.012,q-.012),(-.014,.012,q+.012),.0016,260);L.append((v,f,glint(np.tile(GOLD,(len(v),1)),vn(v,f))));v,f=rod(A3(-.018,0,q),A3(-.0232,0,q),.0058,.0050,12,((0,1),(1,1)));L.append((v,f,A3(20,30,54)))
    for sx in(1,-1):L+=gemd((sx*.0205,0,.090),(sx,0,0),(0,0,1),.0135,.024,A3(140,60,16),A3(255,206,120),.010)
    for s in(1,-1): # ใบกนกประคองพลอย
        for y in(1,-1):L.append(swirl([(.021*1,y*.004,.090+s*.034),(.022,y*.013,.090+s*.050),(.021,y*.010,.090+s*.066),(.021,y*.002,.090+s*.060)],.0034,.0016,18,8));L.append(swirl([(-.021,y*.004,.090+s*.034),(-.022,y*.013,.090+s*.050),(-.021,y*.010,.090+s*.066),(-.021,y*.002,.090+s*.060)],.0034,.0016,18,8))
    L.append(cord([(0,-.010,.398),(0,-.026,.424),(0,-.046,.420),(0,-.056,.392)],.0045,A3(70,160,220),22));L+=tassel((0,-.058,.382),A3(56,36,186),.105,.017,18);L.append(lat([(0,.016),(.010,.014),(.014,.006),(.010,-.002),(.013,-.007),(0,-.008)],(0,-.057,.386),(0,1,0),None,18));return pack(L,{'pl':1})
def staff():
    L=[];W=A3(40,58,98);h=np.linspace(-.74,.66,70);L.append(lat([(0,-.74)]+[(.0185+.0016*np.sin(q*60),q) for q in h]+[(0,.66)],O,Z,W,18,lambda r,z,a:.0016*np.cos(a*3+z*22)*(r>.01)))
    L.append(lat([(0,-.86),(.004,-.855),(.012,-.82),(.018,-.79),(.024,-.785),(.026,-.775),(.022,-.765),(.022,-.70),(.026,-.695),(.026,-.685),(0,-.68)],O,Z,None,24))
    for a,b in((-.12,.02),(.40,.48)):q=np.linspace(a,b,26);L.append(lat([(.012,a)]+[(.0222+.0020*np.sin((x-a)*2*np.pi/.0125),x) for x in q]+[(.012,b)],O,Z,A3(60,110,170),18));L+= [rg_(a,.0195),rg_(b,.0195)]
    L.append(lat([(.012,.52),(.024,.52),(.028,.53),(.023,.545),(.021,.58),(.027,.60),(.036,.625),(.032,.645),(.026,.66),(.030,.68),(.012,.69)],O,Z,None,28,lambda r,z,a:.0022*np.cos(a*6)*(z>.58)*(r>.02)))
    c=A3(0,0,.845);R=.112
    for s in(1,-1): # เกลียวทองโอบลูกแก้ว
        t=np.linspace(-.5*np.pi,.5*np.pi+(.35 if s>0 else -.12),12);L.append(swirl([(0,s*.004,.665)]+[c+A3(s*.010*np.sin(3*q),s*np.cos(q)*R,np.sin(q)*R) for q in t[1:]],.019,.0045,60,14))
        for q0,k in((-.55,1.),(.10,.9),(.75,.75)):p=c+A3(0,s*np.cos(q0)*R,np.sin(q0)*R);d=A3(0,s*np.cos(q0),np.sin(q0));tg=A3(0,-s*np.sin(q0),np.cos(q0));L.append(swirl([p-tg*.016,p+d*.022*k+tg*.012,p+d*.046*k+tg*.044*k,p+d*.034*k+tg*.066*k,p+d*.022*k+tg*.052*k],.0095*k,.0022,20,9))
        L.append(swirl([(0,s*.012,.672),(.0,s*.030,.715),(0,s*.040,.742),(0,s*.026,.752)],.0085,.003,18,9))
    for s in(1,-1):L.append(swirl([(s*.010,0,.67),(s*.034,0,.705),(s*.044,0,.75),(s*.032,0,.782)],.0095,.004,20,9))
    v,f=mesh(lambda X:ell(X,c,np.array([.062,.062,.062])),(c-.07).tolist(),(c+.07).tolist(),.0062,2600);d=nz(v-c);C=mx(A3(150,60,10),A3(255,190,70),sm(-.8,.7,d@nz(A3(.2,.5,.8))));C=mx(C,A3(255,250,236),sm(.86,.97,np.maximum(d@nz(A3(.6,.4,.7)),d@nz(A3(-.6,.4,.7)))));L.append((v,f,C))
    for i in range(3):a=2*np.pi*i/3;L.append(cord([(.018*np.cos(a),.018*np.sin(a),.50),(.040*np.cos(a),.040*np.sin(a),.47),(.050*np.cos(a),.050*np.sin(a),.42)],.0045,A3(150,80,30),16))
    return pack(L,{'pl':1})
def nagabow(): # ศรนาคบาศทองกนก
    L=[];PU=A3(150,44,96);h=np.linspace(-.085,.085,34);L.append(lat([(0,-.085)]+[(.0215+.0018*np.sin(q*2*np.pi/.0145),q) for q in h]+[(0,.085)],O,Z,PU,20))
    for q in(-.088,.088):L.append(rg_(q,.0225,.010))
    for s in(1,-1):
        P=[(0,0,s*.085),(0,-.045,s*.17),(0,-.070,s*.27),(0,-.045,s*.40),(0,.030,s*.52),(0,.095,s*.60),(0,.118,s*.665),(0,.085,s*.735),(0,.030,s*.745),(0,.012,s*.705),(0,.036,s*.682),(0,.056,s*.700)];L.append(swirl(P,.034,.0085,90,16,flat=.62,rib=4))
        for (y,z),d,k in(((-.052,.18),(-.8,.55),1.1),((-.078,.27),(-.7,.7),1.2),((-.066,.36),(-.55,.85),1.05),((-.010,.47),(-.6,.75),.9),((.060,.565),(-.7,.6),.8)): # ครีบกนกหลังคัน
            p=A3(0,y,s*z);a=A3(0,d[0],s*d[1]);b=A3(0,-d[1]*.4,s*.4);L.append(swirl([p+a*-.012,p+a*.018*k,p+a*.036*k+b*.016,p+a*.040*k+b*.044,p+a*.026*k+b*.054],.0185*k,.0030,24,10,flat=.6))
        for sx in(1,-1):L+=gemd((sx*.0215,-.066,s*.27),(sx,0,0),(0,0,1),.0125,.024,A3(40,14,130),A3(150,110,255),.010);L+=gemd((sx*.0175,.020,s*.505),(sx,0,0),(0,.5,s),.0085,.015,A3(120,30,80),A3(255,170,220),.008)
        for q in(.115,.150):L.append(lat([(.020,-.006),(.036,-.006),(.040,0),(.036,.006),(.020,.006)],(0,-.012-(q-.115)*.55,s*q),(0,-.42,s),None,22))
    d=pack(L,{'pl':1});d['s']=[.118,.665,-.665];return d
W5=dict(krai=spear,aphai=flute,sud=staff,inda=nagabow)
if __name__=='__main__':
    for h,f in W5.items():
        if len(sys.argv)>1 and h not in sys.argv[1:]:continue
        w=json.loads(json.dumps(f(),default=float))
        for fn in('../rm/%s_old.js'%h,'../gt/heroes2/%s.js'%h):
            if not os.path.exists(fn):continue
            s=open(fn).read();i=s.index('{');D,e=json.JSONDecoder().raw_decode(s[i:]);D['wpn']=w;open(fn,'w').write(s[:i]+json.dumps(D,separators=(',',':'))+s[i+e:])
        print(h,len(json.dumps(w))//1024,'KB')
