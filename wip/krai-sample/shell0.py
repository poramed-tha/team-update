# รัศมีนอกสุดของทรงผมเดิมจากศูนย์กลางหัว (embree) → n/sr.npz
import numpy as np,trimesh
d=np.load('c4/1.npz'); v,f,hd=d['v'].astype(float),d['f'],d['hd']; D=np.load('n/old/head.npz')['D']; v=v+D
k=hd[f].all(1); fh=f[k]; m=trimesh.Trimesh(v,fh,process=False); print('หัวเดิม',v[np.unique(fh)].min(0).round(),v[np.unique(fh)].max(0).round())
C=np.array([0,1068,14.]); nA,nP=720,300; az=(np.arange(nA)+.5)/nA*2*np.pi-np.pi; ph=(np.arange(nP)+.5)/nP*np.radians(155)
A,P=np.meshgrid(az,ph); dr=np.stack([np.sin(P)*np.sin(A),np.cos(P),np.sin(P)*np.cos(A)],-1).reshape(-1,3)
loc,ri,ti=m.ray.intersects_location(np.tile(C,(len(dr),1)),dr,multiple_hits=True); r=np.zeros(len(dr)); np.maximum.at(r,ri,np.linalg.norm(loc-C,axis=1)); print('พลาด',(r==0).mean(),np.percentile(r,[1,50,99]))
np.savez('n/sr.npz',r=r.reshape(nP,nA),C=C,D=D)
