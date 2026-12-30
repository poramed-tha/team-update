import numpy as np,trimesh,sys
from trimesh.ray.ray_pyembree import RayMeshIntersector as RM
d=np.load('n/p.npz'); v,f=d['v'].astype(float),d['f']; m=trimesh.Trimesh(v,f,process=False); n=d['n']; r=RM(m); rs=np.random.default_rng(1); a=np.zeros(len(v)); o=v+n*2.
for g in rs.normal(size=(140,3)):
    q=n+g/np.linalg.norm(g)*.98; q/=np.linalg.norm(q,axis=1,keepdims=True); loc,ir,_=r.intersects_location(o,q,multiple_hits=False); a[ir]+=np.clip(1-np.linalg.norm(loc-o[ir],axis=1)/110,0,1)**.7
np.save('n/ao.npy',1-a/140)
