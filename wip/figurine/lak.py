from bf import *
c=gl.L;c.AX=691;c.SX=1112;c.BX=1539;NB=24
fw=lambda p,m,tp:1-sm(24,17,np.abs(p[:,0]))*sm(4,12,p[:,2])*sm(180,186,386-p[:,1])*sm(222,217,386-p[:,1])*(tp==0)
sk=lambda p,m,tp:1-1.*sm(316,320,386-p[:,1])*sm(345,341,386-p[:,1])*sm(26,32,np.abs(p[:,0]))
TL=[(250,21),(262,25),(272,29),(281,32),(291,35),(304,39)];hm=lambda p,m,tp:1-(tp==1)*sm(264,268,386-p[:,1])*sm(306,303,386-p[:,1])*(np.abs(p[:,0])<IT(386-p[:,1],TL,1))*sm(-7.5,-5,np.abs(p[:,0])-IT(386-p[:,1],TL,1))
VW={0:view(c,'l',0,w=1.7,wf=hm),2:view(c,'l',2,mir=1,wf=lambda p,m,tp:fw(p,m,tp)*sk(p,m,tp)),4:view(c,'l',4)};im4=dict(VW[4])
cutview(c,VW[0],0,[(622,102),(762,102),(762,150),(700,150),(693,144),(689,144),(682,150),(622,150)]);cutview(c,VW[0],0,[(713,222),(722,216),(726,203),(760,205),(760,250),(722,250),(716,236)])
cutview(c,VW[2],2,[(1132,228),(1137,218),(1142,203),(1184,195),(1184,360),(1150,356),(1132,318)])
sash=[(1530,277),(1545,279),(1566,283),(1574,300),(1581,316),(1586.5,333),(1583,341),(1567,349),(1552,356),(1546,346),(1540.5,335),(1535,312),(1532,295)]
cutview(c,VW[4],4,[(1478,205),(1505,199),(1513,214),(1522,218),(1568,280),(1549,297),(1497,241),(1478,225)]);cutview(c,VW[4],4,sash)
from lhead import *
OY=c.FY-202.;Vs,Fs=lskin();Vs=Vs+[0,OY,0]
VW[0]['wf']=lambda p,m,tp:np.where(tp==0,sm(21.6,20.2,np.abs(p[:,0]))*sm(2,7,p[:,2]),hm(p,m,tp)*np.where(tp==2,sm(151,155,c.FY-p[:,1]),1.));VW[2]['wf']=lambda p,m,tp:np.where(tp==0,0.,sk(p,m,tp));VW[4]['wf']=lambda p,m,tp:(tp!=0)*1.
VW[12]=view(c,'l',2,mir=1,tf=(1112,1,.86,33.6),wf=lambda p,m,tp:(tp==0)*sm(12,5,p[:,2]))
I_=VW[12]['im'];m_=np.zeros(I_.shape[:2],np.float32);cv2.fillPoly(m_,[((np.array([(1080,186),(1093,184),(1103,191),(1105,199),(1101,207),(1088,209),(1080,206)])-[c.X0[2],c.Y0[2]])*c.S).astype(np.int32)],1.);k_=cv2.dilate(m_,np.ones((9,9)));g_=((VW[12]['raw']>200)&(k_<.5)&(I_[...,2]>200)&(I_[...,1]>150)).astype(np.float32);b_=cv2.GaussianBlur(I_*g_[...,None],(0,0),16)/(cv2.GaussianBlur(g_,(0,0),16)[...,None]+1e-4);k_=cv2.GaussianBlur(k_,(0,0),2.5)[...,None];VW[12]['im']=(I_*(1-k_)+b_*k_).astype(np.float32)
d_=np.load('../rm/lfullw.npz');Vh,Fh=d_['v'],d_['f'];x_,y_,z_=Vh[:,0],c.FY-Vh[:,1],Vh[:,2];ph_=np.degrees(np.arctan2(np.abs(x_),z_));rm_=((y_>np.interp(ph_,[0,12,26,48,75,105,128,134],[183,180.5,180,183,187.5,188.5,189.5,217]))&(z_>-21))|(y_>217)|((x_>17)&(z_<-9)&(y_>199));Vh,Fh=clean(Vh,Fh[~rm_[Fh].any(1)],3000);Vh=np.array(tau(trimesh.Trimesh(Vh,Fh,process=False),4).vertices);Vh,Fh=simp(Vh,Fh,20000)
P=lambda x,y,z:np.array([x-c.AX,c.FY-y,z],float)
J=dict(hips=P(691,284,-1),sp=P(691,266,-1),ch=P(691,248,-3),nk=P(691,229,-6),hd=P(691,219,-5),cN=P(683,234,-6),cF=P(700,234,-6),aN=P(667,239,-7),aF=P(716,239,-7),eN=P(653,262,-6),eF=P(730,262,-6),hN=P(648,281,-2),hF=P(735,281,-2),lN=P(678,302,0),lF=P(704,302,0),kN=P(668,338,0),kF=P(715,338,0),fN=P(665,370,-6),fF=P(719,370,-6),tN=P(653,385,24),tF=P(730,385,24))
Vb,Fb=bodymesh(c,'lbc',lambda X,Y,Z:Y<0,nt=34000,tk=3)
W,Fb,lab,arms=weights(c,Vb,Fb,J,[(250,-21),(262,-25),(272,-29),(281,-32),(291,-35.5),(300,-39)],[(250,21),(262,24.5),(272,29),(281,31.5),(291,34),(300,37)],250.5,304,0,(280,316),(320,332),NB,sc=.75,cutY=900)
X,Y,Z=Vb[:,0],c.FY-Vb[:,1],Vb[:,2];fl=((np.abs(X)<16)&(Z>25)&(Y>284)&(lab==0));lf=comp(Fb[(Y[Fb]>328).all(1)],len(Vb));s_=np.where((np.abs(X)<4)&(Z>27)&(Y>331)&(Y<337))[0];fw_=sm(284,296,Y)*fl
if len(s_):m=np.isin(lf,np.unique(lf[s_]))&(Y>328);print('ชายพก',m.sum());fw_=np.where(Y>328,m*1.,fw_)
c1=sm(302,316,Y);Wf=np.zeros((len(Vb),NB));Wf[:,19]=1-c1;Wf[:,20]=c1;W=wsm(W*(1-fw_)[:,None]+Wf*fw_[:,None],Fb,8)
def hpost(p,n,C):
    y=c.FY-p[:,1];B_,G_,R_=C.T;L=C.mean(1);ph=np.degrees(np.arctan2(np.abs(p[:,0]),p[:,2]));ed=np.interp(ph,[0,14,30,60,90,130],[182,178.5,175.5,177,182,186]);sk_=(B_>R_*.48)*(R_>85)*sm(-1.2,.2,y-ed);rd=(y<150)*(R_>G_*1.25)*(B_>G_*.8);d=np.array([38,31,44.])*np.clip(.75+.25*L/150,.7,1.15)[:,None];w=np.clip(sk_,0,1)[:,None];C=C*(1-w)+d*w;t_=(cv2.blur(rd.astype(np.float32).reshape(-1,1),(1,1)))[:,:1]*.85;return C*(1-t_)+L[:,None]*np.array([1.,.86,1.08])*t_
fig=Fig(VW,c.S);fig.add('skin',Vs,Fs,one(len(Vs),'hd',NB),uvs=1.7);fig.add('body',Vb,Fb,W,grp=arms,fs=(.35,2.5,.35));fig.add('hair',Vh,Fh,one(len(Vh),'hd',NB),uvs=1.15,post=hpost)
Vq_,Fq_=nape(OY);fig.add('nape',Vq_,Fq_,one(len(Vq_),'hd',NB),col=np.array([31,27,41.])*np.clip(.9+.35*(Vq_[:,1:2]-OY)/16,.6,1.3),uvs=.5)
for V_,F_,C_ in drops(OY):fig.add('ear',V_,F_,one(len(V_),'hd',NB),col=C_,uvs=.6)
Vn,Fn=rod((0,c.FY-234,-6),(0,c.FY-213,-7),12.5,10,28,((0,1),(.2,1),(.4,1),(.6,1),(.8,1),(1,1)));q=sm(c.FY-229,c.FY-220,Vn[:,1])[:,None];fig.add('neck',Vn,Fn,one(len(Vn),'ch',NB)*(1-q)+one(len(Vn),'hd',NB)*q,col=(140,180,232),uvs=.5)
Q=lambda x,y,z:(c.BX-x,c.FY-y,z);quiver(fig,c,VW[4]['im'],Q(1512,229,-36),Q(1553,288,-32),12.6,11.2,NB,ln=27,k=.74,cols=((40,80,140),(60,170,240),(170,220,250),(70,160,235)))
zf=lambda x,y:np.interp(y,[262,285,310,352],[-21.5,-24.5,-33,-43])
fig.CH=[[0,[[0,c.FY-284,30],[0,c.FY-309,32],[0,c.FY-339,34]],1,13],cloth(fig,c,'sash',sash,zf,[274,300,326,355],21,NB,(60,110,30),(40,72,16),im4,hw=20)]
fig.J=J
if __name__=='__main__':
    finish(fig,'lak');U=1.82/264;f=lambda x,y:[(x-c.AX)*U,(c.FY-y)*U]
    fc=dict(e=[f(679.6,202)+[7.6*U,5.4*U],f(703.6,202)+[7.6*U,5.4*U]],m=f(691.4,214.3)+[4.6*U,.006],s=[.97,.79,.63],l=[.80,.47,.40],c=(c.FY-219)*U,z=10*U,pr=[[.16,0,0],[.155,.19,.18],[.155,.19,.18],[.16,.1,.08],[.16,.1,.08]])
    wp=wpack(*relief('../rm/w_bow_l.png',(1250,478),(1290.3,594.3),(1393.2,512.8),(1321,699),1.0,thr=(-1,14)));gp=lambda q,x,y,z:list((P(x,y,z)-J['h'+q])*U)
    fig.save('lak',U,fc,extra=dict(wpn=wp,gp=dict(N=gp('N',645,291,1),F=gp('F',738,291,1))))
