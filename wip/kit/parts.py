# ชิ้นเสื้อผ้า/ผม + ลงสี + ส่งออก
from kit import *; import xatlas,trimesh,subprocess,base64,fast_simplification as fs; from fexp_cc import cc
from tx import bleed
def grid(nr,n_,flip=False,wrap=True): # หน้าของท่อ nr วง วงละ n_
    I=np.arange(nr*n_).reshape(nr,n_);J=np.roll(I,-1,1) if wrap else I[:,1:];I0=I if wrap else I[:,:-1];a,b,c,d=I0[:-1],J[:-1],I0[1:],J[1:];F=np.vstack([np.c_[a.ravel(),b.ravel(),c.ravel()],np.c_[b.ravel(),d.ravel(),c.ravel()]]);return F[:,::-1] if flip else F
def orient(v,f,c): # ให้หน้าออกจากแกน c (จุดต่อหน้า)
    g=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);bad=(g*(v[f].mean(1)-c)).sum(1)<0;f=f.copy();f[bad]=f[bad][:,::-1];return f
class Fig(Kit):
    def add(s,n,v,f,w,src=None,z='cloth',base=(120,120,120),nrm=None,d=1.,im=None,ao=.3,gain=None,uvfix=None):
        W=np.zeros((len(v),19+s.nc)) if w.shape[1]<19+s.nc else w
        if w.shape[1]<19+s.nc:W[:,:w.shape[1]]=w
        s.P.append(dict(n=n,v=np.asarray(v,float),f=np.asarray(f),w=W,src=src or {},z=z,base=np.array(base,np.float32),nrm=nrm,d=d,im=im or {},ao=ao,gain=gain));return s.P[-1]
    nc=0;CH=None
    def wb(s,b,n):w=np.zeros((n,19));w[:,BI[b]]=1;return w
    # ---- หน้ากากภาพ
    def poly(s,k,pts,blur=0):
        a=np.zeros(s.al[k].shape,np.uint8)
        for p in (pts if isinstance(pts[0][0],(list,tuple)) else [pts]):cv2.fillPoly(a,[np.round(np.array(p,float)*s.S*8).astype(np.int32)],1,shift=3)
        return GF(a.astype(np.float32),blur*s.S) if blur else a.astype(np.float32)
    def skin(s,k): # ความเป็นผิว 0..1
        if k in s.sk:return s.sk[k]
        a=cv2.GaussianBlur(s.im[k],(0,0),1.2);L=a.sum(2)+1;c=a/L[...,None];q=np.array(s.c['skin'],np.float32);q/=q.sum();d=np.sqrt((((c-q)*[1,1.,1])**2).sum(2));m=(1-sm(s.c.get('sk0',.045),s.c.get('sk1',.075),d))*sm(110,170,L);s.sk[k]=m.astype(np.float32)*(s.al[k]>.5);return s.sk[k]
    def fill(s,im,keep): # เติมส่วนที่ถูกบังด้วยสีรอบข้าง
        k=keep>.5;ij=EDT(~k,return_distances=False,return_indices=True);o=im[ij[0],ij[1]];d=EDT(~k)
        for r,(a,b) in((3,(1,6)),(9,(6,20)),(22,(18,45))):
            g=cv2.GaussianBlur(np.where(k[...,None],im,0),(0,0),r);w=cv2.GaussianBlur(k.astype(np.float32),(0,0),r)[...,None];t=(sm(a,b,d)*(w[...,0]>1e-3))[...,None];o=o*(1-t)+g/np.maximum(w,1e-3)*t
        return o.astype(np.float32)
    def glare(s,k): # แสงขาวตามขอบเงา: ใกล้ขอบ สว่าง สีจืดกว่าข้างใน
        s.gc=getattr(s,'gc',{})
        if k in s.gc:return s.gc[k]
        im=GF(s.im[k].astype(np.float32),(2,2,0));al=s.al[k]>.6;d=EDT(al);mx=im.max(2);sat=(mx-im.min(2))/(mx+1);_,ij=0,EDT(~(d>75),return_distances=False,return_indices=True);im2=GF(im,(8,8,0));i_=im2[ij[0],ij[1]];mi=i_.max(2);si=(mi-i_.min(2))/(mi+1);b=(d<75)&(mx>mi*1.12+8)&(sat<si-.12)&(sat<.42)&(mi>5)
        b|=(d<45)&(mx>175)&(sat<.3)&(si>.4);s.gc[k]=cv2.dilate(b.astype(np.uint8),np.ones((9,9))).astype(np.float32)*s.c.get('glare',{}).get(k,1);return s.gc[k]
    def prep(s,im,vw=None): # เพิ่มช่อง ผิว/ทอง และปรับโทนผิวในภาพ
        s.pc=getattr(s,'pc',{})
        if id(im) in s.pc:return s.pc[id(im)][1]
        c=s.c;f=GF(im.astype(np.float32),(1.5,1.5,0));L=f.sum(2)+1;ch=f/L[...,None];qv=np.array(c['skin'],np.float32);q=qv/qv.sum();d=np.sqrt(((ch-q)**2).sum(2));e=lambda n:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n));u8=lambda a:a.astype(np.uint8)
        mx,mn=f.max(2),f.min(2);sat=(mx-mn)/(mx+1);h=(f[...,1]-f[...,0])/(f[...,2]-f[...,0]+1);gs=c.get('gs',.5);gh=c.get('gh',.47);rg=f[...,2]>=f[...,1]*.98
        core=u8((sat>gs)&(h>gh+.08*(mx<150))&(h<1.02)&(mx>c.get('gm',85))&rg);core=cv2.morphologyEx(core,cv2.MORPH_OPEN,e(5));wd=u8((sat>gs-.22)&(h>gh-.05)&(h<1.05)&(mx>70)&rg);g=core|(wd&cv2.dilate(core,e(c.get('gn',15))));g=cv2.morphologyEx(cv2.morphologyEx(g,cv2.MORPH_CLOSE,e(c.get('gc',17))),cv2.MORPH_OPEN,e(7))
        m=u8((d<c.get('sk1',.085))&(L>c.get('skL',110)));m=(m if c.get('skh',1)==0 else m|u8((h>.2)&(h<.53)&(sat>.14)&(sat<.72)&(L>c.get('skL2',190))&rg))&(1-core);wh=u8((np.abs(ch-1/3).max(2)<.075)&(L>430));m2=m|(wh&cv2.dilate(m,np.ones((45,45),np.uint8))) if c.get('white',1) else m
        m2=cv2.morphologyEx(cv2.morphologyEx(m2,cv2.MORPH_CLOSE,e(c.get('skc',15))),cv2.MORPH_OPEN,e(c.get('sko',15)));g=g*(1-m2*(1-core));m2=m2*(1-g);sk=cv2.GaussianBlur(m2.astype(np.float32),(0,0),1.8);g=cv2.GaussianBlur(g.astype(np.float32),(0,0),2.2)
        a=im.astype(np.float32);l=a.sum(2)/3;gq=np.array(c.get('goldc',(50,130,205)),np.float32);gq=gq/gq.mean();l2=np.where(l>125,125+40*np.tanh((l-125)/90),l);t=(l2/165).clip(0,1)[...,None];gt=l2[...,None]*(gq*(1-t*.25)+t*.25);gm=(g*.85)[...,None];rgb=a*(1-gm)+gt.clip(0,255)*gm
        k_=[k for k in(0,2,4) if im is s.im[k] or any(im is v for q_,v in s.cc.items() if q_[0]==k)][:1] if vw is None else [vw]
        for k in k_:
            for P in c.get('gold',{}).get(k,[]):g=np.maximum(g,s.poly(k,P)*((h>.2)|(sat<.3)));
            gm=(g*.85)[...,None];rgb=a*(1-gm)+gt.clip(0,255)*gm
            for P in c.get('noskin',{}).get(k,[]):sk*=1-s.poly(k,P)
        s.pc[id(im)]=(im,np.dstack([sk,g]),rgb.astype(np.float32));return s.pc[id(im)][1]
    def clean(s,k,cover=(),only=None,er=25,ell=None):
        ck=(k,repr(cover),repr(only) if isinstance(only,(list,type(None))) else id(only),er);s.cc=getattr(s,'cc',{})
        if ck in s.cc:return s.cc[ck]
        keep=cv2.erode((s.al[k]>.6).astype(np.uint8),np.ones((er,er))).astype(np.float32)
        for p in cover:keep*=1-np.round(s.poly(k,p))
        if only is not None:keep*=s.poly(k,only) if isinstance(only,list) else only
        s.cc[ck]=s.fill(s.im[k],keep*(1-(0 if s.c.get('noglare') else s.glare(k))));return s.cc[ck]
    # ---- วัดครึ่งความกว้างในภาพ
    def meas(s,k,c,e,rmax,mask=None):
        A=s.al[k] if mask is None else s.al[k]*mask;o=[]
        for c_,e_,rm in zip(c,e,np.broadcast_to(rmax,len(c))):
            r=np.arange(0,rm,1.)
            row=[]
            for sg in(-1,1):
                q=s.px(k,c_+np.outer(sg*r,e_))*s.S;a=smp(A.astype(np.float32),q[:,0],q[:,1]);i=np.where(a<.5)[0];row.append(r[i[0]] if len(i) else rm)
            o.append(row)
        return np.array(o,float)
    # ---- ท่อตามแขนขา
    def path(s,S_,names,ts):
        P=np.array([s.TJ[n+S_] for n in names]);T=np.arange(len(P));C=np.stack([np.interp(ts,T,P[:,a]) for a in range(3)],1);ext=lambda t:None
        C+=np.where((np.array(ts)<0)[:,None],np.array(ts)[:,None]*(P[1]-P[0]),0)+np.where((np.array(ts)>T[-1])[:,None],(np.array(ts)-T[-1])[:,None]*(P[-1]-P[-2]),0);C0=C.copy()
        ax=nz(np.gradient(C,axis=0)) if len(ts)>1 else nz((P[1]-P[0])[None]);ax=G1(ax,2.,axis=0,mode='nearest') if len(names)>2 else np.tile(nz(P[1]-P[0]),(len(ts),1));ax=nz(ax);e1=nz(np.c_[-ax[:,1],ax[:,0],np.zeros(len(ax))]);e1*=np.sign(e1[:,:1]);e2=nz(np.cross(e1,ax));e2*=np.sign(e2[:,2:]);return C0,ax,e1,e2
    def limb(s,n,names,ts,w=None,off=0,ratio=1.,rmax=60,mir=None,cap=6,na=44,wmap=None,cover={},only={},zoff=0,sq=.92,smooth=1.2,mask=None,base=(120,120,120),d=1.,z='cloth',prof=None,ao=.3,back=True,lin=.5,shift=1.,side=None,sidew=1.,sdep=False,sides='NF',im=None,gain=None,hipb=None):
        ts=np.asarray(ts,float);R={}
        for S_ in 'NF':
            C,ax,e1,e2=s.path(S_,names,ts);LR=s.meas(0,C,e1,rmax,mask) if w is None else np.repeat(np.interp(ts,*zip(*w))[:,None],2,1);R[S_]=(C,ax,e1,e2,LR)
        if w is None:
            a,b=R['N'][4],R['F'][4][:,::-1]
            if mir=='N':b=a
            elif mir=='F':a=b
            m=np.minimum(a,b) if mir is None else a;m=np.stack([G1(m[:,q],smooth,mode='nearest') for q in(0,1)],1);print(n,'กว้าง',[(round(t,2),round(x),round(y)) for t,(x,y) in zip(ts,m)][::max(1,len(ts)//8)])
            LR={'N':m,'F':m[:,::-1]}
        else:LR={q:R[q][4] for q in 'NF'}
        th=np.arange(na)/na*2*np.pi;ims=im or {k:s.clean(k,cover.get(k,()),only.get(k)) for k in((0,4) if back else (0,))}
        for S_ in sides:
            C,ax,e1,e2,_=R[S_];lr=LR[S_];wl=lr.mean(1)+off+(0 if prof is None else np.interp(ts,*zip(*prof)));cs=(lr[:,1]-lr[:,0])/2*shift;dl=wl*(np.interp(ts,*zip(*ratio)) if isinstance(ratio,(list,tuple)) else ratio);dl=np.interp(ts,[q[0] for q in side],[(q[2]-q[1])/2 for q in side])+off if sdep and side else dl;zo=np.interp(ts,*zip(*zoff)) if isinstance(zoff,(list,tuple)) else zoff
            c=C+e1*cs[:,None]+e2*np.reshape(zo,(-1,1))*np.ones((len(ts),1));V=[];Q=[];SN=[]
            rows=list(range(len(ts)))
            for r,k_ in [(rows[0],-cap)]+[(r,0) for r in rows]+[(rows[-1],-cap)]:
                V.append(c[r]+np.outer(np.cos(th)*(wl[r]+k_),e1[r])+np.outer(np.sin(th)*(dl[r]+k_),e2[r]));sf=(1-lin)*np.cos(th)+lin*(1-2*np.abs(((th+np.pi/2)%(2*np.pi))-np.pi)/np.pi*1.);sf=(1-lin)*np.cos(th)+lin*(2/np.pi)*np.arcsin(np.cos(th));Q.append(C[r]+e1[r]*cs[r]+np.outer(sf*wl[r]*sq,e1[r]));SN.append(np.sin(th))
            v=np.vstack(V);q=np.vstack(Q);sn=np.concatenate(SN);f=orient(v,grid(len(V),na),None or np.repeat(np.vstack([c[:1],c,c[-1:]]),na,0)[grid(len(V),na)].mean(1))
            src={}
            for k in((0,4) if back else (0,)):
                qq=q.copy()
                if mir and S_!=mir:qq[:,0]*=-1
                wt=sm(-.12,.12,sn if k==0 else -sn) if back else np.ones(len(sn));src[k]=(s.px(k,qq),wt)
            if side is not None: # side=[(t,ซ้าย,ขวา,y)] ในภาพข้าง ซ้าย=ด้านหน้า
                sd=np.array(side,float);T_=np.repeat(np.r_[ts[0],ts,ts[-1]],na);a_,b_,y_=[np.interp(T_,sd[:,0],sd[:,j]) for j in(1,2,3)];sz=(1-lin)*sn+lin*(2/np.pi)*np.arcsin(np.sin(np.tile(th,len(V))));out=np.tile(np.cos(th),len(V))*np.sign(e1[0,0])*(1 if S_=='F' else -1)
                m2=sm(.62,.86,out)*sidew;src[2]=(np.c_[(a_+b_)/2-sz*(b_-a_)/2*sq,y_],m2);src={k:(q_,w_2*(1-m2) if k!=2 else w_2) for k,(q_,w_2) in src.items()};ims={**ims,2:s.clean(2,cover.get(2,()),only.get(2))}
            tt=np.repeat(np.r_[ts[0],ts,ts[-1]],na);w_=np.zeros((len(v),19))
            if wmap=='body':w_=s.near(v)
            else:
                for j in range(len(names)-1):
                    a=1 if j==0 else sm(j-.1,j+.1,tt);b=1 if j==len(names)-2 else 1-sm(j+1-.1,j+1+.1,tt);w_[:,BI[names[j]+S_]]+=a*b
                w_/=w_.sum(1,keepdims=True)
                if hipb:h_=1-sm(hipb[0],hipb[1],tt);w_*=(1-h_)[:,None];w_[:,0]+=h_
            s.add(n+S_,v,f,w_,src,z,base,im=ims,d=d,ao=ao,gain=gain)
    def near(s,v,ex=('hN','hF'),n=16,r=14):
        V,W=s.VB,s.WB;k=W[:,[BI[e] for e in ex]].sum(1)<.3;V,W=V[k],W[k];d,j=cKDTree(V).query(v,k=n);t=np.exp(-(d/(d[:,:1]+r))**2);return (W[j]*t[...,None]).sum(1)/t.sum(1,keepdims=True)
    # ---- รัดรอบลำตัว (เข็มขัด/กระโปรง): รัศมีจากร่าง หรือกำหนดเอง
    def ring(s,n,ys,hw,dp,cz=0,prof=None,na=72,W='hips',cover={},only={},sq=.95,lin=.5,z='cloth',base=(120,120,120),d=1.,cap=5,pxw=None,k2=False,tilt=0,ao=.3,wfn=None,im=None,back=True,gain=None):
        ys=np.asarray(ys,float);f=lambda a:np.interp(ys,*zip(*a)) if isinstance(a,(list,tuple)) else np.full(len(ys),float(a));hw_,dp_,cz_=f(hw),f(dp),f(cz);pr=f(prof) if prof else 0*ys;pw=f(pxw) if pxw else hw_;th=np.arange(na)/na*2*np.pi;V=[];Q=[];SN=[]
        for r,k_ in [(0,-cap)]+[(r,0) for r in range(len(ys))]+[(len(ys)-1,-cap)]:
            x=np.cos(th);zz=np.sin(th);V.append(np.c_[x*(hw_[r]+pr[r]+k_),ys[r]+tilt*zz*dp_[r],cz_[r]+zz*(dp_[r]+pr[r]+k_)]);sf=(1-lin)*x+lin*(2/np.pi)*np.arcsin(x);Q.append(np.c_[sf*pw[r]*sq,np.full(na,ys[r]),np.zeros(na)]);SN.append(zz)
        v=np.vstack(V);q=np.vstack(Q);sn=np.concatenate(SN);fc=grid(len(V),na);cc_=np.c_[np.zeros(len(v)),v[:,1],np.repeat(np.r_[cz_[0],cz_,cz_[-1]],na)];fc=orient(v,fc,cc_[fc].mean(1));ks=(0,4) if back else (0,);ims=im or {k:s.clean(k,cover.get(k,()),only.get(k)) for k in ks};src={k:(s.px(k,q),sm(-.12,.12,sn if k==0 else -sn) if back else np.ones(len(sn))) for k in ks}
        w=s.wb(W,len(v)) if isinstance(W,str) and W!='body' else s.near(v) if W=='body' else W(v);return s.add(n,v,fc,w,src,z,base,im=ims,d=d,ao=ao,gain=gain)
    # ---- แผ่นจากรูปหลายเหลี่ยมในภาพ
    def zmap(s,back=False,ex=()): # ผิวหน้าสุดของทุกชิ้นที่มีแล้ว
        G=2.;X0,Y0,Wd,Ht=-420,-10,420,600;Z=np.full((Ht,Wd),-1e3)
        for p in s.P:
            if p['n'] in ex or any(p['n'].startswith(e) for e in ex):continue
            v=p['v'];q=np.c_[(v[:,0]-X0)/G,(v[:,1]-Y0)/G,v[:,2]*(-1 if back else 1)].astype(np.float32);z,fi,_=rast(q,p['f'].astype(np.int32),Wd,Ht);Z=np.where(fi>=0,np.maximum(Z,z),Z)
        return Z,(X0,Y0,G)
    def sheet(s,n,k,pts,off=6,step=9,bend=.0,thick=3.,W='hips',chain=None,z='cloth',smz=9,hang=None,zf=None,base=(120,120,120),d=1.,lining=None,flat=None,ex=(),ao=.3,cover=(),edge=3.,im=None,mirror=False,gain=None,bump=0.):
        P=np.array(pts,float);C=np.vstack([P,P[:1]]);L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))];b=[]
        for a in range(len(P)):m=max(1,int(round((L[a+1]-L[a])/step)));b+=[C[a]+(C[a+1]-C[a])*t for t in np.arange(m)/m]
        b=np.array(b);cn=P.astype(np.float32).reshape(-1,1,2);gx=np.arange(P[:,0].min(),P[:,0].max(),step);gy=np.arange(P[:,1].min(),P[:,1].max(),step);g=np.stack(np.meshgrid(gx,gy),-1).reshape(-1,2);g=g[[cv2.pointPolygonTest(cn,(float(x),float(y)),True)>step*.55 for x,y in g]] if len(g) else g;T=np.vstack([b,g]);D=Delaunay(T).simplices;D=D[[cv2.pointPolygonTest(cn,(float(x),float(y)),False)>0 for x,y in T[D].mean(1)]]
        e_,h_=T[D[:,1]]-T[D[:,0]],T[D[:,2]]-T[D[:,0]];g_=e_[:,0]*h_[:,1]-e_[:,1]*h_[:,0];D=D[np.abs(g_)>1e-3];q=s.Fi[k](T);sg=1 if k==0 else -1
        de=np.array([max(0,cv2.pointPolygonTest(cn,(float(x),float(y)),True)) for x,y in T])
        if flat is not None:zz=np.full(len(T),float(flat))+bend*np.abs(q[:,0]-q[:,0].mean())**2
        elif zf is not None:zz=np.array([zf(x,y) for x,y in q],float)
        else:
            Z,(X0,Y0,G)=s.zmap(k==4,ex);from scipy.ndimage import maximum_filter
            M=Z>-900;Zf=np.where(M,Z,Z[tuple(EDT(~M,return_distances=False,return_indices=True))]-EDT(~M)*G*.35);Zf=GF(maximum_filter(Zf,smz),smz*.45);zz=sg*(smp(Zf.astype(np.float32),(q[:,0]-X0)/G,(q[:,1]-Y0)/G)+off)
            if hang is not None:
                y_=q[:,1];o=np.argsort(-y_);top=y_.max();ref=None
                lo=np.array([np.max((sg*zz)[(np.abs(y_-y)<14)]) for y in np.linspace(top,y_.min(),24)]);lo=np.maximum.accumulate(lo) if hang=='out' else lo;yy=np.linspace(top,y_.min(),24);cur=np.interp(-y_,-yy,G1(lo,1.5,mode='nearest'));zz=sg*(cur*.75+(sg*zz)*.25+off*.2)
        if bump:lum=cv2.GaussianBlur(s.im[k].sum(2)/3,(0,0),2.);lo_=cv2.GaussianBlur(lum,(0,0),12);zz=zz+sg*bump*np.clip(smp((lum-lo_).astype(np.float32),T[:,0]*s.S,T[:,1]*s.S)/40,-1,1)
        zz=zz-sg*edge*np.exp(-de/3.);v=np.c_[q,zz];vb=v.copy();vb[:,2]-=sg*thick*np.clip(de/6,.15,1);f=D.copy();g_=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]])[:,2]*sg;f[g_<0]=f[g_<0][:,::-1]
        px=T-(T-T.mean(0))*0;ins=np.zeros_like(px)
        n0=len(v);V=np.vstack([v,vb]);F=np.vstack([f,f[:,::-1]+n0]);m=len(b);
        A=np.arange(m);B=np.roll(A,-1);side=np.vstack([np.c_[A,B,A+n0],np.c_[B,B+n0,A+n0]]);cen=v.mean(0);side=orient(V,side,np.tile(cen,(len(side),1)));F=np.vstack([F,side])
        wt=np.ones(len(V));PX=np.vstack([px,px]);i_=im or {k:s.clean(k,cover)};lum=np.r_[np.ones(n0),np.ones(n0)]
        w=s.chainw(chain,V) if chain is not None else s.near(V) if W=='body' else s.wb(W,len(V)) if isinstance(W,str) else W(V)
        src={k:(PX,wt)};N=np.zeros_like(V);nf=vn(v,f);N[:n0]=nf;N[n0:]=-nf
        if lining is not None:src[k]=(PX,np.r_[np.ones(n0),np.zeros(n0)])
        p=s.add(n,V,F,w,src,z,lining if lining is not None else base,im=i_,d=d,ao=ao,gain=gain);p['nrm']=N;return p
    def newchain(s,par,pts,side=0,hw=.02):
        s.CH=s.CH or [];s.CH.append([par,np.array(pts,float),side,hw,19+s.nc]);s.nc+=len(pts)-1;return len(s.CH)-1
    def chainw(s,c,V):
        par,p,side,hw,b0=s.CH[c];nb=len(p)-1;y=p[:,1];u=np.interp(-V[:,1],-y,np.arange(nb+1.));w=np.zeros((len(V),19+s.nc))
        for b in range(nb):w[:,b0+b]=np.clip(1-np.abs(u-(b+.5)),0,1)
        k=u<.5;w[k]=0;w[k,b0]=1;k=u>nb-.5;w[k]=0;w[k,b0+nb-1]=1;t=np.clip(u/.4,0,1)[:,None];w*=t;w[:,par]+=1-t[:,0];return w
    # ---- ร่าง: แบ่งย่อย ตัดส่วนใต้ผ้า ลงสีจากภาพตรงจุด
    def skinbody(s,hide=None,disp=(),n=26000,cover={},wfun=None,ex=None,gain=None):
        c=s.c;V,W=s.VP,s.W;s.VB,s.WB=V[:13378],W[:13378];q=s.Q;cy=V[q].mean(1);wq=W[q].mean(1);hand=np.zeros(len(q),bool)
        for S_ in 'NF':e,h=s.TJ['e'+S_],s.TJ['h'+S_];ax=nz(h-e);hand|=(wq[:,[BI['e'+S_],BI['h'+S_]]].sum(1)>.5)&(((cy-h)@ax)>-6)
        kill=hand|(hide(cy,wq) if hide else False);qk=q[~kill];nv,nq=cc(V,qk);u_=np.unique(nq);mp=-np.ones(len(nv),int);mp[u_]=np.arange(len(u_));v=nv[u_];f=tri(mp[nq]);w=s.near(v,ex=(),n=4,r=1.)
        nn=vn(v,f);dd=np.zeros(len(v))
        for k,p,h_,bl in disp:
            m=s.poly(k,p,bl);qx=s.px(k,v)*s.S;sg=1 if k==0 else -1;dd=np.maximum(dd,h_*smp(m,qx[:,0],qx[:,1])*(nn[:,2]*sg>-.15)*(1 if wfun is None else wfun(v,w)))
        v=v+nn*dd[:,None];v2,f2=fs.simplify(v.astype(np.float32),f.astype(np.int32),target_count=n);v2=np.array(v2,float);f2=np.array(f2);w=s.near(v2,ex=(),n=4,r=1.);nn=vn(v2,f2);src={};hx=s.LT[152,1];up=s.c.get('yn',hx-34)
        ims={}
        for k in(0,4):
            sg=1 if k==0 else -1;a=cv2.erode((s.al[k]>.6).astype(np.uint8),np.ones((19,19))).astype(np.float32)
            for p in cover.get(k,()):a*=1-np.round(s.poly(k,p))
            ims[k]=s.fill(s.im[k],a);d=EDT(a<.5)/s.S;px=s.px(k,v2);nz_=nn[:,2]*sg;fo=w[:,[BI['fN'],BI['fF']]].sum(1);nz_=nz_*(1-fo)+fo*(nz_*.7+nn[:,1]*.75);wt=sm(.12,.5,nz_);cv=smp(np.clip(1-EDT(a<.5)*0-EDT(a<.5)*0,0,1).astype(np.float32),px[:,0]*s.S,px[:,1]*s.S)*0+smp(GF(a,3.),px[:,0]*s.S,px[:,1]*s.S);wt=wt*sm(.25,.8,cv)*(1-sm(up-10,up+14,v2[:,1]));src[k]=(px,wt)
            if ex:src[k]=(px,wt*ex(k,v2,w,px))
        for k in(0,4):ims[k]=ims[k]
        # เท้า: ด้านข้างจากภาพข้าง
        K2=s.K[2];xa=np.mean(K2[[27,28],0]) if 'fx2' not in c else c['fx2'][0];xt=min(K2[31,0],K2[32,0]) if 'fx2' not in c else c['fx2'][1];yb2=np.where(s.al[2].max(1)>.5)[0].max()/s.S-6;px2=np.zeros((len(v2),2));w2=np.zeros(len(v2))
        for S_ in 'NF':
            A,B=s.TJ['f'+S_],s.TJ['t'+S_];dr=(B-A)*[1,0,1];L=np.linalg.norm(dr);dr/=L;lt=np.array([dr[2],0,-dr[0]]);fo=w[:,BI['f'+S_]];k_=fo>.3;zl=(v2[k_]-A)@dr;px2[k_]=np.c_[xa+zl*(xt-xa)/L,yb2-v2[k_][:,1]];w2[k_]=sm(.35,.75,np.abs(nn[k_]@lt))*sm(.5,.9,fo[k_])*c.get('footside',1)
        if w2.max()>0:ims[2]=s.clean(2,cover.get(2,()),er=21);src[2]=(px2,w2);src[0]=(src[0][0],src[0][1]*(1-w2*.9));src[4]=(src[4][0],src[4][1]*(1-w2*.9))
        s.add('body',v2,f2,w,src,'skin',s.SK,im=ims,d=1.,ao=.45,gain='skin')
    # ---- หัว: ตา + หน้า
    def setskin(s):
        L=lambda *j:s.ph[int(s.LP_(j)[1])-14:int(s.LP_(j)[1])+14,int(s.LP_(j)[0])-14:int(s.LP_(j)[0])+14].reshape(-1,3);m=np.median(np.vstack([L(50,205),L(280,425),L(151)]),0);s.SK=np.array(s.c.get('SK',m*.98),np.float32);g_=(np.array(s.c['skin'],np.float32)/np.maximum(m,1))**s.c.get('fgain',0);s.ph=np.clip(s.ph*g_,0,255).astype(np.float32);s.SK=s.SK*g_;print('สีผิวจากหน้า',s.SK.round())
    def LP_(s,j):return np.array([[(s.LT[a,0]-s.fc[0])/s.wu+512,(s.fc[1]-s.LT[a,1])/s.wu+512] for a in j]).mean(0)
    def eyes(s):
        G={};g=''
        for l in open('mh/base.obj'):
            if l[0]=='g':g=l.split()[1]
            elif l[:2]=='f ' and g in('helper-l-eye','helper-r-eye'):G.setdefault(g,[]).append([int(a.split('/')[0])-1 for a in l.split()[1:]])
        for g,q in G.items():
            t=[];[t.extend([[a[0],a[1],a[2]]]+([[a[0],a[2],a[3]]] if len(a)==4 else [])) for a in q];t=np.array(t);u=np.unique(t);mp=-np.ones(len(s.V0),int);mp[u]=np.arange(len(u));s.add('eye',s.VP[u]-[0,0,s.c.get('eyez',0)],mp[t],s.wb('hd',len(u)),{},'eye',(215,225,230))
    # ---- ผ้าพันรอบตัว: เกาะผิวชั้นใน ชายล่างตามเส้นในภาพ
    def env(s,ys,th,cz,pool,win=.2,h=9):
        P=np.vstack([p['v'][p['w'][:,[BI[k] for k in('aN','aF','eN','eF','hN','hF')]].sum(1)<.25] for p in s.P if any(p['n'].startswith(e) for e in pool)]);R=[]
        for y in ys:
            q=P[np.abs(P[:,1]-y)<h]
            if len(q)<8:R.append(np.zeros(len(th)));continue
            a=np.arctan2(q[:,2]-cz,q[:,0]);r=np.hypot(q[:,0],q[:,2]-cz);R.append(np.array([np.max(np.where(np.abs((a-t+np.pi)%(2*np.pi)-np.pi)<win,r,0)) for t in th]))
        R=np.array(R)
        for j in range(1,len(R)):R[j]=np.where(R[j]<=1,R[j-1],R[j])
        return R
    def wrap(s,n,top,low,off=5,pool=('body',),cz=0,nr=16,na=96,prof=None,hang=False,W='hips',cover={},only={},sq=.93,lin=.45,z='cloth',base=(120,120,120),d=1.,cap=14,lip=2.,smo=(1.2,2.5),pw=None,ao=.3,gain=None,im=None,zs=1.,grow=None,arc=None,cone=0):
        # top: y หน่วย (ค่าเดียว) ; low: ค่าเดียว หรือ {0:[(px,py)..],4:[..]}
        th=np.arange(na)/na*2*np.pi;sn=np.sin(th);tp=np.full(na,float(top)) if np.isscalar(top) else np.array([top(t) for t in th]);
        if isinstance(low,dict):
            y0=np.zeros(na)
            for k in(0,4):
                L=np.array(sorted(low[k]),float);q=s.Fi[k](L);o=np.argsort(q[:,0]);xw=np.abs(q[:,0]).max();sf=(1-lin)*np.cos(th)+lin*(2/np.pi)*np.arcsin(np.cos(th));yy=np.interp(sf*xw,q[o,0],q[o,1]);m=sm(-.1,.1,sn if k==0 else -sn);y0+=yy*m
            y0=G1(y0,1.5,mode='wrap')
        else:y0=np.full(na,float(low)) if np.isscalar(low) else np.array([low(t) for t in th])
        t=np.linspace(0,1,nr);ys=np.linspace(tp.max(),y0.min(),40);E=s.env(ys,th,cz,pool);E=GF(np.concatenate([E[:,-9:],E,E[:,:9]],1),smo,mode='nearest')[:,9:-9]
        if hang:E=np.maximum.accumulate(E,0)
        if cone:
            l0=np.array([np.argmin(np.abs(ys-t)) for t in tp]);l1=np.array([np.argmin(np.abs(ys-t)) for t in y0]);jj=np.arange(na);r0,r1=E[l0,jj],E[l1,jj];q_=np.clip((np.arange(len(ys))[:,None]-l0)/np.maximum(l1-l0,1),0,1);E=np.maximum(E,r0+(r1-r0)*q_**cone);E=GF(np.concatenate([E[:,-9:],E,E[:,:9]],1),(3,1.5),mode='nearest')[:,9:-9]
        if grow is not None:E=E+np.interp(-ys,[-a for a,_ in grow],[b for _,b in grow])[:,None]
        V=[];Y=tp[None]+(y0-tp)[None]*t[:,None];R=np.stack([np.interp(-Y[:,j],-ys,E[:,j]) for j in range(na)],1)+off+(0 if prof is None else np.interp(t,*zip(*prof))[:,None]);R[-1]+=0
        rows=[(0,-cap,0)]+[(r,0,0) for r in range(nr)]+[(nr-1,-lip*.6,-lip),(nr-1,-cap,0)]
        V=np.vstack([np.c_[np.cos(th)*(R[r]+a),Y[r]+b,cz+np.sin(th)*(R[r]+a)*zs] for r,a,b in rows]);f=grid(len(rows),na);cc_=np.c_[np.zeros(len(V)),V[:,1],np.full(len(V),cz)];f=orient(V,f,cc_[f].mean(1));SN=np.tile(sn,len(rows))
        Yq=np.concatenate([Y[r] for r,_,_ in rows]);sf=(1-lin)*np.cos(th)+lin*(2/np.pi)*np.arcsin(np.cos(th));hw=np.concatenate([np.full(na,np.interp(np.median(Y[r]),*zip(*sorted(pw)))) if pw else np.full(na,R[r][[0,na//2]].mean()) for r,_,_ in rows]);q=np.c_[np.tile(sf,len(rows))*hw*sq,Yq,np.zeros(len(Yq))]
        ims=im or {k:s.clean(k,cover.get(k,()),only.get(k)) for k in(0,4)};src={k:(s.px(k,q),sm(-.12,.12,SN if k==0 else -SN)) for k in(0,4)}
        w=s.wb(W,len(V)) if isinstance(W,str) and W in BI else s.near(V) if W=='body' else s.nearp(V,W) if isinstance(W,(tuple,list)) else W(V);return s.add(n,V,f,w,src,z,base,im=ims,d=d,ao=ao,gain=gain)
    def nearp(s,v,parts,n=24,r=22,hip=None):
        P=[p for p in s.P if any(p['n'].startswith(e) for e in parts)];V=np.vstack([p['v'] for p in P]);m=max(p['w'].shape[1] for p in P);W=np.vstack([np.hstack([p['w'],np.zeros((len(p['w']),m-p['w'].shape[1]))]) for p in P]);d,j=cKDTree(V).query(v,k=n);t=np.exp(-(d/(d[:,:1]+r))**2);w=(W[j]*t[...,None]).sum(1)/t.sum(1,keepdims=True);return w
    def sole(s,n='sole',h=10,gr=1.07,base=(60,120,170),ins=3):
        for S_ in 'NF':
            k=(s.WB[:,BI['f'+S_]]>.5)&(s.VB[:,1]<45);q=s.VB[k][:,[0,2]];hu=cv2.convexHull(q.astype(np.float32))[:,0].astype(float);c=q.mean(0);L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(np.vstack([hu,hu[:1]]),axis=0),axis=1))];u=np.arange(48)/48*L[-1];hc=np.vstack([hu,hu[:1]]);o=np.stack([np.interp(u,L,hc[:,a]) for a in(0,1)],1);o=np.stack([G1(o[:,a],1.5,mode='wrap') for a in(0,1)],1);V=[]
            for g_,y in((.05,0),(1,0),(1.015,2),(1.015,h-2),(1,h),(.8,h),(.05,h)):V.append(np.c_[c+(o-c)*g_*gr,np.full(48,y)][:,[0,2,1]])
            v=np.vstack(V);f=grid(7,48);f=orient(v,f,np.tile([c[0],h/2,c[1]],(len(f),1)));s.add(n+S_,v,f,s.wb('f'+S_,len(v)),{},'cloth',base)
