# ชิ้นส่วนร่วมของตัวมนุษย์/ยักษ์ (หน่วยหัว u: คาง Y=-4 | ลำตัวเป็นเมตร)
import hl
from scipy.interpolate import PchipInterpolator
from hl import *
def setg(**k):
    for a,b in k.items():setattr(hl,a,b);globals()[a]=b
PROF=dict( # โครงหน้าวัดจากชีต (พิกเซลชีต): ครึ่งกว้าง, แนวหน้า, แนวหลัง ตามความสูง Y
 w=[(-5,2),(-3.5,7),(-2,12),(1,17.5),(6,23.4),(11,26.4),(16,27.9),(21,28.6),(30,29.2),(40,29.5),(50,28.6),(60,24),(70,15),(78,6),(84,2)],
 f=[(-5,24),(-3.5,29.5),(-1,33.6),(3,36.4),(6,37.8),(11,39.3),(15,39.9),(23,39.7),(29,40.8),(36,42.2),(45,42.2),(53,39.5),(60,33),(67,24),(75,10),(84,-6)],
 b=[(-5,18),(-3.5,12),(0,-2),(6,-15),(15,-25),(30,-32),(50,-32),(70,-20),(84,-4)])
EYE=[(24.2,28.3),(22,31.3),(18,32.6),(13,31.7),(8.8,28.4),(7.7,25),(9.6,21.6),(14,19.8),(19,20.4),(22.6,23.8)]
def setup(KH=.0049,NB=31,EC=A3(8.,26.8,21.5),ER=16.5,MT=10.7,MW=8.2,MH=4.4,CR=.5,LIFT=.011,JP=A3(0,14,0),HD0=None,prof=PROF,eye=EYE,gz=(15.,26.4),LV=37.,EL=(24.6,.13),TL=((22.5,30.6),(25.2,29.6),(28.2,29.9)),SM=.85):
    setg(EL=EL,TL=np.array(TL,float),KH=KH,NB=NB,NBH=NB,EC=EC,ER=ER,MT=MT,MW=MW,MH=MH,CR=CR,LIFT=LIFT,JP=JP,LV=LV,PRF={k:PchipInterpolator(*np.array(v,float).T) for k,v in prof.items()},EYP=spl(eye,56),GZP=gz,HD0=J['hd']-A3(0,0,4*KH) if HD0 is None else HD0)
    t=np.linspace(0,1,15);x=MW*np.sin(t*np.pi/2)
    h=lambda x:hl.MH*np.clip(1-(x/hl.MW)**2,0,1)**SM;setg(mh=h,MP=np.r_[np.c_[-x[::-1],MT-h(x[::-1])],np.c_[x[1:],MT-h(x[1:])]],JB=NB-5,LN=NB-4,LF=NB-3,GN=NB-2,GF=NB-1,eye2=heye,mouth2=hmouth)
def heye(x,y):x=np.asarray(x,float);return polysd(hl.EYP,x,y),x-hl.GZP[0],y-(hl.EL[0]+hl.EL[1]*x)
def hmouth(x,y):ax=np.abs(x);return polysd(hl.MP,x,y-hl.LIFT*ax*ax)
def loft(X):
    y=np.clip(X[:,1],-5,84);p=hl.PRF;w=p['w'](y);f=p['f'](y);b=p['b'](y);z0=(f*.45+b*.55);z=X[:,2]-z0;dz=np.where(z>0,f-z0,z0-b);return ((np.abs(X[:,0]/w)**2.35+np.abs(z/dz)**2.35)**(1/2.35)-1)*20
def hface0(X): # โครงหน้าตามชีต: หน้าผากกว้าง แก้มอิ่ม คางมน จมูกเล็ก
    Y=ab(X);h=.4;g=loft(Y);G=np.stack([(loft(Y+e)-loft(Y-e))/(2*h) for e in np.eye(3)*h],1);d=g/np.clip(np.linalg.norm(G,axis=1),.35,9);d=smax(d,-3.7-Y[:,1],2.6);d=smax(d,Y[:,1]-82,3.)
    d=smin(d,cone(Y,A3(0,25,37.9),A3(0,16.6,39.8),.8,1.4),3.2);d=smin(d,ell(Y,A3(0,15.5,40.9),np.array([2.5,1.9,2.5])),1.6);d=smin(d,ell(Y,A3(2.0,14.6,39.2),np.array([1.4,1.2,1.8])),1.2)
    y=Y[:,1]-hl.LIFT*np.minimum(Y[:,0],hl.MW)**2;return smin(d,ell(np.c_[Y[:,0],y,Y[:,2]],A3(0,hl.MT-hl.MH-1.2,35.6),np.array([hl.MW*.55,1.3,2.6])),1.6)
def hear(X,c=A3(34.8,23.5,-1.),k=1.32,an=-46.):
    Y=(ab(X)-c)/k;a=np.radians(an);z=Y[:,2]*np.cos(a)+Y[:,0]*np.sin(a);x=Y[:,0]*np.cos(a)-Y[:,2]*np.sin(a);q=np.c_[x,Y[:,1],z];t=np.radians(-14);q=np.c_[q[:,0],q[:,1]*np.cos(t)-q[:,2]*np.sin(t),q[:,1]*np.sin(t)+q[:,2]*np.cos(t)]
    n=3.0-.0*q[:,1];r=np.hypot(q[:,1]/9.2,(q[:,2]+.10*q[:,1])/6.6);d=(r-1)*6.4;d=smax(d,np.abs(q[:,0])-2.3,1.8);d=smax(d,-ell(q,A3(3.4,.6,.4),np.array([3.1,6.3,4.2])),1.2);d=smin(d,ell(q,A3(1.4,-.6,3.0),np.array([1.3,2.2,1.2])),.9);return d*k
def hface(X,f0=None,ear=hear,lip=.15):
    Y=ab(X);EC=hl.EC;d=(f0 or hface0)(X);d=smin(d,ear(X),2.6) if ear else d;e,u,v=hl.eye2(Y[:,0],Y[:,1]);fr=Y[:,2]>EC[2]-3;d=d-.35*np.exp(-((e-1.8)/1.6)**2)*fr;s=np.linalg.norm(Y-EC,axis=1);d=smax(d,-np.maximum(e-.35*np.clip(s-1.2-hl.ER,0,5),EC[2]-2-Y[:,2]),.8)
    m=hl.mouth2(X[:,0],X[:,1]);d=d-lip*np.exp(-((m-.9)/.9)**2)*(Y[:,2]>14);return smax(d,-np.maximum(m-.8*sm(38,30,Y[:,2]),20-X[:,2]),.8)
def browf(P,w,f0=hface0,t=1.05): # คิ้วนูนตามผิวหน้า
    L=spl(P,14,False)
    def f(X):
        Y=ab(X);q=Y[:,:2];d=np.full(len(q),99.)
        for i in range(len(L)-1):a,b=L[i],L[i+1];e=b-a;k=np.clip(((q-a)@e)/(e@e),0,1);z=(i+k)/(len(L)-1);r=w*np.clip((1.02-z)/.55,0,1)**.62*(.90+.10*np.clip(z/.2,0,1));d=np.minimum(d,np.linalg.norm(q-a-k[:,None]*e,axis=1)-r)
        g=f0(X);return smax(smax(g-t,d,.8),np.maximum(-g-2.5,14-X[:,2]),.3)
    return f
def polyl(P,x,y):
    d=np.full(len(x),99.)
    for a,b in zip(P[:-1],P[1:]):e=b-a;k=np.clip(((x-a[0])*e[0]+(y-a[1])*e[1])/(e@e),0,1);d=np.minimum(d,np.hypot(x-a[0]-k*e[0],y-a[1]-k*e[1]))
    return d
def groove(X,amp,k,ap=(0,96,0)): # ร่องเส้นผมกว้าง มน
    a=np.arctan2(X[:,0],np.hypot(ap[1]-X[:,1],.6*(X[:,2]-ap[2])));return amp*(np.sqrt(np.sin(a*k)**2+.30)-.85)
def locks(X,d,L,k=2.5):
    Y=ab(X)
    for P,r,b in L:d=smin(d,horn(Y if b==2 else X*[b,1,1] if b in(-1,) else X,P,r,.4,n=12),k)
    return d
def shoe(X): # รองเท้าปลายมน พื้นหนา
    Y=mir(X);p=Y-np.array([hl.F_[0],0,hl.F_[2]]);f=p@fd;s=p@fs;y=p[:,1];q=np.c_[f,y,s];d=cone(q,A3(-.030,.036,0),A3(.090,.028,-.004),.044,.047);d=smin(d,cone(q,A3(.0,.062,0),A3(.07,.040,-.002),.036,.036),.03);d=smax(d,.012-y,.004)
    o=np.maximum(cone(q*[1,0,1],A3(-.030,0,0),A3(.092,0,-.005),.049,.053),np.maximum(y-.016,-y));return smin(d,o,.004)
def shaft(X):
    Y=mir(X);d=cone(Y,hl.K_,hl.F_+[0,-.01,0],.062,.041);return smin(d,ell(Y,(hl.K_*.62+hl.F_*.38)+[0,0,-.018],np.array([.050,.075,.046])),.03)
shleg=lambda X:smin(shaft(X),shoe(X),.012)
def shell(base,reg,t,r=.004,dp=.012):return lambda X:(lambda b:smax(smax(b-t,reg(X),r),-(b+dp),.002))(base(X))
#CUT
def ctex(base,sh,n=4,bw=62,w=1000,h=420,mc=None,s=175,yb=105,top=.35,side=24,dots=True):
    im=np.zeros((h,w,3),np.uint8);g=tuple(map(float,GOLD));gd=tuple(map(float,GDK));hi=(170,238,255);y=np.linspace(0,1,h)[:,None,None];im[:]=(sh*.8*(1-sm(0,top,y))+base*sm(0,top,y)).clip(0,255)
    hl.FBG=tuple(map(float,base))
    for i in range(n):flame(im,int(w*(i+.5)/n),h-yb,s,tuple(map(float,mc)) if mc is not None else g,1)
    cv2.rectangle(im,(0,h-bw),(w,h),gd,-1);cv2.rectangle(im,(0,h-bw+9),(w,h),g,-1);cv2.line(im,(0,h-bw+16),(w,h-bw+16),hi,5,cv2.LINE_AA)
    if dots:
        for x in range(0,w,40):cv2.circle(im,(x+20,h-24),7,gd,-1,cv2.LINE_AA)
    for x in(0,w-side):cv2.rectangle(im,(x,0),(x+side,h),g,-1)
    return cv2.GaussianBlur(im,(0,0),1.2)
def ptex(base,sh,w=520,h=1000,ys=((390,185),(620,185),(880,225)),b=66,mc=None,cx=None,lat=False):
    im=np.zeros((h,w,3),np.uint8);g=tuple(map(float,GOLD));gd=tuple(map(float,GDK));hi=(170,238,255);k=h//6;im[:]=base;im[:k]=(sh+(base-sh)*np.linspace(0,1,k)[:,None,None])
    if lat:
        for a in range(-h,h,92):
            for z in(1,-1):cv2.line(im,(w//2-w,a+w*z*0+(0 if z>0 else 2*w)),(w//2+w,a+(2*w if z>0 else 0)),tuple(float(x) for x in(sh*.55+GOLD*.45)),7,cv2.LINE_AA)
    hl.FBG=tuple(map(float,base))
    for y,s in ys:
        for c in(cx or [w//2]):flame(im,c,y,s,tuple(map(float,mc)) if mc is not None else g)
    for q,c in((b+10,gd),(b,g)):cv2.rectangle(im,(0,0),(q,h),c,-1);cv2.rectangle(im,(w-q,0),(w,h),c,-1);cv2.rectangle(im,(0,h-q),(w,h),c,-1)
    cv2.line(im,(b-10,0),(b-10,h-b),hi,6);cv2.line(im,(w-b+10,0),(w-b+10,h-b),hi,6)
    for y in range(20,h-60,44):[cv2.circle(im,(x,y),8,gd,-1,cv2.LINE_AA) for x in(b//2-4,w-b//2+4)]
    return cv2.GaussianBlur(im,(0,0),1.2)
def drape(n,x0,x1,y0,y1,tip,zf,ys,b0,par,im,xc=0.,xs=0.,th=.009,nu=28,nv=46,back=True,tk=.9,vp=.8,tc=A3(16,10,40)): # ผ้าทิ้งตัวโซ่หลายข้อ
    V=[];UV=[]
    for s in(1,-1):
        for j in range(nv):
            v=j/(nv-1)
            for i in range(nu):
                u=i/(nu-1)*2-1;w=x0+(x1-x0)*v**vp;ye=y1+(tip-y1)*(1-abs(u))**tk;y=y0+(ye-y0)*v;e=max(0,1-min((1-abs(u))/.08,(1-v)/.035));V.append((xc+xs*v+u*w,y,zf(y,u)+s*(th/2*(1-.65*e))));UV.append(((u+1)/2,v))
    F=[];o=nu*nv
    for j in range(nv-1):
        for i in range(nu-1):a=j*nu+i;b=a+1;c_=a+nu;d_=c_+1;F+=[(a,c_,b),(b,c_,d_),(a+o,b+o,c_+o),(b+o,d_+o,c_+o)]
    E=list(range(nu))+[j*nu+nu-1 for j in range(1,nv)]+[(nv-1)*nu+i for i in range(nu-2,-1,-1)]+[j*nu for j in range(nv-2,0,-1)]
    for a,b in zip(E,E[1:]+E[:1]):F+=[(a,b,a+o),(b,b+o,a+o)]
    V=np.array(V);F=np.array(F);UV=np.array(UV)
    if trimesh.Trimesh(V,F,process=False).volume<0:F=F[:,::-1]
    m=len(ys)-1;W=np.zeros((len(V),hl.NB));W[:,b0]=1
    for i in range(1,m):h=(ys[i-1]-ys[i+1])*.22;q=sm(ys[i]+h,ys[i]-h,V[:,1]);W[:,b0+i]=W[:,b0+i-1]*q;W[:,b0+i-1]*=1-q
    t=sm(ys[0]-.03,ys[0],V[:,1]);W*=(1-t)[:,None];W[:,BI[par]]+=t;lo=np.r_[np.full(o,.45),np.zeros(o)] if back else np.r_[np.zeros(o),np.full(o,.45)];H,Wd=im.shape[:2]
    put(n,V,F,W,emb=.0042,src=(im,np.c_[UV[:,0]*(Wd-1),UV[:,1]*(H-1)]),tint=(lo,tc),uvs=1.0)
    return [BI[par],[[xc+xs*(y0-y)/(y0-tip),y,zf(y,0)] for y in ys],-1 if back else 1,(x0+x1)*.35]
def lathe(n,prof,org,ax,b,seg=40,col=None,post=None,uvs=1.5,unit=True,W=None,mod=None): # กลึงรอบแกน
    ax=nz(A3(*ax));e,g=frame(ax)[1:];pr=np.array(prof,float);V=[];F=[]
    for i in range(seg):
        a=2*np.pi*i/seg;d=np.cos(a)*e+np.sin(a)*g
        for r,h in pr:
            r=r+(mod(r,h,a) if mod else 0);V.append(np.array(org,float)+d*r+ax*h)
    m=len(pr)
    for i in range(seg):
        for j in range(m-1):a,b_,c,d=i*m+j,((i+1)%seg)*m+j,i*m+j+1,((i+1)%seg)*m+j+1;F+=[(a,b_,c),(b_,d,c)]
    V=np.array(V);F=np.array(F)
    if trimesh.Trimesh(V,F,process=False).volume<0:F=F[:,::-1]
    V=M_(V) if unit else V;N=vn(V,F);c=np.tile(GOLD if col is None else col,(len(V),1)).astype(float)
    if mod is not None:pass
    if col is None: # ร่องลึกเข้ม
        k=np.tile(pr[:,0]-np.maximum(np.r_[pr[1:,0],0],np.r_[0,pr[:-1,0]]),seg);c=mx(c,GDK,.75*sm(-.02*pr[:,0].max(),-.08*pr[:,0].max(),k));c=glint(c,N)
    else:c=c*(.72+.28*np.clip(N[:,1]*.5+.6,0,1))[:,None]
    putp(n,V,F,W,b=BI[b] if isinstance(b,str) else b,col=c,uvs=uvs,**({'post':post} if post else {}))
def eyeset(ir0=A3(50,96,156),ir1=A3(8,10,20),glow=A3(84,140,205),R=5.9,lidc=None,skinc=None,k=.8):
    EC,ER=hl.EC,hl.ER
    for s,gb,lb,nm in((-1,hl.GN,hl.LN,'N'),(1,hl.GF,hl.LF,'F')):
        c=EC*[s,1,1];V,F=sph(c,ER,46,26,2.0);dx,dy=hl.GZP[0]-EC[0],hl.GZP[1]-EC[1];g=A3(dx*s,dy,np.sqrt(ER**2-dx*dx-dy*dy))/ER
        def irpost(p,n,C,c=c,g=g,s=s):
            P=U_(p);d=nz(P-c);e1=nz(np.cross([0,1,0],g));e2=np.cross(g,e1);x=d@e1*ER;y=d@e2*ER;x=np.where(d@g>0,x,99);r=np.hypot(x,y*.95);th=np.arctan2(y,x);up=hl.eye2(np.abs(P[:,0]),P[:,1])
            w=mx(A3(252,251,252),A3(190,176,196),.75*sm(3.2,6.2,up[2])+.25*sm(-1.6,0,up[0]));q=mx(ir0,ir1,sm(-4.2,.2,y));q=q*(.92+.08*np.cos(th*26))[:,None];q=mx(q,glow,.6*np.exp(-((y+3.5)/1.3)**2)*sm(.9*R,.6*R,r));q=mx(q,A3(10,8,16),sm(R-1.,R-.25,r));o=mx(w,q,sm(R+.18,R-.18,r));o=mx(o,A3(6,5,10),sm(.60*R,.54*R,np.hypot(x,(y-.4)*.95)))
            o=mx(o,A3(255,255,255),sm(1.45,1.1,np.hypot(x+2.0,y-2.3)));return mx(o,A3(235,235,245),.8*sm(.8,.5,np.hypot(x-2.0,y+2.4)))
        putp('eye'+nm,M_(V),F,b=gb,col=A3(250,248,250),post=irpost,uvs=3.2)
        r=ER+.55;nu,nv=26,14;V=[];hh=[]
        for q,rr in((0,r),(1,r-.4)):
            for j in range(nv):
                for i in range(nu):az=s*.50+(i/(nu-1)*2-1)*.98;el=-.52+(j/(nv-1))*1.10;V.append(c+rr*A3(np.sin(az)*np.cos(el),np.sin(el),np.cos(az)*np.cos(el)));hh.append((az,el))
        F=[];o=nu*nv
        for j in range(nv-1):
            for i in range(nu-1):a=j*nu+i;b=a+1;d=a+nu;e=d+1;F+=[(a,b,d),(b,e,d),(a+o,d+o,b+o),(b+o,d+o,e+o)]
        for i in range(nu-1):F+=[(i,i+o,i+1),(i+1,i+o,i+1+o)]
        V=np.array(V);e=np.array(hh)[:,1];cc=mx(lidc,skinc,sm(-.3,.4,e));cc=mx(cc,LINE,sm(-.40,-.45,e));up=np.radians(78);R_=np.array([[1,0,0],[0,np.cos(up),np.sin(up)],[0,-np.sin(up),np.cos(up)]]);putp('lid'+nm,M_((V-c)@R_.T+c),F,b=lb,col=cc,uvs=1.6)
def facep(SK,SD,lipc,f0=hface0,blush=None,extra=None,wing=1.):
    def f(p,n,C):
        P=U_(p);x=np.abs(P[:,0]);y=P[:,1];z=P[:,2];fr=sm(6,13,z);e,u,v=hl.eye2(x,y);s=(C/np.maximum(SK,1)).clip(0,1.1);mm=hl.mouth2(P[:,0],y)
        put=lambda C,c,m:(lambda m:C*(1-m)+c*s*m)(np.clip(m,0,1)[:,None])
        if blush is not None:C=put(C,blush,fr*.34*np.exp(-((x-21)/6)**2-((y-13)/4.5)**2));C=put(C,blush,.30*np.exp(-((x)/3.2)**2-((y-14.6)/2.)**2)*sm(37,40,z));C=put(C,blush,.5*sm(35,38,x)*sm(12,8,np.abs(y-23))*sm(-14,-2,z))
        if extra:C=extra(P,n,C,put)
        C=put(C,lipc,fr*.65*sm(1.7,.7,mm)*sm(hl.MW+.8,hl.MW-1.4,x));sf=np.linalg.norm(np.c_[x,y,z]-hl.EC,axis=1)-hl.ER;C=put(C,SD*1.15,fr*.45*sm(6,1.5,e)*sm(1,3,v)) # เงาหลังตา
        tl=polyl(hl.TL,x,y);lsh=np.maximum(sm(2.75,2.15,e)*sm(-.6,.9,v+.10*(x-15)),sm(1.35,.8,tl+np.clip(x-hl.TL[1][0],0,9)*.25));C=mx(C,LINE,fr*wing*lsh.clip(0,1)*(z>10));C=mx(C,SD*.55,fr*.75*sm(.75,.15,e)*sm(.4,-1.2,v));C=mx(C,LINE,fr*sm(.1,-.3,e)*sm(-1,.5,v))
        inn=(mm<1.2)*sm(-.6,-1.6,f0(P))*(z>14);return mx(C,A3(34,16,74),inn)
    return f
def mouthbits(tw=6.4,ty=None,tz=35.4,fang=()):
    MT,MH=hl.MT,hl.MH;V,F=sph(A3(0,0,0),1.,24,12);V=V*[tw,1.15,1.7];V[:,2]-=.07*V[:,0]**2;putp('teethU',M_(V+A3(0,MT-.7,tz)),F,col=A3(248,250,252),uvs=1.)
    V,F=sph(A3(0,0,0),1.,24,14);V=V*[tw*.8,1.5,5.];W=np.zeros((len(V),hl.NBH));W[:,hl.JB]=.9;W[:,HB]=.1;putp('tongue',M_(V+A3(0,MT-MH+.9,tz-4.)),F,W,col=A3(112,100,226),uvs=1.)
def rings(k=1.): # กำไลต้นแขน ข้อมือ
    c=S_+du*.128;putring('armlet',c,du,.0605*k,.0615*k,.021,.0095,bone('a'),12)
def bracer(k=1.): # สนับข้อมือบาน 3 ชั้น
    for s,q in((1,'N'),(-1,'F')):
        o=H_-dw*.045;ax=dw
        pr=[(.040,-.052),(.0590,-.052),(.0625,-.047),(.0625,-.040),(.0585,-.036),(.0560,-.031),(.0560,.012),(.0585,.017),(.0640,.021),(.0650,.028),(.0610,.033),(.0655,.044),(.060,.045),(.040,.036)]
        gp_=lambda p,n,C,o=o*[s,1,1],ax=ax*[s,1,1]:carve(p,C,o,ax,-.031*k,.012*k,9)
        lathe('bracer'+q,[(r*k,h*k) for r,h in pr],o*[s,1,1],ax*[s,1,1],'e'+q,seg=54,unit=False,post=gp_,mod=lambda r,h,a:.0055*(h>.036*k)*(r>.05*k)*np.cos(a*9)+0.)
def carve(p,C,o,ax,h0,h1,n,k=1.): # สลักพุ่มข้าวบิณฑ์รอบวง
    ax=nz(ax);e,g=frame(ax)[1:];q=p-o;h=q@ax;a=np.arctan2(q@g,q@e);z=(h-(h0+h1)/2)/(h1-h0)*2;t=(a/(2*np.pi)*n)%1-.5;s=C.max(1,keepdims=True)/250.;m=(np.abs(z)<1.02);d=np.abs(t)*2.15+np.abs(z)*.95+.18*np.cos(z*np.pi)*0
    C=mx(C,GDK*.62*s,.95*np.exp(-((d-.80)/.10)**2)*m);C=mx(C,GDK*.62*s,.85*np.exp(-((d-.42)/.07)**2)*m);C=mx(C,GHI*s,.7*sm(.34,.2,d)*m);d2=np.abs(np.abs(t)-.5)*2.15+np.abs(np.abs(z)-1)*.95;return mx(C,GDK*.62*s,.8*np.exp(-((d2-.40)/.09)**2)*m)
def quiver(c,ax,L,r,col,n=6,arr=True):
    ax=nz(A3(*ax));c=A3(*c);lathe('quiv',[(0,-L/2),(r*.86,-L/2),(r*.90,-L/2+.004),(r,L/2),(r*.8,L/2),(r*.8,L/2-.03),(0,L/2-.03)],c,ax,'ch',seg=30,col=col,unit=False)
    for k,h in(('qa',-L/2+.018),('qb',L/2-.022)):
        rr=r*(.90+.10*(h+L/2)/L);lathe(k,[(rr*.95,-.024),(rr*1.12,-.024),(rr*1.16,-.018),(rr*1.10,-.013),(rr*1.10,.013),(rr*1.16,.018),(rr*1.12,.024),(rr*.95,.024)],c+ax*h,ax,'ch',seg=34,unit=False)
    e,g=frame(ax)[1:];V=[];F=[];C=[];m=0
    for i in range(n):
        a=2*np.pi*i/(n-1);o=c+(e*np.cos(a)+g*np.sin(a))*r*.52*(i<n-1);l=L/2+.105+.02*((i*7)%3);v,f=rod(o,o+ax*l,0.0052,.0052,8,((0,1),(1,1)));V.append(v);F.append(f+m);m+=len(v);C.append(np.tile(A3(40,70,120),(len(v),1)))
        for q in range(2):
            t=a+q*np.pi/2;d=e*np.cos(t)+g*np.sin(t);b=np.cross(d,ax);P=[(-1,0),(-1.1,.060),(-.6,.080),(.6,.080),(1.1,.060),(1,0)];v=np.array([o+ax*(l-.088+h)+d*x*.017+b*z*.0028 for z in(-1,1) for x,h in P]);f=[(0,1,2),(0,2,3),(0,3,4),(0,4,5)];f=f+[(a_+6,c_+6,b_+6) for a_,b_,c_ in f];v=np.vstack([v]);V.append(v);F.append(np.array(f)+m);m+=len(v);C.append(np.tile(A3(150,215,245),(len(v),1)))
    V=np.vstack(V);F=np.vstack(F);putp('arrows',V,F,b=BI['ch'],col=np.vstack(C),uvs=1.)
def buildhero(id_,CH,SM,rest=1.0,inst=(),out=None,old=None,shift=None,pr=None,extra=None,warp=None):
    U=1.66/220;s=open('../rm/%s_old.js'%id_).read();i=s.index('{');D,_=json.JSONDecoder().raw_decode(s[i:]);fig=Fig({},1);NB=hl.NB
    for p in hl.Q+hl.P:
        k=dict(p['k']);f=k.get('post')
        if f:k['post']=(lambda f:lambda a,n,C:f(a*U,n,C))(f)
        if k.get('ht'):k['ht']=(lambda f:lambda a:f(a*U)/U)(k['ht'])
        if 'uvs' not in k:k['uvs']=1.
        W=p['W'];fig.add(p['name'],p['V']/U,p['F'],np.pad(W,((0,0),(0,NB-W.shape[1]))),**k)
    print(sorted([(len(p['F']),p['n']) for p in fig.P])[::-1][:22],sum(len(p['F']) for p in fig.P));fig.bake(2048);names=[q['n'] for q in fig.P]
    for nm,(f,e) in SM.items():
        k=np.where(fig.pid==names.index(nm))[0];g=grad(f,fig.v[k]*U,e);o=fig.nm[k];a=np.clip((np.einsum('ij,ij->i',g,o)-.4)/.25,0,1)[:,None];fig.nm[k]=nz(g*a+o*(1-a))
    for ns,TS in inst: # สำเนาชิ้นเดิมหลายตำแหน่ง ใช้ภาพผิวร่วมกัน
        m=np.isin(fig.pid,[names.index(n) for n in ns]);ix=np.where(m)[0];mp=np.full(len(m),-1);mp[ix]=np.arange(len(ix));mf=m[fig.f].all(1);f0=mp[fig.f[mf]];v0,n0,u0,w0,p0=fig.v[ix]*U,fig.nm[ix],fig.uv[ix],fig.w[ix],fig.pid[ix];ke=~m;mk=np.cumsum(ke)-1
        VV,NN,UU,WW,PP,FF=[fig.v[ke]],[fig.nm[ke]],[fig.uv[ke]],[fig.w[ke]],[fig.pid[ke]],[mk[fig.f[~mf]]];o=ke.sum()
        for R3,k_,c_,t_ in TS:VV.append(((v0-c_)*k_@R3.T+t_)/U);NN.append(n0@R3.T);UU.append(u0);WW.append(w0);PP.append(p0);FF.append(f0+o);o+=len(ix)
        fig.v,fig.nm,fig.uv,fig.w,fig.pid,fig.f=np.vstack(VV),np.vstack(NN),np.vstack(UU),np.vstack(WW),np.concatenate(PP),np.vstack(FF);print('inst',len(fig.v),len(fig.f))
    G=warp or (lambda X,W:X) # ปรับสัดส่วนทั้งตัวหลังอบภาพผิว (ลายผ้าไม่เพี้ยน)
    if warp:
        X=fig.v*U;w_=fig.w;e_=1e-4;Jm=np.stack([(G(X+np.eye(3)[i]*e_,w_)-G(X-np.eye(3)[i]*e_,w_))/(2*e_) for i in range(3)],2);fig.nm=nz(np.einsum('nji,nj->ni',np.linalg.inv(Jm),fig.nm));fig.v=G(X,w_)/U
    g1=lambda k,p:G(np.array(p,float)[None],np.eye(NB)[[hl.BI[k]]])[0]
    fig.CH=[[a,np.array([g1('hips',q)/U for q in p]).tolist(),sd,hw/U] for a,p,sd,hw in CH];fig.J={k:(g1(k,p) if k in hl.BI else p)/U for k,p in J.items()}
    rig=dict(b=[g1('hd',M_(hl.JP)).tolist()]+[g1('hd',M_(hl.EC*[s,1,1])).tolist() for s in(-1,1)]*2,up=78.,cl=float(np.degrees(np.arctan2(hl.MH-.1,hl.LV)))*1.05,r=rest)
    fig.save(id_,U,dict(e=[[9,9,1,1],[9,9,1,1]],m=[9,9,1,1],s=[1,1,1],l=[1,1,1],c=8,z=9,pr=pr or D['fc']['pr']),extra=dict(**({'props':D['props']} if 'props' in D else {}),wpn=D.get('wpn'),gp=D.get('gp'),rig=rig,**(extra or {})))
