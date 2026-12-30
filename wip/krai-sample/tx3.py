# ผิว/ชุดแบบภาพถ่าย: tx2.py i views  (เริ่มจาก x/<i>_v1.png + ใบหน้า face2) → x3/<i>_t.png
from tx import *; import tx, shutil, re
os.makedirs('x3',exist_ok=True); i=int(sys.argv[1]); sel=sys.argv[2].split(',') if len(sys.argv)>2 and sys.argv[2]!='-' else 't0,b0,t180,b180,t90,b90,t270,b270,h45,h315,h90,h270,h180'.split(',')
SDV=float(os.environ.get('ST',.5))
v,f,uv,n,hd,M,p,nn=prep(i); T=cv2.imread(f'{os.environ.get("SRC","x")}/{i}_t.png').astype(np.float32); G=bleed(T,M); TT=T[M]; QQ=np.zeros(len(p),np.float32); hw=hw_(i,v,f,uv,M)
mt=json.load(open('face2/meta.json'))[str(i)]; fo=cv2.imread(f'face2/{i}_f.png').astype(np.float32); fm=cv2.imread(f'face2/{i}_m.png',0).astype(np.float32)/255
r=cam(p,0,np.array(mt['c'],np.float32),S/mt['w']); fz=np.load(f'face2/{i}_g.npz')['Z']; u=r[:,0].round().astype(int).clip(0,S-1); y=r[:,1].round().astype(int).clip(0,S-1); ok=(r[:,0]>2)&(r[:,0]<S-3)&(r[:,1]>2)&(r[:,1]<S-3)&(fz[y,u]<r[:,2]+12)
w=np.clip((nn[:,2]-.22)/.3,0,1)*ok*fm[y,u]; TT=TT*(1-w[:,None])+smp(fo,r[:,0],r[:,1],cv2.INTER_CUBIC).clip(0,255)*w[:,None]; QQ=np.maximum(QQ,w)
H=v[:,1].max(); hv=v[hd]; c0=np.array([np.median(v[:,0]),0,np.median(v[:,2])],np.float32); hc=np.array([np.median(hv[:,0]),0,(np.percentile(hv[:,2],3)+np.percentile(hv[:,2],97))/2],np.float32); hy=(hv[:,1].min()+hv[:,1].max())/2-4
V=[x for x in views(i,H,hy)]; have={k+str(a):(k,a,cy,w_) for k,a,cy,w_,_ in V}; VL=[have[s] for s in sel if s in have]
SX={3:'dark green smooth skin',5:'jade green skin',8:'green smooth skin',11:'short white fur',12:'jade green skin'}.get(i,'tan skin' if i not in(4,9) else 'fair skin')
MU='natural athletic muscles, realistic skin texture, ' if i not in(4,9,10) else ''
pr=lambda k,a:'RAW photo, photorealistic, cinematic film still, soft studio light, 85mm, '+{'h':'close-up head, ','t':'upper body, ','b':'legs, '}[k]+NM[a]+', '+D[i][{'h':0,'t':1,'b':2}[k]].replace(' with soft fabric folds','')+', '+(MU if k!='h' else '')+('intricate gold embroidery pattern, ' if i in(4,9) and k!='h' else '')+'clean crisp lines, smooth '+SX+', smooth silk without creases, shiny engraved gold, glossy highlights, plain gray background'
sd=SD([pr(k,a) for k,a,*_ in VL])
def save():
    full=np.zeros((X,X,3),np.float32); full[M]=TT; cv2.imwrite(f'x3/{i}_t.png',full[G[...,0],G[...,1]].clip(0,255).astype(np.uint8),[16,1])
for j,(k,a,cy,w_) in enumerate(VL):
    t1=time.time(); sc=S/w_; c=(hc if k=='h' else c0).copy(); c[1]=cy; Pv=cam(v,a,c,sc); Z,fi,bc=rast(Pv,f,S,S); m=fi>=0; ff=f[fi[m]]; b=bc[m][...,None]; q=(uv[ff]*b).sum(1).astype(np.float32)*X-.5; full=np.zeros((X,X,3),np.float32); full[M]=TT; full=full[G[...,0],G[...,1]]; fq=np.zeros((X,X),np.float32); fq[M]=QQ
    im=np.full((S,S,3),140,np.float32); im[m]=smp(full,q[:,0],q[:,1],cv2.INTER_LINEAR); nd=np.zeros((S,S),np.float32); nd[m]=1-smp(fq,q[:,0],q[:,1],cv2.INTER_LINEAR); nd=cv2.GaussianBlur(cv2.dilate(nd,np.ones((9,9))),(0,0),5).clip(0,1); nd=np.where(m,nd,.6)
    sm=(cv2.bilateralFilter(im,9,16,5) if i in(4,9) else cv2.bilateralFilter(cv2.bilateralFilter(im,13,34,7),13,28,7)); o=sd.run(cv2.GaussianBlur(sm,(0,0),.7),nd,pr(k,a),SDV if a in(0,180) or k=='h' else SDV-.03); mm=cv2.GaussianBlur(m.astype(np.float32),(0,0),40)[...,None]+1e-3; lo=lambda y_:cv2.GaussianBlur(y_*m[...,None],(0,0),40)/mm; o=(o+(lo(im)-lo(o))*.75).clip(0,255)
    o=cv2.bilateralFilter(np.ascontiguousarray(o).astype(np.float32),7,14,3); o=(o+(o-cv2.GaussianBlur(o,(0,0),1.6))*.6).clip(0,255)
    cv2.imwrite(f'x3/{i}_{k}{a}.jpg',np.hstack([im,o]),[1,92])
    r=cam(p,a,c,sc); u=r[:,0].round().astype(int); y=r[:,1].round().astype(int); ok=(u>5)&(y>5)&(u<S-6)&(y<S-6); u=u.clip(0,S-1); y=y.clip(0,S-1); t=np.radians(a); g=(nn[:,0]*np.sin(t)+nn[:,2]*np.cos(t)); vis=ok&(Z[y,u]<r[:,2]+3+6*(1-g.clip(0,1)))&(g>.2)
    ed=cv2.distanceTransform(np.pad(m,1).astype(np.uint8),cv2.DIST_L2,3)[1:-1,1:-1]; Zz=np.where(m,Z,1e6).astype(np.float32); jump=(cv2.dilate(Zz,np.ones((3,3)))-cv2.erode(Zz,np.ones((3,3)))>14).astype(np.uint8); dj=cv2.distanceTransform(1-jump,cv2.DIST_L2,3); we=np.clip(np.minimum(ed,dj)/6-.4,0,1)[y,u]
    nq=np.clip((g-.25)/.45,0,1)*vis*we; bl=np.clip(nq*(1-QQ)*1.6,0,1)*(nq>QQ*.6); cs=smp(o.astype(np.float32),r[:,0],r[:,1],cv2.INTER_CUBIC).clip(0,255); TT=TT*(1-bl[:,None])+cs*bl[:,None]; QQ=np.maximum(QQ,np.where(bl>.05,nq*.95,0)); print(i,k,a,round(float(QQ.mean()),3),round(time.time()-t1),flush=True); save()
