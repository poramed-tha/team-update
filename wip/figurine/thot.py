from bf import *
c=gl.TT;c.AX=655;c.SX=1100;c.BX=1538;NB=26;K=.945
TL=[(305.5,-33),(318,-37),(330,-46),(346,-62),(358,-68)];TR=[(305.5,31),(318,36),(330,46),(346,62),(358,68)]
fw=lambda p:1-sm(30,22,np.abs(p[:,0]-2))*sm(4,14,p[:,2])*sm(226,232,412-p[:,1])
VW={0:view(c,'t',0,w=1.7),2:view(c,'t',2,mir=1,wf=lambda p,m,tp:(tp==1)*np.where(412-p[:,1]>357,1.,sm(1,-2,np.abs(p[:,0]-2)-IT(412-p[:,1],TR,1))*sm(-17,-10,p[:,2]))),4:view(c,'t',4,tf=(1538,1,.979,13.1)),12:view(c,'t',2,mir=1,tf=(1100,K,K,162.6-151*K),wf=lambda p,m,tp:(tp==0)*fw(p))}
cutview(c,VW[2],2,[(1092,268),(1112,252),(1145,258),(1186,402),(1150,395),(1121,345),(1116.5,330),(1106,318),(1095,300)]);cutview(c,VW[2],2,[(1050,140),(1186,140),(1186,266),(1050,266)])
Ty=lambda y:.979*y+13.1
cape=[(a,Ty(b)) for a,b in[(1527,273),(1523,292),(1515,315),(1503,334),(1490,349),(1478,365),(1469,381.5),(1490,373.5),(1507,376.5),(1525,383),(1545,389.5),(1560,384.5),(1575,379.5),(1577,371.5),(1592,373.5),(1615.5,381.5),(1603,364),(1592,346),(1578,329),(1567,311),(1560,292),(1555,272),(1541,280)]]
im4=dict(VW[4]);cutview(c,VW[4],4,cape)
P=lambda x,y,z:np.array([x-c.AX,c.FY-y,z],float)
J=dict(hips=P(657,335,9),sp=P(657,318,9),ch=P(656,297,5),nk=P(656,277,1),hd=P(656,267,1),cN=P(641,284,1),cF=P(671,284,1),aN=P(613,290,-1),aF=P(697,290,-1),eN=P(592,316,-1),eF=P(716,312,-1),hN=P(571,335,1),hF=P(737,329,1),lN=P(636,350,8),lF=P(677,350,8),kN=P(621,375,6),kF=P(693,375,6),fN=P(613,399,0),fF=P(697,399,0),tN=P(600,411,28),tF=P(711,411,28))
bad=lambda X,Y,Z:Y<0
Vb,Fb=bodymesh(c,'tbc',bad,nt=27000,tk=3)
W,Fb,lab,arms=weights(c,Vb,Fb,J,TL,TR,305.5,358,2,(332,356),(358,372),NB,sc=.95,cutY=900)
X,Y,Z=Vb[:,0],c.FY-Vb[:,1],Vb[:,2];fl=((np.abs(X-5)<18)&(Z>33)&(Y>336)&(lab==0));fw_=sm(336,350,Y)*fl;lf=comp(Fb[(Y[Fb]>370).all(1)],len(Vb));s_=np.where((np.abs(X-6)<4)&(Z>30)&(Y>373)&(Y<379))[0]
if len(s_):m=np.isin(lf,np.unique(lf[s_]))&(Y>370);print('ชายพก',m.sum());fw_=np.where(Y>370,m*1.,fw_)
c1=sm(352,366,Y);Wf=np.zeros((len(Vb),NB));Wf[:,19]=1-c1;Wf[:,20]=c1;W=wsm(W*(1-fw_)[:,None]+Wf*fw_[:,None],Fb,8)
def ovb(p,n):
    y=412-p[:,1];g=np.maximum(sm(.35,.7,n[:,1])*sm(273,270,y),sm(275,272.5,y)*sm(6,0,p[:,2])*sm(20,24,np.abs(p[:,0]-1)));b=sm(0,-.35,n[:,2])*sm(-6,-12,p[:,2])*sm(324,327,y)*sm(376,372,y)*(np.abs(p[:,0])<62);cc=np.where((y<352)[:,None],[[150,78,128]],[[92,44,70]]);cc=np.where(((y>349)&(y<354))[:,None],[[45,160,225]],cc);w=np.maximum(g,b);return w,np.where((g>b)[:,None],[[38,140,205]],cc)
import thead;from thead import heads
DY=11.;HDS=[('roar',656.5,244,14,1.,0,0,40,8000,1.6),('smirk',656.5,209,0,.7,0,-.05,66,3200,1.),
 ('calm',622,216,-9,.56,-.18,0,66,2000,.95),('smirk',691,216,-9,.56,.18,0,66,2000,.95),('smirk',621.5,243.5,0,.56,-.3,0,48,2000,.95),('calm',691.5,243.5,0,.56,.3,0,48,2000,.95),
 ('calm',598,247,-16,.6,-.62,0,66,2000,.95),('smirk',715,247,-16,.6,.62,0,66,2000,.95),('smirk',628,238,-35,.6,-1.15,0,60,1800,.8),('calm',685,238,-35,.6,1.15,0,60,1800,.8)]
fig=Fig(VW,c.S);Q2=Vb.copy()
for q,l in(('N',1),('F',2)):
    m=lab==l;A,E,H=J['a'+q],J['e'+q],J['h'+q];d1,d2=nz(E-A),nz(H-E);v=Vb[m];lo_=((v-E)@nz(H-A)>0)[:,None];p1=A+((v-A)@d1)[:,None]*d1;p2=E+((v-E)@d2)[:,None]*d2;ax=np.where(lo_,p2,p1);hl=np.linalg.norm(H-E);al=(ax-E)@d2;ax=np.where((lo_[:,0]&(al>hl))[:,None],E+(hl+(al-hl)*.72)[:,None]*d2,ax);Q2[m]=ax+(v-ax)*.7
heads(fig,NB,one,c.FY,c.AX,dy=DY,gain=1.1,HD=HDS);fig.add('body',Vb,Fb,W,grp=arms,fs=(.35,2.5,.35),nb=.86,nbm=(lab>0)*1.,dn=.05,src2=(VW[0]['im'],fig.px(0,Q2)[:,:2],(lab>0)*1.),ovr=ovb);fig.P.insert(1,fig.P.pop())
Vn,Fn=rod((1,c.FY-288,0),(1,c.FY-260,1),21,16,28,((0,1),(.2,1),(.4,1),(.6,1),(.8,1),(1,1)));q=sm(c.FY-280,c.FY-270,Vn[:,1])[:,None];fig.add('neck',Vn,Fn,one(len(Vn),'ch',NB)*(1-q)+one(len(Vn),'hd',NB)*q,col=(34,74,48),uvs=.5)
# แขนหลัง 8 ข้าง: ใช้ท่อนแขน+กำปั้นของแขนหลักย่อวางตามตำแหน่งในชีต
def armt(q,sx):
    A,E,H=J['a'+q],J['e'+q],J['h'+q];m=(lab==(1 if sx<0 else 2))&((Vb-(A*.85+E*.15))@nz(E-A)>0);f=Fb[m[Fb].all(1)];V,F=clean(Vb,f,300);V,F=holes(V,F);V,F=simp(V,F,2400);d=nz(H-E);t=cKDTree(Vb[m]);al=(Vb[m]-E)@d;hl=np.linalg.norm(H-E);al=np.where(al>hl,hl+(al-hl)*.72,al)[:,None]*d;PX=fig.px(0,E+al+(Vb[m]-E-al)*.74)[:,:2];return V,F,(A*.85+E*.15),d,PX[t.query(V)[1]]
N=c.FY
def blob(L,h=.9):
    from skimage.measure import marching_cubes;from scipy.ndimage import gaussian_filter
    A=np.array([x for l in L for x in l[:2]]);lo=A.min(0)-14;n=np.ceil((A.max(0)+14-lo)/h).astype(int);P_=np.stack(np.meshgrid(*[lo[i]+np.arange(n[i])*h for i in range(3)],indexing='ij'),-1);E=0
    for a,b,r0,r1 in L:t=np.clip(((P_-a)@(b-a))/((b-a)@(b-a)),0,1);D=np.linalg.norm(P_-a-t[...,None]*(b-a),axis=-1)-(r0+(r1-r0)*t);E=E+np.exp(-D/1.6)
    v,f,_,_=marching_cubes(gaussian_filter(-1.6*np.log(E+1e-12),1.),0.);v=v*h+lo;m=trimesh.Trimesh(v,f,process=True);m.invert() if m.volume<0 else 0;return simp(np.array(m.vertices),np.array(m.faces),3500)
for q,sx,L in(('N',-1,[((602,276),(565,242)),((597,290),(542,266)),((592,301),(537,298)),((583,316),(542,322))]),('F',1,[((705,274),(740,247)),((712,291.5),(758.5,270.5)),((720,304.7),(761,302)),((734,322),(757,326))])):
    V0,F0,o,d,PX=armt(q,sx);r=(V0-o)@d;ln=r.max();RD=[]
    for i,(a,b) in enumerate(L):
        if i==3:a=(a[0]-sx*8,a[1]-3)
        zb=-13+i*.5;a=np.array([a[0]-c.AX,N-a[1],-15.]);b=np.array([b[0]-c.AX,N-b[1],-9.]);D=nz(b-a);a=b+(a-b)*(1.25 if i<3 else 1.1);k=np.linalg.norm(b-a)/ln;ax=np.cross(d,D);s_=np.linalg.norm(ax);co=d@D;Kx=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]);R=np.eye(3)+Kx+Kx@Kx*((1-co)/max(1e-9,s_**2));w=V0-o;al=(w@d)[:,None]*d;w=(al*k+(w-al)*(.72 if i<3 else .55));V=w@R.T+a;rt=(w@d)<9;RR=np.percentile(np.linalg.norm(w[rt]-(w[rt]@d)[:,None]*d,axis=1),85)
        fig.add('arm%s%d'%(q,i),V,F0,one(len(V),'ch',NB)*.85+one(len(V),'c'+q,NB)*.15,uvs=.7,src=(VW[0]['im'],PX),nb=.86);RD.append((b+(a-b)*.86,np.array([sx*26+1,N-(283+i*6.5),-9.]),7.2,8.4))
    fig.add('jo'+q,*blob(RD),one(1,'ch',NB),col=(58,112,72),uvs=.5);fig.P[-1]['W']=one(len(fig.P[-1]['V']),'ch',NB)*.85+one(len(fig.P[-1]['V']),'c'+q,NB)*.15
zf=lambda x,y:np.interp(y,[270,300,320,350,386],[-20.5,-24.5,-29,-42,-58])+np.clip(np.abs(x-2)/70,0,1)**2*10
fig.CH=[[0,[[4,N-338,40],[4,N-358,39],[5,N-381,38]],1,16],cloth(fig,c,'cape',cape,zf,[284,312,338,362,390],21,NB,(35,30,200),(28,22,110),im4,par=2,hw=48,seg=10)]
fig.J=J
if __name__=='__main__':
    finish(fig,'thot');U=1.88/250;f=lambda x,y:[(x-c.AX)*U,(N-y)*U]
    fc=dict(e=[f(645.9,242.8+DY)+[7.4*U,4.6*U],f(667.1,242.8+DY)+[7.4*U,4.6*U]],m=f(656.5,256+DY)+[9*U,.01],s=[.26,.44,.22],l=[.45,.2,.15],c=(N-272)*U,z=12*U,pr=[[.18,0,0],[.17,.2,.2],[.17,.2,.2],[.17,.14,.11],[.17,.14,.11]])
    wp=wpack(*rrel('../rm/w_mace_t.png',(972,800),(1012.5,881.7),(1097,817.5),(993.5,898.3),1.1,hs=.6));gp=lambda q,x,y,z:list((P(x,y,z)-J['h'+q])*U)
    fig.save('thot',U,fc,extra=dict(wpn=wp,gp=dict(N=gp('N',557,341,1),F=gp('F',750,340,1))))
