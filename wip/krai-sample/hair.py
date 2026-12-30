# ผมเป็นช่อเรียบ ปลายเรียว + ผ้าคาดหัว (พิกัดหน่วยโมเดล)
import numpy as np
from scipy.spatial import cKDTree
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1))
un=lambda a:a/(np.linalg.norm(a,axis=-1,keepdims=True)+1e-9)
class Skull:
    def __init__(s,P,c): s.c=np.array(c,float); d=P-s.c; s.r_=np.linalg.norm(d,axis=1); s.t=cKDTree(un(d))
    def r(s,d): dd,j=s.t.query(un(d),k=10); w=np.exp(-(dd/(dd[...,:1]+.05))**2); return (s.r_[j]*w).sum(-1)/w.sum(-1)
    def at(s,d,h=0): d=un(d); return s.c+d*(s.r(d)+h)[...,None]
    def n(s,d,h=0):
        d=un(d); a=un(np.cross(d,np.array([.31,.2,.93]))); b=np.cross(d,a); e=.12; return un(np.cross(s.at(d+a*e,h)-s.at(d-a*e,h),s.at(d+b*e,h)-s.at(d-b*e,h)))*1.
def lock(path,nrm,w0,th,seed,rings=12,sides=4,tip=.02):
    s=np.linspace(0,1,len(path)); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(path,axis=0),axis=1))]; u=np.linspace(0,1,rings)**.92; P=np.stack([np.interp(u*L[-1],L,path[:,k]) for k in range(3)],1); N=un(np.stack([np.interp(u*L[-1],L,nrm[:,k]) for k in range(3)],1)); T=un(np.gradient(P,axis=0)); B=un(np.cross(T,N)); N=un(np.cross(B,T)); ww=w0*np.minimum(1,.04+u/.3*.96)*(1-u**2.1)+tip; tt=th*np.minimum(1,.1+u/.2*.9)*(1-.95*u**2.5)+tip
    a=np.arange(sides+1)/sides*2*np.pi; ca,sa=np.cos(a),np.sin(a); V=P[:,None]+B[:,None]*(ww[:,None]*ca)[...,None]+N[:,None]*(tt[:,None]*sa)[...,None]; M=un(B[:,None]*(ca/w0)[None,:,None]+N[:,None]*(sa/th)[None,:,None]); uv=np.stack([np.broadcast_to(np.abs(1-2*np.arange(sides+1)/sides),(rings,sides+1)),np.broadcast_to(u[:,None],(rings,sides+1))],-1); k=sides+1; F=[]
    for i in range(rings-1):
        for j in range(sides): p=i*k+j; F+=[[p,p+k,p+1],[p+1,p+k,p+k+1]]
    F=np.array(F); V=V.reshape(-1,3); M=M.reshape(-1,3); g=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]])
    if (g*M[F].sum(1)).sum()<0: F=F[:,::-1]
    return V,M,uv.reshape(-1,2),F
def az(a,e): a,e=np.radians(a),np.radians(e); return np.array([np.sin(a)*np.cos(e),np.sin(e),np.cos(a)*np.cos(e)])   # a=0 หน้า, +x ซ้ายตัวละคร
def build(sk,cfg,seed=5):
    R=np.random.default_rng(seed); O=[]
    def go(a0,e0,flow,n,step,h0,h1,wave,w0,th,flick=0,grav=0):
        d=az(a0,e0); p=sk.at(d[None],h0)[0]; Ps=[p]; Ns=[un(d)]; ph=R.uniform(0,6.28); free=None
        for i in range(1,n+1):
            t=i/n; a,e=flow(a0,e0,t); a+=wave*np.sin(t*5.5+ph)*t**.8; q=az(a,e); h=h0+(h1-h0)*np.sin(min(1,t*1.25)*np.pi)**.8*1.+flick*t**3; p=sk.at(q[None],h)[0]; Ps.append(p); Ns.append(un(q))
        Ps=np.array(Ps); from scipy.ndimage import gaussian_filter1d as G; Ps=G(Ps,1.1,axis=0,mode='nearest'); O.append(lock(Ps,np.array(Ns),w0,th,0))
    # ชั้นบน: จากขวัญแผ่ออก หลายชั้น
    for ring,(e0,cnt,ln,hh) in enumerate(cfg['top']):
        for k in range(cnt):
            a=(k+.5*(ring%2)+R.uniform(-.25,.25))/cnt*360; back=.5-.5*np.cos(np.radians(a)); q_=abs((a+180)%360-180); el=np.interp(q_,cfg['te'][0],cfg['te'][1])+ln[1]-6+R.uniform(-7,7); sw=cfg['swirl']*R.uniform(.6,1.4)*(1 if a<180 else -1)*(1-back*.7)
            go(a,e0+R.uniform(-4,4),lambda a0,e_,t,el=el,sw=sw:(a0+sw*t**1.3,e_+(el-e_)*t),14,0,-3 if ring else 9,hh+R.uniform(-3,5),R.uniform(3,9),R.uniform(*cfg['wtop']),R.uniform(1.,1.5),flick=R.uniform(-1,8))
    # ข้าง/หลังใต้ผ้าคาด
    for lay,(e0,cnt,hh,ex) in enumerate(cfg['low']):
        for k in range(cnt):
            a=cfg['a0']+(k+.5*(lay%2)+R.uniform(-.45,.45))/cnt*(360-2*cfg['a0']); q=abs((a+180)%360-180); el=np.interp(q,cfg['le'][0],cfg['le'][1])+ex+R.uniform(-6,6); s=1 if a<180 else -1; go(a,e0+R.uniform(-2,2),lambda a0,e_,t,el=el,s=s:(a0+s*np.interp(abs((a0+180)%360-180),[50,90,180],[14,8,0])*t**1.4,e_+(el-e_)*t),13,0,-1.,hh+R.uniform(-1,4),R.uniform(3,9),R.uniform(*cfg['wlow']),R.uniform(.9,1.3),flick=R.uniform(2,13))
    for k in range(cfg['wisp']):   # ปอยฟูปลายกระดก ให้ขอบผมไม่เรียบ
        a=R.uniform(-180,180); q_=abs(a); e0=R.uniform(-8,75) if q_>48 else R.uniform(34,75); s=1 if a>0 else -1; e1=max(e0-R.uniform(24,44),np.interp(q_,[0,40,60,100,180],[20,12,-26,-40,-56])); da=R.uniform(-22,22)
        go(a,e0,lambda a0,e_,t,e1=e1,da=da:(a0+da*t**1.4,e_+(e1-e_)*t),13,0,5,np.interp(e0,[-10,20,80],[11,16,18])+R.uniform(0,4),R.uniform(4,10),R.uniform(5.,8.),.8,flick=R.uniform(4,15))
    for a,e0,a1,e1,h,w in cfg['bang']: go(a,e0,lambda a0,e_,t,a1=a1,e1=e1:(a0+(a1-a0)*t**.9,e_+(e1-e_)*t),14,0,8,h,2.,w,3.2,flick=1.5)
    return O
def band(sk,y0,y1,tilt,off,n=96):
    a=np.arange(n)/n*2*np.pi; pf=[(0,-3),(0,1.2),(.07,2.6),(.3,2.9),(.37,2.2),(.44,3.),(.66,3.),(.72,2.3),(.79,2.9),(.94,2.5),(1,1.1),(1,-3)]; vs=[]; ys=np.linspace(0,1,7); rr=[]
    from scipy.ndimage import gaussian_filter1d as G
    for t in ys:
        r=[]
        for q in a:
            y=y0+(y1-y0)*t-tilt*(1-np.cos(q))/2; d=np.array([np.sin(q),0,np.cos(q)]); lo,hi=10.,140.
            rad=70.
            for _ in range(8): p=np.array([sk.c[0]+d[0]*rad,y,sk.c[2]+d[2]*rad]); v=p-sk.c; rn=sk.r(v[None])[0]; rad=np.sqrt(max(rn**2-(y-sk.c[1])**2,25))
            r.append(rad)
        rr.append(G(np.array(r),2.5,mode='wrap'))
    rr=G(np.array(rr),1.2,axis=0,mode='nearest')
    for t,o in pf:
        k=t*6; i=min(5,int(k)); r=rr[i]*(1-k+i)+rr[i+1]*(k-i)+o+off(a); y=y0+(y1-y0)*t-tilt*(1-np.cos(a))/2; vs.append(np.c_[sk.c[0]+np.sin(a)*r,y,sk.c[2]+np.cos(a)*r])
    v=np.vstack(vs); f=[]
    for i in range(len(pf)-1):
        for j in range(n): p,q=i*n+j,i*n+(j+1)%n; f+=[[p,q,p+n],[q,q+n,p+n]]
    return v,np.array(f)
