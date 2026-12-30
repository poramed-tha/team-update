# มือชิบิ 5 นิ้ว: ปั้นด้วยระยะห่าง (SDF) ท่าแบ → ผูกกระดูกนิ้ว → งอเป็นท่ากำ (จุดเดียวกันทั้งสองท่า)
import numpy as np,base64,json,sys
from skimage.measure import marching_cubes
def rot(ax,a):
    ax=np.array(ax,float);ax/=np.linalg.norm(ax);K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]);return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
D=np.pi/180
# นิ้ว: โคน, ทิศแบ(กางข้าง), ยาว, รัศมี
FG=[((.086,.002,.0375),11,.060,.0168),((.092,.004,.0125),3,.066,.0174),((.090,.003,-.0130),-5,.061,.0170),((.082,.000,-.0370),-14,.049,.0154)]
SEG=(.42,.31,.27);OPEN=(12,14,10);GRIP=(78,92,62)
def chain(b,y,L,cur):
    d=rot((0,1,0),-y*D)@np.array([1.,0,0]);ax=rot((0,1,0),-y*D)@np.array([0,0,1.]);p=[np.array(b,float)];R=[];a=0
    for s,c in zip(SEG,cur): a-=c;M=rot(ax,a*D);R.append(M@rot((0,1,0),-y*D));p.append(p[-1]+M@d*L*s)
    return p,R
def thumb(g):
    b=np.array([.034,-.006,.030])
    if not g: d1=np.array([.55,-.20,.80]);d2=np.array([.80,-.20,.55]);n=np.array([.25,.90,.30])
    else: d1=np.array([.62,-.62,.48]);d2=np.array([.60,-.62,-.50]);n=np.array([.75,-.20,.62])
    p=[b];R=[]
    for d,l in((d1,.034),(d2,.031)):
        d=d/np.linalg.norm(d);y=n-d*(n@d);y/=np.linalg.norm(y);R.append(np.stack([d,y,np.cross(d,y)],1));p.append(p[-1]+d*l)
    return p,R
def pose(g):
    B=[]
    for b,y,L,r in FG:
        cur=GRIP if g else OPEN;yy=y*(.15 if g else 1);p,R=chain(b,yy,L,cur)
        B.append([(p[i],p[i+1],R[i],r*(1,.98,.93)[i]) for i in range(3)])
    p,R=thumb(g);B.append([(p[0],p[1],R[0],.0195),(p[1],p[2],R[1],.0182)]);return B
def cap(X,a,b,r): ab=b-a;t=np.clip(((X-a)@ab)/(ab@ab),0,1);return np.linalg.norm(X-a-t[:,None]*ab,axis=1)-r
def sm(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
def palm(X):
    Y=X*np.array([1,1.0,1]);d=None
    for b,_,_,r in FG:
        a=np.array([.022,-.001,b[2]*.55]);e=cap(Y,a,np.array([b[0]-.004,b[1]-.002,b[2]*.98]),.0222);d=e if d is None else sm(d,e,.024)
    e=cap(X*np.array([1,1.05,1]),np.array([-.06,0,0]),np.array([.022,-.001,0]),.0285);d=sm(d,e,.020)
    d=sm(d,cap(X,np.array([.040,-.010,.022]),np.array([.062,-.011,.026]),.0165),.012);return np.maximum(d,-.034-X[:,0])
def sdf(X,B):
    d=palm(X)
    F=None
    for f in B[:4]:
        q=f[0];e=np.min([cap(X,a,b,r) for a,b,_,r in f],0);F=e if F is None else sm(F,e,.0022)
    d=sm(d,F,.0085);T=sm(cap(X,B[4][0][0],B[4][0][1],B[4][0][3]),cap(X,B[4][1][0],B[4][1][1],B[4][1][3]),.006);return sm(d,T,.010)
def build(st):
    O,G=pose(0),pose(1);lo=np.array([-.036,-.062,-.075]);hi=np.array([.185,.046,.105]);n=((hi-lo)/st).astype(int)+1
    g=np.stack(np.meshgrid(*[lo[i]+np.arange(n[i])*st for i in range(3)],indexing='ij'),-1).reshape(-1,3);S=np.concatenate([sdf(c,O) for c in np.array_split(g,20)]).reshape(n)
    V,F,_,_=marching_cubes(S,0,spacing=(st,)*3);V=V+lo
    # ดึงจุดเข้าผิวจริง + เกลี่ยแนวสัมผัส
    def nr(X,B,e=1e-4): return np.stack([sdf(X+np.eye(3)[i]*e,B)-sdf(X-np.eye(3)[i]*e,B) for i in range(3)],1)/(2*e)
    E=np.unique(np.sort(np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1),axis=0);deg=np.bincount(E.ravel(),minlength=len(V))
    for _ in range(8):
        A=np.zeros_like(V);np.add.at(A,E[:,0],V[E[:,1]]);np.add.at(A,E[:,1],V[E[:,0]]);V=V+.5*(A/deg[:,None]-V)
        for _ in range(2): N=nr(V,O);N/=np.linalg.norm(N,axis=1)[:,None]+1e-9;V=V-N*sdf(V,O)[:,None]
    # น้ำหนักกระดูก: ฝ่ามือ + ข้อนิ้วของนิ้วที่ใกล้สุด
    fd=np.stack([np.min([cap(V,a,b,r) for a,b,_,r in f],0) for f in O],1);fi=fd.argmin(1);W=np.zeros((len(V),15));P0=V.copy();Vg=np.zeros_like(V);tipn=np.zeros(len(V));red=np.zeros(len(V))
    for i in range(len(V)):
        f=O[fi[i]];h=G[fi[i]];x=V[i];ks=len(f);j=[s[0] for s in f];ax=[s[2][:,0] for s in f]
        # ตำแหน่งตามแกนนิ้ว → ผสมข้อต่อเนียน
        w=np.zeros(ks+1);w[0]=1
        for k in range(ks):
            m=ax[k] if k==0 else ax[k]+ax[k-1];m=m/np.linalg.norm(m);rr=f[k][3];t=np.clip(((x-j[k])@m)/(rr*(1.5 if k==0 else 1.1))+.5,0,1);t=t*t*(3-2*t);w[k+1]=w[k]*t;w[k]*=1-t
        if fd[i].min()>.010: w[:]=0;w[0]=1
        y=w[0]*x
        for k in range(ks): y=y+w[k+1]*(h[k][2]@f[k][2].T@(x-f[k][0])+h[k][0])
        Vg[i]=y;s=f[-1];l=s[2].T@(x-s[0]);L=np.linalg.norm(s[1]-s[0]);u=(l[0]-L*.92)/(s[3]*.62);v=l[2]/(s[3]*.56);tipn[i]=np.clip((1.1-np.hypot(u,v))/.25,0,1)*(l[1]>s[3]*.3)
        red[i]=np.clip((l[0]-L*.55)/(s[3]*1.4),0,1)*.55*(1-tipn[i])
    def vn(V):
        c=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);N=np.zeros_like(V)
        for k in range(3): np.add.at(N,F[:,k],c)
        return N/(np.linalg.norm(N,axis=1)[:,None]+1e-12)
    # ผิวกำ: เกลี่ยรอยพับ
    for _ in range(3):
        A=np.zeros_like(V);np.add.at(A,E[:,0],Vg[E[:,1]]);np.add.at(A,E[:,1],Vg[E[:,0]]);Vg=Vg+.45*(A/deg[:,None]-Vg)
    No,Ng=vn(V),vn(Vg)
    if (No*nr(V,O)).sum()<0: F=F[:,[0,2,1]];No,Ng=-No,-Ng
    # เล็บนูนเล็กน้อย
    def ao(V,N,B): 
        a=np.zeros(len(V))
        for h,w in((.004,.3),(.009,.35),(.016,.35)): a+=w*np.clip(sdf(V+N*h,B)/h,0,1)
        return .25+.75*a
    ag,aoo=ao(Vg,Ng,G),ao(V,No,O);V=V+No*(tipn*.0009)[:,None];Vg=Vg+Ng*(tipn*.0009)[:,None]
    return V,Vg,No,Ng,F,ag,aoo,tipn,red
def enc(st):
    V,Vg,No,Ng,F,ag,ao,tn,rd=build(st);b=lambda a:base64.b64encode(a.tobytes()).decode();q=lambda a:b(np.round(a/.25*32767).astype(np.int16));u=lambda a:np.round(np.clip(a,0,1)*255).astype(np.uint8)
    C=np.stack([u(ag),u(tn),u(rd),u(ao)],1);z=np.zeros(len(V),np.uint8);return dict(n=len(V),g=q(Vg),o=q(V),ng=b(np.round(Ng*127).astype(np.int8)),no=b(np.round(No*127).astype(np.int8)),c=b(C),p=b(z),a=b(z),f=b(F.astype(np.uint16))),(V,Vg,No,Ng,F,ag,ao,tn)
if __name__=='__main__':
    H,M=enc(.0036);L,_=enc(.0062);print(H['n'],len(M[4]),L['n'],'กำ',M[1].min(0).round(3),M[1].max(0).round(3),'แบ',M[0].min(0).round(3),M[0].max(0).round(3))
    s='// มือชิบิ 5 นิ้ว ปั้นตามภาพชีต (rm/hand.py): H ละเอียด, L แขนเสริม\nconst CHAND='+json.dumps(dict(H=H,L=L),separators=(',',':'))+';\n';open(sys.argv[1],'w').write(s);print(len(s)//1024,'KB');np.savez('../rm/hand.npz',*M)
