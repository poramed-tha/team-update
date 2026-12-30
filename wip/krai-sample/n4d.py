# หน้าจากภาพถ่าย + ไรผม + สร้อยรอบคอ + แถบเส้นผม → n/t.png, n/face.png, n/fmask.png, n/mk.npz
import numpy as np,cv2,json; from n1 import *; from b3 import rast; from scipy.interpolate import RBFInterpolator; from scipy.spatial import cKDTree; from tx import bleed,smp
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1))
X=3072; HB=.16; d=np.load('n/m.npz'); V,f,uv,N,T=[d[k] for k in('v','f','uv','n','t')]; q=np.load('n/tex.npz'); C,p,nn,tp,A,old=[q[k] for k in('C','p','nn','tp','A','old')]; M=np.load('n/M.npy'); m=json.load(open('face2/meta.json'))['1']; D=np.load('n/old/head.npz')['D']; cx,cy,wd=m['c'][0]+D[0],m['c'][1]+D[1],m['w']; S=1024
ph=cv2.imread('face2/1_f.png').astype(np.float32); ph=cv2.resize(ph,(S,S)) if ph.shape[0]!=S else ph
PL=[((-14,1051.5),(-13.5,1051.5)),((13,1051.5),(13.5,1051.5)),((-36,1054),(-36.5,1054)),((37,1054),(36.5,1054)),((-24,1058.5),(-24,1058.5)),((23.5,1058.5),(24,1058.5)),((-24,1049.5),(-24,1049.5)),((23.5,1049.5),(24,1049.5)),((-13,1026),(-13,1026.5)),((14,1026),(13,1026.5)),((.5,1021.5),(0,1021)),((-19,1005.5),(-19.5,1005.5)),((20,1005.5),(19.5,1005.5)),((1,1011.5),(0,1011.5)),((1,1006),(0,1006)),((1,999.5),(0,999.5)),((1.5,974.5),(0,975)),((-27,985),(-32,983)),((30,985),(32,983)),((-19,979.5),(-17,976)),((21,979.5),(17,976)),((-35,993),(-40,994)),((39,993),(40,994)),((-40,1009),(-43.5,1009)),((45,1009),(43.5,1009)),((-46,1030),(-48.5,1030)),((48,1030),(48.5,1030)),((-48,1051),(-50,1051)),((47.5,1051),(50,1051)),((-40,1079),(-40,1079)),((40,1078),(40,1078)),((0,1079),(0,1079))]
fw=RBFInterpolator(np.array([b for a,b in PL],float),np.array([a for a,b in PL],float),smoothing=.4,kernel='thin_plate_spline')
g=np.stack(np.meshgrid(np.arange(0,S+16,16),np.arange(0,S+16,16)),-1).reshape(-1,2).astype(float); gu=np.c_[(g[:,0]-S/2)/S*wd,cy-(g[:,1]-S/2)/S*wd]; s=fw(gu); sx=((s[:,0]-cx)/wd*S+S/2).reshape(S//16+1,-1).astype(np.float32); sy=((cy-s[:,1])/wd*S+S/2).reshape(S//16+1,-1).astype(np.float32); G=np.arange(S,dtype=np.float32)/16; gx,gy=np.meshgrid(G,G); mx=cv2.remap(sx,gx,gy,1); my=cv2.remap(sy,gx,gy,1); F=cv2.remap(ph,mx,my,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).clip(0,255)
# หน้าในกรอบ: ตัดผม/พื้นหลัง, ปรับสีเข้ากับผิวตัว
yy,xx=np.mgrid[0:S,0:S]; ux=(xx-S/2)/S*wd; uy=cy-(yy-S/2)/S*wd; BASE=np.array([77,133,210],np.float32)
ck=(np.abs(np.abs(ux)-26)<9)&(np.abs(uy-1031)<8); gain=BASE/np.median(F[ck],0); print('แก้ม',np.median(F[ck],0),gain); F=(F*(gain**.55)).clip(0,255)
km=((np.abs(ux)<60)&~((uy>1040)&(uy<1082))&~((np.abs(ux)<24)&(uy>994)&(uy<1034))&(F.sum(2)>300)).astype(np.float32); kb_=cv2.GaussianBlur(km,(0,0),40)+1e-3; low=cv2.GaussianBlur(F*km[...,None],(0,0),40)/kb_[...,None]; ew=np.maximum(sm(20,36,np.abs(ux)),1-sm(980,994,uy))*(1-sm(1030,1046,uy)); F=F*(1+(np.clip(BASE/(low+1),.8,1.2)-1)*(ew*.85)[...,None]); F=F.clip(0,255)
# โทนแสงบนหน้าให้ตรงภาพต้นแบบ
rf=cv2.imread('x3/1_t0.jpg')[:,1024:].astype(np.float32); FL=[((470,93),(-24.5,1053.5)),((552,93),(24.5,1053.5)),((512,145),(0,1021)),((512,173),(0,1006)),((480,175),(-19.5,1005.5)),((543,175),(19.5,1005.5)),((512,226),(0,975)),((433,117),(-48,1040)),((594,117),(48,1040)),((445,180),(-40,1000)),((580,180),(40,1000)),((470,60),(-26,1080)),((552,60),(26,1080))]; ft=RBFInterpolator(np.array([b for a,b in FL],float),np.array([a for a,b in FL],float),smoothing=3.,kernel='thin_plate_spline'); s=ft(gu); m1=cv2.remap(s[:,0].reshape(S//16+1,-1).astype(np.float32),gx,gy,1); m2=cv2.remap(s[:,1].reshape(S//16+1,-1).astype(np.float32),gx,gy,1); RFc=cv2.remap(rf,m1,m2,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).clip(1,255); cv2.imwrite('../h3.jpg',np.hstack([F,RFc]).clip(0,255).astype(np.uint8))
B1=lambda a:cv2.GaussianBlur(a,(0,0),17); F=(F*np.clip((B1(RFc)+3)/(B1(F)+3),.6,1.7)**(.85*sm(1050,1034,-uy*-1) if 0 else .85*(1-sm(1032,1048,uy)))[...,None]).clip(0,255); ew2=(sm(26,42,np.abs(ux))*(1-sm(1040,1050,uy)))[...,None]*.6; F=F*(1-ew2)+BASE*ew2
# ขอบหน้า: กว้างตามโครงจริง + มุมผิว
Pp=np.c_[(V[:,0])/wd*S+S/2,S/2-(V[:,1]-cy)/wd*S,V[:,2]/wd*S].astype(np.float32); fs=f[(T[f[:,0]]==0)|(T[f[:,0]]==8)]; Z,fi,bc=rast(Pp,fs,S,S); h=fi>=0; nz=np.zeros((S,S),np.float32); nz[h]=(N[fs[fi[h]]]*bc[h][...,None]).sum(1)[:,2]; nz=cv2.GaussianBlur(nz,(0,0),6)
eg=np.interp(uy,[972,980,990,1000,1015,1035,1060,1080],[14,24,32,36,40,43,43,41]); mk=(1-sm(-19,0,np.abs(ux)-eg))*sm(971,981,uy)*(1-sm(1080,1086,uy)); mk=np.maximum(mk*sm(.12,.42,nz),0); eye=(np.abs(np.abs(ux)-24.5)<16)&(np.abs(uy-1054)<9); mk=cv2.GaussianBlur(np.where(eye,1,mk).astype(np.float32),(0,0),5); np.savez('n/face.npz',F=F.astype(np.float32),mk=mk)
# ลงผิวส่วนหัว
hd=((tp==0)|(tp==8))&(p[:,1]>960); a=np.c_[p[hd,0]/wd*S+S/2,S/2-(p[hd,1]-cy)/wd*S].astype(np.float32); inb=(a>2).all(1)&(a<S-3).all(1)&(nn[hd,2]>-.1)&(p[hd,2]>40); wm=smp(np.dstack([mk]*3).astype(np.float32),a[:,0].clip(0,S-1),a[:,1].clip(0,S-1),cv2.INTER_LINEAR)[:,0]*inb; fc=smp(F,a[:,0].clip(0,S-1),a[:,1].clip(0,S-1),cv2.INTER_LINEAR); C[hd]=C[hd]*(1-wm[:,None])+fc*wm[:,None]
mz=hd.copy(); mz[hd]=(p[hd,2]>70)&(np.abs(p[hd,0])<21)&(np.abs(p[hd,1]-1006)<6); zf_=p[mz][:,2].max(); mi=mz&((nn[:,2]<.25)&(p[:,2]<zf_-3)|(p[:,2]<zf_-12)); C[mi]=np.array([38,34,72.])
# หูอมแดงเล็กน้อย + ไรผม
k=(tp==0)&(np.abs(p[:,0])>49)&(p[:,1]>1015)&(p[:,1]<1062); C[k]*=np.array([.9,.93,1.01])
az=np.degrees(np.arctan2(np.abs(p[:,0]),p[:,2]-14)); hl=np.interp(az,[0,40,55,70,85,110,140,180],[1088,1086,1080,1062,1052,1042,1036,1034]); hc=(tp==0)*sm(-7,9,p[:,1]-hl)*(p[:,1]>985)*(1-((np.abs(p[:,0])>51)&(p[:,1]<1064))*1.); hc=hc[:,None]; C=C*(1-hc)+np.array([20,23,30],np.float32)*hc
# สร้อยต่อรอบคอ
L0=old.sum(1); fr=(tp==0)&(p[:,2]>20)&(np.abs(p[:,0])>25)&(np.abs(p[:,0])<60)&(p[:,1]>880)&(p[:,1]<922); r=old[:,2]/(old[:,0]+1); gd=fr&(r>np.percentile(r[fr],99.2)); 
print('สร้อย',[(int(x0),p[gd&(np.abs(p[:,0]-x0)<4)].mean(0).round(1).tolist()) for x0 in(-50,-40,-30,30,40,50) if (gd&(np.abs(p[:,0]-x0)<4)).any()])
np.savez('n/mk.npz',hc=hc[:,0],wm=0)
# แถบเส้นผม 24 ช่อ
full=np.zeros((X,X,3),np.float32); full[M]=C; g_=bleed(full,M); o=full[g_[...,0],g_[...,1]]
y0=int((1-HB)*X); H=X-y0; R=np.random.default_rng(2); W_=int(X*.6)//24
Al=np.full((X,X),255,np.uint8)
for i in range(24):
    x=(np.arange(W_)+.5)/W_; v_=((np.arange(H)+.5)/H); al=np.zeros((H,W_),np.float32); lum=np.zeros((H,W_),np.float32)
    n_=26; lm=np.zeros((H,W_),np.float32); 
    for q in R.permutation(n_):
        c0=(q+.5)/n_; ph,fr=R.uniform(0,6.3),R.uniform(3,7); am=R.uniform(.01,.045); L_=R.uniform(.62,1.0) if .12<c0<.88 else R.uniform(.45,.9); cx_=c0+am*np.sin(v_*fr+ph)*v_+(.5-c0)*.55*sm(.45,1.,v_/L_*.98); s0=R.uniform(0,.10); wd_=(.030*(1-sm(.35,1.,v_/L_))+.006)*(v_<L_)*sm(s0,s0+.06,v_); g=np.clip(1.15-np.abs(x[None]-cx_[:,None])/(wd_[:,None]+1e-6)*.9,0,1)*(v_<L_)[:,None]; b0=R.uniform(.55,1.25); m_=g>.05; lm=np.where(m_,lm*(1-g)+b0*g*(.75+.35*np.clip(1-np.abs(x[None]-cx_[:,None]-.005)/(wd_[:,None]+1e-6),0,1)),lm); al=np.maximum(al,g)
    al=np.maximum(al,((v_[:,None]<.30+.12*np.sin(x*23+i)[None])&(v_[:,None]>.03+.07*np.abs(np.sin(x*31+i*2))[None]+.10*(np.abs(x-.5)*2)[None]**2)&(np.abs(x-.5)<.47)[None]).astype(np.float32)); lm=np.where(lm<.3,.38,lm); br=(.45+.6*sm(0,.4,v_))*(1-.15*sm(.8,1,v_)); tone=R.uniform(.88,1.14); lum=lm*br[:,None]; o[y0:,i*W_:(i+1)*W_]=(np.array([12,18,35],np.float32)*tone)*lum[...,None]; Al[y0:,i*W_:(i+1)*W_]=(al*255).astype(np.uint8)
cv2.imwrite('n/al.png',Al)
ref=cv2.imread('x3/1_t0.jpg')[:,1024:]
for x0,y00,w_,h_,s_,X0 in((400,660,300,225,2,1880),(495,355,45,55,8,2500)): o[y0+12:y0+12+h_*s_,X0:X0+w_*s_]=cv2.resize(ref[y00:y00+h_,x0:x0+w_],None,fx=s_,fy=s_,interpolation=cv2.INTER_CUBIC)
cv2.imwrite('n/t.png',o.clip(0,255).astype(np.uint8),[16,1]); cv2.imwrite('../h1.jpg',np.hstack([F,np.dstack([mk*255]*3),F*mk[...,None]+BASE*(1-mk[...,None])]))
def view(ang,c,w,S=900):
    t=np.radians(ang); r=lambda a:np.c_[a[:,0]*np.cos(t)-a[:,2]*np.sin(t),a[:,1],a[:,0]*np.sin(t)+a[:,2]*np.cos(t)]; P=r(V-c); P=np.c_[P[:,0]/w*S+S/2,S/2-P[:,1]/w*S,P[:,2]/w*S].astype(np.float32); Z,fi,bc=rast(P,f,S,S); h=fi>=0; u=(uv[f[fi[h]]]*bc[h][...,None]).sum(1).astype(np.float32)*X-.5; nv=(r(N)[f[fi[h]]]*bc[h][...,None]).sum(1); nv/=np.linalg.norm(nv,axis=1,keepdims=True)+1e-9; l=np.array([-.4,.5,.77]); out=np.full((S,S,3),90,np.float32); out[h]=smp(o.astype(np.float32),u[:,0],u[:,1],cv2.INTER_LINEAR)*(.5+.6*np.clip(nv@l,0,1))[:,None]; return out
cv2.imwrite('../n5.jpg',np.vstack([np.hstack([view(a,np.array([0,1040,20]),230) for a in(0,45,90)]),np.hstack([view(0,np.array([0,830,0]),420),view(180,np.array([0,900,0]),520),view(35,np.array([0,830,0]),420)])]))
