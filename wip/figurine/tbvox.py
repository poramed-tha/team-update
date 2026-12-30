# ลำตัวทศกัณฐ์: แปลงเป็นปริมาตร ตัดผ้าคลุม เติมหลัง/แขน/ขาให้ปิดสนิท แล้วสร้างผิวใหม่
from bf import *
from scipy import ndimage as N
from skimage.measure import marching_cubes
c=gl.TT;c.AX=655;c.SX=1100;c.BX=1538;h=.7
TL=[(305.5,-33),(318,-37),(330,-46),(346,-62),(358,-68)];TR=[(305.5,31),(318,36),(330,46),(346,62),(358,68)]
d=np.load('../rm/tbw.npz');V,F=d['v'],d['f'];Q=np.vstack([V,V[F].mean(1),(V[F[:,0]]+V[F[:,1]])/2,(V[F[:,1]]+V[F[:,2]])/2,(V[F[:,2]]+V[F[:,0]])/2])
lo=V.min(0)-6;n=np.ceil((V.max(0)+6-lo)/h).astype(int);I=np.round((Q-lo)/h).astype(int);S=np.zeros(n,bool);S[tuple(I.T)]=1
S=N.binary_dilation(S);l,k=N.label(~S);O=N.binary_erosion(l!=l[0,0,0]);print(n,O.mean())
g=[lo[i]+np.arange(n[i])*h for i in range(3)];X,Yv,Z=np.meshgrid(*g,indexing='ij');Y=c.FY-Yv;P=np.stack([X,Yv,Z],-1).astype(np.float32)
def cap(p,q,r0,r1):
    p,q=np.array(p,np.float32),np.array(q,np.float32);a=q-p;t=np.clip(((P-p)@a)/(a@a),0,1);return np.sqrt(((P-p-t[...,None]*a)**2).sum(-1))-(r0+(r1-r0)*t)
def stack(T,cl=6):
    y=[t[0] for t in T];f=lambda i:np.interp(Y,y,[t[i] for t in T]);x0,hx,z0,hz=f(1),f(2),f(3),f(4);e=(np.sqrt(((X-x0)/hx)**2+((Z-z0)/hz)**2)-1)*np.minimum(hx,hz);return np.maximum.reduce([e,y[0]-Y,Y-y[-1]]),cl
p=lambda x,y,z:(x-c.AX,c.FY-y,z)
arm=np.minimum.reduce([cap(p(614,288,-3),p(592,314,0),12.5,11.5),cap(p(592,314,0),p(571,335,1),11.5,9),cap(p(571,335,1),p(558,341,1),9,8.5),cap(p(696,288,-3),p(714,312,0),12.5,11.5),cap(p(714,312,0),p(737,329,1),11.5,9),cap(p(737,329,1),p(749,339,1),9,8.5)])
tor,_=stack([(268,1,46,-2,15),(280,1,44,-2,18),(290,2,37,-1,21),(305,0,32,0,21),(318,0,31,0,21),(326,1,34,0,23),(346,1,49,0,25),(358,1,53,0,24)])
lg=np.minimum(stack([(345,-24,24,2,22),(362,-35,21,2,24),(371,-37,18,3,21),(378,-41,15,4,19),(397,-47,13,1,15),(411,-47,14,0,15)])[0],stack([(345,26,24,2,22),(362,29,20,2,24),(371,32,17,3,21),(378,36,15,4,19),(397,41,13,1,15),(411,41,14,0,15)])[0])
R=np.minimum.reduce([arm,tor,lg]);X_=np.abs(X-1)
keep=(R<np.where(Z<-3,1.5,np.where((X_>36)&(Y<352)&((Y<318)|(Z<3)),np.where(Y<284,9,np.where(Y>318,7,4)),60)))&(Y>267)&~((Y<277)&(X_<21)&(Z>9))
O&=keep;O|=(np.minimum(tor,lg)<-np.clip(Z+7,0,99)*.9)|(arm<-1.5)
bL=np.interp(Y,[t[0] for t in TL],[t[1] for t in TL]);bR=np.interp(Y,[t[0] for t in TR],[t[1] for t in TR]);O&=~((Y>308)&(Y<359)&((np.abs(X-bL)<1.3)|(np.abs(X-bR)<1.3)));O&=(Y>267)
s=N.gaussian_filter(O.astype(np.float32),.9);b=N.gaussian_filter(O.astype(np.float32),2.4);w=N.gaussian_filter(((Z<0)|(X_>40)&(Y<350)).astype(np.float32),2);s=s*(1-w)+b*w
v,f,_,_=marching_cubes(s,.5);v=v*h+lo;m=trimesh.Trimesh(v,f,process=True);v,f=np.array(m.vertices),np.array(m.faces)
if m.volume<0:f=f[:,::-1]
l=comp(f,len(v));f=f[l[f[:,0]]==np.bincount(l).argmax()];u=np.unique(f);r=np.zeros(len(v),int);r[u]=np.arange(len(u));v,f=v[u],r[f];print(len(v),trimesh.Trimesh(v,f,process=False).is_watertight);np.savez('../rm/tbcw.npz',v=v,f=f,v0=v)
