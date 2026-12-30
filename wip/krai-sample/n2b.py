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

from scipy.interpolate import RBFInterpolator
LM=[((12.5,1030.5),(13.5,1051.5)),((30,1033),(36.5,1054)),((20.5,1035.5),(24,1058.5)),((20.5,1029.5),(24,1049.5)),((20,1043),(24,1067)),((11.5,1006),(13,1026.5)),((0,1000.5),(0,1021)),((0,1031),(0,1053)),((15.5,986),(19.5,1005.5)),((0,991.5),(0,1011.5)),((0,986),(0,1006)),((0,979),(0,999.5)),((0,960.5),(0,975)),((37,980),(40,994)),((30,968),(32,983)),((15,961.5),(17,976)),((42,1000),(43.5,1009)),((47,1020),(48.5,1030)),((48,1040),(50,1051)),((0,1075),(0,1097)),((0,1104),(0,1131)),((46,1060),(50,1075)),((33,1093),(36,1119)),((52,1037),(55,1055)),((50,1003),(53,1023)),((0,942),(0,942)),((40,942),(40,942)),((60,925),(60,925)),((0,925),(0,925)),((36,962),(39,966))]
_a=np.array([x[0] for x in LM]+[(-x[0][0],x[0][1]) for x in LM if x[0][0]],float); _b=np.array([x[1] for x in LM]+[(-x[1][0],x[1][1]) for x in LM if x[1][0]],float); WP=RBFInterpolator(_a,_b-_a,smoothing=.6,kernel='thin_plate_spline')
hh_=np.where((V[:,1]>925)&(np.abs(V[:,0])<75)&(V[:,1]<1115))[0]; k_=sm(925,944,V[hh_,1])*(1-sm(58,72,np.abs(V[hh_,0]))*(V[hh_,1]<975)); dz=1+.09*sm(950,985,V[hh_,1]); V[hh_,:2]+=WP(V[hh_,:2])*k_[:,None]; V[hh_,2]=25+(V[hh_,2]-25)*dz; fr_=sm(60,90,V[hh_,2]); gz=lambda y,sx,sy:np.exp(-(V[hh_,0]/sx)**2-((V[hh_,1]-y)/sy)**2); V[hh_,2]+=fr_*(-5.*gz(1006,24,9)+5.5*gz(980,20,11))
nkw=np.exp(-((V[:,1]-952)/24)**2)*(np.abs(V[:,0])<62); V[:,0]*=1+.14*nkw
_ax=np.abs(V[:,0]); V[:,1]+=26*np.exp(-(np.clip(_ax-46,0,None)/44)**2)*sm(862,905,V[:,1])*(1-sm(925,950,V[:,1]))*np.exp(-((V[:,2]-2)/42)**2)*(_ax>1)
_ub=np.unique(Q); _E=np.vstack([Q[:,[0,1]],Q[:,[1,2]],Q[:,[2,3]],Q[:,[3,0]]]); from scipy import sparse as _sp
_A=_sp.csr_matrix((np.ones(len(_E)*2),(np.r_[_E[:,0],_E[:,1]],np.r_[_E[:,1],_E[:,0]])),shape=(len(V),)*2); _A.data[:]=1; _dg=np.maximum(np.asarray(_A.sum(1)).ravel(),1); _m=sm(872,896,V[:,1])*(1-sm(945,968,V[:,1]))*(1-sm(95,125,np.abs(V[:,0])))*np.where(V[:,2]>40,1-.75*sm(40,70,V[:,2])*(np.abs(V[:,0])<40),1)
for _ in range(22): V=V+(.6*_m)[:,None]*(_A@V/_dg[:,None]-V)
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
    pr=[(.33,-2),(.33,4),(.342,7),(.36,8),(.385,7.6),(.40,5.4),(.43,4.6),(.6,4.2),(.76,3.8),(.80,3),(.80,-2)]; v,f=tube(pr,g,e); add(v,f,np.tile(w,(len(v),1)),3)
    pr=[(.79,-2),(.79,4),(.798,7),(.815,8),(.832,7),(.842,5.8),(.88,6.2),(.918,5.8),(.928,7),(.945,8),(.962,7),(.974,3),(.98,-2),(.98,-7),(.965,-16),(.95,-45)]; v,f=tube(pr,g,e); w2=np.zeros((len(v),19)); w2[:,BI['e'+S_]]=1; add(v,f,w2,4)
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
# --- ลำตัว: ตัดส่วนใต้ผ้า มือ หัว
q=np.array(Q); cy=V[q].mean(1); wq=W[q].mean(1); neck_cut=9999
hand=np.zeros(len(q),bool)
for S_ in 'NF': e,h=JT['e'+S_],JT['h'+S_]; ax=(h-e)/np.linalg.norm(h-e); hand|=(wq[:,[BI['e'+S_],BI['h'+S_]]].sum(1)>.5)&(((cy-h)@ax)>-6)
fz_=V[:13378][np.abs(V[:13378,1]-1000)<20][:,2]; under=(cy[:,1]<yb0+16)&(cy[:,1]>ybot+12)&(wq[:,[BI[k] for k in('aN','aF','eN','eF','hN','hF')]].sum(1)<.4); up=(cy[:,1]>neck_cut)&((cy[:,1]>1004)|(cy[:,2]>JT['hd'][2]+12))
qk=q[~(hand|under|up)]
nv,nq=cc(V,np.vstack([qk])); 
# น้ำหนักหลังแบ่งย่อย: ใกล้สุด
u_=np.unique(nq); mp_=-np.ones(len(nv),int); mp_[u_]=np.arange(len(u_)); v=nv[u_]; f=tri(mp_[nq]); d,j=cKDTree(V[:13378]).query(v,k=4); wt=1/(d+.3)**2; w=(W[j]*wt[...,None]).sum(1)/wt.sum(1,keepdims=True)
nb=len(f); v2,f2=fs.simplify(v.astype(np.float32),f.astype(np.int32),target_count=30000); v2=np.array(v2,float); f2=np.array(f2); d,j=cKDTree(v).query(v2,k=3); wt=1/(d+.3)**2; w2=(w[j]*wt[...,None]).sum(1)/wt.sum(1,keepdims=True); print('ตัว',nb,'→',len(f2)); add(v2,f2,w2,0)
# --- ตา (ลูกตาเต็มเบ้า) ผ้าคาดหัว ผม
from hair import *
G={}; g='' 
for l in open('mh/base.obj'):
    if l[0]=='g': g=l.split()[1]
    elif l[:2]=='f ' and g in('helper-l-eye','helper-r-eye'): G.setdefault(g,[]).append([int(a.split('/')[0])-1 for a in l.split()[1:]])
w1=np.zeros(19); w1[BI['hd']]=1; HW=lambda n:np.tile(w1,(n,1)); UVH={}
for g,q_ in G.items():
    q_=np.array(q_); u_=np.unique(q_); mp_=-np.ones(len(V),int); mp_[u_]=np.arange(len(u_)); add(V[u_],tri(mp_[q_]) if q_.shape[1]==4 else mp_[q_],HW(len(u_)),8)
hv=V[ub]; hv=hv[(hv[:,1]>1000)&(np.abs(hv[:,0])<51)]; SK=Skull(hv[hv[:,1]>1025],[0,1075,14])
hs=np.load('n/hs.npz'); huv=[]; hn=[]; GP,GA=hs['r'].shape
sv_=V[ub]; sv_=sv_[(sv_[:,1]>985)&(np.abs(sv_[:,0])<np.where(sv_[:,1]<1070,52,99))]; S2=Skull(sv_,hs['C']); dv=hs['d'].reshape(-1,3); rk=S2.r(dv).reshape(GP,GA); y0_=hs['d'][...,1]*rk; cap_=np.interp(hs['vv'],[0,.35,.5,.62,.95],[36,31,17,19,27]); r0=cap_+rk-np.logaddexp(0,(cap_+rk-hs['r'])/3.)*3; r0=np.where(hs['band']>0,r0*(1-hs['band'])+np.minimum(r0,rk+7.5)*hs['band'],r0); from scipy.ndimage import gaussian_filter as GF; rw=np.concatenate([r0[:,-21:-1],r0,r0[:,1:21]],1); rs_=GF(rw,(3,6),mode='nearest')[:,20:-20]; kq=sm(.78,.88,hs['vv']); r0=r0*(1-kq)+rs_*kq; r0=np.maximum(r0,rk+2.4); r0[0]=r0[0].mean(); kp=hs['keep']
def shell(r_,st,flip):
    I=np.arange(GP*GA).reshape(GP,GA)[::st,::st]; k=cv2.dilate(kp.astype(np.uint8),np.ones((st*2-1,)*2))[::st,::st]>0; a,b,c,d_=I[:-1,:-1],I[:-1,1:],I[1:,:-1],I[1:,1:]; ok=(k[:-1,:-1]|k[:-1,1:]|k[1:,:-1]|k[1:,1:]); F=np.vstack([np.c_[a[ok],c[ok],b[ok]],np.c_[b[ok],c[ok],d_[ok]]]); P=hs['C']+hs['d']*r_[...,None]; pw=np.concatenate([P[:,-2:-1],P,P[:,1:2]],1); from scipy.ndimage import gaussian_filter as GF; pw=np.stack([GF(np.concatenate([P[:,-9:-1],P,P[:,1:9]],1)[...,q],1.5,mode='nearest') for q in range(3)],-1); n=np.cross(np.gradient(pw,axis=0),np.gradient(pw,axis=1))[:,8:-8]; n/=np.linalg.norm(n,axis=-1,keepdims=True)+1e-9; n*=np.sign((n*hs['d']).sum(-1,keepdims=True)); n[0]=[0,1,0]; g=np.cross(P.reshape(-1,3)[F[:,1]]-P.reshape(-1,3)[F[:,0]],P.reshape(-1,3)[F[:,2]]-P.reshape(-1,3)[F[:,0]]); bad=(g*n.reshape(-1,3)[F[:,0]]).sum(1)<0; F[bad]=F[bad][:,::-1]
    if flip: F=F[:,::-1]; n=-n
    u=np.unique(F); mp=-np.ones(GP*GA,int); mp[u]=np.arange(len(u)); add(P.reshape(-1,3)[u],mp[F],HW(len(u)),5); huv.append(np.c_[hs['u'].reshape(-1)[u],hs['vv'].reshape(-1)[u]]); hn.append(n.reshape(-1,3)[u])
shell(r0,1,False); shell(np.maximum(r0-4.5,rk+.9),2,True)
def lk(a0,p0,a1,p1,l0,l1,l2,w_,sd):
    u=np.linspace(0,1,16); a=np.radians(a0+(a1-a0)*u**1.15); p=np.radians(p0+(p1-p0)*u); d=np.stack([np.sin(p)*np.sin(a),np.cos(p),np.sin(p)*np.cos(a)],-1); from scipy.ndimage import map_coordinates as mc
    rr=mc(r0,[p/np.radians(155)*(GP-1),(a+np.pi)/(2*np.pi)*(GA-1)],order=1,mode='nearest'); P=hs['C']+d*(gaussian_filter1d(rr,2.)+np.interp(u,[0,.5,1],[l0,l1,l2]))[:,None]; lv,ln,lu,lf=lock(P,d,w_,2.6,sd,rings=16,sides=8); R=np.random.default_rng(sd); xo=R.choice([R.uniform(90,330),R.uniform(1480,1720)]); add(lv,lf,HW(len(lv)),5); huv.append(np.c_[(xo+lu[:,0]*70)/1860,(318+lu[:,1]*92)/470]); hn.append(ln)
for q_,z in enumerate([(-8,40,-45,88,-3,2.2,1.6,8.5),(3,40,49,95,-3,2.4,1.8,9.5),(9,43,27,79,-3,2.2,1.4,6.5),(-15,48,-57,104,-3,2.2,2,8),(17,48,62,110,-3,2.4,2.2,8.5),(-3,42,-22,74,-3,2,1.2,5.5),(26,55,54,86,-3,2.2,2,6),
 (-108,92,-114,130,-3,2.5,11,7.5),(109,92,116,132,-3,2.5,12,7.5),(-122,104,-128,138,-3,2.5,12,8),(125,104,131,139,-3,2.5,11,8),(-142,108,-146,142,-3,2,9,8),(145,108,150,143,-3,2,9,8),(-160,110,-158,143,-3,2,7,8),(161,110,166,142,-3,2,7,8),
(6,30,-4,55,-2,2,3,6),(-1,44,-34,80,-3,3.4,2.4,5),(6,46,38,86,-3,3.6,2.6,5.5),(30,50,72,100,-3,2.4,3,7.5),(-32,50,-70,98,-3,2.4,3,7.5),(12,42,8,69,-3,2,1,5),(-6,43,-12,70,-3,2,1,5)]): lk(*z,q_+3)
np.savez('n/hair.npz',uv=np.vstack(huv),n=np.vstack(hn),c=SK.c); print('เปลือกผม',sum(map(len,huv)))
np.savez('n/base.npz',**{k:v for k,v in JT.items()},yb0=yb0,yb1=yb1,ybot=ybot,ytop=ytop,neck=neck_cut)
P=np.vstack(P_); F=np.vstack(F_); WT=np.vstack(W_); PT_=np.concatenate(T_); 
from n3 import pose; from warp import WF
P0=P.copy(); J_={k:np.array(v) for k,v in JT.items()}; pp=pose(P,WT,J_); Mx=np.stack([pose(P+np.eye(3)[i],WT,J_)-pose(P,WT,J_) for i in range(3)],-1)
W2=1-WT[:,[BI[q] for q in('eN','hN','eF','hF','hd','lN','lF','kN','kF')]].sum(1).clip(0,1); dp=np.zeros_like(P); k=(PT_==0)&(P[:,1]>640)&(P[:,1]<985); dp[k,:2]=WF(pp[k,:2])*W2[k,None]; P[k]+=np.einsum('nij,nj->ni',np.linalg.pinv(Mx[k]),dp[k]); print('ดัดโครง',np.abs(dp).max(0))
for S_ in 'NF':   # น่องเต็มตามภาพ
    a,b=J_['k'+S_],J_['f'+S_]; k=(PT_==0)&(P[:,1]<300)&(P[:,0]*a[0]>0); u=((P[k]-a)@(b-a)/((b-a)@(b-a)))[:,None]; c=a+(b-a)*u.clip(0,1.1); yy_=P[k][:,1:2]; g_=1+.24*(1-sm(130,212,yy_))-.10*(1-sm(60,130,yy_))-.05*(1-sm(20,60,yy_)); q=P[k].copy(); q[:,[0,2]]=c[:,[0,2]]+(P[k]-c)[:,[0,2]]*g_; P[k]=q
np.savez('n/body.npz',v0=P0,v=P,f=F,w=WT,t=PT_,mhv=V,mhq=Q)
if __name__=='__main__':
    COL=np.array([[125,165,205],[45,60,80],[35,35,125],[45,60,95],[60,160,215.],[30,34,42],[35,35,150],[0,0,0],[200,200,200]]); a=clay(P,F,C=COL[PT_],S=800); cv2.imwrite('../n2.jpg',a)
