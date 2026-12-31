# ชุดเครื่องมือตัวละครแบบฟิกเกอร์: ลงสีจากภาพชีต 3 มุม + ผูกกระดูก + ออกไฟล์เกม
import sys,json,base64;sys.path.insert(0,'.');sys.path.insert(0,'../rm')
import numpy as np,cv2,trimesh,xatlas,fast_simplification
from scipy import sparse;from scipy.spatial import cKDTree,Delaunay
from scipy.sparse.csgraph import connected_components as CC
from b3 import rot,rast,tau
BN=['hips','sp','ch','nk','hd','cN','aN','eN','hN','cF','aF','eF','hF','lN','kN','fN','lF','kF','fF'];BI={b:i for i,b in enumerate(BN)}
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1))
nz=lambda a:a/np.maximum(1e-9,np.linalg.norm(a,axis=-1,keepdims=True))
def comp(F,n):
    _,l=CC(sparse.csr_matrix((np.ones(len(F)*2,np.int8),(np.r_[F[:,0],F[:,1]],np.r_[F[:,1],F[:,2]])),shape=(n,n)),directed=False);return l
def clean(V,F,mn=200):
    l=comp(F,len(V));c=np.bincount(l);F=F[c[l[F[:,0]]]>mn];u=np.zeros(len(V),bool);u[F]=1;r=np.cumsum(u)-1;return V[u],r[F]
def weld(V,F):
    m=trimesh.Trimesh(V,F,process=True);return np.array(m.vertices),np.array(m.faces)
def simp(V,F,n):
    v,f=fast_simplification.simplify(V.astype(np.float32),F.astype(np.int32),target_reduction=max(0,1-n/len(F)));return weld(v,f)
def holes(V,F,sml=14): # ปิดรูด้วยวงแหวนหดเข้าหาจุดกลาง
    E=np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);n=len(V);h=set((E[:,0].astype(np.int64)*n+E[:,1]).tolist());nx={int(a):int(b) for a,b in E if int(b)*n+int(a) not in h};V=list(V);G=[]
    while nx:
        a,b=nx.popitem();L=[a]
        while b!=a and b in nx:L.append(b);b=nx.pop(b)
        if len(L)<3:continue
        P=np.array([V[k] for k in L]);
        for _ in range(sml if len(L)>12 else 0):P=.5*P+.25*(np.roll(P,1,0)+np.roll(P,-1,0))
        for k_,p_ in zip(L,P):V[k_]=p_
        c=P.mean(0);R=max(1,int(np.linalg.norm(P-c,axis=1).mean()/1.5));cur=L
        for t in range(1,R):
            new=[]
            for p in P:new.append(len(V));V.append(p+(c-p)*t/R)
            m=len(L)
            for k in range(m):a_,b_,c_,d_=cur[k],cur[(k+1)%m],new[k],new[(k+1)%m];G+=[(b_,a_,c_),(b_,c_,d_)]
            cur=new
        k0=len(V);V.append(c);G+=[(cur[(k+1)%len(cur)],cur[k],k0) for k in range(len(cur))]
    return np.array(V),np.vstack([F,np.array(G,int).reshape(-1,3)])
def smooth(V,F,w,it=20,l=.5):
    n=len(V);r=np.r_[F[:,0],F[:,1],F[:,2]];c=np.r_[F[:,1],F[:,2],F[:,0]];A=sparse.csr_matrix((np.ones(len(r)*2),(np.r_[r,c],np.r_[c,r])),shape=(n,n));A.data[:]=1;A=sparse.diags(1/np.maximum(1,np.asarray(A.sum(1)).ravel()))@A;V=V.copy()
    for _ in range(it):V+=(l*w)[:,None]*(A@V-V)
    return V
def sheet(poly,zf,step=3.,th=1.8): # แผ่นผ้าจากเส้นขอบ (x,y) + ความลึก zf
    P=np.array(poly,float);Q=[]
    for a,b in zip(P,np.roll(P,-1,0)):n=max(1,int(np.linalg.norm(b-a)/step));Q+=[a+(b-a)*t/n for t in range(n)]
    Q=np.array(Q)
    for _ in range(2):Q=Q*.5+(np.roll(Q,1,0)+np.roll(Q,-1,0))*.25
    lo,hi=Q.min(0),Q.max(0);g=np.stack(np.meshgrid(np.arange(lo[0],hi[0],step),np.arange(lo[1],hi[1],step)),-1).reshape(-1,2);c=(Q*16).astype(np.int32).reshape(-1,1,2);ins=np.array([cv2.pointPolygonTest(c,(float(a*16),float(b*16)),True)/16 for a,b in g]);p=np.vstack([Q,g[ins>step*.6]]);t=Delaunay(p).simplices;ce=p[t].mean(1);t=t[[cv2.pointPolygonTest(c,(float(a*16),float(b*16)),False)>0 for a,b in ce]]
    e1=p[t[:,1]]-p[t[:,0]];e2=p[t[:,2]]-p[t[:,0]];s=(e1[:,0]*e2[:,1]-e1[:,1]*e2[:,0])<0;t[s]=t[s][:,::-1];n=len(p);m=len(Q);z=zf(p)
    V=np.vstack([np.c_[p,z+th/2],np.c_[p,z-th/2]]);i=np.arange(m);j=(i+1)%m;F=np.vstack([t,t[:,::-1]+n,np.c_[i,i+n,j],np.c_[j,i+n,j+n]]);side=np.r_[np.zeros(n),np.ones(n)];return V,F,p,side
def himg(im): # ลายทองบนผ้า → ความนูน 0..1 (ขอบมน) + เงาตกบนผ้า
    f=cv2.GaussianBlur(im,(0,0),1.).astype(np.float32);b,g,r=f[...,0],f[...,1],f[...,2];M=((r>b*1.45)&(g>b*1.12)&(g>r*.45)&(r>110)).astype(np.uint8);d=cv2.distanceTransform(cv2.copyMakeBorder(M,0,0,0,0,cv2.BORDER_REPLICATE),cv2.DIST_L2,5);R=15.;h=np.sqrt(np.clip(1-(1-np.clip(d/R,0,1))**2,0,1))
    dk=np.clip((215-r)/70,0,1)*M;h=h-.45*cv2.GaussianBlur(dk.astype(np.float32),(0,0),2.);return cv2.GaussianBlur(h.astype(np.float32),(0,0),1.6),M
def embed(im): # เงาตกใต้ลาย + ไล่สว่างบนลาย
    h,M=himg(im);sh=cv2.GaussianBlur(np.roll(M,(9,5),(0,1)).astype(np.float32),(0,0),7);gy=cv2.Sobel(cv2.GaussianBlur(h,(0,0),2.),cv2.CV_32F,0,1,ksize=3)+.6*cv2.Sobel(cv2.GaussianBlur(h,(0,0),2.),cv2.CV_32F,1,0,ksize=3)
    k=np.where(M>0,1+np.clip(gy*.55,-.30,.22),1-.42*sh);return (im*k[...,None]).clip(0,255).astype(np.uint8),h
class Fig:
    def __init__(s,views,S):s.vw=views;s.S=S;s.P=[]
    def add(s,name,V,F,W,**k): # ลดสามเหลี่ยมชิ้นที่ไม่ใช่ใบหน้า (รายละเอียดอยู่ในภาพนูนแล้ว) ให้เบาบนมือถือ
        n=len(V);per={q for q,x in k.items() if isinstance(x,np.ndarray) and x.ndim and len(x)==n}
        if len(F)>900 and per<={'col'} and 'src' not in k and not name.startswith(('face','hair','mnface','eye','lid','lip','mouth','tong','teeth')):
            from scipy.spatial import cKDTree
            v,f=simp(np.asarray(V,float).copy(),np.asarray(F).copy(),int(len(F)*(.62 if name=='hair' or name[:3] in('leg','bod') else .55)))
            d,i=cKDTree(V).query(v,3);q=1/(d+1e-6);q/=q.sum(1,keepdims=True);W=(np.asarray(W)[i]*q[...,None]).sum(1)
            if 'col' in per:k['col']=(k['col'][i]*q[...,None]).sum(1)
            V,F=v,f
        s.P.append(dict(n=name,V=V,F=F,W=W,**k))
    def px(s,k,p): # จุด 3 มิติ → พิกเซลภาพขยายของมุม k
        I=s.vw[k];q=p@rot(I['g']).T;return np.c_[(q[:,0]+I['cx']-I['x0'])*s.S,(I['fy']-q[:,1]-I['y0'])*s.S,q[:,2]*s.S]
    def bake(s,X=2048):
        v=np.vstack([p['V'] for p in s.P]);off=np.cumsum([0]+[len(p['V']) for p in s.P]);f=np.vstack([p['F']+o for p,o in zip(s.P,off)]).astype(np.int64);n=np.zeros_like(v);fn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]])
        for k in range(3):np.add.at(n,f[:,k],fn)
        n=nz(n);pid=np.concatenate([np.full(len(p['V']),i) for i,p in enumerate(s.P)]);w=np.vstack([p['W'] for p in s.P]);nb=max(p['W'].shape[1] for p in s.P)
        wt=np.ones(len(v))
        at=xatlas.Atlas();sc=np.concatenate([np.full(len(p['V']),p.get('uvs',1.)) for p in s.P]);at.add_mesh((v*sc[:,None]).astype(np.float32),f.astype(np.uint32),n.astype(np.float32));co=xatlas.ChartOptions();co.max_iterations=2;co.normal_deviation_weight=1.6;po=xatlas.PackOptions();po.resolution=X;po.padding=5;po.bilinear=True;at.generate(co,po);vm,f2,uv=at[0];print('uv',len(v),'→',len(vm),'charts',at.chart_count if hasattr(at,'chart_count') else '','util',at.utilization)
        v,n,pid,w=v[vm],n[vm],pid[vm],w[vm];f2=f2.astype(np.int64);P2=np.c_[uv*X,np.zeros(len(uv))].astype(np.float32);_,fi,bc=rast(P2,f2.astype(np.int32),X,X);M=fi>=0;ff=f2[fi[M]];B=bc[M];it=lambda a:(a[ff]*(B[...,None] if a.ndim>1 else B)).sum(1);p=it(v);nn=nz(it(n));tp=pid[ff[:,0]];C=np.zeros((len(p),3),np.float32);DN=np.zeros(len(p))
        ex={k:np.zeros(len(vm)) for k in()}
        Z={}
        for k,I in s.vw.items(): # แผนที่ความลึก + ขอบบังกัน
            h,ww=I['im'].shape[:2];q=s.px(k,v);z,fz,_=rast(q.astype(np.float32),f2.astype(np.int32),ww,h);z=np.where(fz>=0,z,-1e5).astype(np.float32);Z[k]=(z,cv2.dilate(np.where(z<-9e4,-1e5,z),np.ones((7,7))))
        def smp(im,x,y,i=cv2.INTER_LINEAR):
            n_=len(x);R=8192;H=-(-n_//R);x=np.resize(np.r_[x,np.zeros(H*R-n_)],(H,R)).astype(np.float32);y=np.resize(np.r_[y,np.zeros(H*R-n_)],(H,R)).astype(np.float32);return cv2.remap(im,x,y,i,borderMode=cv2.BORDER_REPLICATE).reshape(H*R,-1)[:n_]
        auto=np.array(['src' not in q and 'col' not in q for q in s.P])[tp]
        N=np.zeros((len(p),3))
        for k,I in s.vw.items():
            for mir in(0,1):
                if mir and not I.get('mir'):continue
                pp=p*[1-2*mir,1,1];nr=nn*[1-2*mir,1,1];q=s.px(k,pp);d=(nr@rot(I['g']).T)[:,2];zz,zd=Z[k] 
                if mir: # เงาบังของด้านกระจก คิดจากโมเดลกลับด้าน
                    if 'mz' not in I:
                        h,ww=I['im'].shape[:2];q2=s.px(k,v*[-1,1,1]);z2,fz,_=rast(q2.astype(np.float32),f2[:,::-1].astype(np.int32),ww,h);z2=np.where(fz>=0,z2,-1e5).astype(np.float32);I['mz']=(z2,cv2.dilate(z2,np.ones((7,7))))
                    zz,zd=I['mz']
                x_,y_=q[:,0],q[:,1];vis=1-sm(3*s.S,5*s.S,smp(zd,x_,y_,cv2.INTER_NEAREST)[:,0]-q[:,2]);vis*=smp(I['al'],x_,y_)[:,0];wv=np.clip(d-.12,0,1)**3*vis*I.get('w',1.)
                if I.get('wf') is not None:wv=wv*I['wf'](pp,mir,tp)
                cl=smp(I['im'],x_,y_,cv2.INTER_CUBIC);wv=np.where(auto,wv,0);C+=cl*wv[:,None];DN+=wv
        ok=DN>.02;C[ok]/=DN[ok][:,None];HT=np.zeros(len(p),np.float32);BU=1.66/220
        e1,e2=v[f2[:,1]]-v[f2[:,0]],v[f2[:,2]]-v[f2[:,0]];a3=np.linalg.norm(np.cross(e1,e2),axis=1);q1,q2=uv[f2[:,1]]-uv[f2[:,0]],uv[f2[:,2]]-uv[f2[:,0]];a2=np.abs(q1[:,0]*q2[:,1]-q1[:,1]*q2[:,0])*X*X
        def nob(k,q):
            c=C[k];m=(c[:,0]>c[:,1]*q['nb'])&(c[:,0]>c[:,2]*q['nb'])&(c.max(1)>45)|(DN[k]<q.get('dn',0))
            if 'nbm' in q:m&=pv(q['nbm'])>.5
            ok[k[m]]=False
        for j,q in enumerate(s.P):
            k=np.where(tp==j)[0]
            dens=np.sqrt(a2[pid[f2[:,0]]==j].sum()/max(1e-9,a3[pid[f2[:,0]]==j].sum()))/BU # เท็กเซลต่อเมตร
            pv=lambda a:(lambda t:(t[ff[k]]*B[k]).sum(1))(np.r_[np.zeros(off[j]),a,np.zeros(off[-1]-off[j+1])][vm])
            if 'skin' in q: # มือ: ทิ้งสีที่ไม่ใช่ผิว
                h=pv(q['skin'])>.5;c=C[k];ok[k[h&((c[:,2]>c[:,1]*1.0)|(c[:,1]<c[:,0]*1.18))]]=False
            if 'nb' in q and 'src' not in q:nob(k,q)
            if 'col' in q:C[k]=np.asarray(q['col'],np.float32) if np.ndim(q['col'])==1 else (lambda A:(A[ff[k]-0]*B[k][...,None]).sum(1))(np.vstack([np.zeros((off[j],3)),q['col'],np.zeros((off[-1]-off[j+1],3))])[vm])
            elif 'src' in q:
                A=np.zeros((off[-1],2));A[off[j]:off[j+1]]=q['src'][1];A=A[vm];xy=(A[ff[k]]*B[k][...,None]).sum(1);i2,h2=embed(q['src'][0]) if q.get('emb') else (q['src'][0],None);C[k]=smp(i2,xy[:,0],xy[:,1],cv2.INTER_CUBIC)
                if h2 is not None:HT[k]=smp(h2,xy[:,0],xy[:,1])[:,0]*q['emb']*dens
                if 'tint' in q:
                    t=np.zeros((off[-1],1));t[off[j]:off[j+1],0]=q['tint'][0];t=t[vm];t=(t[ff[k]]*B[k][...,None]).sum(1);C[k]=C[k]*(1-t)+np.asarray(q['tint'][1],np.float32)*t
                if 'nb' in q:ok[k]=True;DN[k]=1;nob(k,q)
            if 'col' not in q and ('src' not in q or 'nb' in q): # เติมส่วนที่ไม่มีมุมไหนเห็น จากผิวใกล้สุดในชิ้นเดียวกัน
                b=k[~ok[k]];g=k[ok[k]][::7]
                if len(b):
                    gr=np.zeros(len(p));gr[k]=pv(q['grp'])*40 if 'grp' in q else 0;sc=np.array(q.get('fs',(1,1,1)));t=cKDTree(np.c_[p[g]*sc,nn[g]*4,gr[g]]);d_,i_=t.query(np.c_[p[b]*sc,nn[b]*4,gr[b]],k=12,workers=4);wq=1/(d_+1.)**2;C[b]=(C[g][i_]*wq[...,None]).sum(1)/wq.sum(1)[:,None];print(q['n'],'เติม %.1f%%'%(100*len(b)/len(k)))
            if 'src2' in q: # แขนหลัก: ด้านที่หันหนีกล้องใช้ภาพหน้าแบบหดเข้าแกนแขน
                w2=(pv(q['src2'][2])>.5)*sm(.62,.3,nn[k][:,2]);xy=np.c_[pv(q['src2'][1][:,0]),pv(q['src2'][1][:,1])];c2=smp(q['src2'][0],xy[:,0],xy[:,1],cv2.INTER_CUBIC);b_=(c2[:,0]>c2[:,1]*.9)&(c2[:,0]>c2[:,2]*.9)&(c2.max(1)>45);w2=w2*(1-b_*1.);C[k]=C[k]*(1-w2[:,None])+c2*w2[:,None]
            if 'post' in q:
                c0=C[k].copy();C[k]=q['post'](p[k],nn[k],C[k])
                if 'col' in q:g0=(c0[:,2]>c0[:,0]*1.55)&(c0[:,1]>c0[:,0]*1.15)&(c0[:,2]>c0[:,1]);HT[k]+=g0*np.clip(C[k].sum(1)/np.maximum(c0.sum(1),1)-1,-.55,.30)*q.get('dep',.0075)*dens
            if 'ht' in q:HT[k]+=q['ht'](p[k])*dens
            if 'ovr' in q:m,cc=q['ovr'](p[k],nn[k]);C[k]=C[k]*(1-m[:,None])+np.asarray(cc,np.float32)*m[:,None]
        s.v,s.f,s.uv,s.nm,s.w,s.pid=v,f2,uv,n,w,pid;T=np.zeros((X,X,3),np.float32);T[M]=C.clip(0,255);m8=(~M).astype(np.uint8);_,lab=cv2.distanceTransformWithLabels(m8,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);yy,xx=np.where(M);L=np.zeros((lab.max()+1,2),int);L[lab[yy,xx]]=np.c_[yy,xx];G=L[lab];T=T[G[...,0],G[...,1]];h=np.zeros((X,X),np.float32);h[M]=HT;h=cv2.GaussianBlur(h[G[...,0],G[...,1]],(0,0),.9);cv=h-cv2.GaussianBlur(h,(0,0),4.);T=T*(1+np.clip(cv*.085,-.32,.16))[...,None];s.H=np.clip(128+h*12,0,255).astype(np.uint8);s.T=T.clip(0,255).astype(np.uint8);return s
    def show(s,fn,gs=(0,-45,-90,180,135,90),Sz=900,box=None):
        R=[];X=s.T.shape[0]
        for g in gs:
            q=s.v@rot(g).T;lo,hi=(s.v.min(0),s.v.max(0)) if box is None else box;z=Sz*.96/(hi[1]-lo[1]);W=int(Sz*.62);P=np.c_[q[:,0]*z+W/2,Sz-Sz*.02-(q[:,1]-lo[1])*z,q[:,2]*z].astype(np.float32);Zb,fi,bc=rast(P,s.f.astype(np.int32),W,Sz);m=fi>=0;ff=s.f[fi[m]];u=(s.uv[ff]*bc[m][...,None]).sum(1)*X;c=s.T[u[:,1].astype(int).clip(0,X-1),u[:,0].astype(int).clip(0,X-1)].astype(float);nn=nz((s.nm[ff]*bc[m][...,None]).sum(1)@rot(g).T);o=np.full((Sz,W,3),70,np.uint8);o[m]=(c*(.62+.42*np.clip(nn@nz(np.array([-.4,.6,.7])),0,1))[:,None]).clip(0,255);R.append(o)
        cv2.imwrite(fn,np.hstack(R))

    def save(s,id_,U,face,q=90,sz=2048,extra=None):
        v=s.v*U;w=s.w;ix=np.argsort(-w,1)[:,:4];ww=np.take_along_axis(w,ix,1);ww/=ww.sum(1,keepdims=True);w8=np.floor(ww*255);w8[:,0]+=255-w8.sum(1);mx=np.abs(v).max()*1.001;b=lambda a:base64.b64encode(a.tobytes()).decode()
        geo='|'.join([b(np.round(v/mx*32767).astype('<i2')),b(np.round(s.nm*127).clip(-127,127).astype('i1')),b(np.round(s.uv*65535).clip(0,65535).astype('<u2')),b(ix.astype('u1')),b(w8.astype('u1')),b(s.f.astype('<u2' if len(v)<65536 else '<u4'))])
        r=lambda o:json.loads(json.dumps(o,default=float),parse_float=lambda z:round(float(z),4));CH=[[a,[[float(z)*U for z in q_] for q_ in p]]+[0,sd,hw*U] for a,p,sd,hw in s.CH];T=cv2.resize(s.T,(sz,sz),interpolation=cv2.INTER_AREA) if sz!=s.T.shape[0] else s.T
        img='data:image/webp;base64,'+base64.b64encode(cv2.imencode('.webp',T,[cv2.IMWRITE_WEBP_QUALITY,q])[1].tobytes()).decode();d=dict(n=len(v),f=len(s.f),m=round(float(mx),6),j={k:[float(z)*U for z in q_] for k,q_ in s.J.items()},c=CH,fc=face,h=float(v[:,1].max()),fig=1,**({'bm':'data:image/webp;base64,'+base64.b64encode(cv2.imencode('.webp',s.H,[cv2.IMWRITE_WEBP_QUALITY,86])[1].tobytes()).decode()} if getattr(s,'H',None) is not None and s.H.std()>.5 else {}),**(extra or {}))
        o='hero3("%s",%s,"%s","%s",null,null);\n'%(id_+'2',json.dumps(r(d),separators=(',',':')),geo,img);open(f'../gt/heroes2/{id_}.js','w').write(o);print(id_,len(v),len(s.f),len(o)//1024,'KB')
def wpack(V,F,UV,T,ex):
    m=trimesh.Trimesh(V,F,process=False);n=np.array(m.vertex_normals);mx=np.abs(V).max()*1.001;b=lambda a:base64.b64encode(a.tobytes()).decode();r=lambda q:[round(float(z),4) for z in q]
    return dict(m=float(mx),geo='|'.join([b(np.round(V/mx*32767).astype('<i2')),b(np.round(n*127).astype('i1')),b(np.round(np.clip(UV,0,1)*65535).astype('<u2')),b(F.astype('<u2'))]),tex='data:image/webp;base64,'+base64.b64encode(cv2.imencode('.webp',T,[cv2.IMWRITE_WEBP_QUALITY,90])[1].tobytes()).decode(),**ex)
def bleed(I,M):
    _,lab=cv2.distanceTransformWithLabels((~M).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);yy,xx=np.where(M);L=np.zeros((lab.max()+1,2),int);L[lab[yy,xx]]=np.c_[yy,xx];G=L[lab];return I[G[...,0],G[...,1]]
def relief(fn,crop,grip,a,b,ln,thr=(95,14),R=26,step=7,flip=False,dep=.8): # ภาพอาวุธ → นูน 2 ด้าน; grip,a(บน),b(ล่าง) พิกเซลชีต; ln ความยาว a-b (เมตร)
    I=cv2.imread(fn);S=4;q=lambda p:(np.array(p,float)-crop)*S;mx=I.max(2);I_=I.astype(int);M=((mx>thr[0]) if thr[0]>=0 else ~((I_[...,0]-I_[...,2]>18)&(I_[...,0]-I_[...,1]>14))&(mx>78)).astype(np.uint8);M=cv2.morphologyEx(M,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(thr[1],)*2));M=cv2.morphologyEx(M,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(21,21)))
    n,l,st,_=cv2.connectedComponentsWithStats(M);M=l==1+st[1:,4].argmax();from scipy.ndimage import binary_fill_holes,label
    h=binary_fill_holes(M)&~M;L,nn=label(h);c=np.bincount(L.ravel());M|=h&(c[L]<1500)
    D=cv2.GaussianBlur(cv2.distanceTransform(M.astype(np.uint8),cv2.DIST_L2,5),(0,0),2);H=R*np.sqrt(np.clip(1-(1-np.clip(D/R,0,1))**2,0,1))*dep
    cs,_=cv2.findContours(M.astype(np.uint8),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE);B=[]
    for c in cs:
        c=c[:,0].astype(float)
        if len(c)<40:continue
        k=np.arange(len(c));c=np.stack([np.convolve(np.r_[c[-4:,i],c[:,i],c[:4,i]],np.ones(9)/9,'valid') for i in(0,1)],1);B.append(c[::step])
    B=np.vstack(B);hh,ww=M.shape;g=np.stack(np.meshgrid(np.arange(0,ww,step),np.arange(0,hh,step*.87)),-1).astype(float);g[1::2,:,0]+=step/2;g=g.reshape(-1,2);g=g[(g[:,0]<ww-1)&(g[:,1]<hh-1)];g=g[D[g[:,1].astype(int),g[:,0].astype(int)]>step*.55];p=np.vstack([B,g]);t=Delaunay(p).simplices;ce=p[t].mean(1).astype(int);t=t[M[ce[:,1].clip(0,hh-1),ce[:,0].clip(0,ww-1)]]
    e1=p[t[:,1]]-p[t[:,0]];e2=p[t[:,2]]-p[t[:,0]];s=(e1[:,0]*e2[:,1]-e1[:,1]*e2[:,0])>0;t[s]=t[s][:,::-1];nb=len(B);N=len(p);z=H[p[:,1].astype(int).clip(0,hh-1),p[:,0].astype(int).clip(0,ww-1)];z[:nb]=0
    A_,B_,G_=q(a),q(b),q(grip);U=ln/np.linalg.norm(A_-B_);dz=(A_-B_)/np.linalg.norm(A_-B_);dy=np.array([-dz[1],dz[0]]) # ขวาของแกน
    r=p-G_;Z=r@dz*U;Y=r@dy*U*(-1 if flip else 1);bk=np.arange(N);bk[nb:]=np.arange(N-nb)+N;V=np.vstack([np.c_[z*U,Y,Z],np.c_[-z[nb:]*U,Y[nb:],Z[nb:]]]);F=np.vstack([t,bk[t][:,::-1]]);UV=p/[ww,hh];UV=np.vstack([UV,UV[nb:]])
    x=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);s=(x[:len(t),0].sum()<0);F=F[:,::-1] if s else F
    f=512/max(hh,ww)*(2 if max(hh,ww)>600 else 1);T=cv2.resize(bleed(I,cv2.erode(M.astype(np.uint8),np.ones((5,5)))>0),None,fx=min(1,f),fy=min(1,f),interpolation=cv2.INTER_AREA);sy=float(((A_-G_)@dy)*U*(-1 if flip else 1));return V,F,UV,T,dict(s=[round(sy,4),round(float((A_-G_)@dz*U),4),round(float((B_-G_)@dz*U),4)])
