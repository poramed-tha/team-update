# ของคู่ใจฉากท่าไม้ตายชุดสี่: จักรสุทรรศน์ | วานรทอง | ลูกดอกยักษ์ | หีบสมบัติ+ปราสาททอง | คลื่นอสูร+เรือสำเภา
import sys;sys.path.insert(0,'../rm')
from wp6 import *
_s=open('../rm/prop4.py').read();exec(_s[_s.index('c_=lambda'):_s.index('def kuman')])
gl_=lambda V,F,k=1.:(V,F,glint(np.tile(GOLD*k,(len(V),1)),vn(V,F)))
def box(c,s,col,b=.0):
    c,s=A3(*c),A3(*s);V=np.array([c+s*A3(x,y,z) for x in(-1,1) for y in(-1,1) for z in(-1,1)])/1.;F=np.array([(0,1,3),(0,3,2),(4,6,7),(4,7,5),(0,4,5),(0,5,1),(2,3,7),(2,7,6),(0,2,6),(0,6,4),(1,5,7),(1,7,3)]);V=V[F].reshape(-1,3);F=np.arange(36).reshape(-1,3)
    F=F if trimesh.Trimesh(V,F,process=False).volume>0 else F[:,::-1];N=np.repeat(nz(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]])),3,0);NN=np.zeros_like(V);NN[F.ravel()]=N;return V,F,(glint(np.tile(GOLD,(36,1)),NN) if col is None else np.asarray(col)*(.70+.38*sm(-.5,.9,NN@nz(A3(-.3,.8,.5))))[:,None])
def chak(): # จักรทองแฉกเปลว
    L=[];Z_=A3(0,0,1)
    for R,r in((.98,.055),(.84,.026),(.34,.045),(.20,.022)):
        t=np.linspace(0,2*np.pi,13);L.append(lat([(R+r*np.cos(a),r*.9*np.sin(a)) for a in t],O,Z_,None,96))
    for i in range(16):
        a=2*np.pi*i/16;d=A3(np.cos(a),np.sin(a),0);v,f=rod(d*.33,d*.85,.026,.018,10,((0,1),(.45,1),(.5,1.7),(.55,1),(1,1)));L.append(gl_(v,f));s=A3(-d[1],d[0],0)
        L.append(swirl([d*.99-s*.09,d*1.12-s*.02,d*1.20+s*.08,d*1.32+s*.20],.060,.004,20,10,flat=.45))
        b=a+np.pi/16;p=A3(np.cos(b),np.sin(b),0)*.91
        for sg in(1,-1):L+=gemd(p+A3(0,0,sg*.022),(0,0,sg),(np.cos(b),np.sin(b),0),.030,.048,A3(170,60,10),A3(255,200,120),.022)
    v,f=sph(A3(0,0,0),.175,28,18,1.5);v=v*[1,1,.62];d=nz(v);L.append((v,f,mx(A3(160,50,10),A3(255,210,130),sm(-.7,.9,np.abs(d[:,2])*1.2+d[:,1]*.4-.3))));return pack(L,{'pl':1})
def monk(): # พญาวานรทองครึ่งตัว ง้างกระบอง
    def b(X):
        Y=ab(X);d=ell(X,A3(0,.62,0),np.array([.25,.25,.23]));d=smin(d,ell(X,A3(0,.52,.14),np.array([.155,.115,.13])),.05);d=smin(d,ell(Y,A3(.27,.64,-.02),np.array([.075,.10,.035])),.03);d=smin(d,cone(Y,A3(.03,.665,.205),A3(.15,.72,.155),.035,.022),.03);d=smax(d,-ell(Y,A3(.085,.625,.225),np.array([.05,.026,.05])),.012);d=smax(d,-ell(X,A3(0,.468,.275),np.array([.085,.030,.07])),.012);d=smin(d,ell(X,A3(0,.12,0),np.array([.27,.25,.18])),.07);d=smin(d,ell(X,A3(0,-.18,-.03),np.array([.20,.24,.14])),.10)
        d=smin(d,cone(X,A3(.24,.24,0),A3(.44,.02,.10),.095,.075),.05);d=smin(d,cone(X,A3(.44,.02,.10),A3(.30,-.06,.34),.075,.065),.04);d=smin(d,ell(X,A3(.27,-.06,.38),np.array([.085,.08,.08])),.03);d=smin(d,cone(X,A3(-.24,.24,0),A3(-.50,.40,.02),.095,.075),.05);d=smin(d,cone(X,A3(-.50,.40,.02),A3(-.46,.72,.10),.075,.062),.04);return smin(d,ell(X,A3(-.455,.78,.11),np.array([.085,.085,.085])),.03)
    V,F=mesh(b,(-.72,-.48,-.32),(.62,1.0,.55),.020,9000);N=vn(V,F);e=sm(1.1,.7,np.linalg.norm((np.abs(V)*[1,1,1]-A3(.085,.625,.205))/[.05,.028,.05],axis=1));C=mx(glint(np.tile(GOLD,(len(V),1)),N),A3(40,60,120),0*e);L=[(V,F,C)]
    for s in(1,-1):v,f=sph(A3(s*.085,.624,.196),.024,12,8);L.append((v,f,np.tile(A3(120,255,255),(len(v),1))));v,f=rod(A3(s*.045,.490,.255),A3(s*.047,.435,.268),.014,.002,8,((0,1),(1,1)));L.append((v,f,A3(248,252,255)))
    L.append(lat([(.0,.80),(.235,.80),(.245,.815),(.225,.84),(.17,.86),(.18,.885),(.12,.91),(.125,.935),(.07,.96),(.05,1.02),(.0,1.14)],(0,0,-.02),(0,1,0),None,40,lambda r,z,a:.010*np.abs(np.cos(a*8))*(r>.1)));L+=gemd((0,.80,.225),(0,.15,1),(0,1,0),.045,.075,A3(50,110,14),A3(150,250,130),.03)
    ax=nz(A3(.12,.95,.30));o=A3(-.455,.78,.13);v,f=rod(o-ax*.16,o+ax*.32,.030,.030,12,((0,1),(1,1)));L.append((v,f,A3(40,34,120)));L.append(lat([(0,.30),(.05,.30),(.085,.40),(.11,.52),(.10,.58),(.04,.62),(0,.63)],o,ax,None,32,lambda r,z,a:.006*np.cos(a*8)));e_,g=frame(ax)[1:]
    for k in(.40,.52):
        for i in range(7):a=2*np.pi*(i+.5*(k>.45))/7;n=e_*np.cos(a)+g*np.sin(a);v,f=rod(o+ax*k+n*.08,o+ax*k+n*.17,.022,.002,8,((0,1),(1,1)));L.append(gl_(v,f))
    return pack(L,{'pl':1})
def dart(): # ลูกดอกขนแดง ปลายเหล็ก
    L=[];v,f=rod(A3(0,0,-.62),A3(0,0,.52),.030,.026,16,((0,1),(.2,1),(.21,1.35),(.23,1.35),(.24,1),(1,1)));L.append((v,f,A3(74,140,196)*(.7+.4*sm(-.5,.8,vn(v,f)[:,1]))[:,None]));v,f=rod(A3(0,0,.48),A3(0,0,.86),.066,.002,4,((0,.35),(.10,1),(1,1)));L.append((v,f,A3(224,216,206)*(.65+.5*sm(-.6,.8,vn(v,f)@nz(A3(-.4,.8,.3))))[:,None]))
    q=np.linspace(.36,.47,26);L.append(lat([(.02,.36)]+[(.036+.005*np.sin((x-.36)*2*np.pi/.018),x) for x in q]+[(.02,.47)],O,Z,A3(44,60,170),16))
    for i in range(3):
        a=2*np.pi*i/3+.5;d=A3(np.cos(a),np.sin(a),0)
        for j in range(9):z=-.60+j*.040;V,F,C=pet(d*.022+A3(0,0,z),nz(np.cross(d,A3(0,0,1))),nz(d-A3(0,0,.55)),.17-.005*j,.034,0.,.0,.05,A3(30,24,150),A3(70,56,245),th=.010,nu=5,nv=6);L.append((V,F,C))
    for s in(1,-1):V,F,C=pet(A3(0,.03*s,.30),nz(A3(1,0,.2)),nz(A3(0,s,-.6)),.20,.055,.1,.1,.2,A3(40,120,50),A3(110,214,130),th=.010);L.append((V,F,C))
    return pack(L,{'pl':1})
_rg=np.random.default_rng(3)
def coin(p,n,r=.075):
    n=nz(A3(*n));return lat([(0,-.011),(r*.93,-.011),(r,-.006),(r,.006),(r*.93,.011),(r*.80,.011),(r*.76,.006),(r*.34,.006),(r*.28,.011),(0,.011)],p,n,None,18)
def coin1():return pack([coin((0,0,0),(0,0,1),.10)],{'pl':1})
def chest(): # หีบสมบัติเปิดฝา ทองล้น
    L=[];W=A3(38,36,104);D=A3(24,22,66)
    for i in range(4):y=.07+i*.115;[L.append(box((0,y,z),(.50,.052,.022),W if i%2 else W*.86)) for z in(.30,-.30)];[L.append(box((x,y,0),(.022,.052,.30),W if i%2 else W*.86)) for x in(.50,-.50)]
    L.append(box((0,.02,0),(.51,.02,.31),D));L.append(box((0,.40,0),(.49,.01,.29),A3(20,80,150)))
    for x in(-.50,-.17,.17,.50):[L.append(box((x,.235,z),(.040,.245,.012),None)) for z in(.330,-.330)]
    for y in(.03,.465):[L.append(box((0,y,z),(.545,.030,.014),None)) for z in(.336,-.336)];[L.append(box((x,y,0),(.014,.030,.345),None)) for x in(.535,-.535)]
    for x in(-.50,.50):
        for y in(.03,.465):
            for z in(.348,):v,f=sph(A3(x,y,z),.032,12,8);L.append(gl_(v,f))
    L+=gemd((0,.40,.350),(0,0,1),(0,1,0),.055,.085,A3(30,14,150),A3(110,90,255),.03);L.append(box((0,.36,.342),(.085,.105,.012),None))
    a0=np.radians(-108);c0=A3(0,.50,-.32);ca,sa=np.cos(a0),np.sin(a0);tf=lambda V:np.c_[V[:,0],c0[1]+(V[:,1])*ca-(V[:,2])*sa,c0[2]+(V[:,1])*sa+(V[:,2])*ca]
    n=13;T_=np.linspace(0,np.pi,n) # ฝาโค้ง
    for i in range(n-1):
        t=(T_[i]+T_[i+1])/2;v,f,c=box((0,0,0),(.51,.018,.33*np.pi/(n-1)/2*1.12),W if i%2 else W*.86);R=np.array([[1,0,0],[0,np.cos(np.pi/2-t),np.sin(np.pi/2-t)],[0,-np.sin(np.pi/2-t),np.cos(np.pi/2-t)]]);v=v@R.T+A3(0,np.sin(t)*.27,.32-np.cos(t)*.32);L.append((tf(v),f,c))
        for x in(-.50,-.17,.17,.50):v,f,c=box((0,0,0),(.040,.016,.33*np.pi/(n-1)/2*1.15),None);v=v@R.T+A3(x,np.sin(t)*.292,.32-np.cos(t)*.342);L.append((tf(v),f,c))
    for x in(-.52,.52):v,f,c=box((x,.09,.32),(.016,.10,.27),W*.8);L.append((tf(v),f,c))
    for i in range(120): # เหรียญกอง
        r=np.sqrt(_rg.uniform());a=_rg.uniform(0,6.28);x,z=np.cos(a)*r*.44,np.sin(a)*r*.25;y=.43+.20*(1-r**1.6)+_rg.uniform(-.01,.02);L.append(coin((x,y,z),(_rg.normal()*.5,1,_rg.normal()*.5),.070))
    for x,z,c in((-.2,.12,(A3(30,14,150),A3(110,90,255))),(.18,.10,(A3(50,110,14),A3(150,250,130))),(.02,.17,(A3(170,60,10),A3(255,200,120)))):L+=gemd((x,.60,z),(0,.6,.8),(0,1,-.6),.050,.065,*c,.045)
    for i in range(12):a=_rg.uniform(-1.4,1.4);L.append(coin((np.sin(a)*.72,.012+.022*(i%3),.18+np.cos(a)*.32),(_rg.normal()*.1,1,_rg.normal()*.1),.075))
    for x,y in((-.42,.46),(.40,.45)):L.append(cord([(x,y,.32),(x+.04,y-.10,.36),(x+.10,y-.14,.37),(x+.17,y-.08,.36),(x+.19,y+.02,.31)],.013,A3(214,234,246),30,k=110))
    return pack(L,{'pl':1})
def wang(): # ปราสาททองหลังคาซ้อนยอดมณฑป
    L=[]
    def roof(x,y,w,h,d,n):
        for i in range(n):
            k=1-i*.26/1.0;ww,yy=w*k,y+i*h*.42;z=d*k
            for s in(1,-1):
                V=np.array([(x-ww,yy,z),(x+ww,yy,z),(x+ww*.55,yy+h*.5,0),(x-ww*.55,yy+h*.5,0)])*[1,1,s];V=np.vstack([V,V-[0,.03,0]]);F=np.array([(0,1,2),(0,2,3),(4,6,5),(4,7,6),(0,4,5),(0,5,1),(1,5,6),(1,6,2),(2,6,7),(2,7,3),(3,7,4),(3,4,0)]);F=F[:,::-1] if trimesh.Trimesh(V,F,process=False).volume<0 else F;L.append((V,F,glint(np.tile(GOLD*(1. if i%2 else .82),(8,1)),vn(V,F))))
                L.append(swirl([(x+s*ww*.98,yy-.01,0),(x+s*ww*1.10,yy+.05,0),(x+s*ww*1.16,yy+.15,0)],.022,.004,12,8))
    for x,w,h,n in((0,.52,.34,3),(-.95,.36,.26,3),(.95,.36,.26,3)):
        L.append(box((x,.30,0),(w*.80,.30,.24),GOLD*.55));L.append(box((x,.02,0),(w*.98,.03,.32),None));L.append(box((x,.59,0),(w*.94,.025,.30),None))
        for i in range(5):
            u=x-w*.76+w*1.52*i/4;v,f=rod(A3(u,.04,.27),A3(u,.58,.27),.030,.026,12,((0,1.4),(.06,1.4),(.09,1),(.88,1),(.92,1.5),(1,1.5)));L.append(gl_(v,f))
            if i<4:L.append(box((u+w*.19,.27,.245),(w*.085,.17,.01),A3(40,60,130)))
        roof(x,.62,w,h,.34,n);L.append(lat([(0,0),(.11,0),(.12,.03),(.085,.06),(.09,.09),(.06,.12),(.064,.15),(.038,.20),(.020,.30),(.006,.46),(0,.54)],(x,.62+h*1.10,0),(0,1,0),None,28,lambda r,z,a:.006*np.cos(a*8)*(r>.03)))
    for s in(1,-1):L.append(box((s*.60,.22,-.02),(.20,.20,.16),GOLD*.5));roof(s*.60,.43,.22,.16,.24,2)
    return pack(L,{'pl':1})
def wave(): # คลื่นยักษ์ม้วนตัว ฟองเล็บ + ใบหน้าอสูรน้ำ
    PF=[(-1.15,-.05),(-.98,.45),(-.72,1.05),(-.38,1.62),(.05,1.98),(.48,2.04),(.80,1.84),(.92,1.52),(.86,1.36),(.70,1.52),(.40,1.62),(.10,1.42),(-.08,1.02),(-.08,.55),(.12,.20),(.55,-.05)]
    C=spl([(z,y*.80) for z,y in PF],110,False);nx=72;xs=np.linspace(-1.95,1.95,nx);V=[];Cc=[];DB=A3(120,52,8);MB=A3(196,120,20);LB=A3(236,214,110);WH=A3(255,252,246);S=np.linspace(0,1,110)
    for i,x in enumerate(xs):
        k=.60+.40*np.cos(np.clip(x*.80,-1.5,1.5))**1.0+.03*np.sin(x*5);tw=.10*np.sin(x*2.3)
        for j,(z,y) in enumerate(C):
            cr=np.exp(-((S[j]-.50)/.10)**2);f=.10*cr*np.sin(x*9+1.5*np.sin(x*3));V.append((x,y*k+f*.4,(z*(.6+.4*k)+tw*max(0,y)*.5+f)));st=.5+.5*np.sin(S[j]*4+x*13+2*np.sin(x*4+S[j]*9));q=sm(.0,1.9,y);c=mx(DB,MB,q);c=mx(c,LB,np.clip(sm(.72,.98,st)*(.35+.6*q)+.25*sm(.8,1.,.5+.5*np.sin(S[j]*40+3*np.sin(x*3))),0,.9));w=np.clip(np.exp(-((S[j]-.485)/.055)**2)*(.75+.5*np.sin(x*11+S[j]*30)),0,1);Cc.append(mx(c,WH,max(w,.8*sm(.95,1.,st)*q)))
    F=[]
    for i in range(nx-1):
        for j in range(109):a,b,c,d=i*110+j,i*110+j+1,(i+1)*110+j,(i+1)*110+j+1;F+=[(a,b,c),(b,d,c)]
    V=np.array(V);F=np.array(F);nn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);i0=30*2*109//109;Nn=vn(V,F);F=F if Nn[(nx//2)*110+20][2]<0 or Nn[(nx//2)*110+20][1]>0 else F[:,::-1];Cc=np.array(Cc);L=[]
    band=(F.min(1)%110)//10 # แยกแถบสีกันสีเพี้ยน
    for b in np.unique(band):f=F[band==b];u=np.unique(f);m=np.full(len(V),-1);m[u]=np.arange(len(u));L.append((V[u],m[f],Cc[u]))
    R=np.random.default_rng(6)
    for i in range(240): # ฟองคลื่น
        x=R.uniform(-1.9,1.9);k=.60+.40*np.cos(np.clip(x*.80,-1.5,1.5));j=int(np.clip(R.normal(55,6),38,70));z,y=C[j];r=R.uniform(.012,.030+.022*(i%5==0));v,f=sph(A3(x,y*k+R.uniform(-.02,.08),z*(.6+.4*k)+R.uniform(-.02,.10)),r,9,6);L.append((v,f,mx(LB,WH,sm(-.6,.4,vn(v,f)[:,1]))))
    for i in range(22): # เล็บฟอง
        x=-1.75+3.5*i/21;k=.60+.40*np.cos(np.clip(x*.80,-1.5,1.5));z,y=C[56];p=A3(x,y*k,z*(.6+.4*k));q=1+.4*np.sin(i*2.1);L.append(swirl([p,p+A3(.03,.02,.14*q),p+A3(.02*np.sin(i),-.08*q,.24*q),p+A3(0,-.20*q,.22*q)],.050,.006,14,8,c=WH*.98))
    h=A3(0,1.80,.30)
    def hd(X):
        X=(X-h)/1.;Y=ab(X);d=ell(X,A3(0,.10,.10),np.array([.40,.46,.40]));d=smin(d,ell(X,A3(0,-.17,.26),np.array([.27,.18,.24])),.10);d=smin(d,cone(Y,A3(.05,.17,.49),A3(.30,.31,.34),.060,.035),.05);d=smin(d,ell(X,A3(0,.02,.52),np.array([.075,.075,.09])),.05);d=smax(d,-ell(Y,A3(.155,.115,.50),np.array([.095,.050,.10])),.02);d=smax(d,-ell(X,A3(0,-.18,.52),np.array([.16,.075,.14])),.025)
        for P,r in(([(.0,.5,.15),(.35,.66,.05),(.55,.38,.12)],.13),([(.30,.35,.05),(.62,.30,.05),(.66,-.05,.18)],.12),([(.35,.05,.0),(.62,-.15,.05),(.55,-.45,.22)],.11),([(.1,.52,.2),(.16,.80,.1),(.34,.82,.16)],.09)):d=smin(d,horn(Y,P,r,.012,n=12),.05)
        return d
    V,F=mesh(hd,(h-[.95,.70,.45]).tolist(),(h+[.95,1.05,.80]).tolist(),.026,9000);N=vn(V,F);a=sm(-.6,.9,N@nz(A3(-.25,.6,.7)));C_=mx(A3(140,84,10),A3(246,226,130),a);L.append((V,F,C_))
    for s in(1,-1):v,f=sph(h+A3(s*.155,.112,.415),.048,14,9);L.append((v,f,np.tile(A3(240,255,190),(len(v),1))));v,f=rod(h+A3(s*.115,-.215,.46),h+A3(s*.135,-.03,.55),.030,.003,9,((0,1),(1,1)));L.append((v,f,WH*.98))
    return pack(L,{'pl':1})
def ship(): # เรือสำเภาน้อย
    L=[];W=A3(40,66,116)
    def hull(X):q=np.c_[X[:,0],X[:,1]-.16*X[:,2]**2*2.2,X[:,2]];d=ell(q,A3(0,.06,0),np.array([.135,.16,.44]));return smax(smax(d,q[:,1]-.10,.012),-ell(q,A3(0,.13,0),np.array([.11,.09,.38])),.01)
    V,F=mesh(hull,(-.2,-.15,-.52),(.2,.34,.52),.013,3200);N=vn(V,F);L.append((V,F,mx(W*.55,W*1.25,(.5+.5*np.sin(V[:,1]*110))*.5+.5*sm(-.5,.8,N[:,1]+.4))))
    for z,h,w in((.12,.62,.24),(-.16,.52,.20)):
        v,f=rod(A3(0,.05,z),A3(0,h+.12,z),.014,.009,10,((0,1),(1,1)));L.append((v,f,W*.8))
        for k in(0,1):
            y0=.18+k*h*.38;g=np.linspace(-1,1,9);t=np.linspace(0,1,7);P=np.array([(u*w*(1-.22*k-.10*q),y0+q*h*.34,z+.075*np.sin(np.pi*q)*(1-u*u*.6)+.02) for q in t for u in g]);P=np.vstack([P,P-[0,0,.008]]);F=[];o=63
            for j in range(6):
                for i in range(8):a=j*9+i;F+=[(a,a+1,a+9),(a+1,a+10,a+9),(a+o,a+9+o,a+1+o),(a+1+o,a+9+o,a+10+o)]
            C_=np.array([A3(196,222,240)*(1-.22*(abs(u)>.9)) for q in t for u in g]*2);L.append((P,np.array(F),C_))
    v,f,c=box((0,.60+.17,.12),(.05,.02,.003),A3(40,36,200));L.append((v+[.05,0,0],f,c));return pack(L,{'pl':1})
W=dict(narai=dict(chak=chak),sukrip=dict(mk=monk),ngo=dict(dart=dart),chang=dict(chest=chest,wang=wang,coin=coin1),suea=dict(wave=wave,ship=ship))
if __name__=='__main__':
    for id_ in sys.argv[1:]:
        pr=json.loads(json.dumps({k:f() for k,f in W[id_].items()},default=float))
        for fn in('../rm/%s_old.js'%id_,'../gt/heroes2/%s.js'%id_):
            s=open(fn).read();i=s.index('{');D,e=json.JSONDecoder().raw_decode(s[i:]);D['props']=pr;open(fn,'w').write(s[:i]+json.dumps(D,separators=(',',':'))+s[i+e:])
        print(id_,len(json.dumps(pr))//1024,'KB')
