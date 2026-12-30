# ชุดเครื่องมือกลาง: ร่าง MakeHuman จัดท่า/สัดส่วนตามภาพ + ชิ้นเสื้อผ้าที่ดึงสีตรงจากภาพต้นแบบ
import json,os,sys,numpy as np,cv2; from n1 import body,tri,vn,clay; from b3 import rast; from scipy.interpolate import RBFInterpolator,PchipInterpolator; from scipy.spatial import cKDTree,Delaunay
from scipy.ndimage import gaussian_filter1d as G1,gaussian_filter as GF,distance_transform_edt as EDT
U=1/620; KS=65.4; BN=['hips','sp','ch','nk','hd','cN','aN','eN','hN','cF','aF','eF','hF','lN','kN','fN','lF','kF','fF']; BI={b:i for i,b in enumerate(BN)}
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1)); nz=lambda a:a/(np.linalg.norm(a,axis=-1,keepdims=True)+1e-9)
def Rv(a,b):
    a=nz(a);b=nz(b);v=np.cross(a,b);c=a@b;K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+K+K@K/(1+c)
def bone(b):
    s={'.R':'N','.L':'F'}.get(b[-2:],'');r=b[:-2] if s else b
    if r in('root','pelvis','spine05'):return 'hips'
    if r in('spine04','spine03'):return 'sp'
    if r in('spine02','spine01','breast'):return 'ch'
    if r.startswith('neck'):return 'nk'
    if r in('clavicle','shoulder01'):return 'c'+s
    for p,q in(('upperarm','a'),('lowerarm','e'),('wrist','h'),('finger','h'),('metacarpal','h'),('upperleg','l'),('lowerleg','k'),('foot','f'),('toe','f')):
        if r.startswith(p):return q+s
    return 'hd'
VW={0:(1,0),4:(-1,0)}
def smp(im,x,y,it=cv2.INTER_LINEAR):
    n=len(x);W=4096;h=-(-n//W);p=np.zeros((2,h*W),np.float32);p[0,:n]=x;p[1,:n]=y
    o=cv2.remap(im,p[0].reshape(h,W),p[1].reshape(h,W),it,borderMode=cv2.BORDER_REPLICATE);return o.reshape(h*W,*o.shape[2:])[:n]
class Kit:
    def __init__(s,i,c):
        s.i=i;s.c=c;s.P=[];pz=json.load(open('pz.json'));s.K={};s.im={};s.al={}
        for k in(0,2,4):
            q=c.get('K',{}).get(k);q=np.array(pz[f'{i}_{k}'] if q is None else q,float)[:,:2]
            for j,p in c.get('KX',{}).get(k,{}).items():q[j]=p
            s.K[k]=q;v_=cv2.imread(f'views/{i}_{k}.png',-1);h_=os.path.exists(f'hi/{i}_{k}a.png');a=cv2.imread(f'hi/{i}_{k}.png') if h_ else cv2.resize(v_[...,:3],None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC);s.im[k]=a.astype(np.float32);s.al[k]=cv2.resize(v_[...,3],(a.shape[1],a.shape[0]),interpolation=cv2.INTER_CUBIC).astype(np.float32).clip(0,255)/255
        s.S=s.im[0].shape[1]/832.;s.joints()
    # ---------- ร่างกาย
    def joints(s):
        c=s.c;V,Q=body(c.get('ms',.8),.9);sk=json.load(open('mh/default.mhskel'));ub=np.unique(Q);V=(V-[0,V[ub,1].min(),0])*KS;M={k:V[a].mean(0) for k,a in sk['joints'].items()};jh=lambda b:M[sk['bones'][b]['head']].copy();MJ={}
        for q,S_ in(('.R','N'),('.L','F')):
            for a,b in(('c','clavicle'),('a','upperarm01'),('e','lowerarm01'),('h','wrist'),('l','upperleg01'),('k','lowerleg01'),('f','foot')):MJ[a+S_]=jh(b+q)
            MJ['t'+S_]=M[sk['bones']['toe2-1'+q]['head']].copy()
        MJ.update(sp=jh('spine04'),ch=jh('spine02'),nk=jh('neck01'),hd=jh('head'),hips=jh('spine05'));W=np.zeros((len(V),19))
        for b,l in json.load(open('mh/default_weights.mhw'))['weights'].items():
            for i_,w_ in l:W[int(i_),BI[bone(b)]]+=w_
        W/=W.sum(1,keepdims=True)+1e-12;s.MJ,s.V0,s.Q,s.W=MJ,V,Q,W
        al=s.al[0];ys=np.where(al.max(1)>.5)[0]/s.S;s.yb=ys.max()-c.get('sole',6);K=s.K[0];s.cx=c.get('cx',np.mean([K[11,0]+K[12,0],K[27,0]+K[28,0],K[23,0]+K[24,0]])/2);Y=lambda y:s.yb-y;T={}
        av=lambda a,b:(abs(K[a,0]-K[b,0])/2,Y((K[a,1]+K[b,1])/2));o=c.get('J',{})
        sh,el,wr,hp,kn,an,to=[av(a,b) for a,b in((11,12),(13,14),(15,16),(23,24),(25,26),(27,28),(31,32))];sh=(sh[0]*c.get('shw',1.),sh[1]-6);hp=(hp[0]*c.get('hpw',1.1),hp[1])
        for n_,v_ in(('a',sh),('e',el),('h',wr),('l',hp),('k',kn),('f',an),('t',to)):
            v_=o.get(n_,v_)
            for S_,sx in(('N',-1),('F',1)):T[n_+S_]=np.array([sx*v_[0],v_[1],0.])
        for S_ in 'NF':
            for n_,z in(('a',4),('e',2),('h',c.get('hz',34)),('l',0),('k',10),('f',-8),('t',88*c.get('fs',1.))):T[n_+S_][2]=z
            T['t'+S_][1]=14;T['f'+S_][1]=max(T['f'+S_][1],42*c.get('fs',1.))
        s.TJ=T;s.head();h0,h1=MJ['lN'][1],MJ['aN'][1];t0,t1=T['lN'][1],T['aN'][1];kx1=T['aF'][0]/MJ['aF'][0];kx0=T['lF'][0]/MJ['lF'][0]*c.get('hip',1.);ky=(t1-t0)/(h1-h0);kz=c.get('kz',(kx1+ky)/2);s.tor=(h0,h1,t0,ky,kx0,kx1,kz)
        for n_ in('hips','sp','ch','cN','cF'):T[n_]=s.ft(MJ[n_][None])[0]
        T['nk']=s.ft(MJ['nk'][None])[0]*.6+s.fh(MJ['nk'][None])[0]*.4;T['hd']=s.fh(MJ['hd'][None])[0]
    def ft(s,v):
        h0,h1,t0,ky,kx0,kx1,kz=s.tor;y=v[:,1];kx=kx0+(kx1-kx0)*sm(h0+20,h1-60,y);return np.c_[v[:,0]*kx,t0+(y-h0)*ky,(v[:,2]-8)*kz+4]
    def head(s): # วางหัว: จุดใบหน้าภาพถ่าย ↔ โครง ↔ ภาพต้นแบบ
        from lm import lm;i=s.i;c=s.c;ph=cv2.imread(f'face2/{i}_f.png')[...,:3];ph=cv2.resize(ph,(1024,1024),interpolation=cv2.INTER_CUBIC);s.ph=ph.astype(np.float32);LP=np.load(f'k/{i}_lp.npy') if c.get('lpf') else lm(ph);ld=c.get('lidy',0)
        for j_,f_ in [(j,1.) for j in(161,160,159,158,157,388,387,386,385,384)]+[(j,.7) for j in(246,173,466,398,247,30,29,27,28,56,190,467,260,259,257,258,286,414)]:LP[j_,1]+=ld*f_
        V=s.V0.copy();cl='k/mhl.npy'
        if not os.path.exists(cl):
            b=clay(V,tri(s.Q),angs=(0,),S=1024,h=260,cy=1030,C=np.tile([150,180,215.],(len(V),1)));L=lm(b);np.save(cl,np.c_[(L[:,0]-512)/1024*260,1030-(L[:,1]-512)/1024*260]);print('จุดหน้าโครง',L.shape)
        LM=np.load(cl);k0=s.K[0];a=s.im[0];S=s.S;y0=max(0,int((k0[0,1]-150)*S));x0=int((k0[0,0]-130)*S);cr=a[y0:y0+int(300*S),x0:x0+int(260*S)];LR=None if 'face' in c else lm(cv2.resize(cr,None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC).clip(0,255).astype(np.uint8))
        if 'face' in c:fx,fy,fh=c['face']
        else:q=LR/2/S+[x0/S,y0/S];fx,fy,fh=q[[10,152],0].mean(),q[[10,152],1].mean(),q[152,1]-q[10,1]
        print('หน้าในภาพ',round(fx),round(fy),round(fh));s.fpx=(fx,fy,fh);wu=fh/(LP[152,1]-LP[10,1])*c.get('hs',1.);cyu=s.yb-fy+((LP[10,1]+LP[152,1])/2-512)*wu;cxu=((LP[33,0]+LP[263,0])/2-512)*wu;s.wu=wu;s.fc=(-cxu,cyu) # ภาพถ่าย px→หน่วย: x=(px-512)*wu-cxu
        T=np.c_[(LP[:,0]-512)*wu-cxu,cyu-(LP[:,1]-512)*wu];s.LT=T;sel=[j for j in range(468)];sc=(T[10,1]-T[152,1])/(LM[10,1]-LM[152,1]);A=np.c_[LM,np.ones(478)];s.hsc=sc;mid=T[[33,263,152]].mean(0);mm=LM[[33,263,152]].mean(0)
        aff=lambda p:(p-mm)*sc+mid;s.haf=(mm,sc,mid);d=T-aff(LM);s.hw=RBFInterpolator(LM[sel][::2],d[sel][::2],smoothing=6.,kernel='thin_plate_spline');s.LM=LM
        s.zc=20.;s.hz0=c.get('headz',8.)
    def fh(s,v):
        mm,sc,mid=s.haf;p=np.c_[(v[:,0]-mm[0])*sc+0*mid[0],(v[:,1]-mm[1])*sc+mid[1],(v[:,2]-s.zc)*sc+s.hz0];p[:,0]+=mid[0];x0=np.abs(v[:,0]);w=sm(-6,42,v[:,2])*(1-sm(62,85,x0))*(1-sm(1118,1140,v[:,1]))*sm(940,968,v[:,1]);k=w>0
        if k.any():p[k,:2]+=s.hw(v[k,:2])*w[k,None]
        return p
    def lbs(s,v,w): # ท่าในภาพ
        T,M=s.TJ,s.MJ;c=s.c;o=np.zeros_like(v);ty=s.ft(v);hh=s.fh(v)
        for n_ in('hips','sp','ch','cN','cF'):o+=w[:,BI[n_]][:,None]*ty
        t=sm(M['nk'][1]-10,M['hd'][1]+4,v[:,1])[:,None];o+=w[:,3][:,None]*(ty*(1-t)+hh*t);o+=w[:,4][:,None]*hh
        kr=c.get('kr',{})
        for S_ in 'NF':
            for a,b,q,r in(('a','e','a',1.),('e','h','e',1.),('l','k','l',1.),('k','f','k',1.)):
                A,B=M[a+S_],M[b+S_];A2,B2=T[a+S_],T[b+S_];d=nz(B-A);d2=nz(B2-A2);R=Rv(d,d2);L=np.linalg.norm(B-A);L2=np.linalg.norm(B2-A2);u=(v-A)@d;rr=v-A-np.outer(u,d);f=kr.get(q,1.);f=PchipInterpolator([-.3,0,.25,.5,.75,1,1.3],f,extrapolate=False)(np.clip(u/L,-.3,1.3))[:,None] if isinstance(f,(list,tuple)) else f;x=(np.outer(u*L2/L,d)+rr*f)@R.T+A2;o+=w[:,BI[q+S_]][:,None]*x
                if q=='e':o+=w[:,BI['h'+S_]][:,None]*((np.outer((u-L)*c.get('hs2',1.)+L2,d)+rr)@R.T+A2)
            sx=-1 if S_=='N' else 1;y_=np.radians(c.get('yaw',20))*sx;R=np.array([[np.cos(y_),0,np.sin(y_)],[0,1,0],[-np.sin(y_),0,np.cos(y_)]]);fs=c.get('fs',1.);A,A2=M['f'+S_],T['f'+S_];q=(v-A)*[fs*c.get('fw',1.),A2[1]/A[1],fs]@R.T+A2;o+=w[:,BI['f'+S_]][:,None]*q
            t_=(M['t'+S_]-A)*fs@R.T+A2;t_[1]=14;T['t'+S_]=t_
        return o
    def build(s):
        s.VP=s.lbs(s.V0,s.W);s.warps();return s
    # ---------- พิกัดโครง → พิกเซลภาพ
    def warps(s):
        T=s.TJ;K=s.K;s.F={};s.Fi={};f0=s.fpx;LT=s.LT
        for k in(0,4):
            g=1 if k==0 else -1;A=[];B=[];q=K[k];pr=((11,12,'a',6),(13,14,'e',0),(15,16,'h',0),(23,24,'l',0),(25,26,'k',0),(27,28,'f',0))
            for a,b,n_,dy in pr:
                L,R=(a,b) if k==0 else (a,b)
                for j,S_ in((b,'N'),(a,'F')):A.append([T[n_+S_][0],T[n_+S_][1]]);B.append([q[j,0],q[j,1]+dy])
            if k==0:A+=[[0,LT[10,1]],[0,LT[152,1]],[-LT[263,0],LT[33,1]],[LT[263,0],LT[33,1]]];ey=f0[1]+f0[2]/2-(LT[33,1]-LT[152,1]);B+=[[f0[0],f0[1]-f0[2]/2],[f0[0],f0[1]+f0[2]/2],[f0[0]-LT[263,0],ey],[f0[0]+LT[263,0],ey]]
            else:
                yb=np.where(s.al[4].max(1)>.5)[0].max()/s.S-s.c.get('sole',6);hx=s.c.get('hx4',q[0,0]);A+=[[-50,LT[33,1]],[50,LT[33,1]],[0,LT[152,1]-30]];B+=[[hx+50,yb-LT[33,1]],[hx-50,yb-LT[33,1]],[hx,yb-LT[152,1]+30]]
            for n_,j in(('tN',32),('tF',31)):A.append([T[n_][0],8]);B.append([q[j,0],q[j,1]])
            for a,b in s.c.get('PT',{}).get(k,[]):A.append(a);B.append(b)
            A,B=np.array(A,float),np.array(B,float);s.F[k]=RBFInterpolator(A,B,smoothing=30,kernel='thin_plate_spline');s.Fi[k]=RBFInterpolator(B,A,smoothing=30,kernel='thin_plate_spline')
        ys=np.where(s.al[2].max(1)>.5)[0]/s.S;yb2=ys.max()-6;x2=s.c.get('cx2',np.mean(K[2][[27,28],0])-6);yy=s.c.get('y2',[]);A=[[y,yb2-y] for y in(0,300,600,900,1200)]
        s.F[2]=lambda p:np.c_[x2-p[:,0],yb2-p[:,1]] # p=(z,y)
    def px(s,k,p):
        p=np.atleast_2d(p);return s.F[2](np.c_[p[:,2],p[:,1]]) if k==2 else s.F[k](p[:,:2])
    def over(s,fn): # ตรวจทาบโครงกับภาพ
        F=tri(s.Q);R=[]
        for k in(0,4,2):
            v=s.VP;q=s.px(k,v);d={0:v[:,2],4:-v[:,2],2:-v[:,0]}[k];Z,fi,bc=rast(np.c_[q,d].astype(np.float32),F.astype(np.int32),832,1248);n=vn(v,F);h=fi>=0;N=(n[F[fi[h]]]*bc[h][...,None]).sum(1);l={0:N[:,2],4:-N[:,2],2:-N[:,0]}[k];im=cv2.resize(s.im[k],(832,1248),interpolation=cv2.INTER_AREA);al=cv2.resize(s.al[k],(832,1248))[...,None];im=im*al+90*(1-al);o=im.copy();o[h]=o[h]*.45+np.array([200,120,60])*(.2+.6*np.clip(l,0,1))[:,None];R+=[o]
        cv2.imwrite(fn,np.hstack(R).clip(0,255).astype(np.uint8))
if __name__=='__main__':
    import hcfg;i=int(sys.argv[1]);s=Kit(i,hcfg.C[i]).build();print({k:v.round().tolist() for k,v in s.TJ.items()});s.over(f'../ov_{i}.jpg')
