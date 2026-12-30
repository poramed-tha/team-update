# เท้า 5 นิ้ว (MakeHuman CC0) → ต่อท้าย gt/js/hands.js เป็น FEET ; แกน x ออกนอก, y ขึ้น, z ปลายเท้า, จุดกำเนิด=กลางข้อเท้าที่พื้น ; หน่วยยาวเท้า=1
import json,base64,numpy as np,trimesh,re
from trimesh.ray.ray_pyembree import RayMeshIntersector as RM
V=[];Q=[];g=''
for l in open('mh/base.obj'):
    if l[:2]=='v ': V.append([float(x) for x in l.split()[1:4]])
    elif l[0]=='g': g=l.split()[1]
    elif l[:2]=='f ' and g=='body': Q.append([int(a.split('/')[0])-1 for a in l.split()[1:]])
V=np.array(V); Q=np.array(Q); W=json.load(open('mh/default_weights.mhw'))['weights']; s=json.load(open('mh/default.mhskel')); J={k:V[a].mean(0) for k,a in s['joints'].items()}
y0=V[:13378,1].min(); k=(V[:,0]>0)&(V[:,1]<y0+1.75); k[13378:]=0; Q=Q[k[Q].all(1)]
# แบ่งย่อย 1 ครั้ง ให้โค้งเนียน (Catmull-Clark)
def cc(P,Q):
    n=len(P); fp=P[Q].mean(1); E={}; ef=[]; 
    for qi,q in enumerate(Q):
        for a,b in zip(q,np.roll(q,-1)):
            e=(min(a,b),max(a,b)); E.setdefault(e,len(E)); ef.append((E[e],qi))
    ed=np.array(list(E)); ef=np.array(ef); cnt=np.bincount(ef[:,0],minlength=len(ed)); fs=np.zeros((len(ed),3)); np.add.at(fs,ef[:,0],fp[ef[:,1]]); mid=P[ed].mean(1); ep=np.where((cnt==2)[:,None],(P[ed].sum(1)+fs)/4,mid)
    nf=np.bincount(Q.ravel(),minlength=n); F=np.zeros((n,3)); [np.add.at(F,Q[:,j],fp) for j in range(4)]; ne=np.bincount(ed.ravel(),minlength=n); R=np.zeros((n,3)); [np.add.at(R,ed[:,j],mid) for j in(0,1)]
    bd=np.zeros(n,bool); bd[ed[cnt==1].ravel()]=1; m=np.maximum(nf,1)[:,None]; NP=np.where((bd|(nf==0))[:,None],P,(F/m+2*R/np.maximum(ne,1)[:,None]+(m-3)*P)/m)
    out=[]
    for qi,q in enumerate(Q):
        e=[n+E[(min(a,b),max(a,b))] for a,b in zip(q,np.roll(q,-1))]; c=n+len(ed)+qi
        out+=[[q[j],e[j],c,e[j-1]] for j in range(4)]
    return np.vstack([NP,ep,fp]),np.array(out)
P,Q=cc(V,Q); an=J['foot.L____head']; ids=np.unique(Q); mp=-np.ones(len(P),int); mp[ids]=np.arange(len(ids)); P=P[ids]; Q=mp[Q]
toe=P[P[:,1]<y0+.6]; fw=J['foot.L____tail']-an; t2=J['toe2-3.L____tail']-an; an_=np.arctan2(t2[0],t2[2]); c,s_=np.cos(-an_),np.sin(-an_); D=P-np.array([an[0],y0,an[2]]); D=np.c_[D[:,0]*c+D[:,2]*s_,D[:,1],-D[:,0]*s_+D[:,2]*c]
tj=lambda n:(lambda d:np.array([d[0]*c+d[2]*s_,d[1],-d[0]*s_+d[2]*c]))(J[n]-np.array([an[0],y0,an[2]]))
L=D[D[:,1]<.7][:,2]; L=L.max()-L.min(); D/=L; print('ยาว',L,'verts',len(D),D.min(0),D.max(0))
F=np.vstack([Q[:,[0,1,2]],Q[:,[0,2,3]]]); fn=np.cross(D[F[:,1]]-D[F[:,0]],D[F[:,2]]-D[F[:,0]]); N=np.zeros_like(D); [np.add.at(N,F[:,j],fn) for j in range(3)]; N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-12
r=RM(trimesh.Trimesh(D,F,process=False)); rs=np.random.default_rng(2); a=np.zeros(len(D)); o=D+N*.004
for g_ in rs.normal(size=(160,3)):
    q=N+g_/np.linalg.norm(g_)*.98; q/=np.linalg.norm(q,axis=1,keepdims=True); loc,ir,_=r.intersects_location(o,q,multiple_hits=False); a[ir]+=np.clip(1-np.linalg.norm(loc-o[ir],axis=1)/.22,0,1)**.6
ao=1-a/160; nail=np.zeros(len(D)); red=np.zeros(len(D))
for t in range(1,6):
    h,e=tj(f'toe{t}-{2 if t==1 else 3}.L____head')/L,tj(f'toe{t}-{2 if t==1 else 3}.L____tail')/L; d=(e-h)/np.linalg.norm(e-h); ln=np.linalg.norm(e-h); q=(D-h)@d/ln; w=.055 if t==1 else .03; lat=np.abs((D-h)[:,0]-d[0]*(D-h)[:,2]/max(d[2],.2)); up=np.array([0,1.,0])-d*d[1]; up/=np.linalg.norm(up)
    nail=np.maximum(nail,np.clip((q-.35)/.15,0,1)*np.clip((1.15-q)/.12,0,1)*np.clip((w*.72-lat)/.008,0,1)*np.clip((N@up-.55)/.2,0,1)); red=np.maximum(red,np.clip((q+.2)/.8,0,1)*(lat<w)*.55)
red=np.maximum(red,np.clip(1-(D[:,2]+.2)/.1,0,1)*np.clip(1-D[:,1]/.15,0,1)*.5); sole=np.clip(-N[:,1]*1.3-.2,0,1)
print('nail',(nail>.5).sum()); up_=D[:,1]; rg=lambda y:[float(np.ptp(D[np.abs(up_-y)<.03][:,j])/2) for j in(0,2)]; cn=lambda y:[float((D[np.abs(up_-y)<.03][:,j].max()+D[np.abs(up_-y)<.03][:,j].min())/2) for j in(0,2)]
YT=.52; print('r@.44',rg(.44),cn(.44),'top',D[:,1].max())
b=lambda x,s,t:base64.b64encode(np.round(np.asarray(x)*s).astype(t).tobytes()).decode()
o_=dict(n=len(D),g=b(D/1.,32767,'<i2'),ng=b(N,127,'i1'),c=b(np.c_[np.clip(ao,0,1),nail,red,sole],255,'u1'),f=b(F.ravel(),1,'<u2'),r=[round(x,4) for x in rg(.44)],o=[round(x,4) for x in cn(.44)])
p='../gt/js/hands.js'; t=open(p).read().split('// เท้า')[0]; open(p,'w').write(t+'// เท้า 5 นิ้ว (ดัดแปลงจาก MakeHuman base mesh, CC0)\nconst FEET = '+json.dumps(o_,separators=(',',':'))+';\n')
