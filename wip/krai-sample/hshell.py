# เปลือกผม+ผ้าคาดหัว: สีจากภาพวาด 4 มุม ลงตาราง (มุมรอบหัว × มุมก้ม) → n/hs.npz
import numpy as np,cv2; from b3 import rast; from tx import cam,smp
from scipy.ndimage import gaussian_filter,median_filter,label
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1))
q=np.load('n/sr.npz'); r,C,D=q['r'].astype(np.float32),q['C'],q['D']; nP,nA=r.shape; PM=155.; W,H=1860,470; S=1024
pad=lambda a,n:np.concatenate([a[:,-n:],a,a[:,:n]],1)
def gf(a,s,sx=None): n=40; return gaussian_filter(pad(a,n),(s,sx or s),mode='nearest')[:,n:-n]
r=np.where(r==0,np.median(r[-60:]),r); r1=median_filter(pad(r,40),(5,5))[:,40:-40]
rs=gf(np.maximum(r1,gf(r1,3)),1.8)          # ผิวเรียบแต่เก็บสันปอยผม
def at(rr,A,P): # รัศมีที่มุมใดๆ
    x=((A+np.pi)/(2*np.pi)*nA-.5).astype(np.float32); y=(P/np.radians(PM)*nP-.5).astype(np.float32); return cv2.remap(pad(rr.astype(np.float32),20),x+20,y,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
A,P=np.meshgrid((np.arange(W)+.5)/W*2*np.pi-np.pi,(np.arange(H)+.5)/H*np.radians(PM)); dr=np.stack([np.sin(P)*np.sin(A),np.cos(P),np.sin(P)*np.cos(A)],-1)
def nrm(pp): a=np.gradient(pp,axis=1); b=np.gradient(pp,axis=0); n=np.cross(b,a); n/=np.linalg.norm(n,axis=-1,keepdims=True)+1e-9; return n*np.sign((n*dr).sum(-1,keepdims=True))
R1=at(gf(r1,2.6),A,P); p=C+dr*R1[...,None]; nn=nrm(C+dr*at(gf(r1,14),A,P)[...,None])
o=np.load('c4/1.npz'); v,f,hd=o['v'].astype(np.float32),o['f'],o['hd']; H_=v[:,1].max(); hv=v[hd]; c0=np.array([np.median(v[:,0]),0,np.median(v[:,2])],np.float32); hc=np.array([np.median(hv[:,0]),0,(np.percentile(hv[:,2],3)+np.percentile(hv[:,2],97))/2],np.float32); hy=(hv[:,1].min()+hv[:,1].max())/2-4
po=(p-D).reshape(-1,3).astype(np.float32); n_=nn.reshape(-1,3); L=[]
for nme,ang,c,w_ in(('t0',0,c0+[0,H_*.70,0],620),('h45',45,hc+[0,hy,0],330),('h315',315,hc+[0,hy,0],330),('h180',180,hc+[0,hy,0],330)):
    im=cv2.imread(f'x3/1_{nme}.jpg'); lf=im[:,:S]; im=im[:,S:].astype(np.float32); m=(np.abs(lf.astype(int)-140).max(2)>7).astype(np.uint8); m=cv2.erode(cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5))),np.ones((3,3)))
    k=cam(po,ang,c.astype(np.float32),S/w_); Pv=cam(v,ang,c.astype(np.float32),S/w_); Z,_,_=rast(Pv,f,S,S); t=np.radians(ang); g=n_[:,0]*np.sin(t)+n_[:,2]*np.cos(t); ix=k[:,0].round().astype(int); iy=k[:,1].round().astype(int); ok=(ix>3)&(iy>3)&(ix<S-4)&(iy<S-4); ix,iy=ix.clip(0,S-1),iy.clip(0,S-1); vis=np.clip(1-(k[:,2]-Z[iy,ix]-14)/16,0,1) if Z[S//2,S//2]<k[:,2].max()+999 else 1
    wt=ok*m[iy,ix]*vis*np.clip((g-.12)/.6,0,1)**2; col=smp(im,k[:,0].clip(0,S-1),k[:,1].clip(0,S-1),cv2.INTER_CUBIC).clip(0,255); L.append((nme,wt.reshape(H,W),col.reshape(H,W,3))); print(nme,wt.mean().round(3))
AZ=np.degrees(A); PH=np.degrees(P); Y=C[1]+(R1*dr[...,1]); wr=lambda a,s_:cv2.GaussianBlur(np.concatenate([a[:,-80:],a,a[:,:80]],1),(0,0),s_)[:,80:-80]
hair=lambda c:(c.sum(-1)<200)&(c[...,2]<c[...,1]*2.0+14)
red=lambda c:(c[...,2]>c[...,1]*2.35)&(c[...,2]>70)
V={a:(w,c) for a,w,c in L}
# โทนผมทุกมุมให้เท่ากัน (น้ำตาลดำตามภาพ)
TG=np.array([20,23,33.]); 
def tone(c,w):
    h=hair(c)&(w>.2); lo=wr((c*h[...,None]).astype(np.float32),25)/(wr(h.astype(np.float32),25)[...,None]+1e-3); md=np.median(c[h],0); g=TG/(md*.6+lo*.4+4); k=wr(hair(c).astype(np.float32),1.2)[...,None]; return c*(1-k)+(c*g.clip(.35,2.2))*k
W_=np.stack([w*(3. if a=='t0' else 1.) for a,(w,c) in V.items()]); 
# หน้า: ผ้าคาด/ผมหน้าใช้ภาพเฉียงซ้าย-ขวา แบ่งครึ่ง; t0 เฉพาะกลางหน้า
W_[0]*=(1-sm(16,30,np.abs(AZ))); W_=np.stack([wr(x.astype(np.float32),5) for x in W_])**2; W_/=W_.sum(0)+1e-6
cc=np.stack([tone(c,w) for w,c in V.values()]); T=(cc*W_[...,None]).sum(0); cov=wr((np.stack([w for w,_ in V.values()]).max(0)>.01).astype(np.float32),2)
# เติมที่มุมกล้องไม่เห็น
hole=((W_.sum(0)<.5)|(np.stack([w for w,_ in V.values()]).max(0)<.004)).astype(np.uint8)
def wrapinp(im,m,rad=7): z=np.concatenate([im[:,-200:],im,im[:,:200]],1).clip(0,255).astype(np.uint8); mm=np.concatenate([m[:,-200:],m,m[:,:200]],1).astype(np.uint8); return cv2.inpaint(z,mm,rad,cv2.INPAINT_TELEA)[:,200:-200].astype(np.float32)
gy=((T.max(-1)-T.min(-1)<34)&(T.sum(-1)>165)); gy=cv2.dilate(gy.astype(np.uint8),np.ones((9,9))); hole=np.maximum(hole,gy); T=wrapinp(T,hole)
yy,xx=np.mgrid[0:H,0:W]; X0,X1=92,1762; mx=np.where(xx<X0,2*X0-xx,np.where(xx>X1,2*X1-xx,xx)).astype(np.float32); T=cv2.remap(T.astype(np.float32),mx,yy.astype(np.float32),cv2.INTER_LINEAR)
k=(.5*np.clip(1-xx/40.,0,1)+.5*np.clip(1-(W-1-xx)/40.,0,1))[...,None]; T=T*(1-k)+T[:,::-1]*k
band=red(T)&(yy>185)&(yy<315); band=cv2.morphologyEx(band.astype(np.uint8),cv2.MORPH_OPEN,np.ones((7,7))); band=cv2.morphologyEx(band,cv2.MORPH_CLOSE,np.ones((9,9)))
bt=np.full(W,np.nan); bb=bt.copy()
for x in range(W):
    z=np.where(band[:,x])[0]
    if len(z)>18: bt[x],bb[x]=np.percentile(z,2),np.percentile(z,98)
ok=~np.isnan(bt)&((np.arange(W)<610)|(np.arange(W)>1235)); X_=np.arange(W); from numpy.polynomial import Polynomial as Py
sg=(X_<790)|(X_>1090); cs=lambda y,k,dg:Py.fit(X_[k],y[k],dg)(X_)
Lf=ok&(X_<700); Rt=ok&(X_>1100); top_=np.where(X_<930,cs(bt,Lf,3),cs(bt,Rt,3)); bot_=np.where(X_<930,cs(bb,Lf,3),cs(bb,Rt,3)); av=(top_[0]+top_[-1])/2; bv_=(bot_[0]+bot_[-1])/2; e_=np.clip(1-np.minimum(X_,W-1-X_)/150,0,1); top_=top_*(1-e_)+av*e_; bot_=bot_*(1-e_)+bv_*e_
top_=np.interp(X_,[0,160,420,620,720,1130,1240,1400,1560,1700,1859],[228,222,205,209,214,214,211,208,222,231,228]).astype(float); bot_=np.interp(X_,[0,160,420,620,720,1130,1240,1400,1560,1700,1859],[303,304,284,259,250,240,250,264,292,306,303]).astype(float); from scipy.ndimage import gaussian_filter1d as g1; top_=g1(top_,28,mode='wrap'); bot_=g1(bot_,28,mode='wrap')
wb_=(R0:=np.random.default_rng(3)).normal(size=W); from scipy.ndimage import gaussian_filter1d as g1; wt_=g1(wb_,5,mode='wrap'); wt_=wt_/wt_.std()*.0; top_=top_+wt_
jy=(yy-225)/40.; cut=lambda x0,sl,sd:x0+sl*jy
spk=np.zeros(W); x=760
while x<1100: w_=int(R0.integers(16,46)); t=np.arange(w_)/w_; spk[x:x+w_]=np.maximum(spk[x:x+w_],0.*np.sin(np.pi*t**R0.uniform(.6,1.6))**1.5); x+=int(w_*.8)
sideb=((xx<cut(648,-34,0))|(xx>cut(1196,38,2)))&(yy>top_)&(yy<bot_); ftop=211+((X_-928)/140.)**2*18+spk; frontb=(xx>cut(790,-26,1))&(xx<cut(1066,20,3))&(yy>ftop)&(yy<251); clean=sideb|frontb
rd_=T*band[...,None]; col_=(wr(rd_.astype(np.float32),18)/(wr(band.astype(np.float32),18)[...,None]+1e-3)); gb=cv2.erode(band,np.ones((5,5)))[...,None]; T=np.where(clean[...,None]&(gb==0),col_,T); rt=(T.sum(-1,keepdims=True)+1)/(col_.sum(-1,keepdims=True)+1); T=np.where(clean[...,None],col_*(1+(rt.clip(.8,1.25)-1)*.4),T)
u_=np.clip((yy-np.where(frontb,ftop,top_))/np.maximum(np.where(frontb,251-ftop,bot_-top_),1),0,1); fold=1-.35*(1-sm(0,.10,u_))-.30*sm(.9,1,u_)+.06*np.sin(u_*17+np.sin(AZ*.05)*2); T=np.where(clean[...,None],T*fold[...,None],T)
kr=(~clean)&(T[...,2]>T[...,1]*1.9)&(yy>180)&(yy<320); T=np.where(kr[...,None],TG*1.15,T); band=clean.astype(np.uint8)
h=((T.sum(-1)<np.where(np.abs(AZ)<70,165,215))&(T[...,2]<T[...,1]*2.6+18)).astype(np.uint8); m=np.maximum(h,band); m[252:,745:1086]=0; m[405:,560:1290]=0
mv=np.load('n/body.npz')['mhv'][:13378]; ears=np.zeros((H,W),np.uint8)
for sx in(-1,1):
    e=mv[(mv[:,0]*sx>54)&(mv[:,1]>1012)&(mv[:,1]<1068)&(mv[:,2]>-30)&(mv[:,2]<45)]-C; ea=np.arctan2(e[:,0],e[:,2]); ep=np.arccos(e[:,1]/np.linalg.norm(e,axis=1)); q_=np.c_[(ea+np.pi)/(2*np.pi)*W,ep/np.radians(PM)*H].astype(np.float32); print('หู',q_.min(0).round(),q_.max(0).round()); cv2.fillConvexPoly(ears,cv2.convexHull(q_).astype(np.int32),1)
ears=cv2.dilate(ears,np.ones((5,5))); ears[:275]=0
side=(yy>252)&(yy<405)&(((xx>560)&(xx<760))|((xx>1070)&(xx<1290))); lock=np.zeros((H,W),np.uint8)
for pg in([(560,240),(748,240),(741,258),(728,280),(716,305),(708,335),(704,362),(699,391),(688,377),(676,352),(668,372),(660,345),(650,318),(640,300),(560,300)],[(1080,240),(1088,256),(1101,280),(1112,308),(1120,332),(1133,322),(1142,345),(1159,377),(1163,345),(1170,330),(1178,352),(1186,334),(1200,345),(1212,318),(1232,300),(1300,300),(1300,240)]): cv2.fillPoly(lock,[np.array(pg,np.int32)],1)
m=np.where(side,lock,m); m[(yy>250)&(yy<340)&(((xx>455)&(xx<=565))|((xx>=1285)&(xx<1410)))]=1; m[ears>0]=0; m[252:,748:1080]=0
m[:180]=1; bk=np.abs(AZ)>98; m[(yy>300)&bk]=1
# ปลายผมต้นคอ: ปอยแหลมลดหลั่น
R=np.random.default_rng(5); hem=np.zeros(W); x=0
while x<W:
    w_=R.integers(26,58); d_=R.uniform(14,46); t=np.arange(w_)/w_; pk=R.uniform(.3,.7); q=np.where(t<pk,(t/pk)**1.7,((1-t)/(1-pk))**1.3); hem[x:x+w_]=np.maximum(hem[x:x+w_],(d_*q)[:max(0,W-x)]); x+=int(w_*.72)
base_=np.interp(np.abs(AZ[0]),[88,105,125,180],[428,424,414,408]); m[(yy>base_+hem)&bk]=0
n_c,lb,st,_=cv2.connectedComponentsWithStats(cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3))),connectivity=8); big=lb==1+st[1:,4].argmax(); m=(big&(m>0)).astype(np.uint8); m[(yy>base_+hem)&(np.abs(AZ)>88)]=0; m=np.where(yy>380,cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5))),m); inv=1-m; n_c,lb,st,_=cv2.connectedComponentsWithStats(inv); 
for i in range(1,n_c):
    if st[i,4]<500: m[lb==i]=1
m=np.where((yy>250)&(yy<440)&(np.abs(AZ)<100),cv2.medianBlur(m,9),m); m=np.where((yy>395)&(np.abs(AZ)<=100),cv2.medianBlur(m,21),m)
al=np.clip((wr(m.astype(np.float32),1.6)-.5)*2.4+.5,0,1)
# เส้นผมละเอียดตามแนวหวี (ไล่เส้นบนผิวทรงกลม)
no=R.normal(size=(H,W)).astype(np.float32); no=wr(no,.8); no/=no.std(); s3=dr; up=sm(300,235,yy)[...,None]; g=up*np.stack([.75*np.tanh(s3[...,0]*3),-.45+0*AZ,-.8+0*AZ],-1)+(1-up)*np.stack([.1*s3[...,0],-1+0*AZ,-.25+0*AZ],-1); g=g-dr*(g*dr).sum(-1,keepdims=True); eA=np.stack([np.cos(A),0*A,-np.sin(A)],-1); eP=np.stack([np.cos(P)*np.sin(A),-np.sin(P),np.cos(P)*np.cos(A)],-1); dx=(g*eA).sum(-1)/np.maximum(np.sin(P),.08)*W/(2*np.pi); dy=(g*eP).sum(-1)*H/np.radians(PM); ln=np.hypot(dx,dy)+1e-6; ln=np.maximum(ln,1e-3); dx,dy=(dx/ln).astype(np.float32),(dy/ln).astype(np.float32); lic=no.copy()
for sg in(1,-1):
    x_,y_=xx.astype(np.float32),yy.astype(np.float32)
    for i in range(34): a=cv2.remap(dx,x_%W,y_,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); b=cv2.remap(dy,x_%W,y_,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); x_=x_+sg*a*1.2; y_=np.clip(y_+sg*b*1.2,0,H-1); lic+=cv2.remap(no,x_%W,y_,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
lic/=lic.std(); hm=wr((h*(1-band)).astype(np.float32),2.); T=T*(1+hm*(.2*lic).clip(-.5,.8))[...,None]
no=wr(R.normal(size=(H,W)).astype(np.float32),4.); no/=no.std(); l2=no.copy()
for sg in(1,-1):
    x_,y_=xx.astype(np.float32),yy.astype(np.float32)
    for i in range(50): a=cv2.remap(dx,x_%W,y_,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); b=cv2.remap(dy,x_%W,y_,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); x_=x_+sg*a*2; y_=np.clip(y_+sg*b*2,0,H-1); l2+=cv2.remap(no,x_%W,y_,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
l2/=l2.std(); T=T*(1+hm*(.17*l2).clip(-.4,.5))[...,None]
zs=(((np.abs(AZ)<82)&(yy>247)|(np.abs(AZ)<98)&(yy>285)&(yy<350))&(band==0)); kz=wr(zs.astype(np.float32),2)[...,None]; T=T*(1-kz)+(TG*.62*(1+(.24*lic+.2*l2).clip(-.6,.9))[...,None])*kz
tl=T.sum(-1); tm=wr(tl.astype(np.float32),14); T=np.where((band==0)[...,None],T*((tm/62.)**-.55*.92)[...,None],T)
nb_=1-wr(band.astype(np.float32),1.)[...,None]; lu=T.sum(-1,keepdims=True); lu=np.where(lu>150,150+(lu-150)*.25,lu); T=T*(1-nb_)+TG/TG.sum()*lu*nb_
b=wr(band.astype(np.float32),2)[...,None]; T=T*(1+b*.18*np.clip((np.abs(AZ)-25)/20,0,1)[...,None])
_,lab=cv2.distanceTransformWithLabels((al<.75).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); ys,xs=np.where(al>=.75); LL=np.zeros((lab.max()+1,2),int); LL[lab[ys,xs]]=np.c_[ys,xs]; T=T[LL[lab][...,0],LL[lab][...,1]]
# โครงเปลือก
GA,GP=176,84; ga=np.arange(GA+1)/GA*2*np.pi-np.pi; gp=(np.arange(GP+1)/GP*np.radians(PM)); a,p_=np.meshgrid(ga,gp); rq=np.minimum(r1,gf(r1,16)+6); rq=np.minimum(rq,gf(rq,9)+5); R2=at(gf(rq,2.3),a,p_); R2[0]=R2[0].mean(); ed=np.stack([np.sin(p_)*np.sin(a),np.cos(p_),np.sin(p_)*np.cos(a)],-1); uu=(a+np.pi)/(2*np.pi); vv=p_/np.radians(PM); ka=cv2.dilate(al.astype(np.float32),np.ones((15,31)))
np.savez('n/hs.npz',T=T.clip(0,255).astype(np.float32),al=al,hm=hm,band=cv2.remap(wr(cv2.dilate(band,np.ones((25,9))).astype(np.float32),3),(uu*W-.5).clip(0,W-1).astype(np.float32),(vv*H-.5).clip(0,H-1).astype(np.float32),1),r=R2,d=ed,u=uu,vv=vv,keep=cv2.remap(ka,(uu*W-.5).clip(0,W-1).astype(np.float32),(vv*H-.5).clip(0,H-1).astype(np.float32),1)>.05,C=C)

cv2.imwrite('../s2.jpg',np.vstack([T,T*al[...,None]+np.array([90,140,60])*(1-al[...,None])]).clip(0,255).astype(np.uint8))
