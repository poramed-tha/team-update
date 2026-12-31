# อาวุธประจำตัวชุดสอง ปั้นนูนจริง: ดาบฟ้าฟื้น | บัวหลวง | พวงมาลัย → ฝังลง rm/<id>_old.js
import sys;sys.path.insert(0,'../rm')
import human as H;from human import *;from p4 import *
def pack(L,ex): # สีรายจุด → แถบไล่สีต่อชิ้น (ไม่มีสีเพี้ยนระหว่างช่อง)
    K={};U=[]
    for V,F,C in L:
        C=np.broadcast_to(np.asarray(C,float),(len(V),3)).clip(0,255);m=C.mean(0);d=C-m;u=np.linalg.svd(d,full_matrices=False)[2][0] if np.abs(d).max()>1 else A3(1,1,1)/3**.5
        u=u*(1 if u.sum()>=0 else -1);t=d@u;k=(tuple((m/10).round()),tuple((u*4).round()),round(t.min()/12),round(t.max()/12))
        if k not in K:
            lo,hi=t.min()-1,t.max()+1;q=np.linspace(lo,hi,32);w=np.exp(-((q[:,None]-t[None])/max((hi-lo)/24,1))**2)+1e-9;K[k]=(len(K),lo,hi,(w@C)/w.sum(1,keepdims=True))
        i,lo,hi,_=K[k];U.append(np.c_[(1+30*((t-lo)/(hi-lo)).clip(0,1)+.5)/32,np.full(len(V),i+.5)])
    V,F,_=cat([(a,b,np.broadcast_to(np.asarray(c,float),(len(a),3))) for a,b,c in L]);n=len(K);T=np.zeros((n*4,32,3),np.uint8)
    for i,_,_,r in K.values():T[i*4:i*4+4]=r.clip(0,255)[None]
    UV=np.vstack(U);UV[:,1]/=n;T=cv2.resize(T,(128,n*4),interpolation=cv2.INTER_LINEAR);d=wpack(V,F,UV,T,ex);print(len(V),len(F),n);return d
def lat(pr,o,ax,c,seg=28,mod=None): # กลึงรอบแกน (เมตร)
    ax,e,g=frame(nz(A3(*ax)));V=[];F=[];m=len(pr)
    for i in range(seg):
        a=2*np.pi*i/seg;d=np.cos(a)*e+np.sin(a)*g
        for r,h in pr:V.append(A3(*o)+d*(r+(mod(r,h,a) if mod else 0))+ax*h)
    for i in range(seg):
        for j in range(m-1):a,b,p,q=i*m+j,((i+1)%seg)*m+j,i*m+j+1,((i+1)%seg)*m+j+1;F+=[(a,b,p),(b,q,p)]
    V=np.array(V);F=np.array(F);F=F[:,::-1] if trimesh.Trimesh(V,F,process=False).volume<0 else F;N=vn(V,F);return V,F,(glint(np.tile(GOLD,(len(V),1)),N) if c is None else np.asarray(c)*(.72+.34*sm(-.6,.8,N[:,2]*.2+N@nz(A3(.5,.6,0))))[:,None])
def sdfm(f,lo,hi,st,n):V,F=mesh(f,lo,hi,st,n);return V,F,glint(np.tile(GOLD,(len(V),1)),vn(V,F))
def faafuen():
    L=[];n=46;t=np.linspace(0,1,n);cy=lambda t:.000+.150*t**2.1;wd=lambda t:(.030+.014*np.sin(np.pi*t**1.4))*np.where(t<.80,1,np.sqrt(np.clip(1-((t-.80)/.2)**2,0,1)));Z0,LL=.115,.80
    pr=[(-1,.0),(-.72,.62),(-.40,.95),(-.26,.60),(.10,.55),(.24,.92),(.55,1.),(1,.85)];V=[];C=[];K=len(pr);BL=A3(255,206,132);BD=A3(222,136,70);ED=A3(255,250,236)
    for i in range(n): # คม(-y) หลังดาบ(+y)
        w=max(wd(t[i]),.0012);z=Z0+LL*t[i];y0=-cy(t[i])
        for s in(1,-1):
            for u,h in pr:V.append((s*.0068*h*(1-.45*t[i])*min(1,w/.02),y0+u*w,z));C.append(ED if u<-.8 else mx(ED,BL,.55) if u<-.6 else BL if u<-.3 or u>.2 else BD)
    F=[]
    for i in range(n-1):
        for s in(0,1):
            for j in range(K-1):a=i*2*K+s*K+j;b=a+1;c=a+2*K;d=c+1;F+=[(a,b,c),(b,d,c)] if s==0 else [(a,c,b),(b,c,d)]
        a=i*2*K;b=a+K;c=a+2*K;d=b+2*K;F+=[(a,c,b),(b,c,d)];a+=K-1;b+=K-1;c+=K-1;d+=K-1;F+=[(a,b,c),(b,d,c)]
    V=np.array(V);F=np.array(F);F=F[:,::-1] if trimesh.Trimesh(V,F,process=False).volume<0 else F;L.append((V,F,np.array(C)))
    def guard(X): # กระบังทองรูปปีก
        Y=np.c_[np.abs(X[:,0]),X[:,1:]];q=np.c_[X[:,0],X[:,1],X[:,2]-.098];d=ell(q,A3(0,0,0),np.array([.019,.046,.016]));d=smin(d,cone(q,A3(0,.030,.0),A3(0,.066,.022),.013,.007),.010);d=smin(d,cone(q,A3(0,-.030,.0),A3(0,-.062,-.016),.013,.007),.010);d=smin(d,ell(q,A3(0,0,.020),np.array([.014,.026,.020])),.008);a=np.arctan2(q[:,1],q[:,2]);return d-.0016*np.cos(a*8)*sm(.0,.02,np.abs(q[:,1]))
    L.append(sdfm(guard,(-.03,-.085,.06),(.03,.085,.15),.0032,2400))
    NV,BR,MR=A3(92,50,34),A3(44,62,98),A3(50,30,150);h=np.linspace(-.135,.085,45);L.append(lat([(.0,-.135)]+[(.0150+.0022*np.sin((z+.135)*2*np.pi/.0275),z) for z in h]+[(0,.085)],(0,0,0),(0,0,1),NV,20,lambda r,z,a:.0022*np.cos(a*2+z*230)*(r>.01)))
    for z in(-.128,.080,-.030):L.append(lat([(.012,z-.006),(.0195,z-.006),(.0215,z-.002),(.0215,z+.002),(.0195,z+.006),(.012,z+.006)],(0,0,0),(0,0,1),None,24))
    L.append(lat([(0,-.182),(.004,-.180),(.009,-.172),(.007,-.166),(.016,-.160),(.023,-.150),(.023,-.142),(.017,-.134),(0,-.134)],(0,0,0),(0,0,1),None,26,lambda r,z,a:.0016*np.cos(a*8)*(r>.014)))
    Q=spl([(0,.020,-.150),(0,.040,-.165),(0,.052,-.200),(0,.046,-.235)],14,False)
    for a,b in zip(Q[:-1],Q[1:]):v,f=rod(a,b,.0045,.0045,8,((0,1),(1,1)));L.append((v,f,MR))
    p=Q[-1];L.append(lat([(0,.016),(.010,.014),(.014,.006),(.010,-.002),(.012,-.006),(0,-.006)],p,(0,-.1,1),None,16))
    for i in range(14):
        a=2*np.pi*i/14;r=.008 if i%2 else .004;o=p+A3(np.cos(a)*r,np.sin(a)*r,-.004);v,f=rod(o,o+A3(np.cos(a)*r*1.3,np.sin(a)*r*1.3,-.070),.0032,.0022,6,((0,1),(1,1)));L.append((v,f,MR*(.8+.4*(i%3)/2)))
    return pack(L,{'pl':1})
def lotus():
    L=[];GR=A3(74,150,84);Q=spl([(0,.0,-.30),(0,.012,-.15),(0,0,0),(0,-.006,.09),(0,0,.155)],22,False)
    for a,b in zip(Q[:-1],Q[1:]):v,f=rod(a,b,.0082,.0082,10,((0,1),(1,1)));L.append((v,f,GR*(.7+.45*sm(-.6,.6,vn(v,f)[:,1]))[:,None]))
    for i in range(5):a=2*np.pi*i/5;L.append(pet(A3(0,0,.150),A3(0,0,1),A3(np.cos(a),np.sin(a),0),.085,.026,np.radians(22),.2,.25,GR*.8,A3(120,196,140),th=.004))
    V,F,C=lotusF((0,0,.162),(0,0,1),.150);L.append((V,F,C));L.append(lat([(0,-.002),(.022,0),(.030,.020),(.034,.034),(.030,.038),(0,.038)],(0,0,.172),(0,0,1),A3(90,196,210),20))
    c=A3(0,.0,-.12);V,F,C=cat([pet(c,A3(0,.3,1),A3(0,1,0),.105,.050,np.radians(28),.15,.35,GR*.75,GR*1.15,th=.005,nu=9,nv=10)]);L.append((V,F,C));return pack(L,{'pl':1})
def malai(): # พวงมาลัยมะลิ อุบะจำปาชมพู ถือเป็นอาวุธ
    L=[];R=.092;c=A3(0,0,.125);r=.024;W1=A3(250,254,255)
    for i in range(30):
        a=2*np.pi*i/30;o=c+A3(0,np.sin(a)*R,-np.cos(a)*R);tg=A3(0,np.cos(a),np.sin(a));nr=A3(0,np.sin(a),-np.cos(a))
        for j in range(8):
            b=2*np.pi*(j+.5*(i%2))/8;d=np.cos(b)*nr+np.sin(b)*A3(1,0,0);pk=j in(0,) ;L.append(bud(o+d*r*.35,nz(d+tg*.75),.026,.0092,A3(206,240,226),W1 if (i%5) else A3(170,110,244),6,4))
    for z,k in((-.090,1),(.090,0)):
        o=c+A3(0,0,z*1.02);L.append(lat([(.020,-.010),(.031,-.010),(.034,-.004),(.034,.004),(.031,.010),(.020,.010)],o,(0,1,0) ,None,22));
    V,F,C=uba((0,0,0),.21,.0165,3,6);V=np.c_[V[:,0],V[:,2],-V[:,1]];F=F;L.append((V+A3(0,0,.225),F,C))
    for s in(1,-1):
        V,F,C=flower((s*.024,0,.215),(s*1.,0,.25),[(5,.040,.020,14,.16,.2,0),(5,.028,.015,42,.1,.3,.5)],(.008,A3(60,190,244)),th=.003);L.append((V,F,C))
    for s in(1,-1): # โบทอง
        Q=spl([(0,0,.036),(s*.010,-.020,-.02),(s*.016,-.026,-.075),(s*.010,-.040,-.13)],12,False)
        for a,b in zip(Q[:-1],Q[1:]):v,f=rod(a,b,.0060,.0060,7,((0,1),(1,1)));L.append((v*[1,1,1],f,GOLD*(.8+.25*sm(-.4,.8,vn(v,f)[:,1]))[:,None]))
    return pack(L,{'pl':1})
for h,f in ({} if __name__!='__main__' else dict(phaen=faafuen,sida=lotus,wan=malai)).items():
    if len(sys.argv)>1 and h not in sys.argv[1:]:continue
    w=json.loads(json.dumps(f(),default=float))
    for fn in('../rm/%s_old.js'%h,'../gt/heroes2/%s.js'%h):
        if not os.path.exists(fn):continue
        s=open(fn).read();i=s.index('{');D,e=json.JSONDecoder().raw_decode(s[i:]);D['wpn']=w;open(fn,'w').write(s[:i]+json.dumps(D,separators=(',',':'))+s[i+e:])
    print(h,len(json.dumps(w))//1024,'KB')
