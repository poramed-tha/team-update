# ประกอบตัวฟิกเกอร์ทั่วไป (ใช้กับหนุมาน พระลักษมณ์ ทศกัณฐ์)
from fk import *
import gl
IT=lambda y,t,i:np.interp(y,[r[0] for r in t],[r[i] for r in t])
def edge(a,e=11):return cv2.GaussianBlur(cv2.erode((a>200).astype(np.uint8),np.ones((e,e))).astype(np.float32),(0,0),2)
def view(c,p,k,al=None,sky=True,tf=None,**o): # ภาพขยาย (×4 → ×6) + ขอบ
    S=c.S;im=cv2.imread(f'../rm/u_{p}{k}.png');im=cv2.resize(im,None,fx=S/4,fy=S/4,interpolation=cv2.INTER_CUBIC);a=cv2.imread(f'../rm/{al or p}v{k}.png',-1)[...,3];h,w=min(im.shape[0],a.shape[0]),min(im.shape[1],a.shape[1]);im,a=im[:h,:w],a[:h,:w].copy();f=im.astype(np.float32)
    if sky:a[cv2.dilate(((f[...,0]-f[...,2]>55)&(f[...,0]-f[...,1]>28)).astype(np.uint8),np.ones((5,5)))>0]=0
    if tf: # (cx,sx,sy,ty): x'=cx+(x-cx)sx ; y'=sy*y+ty
        cx,sx,sy,ty=tf;M=np.float32([[sx,0,(cx*(1-sx)+c.X0[k]*sx-c.X0[k])*S],[0,sy,(sy*c.Y0[k]+ty-c.Y0[k])*S]]);im=cv2.warpAffine(im,M,(w,h),flags=cv2.INTER_CUBIC);a=cv2.warpAffine(a,M,(w,h))
    return dict(im=im.astype(np.float32),al=edge(a),raw=a,g=gl.G[k],cx={0:c.AX,2:c.SX,4:c.BX}[k],x0=c.X0[k],y0=c.Y0[k],fy=c.FY,**o)
def cutview(c,V,k,P):
    m=np.zeros(V['al'].shape,np.uint8);cv2.fillPoly(m,[((np.array(P,float)-[c.X0[k],c.Y0[k]])*c.S).astype(np.int32)],1);V['al']=V['al']*(1-cv2.GaussianBlur(cv2.dilate(m,np.ones((5,5))).astype(np.float32),(0,0),1.5))
def one(n,b,NB):W=np.zeros((n,NB));W[:,BI[b] if isinstance(b,str) else b]=1;return W
def rod(A,B,r0,r1,n=24,prof=((0,1),(1,1))):
    A,B=np.array(A,float),np.array(B,float);d=nz(B-A);e=nz(np.cross(d,[0,0,1.] if abs(d[2])<.9 else [1.,0,0]));g_=np.cross(e,d);V=[];F=[]
    for t,k in prof:r=(r0+(r1-r0)*t)*k;c=A+(B-A)*t;V+=[c+r*(np.cos(a)*e+np.sin(a)*g_) for a in np.linspace(0,2*np.pi,n,endpoint=False)]
    for i in range(len(prof)-1):
        for j in range(n):a,b=i*n+j,i*n+(j+1)%n;F+=[(a,a+n,b),(b,a+n,b+n)]
    V=np.array(V);F=np.array(F);m=trimesh.Trimesh(V,F,process=False);cen=A+(B-A)*np.clip(((V[F].mean(1)-A)@d)/np.linalg.norm(B-A),0,1)[:,None];return V,(F if (np.einsum('ij,ij->i',np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]),V[F].mean(1)-cen).sum()>0) else F[:,::-1])
def tube(P,R,n=20,m=60): # ท่อตามเส้นโค้ง
    from scipy.interpolate import CubicSpline
    P=np.array(P,float);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];f=CubicSpline(s,P);u=np.linspace(0,s[-1],m);C=f(u);D=nz(f(u,1));r=np.interp(u,s,R);N=np.array([1.,0,0]);V=[];F=[]
    for i in range(m):
        N=nz(N-D[i]*(N@D[i]));B=np.cross(D[i],N);V+=[C[i]+r[i]*(np.cos(a)*N+np.sin(a)*B) for a in np.linspace(0,2*np.pi,n,endpoint=False)]
        if i:
            for j in range(n):a,b=(i-1)*n+j,(i-1)*n+(j+1)%n;F+=[(a,b,a+n),(b,b+n,a+n)]
    k=len(V);V.append(C[-1]+D[-1]*r[-1]*.6);F+=[((m-1)*n+j,(m-1)*n+(j+1)%n,k) for j in range(n)];return np.array(V),np.array(F),u/s[-1]
def head(c,n,keep,wf,cut=None,nt=34000,tauk=4):
    d=np.load(f'../rm/{n}w.npz');V,F=d['v'],d['f'];Y=c.FY-V[:,1];F=F[keep(V[:,0],Y,V[:,2])[F].all(1)];V,F=clean(V,F,3000);V=np.array(tau(trimesh.Trimesh(V,F,process=False),tauk).vertices);V,F=simp(V,F,nt);V,F=holes(V,F);w=wf(V[:,0],c.FY-V[:,1],V[:,2]);return smooth(V,F,w,60),F
def legs(W,T,J,X,Y,yv,x0,sk,pant,hs=7,kr=10,fr=4):
    sd=sm(-hs,hs,X-x0)
    for q,sh in(('N',1-sd),('F',sd)):
        kk=sm(-kr,kr,J['k'+q][1]-yv);kf=sm(-fr,fr,J['f'+q][1]+fr*.7-yv);b=sk*(.55+.45*pant);T[:,BI['l'+q]]+=sh*b*(1-kk);T[:,BI['k'+q]]+=sh*b*kk*(1-kf);T[:,BI['f'+q]]+=sh*b*kk*kf
    T[:,0]*=1-sk*(.55+.45*pant)
def weights(c,V,F,J,tabL,tabR,ytop,ybot,x0,yl,yp,NB,sc=1.,cutY=0): # แขนจากตารางเส้นแบ่ง, ลำตัว, ขา
    X,Y,n=V[:,0],c.FY-V[:,1],len(V);yv=V[:,1];W=np.zeros((n,NB));lab=np.zeros(n,int);low=Y>ytop
    for q,sx,tb in(('N',-1,tabL),('F',1,tabR)):
        b=np.interp(Y,[t[0] for t in tb],[t[1] for t in tb]);m=low&(Y<ybot)&((X<b) if sx<0 else (X>b));A,E,H=J['a'+q],J['e'+q],J['h'+q];up=(~low)&(X*sx>0);t=(V-A)@nz(E-A);xs=abs(tb[0][1]);am=np.where(m,1.,np.where(up,sm(-7*sc,7*sc,t+(X*sx-xs)*.35)*sm(xs-9*sc,xs+5*sc,X*sx),0.));Wa=np.zeros((n,NB));ke=sm(-6*sc,6*sc,(V-E)@nz(H-A));kh=sm(-3*sc,3*sc,(V-H)@nz(H-E))
        Wa[:,BI['a'+q]]=1-ke;Wa[:,BI['e'+q]]=ke*(1-kh);Wa[:,BI['h'+q]]=ke*kh;lab[m]=1 if sx<0 else 2;W+=Wa*am[:,None]
    arms=W.sum(1);T=np.zeros((n,NB));ks=sm(J['sp'][1]-9*sc,J['sp'][1]+9*sc,yv);kc=sm(J['ch'][1]-10*sc,J['ch'][1]+10*sc,yv);T[:,0]=1-ks;T[:,1]=ks*(1-kc);T[:,2]=ks*kc
    legs(W,T,J,X,Y,yv,x0,sm(*yl,Y),sm(*yp,Y),7*sc,10*sc,4*sc);W+=T*np.clip(1-arms,0,1)[:,None];ar=(lab>0)*1.;cut=(ar[F].max(1)!=ar[F].min(1))&(Y[F]>ytop+cutY).any(1);print('ตัด',cut.sum());return W,F[~cut],lab,arms
def wsm(W,F,it=4):
    n=len(W);A=sparse.csr_matrix((np.ones(len(F)*6),(np.r_[F[:,0],F[:,1],F[:,2],F[:,1],F[:,2],F[:,0]],np.r_[F[:,1],F[:,2],F[:,0],F[:,0],F[:,1],F[:,2]])),shape=(n,n));A.data[:]=1;A=sparse.diags(1/np.maximum(1,np.asarray(A.sum(1)).ravel()))@A
    for _ in range(it):W=.5*W+.5*(A@W)
    return W/W.sum(1,keepdims=True)
def bodymesh(c,n,bad,nt=40000,sc=1.,tk=6):
    d=np.load(f'../rm/{n}w.npz');V,F,v0=d['v'],d['f'],d['v0'];b=bad(V[:,0],c.FY-V[:,1],V[:,2]);F=F[~b[F].any(1)];V,F=clean(V,F,4000);V,F=simp(V,F,90000);V,F=holes(V,F);V=np.array(tau(trimesh.Trimesh(V,F,process=False),tk).vertices);return simp(V,F,nt)
def finish(fig,name,X=2048):
    import pickle;fig.bake(X);vw,fig.vw=fig.vw,None;[p.pop(z,None) for p in fig.P for z in('src','ovr','src2','post')];pickle.dump(fig,open(f'../rm/{name}.pkl','wb'));fig.show(f'../c_{name}.jpg');cv2.imwrite(f'../rm/{name}_t.png',fig.T);print(len(fig.v),len(fig.f))
def rrel(fn,crop,grip,a,b,ln,thr=(95,14),n=40,m=90,hs=1.): # อาวุธทรงกลึง: รัศมีจากเงาภาพ ลงสีจากภาพทั้งสองด้าน
    I=cv2.imread(fn);S=4;q=lambda p:(np.array(p,float)-crop)*S;M=(I.max(2)>thr[0]).astype(np.uint8);M=cv2.morphologyEx(M,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(thr[1],)*2));k,l,st,_=cv2.connectedComponentsWithStats(M);M=l==1+st[1:,4].argmax()
    A,B,G_=q(a),q(b),q(grip);L=np.linalg.norm(A-B);U=ln/L;d=(A-B)/L;p=np.array([-d[1],d[0]]);t=np.linspace(0,L,m);r=[];o=[]
    for x in t:
        s=np.arange(-330,331)*.5;Q=(B+d*x)+s[:,None]*p;ix=np.round(Q).astype(int);ok=(ix[:,0]>=0)&(ix[:,1]>=0)&(ix[:,0]<M.shape[1])&(ix[:,1]<M.shape[0]);v=np.zeros(len(s),bool);v[ok]=M[ix[ok,1],ix[ok,0]];z=s[v];r.append((z.max()-z.min())/2 if len(z) else 0.);o.append((z.max()+z.min())/2 if len(z) else 0.)
    r=np.array(r);o=np.array(o);r=np.convolve(np.r_[r[:1],r,r[-1:]],[.25,.5,.25],'valid');r[0]=r[-1]=.5;V=[];UV=[];F=[];zg=(G_-B)@d;r1=r*(hs+(1-hs)*sm(1.15,1.9,t/max(zg,1)))
    for i in range(m):
        for j in range(n):an=2*np.pi*j/(n-1);V.append([np.sin(an)*r1[i]*U,-np.cos(an)*r1[i]*U,(t[i]-zg)*U]);w=(B+d*t[i])+p*(o[i]+np.cos(an)*r[i]*.9);UV.append(w/[I.shape[1],I.shape[0]])
        if i:
            for j in range(n-1):x,y=(i-1)*n+j,(i-1)*n+j+1;F+=[(x,x+n,y),(y,x+n,y+n)]
    V,UV,F=np.array(V),np.array(UV),np.array(F);m_=trimesh.Trimesh(V,F,process=False);f0=F[len(F)//2];nn=np.cross(V[f0[1]]-V[f0[0]],V[f0[2]]-V[f0[0]]);F=F if nn@(V[f0[0]]*[1,1,0])>0 else F[:,::-1];return V,F,UV,bleed(I,cv2.erode(M.astype(np.uint8),np.ones((5,5)))>0),{}

def quiver(fig,c,IM,T0,T1,r0,r1,NB,cols=((38,62,110),(40,165,245),(215,236,250),(120,200,245)),ln=36,A=((-9,3),(-4,-5),(0,5),(5,-3),(10,4),(3,9)),k=1.):
    T0,T1=np.array(T0,float),np.array(T1,float);dq=nz(T1-T0);prof=[(-.02,.6),(-.02,1.06),(.02,1.12),(.13,1.12),(.15,1.02),(.62,.98),(.64,1.08),(.93,1.02),(.98,.96),(.985,.7),(.985,.02)];Vq,Fq=rod(T0,T1,r0,r1,28,prof);S=c.S;f=lambda V:np.c_[(c.BX-V[:,0]-c.X0[4])*S,(c.FY-V[:,1]-c.Y0[4])*S];qq=f(Vq);ctr=f(T0[None])[0];dd=nz(f(T1[None])[0]-ctr);pp=np.array([-dd[1],dd[0]]);r_=qq-ctr;qq=ctr+np.outer(r_@dd,dd)+np.outer((r_@pp)*.7,pp);fig.add('quiver',Vq,Fq,one(len(Vq),'ch',NB),src=(IM,qq))
    rng=np.random.RandomState(4);e=nz(np.cross(dq,[0,0,1.]));g_=np.cross(e,dq)
    for i,(a,b) in enumerate(A):
        a,b=a*k,b*k;base=T0+e*a+g_*b;tip=T0-dq*(ln+rng.rand()*7*k)+e*a*1.55+g_*b*1.4;V,F=rod(base+dq*6*k,tip,1.2*k,1.2*k,8);fig.add('sh%d'%i,V,F,one(len(V),'ch',NB),col=cols[0],uvs=.5);dr=nz(tip-base);V,F=rod(tip,tip+dr*7*k,2.2*k,.1,10,((0,.4),(.02,1),(1,1)));fig.add('tp%d'%i,V,F,one(len(V),'ch',NB),col=cols[1],uvs=.5)
        for a3 in(0,2.09,4.19):
            o=np.cos(a3+i)*e+np.sin(a3+i)*g_;Q=[tip-dr*2*k+o*k,tip+o*5.5*k,tip-dr*15*k+o*5.5*k,tip-dr*19*k+o*k];V=np.array(Q+Q);t_=nz(np.cross(dr,o))*.35;V[:4]+=t_;V[4:]-=t_;F=np.array([(0,1,2),(0,2,3),(4,6,5),(4,7,6)]);nn=np.cross(V[1]-V[0],V[2]-V[0]);F=F if nn@t_>0 else F[:,::-1];fig.add('f',V,F,one(8,'ch',NB),col=np.array([cols[3],cols[2],cols[2],cols[3]]*2,float),uvs=.6)
def cloth(fig,c,nm,poly,zf,ys,b0,NB,fc,inner,view4,occ=(),par=None,hw=20,seg=8,o=0.): # ผ้าหลังจากภาพหลัง → คืนโซ่
    S=c.S;P=[(c.BX-a,c.FY-b) for a,b in poly];I=view4['im'].copy();A=view4['raw'];m=np.zeros(A.shape,np.uint8);T=lambda q:[((np.array(q,float)-[c.X0[4],c.Y0[4]])*S).astype(np.int32)]
    for q in occ:cv2.fillPoly(m,T(q),1)
    bad=cv2.dilate(((A<200)|(m>0)).astype(np.uint8),np.ones((9,9)));g=(1-bad).astype(np.float32);pm=np.zeros_like(bad);cv2.fillPoly(pm,T(poly),1);g*=pm;b=cv2.GaussianBlur(I*g[...,None],(0,0),11)+np.array(fc,np.float32)*.02;w_=cv2.GaussianBlur(g,(0,0),11)+.02;s_=cv2.GaussianBlur(bad.astype(np.float32),(0,0),2)[...,None];I=I*(1-s_)+b/w_[...,None]*s_
    f=lambda p:zf(p[:,0],c.FY-p[:,1])-o;V,F,p,sd=sheet(P,f,2.6,1.4);px=np.tile(np.c_[(c.BX-p[:,0]-c.X0[4])*S,(c.FY-p[:,1]-c.Y0[4])*S],(2,1));Y=c.FY-V[:,1];W=np.zeros((len(V),NB));W[:,b0]=1
    for i,a in enumerate(ys[1:-1]):q=sm(a-seg,a+seg,Y);W[:,b0+i+1]=W[:,b0+i]*q;W[:,b0+i]*=1-q
    t=np.r_[np.ones(len(p)),np.zeros(len(p))];fig.add(nm,V,F,W,src=(I,px),tint=(t*.8,inner));cx=lambda y:(lambda k:float(np.median(p[k,0])) if k.any() else float(np.median(p[:,0])))(np.abs(p[:,1]-(c.FY-y))<8)
    return [par if par is not None else 0,[[cx(y),c.FY-y,float(zf(np.array([cx(y)]),np.array([y]))[0])] for y in ys],-1,hw]
