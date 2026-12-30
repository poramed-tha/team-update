# ภาพหน้าตรงจากเทกซ์เจอร์จริง (หน่วยเมตรของเกม)
import sys,pickle;sys.path.insert(0,'.');sys.path.insert(0,'../rm')
from fk import *;import re
def meta(h):
    s=open(f'../gt/heroes2/{h}.js').read(400000);i=s.index('{');d=json.JSONDecoder().raw_decode(s[i:])[0];return d
def front(h,cx,cy,W,H,px):
    d=meta(h);g=pickle.load(open(f'../rm/{h}.pkl','rb'));U=d['m']/(np.abs(g.v).max()*1.001);v=g.v*U
    P=np.c_[(v[:,0]-cx+W/2)*px,(cy+H/2-v[:,1])*px,v[:,2]*px].astype(np.float32);w,h_=int(round(W*px)),int(round(H*px));Z,fi,bc=rast(P,g.f.astype(np.int32),w,h_);m=fi>=0;u=(g.uv[g.f[fi[m]]]*bc[m][...,None]).sum(1)*g.T.shape[0];X=g.T.shape[0];o=np.zeros((h_,w,3),np.uint8);R=8192;n=len(u);H_=-(-n//R);q=np.zeros((H_*R,2),np.float32);q[:n]=u-.5;o[m]=cv2.remap(g.T,q[:,0].reshape(H_,R),q[:,1].reshape(H_,R),cv2.INTER_LINEAR).reshape(-1,3)[:n];return o,d
def win(d):
    e=np.array(d['fc']['e']);cx=e[:,0].mean();cy=e[:,1].mean();W=abs(e[1,0]-e[0,0])+4.4*e[0,2];return e,cx,cy,W,W/2
if __name__=='__main__':
    R=[]
    for h in('rama','lak','hanu','thot'):
        d=meta(h);e,cx,cy,W,H=win(d);px=1000/W;o,_=front(h,cx,cy,W,H,px);print(h,'W',W)
        for a in e:cv2.ellipse(o,(int((a[0]-cx+W/2)*px),int((cy+H/2-a[1])*px)),(int(a[2]*px),int(a[3]*px)),0,0,360,(255,0,255),1)
        for i in range(0,1000,50):cv2.line(o,(i,0),(i,500),(90,90,90) if i%100 else (255,255,0),1);cv2.line(o,(0,i),(1000,i),(90,90,90) if i%100 else (255,255,0),1)
        R.append(cv2.resize(o,(1000,500)))
    cv2.imwrite('../c.jpg',np.vstack([np.hstack(R[:2]),np.hstack(R[2:])]))
