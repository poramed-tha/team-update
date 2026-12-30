# ส่งออกไกรทองโครงใหม่ → heroes/krai.js
import json,base64,re,numpy as np,cv2,sys; from b3 import rast; from tx import bleed,smp; U=1/620
BN=['hips','sp','ch','nk','hd','cN','aN','eN','hN','cF','aF','eF','hF','lN','kN','fN','lF','kF','fF']
d=np.load('n/m.npz'); J=dict(np.load('n/base.npz')); HD=np.load('n/head.npz'); D=HD['D']; v,f,uv,n,w,t=[d[k] for k in('v','f','uv','n','w','t')]; M=np.load('n/M.npy'); X=M.shape[0]
# ผิวเรียบ: normal เฉลี่ยข้ามรอยตัด UV แล้ว (มาจาก mesh ต้นฉบับ)
from scipy.spatial import cKDTree
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
_ax=np.abs(v[:,0]); lift=(t==0)*30*np.exp(-(np.clip(_ax-44,0,None)/44)**2)*sm(862,905,v[:,1])*(1-sm(930,955,v[:,1]))*np.exp(-((v[:,2]-2)/42)**2); v=v.copy().astype(float); v[:,1]+=lift
vm=d['vm']; nv=int(vm.max())+1; vw=np.zeros((nv,3)); vw[vm]=v; fw=vm[f]; fn=np.cross(vw[fw[:,1]]-vw[fw[:,0]],vw[fw[:,2]]-vw[fw[:,0]]); nw=np.zeros((nv,3)); [np.add.at(nw,fw[:,i],fn) for i in range(3)]; nw/=np.linalg.norm(nw,axis=1,keepdims=True)+1e-9; n=n.copy().astype(float); q_=lift>.3; n[q_]=nw[vm][q_]
def ell(P):
    zl=np.where(P[:,2]>32,26+.75*np.clip(P[:,1]-952,0,40),52); return np.hypot(P[:,0]/47,(P[:,2]-32)/zl)
_k=(t==0)&(v[:,1]>945)&(np.hypot(v[:,0],v[:,2]-32)<110); _q=1-.16*sm(957,980,v[:,1]); v[_k,0]*=_q[_k]; v[_k,2]=32+(v[_k,2]-32)*_q[_k]
_h=(t==5); cf=v[f].mean(1); _t=cv2.imread('n/t.png'); vc=_t[(uv[:,1]*(X-1)).astype(int).clip(0,X-1),(uv[:,0]*(X-1)).astype(int).clip(0,X-1)].astype(float); fs_=(vc[f].sum(2)>150).any(1)&(vc[f][...,2]>vc[f][...,1]*1.25).any(1); drop=_h[f[:,0]]&fs_&(((ell(cf)<1.04)&(cf[:,1]<984))|(cf[:,1]<957.5))&(cf[:,2]>-5); drop|=_h[f[:,0]]&(vc[f].sum(2)>200).all(1)&(vc[f][...,2]>vc[f][...,1]*1.2).all(1)&(cf[:,2]<=-5)&(cf[:,1]<985); f=f[~drop]; gn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]); cf=v[f].mean(1); inv_=(t[f[:,0]]==0)&(cf[:,1]>938)&(np.hypot(cf[:,0],cf[:,2]-32)<110)&(cf[:,2]>-5)&((gn[:,0]*cf[:,0]+gn[:,2]*(cf[:,2]-32))<-.12*np.linalg.norm(gn,axis=1)*np.hypot(cf[:,0],cf[:,2]-32)); print('หน้าคอพับ',int(inv_.sum())); f=f[~inv_]; print('ตัดติ่งใต้คาง',int(drop.sum()))
_,p1,wd=np.unique(np.round(v*20).astype(int),axis=0,return_index=True,return_inverse=True); wd=wd.ravel(); 
from scipy import sparse; from scipy.sparse.csgraph import connected_components
F5=wd[f]; m5=_h[f[:,0]]; g5=sparse.csr_matrix((np.ones(m5.sum()*2),(np.r_[F5[m5][:,0],F5[m5][:,1]],np.r_[F5[m5][:,1],F5[m5][:,2]])),shape=(wd.max()+1,)*2); _,cl=connected_components(g5,directed=False); cc5=np.bincount(cl[F5[m5][:,0]],minlength=cl.max()+1); bad5=m5&(cc5[cl[F5[:,0]]]<60)&(v[f][:,:,1].mean(1)<1000); print('เศษ',int(bad5.sum())); f=f[~bad5]
fh_=wd[f[_h[f[:,0]]]]; ed=np.sort(np.vstack([fh_[:,:2],fh_[:,1:],fh_[:,[2,0]]]),1); eu,ec=np.unique(ed,axis=0,return_counts=True); BD=v[p1[np.unique(eu[ec==1])]]; BD=BD[(BD[:,1]<1000)&(BD[:,2]>-5)]; print('ขอบกราม',len(BD))
bi=np.unique(eu[ec==1]); pw=v[p1].copy(); bi=bi[(pw[bi][:,1]<1000)&(pw[bi][:,2]>-5)&(ell(pw[bi])<1.35)]; r_=(.88/np.maximum(ell(pw[bi]),1e-3)).clip(None,1)[:,None]; P2=pw.copy(); P2[bi,0:1]*=r_; P2[bi,2:3]=32+(P2[bi,2:3]-32)*r_; near=set(bi.tolist()); A_={}
for a,b_ in ed: A_.setdefault(a,set()).add(b_); A_.setdefault(b_,set()).add(a)
dv=P2-pw
for lv,g_ in((1,.35),(2,.12)):
    nx=set(c for a in near for c in A_.get(a,()))-near
    for c in nx: dv[c]=np.mean([dv[a] for a in A_[c] if a in near],0)*g_
    near|=nx
h_=t==5; v[h_]+=dv[wd[h_]]; BD=(pw+dv)[np.unique(eu[ec==1])]; BD=BD[(BD[:,1]<1000)&(BD[:,2]>-5)]
_t=cv2.imread('n/t.png'); vc=_t[(uv[:,1]*(X-1)).astype(int).clip(0,X-1),(uv[:,0]*(X-1)).astype(int).clip(0,X-1)].astype(float); sk5=(t==5)&(vc.sum(1)>230)&(vc[:,2]>vc[:,1]*1.12)&(vc[:,2]<vc[:,1]*2.1)
i5=np.where(sk5)[0]; tr=cKDTree(v[i5]); 
for R_ in(9,9): # เกลี่ยเหลี่ยมบนแก้ม/กราม
    dd,jj=tr.query(v[i5],k=48,distance_upper_bound=R_); ok=np.isfinite(dd); jj=np.where(ok,jj,0); n0=n[i5]; nb=n0[jj]; g_=np.exp(-(dd/R_*1.6)**2)*ok*((nb*n0[:,None]).sum(-1)>.55); m_=(nb*g_[...,None]).sum(1); n=n.copy(); n[i5]=m_/(np.linalg.norm(m_,axis=1,keepdims=True)+1e-9)
el=np.c_[v[:,0]/47**2,np.full(len(v),-.0045),(v[:,2]-32)/np.where(v[:,2]>32,34,48)**2]; el/=np.linalg.norm(el,axis=1,keepdims=True); rad=np.hypot(v[:,0],v[:,2]-32); bl=((t==0)*sm(932,952,v[:,1])*(rad<85)*.97+sk5*(1-sm(955,966,v[:,1]))*.85); bl=np.maximum(bl,sk5*(1-sm(3,14,cKDTree(BD).query(v)[0])))[:,None]; n=n*(1-bl)+el*bl; n/=np.linalg.norm(n,axis=1,keepdims=True)
ix=np.argsort(-w,1)[:,:4]; ww=np.take_along_axis(w,ix,1); ww/=ww.sum(1,keepdims=True); w8=np.floor(ww*255); w8[:,0]+=255-w8.sum(1)
VP=v*U; mx=np.abs(VP).max()*1.001; b=lambda a:base64.b64encode(a.tobytes()).decode()
geo='|'.join([b(np.round(VP/mx*32767).astype('<i2')),b(np.round(n*127).astype('i1')),b(np.round(uv*65535).clip(0,65535).astype('<u2')),b(ix.astype('u1')),b(w8.astype('u1')),b(f.astype('<u2'))])
sk=json.load(open('mh/default.mhskel')); mv=np.load('n/body.npz')['mhv']; MJ={k:mv[a].mean(0) for k,a in sk['joints'].items()}; jt={k:[round(float(x),4) for x in J[k]*U] for k in BN}
for s,S_ in(('.R','N'),('.L','F')):
    a=J['f'+S_]; e=MJ[sk['bones']['toe2-1'+s]['head']].copy(); e[1]=a[1]-.3*(e[2]-a[2]); jt['t'+S_]=[round(float(x),4) for x in e*U]
old=open(sys.argv[1] if len(sys.argv)>1 else 'n/krai_old.js').read(); dc=json.JSONDecoder(); p0=old.index('{'); h0,_=dc.raw_decode(old,p0); p1=old.index('{"fr":'); X0,e1=dc.raw_decode(old,p1); xs,_=dc.raw_decode(old,e1+1); dx=[D[0]*U,D[1]*U]
fc=h0['fc']; fc['e']=[[e[0]+dx[0],e[1]+dx[1],*e[2:]] for e in fc['e']]; fc['m']=[fc['m'][0]+dx[0],fc['m'][1]+dx[1],*fc['m'][2:]]; fc['c']+=dx[1]; fc['z']+=D[2]*U
x=dict(fr=[X0['fr'][0]+dx[0],X0['fr'][1]+dx[1],X0['fr'][2]],e=[[e[0]+dx[0],e[1]+dx[1],*e[2:]] for e in X0['e']],s=X0['s'],nc=1,h={})
tex=cv2.imread('n/t.png'); C=tex[M].astype(float); P=np.c_[uv*X,np.zeros(len(uv))].astype(np.float32); _,fi,bc=rast(P,f,X,X); ff=f[fi[M]]; tp=t[ff[:,0]]; it=lambda a:(a[ff]*bc[M]).sum(1)
pv_=(v[ff]*bc[M][...,None]).sum(1); L0=C.sum(1); z_=(tp==0)&(pv_[:,1]>640)&(pv_[:,1]<745)&(np.abs(pv_[:,0])<115); md_=np.median(L0[z_&(L0>250)]); bad=z_&(pv_[:,1]<718)&(L0<md_*.8); print('ขอบเข็มขัด',int(bad.sum()))
if bad.any():
    dd,_=cKDTree(pv_[bad][::3]).query(pv_[z_],distance_upper_bound=5); zz=np.where(z_)[0]; b2=np.zeros(len(pv_),bool); b2[zz[dd<5]]=1; gg=np.where(z_&~b2)[0][::4]; dd,jj=cKDTree(pv_[gg]).query(pv_[b2],k=40); w_=1/(dd+4)[...,None]; C[b2]=(C[gg][jj]*w_).sum(1)/w_.sum(1)
tip=(tp==5)&(pv_[:,1]>1118)&(L0>150); C[tip]=C[tip]*.35
def fill(b2,src,k=30):
    gg=np.where(src)[0][::5]; dd,jj=cKDTree(pv_[gg]).query(pv_[b2],k=k); w_=1/(dd+3)[...,None]; C[b2]=(C[gg][jj]*w_).sum(1)/w_.sum(1)
wa=(tp==0)&(np.abs(pv_[:,0])<135)&(pv_[:,1]>600)&(pv_[:,1]<709); fill(wa,(tp==0)&(np.abs(pv_[:,0])<135)&(pv_[:,1]>722)&(pv_[:,1]<738)&(C.sum(1)>300))
rat=C[:,2]/(C[:,0]+1); gr_=(tp==0)&(rat<1.6)&(C.sum(1)>230)&((np.abs(pv_[:,0])>170)&(pv_[:,1]<815)|(pv_[:,1]<560)); dg=np.zeros(len(C),bool); z0=np.where(tp==0)[0]; d_,_=cKDTree(pv_[gr_][::2]).query(pv_[z0],distance_upper_bound=4); dg[z0[d_<4]]=1; print('คราบเทา',int(gr_.sum()),int(dg.sum())); fill(dg,(tp==0)&~dg&(C.sum(1)>300))
L1=C.sum(1); y_=pv_[:,1]; k0=(tp==0)&(np.abs(pv_[:,0])<60)&(y_>905)&(y_<930); c0=np.median(C[k0],0); ao_=(v[ff][...,1]*0).sum(1); aa=(np.load('n/ao.npy')[d['vm']][ff]*bc[M]).sum(1).clip(.35,1); aa=(.8+.2*aa)*.95
rr_=np.hypot(pv_[:,0],pv_[:,2]-32); w0=(tp==0)*sm(922,946,y_)*(rr_<90); hairy=(L1<190)
w5=(tp==5)*(1-sm(956,966,y_))*(~hairy|(pv_[:,2]>30)); w5=np.maximum(w5,(tp==5)*(C[:,1]>95)*(C[:,0]<C[:,1]*.55)*(y_<985)*(pv_[:,2]<20)*1.)
ww_=np.maximum(w0,w5)[:,None]; dB=cKDTree(BD).query(pv_,distance_upper_bound=40)[0].clip(0,40)
wj=((tp==5)&~hairy)*(1-sm(3,14,dB)); ww_=np.maximum(ww_,wj[:,None]); shd=1-.3*(1-sm(0,30,dB))**1.3; shc=np.stack([shd**1.25,shd**1.1,shd],1); C=C*(1-ww_)+c0*aa[:,None]*shc*ww_
nk_=(tp==5)&(y_<992)&(pv_[:,2]<4)&(C.sum(1)>120); C[nk_]=np.array([16,17,24.]); 
# หัวเข็มขัด + ผ้าคาด จากภาพต้นแบบ
RF=cv2.imread('x3/1_t0.jpg')[:,1024:].astype(np.float32); nz=(n[ff]*bc[M][...,None]).sum(1)[:,2]; EM=np.zeros(len(C)); ED=np.zeros(len(C))
k=(tp==4)&(y_>600)&(y_<720)&(np.abs(pv_[:,0])<40)&(pv_[:,2]>60); q=pv_[k]; gx=457+(q[:,0]+27.8)/55.6*89; gy=768-(q[:,1]-641.2)/49.4*68; cc=smp(RF,gx.astype(np.float32),gy.astype(np.float32),cv2.INTER_CUBIC).clip(0,255); we=sm(.25,.6,nz[k])[:,None]; C[k]=C[k]*(1-we)+cc*we; ED[k]=((cc.sum(1)<330)*we[:,0])
k=(tp==2)&(pv_[:,2]>0); q=pv_[k]; gx=(512+q[:,0]*1.5).astype(np.float32); dxs=np.abs(gx-512); gy=(772+dxs*.12-(q[:,1]-641)/50*70).astype(np.float32); cc=smp(RF,gx,gy,cv2.INTER_CUBIC).clip(0,255); red_=(cc[:,2]>cc[:,1]*1.7)&(cc[:,2]>38)&(np.abs(gx-501)>50)&(dxs<172); we=red_*sm(.2,.6,nz[k]); we=we[:,None]; C[k]=C[k]*(1-we)+cc*we*1.1
for s,S_ in(('.R','N'),('.L','F')):
    p=lambda k:MJ[sk['bones'][k+s]['head']]; q=lambda k:MJ[sk['bones'][k+s]['tail']]; L=np.linalg.norm(p('finger3-1')-p('wrist'))+sum(np.linalg.norm(q(f'finger3-{i}')-p(f'finger3-{i}')) for i in(1,2,3)); y=it(v[:,1]); xx=it(v[:,0]); k=(tp==0)&(np.abs(y-J['e'+S_][1])<70)&(xx*(-1 if S_=='N' else 1)>200); c=np.median(C[k],0); x['h'][S_]=dict(s=round(float(L*U/.188*1.04),3),r=[.03,.03],o=[0,0],c=[round(float(z)/255,3) for z in c[::-1]]); print(S_,x['h'][S_],'แขน',np.linalg.norm(J['e'+S_]-J['h'+S_])*U)
rd=lambda o:json.loads(json.dumps(o),parse_float=lambda z:round(float(z),4))
# หน้ากากวัสดุ
lu=C.sum(1); sat=(C.max(1)-C.min(1))/(C.max(1)+1); hd=tp==5; red=(C[:,2]>C[:,1]*2.1)&(C[:,2]>70); skc=(lu>230)&(C[:,2]>C[:,1]*1.15)&~red
hair=hd*np.clip((210-lu)/80,0,1)*~red; gold=(tp==4)*1.; em=(tp==1)*np.clip((C[:,2]-120)/50,0,1)*(sat>.35); gold=gold*(1-ED); gold=np.maximum(gold,em*.7); skin=((tp==0)*np.clip((lu-170)/90,0,1)+hd*skc).clip(0,1)
ao=np.load('n/ao.npy')[d['vm']]; full=np.zeros((X,X,3),np.float32); g=None
def web(a,sz,q,fl):
    global g
    full[:]=0; full[M]=a; g=bleed(full,M) if g is None else g; o=full[g[...,0],g[...,1]]; o=cv2.resize(o,(sz,sz),interpolation=cv2.INTER_AREA).clip(0,255).astype(np.uint8); return 'data:image/webp;base64,'+b(cv2.imencode('.webp',o,[cv2.IMWRITE_WEBP_QUALITY,q])[1])
A=it(ao).clip(0,1); A=(A*(1-ww_[:,0])+.93*ww_[:,0]); A[wa]=np.maximum(A[wa],.9); A=(A*.75+.25)*255; T=web(C,2560,90,0); N_=web(np.stack([A,A*0+128,A*0+128],1),1024,80,0); K_=web(np.stack([hair,gold,skin],1)*255,1024,80,0); xs[0]=N_; xs[1]=K_
FI=cv2.imread('face2/1_f.png'); xs[2]='data:image/webp;base64,'+b(cv2.imencode('.webp',FI[100:924,100:924],[cv2.IMWRITE_WEBP_QUALITY,90])[1]); fm=cv2.imread('face2/1_m.png',0); xs[3]='data:image/webp;base64,'+b(cv2.imencode('.webp',cv2.merge([fm]*3)[100:924,100:924][::4,::4],[cv2.IMWRITE_WEBP_QUALITY,85])[1])

import re as _r
def tex_red():
    k=np.where((tp==2)&(pv_[:,2]<-20)&(np.abs(pv_[:,0])<70))[0]; m=k[len(k)//2]; ys,xs_=np.where(M); return np.array([(xs_[m]+.5)/X,(ys[m]+.5)/X])
ru=tex_red(); CH=[]; Vx,Nx,Wx,Fx=[],[],[],[]; nb0=19; W_=np.hstack([w,np.zeros((len(v),40))]); bo=[nb0]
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
vm5=wd; fh_=f[_h[f[:,0]]]; e3=np.vstack([fh_[:,:2],fh_[:,1:],fh_[:,[2,0]]]); ks=np.sort(vm5[e3],1); _,iu,ct=np.unique(ks,axis=0,return_index=True,return_counts=True); be=e3[iu[ct==1]]; be=be[(v[be][:,:,1].max(1)<1000)&(v[be][:,:,2].min(1)>-5)]
ub=np.unique(be); lk={a:i for i,a in enumerate(ub)}; o0=v[ub]; ins=o0.copy(); r_=(.8/np.maximum(ell(o0),1e-3))[:,None]; ins[:,[0]]*=r_; ins[:,[2]]=32+(o0[:,[2]]-32)*r_; ins[:,1]+=3; B0=len(v); rows=[o0*(1-a)+ins*a+np.array([0,-1.2*np.sin(a*np.pi),0]) for a in(0,.33,.66,1)]
Vx.append(np.vstack(rows)); nn_=n[ub]; dn=np.array([0,-1.,0]); Nx.append(np.vstack([(lambda q:q/np.linalg.norm(q,axis=1,keepdims=True))(nn_*(1-a*.6)+dn*a*.6) for a in(0,.33,.66,1)])); Wx.append(np.vstack([W_[ub]]*4)); m_=len(ub); Fx.append(np.array([t3 for a,b_ in be for r in range(3) for p,q in[(B0+r*m_+lk[a],B0+r*m_+lk[b_])] for t3 in([p,p+m_,q],[q,p+m_,q+m_])])); UVS=np.vstack([uv[ub]]*4); print('ใต้กราม',m_)
ribbon(0,[(52,662,97),(60,628,86),(68,596,78),(76,564,72)],12,15,1.6,1,6)
ribbon(0,[(46,660,96),(46,634,87),(49,608,79)],10,12,1.6,1,6)
blob(np.array([49,667,99]),(11,12,7),0)
bs=v[t==2]; cz=(bs[:,2].min()+bs[:,2].max())/2; a_=np.linspace(0,2*np.pi,49)[:-1]; ra=(bs[:,0].max()-bs[:,0].min())/2-5; rb_=(bs[:,2].max()-bs[:,2].min())/2-5; B0=sum(map(len,Vx))+len(v); rg=[np.c_[np.cos(a_)*ra*q,np.full(48,yy),cz+np.sin(a_)*rb_*q] for q,yy in((1,686),(.8,682),(.05,680))]; Vx.append(np.vstack(rg)); Nx.append(np.tile([0,.94,.34],(144,1))); wd_=np.zeros((144,W_.shape[1])); wd_[:,0]=1; Wx.append(wd_); Fx.append(np.array([z for r in(0,1) for j_ in range(48) for z in([B0+r*48+j_,B0+r*48+48+j_,B0+r*48+(j_+1)%48],[B0+r*48+(j_+1)%48,B0+r*48+48+j_,B0+r*48+48+(j_+1)%48])]))
kn=v[(t==5)]; kn=kn[kn[:,1]>1000]; bz=kn[kn[:,2]<kn[:,2].min()+14].mean(0); print('ปมหลังหัว',bz)
for sx in(-1,1): ribbon(4,[bz+[sx*5,-8,4],bz+[sx*14,-62,-6],bz+[sx*22,-124,-12],bz+[sx*30,-186,-16]],5,9,1.1,0,6)
Va=np.vstack([v]+Vx); Na=np.vstack([n]+Nx); Wa=np.vstack([W_]+Wx)[:,:bo[0]]; Fa=np.vstack([f]+Fx); uva=np.vstack([uv,UVS,np.tile(ru,(len(Va)-len(v)-len(UVS),1))]); g_=np.cross(Va[Fa[:,1]]-Va[Fa[:,0]],Va[Fa[:,2]]-Va[Fa[:,0]]); fl=((g_*Na[Fa].sum(1)).sum(1)<0)&(Fa[:,0]>=len(v)); Fa[fl]=Fa[fl][:,::-1]; us=np.unique(Fa); mp=np.zeros(len(Va),int); mp[us]=np.arange(len(us)); Va,Na,Wa,uva,Fa=Va[us],Na[us],Wa[us],uva[us],mp[Fa]
ix=np.argsort(-Wa,1)[:,:4]; ww=np.take_along_axis(Wa,ix,1); ww/=ww.sum(1,keepdims=True); w8=np.floor(ww*255); w8[:,0]+=255-w8.sum(1); VP=Va*U; mx=np.abs(VP).max()*1.001
geo='|'.join([b(np.round(VP/mx*32767).astype('<i2')),b(np.round(Na*127).clip(-127,127).astype('i1')),b(np.round(uva*65535).clip(0,65535).astype('<u2')),b(ix.astype('u1')),b(w8.astype('u1')),b(Fa.astype('<u2'))]); v,f=Va,Fa
js=f'hero3("krai",{json.dumps(rd(dict(n=len(v),f=len(f),m=round(float(mx),6),j=jt,c=CH,fc=fc,h=float(VP[:,1].max()))),separators=(",",":"))},"{geo}","{T}",{json.dumps(rd(x),separators=(",",":"))},{json.dumps(xs)});\n'
open('../gt/heroes/krai.js','w').write(js); print(len(v),len(f),len(js)//1024,'KB')
