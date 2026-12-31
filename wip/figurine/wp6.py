# อาวุธชุดสี่: คทาพระนารายณ์ กระบองสุครีพ ปืนเป่าลูกดอก ไม้เท้าฤๅษี พัดขุนช้าง
from wp5 import *
lt=lambda V,F,c,k=.35:(V,F,np.asarray(c)*(.68+k*sm(-.6,.8,vn(V,F)@nz(A3(-.4,.7,.4))))[:,None])
def kata(): # คทาทองกลีบบัว อัญมณีน้ำเงิน
    L=[];BL=A3(120,46,24);h=np.linspace(-.20,.42,46);L.append(lat([(0,-.20)]+[(.0165+.0017*np.sin(q*2*np.pi/.02),q) for q in h]+[(0,.42)],O,Z,BL,20))
    for q in(-.19,.0,.14,.28,.41):L.append(rg_(q,.0180,.009))
    L.append(lat([(0,-.285),(.005,-.28),(.014,-.258),(.011,-.246),(.024,-.234),(.029,-.218),(.022,-.205),(0,-.20)],O,Z,None,26,lambda r,z,a:.0018*np.cos(a*8)*(r>.013)))
    hd=[(.014,.42),(.040,.425),(.048,.437),(.040,.450),(.034,.462),(.058,.482),(.082,.520),(.092,.570),(.086,.620),(.066,.660),(.044,.684),(.050,.694),(.050,.704),(.036,.714),(.028,.735),(.034,.748),(.024,.770),(.012,.800),(.004,.835),(0,.845)]
    zz=np.array([p[1] for p in hd]);rr=np.array([p[0] for p in hd]);q=np.r_[np.linspace(.42,.70,46),np.linspace(.705,.845,24)];L.append(lat([(float(np.interp(z,zz,rr)),float(z)) for z in q],O,Z,None,64,lambda r,z,a:(.0085*(np.abs(np.cos(a*4))**.7-.55))*sm(.47,.51,z)*sm(.67,.63,z)))
    for i in range(8):
        a=2*np.pi*(i+.5)/8;n=A3(np.cos(a),np.sin(a),0);L+=gemd(n*.090+A3(0,0,.570),n,(0,0,1),.013,.026,A3(140,40,10),A3(255,190,110),.011) if i%2 else []
        L.append(swirl([n*.050+A3(0,0,.462),n*.082+A3(0,0,.478),n*.108+A3(0,0,.512),n*.100+A3(0,0,.536)],.0080,.0018,18,9));L.append(swirl([n*.046+A3(0,0,.684),n*.070+A3(0,0,.690),n*.084+A3(0,0,.714),n*.074+A3(0,0,.736)],.0062,.0015,16,8))
    return pack(L,{'pl':1})
def club(): # กระบองทองหนามใหญ่
    L=[];RDc=A3(40,34,120);h=np.linspace(-.20,.26,60);L.append(lat([(0,-.20)]+[(.0190+.0022*np.sin(q*2*np.pi/.0175),q) for q in h]+[(0,.26)],O,Z,RDc,20,lambda r,z,a:.0016*np.cos(a*2+z*170)*(r>.01)))
    for q in(-.195,.12,.255):L.append(rg_(q,.0205,.011))
    L.append(lat([(0,-.27),(.012,-.268),(.030,-.250),(.034,-.232),(.028,-.214),(.020,-.205),(0,-.20)],O,Z,None,28,lambda r,z,a:.0024*np.cos(a*6)*(r>.018)))
    zz=np.array([.26,.27,.31,.40,.55,.68,.76,.80,.825]);rr=np.array([.03,.046,.056,.068,.092,.108,.104,.078,.030]);ring=[.30,.47,.64,.775]
    def md(r,z,a):return sum(.0085*np.exp(-((z-q)/.0085)**2) for q in ring)-.0035*sm(.985,1.,np.abs(np.cos(a*4)))
    q=np.linspace(.26,.825,80);L.append(lat([(0,.26)]+[(float(np.interp(z,zz,rr)),float(z)) for z in q]+[(0,.832)],O,Z,None,64,md))
    for k,z in enumerate((.385,.555,.71)):
        r=float(np.interp(z,zz,rr))
        for i in range(8):
            a=2*np.pi*(i+.5*(k%2))/8;n=A3(np.cos(a),np.sin(a),0);p=n*r+A3(0,0,z)
            if (i+k)%4==1:L+=gemd(p+n*.002,n,(0,0,1),.013+.003*k,.022+.004*k,A3(50,110,14),A3(150,250,130),.011);continue
            v,f=rod(p-n*.012,p+n*(.040+.012*k),.017+.003*k,.0012,14,((0,1.3),(.22,1.25),(.24,1),(1,1)));L.append((v,f,glint(np.tile(GOLD,(len(v),1)),vn(v,f))))
    v,f=rod(A3(0,0,.82),A3(0,0,.915),.030,.0015,16,((0,1.3),(.18,1.25),(.20,1),(1,1)));L.append((v,f,glint(np.tile(GOLD,(len(v),1)),vn(v,f))));return pack(L,{'pl':1})
def blow(): # ปืนเป่าลูกดอกไม้ไผ่
    L=[];BB=A3(74,140,196);z=np.linspace(-.42,.62,150);nd=np.arange(-.36,.62,.140);r=.0205+.0016*z;rr=r+sum(.0034*np.exp(-((z-q)/.0045)**2)-.0016*np.exp(-((z-q-.010)/.006)**2) for q in nd)
    V,F,_=lat([(.012,-.36),(.012,-.42)]+[(a,b) for a,b in zip(rr,z)]+[(.0145,.62),(.0135,.54)],O,Z,BB,26);N=vn(V,F);k=np.zeros(len(V))+sum(np.exp(-((V[:,2]-q)/.007)**2) for q in nd);inn=np.hypot(V[:,0],V[:,1])<.0155;C=mx(BB*(.66+.42*sm(-.6,.8,N[:,1]*.7+N[:,0]*.3+.1))[:,None],A3(40,84,130),k*.7);C[inn]=A3(20,34,54);L.append((V,F,C))
    for a,b in((-.10,.02),(.40,.47),(-.40,-.375)):q=np.linspace(a,b,26);L.append(lat([(.012,a)]+[(.0245+.0024*np.sin((x-a)*2*np.pi/.0125),x) for x in q]+[(.012,b)],O,Z,A3(44,38,176),18))
    L.append(cord([(0,-.022,.435),(0,-.046,.44),(0,-.056,.41)],.0045,A3(110,170,214),14))
    for i,(x,d) in enumerate(((-.012,A3(-.35,-.55,-1)),(.012,A3(.35,-.55,-1)),(0,A3(0,-.8,-1)))):V,F,C=pet(A3(x,-.055,.41),nz(A3(0,-1,.3)),nz(d),.100,.022,np.radians(5),-.1,.3,A3(40,30,190) if i<2 else A3(60,150,70),A3(80,70,240) if i<2 else A3(120,210,130),th=.004);L.append((V,F,C))
    return pack(L,{'pl':1})
def rstaff(): # ไม้เท้าไม้บิดเกลียว หัวเถาทองโอบลูกแก้วม่วง
    L=[];W=A3(40,60,104);h=np.linspace(-.80,.56,120);cx=lambda z:A3(.010*np.sin(z*9),.010*np.cos(z*7),0)
    V=[];F=[];K=18
    for i,z in enumerate(h):
        r=.0225+.0035*np.sin(z*13)+(.004 if z>.45 else 0);r*=.62+.38*min(1,(z+.80)/.12)
        for j in range(K):a=2*np.pi*j/K;q=1+.16*np.cos(a*3+z*30);V.append(cx(z)+A3(np.cos(a)*r*q,np.sin(a)*r*q,z))
    for i in range(len(h)-1):
        for j in range(K):a,b,c,d=i*K+j,i*K+(j+1)%K,(i+1)*K+j,(i+1)*K+(j+1)%K;F+=[(a,b,c),(b,d,c)]
    V=np.array(V);F=np.array(F);F=F[:,::-1] if trimesh.Trimesh(V,F,process=False).volume<0 else F;a=np.tile(np.cos(np.arange(K)*2*np.pi/K*3),len(h))*0;ph=np.repeat(h,K)*30+np.tile(np.arange(K)*2*np.pi/K*3,len(h));L.append((V,F,mx(W*.5,W*1.35,(.5+.5*np.cos(ph))*sm(-.9,.5,vn(V,F)[:,1]+.4))))
    for z in(-.79,-.30,.16,.44):L.append(rg_(z,.026 if z>-.7 else .020,.012))
    t=np.linspace(0,1,14);L.append(swirl([(np.cos(q*4*np.pi)*.036,np.sin(q*4*np.pi)*.036,.40+q*.17) for q in t],.0105,.0060,70,10));c=A3(0,0,.755);R=.112
    for s,e in((1,1.05),(-1,.30)):
        g=np.linspace(-.5*np.pi,e*np.pi*.5,12);L.append(swirl([(0,s*.006,.545)]+[c+A3(s*.012*np.sin(3*q),s*np.cos(q)*R,np.sin(q)*R*1.05) for q in g[1:]]+([c+A3(0,-.012,R*1.52)] if s>0 else [c+A3(0,-R*1.24,R*.92)]),.026,.0045,64,16))
        for q0,k in((-.70,1.),(-.05,1.05),(.55,.8)):
            if s<0 and q0>.3:continue
            p=c+A3(0,s*np.cos(q0)*R,np.sin(q0)*R);d=A3(0,s*np.cos(q0),np.sin(q0));tg=A3(0,-s*np.sin(q0),np.cos(q0));L.append(swirl([p-tg*.018,p+d*.026*k+tg*.012,p+d*.050*k+tg*.050*k,p+d*.030*k+tg*.078*k],.0115*k,.0022,20,9))
    for s in(1,-1):L.append(swirl([(s*.012,0,.55),(s*.052,0,.60),(s*.066,0,.66),(s*.050,0,.715)],.0125,.004,22,10))
    v,f=mesh(lambda X:ell(X,c,np.array([.066]*3)),(c-.075).tolist(),(c+.075).tolist(),.0064,2600);d=nz(v-c);sw=.5+.5*np.sin(d[:,1]*7+3*np.sin(d[:,2]*4+d[:,0]*3));C=mx(A3(170,40,84),A3(255,176,206),sm(-.8,.8,d@nz(A3(.2,.5,.8)))*.6+.4*sw);C=mx(C,A3(255,250,255),sm(.86,.97,np.maximum(d@nz(A3(.7,.4,.6)),d@nz(A3(-.7,.4,.6)))));L.append((v,f,C))
    L.append(cord([(0,-.060,.555),(0,-.092,.548),(0,-.100,.50)],.0045,A3(60,150,220),14));v,f=sph(A3(0,-.100,.487),.014,12,8);L.append((v,f,glint(np.tile(GOLD,(len(v),1)),vn(v,f))));v,f=sph(A3(0,-.100,.464),.011,12,8);L.append(lt(v,f,A3(40,40,200)));L+=tassel((0,-.100,.445),A3(48,36,170),.095,.015,16,d=A3(0,0,-1));return pack(L,{'pl':1})
def fan(): # พัดด้ามจิ้วกระดาษเขียนลาย ขอบทอง
    L=[];n=16;A=np.radians(np.linspace(-68,68,n*2+1));PP=A3(188,220,240);r0,r1=.115,.345;at=lambda a,r,x=0.:A3(x,np.sin(a)*r,np.cos(a)*r-.02)
    for i in range(2*n):
        a,b=A[i],A[i+1];xa,xb=(.0065*(1 if i%2 else -1),.0065*(-1 if i%2 else 1))
        for (ra,rb,c) in((r0,r0+.010,A3(60,160,220)),(r0+.010,r1-.020,PP),(r1-.020,r1,A3(60,160,220))):
            v=np.array([at(a,ra,xa),at(b,ra,xb),at(b,rb,xb),at(a,rb,xa)]);t=A3(.0014,0,0);V=np.vstack([v+t,v-t]);F=np.array([(0,1,2),(0,2,3),(4,6,5),(4,7,6),(0,4,5),(0,5,1),(1,5,6),(1,6,2),(2,6,7),(2,7,3),(3,7,4),(3,4,0)]);F=F[:,::-1] if trimesh.Trimesh(V,F,process=False).volume<0 else F;k=1.05 if i%2 else .86;L.append((V,F,c*k))
    for i in range(0,2*n+1,2): # ซี่ไม้
        a=A[i];w=.010 if i in(0,2*n) else .0055;e=r1+.004 if i in(0,2*n) else r0+.02;q=at(a,.0);d=nz(at(a,1.)-q);s=np.cross(d,A3(1,0,0));V=[];
        for x in(-.0045,.0045):
            for r,k in((-.035,1.),(e,1.15)):V+=[q+d*r-s*w*k+A3(x,0,0),q+d*r+s*w*k+A3(x,0,0)]
        V=np.array(V);F=np.array([(0,2,1),(1,2,3),(4,5,6),(5,7,6),(0,1,4),(1,5,4),(2,6,3),(3,6,7),(0,4,2),(2,4,6),(1,3,5),(3,7,5)]);F=F[:,::-1] if trimesh.Trimesh(V,F,process=False).volume<0 else F;L.append((V,F,A3(40,70,120)*(1.15 if i in(0,2*n) else .95)))
    for sx in(1,-1): # ภาพเขียน: เรือนยอด ภูเขา เมฆ ลายนูน
        X=sx*.0105
        def plate(P,c,t=.0022):
            P=np.array(P);m=len(P);ct=P.mean(0);V=np.array([(X+sx*t,y,z) for y,z in P]+[(X-sx*.004,y,z) for y,z in P]+[(X+sx*t,*ct)]);F=[(2*m,i,(i+1)%m) for i in range(m)]+[(i,i+m,(i+1)%m) for i in range(m)]+[((i+1)%m,i+m,(i+1)%m+m) for i in range(m)];F=np.array(F);nr=np.cross(V[F[0,1]]-V[F[0,0]],V[F[0,2]]-V[F[0,0]])[0]*sx;F=F if nr>0 else F[:,::-1];L.append((V,F,np.asarray(c)))
        INK=A3(70,92,120);TN=A3(120,160,196)
        for y,z,k in((-.12,.165,1.),(.125,.170,.9),(-.065,.20,.8),(.07,.205,.85)):plate([(y-.040*k,z),(y-.018*k,z+.030*k),(y-.004*k,z+.052*k),(y+.012*k,z+.030*k),(y+.040*k,z)],TN)
        for k,(w,z,h) in enumerate(((.060,.155,.020),(.046,.181,.018),(.032,.205,.016))):plate([(-w,z),(w,z),(w*.72,z+h),(-w*.72,z+h)],INK);plate([(-w*.62,z+h),(w*.62,z+h),(w*.62,z+h+.008),(-w*.62,z+h+.008)],A3(60,150,210))
        plate([(-.016,.228),(.016,.228),(.004,.262),(0,.290),(-.004,.262)],INK)
        for y,z in((-.15,.225),(.16,.235),(-.10,.275),(.105,.28)):
            for dy,r in((-.014,.009),(0,.013),(.014,.009)):plate([(y+dy+np.cos(q)*r,z+np.sin(q)*r*.8) for q in np.linspace(0,2*np.pi,13)[:-1]],A3(150,190,222),.0018)
    L.append(lat([(0,-.012),(.010,-.010),(.012,0),(.010,.010),(0,.012)],(0,0,-.02),(1,0,0),None,20));L.append(cord([(0,0,-.052),(0,-.010,-.075),(0,-.006,-.10)],.0042,A3(40,36,170),14));L+=tassel((0,-.006,-.112),A3(48,36,180),.075,.012,14,d=A3(0,0,-1));return pack(L,{'pl':1})
W5=dict(narai=kata,sukrip=club,ngo=blow,ruesi=rstaff,chang=fan)
if __name__=='__main__':
    for h,f in W5.items():
        if len(sys.argv)>1 and h not in sys.argv[1:]:continue
        w=json.loads(json.dumps(f(),default=float))
        for fn in('../rm/%s_old.js'%h,'../gt/heroes2/%s.js'%h):
            if not os.path.exists(fn):continue
            s=open(fn).read();i=s.index('{');D,e=json.JSONDecoder().raw_decode(s[i:]);D['wpn']=w;open(fn,'w').write(s[:i]+json.dumps(D,separators=(',',':'))+s[i+e:])
        print(h,len(json.dumps(w))//1024,'KB')
