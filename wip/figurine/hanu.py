from bf import *
c=gl.H;c.AX=638;c.SX=1100;c.BX=1536;NB=26
fw=lambda p,mir,tp:1-sm(26,18,np.abs(p[:,0]))*sm(8,16,p[:,2])*sm(170,176,354-p[:,1])*sm(218,213,354-p[:,1])*(tp==0)
VW={0:view(c,'h',0,w=1.7),2:view(c,'h',2,mir=1),4:view(c,'h',4)}
hd=(2,2) # มุมข้าง/หลังของหัวใช้ภาพปรับสัดส่วน
A2=view(c,'h',2,mir=1,tf=(1100,.924,.924,17.96),wf=lambda p,m,tp:(tp==0)*fw(p,m,tp)*(1-sm(40,44,np.abs(p[:,0]))*(354-p[:,1]<184)));A4=view(c,'h',4,tf=(1534,.96,.86,32.5),wf=lambda p,m,tp:(tp==0)*1.)
VW[2]['wf']=lambda p,m,tp:(tp!=0)*(1-.9*(np.abs(p[:,0])<IT(354-p[:,1],[(266,37),(272,42),(282,46),(290,49),(300,51),(318,52)],1))*sm(268,274,354-p[:,1])*sm(320,316,354-p[:,1]));VW[4]['wf']=lambda p,m,tp:(tp!=0)*1.;VW[0]['wf']=lambda p,m,tp:np.where(tp!=0,p[:,1]<354-219,1.)
A4['cx']=1534;VW[12]=A2;VW[14]=A4
cutview(c,VW[2],2,[(1112,262),(1128,262),(1200,200),(1200,320),(1118,320)]);cutview(c,VW[4],4,[(1528,266),(1545,266),(1546,310),(1552,325),(1540,342),(1522,338),(1518,320),(1526,300)])
Vh,Fh=head(c,'hh',lambda X,Y,Z:Y<217,lambda X,Y,Z:np.maximum(sm(30,24,np.abs(X))*sm(172,178,Y)*sm(4,14,Z)*(1-.8*np.exp(-((X-2)**2+(Y-191)**2)/30)),.8*sm(203,210,Y)),nt=32000)
Wh=one(len(Vh),'hd',NB)
P=lambda x,y,z:np.array([x-c.AX,c.FY-y,z],float)
J=dict(hips=P(638,278,5),sp=P(638,258,5),ch=P(638,238,4),nk=P(638,219,3),hd=P(638,211,3),cN=P(629,224,3),cF=P(647,224,3),aN=P(607,231,3),aF=P(669,231,3),eN=P(587,255,1),eF=P(692,255,1),hN=P(577,272,9),hF=P(701,272,9),lN=P(622,290,5),lF=P(654,290,5),kN=P(609,313,4),kF=P(669,313,4),fN=P(606,335,2),fF=P(671,335,2),tN=P(592,350,30),tF=P(686,350,30))
Vb,Fb=bodymesh(c,'hb',lambda X,Y,Z:(Y<218.5)|((Y<224)&(Z>14+(Y-219)*2.2))|((Z<-15.2)&(Y>262)&(Y<327)),nt=36000)
W,Fb,lab,arms=weights(c,Vb,Fb,J,[(250,-28),(262,-33.5),(272,-41),(282,-46),(290,-49.5),(300,-51)],[(250,28),(262,33),(272,42),(282,48),(290,50.5),(300,52)],250.5,304,0,(274,300),(296,308),NB,sc=.72,cutY=2)
X,Y,Z=Vb[:,0],c.FY-Vb[:,1],Vb[:,2];fl=((np.abs(X+1.5)<17.5)&(Z>30.5)&(Y>274)&(lab==0));lf=comp(Fb[(Y[Fb]>306).all(1)],len(Vb));s_=np.where((np.abs(X)<4)&(Z>28)&(Y>312)&(Y<317))[0]
fw_=sm(274,284,Y)*fl
if len(s_):m=np.isin(lf,np.unique(lf[s_]))&(Y>306);print('ชายพก',m.sum());fw_=np.where(Y>306,m*1.,fw_)
c1=sm(288,300,Y);Wf=np.zeros((len(Vb),NB));Wf[:,19]=1-c1;Wf[:,20]=c1;W=wsm(W*(1-fw_)[:,None]+Wf*fw_[:,None],Fb,9)
fig=Fig(VW,c.S);fig.add('head',Vh,Fh,Wh,uvs=1.25);fig.add('body',Vb,Fb,W,grp=arms,fs=(.35,2.5,.35))
Vn,Fn=rod((-.5,c.FY-226,2),(0,c.FY-209,2),15,13.5,28,((0,1),(.2,1),(.4,1),(.6,1),(.8,1),(1,1)));q=sm(c.FY-221,c.FY-213,Vn[:,1])[:,None];fig.add('neck',Vn,Fn,one(len(Vn),'ch',NB)*(1-q)+one(len(Vn),'hd',NB)*q,col=(196,190,216),uvs=.5)
tp=[(1108,268),(1113,274),(1119,285),(1129.5,296),(1145.7,300),(1161.8,294.8),(1170,281),(1169,266),(1163,251),(1155,237),(1152.4,225),(1158,215.5),(1169,213),(1179,221),(1183,233)];tx=np.interp(range(15),[0,4,8,14],[0,2,8,14])
Vt,Ft,ut=tube([(x,c.FY-y,c.SX-px) for (px,y),x in zip(tp,tx)],np.interp(range(15),[0,2,12,13,13.6,14],[6.6,6.2,5.2,4.6,3.4,1]),20,64)
L=np.array([(x,c.FY-y,c.SX-px) for (px,y),x in zip(tp,tx)]);CP=L[[0,3,6,9,11,14]];k=np.r_[np.repeat(ut,20),1.]*14;kn=[0,3,6,9,11,14];Wt=np.zeros((len(Vt),NB));Wt[:,21]=1
for i in range(1,5):q=sm(kn[i]-1.4,kn[i]+1.4,k);Wt[:,21+i]=Wt[:,20+i]*q;Wt[:,20+i]*=1-q
sh=(1-sm(0,1.6,k))[:,None];fig.add('tail',Vt,Ft,Wt,col=np.array([246,244,250.])*(1-sh)+np.array([176,180,205.])*sh,uvs=.6)
fig.CH=[[0,[[-1.5,c.FY-274,33],[-1.5,c.FY-294,34],[-1.5,c.FY-319,35]],1,13],[0,CP.tolist(),0,0]]
fig.J=J
if __name__=='__main__':
    finish(fig,'hanu');U=1.66/220;f=lambda x,y:[(x-c.AX)*U,(c.FY-y)*U]
    fc=dict(e=[f(625.5,184)+[8.6*U,5.6*U],f(655,184)+[8.6*U,5.6*U]],m=f(641,205)+[10*U,.012],s=[.93,.84,.84],l=[.75,.35,.36],c=(c.FY-212)*U,z=12*U,pr=[[.18,0,0],[.17,.2,.2],[.17,.2,.2],[.17,.12,.09],[.17,.12,.09]])
    wp=wpack(*rrel('../rm/w_mace_h.png',(888,622),(918,684),(1077,652),(894,694),1.0));gp=lambda q,x,y,z:list((P(x,y,z)-J['h'+q])*U)
    fig.save('hanu',U,fc,extra=dict(wpn=wp,gp=dict(N=gp('N',577,286,14),F=gp('F',701,286,14))))
