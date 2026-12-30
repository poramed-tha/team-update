# หัวทศกัณฐ์ 10 หัว: ผิวเรียบสมมาตร + ใบหน้าจากภาพสีหน้าตรงในชีต
from fk import *
from skimage.measure import marching_cubes
from scipy.interpolate import RBFInterpolator as RBF
S_=7.6;A,B_,C_=21.5,23.,20.;PN=3.
LM={ # จุดบนหน้า (หน่วยหัว) → พิกเซลภาพ
'calm':[(-10.5,0,147,191),(10.5,0,306,193),(-10.5,3,147,170),(10.5,3,306,172),(0,-6,236,234),(0,-10.8,236,272),(-10,-11,155,273),(10,-11,308,277),(0,-21.5,228,350),(-20.5,-9,52,265),(20.5,-9,376,255),(0,9.5,236,119),(-15,13,118,93),(15,13,352,97),(0,20.5,228,35),(-20,11,62,108),(20,11,372,106)],
'smirk':[(-10.5,0,162,193),(10.5,0,315,198),(-10.5,3,162,172),(10.5,3,315,177),(0,-6,250,239),(0,-10.8,248,275),(-11.5,-9.5,154,262),(11.5,-9.5,336,262),(0,-21.5,240,350),(-20.5,-9,58,270),(20.5,-9,389,270),(0,9.5,256,124),(-15,13,132,95),(15,13,372,100),(0,20.5,252,38),(-20,11,75,112),(20,11,392,110)],
'roar':[(-10.8,1.2,143,165),(10.8,1.2,312,164),(-10.8,4,143,144),(10.8,4,312,143),(0,-1.5,241,178),(0,-11.7,231,263),(-12.5,-11.7,134,263),(12.5,-11.7,326,263),(0,-3.6,235,200),(0,-20,232,331),(0,-22.5,230,349),(-20.5,-9,58,250),(20.5,-9,364,250),(0,9.5,243,122),(-15,13,118,92),(15,13,350,94),(0,20.5,232,39),(-20,11,66,108),(20,11,366,104)]}
IM={};TP={}
for k,L in LM.items():
    a=cv2.imread(f'../nf/{k}.png');L=np.array(L,float);IM[k]=cv2.copyMakeBorder(a,30,30,30,30,cv2.BORDER_REPLICATE).astype(np.float32);TP[k]=RBF(L[:,:2],L[:,2:],kernel='thin_plate_spline',smoothing=.4,degree=1)
def smp(k,x,y):
    q=TP[k](np.c_[x,y]);n=len(q);R=4096;H=-(-n//R);g=np.zeros((H*R,2),np.float32);g[:n]=q+30;return cv2.remap(IM[k],g[:,0].reshape(H,R),g[:,1].reshape(H,R),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).reshape(-1,3)[:n]
smin=lambda a,b,k:(lambda h:b*(1-h)+a*h-k*h*(1-h))(np.clip(.5+.5*(b-a)/k,0,1))
def ell(p,c,r):q=(p-np.array(c,float))/np.array(r,float);l=np.linalg.norm(q,axis=-1);return (l-1)*min(r)
def cap(p,a,b,r):a,b=np.array(a,float),np.array(b,float);t=np.clip(((p-a)@(b-a))/((b-a)@(b-a)),0,1);return np.linalg.norm(p-a-t[...,None]*(b-a),axis=-1)-r
def sup(p):q=np.abs(p-[0,-.5,0])/[A,B_,C_];l=(q**PN).sum(-1)**(1/PN);return (l-1)*20
def zs(x,y):return C_*np.clip(1-(np.abs(np.asarray(x,float))/A)**PN-(np.abs(np.asarray(y,float)+.5)/B_)**PN,0,1)**(1/PN)
def skin(kind,nt):
    h=.62;lo=np.array([-31,-27,-23.]);n=np.ceil((np.array([31,25,30.])-lo)/h).astype(int);p=np.stack(np.meshgrid(*[lo[i]+np.arange(n[i])*h for i in range(3)],indexing='ij'),-1);q=p.copy();q[...,0]=np.abs(q[...,0]);d=sup(p);ro=kind=='roar';o=4.3 if ro else 0
    d=smin(d,ell(q,(0,-15,13),(14,8,8.4)),4);d=smin(d,ell(p,(0,-6.2+o,20.2),(4.2,2.9,4.2)),1.8);d=smin(d,ell(q,(3.5,-7+o,19.4),(2.3,1.9,2.4)),1.2)
    d=smin(d,cap(q,(4.5,4+o*.6,19.3),(15.5,8.6+o*.5,14.6),2.1),2.2)
    e=ell(q,(25,-3,-3),(5.2,7.4,2.6));e=smin(e,cap(q,(26,2,-3),(29,8.5,-4),1.0),3);e=np.maximum(e,-ell(q,(26,-2.6,.4),(3.1,5.2,2.2)));d=smin(d,e,1.5)
    if ro:d=np.maximum(d,-ell(p,(0,-11.8,23.5),(11.5,7.6,5.2)))
    v,f,_,_=marching_cubes(d,0.);v=v*h+lo;m=trimesh.Trimesh(v,f,process=True);m.invert() if m.volume<0 else 0;trimesh.smoothing.filter_taubin(m,iterations=8);return simp(np.array(m.vertices),np.array(m.faces),nt)
def grid(P,cl=True): # P [i(รอบ),j,3]
    n,m=P.shape[:2];i,j=np.meshgrid(np.arange(n),np.arange(m-1),indexing='ij');k=(i+1)%n;a,b,c,d=i*m+j,k*m+j,k*m+j+1,i*m+j+1;F=np.vstack([np.c_[a.ravel(),b.ravel(),c.ravel()],np.c_[a.ravel(),c.ravel(),d.ravel()]]);V=P.reshape(-1,3);V,F=weld(V,F);m_=trimesh.Trimesh(V,F,process=False);F=F if m_.volume>0 else F[:,::-1];return V,F
def edge(x,z):
    x=np.abs(x);y=np.interp(x,[0,2,4.5,9,15,19,22],[9.6,10.4,12.3,13.6,13.2,11.8,10.4]);return np.where(z>0,y,np.interp(-z,[0,20],[10.4,9.]))
def crown(n,nb):
    t=np.arange(n)/n*2*np.pi;s,c=np.sin(t),np.cos(t);r=(np.abs(s)**PN+np.abs(c)**PN)**(-1/PN);X=22.3*r*s;Z=20.9*r*c;lo=edge(X,Z);fr=Z>0;hi=21.5+fr*8.5*np.exp(-(X/4.6)**2)+.9*np.maximum(0,np.cos(t*8))*(1-np.exp(-(X/7)**2));pr=[(0,-1.),(0,.5),(.06,1.5),(.16,1.6),(.24,.75),(.5,.95),(.74,.75),(.82,1.4),(.93,1.4),(1,.6),(1,-1.4),(.8,-2.)][:nb]
    P=np.zeros((n,len(pr),3))
    for j,(u,o) in enumerate(pr):k=1+(o+1.3*u*fr*np.exp(-(X/6)**2)+.9*u)/21.;P[:,j]=np.c_[X*k,lo+(hi-lo)*u,Z*k]
    return grid(P)
def lathe(pf,n,sx=1.,sz=1.):
    t=np.arange(n)/n*2*np.pi;return grid(np.array([[(r*np.sin(a)*sx,y,r*np.cos(a)*sz) for r,y in pf] for a in t]))
def tusk(sd,n=10):
    K=np.array([(9.6,-10.2),(12.2,-13.6),(15.6,-13.2),(17.6,-9.2),(17.9,-3.6)]);u=np.linspace(0,4,17);x=np.interp(u,range(5),K[:,0]);y=np.interp(u,range(5),K[:,1])
    for _ in range(2):x[1:-1]=.5*x[1:-1]+.25*(x[2:]+x[:-2]);y[1:-1]=.5*y[1:-1]+.25*(y[2:]+y[:-2])
    z=np.maximum(zs(x,y),C_*.55)+np.interp(u,[0,1,2,3,4],[.6,1.6,1.2,1.2,2.2]);Q=np.c_[x*sd,y,z];r=np.interp(u,[0,.6,1.6,2.8,3.6,4],[.7,2.,2.7,2.1,1.0,.12]);T=nz(np.gradient(Q,axis=0));a=np.arange(n)/n*2*np.pi;e=nz(np.cross(T,[0,0,1.]));g=np.cross(e,T)
    P=np.array([[Q[i]+(e[i]*np.cos(b)+g[i]*np.sin(b)*.8)*r[i] for i in range(len(u))] for b in a]);P=np.concatenate([np.repeat(Q[None,:1],n,0),P,np.repeat(Q[None,-1:],n,0)],1);return grid(P)
SK={k:None for k in LM}
def tone(k):
    if SK[k] is None:x=np.r_[np.full(9,-17.),np.full(9,17.)];y=np.r_[np.linspace(-14,-4,9)]*1.;SK[k]=np.median(smp(k,x,np.r_[y,y]),0)
    return SK[k]
G0,G1,G2=np.array([22,96,196.]),np.array([44,168,244.]),np.array([130,226,255.])
def colf(kind,part,inv,Rm,gain):
    def f(p,n):
        q=inv(p);m=n@Rm;x,y,z=q.T;w=np.ones(len(p))
        if part=='skin':
            b=tone('calm')*gain*(np.interp(y,[-24,-14,0,12],[.72,.95,1.05,.9]))[:,None];xm=-np.abs(x) if kind=='roar' else x;c=smp(kind,np.clip(xm,-19.6,19.6),np.clip(y,-21.8,13.5));gw=np.clip((c[:,1]-np.maximum(c[:,0],c[:,2]))/25,0,1)[:,None];c=c*(gain*(tone('calm')/tone(kind))*gw+1-gw);e=edge(x,z)-.2
            k=sm(20.4,17.6,np.abs(x))*sm(6,11,z)*sm(-23.2,-20.2,y);gold=(c[:,2]>c[:,1]*1.25)&(c[:,1]>c[:,0]*1.5)&(np.abs(x)>16.5);k=np.where(gold,0,k);o=b*(1-k[:,None])+c*k[:,None];ear=sm(21.6,23,np.abs(x))*sm(-1,1,m[:,2]*2+z*.2+.6);o=o*(1-.22*ear*np.exp(-((np.abs(x)-26)/3)**2-((y+2.6)/5)**2))[:,None];return w,o
        if part=='band':
            s=np.arctan2(np.abs(x)/22.3,z/20.9)*21.5;xx=np.where(s<15.5,np.abs(x),0);s_=np.where(s<15.5,0,s-15.5);tw=np.abs((s_%14)-7);xx=np.where(s<15.5,xx,15.5-(7-tw));e0=edge(x,z);e1=edge(xx,np.full(len(x),9.));u=np.clip(y-e0,-.3,9.3)
            c=smp('calm',xx*np.where(x<0,-1,1),np.minimum(e1+u,24.));bad=(c[:,1]>c[:,2]*.95)|(c[:,0]>c[:,2]*.8)|(c.max(1)<70);plain=G0+(G2-G0)*np.clip(.45+.5*m[:,1],0,1)[:,None];k=np.maximum(bad*1.,sm(22.5,24.5,y))*(1-0);k=np.maximum(k,sm(-.1,-.5,m[:,2]*0+(m[:,0]*np.sign(x)+np.abs(m[:,2])*1.)))[:,None];return w,(c*1.04*(1-k)+plain*k).clip(0,255)
        if part=='spire':u=np.clip(.42+.62*m[:,1],0,1);return w,np.where((u<.5)[:,None],G0+(G1-G0)*(u*2)[:,None],G1+(G2-G1)*(u*2-1)[:,None])
    return f
def heads(fig,NB,one,N,ax,dy=0,gain=1.,HD=None):
    SKN={};n0=0
    for i,(kind,X,Y,Z,s,yaw,pit,tip,nt,uv) in enumerate(HD):
        if (kind,nt) not in SKN:SKN[kind,nt]=skin(kind,nt)
        cy,sy,cp,sp=np.cos(yaw),np.sin(yaw),np.cos(pit),np.sin(pit);R=np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@np.array([[1,0,0],[0,cp,-sp],[0,sp,cp]]);O=np.array([X-ax,N-Y-dy,Z],float);T=lambda V,s=s,R=R,O=O:V@R.T*s+O;inv=lambda p,s=s,R=R,O=O:(p-O)@R/s;big=i==0;W=lambda V:one(len(V),'hd',NB);ov=lambda q,kind=kind,inv=inv,R=R:colf(kind,q,inv,R,gain)
        def ad(q,V,F,**k):fig.add(f'{q}{i}',T(V),F,W(V),**k)
        ad('sk',*SKN[kind,nt],uvs=uv,col=(90,140,90),ovr=ov('skin'));ad('bd',*crown(112 if big else 56,12),uvs=uv,col=(40,160,240),ovr=ov('band'))
        t=tip;pf=[(0,21.6),(20.6,20.2),(19.6,23.4),(16,26.6),(12.4,28.2)]
        for a in(range(3) if t>45 else range(1)):
            r0=12.2-a*2.9;y0=28.2+a*5.2;pf+=[(r0+1.2,y0+.2),(r0+1.7,y0+1.5),(r0+.9,y0+2.7),(r0-1.4,y0+3.4),(r0-2.2,y0+5.)]
        r0,y0=pf[-1];pf+=[(r0*1.05,y0+1.2),(r0*.72,y0+(t-y0)*.35),(r0*.36,y0+(t-y0)*.72),(.9,t-1.2),(0,t)];ad('sp',*lathe(pf,40 if big else 22,1,.94),uvs=uv*.6,col=(40,160,240),ovr=ov('spire'))
        V=trimesh.creation.icosphere(subdivisions=2 if big else 1);v=np.array(V.vertices);u=np.abs(v[:,1:2]);v=v*np.array([3.1,4.1,1.6])*np.c_[1-.35*u,np.ones(len(v)),np.ones(len(v))]+[0,20.4,24.4];ad('gm',v,np.array(V.faces),uvs=uv,col=np.array([30,24,215.])*np.clip(.75+.4*np.array(V.vertices)[:,1:2],.5,1.2))
        for sd in(-1,1):
            ad('tk',*tusk(sd,12 if big else 8),uvs=uv*.7,col=(236,244,250))
            V,F=lathe([(0,.9),(1.3,.4),(.8,-1),(2.4,-3),(2.7,-4.6),(1.6,-6.4),(0,-7.2)],10);ad('er',V*[.95,.95,.8]+[sd*24.6,-9.3,-1.6],F,uvs=uv*.6,col=(40,160,240),ovr=ov('spire'))
            V,F=lathe([(0,1.),(2.6,0),(2.5,-3),(1.8,-8),(.9,-12.5),(0,-14.6)],10,1,1);ad('gd',V*[.55,1,1]+[sd*21.6,11.6,9.6],F,uvs=uv*.6,col=(40,160,240),ovr=ov('spire'))
