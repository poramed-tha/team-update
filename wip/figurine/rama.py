from fk import *
S=4;AX,SX,BX=695,1110,1533
al=lambda k:cv2.imread(f'../rm/v{k}.png',-1)[...,3]
def edge(a,e=7):return cv2.GaussianBlur(cv2.erode((a>200).astype(np.uint8),np.ones((e,e))).astype(np.float32),(0,0),1.5)
def V_(k,g,cx,x0,y0,**o):
    im=cv2.imread(f'../rm/u_r{k}.png').astype(np.float32);a=al(k);a=a[:im.shape[0],:im.shape[1]];sky=((im[...,0]-im[...,2]>12)&(im[...,0]>95))|((im.min(2)>205)&(im[...,0]-im[...,2]>-6)&(np.arange(im.shape[0])[:,None]/4+y0<296)&(k!=0));a=np.where(cv2.dilate(cv2.morphologyEx(sky.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3))),np.ones((5,5)))>0,0,a).astype(np.uint8);return dict(im=im,al=edge(a),g=g,cx=cx,x0=x0,y0=y0,fy=511,**o)
VW={0:V_(0,0,AX,606,136,w=1.6),2:V_(2,-90,SX,1040,132,mir=1),4:V_(4,180,BX,1440,132)}
def polym(k,P,x0,y0): # ลบบริเวณที่ภาพนั้นใช้ไม่ได้
    a=VW[k]['al'];m=np.zeros(a.shape,np.uint8);cv2.fillPoly(m,[((np.array(P,float)-[x0,y0])*S).astype(np.int32)],1);VW[k]['al']=a*(1-cv2.GaussianBlur(cv2.dilate(m,np.ones((5,5))).astype(np.float32),(0,0),1.5))
polym(2,[(1137,302),(1149,272),(1153,262),(1230,225),(1230,500),(1150,482),(1137,440),(1124,360),(1123,318)],1040,132) # ผ้าคลุม+กระบอกในภาพข้าง
polym(4,[(1440,250),(1486,250),(1490,285),(1515,290),(1537,340),(1546,352),(1537,360),(1542,480),(1440,480)],1440,132)
polym(4,[(1520,355),(1548,355),(1610,455),(1560,470)],1440,132);polym(4,[(1505,292),(1520,295),(1568,340),(1545,352)],1440,132)
polym(0,[(733,300),(737,262),(800,240),(800,500),(742,470),(741,425),(733,400),(725,345)],606,136) if 0 else None
# --- หัว
d=np.load('../rm/headw.npz');Vh,Fh=d['v'],d['f'];Y=511-Vh[:,1];Fh=Fh[(Y[Fh]<298.2).all(1)];Vh,Fh=clean(Vh,Fh,3000);Vh=tau(trimesh.Trimesh(Vh,Fh,process=False),4).vertices;Vh=np.array(Vh)
Vh,Fh=simp(Vh,Fh,34000);Y=511-Vh[:,1]
wf=sm(28,22,np.abs(Vh[:,0]))*sm(243,249,Y)*sm(293,288,Y)*sm(8,22,Vh[:,2]);nose=np.exp(-(Vh[:,0]**2+(Y-275)**2)/22);Vh=smooth(Vh,Fh,wf*(1-nose),60)
Y=511-Vh[:,1];k=Y>294.5;c=Vh[(Y>296)&(np.abs(Vh[:,0])<14)].mean(0);Vh[k,1]-=(Y[k]-294.5)*3.2
t=sm(294,297,Y);Vh[:,0]*=1-t*.0
W0=lambda n,b:np.eye(24)[np.full(n,BI[b])]
Wh=W0(len(Vh),'hd');t=sm(291,300,511-Vh[:,1])*(np.hypot(Vh[:,0],Vh[:,2]-c[2])<17);Wh=Wh*(1-t)[:,None]+W0(len(Vh),'nk')*t[:,None]
# --- ตัว
d=np.load('../rm/fullw.npz');Vb,Fb,v0=d['v'],d['f'],d['v0'];Y=511-Vb[:,1];Y0_=511-v0[:,1]
tab=np.array([(300,0,40,-2,22),(312,0,40,-2,22),(336,3,31,-3,17),(348,3,31,-1,18),(360,1,35.5,-1,21),(372,-1,38.5,-2,24),(384,-.5,43,-2,28.5),(396,2,49.5,-2,32),(408,2,48.5,-2,35),(420,1.5,51,-2,37),(432,0,52,-2,36),(440,0,54,-2,38),(480,0,60,-2,60),(520,0,90,-2,90)],float)
cx,a_,zc,b_=[np.interp(Y,tab[:,0],tab[:,i]) for i in range(1,5)]
e=((Vb[:,0]-cx)/(a_+1.2))**2+((Vb[:,2]-zc)/(b_+1.2))**2
arm=(np.abs(Vb[:,0])>np.interp(Y,[318,336,360,400],[30,31.5,36,48]))&(Y<400)&(Vb[:,2]>-20.5)
bad=(Y0_<308.5)|((Vb[:,2]<zc)&(e>1)&~arm&(Y>318))|((Y<=330)&(Vb[:,2]<-23))|((Y>=400)&(e>1)&(Vb[:,2]<8)&(Y<486)&(np.abs(Vb[:,0])>40))|((Y>=436)&(Vb[:,2]<-34)&(Y<486))|((Y>440)&(Y<486)&(np.abs(Vb[:,0])>56))
Fb=Fb[~bad[Fb].any(1)];Vb,Fb=clean(Vb,Fb,4000);Vb,Fb=simp(Vb,Fb,90000);Vb,Fb=holes(Vb,Fb);Vb=np.array(tau(trimesh.Trimesh(Vb,Fb,process=False),6).vertices);Vb,Fb=simp(Vb,Fb,40000)
hole_s=None;Y=511-Vb[:,1];Vb=smooth(Vb,Fb,sm(-14,-19,Vb[:,2])*sm(306,312,Y)*sm(402,392,Y),25)
Y=511-Vb[:,1];X=Vb[:,0];Z=Vb[:,2];n=len(Vb)
# ข้อต่อ (จากภาพ)
P=lambda x,y,z:np.array([x-AX,511-y,z],float)
J=dict(hips=P(697,393,-3),sp=P(697,368,-3),ch=P(696,340,-4),nk=P(695,304,-3),hd=P(695,293,-1),cN=P(688,314,-4),cF=P(702,314,-4),aN=P(662,319,-6),aF=P(730,319,-6),eN=P(650,344,-5),eF=P(744,343,-5),hN=P(641,374,-2),hF=P(752,372,-2),lN=P(679,408,-3),lF=P(716,408,-3),kN=P(669,448,0),kF=P(723,448,0),fN=P(666,490,-3),fF=P(724,490,-3),tN=P(658,508,22),tF=P(734,508,22))
W=np.zeros((n,24));g=lambda b:BI[b]
# แขน = ชิ้นที่แยกจากลำตัวเมื่อตัดเหนือรักแร้
low=Y>331.5;Fl=Fb[low[Fb].all(1)];l=comp(Fl,n);lab=np.zeros(n,int)
for q,sx in(('N',-1),('F',1)):
    m=low&(Y<402)&((X<np.interp(Y,[331,336,348,360,372,384,396,402],[-24.5,-25,-29,-36,-41.5,-46,-48.5,-49])) if sx<0 else (X>np.interp(Y,[331,336,348,360,372,384,396],[30,30.5,35,38,39.5,43.5,52])));xf=Fb[(m[Fb].any(1)&~m[Fb].all(1)&(Y[Fb]>334).all(1))];print('คร่อม',len(xf));print('แขน',q,m.sum(),m.sum()/low.sum())
    A,E,H=J['a'+q],J['e'+q],J['h'+q];ax=nz(E-A);t=(Vb-A)@ax;up=(~low)&(X*sx>24)
    am=np.where(m,1.,np.where(up,sm(-7,7,t+ (np.abs(X)-35)*.25),0.));Wa=np.zeros((n,24));ke=sm(-6,6,(Vb-E)@nz(H-A));kh=sm(-3,3,(Vb-H)@nz(H-E))
    Wa[:,g('a'+q)]=1-ke;Wa[:,g('e'+q)]=ke*(1-kh);Wa[:,g('h'+q)]=ke*kh;lab[m]=1 if sx<0 else 2;W+=Wa*am[:,None]
arms=W.sum(1)
T=np.zeros((n,24));yv=Vb[:,1];ks=sm(J['sp'][1]-9,J['sp'][1]+9,yv);kc=sm(J['ch'][1]-10,J['ch'][1]+10,yv);kn=sm(J['nk'][1]-3,J['nk'][1]+5,yv)*(np.hypot(X,Z+2)<15)
T[:,g('hips')]=1-ks;T[:,g('sp')]=ks*(1-kc);T[:,g('ch')]=ks*kc*(1-kn);T[:,g('nk')]=kn
# ขา/กางเกง/ชายผ้านุ่ง
sd=sm(-7,7,X-2);sk=sm(392,430,Y);pant=sm(424,436,Y)
for q,sh in(('N',1-sd),('F',sd)):
    kk=sm(-10,10,J['k'+q][1]-yv);kf=sm(-4,4,J['f'+q][1]+3-yv);b=sk*(.55+.45*pant);T[:,g('l'+q)]+=sh*b*(1-kk);T[:,g('k'+q)]+=sh*b*kk*(1-kf);T[:,g('f'+q)]+=sh*b*kk*kf
T[:,0]*=1-sk*(.55+.45*pant)
W+=T*np.clip(1-arms,0,1)[:,None]
# ชายพกหน้า = โซ่ผ้า 0 (กระดูก 19,20)
zf=np.interp(Y,[392,400,408,420,432,444,456],[30,31,32,33,33,30,26]);fl=(np.abs(X-7)<27)&(Z>zf-np.abs(X-7)*.08)&(Y>392)&(lab==0);fw=sm(392,404,Y)*fl
lf=comp(Fb[(Y[Fb]>421).all(1)],n);sd_=np.where((np.abs(X-7)<8)&(Z>34)&(Y>432)&(Y<450))[0]
if len(sd_):m=np.isin(lf,np.unique(lf[sd_]))&(Y>421);print('ชายพก',m.sum());fw=np.where(Y>421,m*1.,fw)
c1=sm(420,434,Y);Wf=np.zeros((n,24));Wf[:,19]=1-c1;Wf[:,20]=c1;W=W*(1-fw)[:,None]+Wf*fw[:,None]
ar_=np.where(lab>0,1.,0.);cut=(ar_[Fb].max(1)!=ar_[Fb].min(1))&(Y[Fb]>338).any(1);print('ตัด',cut.sum());Fb=Fb[~cut]
nW=nz(W);A=sparse.csr_matrix((np.ones(len(Fb)*6),(np.r_[Fb[:,0],Fb[:,1],Fb[:,2],Fb[:,1],Fb[:,2],Fb[:,0]],np.r_[Fb[:,1],Fb[:,2],Fb[:,0],Fb[:,0],Fb[:,1],Fb[:,2]])),shape=(n,n));A.data[:]=1;A=sparse.diags(1/np.maximum(1,np.asarray(A.sum(1)).ravel()))@A
for _ in range(4):W=.5*W+.5*(A@W)
W/=W.sum(1,keepdims=True)
skinH=(sm(-1,2,(J['hN'][1]-Vb[:,1]))*(np.abs(X)>40)*(arms>.5)).astype(float)
fig=Fig(VW,S);fig.add('head',Vh,Fh,Wh,uvs=1.25);fig.add('body',Vb,Fb,W,skin=skinH,grp=arms,fs=(.35,2.5,.35))
# --- ผ้าหลัง: ความลึกจากผิวหลังสุดของทรงที่ปั้น
d=np.load('../rm/fullw.npz');q=d['v']@rot(180).T;zb,fi,_=rast(np.c_[q[:,0]+110,380-q[:,1],q[:,2]].astype(np.float32),d['f'].astype(np.int32),220,400)
ok=(fi>=0).astype(np.uint8);mq=np.zeros_like(ok);D=lambda x,y:(int(BX-0+0) and (x-BX+110,y-131));cv2.fillPoly(mq,[np.array([D(*a) for a in[(1440,250),(1486,250),(1520,285),(1550,350),(1535,366),(1490,330)]],np.int32)],1)
yy=np.arange(400)[:,None]+131;ok&=(mq==0);ok&=(yy>322).astype(np.uint8);zz=np.where(ok>0,zb,0).astype(np.float32);
for x in range(220): # นอกตัว: ใช้ค่าขอบ
    pass
nb_=cv2.GaussianBlur(zz,(0,0),5);wb=cv2.GaussianBlur(ok.astype(np.float32),(0,0),5);nb2=cv2.GaussianBlur(zz,(0,0),25);wb2=cv2.GaussianBlur(ok.astype(np.float32),(0,0),25);DZ=(nb_+nb2*.02)/(wb+wb2*.02+1e-6)
def zcape(o):
    def f(p):
        z=-cv2.remap(DZ,(110-p[:,0]).astype(np.float32).reshape(-1,1),(380-p[:,1]).astype(np.float32).reshape(-1,1),cv2.INTER_LINEAR)[:,0];Yp=511-p[:,1];return np.minimum(z,-24-6*sm(340,372,Yp)-8*sm(372,410,Yp))-o
    return f
u=lambda L:[(BX-(1440+(a-1504)/4),511-(132+b/4)) for a,b in L]
white=u([(1760,742),(1815,790),(1835,860),(1838,960),(1836,1150),(1838,1346),(1762,1320),(1700,1300),(1612,1296),(1560,1296),(1546,1290),(1572,1228),(1640,1100),(1700,950),(1735,850)])
red=u([(1860,800),(1925,850),(1945,900),(1962,960),(2030,1100),(2085,1262),(2000,1288),(1912,1312),(1895,1200),(1880,1080),(1866,960)])
cor=u([(2030,1040),(2095,1100),(2130,1140),(2162,1195),(2128,1230),(2098,1246),(2070,1190)])
IM=VW[4]['im'];A4=al(4)[:IM.shape[0],:IM.shape[1]]
def clothim(poly,fillbgr,occ): # ภาพผ้า: ถมส่วนที่กระบอกบัง/นอกขอบด้วยสีผ้า
    I=IM.copy();m=np.zeros(I.shape[:2],np.uint8)
    for o in occ:cv2.fillPoly(m,[(np.array(o)-[1504,0]).astype(np.int32)],1)
    bad=(A4<200)|(m>0);bad=cv2.dilate(bad.astype(np.uint8),np.ones((7,7)));g=(1-bad).astype(np.float32);pm=np.zeros_like(bad);cv2.fillPoly(pm,[(np.array([( (BX-a-1440)*4,(511-b-132)*4) for a,b in poly])).astype(np.int32)],1);g*=pm;b=cv2.GaussianBlur(I*g[...,None],(0,0),9)+np.array(fillbgr,np.float32)*.02;w_=cv2.GaussianBlur(g,(0,0),9)+.02;F=b/w_[...,None];s_=cv2.GaussianBlur(bad.astype(np.float32),(0,0),1.5)[...,None];return I*(1-s_)+F*s_
occ=[[(1504,480),(1690,480),(1800,640),(1880,760),(1912,850),(1832,912),(1770,850),(1660,720)],[(1800,640),(1990,830),(1930,850),(1840,740)]]
fig.CH=[[0,[[7,511-396,38],[7,511-425,43],[7,511-455,46]],1,16],[2,None,-1,40],[0,None,-1,22]]
def cloth(nm,poly,fc,inner,b0,ys,seg,o=0,edgegold=True):
    f=zcape(o);V,F,p,sd_=sheet(poly,f,3.2,1.6);px=np.tile(np.c_[(BX-p[:,0]-1440)*4,(511-p[:,1]-132)*4],(2,1));Yp=511-V[:,1];W=np.zeros((len(V),24));k=[sm(a-8,a+8,Yp) for a in ys[1:-1]]
    W[:,b0]=1;
    for i,kk in enumerate(k):W[:,b0+i+1]=W[:,b0+i]*kk;W[:,b0+i]*=1-kk
    # z+ = ด้านใน (หันเข้าตัว)
    t=1-np.r_[np.zeros(len(p)),np.ones(len(p))];fig.add(nm,V,F,W,src=(clothim(poly,fc,occ),px),tint=(t*.8,inner))
    cx=np.median(p[:,0]);return [[cx if y>ys[0] else cx,511-y,float(f(np.array([[np.median(p[np.abs(p[:,1]-(511-y))<8,0]) if (np.abs(p[:,1]-(511-y))<8).any() else cx,511-y]]))[0])] for y in ys]
fig.CH[1][1]=cloth('white',white,(205,228,244),(150,176,196),21,[322,372,415,456],3)
W24=None
c2=cloth('red',red,(40,30,150),(25,20,95),21,[322,372,415,456],3,o=1.2)
cloth('cor',cor,(35,30,140),(25,20,95),21,[322,372,415,456],3,o=-1.5)
fig.CH=fig.CH[:2]
# --- กระบอกลูกศร
def rod(A,B,r0,r1,n=24,prof=((0,1),(1,1))):
    A,B=np.array(A,float),np.array(B,float);d=nz(B-A);e=nz(np.cross(d,[0,0,1.]));g_=np.cross(e,d);V=[];F=[]
    for t,k in prof:
        r=(r0+(r1-r0)*t)*k;c=A+(B-A)*t;V+=[c+r*(np.cos(a)*e+np.sin(a)*g_) for a in np.linspace(0,2*np.pi,n,endpoint=False)]
    for i in range(len(prof)-1):
        for j in range(n):a,b=i*n+j,i*n+(j+1)%n;F+=[(a,a+n,b),(b,a+n,b+n)]
    V=np.array(V);F=np.array(F);nn=np.cross(V[F[0][1]]-V[F[0][0]],V[F[0][2]]-V[F[0][0]]);cen=A+(B-A)*np.mean([p[0] for p in prof[:2]])
    if nn@(V[F[0][0]]-cen)<0:F=F[:,::-1]
    return V,F
qx=lambda a,b,z:np.array([BX-(1440+(a-1504)/4),511-(132+b/4),z])
T0,T1=qx(1742,662,-40),qx(1865,862,-36);dq=nz(T1-T0)
prof=[(-.02,.6),(-.02,1.06),(.02,1.12),(.13,1.12),(.15,1.02),(.62,.98),(.64,1.08),(.93,1.02),(.98,.96),(.985,.7),(.985,.02)];Vq,Fq=rod(T0,T1,17.5,15.5,28,prof);qq=np.c_[(BX-Vq[:,0]-1440)*4,(511-Vq[:,1]-132)*4]
# ปาดแนวขวางให้อยู่ในภาพ (กันขอบฟ้า)
ctr=np.c_[(BX-T0[0]-1440)*4,(511-T0[1]-132)*4][0];dd=np.array([-(T1-T0)[0],-(T1-T0)[1]]);dd=dd/np.linalg.norm(dd);pp=np.array([-dd[1],dd[0]]);r_=qq-ctr;qq=ctr+np.outer(r_@dd,dd)+np.outer((r_@pp)*.7,pp)
fig.add('quiver',Vq,Fq,W0(len(Vq),'ch'),src=(IM,qq))
rng=np.random.RandomState(4);e=nz(np.cross(dq,[0,0,1.]));g_=np.cross(e,dq)
for i,(a,b) in enumerate([(-9,3),(-4,-5),(0,5),(5,-3),(10,4),(3,9)]):
    base=T0+e*a+g_*b;tip=T0-dq*(36+rng.rand()*7)+e*a*1.55+g_*b*1.4;V,F=rod(base+dq*6,tip,1.2,1.2,8);fig.add('sh%d'%i,V,F,W0(len(V),'ch'),col=(38,62,110),uvs=.5)
    dr=nz(tip-base);V,F=rod(tip,tip+dr*7,2.2,.1,10,((0,.4),(.02,1),(1,1)));fig.add('tp%d'%i,V,F,W0(len(V),'ch'),col=(40,165,245),uvs=.5)
    for a3 in(0,2.09,4.19):
        o=np.cos(a3+i)*e+np.sin(a3+i)*g_;L=[tip-dr*2+o*1,tip-dr*0+o*5.5,tip-dr*15+o*5.5,tip-dr*19+o*1];V=np.array(L+L);t_=nz(np.cross(dr,o))*.35;V[:4]+=t_;V[4:]-=t_;F=np.array([(0,1,2),(0,2,3),(4,6,5),(4,7,6)]);nn=np.cross(V[1]-V[0],V[2]-V[0]);F=F if nn@t_>0 else F[:,::-1];fig.add('f',V,F,W0(8,'ch'),col=np.array([(120,200,245),(215,236,250),(215,236,250),(120,200,245)]*2,float),uvs=.6)
fig.J=J
if __name__=='__main__':
    fig.bake(2048);import pickle;fig.vw=None;[p.pop('src',None) for p in fig.P];pickle.dump(fig,open('../rm/rama.pkl','wb'));fig.show('../c.jpg');cv2.imwrite('../rm/rama_t.png',fig.T);print(len(fig.v),len(fig.f))
    U=1.94/371;f=lambda x,y:[(x-AX)*U,(511-y)*U]
    fc=dict(e=[f(679.2,263)+[8.6*U,6.6*U],f(711,263)+[8.6*U,6.6*U]],m=f(695,281.5)+[6.5*U,.006],s=[.56,.67,.42],l=[.42,.5,.3],c=(511-292)*U,z=10*U,pr=json.loads('[[0.178,0,0],[0.1731,0.2491,0.2844],[0.1862,0.2282,0.2928],[0.2911,0.2898,0.0882],[0.2931,0.2778,0.0795]]'));wp=wpack(*relief('../rm/w_bow_r.png',(1238,600),(1282.7,742),(1364,664),(1296.5,841),1.0));gp=lambda q,x,y,z:list((P(x,y,z)-J['h'+q])*U)
    fig.save('rama',U,fc,extra=dict(wpn=wp,gp=dict(N=gp('N',639,385,3),F=gp('F',753,383,3))))
