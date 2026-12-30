# UV + สี: ผิวสะอาด + ลายสัก/กล้ามหน้าท้องจากภาพ + หน้าจากภาพถ่าย + เส้นผม → n/m.npz n/t.png n/mask.png
import numpy as np,cv2,json,xatlas,subprocess; from n1 import *; from n3 import pose,BI; from b3 import rast; from scipy.interpolate import RBFInterpolator; from scipy.spatial import cKDTree; from tx import bleed,smp,cam
from scipy.ndimage import gaussian_filter1d as G1
X=3072; HB=.16   # แถบผมด้านล่าง
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1))
d=np.load('n/body.npz'); J=dict(np.load('n/base.npz')); v,f,w,t=d['v'],d['f'],d['w'],d['t']; hr=np.load('n/hair.npz'); n=vn(v,f); hv=t==5; n[hv]=hr['n']
fh=hv[f[:,0]]; bm=np.where(~hv)[0]; mp=-np.ones(len(v),int); mp[bm]=np.arange(len(bm)); fb=mp[f[~fh]]; sv=v[bm].copy(); tb=t[bm]; sv[(tb==0)&(sv[:,1]>955)]*=1.55; sv[tb==8]*=1.; sv[(tb==0)&(sv[:,1]<60)]*=1.3
at=xatlas.Atlas(); at.add_mesh(sv.astype(np.float32),fb.astype(np.uint32),n[bm].astype(np.float32)); co=xatlas.ChartOptions(); co.max_cost=16.; co.normal_deviation_weight=.8; po=xatlas.PackOptions(); po.resolution=2048; po.padding=8; po.bilinear=True; at.generate(co,po); vm,f2,uv=at[0]; print('ชาร์ต',at.chart_count,at.width,at.height)
uv=uv.astype(np.float32)*[1-HB-.004]*1; uv=np.c_[uv[:,0]/(1-HB-.004),uv[:,1]]
vm=bm[vm]; h0=len(vm); hi=np.where(hv)[0]; R=np.random.default_rng(3); ln=hr['uv'][:,2].astype(int); nl=ln.max()+1; slot=R.integers(0,24,nl); hu=np.c_[(slot[ln]+.06+.88*hr['uv'][:,0])*76/3072,1-HB+.006+(HB-.012)*(.02+.96*hr['uv'][:,1])]
mh=-np.ones(len(v),int); mh[hi]=np.arange(len(hi))+h0; f2=np.vstack([f2.astype(np.int32),mh[f[fh]]]).astype(np.int32); vm=np.r_[vm,hi]; uv=np.vstack([uv,hu]).astype(np.float32)
V=v[vm]; V0=d['v0'][vm]; N=n[vm]; W=w[vm]; T=t[vm]; pv,pn=pose(v,w,J,n); np.savez('n/p.npz',v=pv,f=f,n=pn); subprocess.run(['../dl/bv/bin/python','n4a.py'],check=True); ao=np.load('n/ao.npy'); from scipy import sparse as _s; E_=np.vstack([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]); _,inv=np.unique(np.round(v,3),axis=0,return_inverse=True); inv=inv.ravel(); nw=inv.max()+1; G_=_s.csr_matrix((np.ones(len(E_)*2),(np.r_[inv[E_[:,0]],inv[E_[:,1]]],np.r_[inv[E_[:,1]],inv[E_[:,0]]])),shape=(nw,nw)); G_.data[:]=1; dg_=np.maximum(np.asarray(G_.sum(1)).ravel(),1); aw=np.bincount(inv,ao,nw)/np.maximum(np.bincount(inv,minlength=nw),1)
for _ in range(14): aw=.35*aw+.65*(G_@aw)/dg_
ao=np.where((d['t']==5)|(v[:,1]>985),ao,aw[inv]); np.savez('n/m.npz',v=V,f=f2,uv=uv,n=N,w=W,t=T,pv=pv[vm],pn=pn[vm],vm=vm,v0=V0); print('จุด',len(V),'ผิว',len(f2))
bf=f2[T[f2[:,0]]!=5]; P=np.c_[uv*X,np.zeros(len(uv))].astype(np.float32); _,fi,bc=rast(P,bf,X,X); M=fi>=0; ff=bf[fi[M]]; b=bc[M][...,None].astype(np.float32); it=lambda a:(a[ff]*(b if a.ndim>1 else b[...,0])).sum(1)
pr_=it(V); p,nn,A=it(V0),it(N),it(ao[vm]); nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-9; tp=T[ff[:,0]]; wt_=it(W)
# เกลี่ย AO (มาจากจุดยอด)
# ---- สีเดิมที่ย้ายมา
o=dict(np.load('n/old/m.npz')); oM=np.load('n/old/M.npy'); ot=cv2.imread('n/old/t.png').astype(np.float32)[oM]; oX=oM.shape[0]; _,fi,bc2=rast(np.c_[o['uv']*oX,np.zeros(len(o['uv']))].astype(np.float32),o['f'],oX,oX); of=o['f'][fi[oM]]; ob=bc2[oM][...,None].astype(np.float32); op=(o['v'].astype(np.float32)[of]*ob).sum(1); on=(o['n'].astype(np.float32)[of]*ob).sum(1); otp=o['t'][of[:,0]]
def near(k,z,kn=4,pts=None,cols=None):
    m=otp==z; q=np.c_[op[m],on[m]*6]; tr=cKDTree(q); dd,j=tr.query(np.c_[p[k],nn[k]*6],k=kn,workers=4); ww=1/(dd+.25)**2; return (ot[m][j]*ww[...,None]).sum(1)/ww.sum(1,keepdims=True)
C=np.zeros((len(p),3),np.float32); sk=tp==0; body=sk&(p[:,1]<965)
BASE=np.array([77,133,210],np.float32); ao_=lambda k,q:np.stack([(1-q*(1-A[k]))**1.25,(1-q*(1-A[k]))**1.1,(1-q*(1-A[k]))],1)
C[sk]=BASE*ao_(sk,.42)
for z,c in((1,None),(3,None),(2,(24,30,104)),(4,(40,140,205)),(6,(34,46,168)),(8,(225,232,238))):
    k=tp==z
    C[k]=np.array(c if c else (48,74,114) if z==3 else (35,58,92),np.float32)*ao_(k,.5 if z!=6 else .15)
old=np.zeros_like(C); old[body]=near(body,0)
tr_=tp==1; pm=p.copy(); nm=nn.copy(); sp_,sn_=p,nn; p,nn=pm,nm; old[tr_]=near(tr_,1); p,nn=sp_,sn_; lb=np.maximum(C.sum(1),300); lo=old.sum(1); L=lambda *a:wt_[:,[BI[q] for q in a]].sum(1)
def blur3(k,val,r,st=6):   # เบลอในสามมิติ
    kk=np.where(k)[0]; s=kk[::st]; tr=cKDTree(p[s]); dd,j=tr.query(p[kk],k=48,workers=4); g=np.exp(-(dd/r)**2)*((nn[s][j]*nn[kk][:,None]).sum(-1)>.3); return (val[s][j]*g[...,None]).sum(1)/(g.sum(1,keepdims=True)+1e-6)
# ลายสัก: ดำด้าน ไม่ใช่เงาผิว
rb=old[:,2]/(old[:,0]+1); arm=body&(L('aN','aF','cN','cF')>.35)&(p[:,1]>770)&(np.abs(p[:,0])>78); ink=np.zeros(len(p)); ink[arm]=1-sm(.50,.70,(lo/(lb+1))[arm]); ink*=(1-sm(2.9,3.8,rb))
out=nn[:,0]*np.sign(p[:,0]); ink*=sm(-.55,-.2,out)*(p[:,1]>778)*(1-((np.abs(p[:,0])<126)&(p[:,1]<834))); ink[arm]=sm(.32,.62,blur3(arm,np.repeat(ink[:,None],3,1),1.6,2)[:,0])
# หน้าอก-ท้องจากภาพ
tor=body*(L('ch','sp','hips','cN','cF')>.55)*sm(.12,.55,nn[:,2])*(1-sm(np.interp(p[:,1],[770,800],[96,84]),np.interp(p[:,1],[770,800],[122,106]),np.abs(p[:,0])))*sm(700,722,p[:,1])*(1-sm(915,935,p[:,1])); s1=old.copy(); s1[body]=blur3(body,old,5.); big=np.zeros_like(old); big[body]=blur3(body,old,34.,30)
# เงากล้าม = รายละเอียดเทียบค่าเฉลี่ยกว้าง (ตัดคราบสีออก เหลือความสว่าง)
def det(src,amt,lo_,hi_): r=(src.sum(1)+1)/(big.sum(1)+1); r=np.clip(1+(r-1)*amt,lo_,hi_); return np.stack([r**1.25,r**1.1,r],1)
D1=det(old*.25+s1*.75,1.5,.52,1.2); nt=np.zeros(len(p)); kk=np.where(ink>.3)[0][::4]; nt[arm]=1-sm(5,14,cKDTree(p[kk]).query(p[arm],distance_upper_bound=20)[0].clip(0,20)); D2=1+(det(s1,.9,.70,1.12)-1)*(1-nt[:,None]); D1=1+(D1-1)*(1-nt[:,None]); base=C.copy(); wtor=tor[:,None]
limb=body*(L('aN','eN','hN','aF','eF','hF')>.45); low=1-sm(716,742,p[:,1]); D2=1+(D2-1)*(1-limb[:,None]); chn=np.interp(p[:,1],[850,864,889,920],[0,10,37,48.5]); cz_=body*(p[:,1]>815)*(p[:,1]<930)*(p[:,2]>25)*(1-sm(8,14,np.abs(np.abs(p[:,0])-chn))); cz_=np.maximum(cz_,body*(p[:,2]>40)*(1-sm(18,24,np.abs(p[:,0])))*(1-sm(38,46,np.abs(p[:,1]-846)))); keep=((1-low)*(1-cz_))[:,None]; C[body]=(base*(1+(D2*(1-wtor)+D1*wtor-1)*keep))[body]
# กางเกง: ผ้าเรียบ รอยพับนุ่ม + ลายปักคมจากภาพ
emb=tr_*sm(130,165,old[:,2])*sm(.30,.45,(old[:,2]-old[:,0])/(old[:,2]+1))*(p[:,1]<560)*(p[:,2]>-5); tb1=old.copy(); m_e=cv2.dilate
no=np.where(tr_&(emb<.05))[0][::12]; kk=np.where(tr_)[0]; dd,jj=cKDTree(p[no]).query(p[kk],k=60,workers=4); g=np.exp(-(dd/9.)**2)*((nn[no][jj]*nn[kk][:,None]).sum(-1)>.2)+1e-6; f1=(old[no][jj].sum(-1)*g).sum(1)/g.sum(1); g=np.zeros(len(p)); g[kk]=f1; no2=kk[::60]; dd,jj=cKDTree(p[no2]).query(p[kk],k=60,workers=4); wd2=np.exp(-(dd/60)**2)+1e-6; f2_=(g[no2][jj]*wd2).sum(1)/wd2.sum(1); r=np.clip(1+(f1/(f2_+1)-1)*.55,.62,1.16); r=1+(r-1)*(1-sm(.45,.75,np.abs(nn[kk,0]))*sm(380,430,p[kk,1])); C[kk]*=np.stack([r**1.15,r**1.05,r],1); emb0=emb.copy(); emb=emb*(1-sm(-1,-.9,it(N)[:,2]/(np.linalg.norm(it(N),axis=1)+1e-6))); C=C*(1-emb[:,None])+old*emb[:,None]
# ปลอกแขนหนัง: ขอบเข้ม + ฝีเข็มทอง
for S_ in 'NF':
    k=(tp==3)&((p[:,0]<0)==(S_=='N')); a_=J['e'+S_]; b_=J['h'+S_]; h_=((p[k]-a_)@(b_-a_))/((b_-a_)@(b_-a_)); ax_=(b_-a_)/np.linalg.norm(b_-a_); q=p[k]-a_-((p[k]-a_)@ax_)[:,None]*ax_; e1=np.cross(ax_,[0,0,1.]); e1/=np.linalg.norm(e1); e2=np.cross(ax_,e1); th=np.arctan2(q@e2,q@e1); lo_h,hi_h=np.percentile(h_,[1,99]); u_=(h_-lo_h)/(hi_h-lo_h); edge=np.maximum(1-sm(.10,.115,u_),sm(.84,.855,u_)); cc=C[k]*(1-.25*edge)[:,None]; st=(np.abs(u_-.145)<.011)|(np.abs(u_-.81)<.011); st=st*sm(.0,.35,np.sin(th*34)); ln_=np.exp(-((np.abs(u_-.48)-.17)/.012)**2)*.35; C[k]=cc
# หัวนม/สร้อย: ใช้สีจริงเฉพาะจุด
chro=np.abs(old[:,2]/(old[:,1]+1)-big[:,2]/(big[:,1]+1)); pend=tor*(np.abs(p[:,0])<62)*(p[:,1]>770)
nk_=(tor>.5)&(np.abs(p[:,0])>45)&(np.abs(p[:,0])<82)&(p[:,1]>755)&(p[:,1]<835); print('หัวนม',[p[nk_&(chro>.15)&(p[:,0]*s_>0)].mean(0).round() for s_ in(-1,1)])
for mk in(tor*sm(.10,.28,chro)*(np.abs(p[:,0])>42)*(np.abs(p[:,0])<82)*(np.abs(p[:,1]-794)<12),): C=C*(1-mk[:,None])+old*mk[:,None]
C=C*(1-ink[:,None])+np.array([44,42,46],np.float32)*ink[:,None]
Lt=[((405,460),(408,528)),((640,460),(615,528)),((516,637),(513,672)),((360,690),(358,709)),((664,690),(670,709)),((516,690),(513,709)),((336,445),(315,467)),((693,445),(713,475)),((341,530),(321,541)),((696,530),(704,541)),((360,636),(364,636)),((664,636),(661,636)),((291,323),(274,323)),((243,382),(201,398)),((731,329),(758,323)),((784,392),(822,398)),((206,530),(170,530)),((153,657),(133,679)),((285,636),(235,679)),((819,530),(861,530)),((874,657),(899,680)),((736,636),(790,690)),((453,244),(435,244)),((584,244),(586,244)),((513,302),(513,307)),((434,286),(413,299)),((614,286),(604,299)),((516,482),(513,546)),((336,520),(312,530)),((700,520),(716,535))]
Lb=[((222,577),(204,610)),((404,577),(366,610)),((614,577),(658,610)),((801,577),(821,610)),((510,264),(511,249)),((169,455),(182,482)),((853,455),(844,482)),((452,455),(442,482)),((556,455),(584,482)),((322,0),(330,0)),((714,0),(695,0)),((261,142),(285,142)),((760,142),(744,142)),((222,620),(208,650)),((404,620),(360,650)),((614,620),(664,650)),((801,620),(818,650))]
Lbk=[((366,636),(364,647)),((657,636),(660,647)),((366,668),(358,712)),((657,668),(668,712)),((520,668),(513,712)),((347,509),(318,522)),((689,509),(707,522)),((307,318),(274,301)),((732,318),(758,301)),((242,419),(201,398)),((801,419),(822,398)),((207,530),(178,530)),((822,530),(857,530)),((141,684),(117,704)),((883,684),(907,704)),((260,742),(226,743)),((742,732),(797,743)),((440,238),(438,237)),((583,238),(586,237)),((520,318),(513,318)),((520,509),(513,509)),((518,636),(513,647))]
Lbb=[((169,424),(182,482)),((855,424),(844,482)),((232,551),(204,575)),((416,592),(366,580)),((619,592),(658,580)),((805,551),(821,575)),((510,260),(511,252)),((322,0),(330,0)),((702,0),(695,0)),((280,142),(285,142)),((757,142),(744,142)),((460,424),(442,482)),((566,424),(584,482))]
Lsf=[((219,630),(177,630)),((394,630),(341,630)),((227,714),(182,714)),((359,714),(307,714)),((235,842),(191,842)),((327,842),(260,842)),((801,630),(847,630)),((635,630),(683,630)),((801,714),(842,714)),((667,714),(717,714)),((791,842),(833,842)),((702,842),(764,842))]
Lsb=[((225,640),(206,625)),((391,640),(335,625)),((216,850),(204,842)),((320,850),(262,842)),((632,640),(690,625)),((800,640),(820,625)),((705,850),(762,842)),((808,850),(822,842))]

from warp import px; from scipy.ndimage import gaussian_filter
Lt=[(a,px(b) if b[1]<600 else b) for a,b in Lt]+[((112,795),(82,832)),((208,812),(159,858)),((820,805),(865,858)),((905,795),(942,832))]; Lbk=[(a,px(b) if b[1]<600 else b) for a,b in Lbk]; m_=np.load('n/m.npz'); Pp,Np=m_['pv'],m_['pn']; pp=it(Pp); pn=it(Np); pn/=np.linalg.norm(pn,axis=1,keepdims=True)+1e-9; S=1024; PJ=[]; QT=np.zeros(len(p))
dm=np.load('n/dm.npz')
for nme,Lm,cy,z,ang,y0,y1 in(('t180',Lbk,810,0,180,285,1100),('t180',Lbk,810,3,180,275,1100),('b180',Lbb,312,1,180,-9,1100),('t0',Lt,810,0,0,250,1100),('t0',Lt,810,2,0,255,1100),('t0',Lt,810,3,0,255,1100),('t0',Lt,810,1,0,255,1100),('b0',Lb,312,1,0,-9,1100),('b0',Lsf,312,0,0,560,905)):
    J_=cv2.imread(f'x3/1_{nme}.jpg'); im=J_[:,S:].copy(); al=(np.abs(J_[:,:S].astype(int)-140).max(2)>7).astype(np.uint8); jm=cv2.GaussianBlur(im,(0,0),1.5).astype(int); al=al*(1-cv2.morphologyEx(((jm[...,2]-jm[...,0]<34)&(jm.sum(2)>215)).astype(np.uint8),cv2.MORPH_OPEN,np.ones((7,7)))); al=cv2.morphologyEx(al,cv2.MORPH_OPEN,np.ones((5,5))); al=cv2.GaussianBlur(cv2.erode(al,np.ones((9,9))).astype(np.float32),(0,0),2)
    if nme=='t0':   # ลบสร้อย/จี้ออกจากภาพ (ปั้นเป็นชิ้นจริงแทน)
        ch=np.zeros((S,S),np.uint8); im16=im.astype(int); r_=(im16[...,2]/(im16[...,0]+1.)); bl=cv2.GaussianBlur(im,(0,0),9).astype(int); ch[(np.abs(r_-bl[...,2]/(bl[...,0]+1.))>.28)|(im16.sum(2)<bl.sum(2)-45)]=1; bnd=np.zeros((S,S),np.uint8); pl=np.array([[436,245],[431,271],[431,287],[433,303],[441,319],[452,335],[467,351],[487,367],[507,375],[518,377],[532,372],[552,357],[570,342],[586,327],[597,311],[603,295],[606,275],[606,255],[600,240]],np.int32); cv2.polylines(bnd,[pl],False,1,13); ch=cv2.dilate(ch*bnd,np.ones((3,3))); cv2.polylines(ch,[pl],False,1,9); cv2.rectangle(ch,(496,352),(538,410),1,-1); im=cv2.inpaint(im,ch,7,cv2.INPAINT_TELEA)
        if z==0: cv2.imwrite('../h2.jpg',im[200:900,150:880])
    ia=al>.97; from scipy.ndimage import distance_transform_edt as edt_; ij=edt_(~ia,return_distances=False,return_indices=True); im=im[ij[0],ij[1]]; al=np.maximum(al,np.clip(1-edt_(~ia)/10.,0,1)); im=im.astype(np.float32); a=np.array([x[1] for x in Lm],float); bb=np.array([x[0] for x in Lm],float); f_=RBFInterpolator(a,bb,smoothing=8.,kernel='thin_plate_spline'); cc_=np.array([0,cy,0],np.float32); r=cam(pp.astype(np.float32),ang,cc_,S/620); fz=pn[:,2]*(1 if ang==0 else -1); k=(tp==z)&(fz>.05)&(r[:,0]>0)&(r[:,0]<S)&(r[:,1]>y0)&(r[:,1]<min(S,y1))
    Pv=cam(Pp.astype(np.float32),ang,cc_,S/620); Z,_,_=rast(Pv,f2,S,S); u=r[:,0].round().astype(int).clip(0,S-1); y=r[:,1].round().astype(int).clip(0,S-1); k&=Z[y,u]<r[:,2]+8
    g=np.stack(np.meshgrid(np.arange(0,S+8,8),np.arange(0,S+8,8)),-1).reshape(-1,2).astype(float); Gd=f_(g).reshape(S//8+1,S//8+1,2).astype(np.float32); s=smp(Gd,r[k,0]/8,r[k,1]/8,cv2.INTER_LINEAR); col=smp(im,s[:,0],s[:,1],cv2.INTER_CUBIC).clip(0,255); wt=sm(.18,.55,fz[k])*smp(al,s[:,0],s[:,1],cv2.INTER_LINEAR).ravel()
    if y0>0: wt=wt*sm(y0-20 if z==0 and ang==0 and cy==810 else y0,y0+35,r[k,1])
    if z==0 and cy==312: wt=wt*(1-sm(820,900,r[k,1]))
    if z==1 and cy==312: wt=wt*sm(4,60,r[k,1])
    B_,G_,R_=col.T; lu=col.sum(1)
    if z==0 and ang==0 and cy==810:
        bad=((R_>G_*1.95)|(lu<235))&(s[:,1]>640)&(np.abs(s[:,0]-513)<190); wt=wt*~bad*(1-sm(655,672,s[:,1])*(np.abs(s[:,0]-513)<190))
    if z==0 and cy==312: wt=wt*sm(618,640,s[:,1])
    if z==0 and ang==180: wt=wt*(1-sm(648,664,s[:,1])*(np.abs(s[:,0]-513)<190))
    if z==2 and ang==180: wt=wt*(np.abs(s[:,1]-743)<30)*((R_>G_*1.75)|(np.abs(s[:,0]-522)<62))
    if z==2 and ang==0: wt=wt*((R_>G_*2.1)&(lu<250)&(np.abs(s[:,1]-733)<52))
    if z==3: wt=wt*((R_<G_*1.9)&(G_<110)&(R_<170)&(lu>90)); wt=wt*.9
    if z==1 and cy==810: bm=cv2.dilate((dm['belt']>.1).astype(np.float32),np.ones((19,19))); bm=np.maximum(bm,cv2.dilate(((im[...,2]>im[...,1]*1.73)&(im[...,2]>45)).astype(np.float32),np.ones((13,13)))); bm=cv2.GaussianBlur(bm,(0,0),3); wt=wt*(1-smp(np.dstack([bm]*3),s[:,0],s[:,1],cv2.INTER_LINEAR)[:,0].clip(0,1))*(s[:,1]>770)
    if z==1 and ang==0 and cy==312: wt=wt*(1-(R_>G_*2.15)*(R_>50))*(1-sm(588,604,s[:,0])*(1-sm(664,680,s[:,0]))*(1-sm(62,84,s[:,1])))*~((s[:,1]>505)&(R_>B_*2.6)&(R_>110)&((s[:,1]>528)|(R_>140))&~((s[:,0]<380)&(s[:,1]<480)))
    if z==1 and ang==180: wt=wt*.9*(1-sm(500,535,s[:,1]))*(lu<330)
    if z==1:   # รอยเงาเข้มเกิน/แสงขาวด้านหลัง → นุ่มลง
        lo_=smp(cv2.GaussianBlur(im,(0,0),24),s[:,0],s[:,1],cv2.INTER_LINEAR); eb=((R_>130)&(ang==0))[:,None]; q=lo_*(np.clip((col.sum(1)+1)/(lo_.sum(1)+1),.45,1.5 if ang==0 else 1.12)**(.8 if ang==0 else .5))[:,None]; col=np.where(eb,col,q)
    if z==1 and ang==0: wt=wt*(sm(.42,.68,fz[k]) if cy==810 else np.where(s[:,1]<270,sm(.42,.68,fz[k]),1-(1-sm(.42,.68,fz[k]))*(1-sm(270,330,s[:,1]))))
    PJ.append((k,wt,col,z,ang))
for z,q_ in((0,3),(1,7)):   # สีฐานให้ตรงภาพ
    k,wt,col,_,_=PJ[q_]; lum=col.sum(1); u=(wt>.8)&(lum>np.percentile(lum,35)); md=np.median(col[u],0); kk=(tp==z)&(p[:,1]<965); kk[emb>.3]=0; kk[ink>.3]=0; g0=np.median(C[kk],0); print('สีฐาน',z,md.round(),g0.round()); h_=sm(985,940,p[kk,1])[:,None] if 0 else 1.; C[kk]*=md/g0*.97
np.save('n/md.npy',np.median(PJ[3][2][PJ[3][1]>.8],0))
for k,wt,col,_,_ in PJ: C[k]=C[k]*(1-wt[:,None])+col*wt[:,None]; QT[k]=np.maximum(QT[k],wt)
w1=np.zeros(len(p)); k,wt=PJ[7][:2]; w1[k]=wt; e_=emb0*(1-sm(.08,.3,w1)); C=C*(1-e_[:,None])+old*e_[:,None]
np.savez_compressed('n/tex.npz',C=C,pr=pr_,p=p,nn=nn,tp=tp,A=A,ink=ink,old=old); np.save('n/M.npy',M); np.savez('n/bk.npz',ff=ff,b=b)
