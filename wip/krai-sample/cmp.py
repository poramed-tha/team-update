import numpy as np,cv2; from b3 import rast; from tx import smp,cam; from n3 import pose
d=np.load('n/fin.npz'); J=dict(np.load('n/base.npz')); tex=cv2.imread('n/t.png').astype(np.float32); X=3072; S=1024; R=[]; w=d['w'][:,:19].copy(); w[:,0]+=(1-w.sum(1))*(d['v'][:,1]<800); w[:,4]+=(1-w.sum(1)).clip(0,1); pv,pn=pose(d['v'],w,J,d['n'])
fz=np.load('n/face.npz')
for a,cy,ref in((0,810,'t0'),(0,312,'b0'),(180,810,'t180')):
    c=np.array([0,cy,0],np.float32); P=cam(pv.astype(np.float32),a,c,S/620); _,fi,bc=rast(P,d['f'],S,S); m=fi>=0; F=d['f'][fi[m]]; q=(d['uv'][F]*bc[m][...,None]).sum(1).astype(np.float32)*X-.5; n=(pn[F]*bc[m][...,None]).sum(1); o=np.full((S,S,3),140,np.float32); nz=n[:,2]*np.cos(np.radians(a))+n[:,0]*np.sin(np.radians(a)); o[m]=smp(tex,q[:,0],q[:,1],cv2.INTER_LINEAR)*(.75+.3*np.clip(nz*.8+n[:,1]*.4,0,1))[:,None]
    r=cv2.imread(f'x3/1_{ref}.jpg')[:,1024:].astype(np.float32); R.append(np.hstack([o,r]))
cv2.imwrite('../h1.jpg',np.vstack(R[:2]).clip(0,255).astype(np.uint8)); cv2.imwrite('../h2.jpg',R[2].clip(0,255).astype(np.uint8))
