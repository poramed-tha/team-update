# ส่งออก (ศีรษะผิวเดียว) → heroes/krai.js
import json,base64,numpy as np,cv2,sys; from b3 import rast; from tx import bleed,smp; from scipy.spatial import cKDTree; U=1/620; HB=.16
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1)); b=lambda a:base64.b64encode(a.tobytes()).decode()
BN=['hips','sp','ch','nk','hd','cN','aN','eN','hN','cF','aF','eF','hF','lN','kN','fN','lF','kF','fF']
d=np.load('n/m.npz'); J=dict(np.load('n/base.npz')); v,f,uv,n,w,t=[d[k] for k in('v','f','uv','n','w','t')]; v=v.astype(float); n=n.astype(float); M=np.load('n/M.npy'); X=M.shape[0]; 
from scipy import sparse as _s; fk=f[t[f[:,0]]==0]; _,inv=np.unique(np.round(v,3),axis=0,return_inverse=True); inv=inv.ravel(); nw=inv.max()+1; E_=np.vstack([fk[:,[0,1]],fk[:,[1,2]],fk[:,[2,0]]]); G_=_s.csr_matrix((np.ones(len(E_)*2),(np.r_[inv[E_[:,0]],inv[E_[:,1]]],np.r_[inv[E_[:,1]],inv[E_[:,0]]])),shape=(nw,nw)); G_.data[:]=1; dg=np.maximum(np.asarray(G_.sum(1)).ravel(),1); vw=np.zeros((nw,3)); vw[inv]=v; ww_=np.zeros((nw,w.shape[1])); ww_[inv]=w; ms=(sm(45,75,np.abs(vw[:,0]))*(1-sm(165,200,np.abs(vw[:,0])))*sm(690,730,vw[:,1]))[:,None]*.7; sk_=np.zeros(nw,bool); sk_[inv[t==0]]=1; ms*=sk_[:,None]
for _ in range(14): ww_+=ms*((G_@ww_)/dg[:,None]-ww_)
w=np.where((t==0)[:,None],ww_[inv],w)
Q_=np.load('n/tex.npz'); A_=Q_['A']; hc=np.load('n/mk.npz')['hc']
sk=json.load(open('mh/default.mhskel')); mv=np.load('n/body.npz')['mhv']; MJ={k:mv[a].mean(0) for k,a in sk['joints'].items()}; jt={k:[round(float(x),4) for x in J[k]*U] for k in BN}
for s,S_ in(('.R','N'),('.L','F')):
    a=J['f'+S_]; e=MJ[sk['bones']['toe2-1'+s]['head']].copy(); e[1]=a[1]-.3*(e[2]-a[2]); jt['t'+S_]=[round(float(x),4) for x in e*U]
old=open('n/krai_old.js').read(); dc=json.JSONDecoder(); h0,_=dc.raw_decode(old,old.index('{')); X0,e1=dc.raw_decode(old,old.index('{"fr":')); xs,_=dc.raw_decode(old,e1+1); m_=json.load(open('face2/meta.json'))['1']; D=np.load('n/old/head.npz')['D']; cy=m_['c'][1]+D[1]
fc=h0['fc']; fc['e']=[[sx*.0403,1.6988,.0287,.018] for sx in(-1,1)]; fc['m']=[0,1006*U,.0305,.009]; fc['c']=975*U; fc['z']=48*U
x=dict(fr=[0,cy*U,m_['w']*824/1024*U],e=[[sx*.0403,1.6995,.0177,.0091] for sx in(-1,1)],s=X0['s'],nc=1,h={})
tex=cv2.imread('n/t.png'); C=tex[M].astype(float); P=np.c_[uv*X,np.zeros(len(uv))].astype(np.float32); bf=f[t[f[:,0]]!=5]; _,fi,bc=rast(P,bf,X,X); ff=bf[fi[M]]; tp=t[ff[:,0]]; pv_=(v[ff]*bc[M][...,None]).sum(1); y_=pv_[:,1]
RF=cv2.imread('x3/1_t0.jpg')[:,1024:].astype(np.float32); nz=(n[ff]*bc[M][...,None]).sum(1)[:,2]; EM=np.zeros(len(C)); ED=np.zeros(len(C))
if 0: k=(tp==2)&(pv_[:,2]>0); q=pv_[k]; gx=(512+q[:,0]*1.5).astype(np.float32); dxs=np.abs(gx-512); gy=(772+dxs*.12-(q[:,1]-641)/50*70).astype(np.float32); cc=smp(RF,gx,gy,cv2.INTER_CUBIC).clip(0,255); red_=(cc[:,2]>cc[:,1]*1.7)&(cc[:,2]>38)&(np.abs(gx-501)>50)&(dxs<172); we=red_*sm(.2,.6,nz[k]); we=we[:,None]; C[k]=C[k]*(1-we)+cc*we*1.1

for s,S_ in(('.R','N'),('.L','F')):
    p=lambda k:MJ[sk['bones'][k+s]['head']]; q=lambda k:MJ[sk['bones'][k+s]['tail']]; L=np.linalg.norm(p('finger3-1')-p('wrist'))+sum(np.linalg.norm(q(f'finger3-{i}')-p(f'finger3-{i}')) for i in(1,2,3)); xx=pv_[:,0]; k=(tp==0)&(np.abs(y_-J['e'+S_][1])<50)&(xx*(-1 if S_=='N' else 1)>200); c=np.median(C[k],0); x['h'][S_]=dict(s=round(float(L*U/.188*1.04),3),r=[.03,.03],o=[0,0],c=[round(float(z)/255,3) for z in c[::-1]])
lu=C.sum(1); sat=(C.max(1)-C.min(1))/(C.max(1)+1); hair=(tp==0)*hc*0; gold=(tp==4)*(1-ED); em=(tp==1)*np.clip((C[:,2]-120)/50,0,1)*(sat>.35); ch=(tp==0)*(pv_[:,1]>770)*(np.abs(pv_[:,0])<60)*0; gold=np.maximum(gold,em*.7); skin=((tp==0)*(1-hc)+(tp==8)).clip(0,1)
full=np.zeros((X,X,3),np.float32); g=None; y0=int((1-HB)*X)
AL_=cv2.imread('n/al.png',0)
def web(a,sz,q,strip):
    global g
    full[:]=0; full[M]=a; g=bleed(full,M) if g is None else g; o=full[g[...,0],g[...,1]]; o[y0:]=strip; o=cv2.resize(o,(sz,sz),interpolation=cv2.INTER_AREA).clip(0,255).astype(np.uint8); o=np.dstack([o,cv2.resize(AL_,(sz,sz),interpolation=cv2.INTER_AREA)]) if sz>2000 else o; return 'data:image/webp;base64,'+b(cv2.imencode('.webp',o,[cv2.IMWRITE_WEBP_QUALITY,q])[1])
A=((A_*.7+.3)*255).clip(0,255); ks=(tp==0)&(y_>930); A[ks]=np.maximum(A[ks],175); xd=np.arange(X)>X*.61; sA=np.dstack([np.full((X-y0,1),.92)*np.ones((1,X))*255*(~xd)+215*xd]+[np.full((X-y0,X),128.)]*2)
TEX=web(C,2560,91,tex[y0:].astype(np.float32)); st_=tex[y0:].astype(np.float32); xd=np.arange(X)>X*.61; mD=np.zeros((X-y0,X,3),np.float32); hs_=np.load('n/hs.npz'); mD[8:478,:1860,0]=150*hs_['hm']; mD[:8,:1860,0]=255; mD[:,xd]=0; mD[:,xd,1]=(255*.22*sm(120,170,st_[:,xd,2])*sm(1.7,2.4,st_[:,xd,1]/(st_[:,xd,0]+8))); xs[0]=web(np.stack([A,A*0+128,A*0+128],1),1024,84,sA); xs[1]=web(np.stack([hair,gold,skin],1)*255,1024,82,mD)
fz=dict(np.load('n/face.npz')); gx_,gy_=np.meshgrid(np.arange(1024,dtype=np.float32),np.arange(1024,dtype=np.float32)); wx_=(gx_-512)*1.1+512; fz['F']=cv2.remap(fz['F'],wx_,gy_,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); fz['mk']=cv2.remap(fz['mk'],wx_,gy_,cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT); enc=lambda o,q:'data:image/webp;base64,'+b(cv2.imencode('.webp',o.clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,q])[1]); xs[2]=enc(fz['F'][100:924,100:924],92); xs[3]=enc(np.dstack([fz['mk']*255]*3)[100:924,100:924][::4,::4],88)
rd=lambda o:json.loads(json.dumps(o),parse_float=lambda z:round(float(z),4))
def ruv(z,flt): k=np.where((tp==z)&flt)[0]; m=k[len(k)//2]; ys,xs_=np.where(M); return np.array([(xs_[m]+.5)/X,(ys[m]+.5)/X])
ru=ruv(2,(pv_[:,2]<-20)&(np.abs(pv_[:,0])<70)); CH=[]; Vx,Nx,Wx,Fx=[],[],[],[]; W_=np.hstack([w,np.zeros((len(v),40))]); bo=[19]
def ribbon(par,pts,w0,w1,th,side,tip):
    P_=np.array(pts,float); nb=len(P_)-1; m=nb*8; s_=np.linspace(0,nb,m+1); C_=np.stack([np.interp(s_,range(nb+1),P_[:,a]) for a in range(3)],1); T_=np.gradient(C_,axis=0); T_/=np.linalg.norm(T_,axis=1,keepdims=True); R_=np.array([1.,0,0])-T_*T_[:,:1]; R_/=np.linalg.norm(R_,axis=1,keepdims=True); N_=np.cross(R_,T_); N_*=np.sign(N_[:,2:3])*1.
    sec=9; B0=sum(map(len,Vx))+len(v); vs=[];ns=[];ws=[]
    for r in range(m+1):
        u_=s_[r]/nb; hw=w0+(w1-w0)*u_
        for sd_ in(1,-1):
            for a in range(sec):
                x_=-1+2*a/(sec-1); ext=tip*(1-abs(x_))*max(0,(r-m+1)); fold=np.sin(x_*4.2+.6)*th*.9; e=np.sqrt(max(0,1-x_**4)); q=C_[r]+R_[r]*x_*hw+N_[r]*(fold+sd_*th*e)+T_[r]*ext; vs.append(q); nn_=N_[r]*sd_*(e+.15)+R_[r]*(x_**5*.9-sd_*np.cos(x_*4.2+.6)*th*3.6/hw); ns.append(nn_/np.linalg.norm(nn_)); ww1=np.zeros(W_.shape[1]); c_=s_[r]; 
                for b_ in range(nb): ww1[bo[0]+b_]=max(0,1-abs(c_-(b_+.5)))
                if c_<.5: ww1[bo[0]:bo[0]+nb]=0; ww1[bo[0]]=1
                if c_>nb-.5: ww1[bo[0]:bo[0]+nb]=0; ww1[bo[0]+nb-1]=1
                bl_=min(1,c_/.4); ww1*=bl_; ww1[par]+=1-bl_; ws.append(ww1)
    fs=[]; G=sec*2
    for r in range(m):
        for sd_ in(0,1):
            for a in range(sec-1):
                p=B0+r*G+sd_*sec+a; q=p+G; fs+=[[p,p+1,q],[q,p+1,q+1]] if sd_==0 else [[p,q,p+1],[q,q+1,p+1]]
        for a0 in(0,sec-1): p=B0+r*G+a0; q=p+sec; fs+=[[p,p+G,q],[q,p+G,q+G]]
    Vx.append(np.array(vs));Nx.append(np.array(ns));Wx.append(np.array(ws));Fx.append(np.array(fs)); bo[0]+=nb; e_=[par,[[round(float(z),4) for z in q*U] for q in P_]]; CH.append(e_+([0,side,round(w1*U*.8,4)] if side else []))
def blob(c,r,par):
    B0=sum(map(len,Vx))+len(v); a=np.linspace(0,2*np.pi,21)[:-1]; b_=np.linspace(-np.pi/2,np.pi/2,11); q=np.array([[np.cos(y)*np.cos(z),np.sin(y),np.cos(y)*np.sin(z)] for y in b_ for z in a]); q2=q*(1+.05*np.cos(q[:,:1]*9)); ns=q/np.array(r); ns/=np.linalg.norm(ns,axis=1,keepdims=True); ws=np.zeros((len(q),W_.shape[1])); ws[:,par]=1; fs=[]
    for i in range(10):
        for j in range(20): p=B0+i*20+j; r_=B0+i*20+(j+1)%20; fs+=[[p,p+20,r_],[r_,p+20,r_+20]]
    Vx.append(q2*np.array(r)+c);Nx.append(ns);Wx.append(ws);Fx.append(np.array(fs))
bs=v[t==2]; cz=(bs[:,2].min()+bs[:,2].max())/2; a_=np.linspace(0,2*np.pi,49)[:-1]; ra=(bs[:,0].max()-bs[:,0].min())/2-5; rb_=(bs[:,2].max()-bs[:,2].min())/2-5; B0=sum(map(len,Vx))+len(v); rg=[np.c_[np.cos(a_)*ra*q,np.full(48,yy),cz+np.sin(a_)*rb_*q] for q,yy in((1,686),(.8,682),(.05,680))]; Vx.append(np.vstack(rg)); Nx.append(np.tile([0,.94,.34],(144,1))); wd_=np.zeros((144,W_.shape[1])); wd_[:,0]=1; Wx.append(wd_); Fx.append(np.array([z for r in(0,1) for j_ in range(48) for z in([B0+r*48+j_,B0+r*48+48+j_,B0+r*48+(j_+1)%48],[B0+r*48+(j_+1)%48,B0+r*48+48+j_,B0+r*48+48+(j_+1)%48])]))
kn=v[(t==5)&(np.abs(v[:,0])<5)&(v[:,2]<0)&(np.abs((uv[:,1]*X-(int((1-HB)*X)+8))-262)<9)]; bz=np.array([0,kn[:,1].mean(),kn[:,2].min()]); blob(bz+[0,0,-3],(9,9,6),4); print('ปม',bz)
for sx in(-1,1): ribbon(4,[bz+[sx*4,-3,-4],bz+[sx*13,-58,-14],bz+[sx*21,-118,-22],bz+[sx*29,-178,-26]],5,9,1.1,0,6)
# สร้อย: เส้นทองนูนจริง แนบผิวรอบคอ
kb=t==0; tr=cKDTree(v[kb]); vb,nb_,wb=v[kb],n[kb],W_[kb]; h_=np.linspace(0,1,33); half=[]
for sx in(-1,1):
    pc=np.array([[518,377],[507,375],[487,367],[467,351],[452,335],[441,319],[433,303],[431,287],[432,271]],float); K=np.array([[(518-a_)*.6055,810-(b_-512)*.6055,50.] for a_,b_ in pc]+[[52,962,10],[45,962,-14],[24,957,-32],[0,955,-40.]]); fv=vb[nb_[:,2]>.05]; zf=lambda q:(lambda r:(fv[r[1]][...,2]*np.exp(-(r[0]/4.)**2)).sum(1)/(np.exp(-(r[0]/4.)**2).sum(1)+1e-9))(cKDTree(fv[:,:2]).query(q,k=10)); K[:9,2]=zf(K[:9,:2]); K[:,0]*=sx; L_=np.r_[0,np.cumsum(np.linalg.norm(np.diff(K,axis=0),axis=1))]; L_/=L_[-1]; from scipy.interpolate import CubicSpline; half.append(CubicSpline(L_,K)(h_))
path=np.vstack([half[0][::-1][1:],half[1][1:]]); on_=lambda P:tr.query(P,k=16)
for it_ in range(1):
    xy0=path.copy(); dd,jj=on_(path); ww_=np.exp(-(dd/6)**2)[...,None]+1e-6; ww_/=ww_.sum(1,keepdims=True); path=(vb[jj]*ww_).sum(1); fr_k=xy0[:,2]>25; path[fr_k,:2]=xy0[fr_k,:2]; path[fr_k,2]=zf(xy0[fr_k,:2]); N_=(nb_[jj]*ww_).sum(1); N_/=np.linalg.norm(N_,axis=1,keepdims=True)
    from scipy.ndimage import gaussian_filter1d as G1; path0=path; path=G1(path,1.,axis=0,mode='wrap')
WN=(wb[jj]*ww_).sum(1); N_=G1(N_,1.5,axis=0,mode='wrap'); N_/=np.linalg.norm(N_,axis=1,keepdims=True); path=path+N_*2.7; cl=lambda a:np.vstack([a,a[:1]]); T_=(np.roll(path,-1,0)-np.roll(path,1,0)); path,T_,N_,WN=map(cl,(path,T_,N_,WN)); T_/=np.linalg.norm(T_,axis=1,keepdims=True); B_=np.cross(T_,N_); a_=np.arange(6)/6*2*np.pi; dr=B_[:,None]*np.cos(a_)[None,:,None]+N_[:,None]*np.sin(a_)[None,:,None]; vs=(path[:,None]+dr*1.35).reshape(-1,3); base=len(v)+sum(map(len,Vx)); m=len(path); fs=[]
for i in range(m-1):
    for j in range(6): p0,p1=i*6+j,i*6+(j+1)%6; fs+=[[p0,p0+6,p1],[p1,p0+6,p1+6]]
im=np.argmin(path[:,1]); mid=path[im]; print('จี้',mid); nk0=sum(map(len,Vx)); Vx.append(vs); Nx.append(dr.reshape(-1,3)); Wx.append(np.repeat(WN,6,0)); Fx.append(np.array(fs)+base); nk1=nk0+len(vs)
def orb(c,r,col,tp_=0.):   # จี้: ตัวเรือนทอง + ทับทิม
    global gem_
    a=np.linspace(0,np.pi,11); b_=np.arange(16)/16*2*np.pi; S=np.array([[np.sin(x_)*np.cos(y_),np.cos(x_),np.sin(x_)*np.sin(y_)] for x_ in a for y_ in b_]); q=S.copy(); q[:,0]*=1-tp_*np.clip(S[:,1],0,1)**1.; q[:,2]*=1-tp_*np.clip(S[:,1],0,1); V_=q*r+c; N__=S/np.array(r); N__/=np.linalg.norm(N__,axis=1,keepdims=True); B0=len(v)+sum(map(len,Vx)); F_=[]
    for i in range(10):
        for j in range(16): p0,p1=i*16+j,i*16+(j+1)%16; F_+=[[p0,p1,p0+16],[p1,p1+16,p0+16]]
    Vx.append(V_); Nx.append(N__); Wx.append(np.repeat(WN[im:im+1],len(V_),0)); Fx.append(np.array(F_)+B0); UVX.append((B0,B0+len(V_),col))
UVX=[]; dm=np.load('n/dm.npz'); UVD=[]
from scipy.ndimage import maximum_filter,gaussian_filter,distance_transform_edt as edt
def decal(mask,bx,step,cx,ysh,th,bump,X0,sc,wf,smz,zoff):
    x0,y00,x1,y1=bx; sd=np.where(mask>.5,edt(mask>.5)-.5,-(edt(mask<=.5)-.5)); sd=gaussian_filter(sd,.8); gyy,gxx=np.gradient(sd); S=1024
    q=np.c_[(v[:,0])/.6055+cx,512-(v[:,1]+ysh-810)/.6055,v[:,2]/.6055].astype(np.float32); fr_=f[(n[f].mean(1)[:,2]>0)&(t[f[:,0]]!=5)]; Z,fi_,_=rast(q,fr_,S,S); Z=np.where(fi_>=0,Z,-300)*.6055; Z=gaussian_filter(maximum_filter(Z,smz),smz*.45)
    from scipy.spatial import Delaunay
    big=cv2.resize(gaussian_filter(np.clip(sd,-4,4),.6).astype(np.float32),None,fx=4,fy=4,interpolation=cv2.INTER_CUBIC); cs,_=cv2.findContours((big>0).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); c_=max(cs,key=len)[:,0].astype(float); c_=(c_+.5)/4-.5
    from scipy.ndimage import gaussian_filter1d as G1_; c_=G1_(c_,5,axis=0,mode='wrap'); L_=np.r_[0,np.cumsum(np.linalg.norm(np.diff(np.vstack([c_,c_[:1]]),axis=0),axis=1))]; m_n=int(L_[-1]/step); u_=np.arange(m_n)/m_n*L_[-1]; cc_=np.vstack([c_,c_[:1]]); C0=np.stack([np.interp(u_,L_,cc_[:,k]) for k in(0,1)],1); tg=np.roll(C0,-1,0)-np.roll(C0,1,0); nr=np.c_[-tg[:,1],tg[:,0]]; nr/=np.linalg.norm(nr,axis=1,keepdims=True)+1e-9
    sp_=lambda a,q:cv2.remap(a.astype(np.float32),q[:,:1].astype(np.float32),q[:,1:].astype(np.float32),cv2.INTER_LINEAR)[:,0]
    if np.median(sp_(sd,C0+nr*1.5))<0: nr=-nr
    C1=C0+nr*.8; gg=np.stack(np.meshgrid(np.arange(x0,x1,step),np.arange(y00,y1,step)),-1).reshape(-1,2).astype(float); gg=gg[sp_(sd,gg)>.8+step*.6]; T2=np.vstack([C1,gg]); tr_=Delaunay(T2).simplices; ce=T2[tr_].mean(1);
    pc_=C1.astype(np.float32).reshape(-1,1,2); tr_=tr_[np.array([cv2.pointPolygonTest(pc_,(float(a),float(b_)),False)>0 for a,b_ in ce])]; hz=lambda q,h:sp_(Z,q)+zoff+h+sum(a*sp_(gaussian_filter(k_.astype(np.float32),1.5),q) for k_,a in bump)
    d_=np.clip(sp_(sd,T2),0,8); zt=hz(T2,th*(.75+.25*np.clip(d_/6,0,1))); zr=hz(C0,th*.45); zb=hz(C0,-3.2)
    to=lambda q,z:np.c_[(q[:,0]-cx)*.6055,810-(q[:,1]-512)*.6055-ysh,z]; Vt,Vr,Vb=to(T2,zt),to(C0,zr),to(C0,zb); from n1 import vn; F_=tr_; g_=np.cross(Vt[F_[:,1]]-Vt[F_[:,0]],Vt[F_[:,2]]-Vt[F_[:,0]])[:,2]; F_=np.where((g_<0)[:,None],F_[:,::-1],F_); Nt=vn(Vt,F_); no=np.c_[-nr[:,0],nr[:,1],np.zeros(m_n)]; Nr=no*.8+[0,0,.6]; Nb=no; n0=len(T2); W3=[]
    for a in range(m_n):
        b_=(a+1)%m_n; W3+=[[a,n0+a,b_],[b_,n0+a,n0+b_],[n0+a,n0+m_n+a,n0+b_],[n0+b_,n0+m_n+a,n0+m_n+b_]]
    V_=np.vstack([Vt,Vr,Vb]); N__=np.vstack([Nt,Nr,Nb]); F_=np.vstack([F_,np.array(W3)]); B0=len(v)+sum(map(len,Vx)); Vx.append(V_); Nx.append(N__); Wx.append(wf(V_)); Fx.append(F_+B0); q=np.vstack([T2,C0+nr*2,C0+nr*2.5]); q[:m_n]=C1+nr*1.; UVD.append((B0,np.c_[(X0+(q[:,0]-x0+.5)*sc)/X,(y0+12+(q[:,1]-y00+.5)*sc)/X])); print('แผ่น',len(V_))
W_=np.hstack([W_,np.zeros((len(v),6))]) if W_.shape[1]<bo[0]+6 else W_
tl=[((572,765),0),((605,800),0),((640,842),0),((665,872),0)]; cb=bo[0]; tp_=[np.array([(a[0]-513)*.6055,810-(a[1]-512)*.6055-10,104.]) for a,_ in tl]; CH.append([0,[[round(float(z),4) for z in q*U] for q in tp_],0,1,round(9*U,4)]); bo[0]+=3
def wbelt(V_):
    o=np.zeros((len(V_),W_.shape[1])); ax=tp_[-1]-tp_[0]; c=(V_-tp_[0])@ax/(ax@ax)*3; tail=(V_[:,1]<tp_[0][1]+6)&(V_[:,0]>28); c=np.where(tail,c,-1)
    for b_ in range(3): o[:,cb+b_]=np.clip(1-np.abs(c-(b_+.5)),0,1)
    o[c<.5]=0; o[c<.5,cb]=1; k=c>2.5; o[k]=0; o[k,cb+2]=1; bl_=np.clip(c/.4,0,1); o*=bl_[:,None]; o[:,0]+=1-bl_; return o
decal(dm['belt'],(412,664,684,882),3,513,10,3.2,[(dm['bk'],4.5),(dm['br'],2.)],1880+(412-400)*2,2,wbelt,21,.6)
decal(dm['pend'],(498,362,536,410),1.5,518,0,2.6,[],2500+(498-495)*8,8,lambda V_:np.repeat(WN[im:im+1],len(V_),0),9,1.2)
Va=np.vstack([v]+Vx); Na=np.vstack([n]+Nx); Wa=np.vstack([W_]+Wx)[:,:bo[0]]; Fa=np.vstack([f]+Fx); uva=np.vstack([uv,np.tile(ru,(len(Va)-len(v),1))]); uva[len(v)+nk0:len(v)+nk1]=ruv(4,(y_>250)&(y_<330)&(pv_[:,2]>0)); g_=np.cross(Va[Fa[:,1]]-Va[Fa[:,0]],Va[Fa[:,2]]-Va[Fa[:,0]]); fl=((g_*Na[Fa].sum(1)).sum(1)<0)&(Fa[:,0]>=len(v)); Fa[fl]=Fa[fl][:,::-1]
sh=lambda y:.10*(y-970)*sm(970,992,y); Va[:,1]+=sh(Va[:,1]); hy=lambda y:y+float(sh(np.array(y/U)))*U
for e in fc['e']+x['e']+[fc['m']]: e[1]=hy(e[1])
for e in fc['e']+x['e']: e[3]*=1.1
fc['c']=hy(fc['c']); x['fr'][1]=970*U+1.1*(x['fr'][1]-970*U); x['fr'][2]*=1.1; jt['hd'][1]=round(hy(jt['hd'][1]),4)
for c_ in CH:
    if c_[0]==4: c_[1]=[[a[0],hy(a[1]),a[2]] for a in c_[1]]
gu=ruv(4,(y_>250)&(y_<330)&(pv_[:,2]>0))
for a0,q in UVD: uva[a0:a0+len(q)]=q
for a0,a1,c_ in UVX: uva[a0:a1]=gu if c_==4 else ru
np.savez('n/fin.npz',v=Va,f=Fa,uv=uva,n=Na,w=Wa)
ix=np.argsort(-Wa,1)[:,:4]; ww=np.take_along_axis(Wa,ix,1); ww/=ww.sum(1,keepdims=True); w8=np.floor(ww*255); w8[:,0]+=255-w8.sum(1); VP=Va*U; mx=np.abs(VP).max()*1.001
geo='|'.join([b(np.round(VP/mx*32767).astype('<i2')),b(np.round(Na*127).clip(-127,127).astype('i1')),b(np.round(uva*65535).clip(0,65535).astype('<u2')),b(ix.astype('u1')),b(w8.astype('u1')),b(Fa.astype('<u2'))])
js=f'hero3("krai",{json.dumps(rd(dict(n=len(Va),f=len(Fa),m=round(float(mx),6),j=jt,c=CH,fc=fc,h=float(VP[:,1].max()))),separators=(",",":"))},"{geo}","{TEX}",{json.dumps(rd(x),separators=(",",":"))},{json.dumps(xs)});\n'
open('../gt/heroes/krai.js','w').write(js); print(len(Va),len(Fa),len(js)//1024,'KB')
