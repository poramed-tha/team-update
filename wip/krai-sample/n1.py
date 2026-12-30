# โครงร่างใหม่จาก MakeHuman (CC0): เป้ากล้าม + สัดส่วนฮีโร่
import json,numpy as np,cv2
from b3 import rast
def load():
    V=[];Q=[];g=''
    for l in open('mh/base.obj'):
        if l[:2]=='v ': V.append([float(x) for x in l.split()[1:4]])
        elif l[0]=='g': g=l.split()[1]
        elif l[:2]=='f ' and g=='body': Q.append([int(a.split('/')[0])-1 for a in l.split()[1:]])
    return np.array(V),np.array(Q)
def tg(V,n,w):
    for l in open(f'mht/{n}.target'):
        p=l.split()
        if len(p)==4 and p[0]!='#': V[int(p[0])]+=w*np.array([float(x) for x in p[1:]])
def body(ms=.72,ideal=.9):
    V,Q=load(); tg(V,'caucasian-male-young',.5); tg(V,'asian-male-young',.5); tg(V,'universal-male-young-maxmuscle-averageweight',ms); tg(V,'universal-male-young-averagemuscle-averageweight',1-ms); tg(V,'male-young-maxmuscle-averageweight-idealproportions',ideal*ms); tg(V,'male-young-averagemuscle-averageweight-idealproportions',ideal*(1-ms))
    return V,Q
def tri(Q): return np.vstack([Q[:,[0,1,2]],Q[:,[0,2,3]]])
def vn(V,F):
    fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); n=np.zeros_like(V); [np.add.at(n,F[:,k],fn) for k in range(3)]; return n/(np.linalg.norm(n,axis=1,keepdims=True)+1e-12)
def clay(V,F,angs=(0,45,90,180),S=700,h=None,cy=None,C=None):
    n=vn(V,F); h=h or np.ptp(V[np.unique(F)][:,1])*1.05; cy=cy if cy is not None else (V[np.unique(F)][:,1].max()+V[np.unique(F)][:,1].min())/2; R=[]
    for a in angs:
        t=np.radians(a); c,s=np.cos(t),np.sin(t); r=lambda p:np.c_[p[:,0]*c-p[:,2]*s,p[:,1],p[:,0]*s+p[:,2]*c]; k=S/h; q=r(V); P=np.c_[q[:,0]*k+S/2,S/2-(q[:,1]-cy)*k,q[:,2]*k].astype(np.float32); Z,fi,bc=rast(P,F.astype(np.int32),S,S); m=fi>=0; N=(r(n)[F[fi[m]]]*bc[m][...,None]).sum(1); N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9; L=np.array([-.5,.6,.62]); L/=np.linalg.norm(L); o=np.full((S,S,3),70.); col=np.array([150,175,205.]) if C is None else (C[F[fi[m]]]*bc[m][...,None]).sum(1); o[m]=col*(.28+.8*np.clip(N@L,0,1))[:,None]; R.append(o)
    return np.hstack(R).clip(0,255).astype(np.uint8)
if __name__=='__main__':
    V,Q=body(); F=tri(Q); print(np.ptp(V[np.unique(F)],axis=0)); cv2.imwrite('../n1.jpg',clay(V,F))
