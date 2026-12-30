# ลงทะเบียนเมชกับชีต (ทั่วไป): python gl.py reg|grid|warp <ชุด>
import sys;sys.path.insert(0,'.');sys.path.insert(0,'../rm')
import trimesh,numpy as np,cv2,importlib
from b3 import rot,rast
from scipy.interpolate import RBFInterpolator as RBF
G={0:0,2:-90,4:180}
def sil(v,f,g,x0,y0,w,h,S,cx,FY):
    q=v@rot(g).T;P=np.c_[(q[:,0]+cx-x0)*S,(FY-q[:,1]-y0)*S,q[:,2]*S].astype(np.float32);return rast(P,f.astype(np.int32),w,h)
def shade(c,v,f,nn,k,cx,w,h):
    Z,fi,bc=sil(v,f,G[k],c.X0[k],c.Y0[k],w,h,c.S,cx,c.FY);m=fi>=0;ny=((nn[f[fi[m]]]*bc[m][...,None]).sum(1))@rot(G[k]).T;o=np.full((h,w),30.,np.float32);o[m]=60+190*np.clip(ny@np.array([-.4,.5,.75]),0,1);return o.astype(np.uint8)
def reg(c,n,mesh,KS):
    m=trimesh.load(f'mesh/{mesh}.ply',process=False);v,f,nn=np.array(m.vertices),np.array(m.faces),np.array(m.vertex_normals);A={k:cv2.imread(f'../rm/in/{n}_{k}.png',-1)[...,3] for k in KS};S=c.S
    ys=np.where((A[0]>128).any(1))[0];ext=v[:,1].max()-v[:,1].min();s=(ys[-1]-ys[0])/S/ext;v=v*s;v[:,1]+=c.FY-((ys[0]+ys[-1])/2/S+c.Y0[0])-(v[:,1].max()+v[:,1].min())/2;C={}
    for k in KS:
        h,w=A[k].shape;t=cv2.resize((A[k]>128).astype(np.uint8),(w//3,h//3),interpolation=cv2.INTER_NEAREST)>0;b=None;_,fi,_=sil(v,f,G[k],c.X0[k],c.Y0[k],w//3,h//3,S/3,c.X0[k]+w/S/2,c.FY);m=fi>=0
        for dx in range(-60,61):
            for dy in range(-6,7,2):
                r=np.roll(np.roll(m,dx,1),dy,0);i=(r&t).sum()/(r|t).sum()
                if b is None or i>b[0]:b=(i,dx,dy)
        C[k]=c.X0[k]+w/S/2+b[1]*3/S;print(n,k,'IoU %.3f'%b[0],C[k],b[2]*3/S)
    np.savez(f'../rm/{n}.npz',v=v,f=f,n=nn,C=np.array([C.get(k,0) for k in(0,2,4)]))
def grid(c,o,k,z,st=10):
    o=cv2.resize(o,None,fx=z,fy=z,interpolation=cv2.INTER_AREA);h,w=o.shape[:2];S=c.S*z
    for x in range((c.X0[k]//st+1)*st,c.X0[k]+int(w/S)+1,st):
        X=int((x-c.X0[k])*S);cv2.line(o,(X,0),(X,h),(0,0,255) if x%50==0 else (90,90,120),1);cv2.putText(o,str(x),(X+1,10),0,.35,(0,255,255),1)
    for y in range((c.Y0[k]//st+1)*st,c.Y0[k]+int(h/S)+1,st):
        Y=int((y-c.Y0[k])*S);cv2.line(o,(0,Y),(w,Y),(0,0,255) if y%50==0 else (90,90,120),1);cv2.putText(o,str(y),(1,Y-1),0,.35,(0,255,255),1)
    return o
def sheetgrid(c,n,z,fn,KS=(0,2),box=None):
    d=np.load(f'../rm/{n}.npz');R=[]
    for k in KS:
        im=cv2.imread(f'../rm/in/{n}_{k}.png',-1);h,w=im.shape[:2]
        for o in(im[...,:3],cv2.cvtColor(shade(c,d['v'],d['f'],d['n'],k,d['C'][k//2],w,h),cv2.COLOR_GRAY2BGR)):
            o=grid(c,o,k,z)
            if box:a,b=[int((y-c.Y0[k])*c.S*z) for y in box];o=o[max(0,a):b]
            R.append(o)
    H=max(a.shape[0] for a in R);cv2.imwrite(fn,np.hstack([cv2.copyMakeBorder(a,0,H-a.shape[0],0,6,cv2.BORDER_CONSTANT) for a in R]));print(cv2.imread(fn).shape)
def tps(P,D,s=6.):
    r=RBF(np.array(P,float),np.array(D,float),kernel='thin_plate_spline',smoothing=s,degree=1);return lambda q:np.concatenate([r(q[i:i+60000]) for i in range(0,len(q),60000)])
def warp(c,n,F,S,sym=None,blend=(25,30.)): # F: (x,y → x,y) หน้า, S: ข้าง ; sym=แกนสะท้อน
    d=np.load(f'../rm/{n}.npz');v=d['v'].copy();C=d['C'];v[:,0]+=C[0]-c.AX;v[:,2]+=c.SX-C[1];X=v[:,0]+c.AX;Y=c.FY-v[:,1];Z=c.SX-v[:,2]
    F=np.array(F,float);S=np.array(S,float);df=tps(F[:,:2],F[:,2:]-F[:,:2])(np.c_[X,Y]);ds=tps(S[:,:2],S[:,2:]-S[:,:2])(np.c_[Z,Y]);t=np.clip((blend[0]-v[:,2])/blend[1],0,1)*c.sidey;dy=df[:,1]*(1-t)+ds[:,1]*t
    o=np.c_[v[:,0]+df[:,0],v[:,1]-dy,v[:,2]-ds[:,0]];nn=np.array(trimesh.Trimesh(o,d['f'],process=False).vertex_normals);np.savez(f'../rm/{n}w.npz',v=o,f=d['f'],n=nn,v0=v)
def over(c,n,fn,KS=(0,2),z=.5):
    d=np.load(f'../rm/{n}w.npz');R=[]
    for k,cx in zip(KS,[{0:c.AX,2:c.SX,4:c.BX}[k] for k in KS]):
        im=cv2.imread(f'../rm/in/{n}_{k}.png',-1);h,w=im.shape[:2];e=cv2.Canny(shade(c,d['v'],d['f'],d['n'],k,cx,w,h),40,110);z_=im[...,:3].copy();z_[cv2.dilate(e,np.ones((3,3)))>0]=(255,0,255);R.append(cv2.resize(z_,None,fx=z,fy=z,interpolation=cv2.INTER_AREA))
    H=max(a.shape[0] for a in R);cv2.imwrite(fn,np.hstack([cv2.copyMakeBorder(a,0,H-a.shape[0],0,6,cv2.BORDER_CONSTANT) for a in R]))
class H:S=6;X0={0:548,2:1036,4:1452};Y0={0:118,2:112,4:108};FY=354;AX=638;SX=1116;BX=1536;sidey=1
class TT:S=6;X0={0:520,2:1052,4:1430};Y0={0:158,2:148,4:150};FY=412;AX=657;SX=1110;BX=1544;sidey=1
class L:S=6;X0={0:622,2:1056,4:1466};Y0={0:102,2:116,4:116};FY=386;AX=691;SX=1118;BX=1540;sidey=1
