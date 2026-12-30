from hh import *
gd={0:[[(100,1090),(300,1090),(300,1210),(100,1210)],[(570,1090),(780,1090),(780,1210),(570,1210)]]}
strap=[(415,395),(450,395),(530,470),(522,500),(500,470),(433,420),(366,470),(345,500),(338,470)]
s=B(3,skh=0,white=0,fgain=.8,skin=(84,120,88),sk1=.1,gs=.5,gh=.42,kz=1.25,kr={'a':1.34,'e':[1.4,1.4,1.35,1.3,1.25,1.2,1.2],'l':1.3,'k':1.4},fs=1.25,headz=14,noskin={0:[strap]},gold=gd,fx2=(405,215));Y=s.Y;cx=433
hsel=s.W[:,[BI['hd'],BI['nk']]].sum(1)
colp=[(352,300),(400,316),(433,320),(466,316),(512,298),(540,330),(530,378),(480,388),(455,400),(433,436),(411,400),(388,388),(330,378),(322,340)]
arm0=[[(225,370),(325,370),(325,450),(225,440)],[(535,370),(640,370),(640,440),(535,450)],[(170,465),(260,465),(270,545),(120,600)],[(600,465),(690,465),(740,600),(600,545)]]
body(s,560,1090,[(0,strap,3,3)],cover={0:arm0+[colp,[(240,290),(350,290),(350,365),(240,370)],[(515,290),(625,290),(625,370),(515,365)]],4:[[(200,365),(310,365),(310,450),(200,440)],[(525,365),(630,365),(630,440),(525,450)],[(150,180),(700,180),(700,350),(150,350)]]})
fl=[(385,570),(480,570),(495,740),(514,862),(433,940),(353,862),(371,740)];bk=[(433,463),(448,485),(480,476),(470,500),(490,515),(472,535),(476,552),(450,560),(433,582),(416,560),(390,552),(396,535),(376,515),(398,500),(388,476),(418,485)]
capeL=[(300,535),(250,620),(170,730),(110,850),(97,930),(118,985),(135,935),(165,912),(225,915),(236,760),(262,690),(300,600)]
band(s,'pant',['l','k'],545,875,24,w=[(545,58),(650,66),(760,66),(830,58),(875,52)],ratio=1.15,mir=None,im=None,cover={0:[fl,bk,[(200,540),(660,540),(640,770),(560,740),(500,640),(370,640),(300,740),(235,775)],[(230,780),(345,780),(345,960),(230,960)],[(520,780),(650,780),(650,960),(520,960)]],4:[[(150,460),(700,460),(700,1040),(150,1040)]]},hipb=(0,.3),lin=.6,base=(44,28,42))
R=dict(pool=('body','pant'),na=110,W=('pant',),lip=3,hang=True,cone=.75,smo=(2,2.5))
cv={0:[fl,bk,[(130,560),(222,560),(222,665),(130,665)],[(645,560),(730,560),(730,665),(645,665)]],4:[[(330,460),(505,460),(560,1040),(250,1040)]]}
pw=[(Y(520),100),(Y(600),150),(Y(680),190),(Y(775),200)]
s.wrap('hipP',Y(545),{0:[(236,772),(300,745),(335,690),(362,620),(400,590),(433,585),(466,590),(505,620),(540,690),(570,745),(630,772)],4:[(200,700),(260,690),(330,680),(421,680),(510,680),(590,690),(640,700)]},off=5,nr=18,cover={0:cv[0]+[[(240,560),(390,560),(360,640),(300,655),(245,665)],[(478,560),(620,560),(625,665),(560,650),(505,640)]],4:cv[4]},pw=pw,prof=[(0,-4),(.3,0),(.9,2),(.95,4),(1,3)],base=(120,30,110),**R)
s.wrap('hipG',Y(530),{0:[(246,664),(290,630),(330,600),(365,570),(395,555),(433,550),(471,555),(500,570),(540,605),(580,635),(626,664)],4:[(236,610),(290,580),(345,550),(421,545),(497,550),(550,580),(588,608)]},off=13,nr=14,cover=cv,pw=pw,prof=[(0,-6),(.35,0),(.9,2),(.95,4),(1,2)],z='gold',**R)
s.wrap('belt',Y(489),Y(538),off=7,pool=('body',),nr=12,na=90,prof=[(0,0),(.08,5),(.2,5),(.3,1),(.7,1),(.82,5),(.95,5),(1,0)],W='hips',cover={0:[bk],4:[[(330,455),(505,455),(515,560),(320,560)]]},pw=[(Y(538),108),(Y(489),100)],smo=(3,2.5),z='gold')
band(s,'cuff',['e','h'],528,566,8,off=2,smooth=.7,rmax=48,na=36,z='gold',prof=[(0,3),(.5,0),(1,3)])
band(s,'elb',['e','h'],497,522,6,off=2,w=[(497,44),(522,40)],na=36,z='gold',prof=[(0,2),(1,2)])
band(s,'arm',['a','e'],388,418,7,off=2,smooth=.7,rmax=60,na=40,z='gold',prof=[(0,2),(.5,0),(1,2)])
band(s,'boot',['k','f'],845,1125,30,off=1,w=[(845,54),(900,58),(950,54),(1010,42),(1050,40),(1062,48),(1095,50),(1125,42)],ratio=1.05,mir=None,na=44,z='gold',side=[(845,366,470,840),(930,370,468,935),(1010,372,458,1010),(1062,368,458,1062),(1125,365,455,1120)])
KN=[(288,786),(320,830),(320,868),(338,912),(252,962),(222,918),(245,875),(243,820)];KF=[(577,788),(620,820),(618,872),(646,922),(612,958),(530,908),(546,862),(546,832)]
for S_,P in(('N',KN),('F',KF)):s.sheet('kp'+S_,0,P,off=7,step=8,W=lambda V,S_=S_:s.nearp(V,('boot'+S_,'pant'+S_)),bump=3,ex=('eye','hip'),z='gold',d=1.1)
# รองเท้าทอง
for S_ in 'NF':
    k=(s.W[:13378][:,BI['f'+S_]]>.5);q=s.VP[:13378][k];A,B_=s.TJ['f'+S_],s.TJ['t'+S_];dr=nz((B_-A)*[1,0,1]);V=[];cs=[]
    for y0,g_,y1 in((0,.05,0),(0,1.1,0),(0,1.13,3),(0,1.13,14),(4,1.05,15),(10,1.05,24),(22,1.05,34),(34,1.04,46),(48,1.04,60),(62,1.05,76),(80,1.06,96)):
        h_=q[q[:,1]>=min(y0,q[:,1].max()-12)][:,[0,2]];hu=cv2.convexHull(h_.astype(np.float32))[:,0].astype(float);c=(hu.max(0)+hu.min(0))/2;L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(np.vstack([hu,hu[:1]]),axis=0),axis=1))];hc=np.vstack([hu,hu[:1]]);u=np.linspace(0,L[-1],400,endpoint=False);o=np.stack([np.interp(u,L,hc[:,a]) for a in(0,1)],1)-c;an=np.arctan2(o[:,1],o[:,0]);rr=np.hypot(*o.T);ix=np.argsort(an);th=np.arange(48)/48*2*np.pi-np.pi;r=G1(np.interp(th,an[ix],rr[ix],period=2*np.pi),1.5,mode='wrap')*g_;V.append(np.c_[c[0]+np.cos(th)*r,np.full(48,y1),c[1]+np.sin(th)*r]);cs.append(np.tile([c[0],30,c[1]],(48,1)))
    v=np.vstack(V);f=grid(len(V),48);f=orient(v,f,np.vstack(cs)[f].mean(1));n=vn(v,f);xa=405;xt=215;L=np.linalg.norm((B_-A)*[1,0,1]);zl=(v-A)@dr;yb2=np.where(s.al[2].max(1)>.5)[0].max()/s.S-6;w2=np.full(len(v),1.);px2=np.c_[(xa+zl*(xt-xa)/L*.92).clip(222,450),np.minimum(yb2-v[:,1],yb2-3)]
    s.add('shoe'+S_,v,f,s.wb('f'+S_,len(v)),{2:(px2,w2)},'gold',(40,120,190),im={2:s.clean(2)})
# เกราะไหล่
for S_,sx in(('N',-1),('F',1)):
    a_=s.TJ['a'+S_]+[sx*4,2,-2];th=np.arange(40)/40*2*np.pi;V=[];Q=[]
    for t in(0.04,.25,.5,.72,.9,1.,1.06,1.02):
        r=np.sin(min(t,1)*np.pi/2)*(1 if t<=1 else t);yy=np.cos(min(t,1)*np.pi/2)*38-(t-1>0)*(t-1)*60;V.append(a_+np.c_[np.cos(th)*r*60,np.full(40,yy)-np.cos(th)*sx*r*14,np.sin(th)*r*62]);Q.append(np.c_[295+np.cos(th)*sx*r*46*(-1),323-np.full(40,yy)*.55+12+np.sin(th)*r*8])
    v=np.vstack(V);f=grid(len(V),40);f=orient(v,f,np.tile(a_-[0,30,0],(len(f),1)));s.add('pad'+S_,v,f,s.near(v,n=30,r=60),{0:(np.vstack(Q),np.ones(len(v)))},'gold',im={0:s.clean(0)})
def Wb(V):return s.near(V,n=30,r=40)
s.sheet('col',0,colp,off=6,step=8,W=Wb,bump=3,edge=2,z='gold',ex=('eye','pad'))
# ผ้าคลุมหลัง + ข้าง
cp=[(345,466),(495,466),(520,610),(555,800),(592,1008),(505,1000),(421,1036),(335,1000),(203,1010),(250,840),(300,660)]
cb=s.newchain(0,[[0,Y(470),-95],[0,Y(640),-125],[0,Y(830),-140],[0,Y(1034),-146]],-1,.1);s.sheet('cape',4,cp,off=8,step=13,chain=cb,hang='out',bump=1,ex=('eye','arm','elb','cuff'))
for n_,P,sx in(('N',capeL,-1),('F',mirr(capeL,cx),1)):
    ch=s.newchain(0,[[sx*110,Y(535),-55],[sx*190,Y(680),-85],[sx*255,Y(830),-105],[sx*290,Y(985),-112]],0,.05);s.sheet('wc'+n_,0,P,off=0,step=13,chain=ch,zf=lambda x,y:np.interp(y,[Y(985),Y(760),Y(535)],[-112,-95,-60])-.0*x,bump=1,base=(110,25,100))
ch=s.newchain(0,[[0,Y(570),112],[0,Y(690),135],[0,Y(810),145],[0,Y(940),146]],1,.09);s.sheet('flap',0,fl,off=12,step=11,chain=ch,hang='out',bump=1.5,ex=('eye',))
s.sheet('buck',0,bk,off=8,step=5,bump=3,edge=3,ex=('flap',),d=1.2)
# เศียร: หมวก+มงกุฎ
hk=(s.W[:,4]>.6);HV=s.VP[hk];zc=(np.percentile(HV[:,2],2)+np.percentile(HV[:,2],98))/2-4*s.hsc;s.HC=np.array([0,s.LT[168,1],zc]);yT=HV[:,1].max();print('ยอดหัว',s.yb-yT,'กลาง z',zc,'หน้าผาก',s.yb-s.LT[10,1],'คิ้ว',s.yb-s.LT[105,1])
FB=s.yb-s.LT[10,1]+6
P0=len(s.P)
s.wrap('helm',yT-3,lambda t:Y(np.interp(np.sin(t),[-1,-.35,.05,.45,.75,1],[FB+88,FB+84,FB+62,FB+16,FB+2,FB-4])),off=5,pool=('body',),cz=zc,nr=12,na=64,prof=[(0,0),(.8,1),(.88,5),(.97,5),(1,2)],W='hd',cover={0:[[(388,196),(480,196),(480,300),(388,300)]],4:[[(370,245),(470,245),(470,350),(370,350)]]},smo=(1.2,2),z='gold',cap=5)
lathe(s,'crown',[(48,cx,1),(66,cx,4),(82,cx,8),(92,cx,13),(102,cx,14),(109,cx,11),(114,cx,24),(122,cx,28),(131,cx,25),(138,cx,18),(146,cx,22),(156,cx,32),(168,cx,43),(178,cx,48),(188,cx,45)],lambda y:zc-4,xc=0,z='gold',na=44)
# เศียรเล็ก
F_,mk,Fx=s.face();FC=(Fx*(1-mk[...,None])+F_*mk[...,None]).astype(np.float32);qf=(s.W[s.Q][:,:,[3,4]].sum(2).min(1)>.55)&(s.VP[s.Q][:,:,1].min(1)>Y(312));nv,nq=cc(s.VP,s.Q[qf]);u=np.unique(nq);mp=-np.ones(len(nv),int);mp[u]=np.arange(len(u));hv_,hf=fs.simplify(nv[u].astype(np.float32),tri(mp[nq]).astype(np.int32),target_count=1500);hv_=np.array(hv_,float);hf=np.array(hf);ey=[(p['v'],p['f']) for p in s.P if p['n']=='eye'];gp=[p for p in s.P[P0:]];HC=np.array([0,s.LT[168,1],zc]);fpx=lambda v:np.c_[((v[:,0]-s.fc[0])/s.wu+512).clip(2,1021),((s.fc[1]-v[:,1])/s.wu+512).clip(2,1021)]/s.S
def deci(p,n):
    v,f=fs.simplify(p['v'].astype(np.float32),p['f'].astype(np.int32),target_count=n);v=np.array(v,float);j=cKDTree(p['v']).query(v)[1];return v,np.array(f),{k:(a[j],b[j]) for k,(a,b) in p['src'].items()}
gq=[(p,)+deci(p,520) for p in gp]
for j,(x,y,z,yaw,sc) in enumerate([(-86,240,-34,-22,.84),(86,240,-34,22,.84),(-150,256,-82,-48,.78),(150,256,-82,48,.78),(-196,276,-142,-75,.7),(196,276,-142,75,.7),(-128,262,-168,-150,.74),(128,262,-168,150,.74),(0,246,-150,180,.86)]):
    a=np.radians(yaw);Rm=np.array([[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]]);X_=lambda v:(v-HC)*sc@Rm.T+[x,Y(y),z+zc]
    w=lambda v:s.wb('nk',len(v));s.add(f'xh{j}',X_(hv_),hf,w(hv_),{2:(fpx(hv_),np.ones(len(hv_)))},'skin',s.SK,im={2:FC},ao=.5,d=.8)
    for v,f in ey:s.add(f'xe{j}',X_(v),f,w(v),{2:(fpx(v),np.ones(len(v)))},'cloth',im={2:FC},d=1.)
    for p,v,f,src in gq:s.add(f"x{p['n']}{j}",X_(v),f,w(v),src,'gold',im=p['im'],d=.8)
# คอเชื่อมไหล่
for j,(x,y,z) in enumerate([(-86,300,-34),(86,300,-34),(-150,312,-82),(150,312,-82),(-194,326,-140),(194,326,-140),(-126,318,-160),(126,318,-160),(0,305,-145)]):
    A=np.array([x,Y(y-14),z+zc-6]);B2=np.array([x*.42,Y(372),-38.]);n0=len(s.P);rod(s,f'xn{j}',A,B2,30,46,4,'ch',na=20,nr=6,z='skin',base=s.SK,cap=2);p=s.P[-1];p['src']={};p['im']={};t=np.clip((p['v']-A)@nz(B2-A)/np.linalg.norm(B2-A),0,1);p['w'][:]=0;p['w'][:,BI['nk']]=1-t;p['w'][:,BI['ch']]=t
# แขนเสริม 3 คู่
q=s.Q;kp_=s.W[q][:,:,[BI[e+'F'] for e in 'aeh']].sum(2).min(1)>.75;nv,nq=cc(s.VP,q[kp_]);u=np.unique(nq);mp=-np.ones(len(nv),int);mp[u]=np.arange(len(u));av,af=fs.simplify(nv[u].astype(np.float32),tri(mp[nq]).astype(np.int32),target_count=1500);av=np.array(av,float);af=np.array(af);p0,p1=s.TJ['aF'],s.TJ['hF'];d0=p1-p0;L0=np.linalg.norm(d0)
for j,(hx,hy,sy) in enumerate([(268,362,372),(296,432,392),(290,528,415)]):
    A=np.array([92,Y(sy),-52.]);T_=np.array([hx,Y(hy),-70-10*j]);d1=T_-A;sc=np.linalg.norm(d1)/L0*.92;Rm=Rv(nz(d0),nz(d1));tw=np.radians([-60,-20,10][j]);ax=nz(d1);K_=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]);Rm=(np.eye(3)+np.sin(tw)*K_+(1-np.cos(tw))*K_@K_)@Rm;v=(av-p0)*sc@Rm.T+A
    for sx in(1,-1):
        v2=v*[sx,1,1];f2=af if sx==1 else af[:,::-1];s.add(f'xa{j}{sx}',v2,f2,s.wb('ch',len(v2)),{},'skin',s.SK,ao=.6,d=.8);c0=A+d1*.74;c1=A+d1*.93;rod(s,f'xc{j}{sx}',c0*[sx,1,1],c1*[sx,1,1],27*sc/.8,24*sc/.8,0,'ch',na=16,nr=3,z='gold',base=(45,125,195),cover=())
s.finish()
