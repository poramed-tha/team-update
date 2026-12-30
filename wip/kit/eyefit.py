import sys,cv2
from hh import *
from lm import lm
i=int(sys.argv[1]);src=sys.argv[2];ph=cv2.imread(src)[...,:3];ph=cv2.resize(ph,(1024,1024),interpolation=cv2.INTER_CUBIC);LP=lm(ph);np.save(f'k/{i}_lp.npy',LP);cv2.imwrite(f'face2/{i}_f.png',ph)
s=B(i,lpf=1);s.eyes();E_=[p for p in s.P if p['n']=='eye'];P=lambda v:np.c_[(v[:,0]-s.fc[0])/s.wu+512,(s.fc[1]-v[:,1])/s.wu+512]
b=s.VP;f=tri(s.Q);f=f[(s.W[f][:,:,4].min(1)>.6)&(b[f][:,:,2].min(1)>0)];Z=np.full((1024,1024),-1e9,np.float32)
def zb(v,f,Z,mark=None):
    p=P(v)
    for t in f:
        q=p[t];x0,y0=np.floor(q.min(0)).astype(int);x1,y1=np.ceil(q.max(0)).astype(int)
        if x1<250 or x0>780 or y1<250 or y0>620:continue
        gx,gy=np.meshgrid(np.arange(max(x0,0),min(x1,1023)+1),np.arange(max(y0,0),min(y1,1023)+1));a,b_,c=q;d=(b_[0]-a[0])*(c[1]-a[1])-(b_[1]-a[1])*(c[0]-a[0])
        if abs(d)<1e-6 or gx.size==0:continue
        u=((gx-a[0])*(c[1]-a[1])-(gy-a[1])*(c[0]-a[0]))/d;w=((b_[0]-a[0])*(gy-a[1])-(b_[1]-a[1])*(gx-a[0]))/d;k=(u>=-.001)&(w>=-.001)&(u+w<=1.001);z=v[t[0],2]+u*(v[t[1],2]-v[t[0],2])+w*(v[t[2],2]-v[t[0],2]);k&=z>Z[gy,gx];Z[gy[k],gx[k]]=z[k]
        if mark is not None:mark[gy[k],gx[k]]=1
zb(b,f,Z);M=np.zeros((1024,1024),np.uint8)
for p in E_:zb(p['v'],p['f'],Z,M)
print('ตา',M.sum());A=[];B_=[]
for sd,up,lo in((0,[33,246,161,160,159,158,157,173,133],[33,7,163,144,145,153,154,155,133]),(1,[362,398,384,385,386,387,388,466,263],[362,382,381,380,374,373,390,249,263])):
    m=M.copy();m[:,512:] *= sd;m[:,:512]*=1-sd;n,l,st,_=cv2.connectedComponentsWithStats(m);j=1+st[1:,4].argmax();m=l==j;xs=np.where(m.any(0))[0];x0,x1=xs[0],xs[-1]
    for r,top in((up,1),(lo,0)):
        q=LP[r,:2];t=(q[:,0]-q[0,0])/(q[-1,0]-q[0,0])
        for a,u in zip(q,t):
            x=x0+(x1-x0)*np.clip(u,.02,.98);yy=np.where(m[:,int(round(x))])[0];y=(yy[0] if top else yy[-1]) if len(yy) else a[1]
            A.append([x,y]);B_.append(a)
A,B_=np.array(A,float),np.array(B_,float);far=np.array([[x,y] for x in range(0,1025,128) for y in range(0,1025,128)]+[LP[j,:2].tolist() for j in(70,63,105,66,107,336,296,334,293,300,168,6,197,195,50,280,205,425,116,345,117,346,1,2,98,327)],float);dd=np.min(np.linalg.norm(far[:,None]-A[None],axis=2),1);far=far[dd>45]
R=RBFInterpolator(np.vstack([A,far]),np.vstack([B_,far]),smoothing=3,kernel='thin_plate_spline');yy,xx=np.mgrid[:1024:4,:1024:4];mp=R(np.c_[xx.ravel(),yy.ravel()]).reshape(256,256,2).astype(np.float32);mp=cv2.resize(mp,(1024,1024),interpolation=cv2.INTER_LINEAR);mp[...,0]-=0;o=cv2.remap(ph,mp[...,0]+0,mp[...,1]+0,cv2.INTER_CUBIC);cv2.imwrite(f'face2/{i}_f.png',o)
g=ph.copy();g[cv2.morphologyEx(M,cv2.MORPH_GRADIENT,np.ones((3,3)))>0]=(0,255,0);cv2.imwrite('../c.jpg',np.hstack([g,o])[150:850])
