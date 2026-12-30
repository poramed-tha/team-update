# UV + สีตั้งต้นจากภาพที่ผู้ใช้เลือก → n/m.npz, n/t0.png
import numpy as np,cv2,json,xatlas,subprocess; from n1 import *; from n3 import pose,BI; from b3 import rast; from scipy.interpolate import RBFInterpolator; from tx import bleed,smp,cam
X=3072; S=1024
d=np.load('n/body.npz'); J=dict(np.load('n/base.npz')); H=np.load('n/head.npz'); v,f,w,t=d['v'],d['f'],d['w'],d['t']; off=int(H['off'])
n=vn(v,f); sv=v.copy(); sv[t==5]*=1.75; sv[(t==0)&(v[:,1]<60)]*=1.3
at=xatlas.Atlas(); at.add_mesh(sv.astype(np.float32),f.astype(np.uint32),n.astype(np.float32)); co=xatlas.ChartOptions(); co.max_cost=9.; co.normal_deviation_weight=1.2; po=xatlas.PackOptions(); po.resolution=2048; po.padding=5; po.bilinear=True; at.generate(co,po); vm,f2,uv=at[0]; print('ชาร์ต',at.chart_count,at.width,at.height)
uv=uv.astype(np.float32); f2=f2.astype(np.int32); V=v[vm]; N=n[vm]; W=w[vm]; T=t[vm]; Pp,Np=pose(V,W,J,N); np.savez('n/m.npz',v=V,f=f2,uv=uv,n=N,w=W,t=T,pv=Pp,pn=Np,vm=vm)
fp=f; pv,pn=pose(v,w,J,n); np.savez('n/p.npz',v=pv,f=fp,n=pn); subprocess.run(['../dl/bv/bin/python','n4a.py'],check=True); ao=np.load('n/ao.npy')[vm]
P=np.c_[uv*X,np.zeros(len(uv))].astype(np.float32); _,fi,bc=rast(P,f2,X,X); M=fi>=0; ff=f2[fi[M]]; b=bc[M][...,None].astype(np.float32); it=lambda a:(a[ff]*(b if a.ndim>1 else b[...,0])).sum(1)
p,nn,A=it(Pp),it(Np),it(ao); nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-9; tp=T[ff[:,0]]; r0=it(V)
COL=np.array([[92,142,205],[36,58,86],[34,34,128],[40,62,98],[40,140,205],[0,0,0]],np.float32); L=np.array([-.3,.62,.72]); L/=np.linalg.norm(L); sh=.97+.06*nn[:,1]; C=COL[tp]*(sh*(.5+.5*A))[:,None]; QI=np.zeros(len(p),np.float32); PJ=[]
# หัวเดิม
od=np.load('c4/1.npz')['uv']; ouv=np.zeros((len(v),2),np.float32); ouv[off:off+len(H['idx'])]=od[H['idx']]; q=it(ouv[vm]); ot=cv2.imread('x3/1_raw.png').astype(np.float32); h=tp==5; C[h]=smp(ot,q[h,0]*ot.shape[1]-.5,q[h,1]*ot.shape[0]-.5,cv2.INTER_LINEAR)
# ภาพที่เลือก → ตัวใหม่ (TPS)
Lt=[((405,460),(408,528)),((640,460),(615,528)),((516,637),(513,672)),((360,690),(358,709)),((664,690),(670,709)),((516,690),(513,709)),((336,445),(315,467)),((693,445),(713,475)),((341,530),(321,541)),((696,530),(704,541)),((360,636),(364,636)),((664,636),(661,636)),((291,323),(274,323)),((243,382),(201,398)),((731,329),(758,323)),((784,392),(822,398)),((206,530),(170,530)),((153,657),(133,679)),((285,636),(235,679)),((819,530),(861,530)),((874,657),(899,680)),((736,636),(790,690)),((453,244),(435,244)),((584,244),(586,244)),((513,302),(513,307)),((434,286),(413,299)),((614,286),(604,299)),((516,482),(513,546)),((336,520),(312,530)),((700,520),(716,535))]
Lb=[((222,577),(204,610)),((404,577),(366,610)),((614,577),(658,610)),((801,577),(821,610)),((510,264),(511,249)),((169,455),(182,482)),((853,455),(844,482)),((452,455),(442,482)),((556,455),(584,482)),((322,0),(330,0)),((714,0),(695,0)),((261,142),(285,142)),((760,142),(744,142)),((222,620),(208,650)),((404,620),(360,650)),((614,620),(664,650)),((801,620),(818,650))]
Lbk=[((366,636),(364,647)),((657,636),(660,647)),((366,668),(358,712)),((657,668),(668,712)),((520,668),(513,712)),((347,509),(318,522)),((689,509),(707,522)),((307,318),(274,301)),((732,318),(758,301)),((242,419),(201,398)),((801,419),(822,398)),((207,530),(178,530)),((822,530),(857,530)),((141,684),(117,704)),((883,684),(907,704)),((260,742),(226,743)),((742,732),(797,743)),((440,238),(438,237)),((583,238),(586,237)),((520,318),(513,318)),((520,509),(513,509)),((518,636),(513,647))]
Lbb=[((169,424),(182,482)),((855,424),(844,482)),((232,551),(204,575)),((416,592),(366,580)),((619,592),(658,580)),((805,551),(821,575)),((510,260),(511,252)),((322,0),(330,0)),((702,0),(695,0)),((280,142),(285,142)),((757,142),(744,142)),((460,424),(442,482)),((566,424),(584,482))]
Lsf=[((218,630),(208,630)),((428,630),(338,630)),((230,842),(206,842)),((314,842),(264,842)),((627,630),(688,630)),((801,630),(818,630)),((715,842),(760,842)),((796,842),(820,842))]
Lsb=[((225,640),(206,625)),((391,640),(335,625)),((216,850),(204,842)),((320,850),(262,842)),((632,640),(690,625)),((800,640),(820,625)),((705,850),(762,842)),((808,850),(822,842))]
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
for nme,Lm,cy,wd,z,ang,y0,y1 in(('t0',Lt,810,620,0,0,255,1100),('b0',Lb,312,640,1,0,-9,1100),('t180',Lbk,810,620,0,180,275,1100),('b180',Lbb,312,640,1,180,-9,1100),('b0',Lsf,312,640,0,0,560,835),('b180',Lsb,312,640,0,180,560,835)):
    J_=cv2.imread(f'x3/1_{nme}.jpg'); im=J_[:,S:].astype(np.float32); al=(np.abs(J_[:,:S].astype(int)-140).max(2)>7).astype(np.uint8); al=cv2.morphologyEx(al,cv2.MORPH_OPEN,np.ones((5,5))); al=cv2.GaussianBlur(cv2.erode(al,np.ones((13,13))).astype(np.float32),(0,0),3)
    a=np.array([x[1] for x in Lm],float); bb=np.array([x[0] for x in Lm],float); f_=RBFInterpolator(a,bb,smoothing=8.,kernel='thin_plate_spline'); cc_=np.array([0,cy,0],np.float32); r=cam(p.astype(np.float32),ang,cc_,S/wd); fz=nn[:,2]*(1 if ang==0 else -1); k=(tp==z)&(fz>.1)&(r[:,0]>0)&(r[:,0]<S)&(r[:,1]>y0)&(r[:,1]<min(S,y1))
    Pv=cam(Pp.astype(np.float32),ang,cc_,S/wd); Z,_,_=rast(Pv,f2,S,S); u=r[:,0].round().astype(int).clip(0,S-1); y=r[:,1].round().astype(int).clip(0,S-1); k&=Z[y,u]<r[:,2]+8
    g=np.stack(np.meshgrid(np.arange(0,S+8,8),np.arange(0,S+8,8)),-1).reshape(-1,2).astype(float); Gd=f_(g).reshape(S//8+1,S//8+1,2).astype(np.float32); s=smp(Gd,r[k,0]/8,r[k,1]/8,cv2.INTER_LINEAR); col=smp(im,s[:,0],s[:,1],cv2.INTER_CUBIC).clip(0,255); wt=sm(.1,.5,fz[k])*smp(al,s[:,0],s[:,1],cv2.INTER_LINEAR).ravel()
    if y0>0: wt=wt*sm(y0,y0+22,r[k,1])
    if y1<1000: wt=wt*(1-sm(y1-40,y1,r[k,1]))
    B_,G_,R_=col.T; lu=col.sum(1)
    if z==0 and ang==0: wt=wt*~((r[k,1]>640)&(r[k,1]<760)&(np.abs(r[k,0]-513)<190)&(lu<300))
    if z==1: wt=wt*(1 if ang==0 else 1-sm(515,548,r[k,1]))*(1-(sm(590,606,r[k,0])*(1-sm(662,678,r[k,0]))*(1-sm(64,84,r[k,1])) if ang==0 else 0))*~((R_>G_*2.15)&(R_>60))*~((r[k,1]>520)&(R_>120)&(R_>B_*2))
    PJ.append((k,wt,col,z))
for z,q_ in((0,0),(1,1)):
    k,wt,col,_=PJ[q_]; lum=col.sum(1); u=(wt>.8)&(lum>np.percentile(lum,30)); md=np.median(col[u],0); print('สีฐาน',md); kk=tp==z; C[kk]=(md*.95)*((.97+.06*nn[kk,1])*(.5+.5*A[kk]))[:,None]
for k,wt,col,_ in PJ: C[k]=C[k]*(1-wt[:,None])+col*wt[:,None]; QI[k]=np.maximum(QI[k],wt*.8)
QI[tp==5]=.97; np.save('n/QI.npy',QI)
full=np.zeros((X,X,3),np.float32); full[M]=C; g=bleed(full,M); np.save('n/M.npy',M); cv2.imwrite('n/t0.png',full[g[...,0],g[...,1]].clip(0,255).astype(np.uint8),[16,1])
def show(tex,out,V_=Pp):
    R=[]
    for a,cy,wd in((0,810,620),(0,312,640),(90,590,1240),(180,590,1240),(180,810,620),(180,312,640)):
        Pv=cam(V_.astype(np.float32),a,np.array([0,cy,0],np.float32),S/wd); Z,fi,bc=rast(Pv,f2,S,S); m=fi>=0; q=(uv[f2[fi[m]]]*bc[m][...,None]).sum(1).astype(np.float32)*X-.5; o=np.full((S,S,3),140,np.float32); o[m]=smp(tex,q[:,0],q[:,1],cv2.INTER_LINEAR); R.append(o)
    cv2.imwrite(out,np.vstack([np.hstack(R[:2]),np.hstack(R[2:4]),np.hstack(R[4:])]))
show(cv2.imread('n/t0.png').astype(np.float32),'../n4.jpg')
