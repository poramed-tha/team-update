# ลำตัวพระลักษมณ์: เติมไหล่/หลังให้มน ปิดสนิท
from bf import *
from scipy import ndimage as N
from skimage.measure import marching_cubes
c=gl.L;c.AX=691;c.SX=1112;c.BX=1539;h=.6
TL=[(250,-21),(262,-25),(272,-29),(281,-32),(291,-35.5),(300,-39)];TR=[(250,21),(262,24.5),(272,29),(281,31.5),(291,34),(300,37)]
d=np.load('../rm/lfullw.npz');V,F=d['v'],d['f'];F=F[((c.FY-V[:,1])[F]>205).all(1)];u=np.unique(F);r_=np.zeros(len(V),int);r_[u]=np.arange(len(u));V,F=V[u],r_[F];Q=np.vstack([V,V[F].mean(1),(V[F[:,0]]+V[F[:,1]])/2,(V[F[:,1]]+V[F[:,2]])/2,(V[F[:,2]]+V[F[:,0]])/2])
lo=V.min(0)-6;n=np.ceil((V.max(0)+6-lo)/h).astype(int);I=np.round((Q-lo)/h).astype(int);S=np.zeros(n,bool);S[tuple(I.T)]=1
S=N.binary_dilation(S);S[:,-12:-8]=1;l,k=N.label(~S);O=N.binary_erosion(l!=l[0,0,0]);print(n,O.mean())
g=[lo[i]+np.arange(n[i])*h for i in range(3)];X,Yv,Z=np.meshgrid(*g,indexing='ij');Y=c.FY-Yv;P=np.stack([X,Yv,Z],-1).astype(np.float32)
def cap(p,q,r0,r1):
    p,q=np.array(p,np.float32),np.array(q,np.float32);a=q-p;t=np.clip(((P-p)@a)/(a@a),0,1);return np.sqrt(((P-p-t[...,None]*a)**2).sum(-1))-(r0+(r1-r0)*t)
def stack(T,cl=6):
    y=[t[0] for t in T];f=lambda i:np.interp(Y,y,[t[i] for t in T]);x0,hx,z0,hz=f(1),f(2),f(3),f(4);e=(np.sqrt(((X-x0)/hx)**2+((Z-z0)/hz)**2)-1)*np.minimum(hx,hz);return np.maximum.reduce([e,y[0]-Y,Y-y[-1]]),cl
p=lambda x,y,z:(x-c.AX,c.FY-y,z)
sg=lambda s:[cap(p(691+s*21.5,241,-7),p(691+s*37,262,-6),8.6,7.6),cap(p(691+s*37,262,-6),p(691+s*42.5,281,-2),7.6,7),cap(p(691+s*42.5,281,-2),p(691+s*45,291,0),7,8.5)]
arm=np.minimum.reduce(sg(-1)+sg(1));tor,_=stack([(229,0,19,-6,10),(236,0,23,-6,13),(250,0,20,-4,14),(264,0,19.5,-4,14),(276,0,22,-2,16),(290,0,29,-1,19),(305,0,35,-1,21),(322,0,37,-1,22)])
lg=np.minimum(stack([(312,-14,17,-2,17),(332,-17,18,-1,18),(343,-19,14,-2,15),(348,-20,11,-3,13)])[0],stack([(312,14,17,-2,17),(332,17,18,-1,18),(343,19,14,-2,15),(348,20,11,-3,13)])[0])
R=np.minimum.reduce([arm,tor,lg]);X_=np.abs(X);top=228+np.clip((X_-15)/13,0,9)**2*9+np.clip((np.abs(Z+6)-4)/12,0,9)**2*5;top=np.minimum(top,241)
bl_=np.interp(Y,[t[0] for t in TR],[t[1] for t in TR]);arm_=(X_>bl_)&(Y>238)&(Y<308)&(Z>-17)
keep=(arm_|np.where(Y<347,R<np.where(Z<-6,1.6,np.where((X_>21)&(Y<286)&(Z<9),2.5,60)),True))&(Y>top)
O&=keep;O|=((np.minimum(tor,lg)<-np.clip(Z+9,0,99)*.9)|(arm<-1.5))&(Y>top)
bL=np.interp(Y,[t[0] for t in TL],[t[1] for t in TL]);bR=np.interp(Y,[t[0] for t in TR],[t[1] for t in TR]);O&=~((Y>253)&(Y<304)&((np.abs(X-bL)<1.2)|(np.abs(X-bR)<1.2)))
s=N.gaussian_filter(O.astype(np.float32),.9);b=N.gaussian_filter(O.astype(np.float32),2.4);w=N.gaussian_filter(((Z<-6)|(X_>19)&(Y<300)|(Y<233)).astype(np.float32),2);s=s*(1-w)+b*w
v,f,_,_=marching_cubes(s,.5);v=v*h+lo;m=trimesh.Trimesh(v,f,process=True);v,f=np.array(m.vertices),np.array(m.faces)
if m.volume<0:f=f[:,::-1]
l=comp(f,len(v));f=f[l[f[:,0]]==np.bincount(l).argmax()];u=np.unique(f);r=np.zeros(len(v),int);r[u]=np.arange(len(u));v,f=v[u],r[f];print(len(v),trimesh.Trimesh(v,f,process=False).is_watertight);np.savez('../rm/lbcw.npz',v=v,f=f,v0=v)
