# ส่งออกมือ + กำไล → gt/js/hands.js ; สถิติตัดมือ
import json,base64,trimesh; from hpose import *
G,_=pose(**GRIP); O,_=pose(**OPEN); nG,nO=vn(G),vn(O); print('x range',G[:,0].min(),G[:,0].max(),O[:,0].max())
k=v[:,0]>-.075 # ตัดท่อนแขนยาวเกิน
F=F3[k[F3].all(1)]; ids=np.unique(F); mp=-np.ones(len(v),int); mp[ids]=np.arange(len(ids)); F=mp[F]
from trimesh.ray.ray_pyembree import RayMeshIntersector as RM
def ao(p,n):
    r=RM(trimesh.Trimesh(p,F3,process=False)); rs=np.random.default_rng(2); D=rs.normal(size=(160,3)); D/=np.linalg.norm(D,axis=1,keepdims=True); a=np.zeros(len(p)); o=p+n*.0009
    for g in D: q=n+g*.98; q/=np.linalg.norm(q,axis=1,keepdims=True); loc,ir,_=r.intersects_location(o,q,multiple_hits=False); a[ir]+=np.clip(1-np.linalg.norm(loc-o[ir],axis=1)/.05,0,1)**.6
    return 1-a/160
aG,aO=ao(G,nG),ao(O,nO)
# เล็บ: ปลายนิ้วด้านหลังมือ (ท่าแบ)
nail=np.zeros(len(v)); red=np.zeros(len(v)); W=w/w.sum(1,keepdims=True)
P0,M0=pose(fing=[(0,0,0)]*4,spread=[0,0,0,0],thumb=None); n0=vn(P0)
for a in range(1,6):
    b=BI[f'{a}3']; Rw,t=M0[f'{a}3']; h=Rw@H[b]+t; e=Rw@T[b]+t; d_=nm(e-h); L_=np.linalg.norm(e-h); q=(P0-h)@d_/L_; own=W[:,b]>.6
    dors=np.array([0,1.,0]); dors=nm(dors-d_*(dors@d_)); 
    if a==1: c=P0[own].mean(0); side=nm(np.array([.1,.75,.65])); dors=nm(side-d_*(side@d_))
    nd=n0@dors; nail=np.maximum(nail,own*np.clip((q-.42)/.12,0,1)*np.clip((nd-.62)/.15,0,1)); red=np.maximum(red,own*np.clip((q-.5)/.5,0,1)*.7)
    for x in(1,2,3):
        if a==1 and x==1: continue
        R_,t_=M0[f'{a}{x}']; j=R_@H[BI[f'{a}{x}']]+t_; ds=np.linalg.norm(P0-j,axis=1); red=np.maximum(red,np.clip(1.25-ds/.013,0,1)*np.clip(n0[:,1]*1.4,0,1))
palm=np.clip(-n0[:,1]*1.3-.2,0,1)*(P0[:,0]>.0); print('nail',(nail>.5).sum(),'red',(red>.5).sum())
arm=np.clip((-.002-v[:,0])/.02,0,1)
q=lambda a,s,t:base64.b64encode(np.round(np.asarray(a)*s).astype(t).tobytes()).decode()
# จุดกลางกำมือ + แกนอาวุธ
fg=np.concatenate([np.where((W[:,BI[f'{a}{b}']]>.6))[0] for a in(2,3,4,5) for b in(1,2)]); c=G[fg]; print('ปลายนิ้ว',c.min(0).round(3),c.max(0).round(3))
json_=dict(n=len(ids),g=q(G[ids]/.25,32767,'<i2'),o=q(O[ids]/.25,32767,'<i2'),ng=q(nG[ids],127,'i1'),no=q(nO[ids],127,'i1'),c=q(np.c_[np.minimum(aG,1)[ids],nail[ids],red[ids].clip(0,1),aO[ids]],255,'u1'),p=q(palm[ids],255,'u1'),a=q(arm[ids],255,'u1'),f=q(F.ravel(),1,'<u2'))
open('../gt/js/hands.js','w').write('// มือ 5 นิ้ว: ท่ากำ/แบ (ดัดแปลงจาก MakeHuman base mesh, CC0)\nconst HANDS = '+json.dumps(json_,separators=(',',':'))+';\n'); import os; print(os.path.getsize('../gt/js/hands.js'),len(ids),len(F))
