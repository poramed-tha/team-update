# ชุดร่วมของ 6 ตัวใหม่: แขนเสริม ผ้านุ่งกว้าง มงกุฎชฎา หูปีกทอง จี้ เข็มขัด
import human as H;from human import *;from male import *
def xarmf(r,e,w,k=.80):
    r,e,w=A3(*r),A3(*e),A3(*w);u=nz(w-e)
    def f(X):
        d=cone(X,r,e,.056*k,.0465*k);d=smin(d,ell(X,r*.55+e*.45+[0,.006,0],np.array([.075,.050,.048])*k),.03);g=cone(X,e,w+u*.012,.0445*k,.0325*k);g=smin(g,cone(X,e+u*.03,e+u*.08,.047*k,.042*k),.03);return smin(d,g,.02)
    return f
def skirtf(rx=(.150,.172,.186,.200,.232),rz=(.122,.142,.150,.160,.190),y0=.160,y1=.672,n=9,amp=.0050,z0=.012): # ผ้านุ่ง/จีวรยาวทรงกว้าง จีบมน
    k=[0,.12,.3,.6,1]
    def f(X):
        y=np.clip(X[:,1],y0-.04,y1+.03);t=np.clip((y1-y)/(y1-y0),0,1);a,b=np.interp(t,k,rx),np.interp(t,k,rz);x=X[:,0];z=X[:,2]-z0;th=np.arctan2(x/a,z/b);r=((np.abs(x)/a)**2.2+(np.abs(z)/b)**2.2)**(1/2.2);d=(r-1)*np.minimum(a,b)*1.05-amp*sm(.58,.32,y)*np.cos(th*n);return smax(smax(d,X[:,1]-y1,.010),y0-X[:,1],.007)
    return f
#CUT
dia=lambda w,t,b:[(0,t),(.6,t*.86),(w*.52,t*.30),(w,0),(w*.52,-b*.42),(.5,-b*.93),(0,-b),(-.5,-b*.93),(-w*.52,-b*.42),(-w,0),(-w*.52,t*.30),(-.6,t*.86)]
lot=[(-3.6,-3),(0,-3.6),(3.6,-3),(4.0,1.4),(2.2,5.4),(0,9.4),(-2.2,5.4),(-4.0,1.4)]
wing=[(0,-4),(5,-3.4),(9,0),(11.0,5.5),(12.2,11),(7.8,8.2),(5.6,4.4),(1.8,2.2)]
def star(n,r0,r1,w=1.,p=1.3):t=np.linspace(0,2*np.pi,n*8,endpoint=False)+np.pi/2;r=r0+(r1-r0)*np.abs(np.cos((t-np.pi/2)*n/2))**p;return np.c_[np.cos(t)*r*w,np.sin(t)*r]
def brooch(n,c,nr,R,b=None,wf=None,k=8,gem=.42,up=(0,1,0)):
    nr=nz(A3(*nr));c=A3(*c);kw=dict(wf=wf) if wf else dict(b=BI[b]);plaque(n+'a',star(k,R*.72,R),c,nr,up,R*.16+.6,R*.12+.5,both=False,sp=False,nt=1500 if R>8 else 700,**kw);plaque(n+'b',star(k,R*.50,R*.74),c+nr*(R*.14+.3),nr,up,R*.15+.6,R*.10+.5,both=False,sp=False,nt=1100 if R>8 else 500,gemr=(0,0,R*gem,R*gem*1.15),**kw)
gm=lambda V,F,k=1.:glint(np.tile(GOLD*k,(len(V),1)),vn(V,F))
def brim(y=51.,k=1.,kb=1.30,kf=1.12,n=15,fk=1.,gems=True): # กระบังหน้าทอง
    CA,CX=A3(0,y,-4.),nz(A3(0,1,-.12))
    lathe('brim',[(33*k,-4.4),(40.4*k,-4.4),(42.4*k,-3),(42.4*k,-.6),(40.8*k,.8),(40.2*k,2.4),(40.6*k,9.6),(42.2*k,10.6),(42.2*k,13),(40*k,14.2),(34*k,14.2)],CA,CX,'hd',seg=76,uvs=1.5,post=lambda p,n_,C:carve(p,C,M_(CA),CX,2.2*hl.KH,9.8*hl.KH,18))
    q=hl.Q[-1]['V'];z=M_(CA)[2];d=q[:,2]-z;q[:,2]=d*np.where(d<0,kb,kf)+z;zs=lambda a:np.cos(a)*((40.7*kf if np.cos(a)>0 else 40.7*kb)*k)-4
    for i in range(n):an=(i+1)*2*np.pi/(n+1);j=1.65 if i%2 else 1.25;g=1.+.35*max(0,np.cos(an));plaque('crl%d'%i,[(a*j,b*j*g) for a,b in lot],A3(np.sin(an)*38.4*k,y+15.4-.12*(zs(an)+4),zs(an)*.985),(np.sin(an),.12,np.cos(an)),(0,1,0),2.6,1.7,curv=.012,nt=560,both=False,holes=((0,.3*j,1.7*j),))
    zf=40.7*kf*k-4+1.6
    if gems:plaque('gemF2',dia(17*fk,33*fk,20*fk),A3(0,y+10,zf),(0,.12,1),(0,1,0),3.0,2.0,both=False,curv=.014,nt=2800);plaque('gemF',dia(11.4*fk,20*fk,14.*fk),A3(0,y+10,zf+3.2),(0,.12,1),(0,1,0),3.2,2.1,both=False,gemr=(0,0,6.8*fk,10.*fk),curv=.014);plaque('wing',[(a*1.35,b*1.4) for a,b in wing],A3(12.5,y+7.5,zf-2.2),(.36,.12,1),(0,1,0),2.6,1.8,curv=.012,nt=1500)
    zb=-40.7*kb*k-4-1.6;plaque('gemB2',dia(11,15,13),A3(0,y+5,zb),(0,.1,-1),(0,1,0),2.6,1.8,both=False,curv=.012);plaque('gemB',dia(6.5,9,8),A3(0,y+5,zb-2.2),(0,.1,-1),(0,1,0),2.6,1.8,both=False,gemr=(0,0,3.6,4.8),curv=.012)
def chedi(TA=(0,84,-9),k=1.,h=1.): # ยอดชฎาหลายชั้น
    TA=A3(*TA);TX=nz(A3(0,1,-.17));pr=[(0,-3),(26.4,-3),(28.4,-1.4),(28.4,2.2),(26.4,3.8),(24.6,5.2),(24.0,8.6),(25.2,9.8),(25.2,12.6),(22.4,14.4),(19.8,16.2),(19.2,19.4),(20.4,20.6),(20.4,23.2),(17.4,25),(15.2,27),(14.6,30),(15.8,31.2),(15.8,33.6),(12.8,35.4),(10.8,37.6),(10.2,40.4),(11.2,41.6),(11.2,43.8),(8.4,45.6),(6.4,49.6),(7.4,50.8),(7.4,52.8),(4.8,55),(3.2,62),(1.6,70),(.2,76)]
    lathe('chedi',[(r*k,z*h) for r,z in pr],TA,TX,'hd',seg=66,uvs=1.4,mod=lambda r,z,a:(.8*np.abs(np.cos(a*9)) if 5<z/h<9 or 16<z/h<20 or 27<z/h<30.5 or 37<z/h<41 else 0),post=lambda p,n,C:carve(p,C,M_(TA),TX,-1.4*hl.KH,2.4*hl.KH,18))
    for i in range(12):an=(i+.5)*2*np.pi/12;ex=A3(np.sin(an),0,np.cos(an));plaque('ctl%d'%i,[(a*.95*k,b*1.05*k) for a,b in lot],TA+TX*3.+(ex-TX*(ex@TX))*27.6*k,ex,TX,2.2,1.4,curv=.012,nt=300,both=False)
wA=[(-8,-9),(-9,2),(-6,12),(-1,20),(7,29),(17,38),(29,49),(25.5,35),(23,25),(20,15),(16,6),(10,-3),(3,-9),(-3,-12)]
def wingear(p=(40.,24.5,-1),n=(.70,.02,.70),k=.92):p=A3(*p);n=A3(*n);plaque('wgA',[(x*k,y*k) for x,y in wA],p,n,(0,1,0),3.8,2.8,curv=.004,nt=3400,holes=((0,2,4.6),(9*k,17*k,3.4*k)),sp=False);plaque('wgB',[(x*.56*k,y*.67*k+1) for x,y in wA],p+n*2.6,n,(0,1,0),3.4,2.2,curv=.004,nt=1500,sp=False)
def earg(c=(37.6,2.4,1.),k=1.,gem=True):
    for s,q in((1,'F'),(-1,'N')):
        o=A3(*c)*[s,1,1];gblob([(tuple(o+[0,6.2*k,0]),2.1*k),(tuple(o+[0,-8.8*k,0]),1.4*k)],n='erb'+q);plaque('erd'+q,[(0,5.6*k),(3.6*k,0),(0,-6.6*k),(-3.6*k,0)],o,(s*.75,0,.66),(0,1,0),2.7,1.5,both=False,sp=False,nt=700,gemr=(0,-.2,1.9*k,2.8*k) if gem else None)
def pzf(f):zz=np.linspace(.02,.40,380);return lambda y,x=0.:zz[np.where(f(np.c_[zz*0+x,zz*0+y,zz])<.004)[0][-1]]/.005+.6
def bjewel(n,c,nr,k,gem,wf,both=False):c=A3(*c);nr=A3(*nr);plaque(n+'2',dia(15*k,14*k,17*k),c,nr,(0,1,0),2.8,1.9,both=both,wf=wf,curv=.008);plaque(n,dia(9.4*k,9*k,10.6*k),c+nz(nr)*2.4,nr,(0,1,0),3.,1.9,both=both,gemr=(0,.2,5.2*k*gem,6.2*k*gem),wf=wf)
def buckle(BZ,y=135.6,k=1.):plaque('bk2',dia(24*k,19*k,21*k),A3(0,y,BZ),(0,.02,1),(0,1,0),3.4,2.3,both=False,curv=.010,nt=2800,wf=bw);plaque('bkw',[(a*1.05*k,b*1.0*k) for a,b in wing],A3(14*k,y-.6,BZ-2.4),(.40,.0,1),(0,1,0),2.4,1.7,wf=bw,nt=1200);plaque('bk',dia(15*k,13.4*k,14*k),A3(0,y,BZ+3.),(0,.02,1),(0,1,0),3.6,2.2,both=False,gemr=(0,0,8.*k,8.4*k),curv=.010,wf=bw)
def fl(c,cs,n,h=620,s=190):return ctex(c,cs,n=n,bw=66,h=h,dots=True,s=s,side=44)
def zfr(a=.166,b=.078):return lambda y,u:bz+a+b*sm(.64,.46,y)-.012*u*u
def fch(zf,y0=.65,y1=.205):return [0,[[0,y0,zf(y0,0)],[0,(y0+y1)/2+.012,zf((y0+y1)/2+.012,0)],[0,y1,zf(y1,0)]],1,.07]
def xarm(M,SK,SD,r,e,w,k=.80,par='ch'): # แขนเสริม + กำไล
    for s,q in((1,'N'),(-1,'F')):
        V,F=M['xa'];V,F=(V,F) if s>0 else (V*[-1,1,1],F[:,::-1]);N=vn(V,F);wt=lambda V:B(len(V),**{'ch':.88,'c'+q:.12});a=.62+.38*sm(-.14,-.24,V[:,0]*s);put('xa'+q,V,F,wt(V),col=mx(SD,SK,a*sm(-1.1,.4,N[:,1]+.4)),uvs=1.)
        R,E,W_=A3(*r),A3(*e),A3(*w);u=nz(W_-E)
        for n,o,ax,pr in(('xb',W_-u*.040,u,[(.030,-.056),(.0500,-.056),(.0535,-.050),(.0535,-.043),(.0485,-.038),(.0470,.018),(.0490,.024),(.0525,.030),(.0525,.037),(.0470,.041),(.030,.041)]),('xr',R*.38+E*.62,E-R,[(.035,-.022),(.0590,-.022),(.0620,-.015),(.0580,-.009),(.0580,.009),(.0620,.015),(.0590,.022),(.035,.022)])):
            o=o*[s,1,1];ax=ax*[s,1,1];lathe(n+q,[(a*k*1.04,h*k) for a,h in pr],o,ax,'ch',seg=40,unit=False,uvs=1.3,post=lambda p,n_,C,o=o,ax=ax,h=(-.036*k,.016*k) if n=='xb' else (-.009*k,.009*k):carve(p,C,o,ax,*h,7));hl.Q[-1]['W']=wt(hl.Q[-1]['V'])
def under(lo,hi,mu=.075,mv=.84): # ตัดผืนล่างส่วนที่ผืนบนคลุมมิดออก กันทะลุทุกท่า
    t0,t1,L,y0,a0,b0,tip=hl.PETS[hi];e=[p for p in hl.P if p['name']==lo][0];V,F=e['V'],e['F'];c=(t0+t1)/2;an=(np.degrees(np.arctan2(V[:,0]/a0,(V[:,2]-bz)/b0))-c+180)%360-180+c;u=(an-t0)/(t1-t0)
    k=1-np.abs((u-tip)/np.where(u<tip,tip,1-tip)).clip(0,1)**1.7;h=(u>mu)&(u<1-mu)&(V[:,1]>y0-L*(.30+.70*k)*mv);f=~h[F].all(1);print('under',lo,hi,(~f).sum(),len(F));F=F[f]
    q=np.unique(F);m=np.full(len(V),-1);m[q]=np.arange(len(q));N=len(V);e['V'],e['W'],e['F']=V[q],e['W'][q],m[F];g=lambda x:x[q] if isinstance(x,np.ndarray) and x.ndim and len(x)==N else x
    for a,b in list(e['k'].items()):e['k'][a]=tuple(map(g,b)) if isinstance(b,tuple) else g(b)
__all__=['under','xarmf','skirtf','dia','lot','wing','star','brooch','gm','brim','chedi','wingear','earg','pzf','bjewel','buckle','fl','zfr','fch','xarm']
