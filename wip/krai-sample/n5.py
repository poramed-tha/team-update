# n5.py views : วาดรอบตัวใหม่
from tx import *; import tx; os.makedirs('n5',exist_ok=True); i=1; sel=sys.argv[1].split(','); SDV=float(os.environ.get('ST',.5))
d=np.load('n/m.npz'); v,f,uv=d['pv'].astype(np.float32),d['f'],d['uv']; hd=d['t']==5; M=np.load('n/M.npy'); _,fi_,bc_=rast(np.c_[uv*X,np.zeros(len(uv))].astype(np.float32),f,X,X); ff_=f[fi_[M]]; b_=bc_[M][...,None].astype(np.float32); p=(v[ff_]*b_).sum(1); nn=(d['pn'].astype(np.float32)[ff_]*b_).sum(1); nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-9
SRCF=os.environ.get('SRC','n/t0.png'); T=cv2.imread(SRCF).astype(np.float32); G=bleed(T,M); TT=T[M]; QQ=np.load('n/QI.npy') if SRCF=='n/t0.png' else np.load('n/QQ.npy')
D[1]=('young thai warrior man, black hair, red headband','bare muscular tan skin torso, black tribal shoulder tattoo, plain brown leather bracers, polished gold wrist bands, red cloth sash belt with round gold buckle, dark brown trousers','plain dark brown baggy trousers, wide polished gold knee cuffs, bare tan calves, bare feet with five toes')
H=v[:,1].max(); hv=v[hd]; c0=np.array([np.median(v[:,0]),0,np.median(v[:,2])],np.float32); hc=np.array([np.median(hv[:,0]),0,(np.percentile(hv[:,2],3)+np.percentile(hv[:,2],97))/2],np.float32); hy=(hv[:,1].min()+hv[:,1].max())/2-4
V=[x for x in views(i,H,hy)]; have={k+str(a):(k,a,cy,w_) for k,a,cy,w_,_ in V}; VL=[have[s] for s in sel if s in have]
SX={3:'dark green smooth skin',5:'jade green skin',8:'green smooth skin',11:'short white fur',12:'jade green skin'}.get(i,'tan skin' if i not in(4,9) else 'fair skin')
MU='natural athletic muscles, realistic skin texture, ' if i not in(4,9,10) else ''
pr=lambda k,a:'RAW photo, photorealistic, cinematic film still, soft studio light, 85mm, '+{'h':'close-up head, ','t':'upper body, ','b':'legs, '}[k]+NM[a]+', '+D[i][{'h':0,'t':1,'b':2}[k]].replace(' with soft fabric folds','')+', '+(MU if k!='h' else '')+('intricate gold embroidery pattern, ' if i in(4,9) and k!='h' else '')+'clean crisp lines, smooth '+SX+', smooth silk without creases, shiny engraved gold, glossy highlights, plain gray background'
sd=SD([pr(k,a) for k,a,*_ in VL])
def save():
    np.save('n/QQ.npy',QQ)
    full=np.zeros((X,X,3),np.float32); full[M]=TT; cv2.imwrite(f'n/t.png',full[G[...,0],G[...,1]].clip(0,255).astype(np.uint8),[16,1])
for j,(k,a,cy,w_) in enumerate(VL):
    t1=time.time(); sc=S/w_; c=(hc if k=='h' else c0).copy(); c[1]=cy; Pv=cam(v,a,c,sc); Z,fi,bc=rast(Pv,f,S,S); m=fi>=0; ff=f[fi[m]]; b=bc[m][...,None]; q=(uv[ff]*b).sum(1).astype(np.float32)*X-.5; full=np.zeros((X,X,3),np.float32); full[M]=TT; full=full[G[...,0],G[...,1]]; fq=np.zeros((X,X),np.float32); fq[M]=QQ
    im=np.full((S,S,3),140,np.float32); im[m]=smp(full,q[:,0],q[:,1],cv2.INTER_LINEAR); nd=np.zeros((S,S),np.float32); nd[m]=1-smp(fq,q[:,0],q[:,1],cv2.INTER_LINEAR); nd=cv2.GaussianBlur(cv2.dilate(nd,np.ones((9,9))),(0,0),5).clip(0,1); nd=np.where(m,nd,.6)
    sm=(cv2.bilateralFilter(im,9,16,5) if i in(4,9) else cv2.bilateralFilter(cv2.bilateralFilter(im,13,34,7),13,28,7)); o=sd.run(cv2.GaussianBlur(sm,(0,0),.7),nd,pr(k,a),SDV if a in(0,180) else SDV+.12); mm=cv2.GaussianBlur(m.astype(np.float32),(0,0),40)[...,None]+1e-3; lo=lambda y_:cv2.GaussianBlur(y_*m[...,None],(0,0),40)/mm; o=(o+(lo(im)-lo(o))*.75).clip(0,255)
    o=cv2.bilateralFilter(np.ascontiguousarray(o).astype(np.float32),7,14,3); o=(o+(o-cv2.GaussianBlur(o,(0,0),1.6))*.6).clip(0,255)
    cv2.imwrite(f'n5/{k}{a}.jpg',np.hstack([im,o]),[1,92])
    r=cam(p,a,c,sc); u=r[:,0].round().astype(int); y=r[:,1].round().astype(int); ok=(u>5)&(y>5)&(u<S-6)&(y<S-6); u=u.clip(0,S-1); y=y.clip(0,S-1); t=np.radians(a); g=(nn[:,0]*np.sin(t)+nn[:,2]*np.cos(t)); vis=ok&(Z[y,u]<r[:,2]+3+6*(1-g.clip(0,1)))&(g>.2)
    ed=cv2.distanceTransform(np.pad(m,1).astype(np.uint8),cv2.DIST_L2,3)[1:-1,1:-1]; Zz=np.where(m,Z,1e6).astype(np.float32); jump=(cv2.dilate(Zz,np.ones((3,3)))-cv2.erode(Zz,np.ones((3,3)))>14).astype(np.uint8); dj=cv2.distanceTransform(1-jump,cv2.DIST_L2,3); we=np.clip(np.minimum(ed,dj)/6-.4,0,1)[y,u]
    nq=np.clip((g-.25)/.45,0,1)*vis*we; bl=np.clip(nq*(1-QQ)*1.6,0,1)*(nq>QQ*.6); cs=smp(o.astype(np.float32),r[:,0],r[:,1],cv2.INTER_CUBIC).clip(0,255); TT=TT*(1-bl[:,None])+cs*bl[:,None]; QQ=np.maximum(QQ,np.where(bl>.05,nq*.95,0)); print(i,k,a,round(float(QQ.mean()),3),round(time.time()-t1),flush=True); save()
