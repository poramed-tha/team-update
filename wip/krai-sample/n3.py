# ท่าสำหรับลงสี: แขนลง ขากาง (LBS) + พรีวิว
import numpy as np,cv2; from n1 import *
BN=['hips','sp','ch','nk','hd','cN','aN','eN','hN','cF','aF','eF','hF','lN','kN','fN','lF','kF','fF']; BI={b:i for i,b in enumerate(BN)}
def Rv(a,b):
    a=a/np.linalg.norm(a); b=b/np.linalg.norm(b); v=np.cross(a,b); c=a@b; K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]); return np.eye(3)+K+K@K/(1+c)
def pose(v,w,J,n=None):
    M=[(np.eye(3),np.zeros(3))]*19
    for S_,sx in(('N',-1),('F',1)):
        for ch,ds in((('a','e','h'),([sx*.36,-1,.02],[sx*.42,-1,.16])),(('l','k','f'),([sx*.21,-1,0],[sx*.17,-1,-.03]))):
            p=J[ch[0]+S_]; o=p.copy(); 
            for k in(0,1):
                a,b=J[ch[k]+S_],J[ch[k+1]+S_]; Q=Rv(b-a,np.array(ds[k],float)); M[BI[ch[k]+S_]]=(Q,o-Q@a); o=Q@(b-a)+o
            M[BI[ch[2]+S_]]=(M[BI[ch[1]+S_]] if ch[2]=='h' else (np.eye(3),o-J[ch[2]+S_]))
    P=np.zeros_like(v); N=np.zeros_like(v)
    for k,(Q,t) in enumerate(M):
        P+=w[:,k][:,None]*(v@Q.T+t)
        if n is not None: N+=w[:,k][:,None]*(n@Q.T)
    return P if n is None else (P,N/(np.linalg.norm(N,axis=1,keepdims=True)+1e-9))
if __name__=='__main__':
    d=np.load('n/body.npz'); J=dict(np.load('n/base.npz')); C=np.array([[125,165,205],[45,60,80],[35,35,125],[45,60,95],[60,160,215.],[100,120,150]])[d['t']]; v,f=d['v'],d['f']; p=pose(v,d['w'],J)
    a=clay(p,f,angs=(0,),S=1024,h=620,cy=810,C=C); [cv2.line(a,(x,0),(x,1023),(0,255,255),1) for x in range(0,1024,100)]; [cv2.line(a,(0,x),(1023,x),(0,255,255),1) for x in range(0,1024,100)]
    b=clay(p,f,angs=(0,),S=1024,h=640,cy=312,C=C); c=clay(p,f,angs=(90,180),S=1024,C=C); cv2.imwrite('../n3.jpg',np.vstack([np.hstack([a,b]),c]))
