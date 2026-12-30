# ประกอบไกรทองใหม่: ร่าง MakeHuman + ชุดผิวเรียบ + หัวเดิม → n/1.npz
import sys,os,json,numpy as np,cv2; from n1 import *; from scipy.spatial import cKDTree; from scipy.ndimage import gaussian_filter1d
from skimage.measure import marching_cubes; import trimesh,fast_simplification as fs
KS=65.4
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1))
V,Q=body(.97,.95); sk=json.load(open('mh/default.mhskel')); WW=json.load(open('mh/default_weights.mhw'))['weights']
ub=np.unique(Q); y0=V[ub,1].min(); V=(V-[0,y0,0])*KS; J={k:V[a].mean(0) for k,a in sk['joints'].items()}; jh=lambda b:J[sk['bones'][b]['head']].copy()
BN=['hips','sp','ch','nk','hd','cN','aN','eN','hN','cF','aF','eF','hF','lN','kN','fN','lF','kF','fF']; BI={b:i for i,b in enumerate(BN)}
def mp(b):
    s={'.R':'N','.L':'F'}.get(b[-2:],''); r=b[:-2] if s else b
    if r in('root','pelvis','spine05'): return 'hips'
    if r in('spine04','spine03'): return 'sp'
    if r in('spine02','spine01','breast'): return 'ch'
    if r.startswith('neck'): return 'nk'
    if r in('clavicle','shoulder01'): return 'c'+s
    if r.startswith('upperarm'): return 'a'+s
    if r.startswith('lowerarm'): return 'e'+s
    if r.startswith(('wrist','finger','metacarpal')): return 'h'+s
    if r.startswith('upperleg'): return 'l'+s
    if r.startswith('lowerleg'): return 'k'+s
    if r.startswith(('foot','toe')): return 'f'+s
    return 'hd'
W=np.zeros((len(V),19))
for b,l in WW.items():
    for i_,w_ in l: W[int(i_),BI[mp(b)]]+=w_
W/=W.sum(1,keepdims=True)+1e-12
JT={}
for s,S_ in(('.R','N'),('.L','F')):
    for a,b in(('c','clavicle'),('a','upperarm01'),('e','lowerarm01'),('h','wrist'),('l','upperleg01'),('k','lowerleg01'),('f','foot')): JT[a+S_]=jh(b+s)
JT['sp'],JT['ch'],JT['nk'],JT['hd']=jh('spine04'),jh('spine02'),jh('neck01'),jh('head'); JT['hips']=jh('spine05')
# เสริมแขน/อก/ไหล่ให้เหมือนภาพ
ch_=sm(950,972,V[:,1])*sm(60,95,V[:,2]); V[:,2]-=ch_*(V[:,2]-60)*.16; V[:,0]*=1-.1*ch_; nkw=np.exp(-((V[:,1]-975)/38)**2)*(np.abs(V[:,0])<70); cz_=30; V[:,0]*=1+.26*nkw; 
def ell(P,k=1.):  # สัดส่วนรัศมีเทียบคอวงรี: หน้าคอเอียงรับใต้คาง
    zl=np.where(P[:,2]>32,26+.75*np.clip(P[:,1]-952,0,40),52); return k/np.maximum(np.hypot(P[:,0]/47,(P[:,2]-32)/zl),1e-3)
_k=np.where((V[:,1]>930)&(np.hypot(V[:,0],V[:,2]-32)<130)&(np.arange(len(V))<13378))[0]; _b=sm(934,952,V[_k,1])*(V[_k,2]>10); _q=1-_b*(1-np.clip(ell(V[_k]),0,1.18)); V[_k,0]*=_q; V[_k,2]=32+(V[_k,2]-32)*_q
n=vn(V,tri(Q)); arm=W[:,[BI['aN'],BI['aF']]].sum(1); fore=W[:,[BI['eN'],BI['eF']]].sum(1); sho=W[:,[BI['cN'],BI['cF']]].sum(1); clf=W[:,[BI['kN'],BI['kF']]].sum(1)
V=V+n*(arm*12+fore*8+sho*5+clf*3.+W[:,[BI['sp'],BI['hips']]].sum(1)*5+W[:,BI['ch']]*2)[:,None]*(~np.isin(np.arange(len(V)),[]))[:,None]
print({k:v.round(0).tolist() for k,v in JT.items()})
P_=[];F_=[];W_=[];T_=[];HD_=[] ; off=0
def add(v,f,w,part,hd=False):
    global off; P_.append(v); F_.append(f+off); W_.append(w); T_.append(np.full(len(v),part)); HD_.append(np.full(len(v),hd)); off+=len(v)
from fexp_cc import cc
# --- แนวตัด
def sect(A,B_,t,own,h=5): # หน้าตัดแขน/ขา: จุดกลาง + รัศมีตามมุม
    ax=B_-A; L=np.linalg.norm(ax); ax/=L; p=V[own]-A; u=p@ax; m=np.abs(u-t*L)<h; q=p[m]-np.outer(u[m],ax); return q
def frame(ax,ref): e1=ref-ax*(ref@ax); e1/=np.linalg.norm(e1); return e1,np.cross(ax,e1)
def loft(A,B_,own,ts,rad,n_=40,ref=np.array([0,0,1.]),grow=lambda t:0,smooth=3,close=False):
    ax=(B_-A)/np.linalg.norm(B_-A); L=np.linalg.norm(B_-A); e1,e2=frame(ax,ref); th=np.arange(n_)/n_*2*np.pi; p=V[own]-A; u=p@ax; R=[]
    for t in ts:
        m=np.abs(u-t*L)<14; q=p[m]; x,y=q@e1,q@e2; c=np.array([(x.max()+x.min())/2,(y.max()+y.min())/2]); a=np.arctan2(y-c[1],x-c[0]); r=np.hypot(x-c[0],y-c[1]); rr=np.array([np.max(np.where(np.abs((a-h+np.pi)%(2*np.pi)-np.pi)<.35,r,0)) for h in th]); rr=gaussian_filter1d(rr,2.,mode='wrap'); R.append((c,rr))
    C=gaussian_filter1d(np.array([c for c,_ in R]),smooth,axis=0,mode='nearest'); RR=gaussian_filter1d(np.array([r for _,r in R]),smooth,axis=0,mode='nearest')
    return ax,L,e1,e2,th,C,RR
def tube(prof,g,A): # prof: [(t, offset)]
    ax,L,e1,e2,th,Cf,Rf=g; vs=[]
    for t,o in prof: c,r=Cf(t),Rf(t)+o; vs.append(A+ax*t*L+np.outer(c[0]+np.cos(th)*r,e1)+np.outer(c[1]+np.sin(th)*r,e2))
    n_=len(th); v=np.vstack(vs); f=[]
    for i in range(len(prof)-1):
        for j in range(n_): a,b=i*n_+j,i*n_+(j+1)%n_; f+=[[a,b,a+n_],[b,b+n_,a+n_]]
    f=np.array(f); c0=v.mean(0); nn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]); 
    if ((v[f].mean(1)-A-np.outer((v[f].mean(1)-A)@ax,ax))*nn).sum()<0 and prof[0][1]<prof[len(prof)//2][1]: f=f[:,::-1]
    return v,f
def limb(A,B_,own,t0,t1):
    ts=np.linspace(t0,t1,24); ax,L,e1,e2,th,C,RR=loft(A,B_,own,ts,None); from scipy.interpolate import interp1d
    return ax,L,e1,e2,th,interp1d(ts,C,axis=0,fill_value='extrapolate'),interp1d(ts,RR,axis=0,fill_value='extrapolate')
Cc={}
for S_ in 'NF':
    e,h=JT['e'+S_],JT['h'+S_]; own=(W[:,[BI['e'+S_],BI['h'+S_]]].sum(1)>.5); own[13378:]=0; g=limb(e,h,own,.2,1.0); w=np.zeros(19); w[BI['e'+S_]]=1
    pr=[(.33,-2),(.33,6),(.345,10),(.375,10.5),(.40,8),(.44,7),(.6,6.5),(.78,6),(.80,5),(.80,-2)]; v,f=tube(pr,g,e); add(v,f,np.tile(w,(len(v),1)),3)
    pr=[(.785,-2),(.785,8),(.80,11),(.84,12.2),(.885,11.5),(.92,12.2),(.955,11),(.97,8),(.97,-3)]; v,f=tube(pr,g,e); w2=np.zeros((len(v),19)); w2[:,BI['e'+S_]]=1; add(v,f,w2,4)
    Cc[S_]=dict(r=float(np.mean(g[6](1.0))),c=g[5](1.0).tolist())
# --- กางเกง: ผิวนัย
leg=[]; g_=5.; hip=JT['hips']; x_=np.arange(-250,251,g_); yk=JT['kN'][1]; ybot=yk-78; ytop=JT['lN'][1]+92; yy_=np.arange(ybot,ytop+1,g_); z_=np.arange(-190,190,g_); X,Y,Z=np.meshgrid(x_,yy_,z_,indexing='ij'); PT=np.stack([X,Y,Z],-1)
from scipy.interpolate import PchipInterpolator as PC
def rleg(u): return (lambda a,b:PC(a,b)(np.clip(u,a[0],a[-1])))([-.35,0,.25,.55,.8,.97,1.09,1.18,1.24],[36,50,64,70,75,81,78,63,53])
D=None
for S_ in 'NF':
    a,b,c=JT['l'+S_],JT['k'+S_],JT['f'+S_]; sx=-1 if S_=='N' else 1; a=a+[sx*2,0,0]; b=b+[sx*6,0,-9]; c=c+[0,0,-8]; L1=np.linalg.norm(b-a); ax=(b-a)/L1; ax2=(c-b)/np.linalg.norm(c-b); u=(PT-a)@ax; e_=b+ax2*L1*.3; u2=(PT-b)@ax2; low=u>L1; q=np.where(low[...,None],b+ax2*np.clip(u2,0,None)[...,None],a+ax*np.clip(u,-.4*L1,None)[...,None]); t=np.where(low,1+np.clip(u2,0,None)/L1,u/L1); d=(PT-q); dd=np.sqrt(d[...,0]**2+d[...,1]**2*1.0+(d[...,2]*1.05)**2)-rleg(t); D=dd if D is None else (lambda k_:-k_*np.log(np.exp(-D/k_)+np.exp(-dd/k_)))(9.)
ctr=(JT['lN']+JT['lF'])/2; yq=(Y-ctr[1]); rx=np.interp(yq,[-60,0,50,92,120],[80,102,101,93,88]); rz=np.interp(yq,[-60,0,50,92,120],[60,80,78,66,62]); zc=np.interp(yq,[-60,0,92],[ctr[2]-6,ctr[2]-10,JT['hips'][2]+2]); rr_=np.sqrt((X/rx)**2+((Z-zc)/rz)**2); d2=(np.sqrt(rr_**2+(np.clip(-yq,0,None)/105)**2)-1)*rz*.95; D=-14*np.log(np.exp(-D/14)+np.exp(-d2/14))+4
v,f,_,_=marching_cubes(D,0,spacing=(g_,)*3); v=v+[x_[0],yy_[0],z_[0]]; tm=trimesh.Trimesh(v,f); be=trimesh.grouping.group_rows(tm.edges_sorted,require_count=1); bv=np.unique(tm.edges_sorted[be]); keep=tm.vertices[bv].copy(); trimesh.smoothing.filter_taubin(tm,.5,.52,24); tv=np.array(tm.vertices); tv[bv,1]=keep[:,1]; tm.vertices=tv; v,f=np.array(tm.vertices),np.array(tm.faces)
v,f=fs.simplify(v.astype(np.float32),f.astype(np.int32),target_count=9000); v=np.array(v,float); f=np.array(f)
nn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]); 
if ((v[f].mean(1)-v.mean(0))*nn).sum()<0: f=f[:,::-1]
bl=np.where((W[:,[BI[k] for k in('hips','sp','lN','lF','kN','kF')]].sum(1)>.6)&(np.arange(len(V))<13378))[0]; d,j=cKDTree(V[bl]).query(v,k=24); wt=np.exp(-(d/ (d[:,:1]+18))**2); w=(W[bl][j]*wt[...,None]).sum(1)/wt.sum(1,keepdims=True)
# เป้ากลาง: ผสมซ้ายขวา
xs=np.clip(np.abs(v[:,0])/40,0,1); top=sm(ctr[1]-60,ctr[1]+40,v[:,1]); w/=w.sum(1,keepdims=True)
for a_,b_ in(('lN','lF'),('kN','kF')): s_=w[:,BI[a_]]+w[:,BI[b_]]; r_=sm(-38,38,v[:,0]); w[:,BI[a_]]=s_*(1-r_); w[:,BI[b_]]=s_*r_
hw=sm(ctr[1]+10,ctr[1]+75,v[:,1])[:,None]; hp=np.zeros(19); hp[0]=1; w=w*(1-hw)+hp*hw; add(v,f,w,1); TR=(v,f)
# ขอบทองใต้เข่า
for S_ in 'NF':
    b,c=JT['k'+S_],JT['f'+S_]; sx=-1 if S_=='N' else 1; b=b+[sx*6,0,2]; ax2=(c-b)/np.linalg.norm(c-b); q=TR[0][(np.abs(TR[0][:,1]-ybot)<9)&(TR[0][:,0]*sx>0)]; c0=np.array([(q[:,0].min()+q[:,0].max())/2,0,(q[:,2].min()+q[:,2].max())/2]); ra,rb_=np.ptp(q[:,0])/2,np.ptp(q[:,2])/2; w=np.zeros(19); w[BI['k'+S_]]=1; th=np.arange(40)/40*2*np.pi; vs=[]; pr=[(20,-4),(20,3),(15,6.5),(8,7.5),(-8,7.5),(-14,6.5),(-18,3),(-18,-9)]
    for h_,o in pr: vs.append(np.c_[c0[0]+np.cos(th)*(ra+o),np.full(40,ybot+h_),c0[2]+np.sin(th)*(rb_+o)])
    v=np.vstack(vs); f=[]
    for i_ in range(len(pr)-1):
        for j_ in range(40): a,b_=i_*40+j_,i_*40+(j_+1)%40; f+=[[a,b_,a+40],[b_,b_+40,a+40]]
    add(v,np.array(f),np.tile(w,(len(v),1)),4)
# ผ้าคาดเอว
yb0,yb1=ytop-44,ytop+6; pool=np.vstack([TR[0],V[:13378][W[:13378,[BI['hips'],BI['sp']]].sum(1)>.6]]); th=np.arange(64)/64*2*np.pi; vs=[]; cz=JT['hips'][2]+2
rb=[]
for y in np.linspace(yb0,yb1,8):
    q=pool[np.abs(pool[:,1]-y)<9]; a=np.arctan2(q[:,2]-cz,q[:,0]); r=np.hypot(q[:,0],q[:,2]-cz); rb.append(gaussian_filter1d(np.array([np.max(np.where(np.abs((a-h+np.pi)%(2*np.pi)-np.pi)<.16,r,0)) for h in th]),2.5,mode='wrap'))
rb=gaussian_filter1d(np.array(rb),1.6,axis=0,mode='nearest'); pf=[(0,-3),(0,5),(.06,9),(.28,9),(.33,6.5),(.38,9.5),(.62,9.5),(.67,6.5),(.72,9),(.94,9),(1,5),(1,-4)]
for t,o in pf: k=t*7; i0=min(6,int(k)); r=rb[i0]*(1-k+i0)+rb[i0+1]*(k-i0)+o; vs.append(np.c_[np.cos(th)*r,np.full(64,yb0+(yb1-yb0)*t),np.sin(th)*r+cz])
v=np.vstack(vs); f=[]
for i in range(len(pf)-1):
    for j_ in range(64): a,b=i*64+j_,i*64+(j_+1)%64; f+=[[a,a+64,b],[b,a+64,b+64]]
f=np.array(f); w=np.zeros((len(v),19)); w[:,0]=1; add(v,f,w,2); BZ=v[(np.abs(v[:,0])<14)&(v[:,2]>0)][:,2].max()
# หัวเข็มขัดทอง
def disc(c,rx,ry,dz,part,n_=36,hole=.0):
    pf=[(1.,-4),(1.03,1),(1.,5),(.93,7),(.84,6),(.78,3.5),(.7,3.2),(.5,5.5),(.25,7.5),(0,8)]; vs=[]
    for r,z in pf: a=np.arange(n_)/n_*2*np.pi; e=.8; vs.append(np.c_[c[0]+np.sign(np.cos(a))*np.abs(np.cos(a))**e*rx*r,c[1]+np.sign(np.sin(a))*np.abs(np.sin(a))**e*ry*r,np.full(n_,c[2]+z*dz)])
    v=np.vstack(vs); f=[]
    for i in range(len(pf)-1):
        for j in range(n_): a,b=i*n_+j,i*n_+(j+1)%n_; f+=[[a,b,a+n_],[b,b+n_,a+n_]]
    return v,np.array(f)
v,f=disc(np.array([0,(yb0+yb1)/2,BZ-1]),27,24,1.,4); w=np.zeros((len(v),19)); w[:,0]=1; add(v,f,w,4)
# --- ลำตัว: ตัดส่วนใต้ผ้า มือ หัว
q=np.array(Q); cy=V[q].mean(1); wq=W[q].mean(1); neck_cut=992
hand=np.zeros(len(q),bool)
for S_ in 'NF': e,h=JT['e'+S_],JT['h'+S_]; ax=(h-e)/np.linalg.norm(h-e); hand|=(wq[:,[BI['e'+S_],BI['h'+S_]]].sum(1)>.5)&(((cy-h)@ax)>-6)
fz_=V[:13378][np.abs(V[:13378,1]-1000)<20][:,2]; under=(cy[:,1]<yb0+16)&(cy[:,1]>ybot+12)&(wq[:,[BI[k] for k in('aN','aF','eN','eF','hN','hF')]].sum(1)<.4); up=(cy[:,1]>neck_cut)&((cy[:,1]>1004)|(cy[:,2]>JT['hd'][2]+12))
qk=q[~(hand|under|up)]
nv,nq=cc(V,np.vstack([qk])); 
# น้ำหนักหลังแบ่งย่อย: ใกล้สุด
u_=np.unique(nq); mp_=-np.ones(len(nv),int); mp_[u_]=np.arange(len(u_)); v=nv[u_]; f=tri(mp_[nq]); d,j=cKDTree(V[:13378]).query(v,k=4); wt=1/(d+.3)**2; w=(W[j]*wt[...,None]).sum(1)/wt.sum(1,keepdims=True)
nb=len(f); v2,f2=fs.simplify(v.astype(np.float32),f.astype(np.int32),target_count=26000); v2=np.array(v2,float); f2=np.array(f2); d,j=cKDTree(v).query(v2,k=3); wt=1/(d+.3)**2; w2=(w[j]*wt[...,None]).sum(1)/wt.sum(1,keepdims=True); print('ตัว',nb,'→',len(f2)); add(v2,f2,w2,0)
# --- หัวเดิม
d=np.load('c4/1.npz'); ov,of,ohd=d['v'],d['f'],d['hd']; hv=ov[ohd]; 
nk_=lambda P,y:(lambda q:np.array([(np.percentile(q[:,0],5)+np.percentile(q[:,0],95))/2,(np.percentile(q[:,2],8)+np.percentile(q[:,2],92))/2,np.ptp(q[:,0]),np.ptp(q[:,2])]))(P[(np.abs(P[:,1]-y)<6)&(np.abs(P[:,0])<62)])
for y in(935,945,955,965): print(y,'เก่า',nk_(ov,y).round(),'ใหม่',nk_(V[:13378],y).round())
o1=nk_(ov,955); o2=nk_(V[:13378],955); DX=np.array([o2[0]-o1[0],-8,o2[1]-o1[1]-2]); ot=cv2.imread('x3/1_t.png'); ouv=d['uv']; oc=ot[(ouv[:,1]*ot.shape[0]).astype(int).clip(0,ot.shape[0]-1),(ouv[:,0]*ot.shape[1]).astype(int).clip(0,ot.shape[1]-1)].astype(float).sum(1)/3; zf=ov[ohd&(np.abs(ov[:,1]-985)<5)][:,2].max(); rr0=np.hypot(ov[:,0]-o1[0],ov[:,2]-o1[1]); hk=ohd&((ov[:,1]>964)|((oc<60)&(ov[:,1]>960))); fh=of[hk[of].all(1)]; u_=np.unique(fh); mp_=-np.ones(len(ov),int); mp_[u_]=np.arange(len(u_)); hvv=ov[u_]+DX; skn=(oc[u_]>70); _b=(1-sm(955,972,hvv[:,1]))*skn; _q=1-_b*(1-np.minimum(1,ell(hvv,.87))); hvv[:,0]*=_q; hvv[:,2]=32+(hvv[:,2]-32)*_q; w=np.zeros((len(u_),19)); kn=sm(985,948,hvv[:,1]) if 0 else 1-sm(948,985,hvv[:,1]); w[:,4]=1-kn; w[:,3]=kn; add(hvv,mp_[fh],w,5,True); np.savez('n/head.npz',idx=u_,D=DX,off=off-len(u_)); print('เลื่อนหัว',DX)
print('หัวเดิม',hv.min(0).round(),hv.max(0).round(),'MH หัว',JT['hd'].round(),V[ub][:,1].max().round())
np.savez('n/base.npz',**{k:v for k,v in JT.items()},yb0=yb0,yb1=yb1,ybot=ybot,ytop=ytop,neck=neck_cut)
P=np.vstack(P_); F=np.vstack(F_); WT=np.vstack(W_); PT_=np.concatenate(T_); np.savez('n/body.npz',v=P,f=F,w=WT,t=PT_,mhv=V,mhq=Q)
if __name__=='__main__':
    COL=np.array([[125,165,205],[45,60,80],[35,35,125],[45,60,95],[60,160,215.],[90,110,140]]); a=clay(P,F,C=COL[PT_],S=800); cv2.imwrite('../n2.jpg',a)
