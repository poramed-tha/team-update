from tx import *; from scipy.spatial import cKDTree
i=1; v,f,uv,n,hd,M,p,nn=prep(i); T=cv2.imread('x3/1_t.png') if not os.path.exists('x3/1_raw.png') else cv2.imread('x3/1_raw.png'); cv2.imwrite('x3/1_raw.png',T); T=T.astype(np.float32); C=T[M]; H=v[:,1].max(); y=p[:,1]/H; L=C@np.array([.11,.59,.3])
print('H',H); 
leg=(y<.195)&(y>.03); r=(C[:,2]-C[:,0]); med=np.median(C[leg&(L>90)],0); ml=med@np.array([.11,.59,.3]); sat=r/np.maximum(L,1); ms=(med[2]-med[0])/ml
bad=leg&((L<ml*.74)|(np.abs(sat-ms)>.42))
for yy in np.arange(.17,.26,.01): k=(np.abs(y-yy)<.005); print(round(yy,2),np.median(C[k],0).round())
# เอว: คราบเทาฟ้า
w=(y>.545)&(y<.80)&(np.abs(p[:,0]-np.median(v[:,0]))<95); mw=np.median(C[w&(L>90)],0); bw=w&(sat<ms*.45)&(L>60)&(y<.66); print('ขา',bad.sum(),leg.sum(),'เอว',bw.sum(),med,mw)
def fix(b,z,dl):
    g=z&~b; t=cKDTree(p[g]); 
    # ขยายขอบรอยเปื้อน
    d,_=cKDTree(p[b]).query(p[z],distance_upper_bound=dl); zz=np.where(z)[0]; b2=np.zeros(len(p),bool); b2[zz[d<dl]]=1; g=z&~b2; t=cKDTree(p[g]); d,j=t.query(p[b2],k=60); wt=1/(d+2)[...,None]; C[b2]=(C[g][j]*wt).sum(1)/wt.sum(1)
if bad.sum(): fix(bad,leg,3.)
if bw.sum(): fix(bw,w,3.)
# ผิวทั้งตัวสีเดียวกัน + กล้ามชัด (คำนวณบนตัว 3D ไม่มีรอยต่อ)
from scipy.ndimage import gaussian_filter,map_coordinates
L=C@np.array([.11,.59,.3]); hu=np.log(np.maximum(C,8)); hu=hu-hu.mean(1,keepdims=True); hm=np.log(mw)-np.log(mw).mean(); dh=np.linalg.norm(hu-hm,axis=1)
up=(y>.555)&(y<.875); lg=(y>.03)&(y<.2); reg=up|lg
sk=reg*np.clip((.62-dh)/.15,0,1)*np.clip((L-42)/30,0,1)
vx=7.; lo=p.min(0)-40; ij=(p-lo)/vx; sh=np.ceil(ij.max(0)+8).astype(int); ii=ij.round().astype(int); fl_=np.ravel_multi_index(ii.T,sh); n3=np.prod(sh)
def low(val,wt,sg):
    W_=gaussian_filter(np.bincount(fl_,wt,n3).reshape(sh).astype(np.float32),sg); o=np.stack([map_coordinates(gaussian_filter(np.bincount(fl_,wt*val[:,k],n3).reshape(sh).astype(np.float32),sg),ij.T,order=1)/np.maximum(map_coordinates(W_,ij.T,order=1),1e-6) for k in range(val.shape[1])],1); return o
g=sk+1e-4; lw=low(C,g,4.); LL=lw@np.array([.11,.59,.3]); Lm=float(np.median(L[(sk>.8)&up])); tgt=np.array([92,137,193.]); tgt*=Lm/(tgt@np.array([.11,.59,.3])); tl=tgt*(np.clip(LL/Lm,.45,1.5)**.55)[:,None]
det=np.clip(L/np.maximum(LL,8),.35,1.6)**1.12; cs=C/np.maximum(L,8)[:,None]; ct=tgt/(tgt@np.array([.11,.59,.3])); cl=lw/np.maximum(LL,8)[:,None]; ch=cs/np.maximum(cl,.05)*ct; ch=ct*.5+ch*.5
N_=(tl@np.array([.11,.59,.3])*det)[:,None]*ch; C=C*(1-sk[:,None])+N_.clip(0,255)*sk[:,None]; print('ผิวกลาง',Lm,'px',int((sk>.5).sum()))
# กางเกงสีเดียวกัน ไม่มีคราบ/เศษทอง
C=C.clip(0,255); L=C@np.array([.11,.59,.3]); pt=(y>.225)&(y<.525)&(sk<.05)&(np.abs(p[:,0]-np.median(v[:,0]))<175); red=(C[:,2]>C[:,1]*2.3)&(L>25); pt&=~red
mb=np.median(C[pt&(L>25)],0); lb=mb@np.array([.11,.59,.3]); flake=pt&(L>lb*2.3)&(y<.5)&(y>.24); print('กางเกง',mb,int(pt.sum()),'เศษ',int(flake.sum()))
if flake.any(): fix(flake,pt,4.)
L=C@np.array([.11,.59,.3]); g=pt+1e-4; lw=low(C,g,3.5); LL=np.maximum(lw@np.array([.11,.59,.3]),3); tb=np.array([34,50,74.]); lt=tb@np.array([.11,.59,.3]); det=np.clip(L/LL,.5,1.7); e=np.clip((y-.225)/.012,0,1)*np.clip((.525-y)/.012,0,1)*pt; N_=tb*((LL/lt)**.45*det)[:,None]; C=C*(1-e[:,None])+N_.clip(0,255)*e[:,None]
Sm=np.zeros(M.shape,np.float32); Sm[M]=sk; Gs=bleed(np.repeat(Sm[...,None],3,2),M); cv2.imwrite('x3/1_sk.png',(Sm[Gs[...,0],Gs[...,1]]*255).astype(np.uint8))
T[M]=C; G=bleed(T,M); cv2.imwrite('x3/1_t.png',T[G[...,0],G[...,1]].clip(0,255).astype(np.uint8),[16,1])
