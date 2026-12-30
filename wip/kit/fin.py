from parts import *; from scipy import sparse; from scipy.ndimage import median_filter
IDS=['','krai','phaen','thot','sida','rama','lak','aphai','phip','wan','sud','hanu','inda'];X=3072;HB=.16;SW,SH=1860,470;BV='../dl/bv/bin/python'
OV=[10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109]
def ray(m,a,b,**k):np.savez(a,**k);subprocess.run([BV,'ray.py',m,a,b],check=True);return np.load(b)
def gold_(c_):
    mx,mn=c_.max(-1),c_.min(-1);h=(c_[...,1]-c_[...,0])/(c_[...,2]-c_[...,0]+1);return sm(.42,.6,(mx-mn)/(mx+1))*sm(.38,.52,h)*(1-sm(.95,1.05,h))*sm(70,120,mx)*(c_[...,2]>=c_[...,1])
class Hero(Fig):
    hs=None
    def old(s): # พิกัดหัวเดิม → หัวใหม่
        m=json.load(open('face2/meta.json'))[str(s.i)];q=s.wu*1024/m['w'];return q,np.array([s.fc[0]-(m['c'][0])*q,s.fc[1]-m['c'][1]*q])
    def hair(s,GP=96,GA=192,pm=150,grow=1.03,cut=None,thin=3.,zadd=0.,extra=None,skinmul=1.,top=None,views=(1.,1.,1.),keepf=None,lift=0.,topback=None,hairm=None):
        o=np.load(f'b4/{s.i}.npz');v,f,hd=o['v'].astype(float),o['f'],o['hd'];q,t=s.old();fc=[np.array(a) for a in(0,)];V=s.VP;hk=s.W[:,4]>.6;nose=V[hk&(np.abs(V[:,0])<6)][:,2].max();v2=np.c_[v[:,0]*q+t[0],v[:,1]*q+t[1],v[:,2]*q];nk=hd&(np.abs(v2[:,0])<8)&(np.abs(v2[:,1]-s.LT[1,1])<14);v2[:,2]+=nose-v2[nk][:,2].max();fh=f[hd[f].all(1)]
        C=np.array([0,s.LT[168,1]+6*s.hsc,nose-72*s.hsc]);s.HC=C;A,P=np.meshgrid((np.arange(GA*2)+.5)/(GA*2)*2*np.pi-np.pi,(np.arange(GP*2)+.5)/(GP*2)*np.radians(pm));mk=lambda A,P:np.stack([np.sin(P)*np.sin(A),np.cos(P),np.sin(P)*np.cos(A)],-1)
        d=mk(A,P);r=ray('shell',f'k/{s.i}a.npz',f'k/{s.i}a.npy',v=v2,f=fh,C=C,d=d);ear=np.percentile(np.abs(V[hk][:,0]),50);u=np.unique(s.Q[hk[s.Q].all(1)]);mp=-np.ones(len(V),int);mp[u]=np.arange(len(u));Vh=V[u].copy();lim=np.percentile(np.abs(Vh[Vh[:,1]>s.LT[10,1]-10*s.hsc][:,0]),99.5)+1;Vh[:,0]=Vh[:,0].clip(-lim,lim);rk=ray('shell',f'k/{s.i}b.npz',f'k/{s.i}b.npy',v=Vh,f=tri(mp[s.Q[hk[s.Q].all(1)]]),C=C,d=d)
        wr=lambda a,n:np.concatenate([a[:,-n:],a,a[:,:n]],1);gf=lambda a,g:GF(wr(a,40),g,mode='nearest')[:,40:-40];hit=r>0;ij=EDT(~hit,return_distances=False,return_indices=True);r=r[ij[0],ij[1]];rk=np.where(rk>0,rk,rk[ij[0]*0,0] if 0 else np.median(rk));r=median_filter(wr(r,20),(5,5))[:,20:-20];r=gf(np.maximum(r,gf(r,3)),1.6)*grow+lift;r=np.maximum(r,rk+thin)
        if s.c.get('hcap',34):r=np.where(P>np.radians(62),np.minimum(r,rk+s.c.get('hcap',34)*s.hsc),r)
        if s.c.get('symr'):r=np.minimum(r,r[:,::-1])
        if extra:r=extra(s,r,rk,A,P,C,d)
        g0=lambda a,A2,P2:cv2.remap(wr(a.astype(np.float32),20),((A2+np.pi)/(2*np.pi)*GA*2-.5+20).astype(np.float32),(P2/np.radians(pm)*GP*2-.5).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
        TA,TP=np.meshgrid((np.arange(SW)+.5)/SW*2*np.pi-np.pi,(np.arange(SH)+.5)/SH*np.radians(pm));td=mk(TA,TP);tr=g0(r,TA,TP);p=(C+td*tr[...,None]).reshape(-1,3)
        def nrm(rr,A_,P_,dd):pp=C+dd*rr[...,None];pw=np.concatenate([pp[:,-6:],pp,pp[:,:6]],1);n=np.cross(np.gradient(pw,axis=0),np.gradient(pw,axis=1))[:,6:-6];n=nz(n);return n*np.sign((n*dd).sum(-1,keepdims=True))
        tn=nrm(g0(gf(r,7),TA,TP),TA,TP,td).reshape(-1,3);num=0;den=1e-4;sk=0;fm=0;ft=0
        for k,wv,n_ in((0,views[0],tn[:,2]),(4,views[2],-tn[:,2]),(2,views[1],np.abs(tn[:,0]))):
            if wv==0:continue
            im=s.clean(k,s.c.get('hcov',{}).get(k,()),er=7)
            for q_ in s.c.get('hpaint',{}).get(k,()):m_=cv2.GaussianBlur(s.poly(k,q_).astype(np.float32),(0,0),6.)[...,None];im=(im*(1-m_)+np.array(s.c['scalp'],np.float32)*m_).astype(np.float32)
            sm_=cv2.GaussianBlur(s.skin(k),(0,0),1.5*s.S/2);px=s.px(k,p)*s.S;pm_=p*[1,1,1];pm_[:,0]=-np.abs(p[:,0]);pf=s.px(0,pm_)*s.S if k==0 else px;w=wv*np.clip((n_-.15)/.6,0,1)**2+1e-5
            if topback is not None:
                u_=sm(topback-8,topback+8,p[:,1])
                if k==4:p_=p.copy();px=np.where(u_[:,None]>.5,s.px(4,p_)*s.S,px);w=w+u_*2.
                elif k==0:w=w*(1-u_)
            if 1:num=num+smp(im,px[:,0],px[:,1],cv2.INTER_CUBIC)*w[:,None];sk=sk+smp(sm_.astype(np.float32),px[:,0],px[:,1])*w;den=den+w
            if s.c.get('flower'):
                fw=smp(sum([cv2.GaussianBlur(s.poly(k,q_).astype(np.float32),(0,0),2.) for q_ in s.c['flower'].get(k,[])],np.zeros(sm_.shape,np.float32))*(s.al[k]>.6),pf[:,0],pf[:,1])*w;fm=fm+fw;ft=ft+smp(s.im[k].astype(np.float32),pf[:,0],pf[:,1],cv2.INTER_CUBIC)*fw[:,None]
        T=(num/den[:,None]).reshape(SH,SW,3).clip(0,255);sk=(sk/den*skinmul).reshape(SH,SW);al=1-sm(.35,.65,sk);y=(p[:,1]).reshape(SH,SW);z_=p[:,2].reshape(SH,SW);x_=p[:,0].reshape(SH,SW);TPd=np.degrees(TP)
        al*=1-(np.abs(x_)<30*s.hsc)*(z_>C[2])*(y<s.LT[10,1]-14*s.hsc);LL=T.sum(2);T3=GF(T,(2,2,0));sat=(T3.max(2)-T3.min(2))/(T3.max(2)+1);rr=((T3[...,1]-T3[...,0])/(T3[...,2]-T3[...,0]+1)<.2)&(sat>.5);dk=np.maximum(np.maximum(np.maximum((1-sm(.36,.5,sat)),rr*s.c.get('hred',0)*3.)*(1-sm(330,430,LL)),1-sm(110,160,LL)),gold_(T)*s.c.get('hgold',1));al*=1-(z_>C[2]-s.c.get('burnz',4)*s.hsc)*(y<s.LT[234,1]-s.c.get('burn',6)*s.hsc)*1.;fr=(z_>C[2]-14*s.hsc)*(y<s.LT[10,1]+4*s.hsc)*(np.abs(x_)<np.abs(s.LT[234,0])*1.25);dk=cv2.GaussianBlur(dk.astype(np.float32),(0,0),2);dk=dk if s.c.get('skh',1) else np.maximum(dk*(1-sm(.25,.6,cv2.GaussianBlur(sk.astype(np.float32),(0,0),3))),1-sm(70,120,LL));al=np.where(fr>0,al*sm(.35,.65,dk),al);hiy=sm(s.LT[10,1]+4*s.hsc,s.LT[10,1]+12*s.hsc,y);al=np.maximum(al,hiy);bz=(z_<C[2]-20*s.hsc)|((z_<C[2]+16*s.hsc)&(y>s.LT[33,1]+6*s.hsc));al=np.where(bz&(y>s.LT[33,1]-8*s.hsc),1,al)
        al*=(gf(g0(hit.astype(float),TA,TP),2)>.5)|(TPd<s.c.get('hittop',0))
        if s.c.get('earfix',1):
            ev=V[hk&(np.abs(V[:,0])>np.abs(s.LT[234,0])*1.03)&(V[:,1]<s.LT[10,1]-18*s.hsc)&(V[:,1]>s.LT[152,1])&(V[:,2]<s.LT[234,2]+14*s.hsc if s.LT.shape[1]>2 else True)];ey0,ey1=np.percentile(ev[:,1],[1,99]);ez0,ez1=np.percentile(ev[:,2],[2,98]);ec=((ey0+ey1)/2,(ez0+ez1)/2);sd_=np.abs(x_)>np.abs(s.LT[234,0])*.7;ed=np.sqrt(((y-ec[0])/((ey1-ey0)/2+1))**2+((z_-ec[1])/((ez1-ez0)/2+3))**2)
            al=np.where(sd_&(z_<ec[1])&(y>ec[0]-(ey1-ey0)*.35),1,al);al=np.where(sd_&(y>ey1+1)&(z_<ez1+6*s.hsc),1,al);al=np.where(sd_,al*sm(.86,1.0,ed),al);al=np.where(sd_&(z_>ec[1])&(z_<ez1+22*s.hsc)&(y<ey1-(ey1-ey0)*s.c.get('burnlen',.3)),0,al);s.EAR=(ey0,ey1,ez0,ez1)
        if cut:al*=cut(s,x_,y,z_,np.degrees(TA))
        if keepf:al=keepf(s,al,T,x_,y,z_,np.degrees(TA))
        if s.c.get('faceclr'):
            fcx,fy0,fy1=s.c['faceclr'];cy_=(fy0+fy1)/2;e_=np.sqrt((x_/(np.abs(s.LT[234,0])*fcx))**2+((y-cy_)/((fy1-fy0)/2))**2);al*=1-(1-sm(.94,1.03,e_))*(z_>C[2]+8*s.hsc)
        if s.c.get('hairline'):al=np.where((y>s.EAR[1]-2+(z_-s.EAR[3]).clip(0,None)*s.c['hairline'])&(z_>C[2]+8*s.hsc),np.maximum(al,sm(.97,1.02,e_)),al)
        if s.c.get('hairhard'):al=np.where((y<=s.EAR[1]-2+(z_-s.EAR[3]).clip(0,None)*s.c['hairline'])&(z_>s.EAR[3]-2),0,al)
        if s.c.get('flower'):
            FT=(ft/np.maximum(fm,1e-4)[:,None]).reshape(SH,SW,3).clip(0,255);fm=(fm/den).reshape(SH,SW);b_=FT.sum(2)/3;st0=(FT.max(2)-FT.min(2))/(FT.max(2)+1);FM=sm(.25,.6,fm)*sm(95,135,b_);al=np.maximum(al,FM)
        if s.c.get('hlight'):dk_=cv2.dilate(((T.max(2)<150)&(TPd<72)).astype(np.uint8),np.ones((9,9)));dk_=cv2.GaussianBlur(dk_.astype(np.float32),(0,0),4)[...,None];T=T*(1-dk_)+np.array(s.c['scalp'],np.float32)*dk_
        big=cv2.connectedComponentsWithStats((al>.5).astype(np.uint8),connectivity=8);L,st=big[1],big[2];ok=np.zeros(len(st),bool);ok[1:]=st[1:,4]>1500;al=al*ok[L];hole=cv2.connectedComponentsWithStats((al<=.5).astype(np.uint8),connectivity=4);ok=hole[2][:,4]<9000;ok[0]=False;al=np.where(ok[hole[1]],1,al);al=cv2.GaussianBlur(al.astype(np.float32),(0,0),2.2);al=sm(.3,.7,al)
        if s.c.get('hband'):
            hbd=s.c['hband'];T2=GF(T,(2,2,0));rd=((T2.max(2)-T2.min(2))/(T2.max(2)+1)>.42)&(T2[...,2]>80)&((T2[...,1]-T2[...,0])/(T2[...,2]-T2[...,0]+1)<.35)&(z_<C[2]+hbd.get('zk',25));T=np.where(cv2.dilate(rd.astype(np.uint8),np.ones((15,15)))[...,None]>0,np.float32([28,28,34]),T)
            sz=((z_-C[2])/55).clip(-1,1);yb_=(hbd['y0']+hbd['y1'])/2+(hbd['y0']-hbd['y1'])/2*sz;hh_=(hbd['h0']+hbd['h1'])/2+(hbd['h0']-hbd['h1'])/2*sz;dd_=np.abs(y-yb_)/hh_;bm=(1-sm(.85,1.,dd_))*(1-sm(hbd.get('zk',25)-8,hbd.get('zk',25),z_-C[2]));T=T*(1-bm[...,None])+np.array(hbd['c'],np.float32)*(1.08-.5*dd_.clip(0,1)**4)[...,None]*bm[...,None]
        gh=GF(gold_(GF(T,(2,2,0))).astype(np.float32),2)
        if s.c.get('crown'): # เหนือเส้นนี้เป็นทองทั้งหมด
            cr=s.c['crown'];sz=((z_-C[2])/60).clip(-1,1);yl=(cr[0]+cr[1])/2+(cr[0]-cr[1])/2*sz+(cr[2](x_,z_-C[2]) if len(cr)>2 and cr[2] else 0);cg=sm(-1.5,1.5,y-yl)*(1-sm(-2,2,y-yl-cr[3]) if len(cr)>3 else 1);l=T.sum(2)/3;red=((T[...,2]>1.9*T[...,1])&(T[...,2]>110)).astype(np.float32);l=np.where(l>125,125+45*np.tanh((l-125)/90),l).clip(60,None);t_=(l/165).clip(0,1)[...,None];gq=np.array([50,130,205.])/128.33;gt=l[...,None]*(gq*(1-t_*.25)+t_*.25);cg_=(cg*(1-GF(red,2)))[...,None];T=T*(1-cg_)+gt*cg_;gh=np.maximum(gh,cg);al=np.maximum(al,cg*(gf(g0(hit.astype(float),TA,TP),2)>.5))
        hb=np.array(s.c.get('hairc',(25,27,35)),np.float32)
        if s.c.get('hairc',1) is not None:
            L=T.sum(2)/3;Ld=np.where(L>40,40+13*np.tanh((L-40)/110),L);rs=np.random.default_rng(3);st_=sum(a_*cv2.resize(rs.normal(size=(h_,SW//w_)).astype(np.float32),(SW,SH),interpolation=cv2.INTER_CUBIC) for a_,h_,w_ in((.5,9,3),(.5,6,8),(.4,5,20)));Hc=hb*(Ld/33*(1+.16*st_.clip(-2,2)*s.c.get('strand',1)))[...,None];T2=GF(T,(2,2,0));rd=sm(.45,.6,(T2.max(2)-T2.min(2))/(T2.max(2)+1))*(T2[...,2]>95)*((T2[...,1]-T2[...,0])/(T2[...,2]-T2[...,0]+1)<.35)*s.c.get('hred',0);nh=(1-sm(.15,.6,gh))*(1-GF(rd.astype(np.float32),2))*(1 if hairm is None else hairm(s,x_,y,z_));T=T*(1-nh[...,None])+Hc*nh[...,None]
        if s.c.get('flower'):T=T*(1-FM[...,None])+(FT*[.98,.98,1.]).clip(0,250)*FM[...,None];gh=gh*(1-FM*(1-sm(.42,.55,st0)))
        k_=al>.5;ij=EDT(~k_,return_distances=False,return_indices=True);T=T[ij[0],ij[1]];s.hs=(T,al);s.hg=np.asarray(gh[ij[0],ij[1]],np.float32)
        A2,P2=np.meshgrid(np.linspace(-np.pi,np.pi,GA+1),np.linspace(0,np.radians(pm),GP));u_=np.linspace(0,1,GA+1)[None].repeat(GP,0);v_=np.linspace(0,1,GP)[:,None].repeat(GA+1,1);d2=mk(A2,P2);ag=cv2.dilate(al,np.ones((9,15)));s.hp=[]
        for st,off,fl in((1,0,False),(2,-4.,True)):
            a_,p_=A2[::st,::st],P2[::st,::st];dd=d2[::st,::st];rr=g0(r,a_,p_)+0;rk_=g0(rk,a_,p_);rr=rr if not off else np.maximum(rr+off,rk_+.8);rr[0]=rr[0].mean();PP=C+dd*rr[...,None];N=nrm(g0(gf(r,2.2),a_,p_),a_,p_,dd);N[0]=[0,1,0];N[:,0]=N[:,-1]=nz(N[:,0]+N[:,-1]);uu,vv=u_[::st,::st],v_[::st,::st];kk=ag[(vv*(SH-1)).astype(int),(uu*(SW-1)).astype(int)]>.3;F=grid(PP.shape[0],PP.shape[1],wrap=False);F=F[kk.ravel()[F].any(1)];g=np.cross(PP.reshape(-1,3)[F[:,1]]-PP.reshape(-1,3)[F[:,0]],PP.reshape(-1,3)[F[:,2]]-PP.reshape(-1,3)[F[:,0]]);bad=(g*N.reshape(-1,3)[F].mean(1)).sum(1)<0;F[bad]=F[bad][:,::-1]
            if fl:F=F[:,::-1];N=-N
            u=np.unique(F);mp=-np.ones(PP.size//3,int);mp[u]=np.arange(len(u));q_=s.add('hair',PP.reshape(-1,3)[u],mp[F],s.wb('hd',len(u)),z='hair',nrm=N.reshape(-1,3)[u]);q_['uv']=np.c_[uu.ravel()[u]*SW/X,(int((1-HB)*X)+8+vv.ravel()[u]*SH)/X]
    def finish(s,web=2560,q=90,js=True):
        c=s.c;ps=s.P;off=np.cumsum([0]+[len(p['v']) for p in ps]);nw=19+s.nc;V=np.vstack([p['v'] for p in ps]);F=np.vstack([p['f']+o for p,o in zip(ps,off)]).astype(np.int32);W=np.vstack([np.hstack([p['w'],np.zeros((len(p['v']),nw-p['w'].shape[1]))]) for p in ps]);N=np.vstack([vn(p['v'],p['f']) if p['nrm'] is None else p['nrm'] for p in ps]);T=np.concatenate([np.full(len(p['v']),j) for j,p in enumerate(ps)]);hv=np.array(['uv' in p for p in ps])[T]
        print('รวม',len(V),len(F),{p['n']:len(p['v']) for p in ps})
        ao=ray('ao',f'k/{s.i}c.npz',f'k/{s.i}c.npy',v=V,f=F,n=N);E_=np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);G=sparse.csr_matrix((np.ones(len(E_)*2),(np.r_[E_[:,0],E_[:,1]],np.r_[E_[:,1],E_[:,0]])),shape=(len(V),)*2);G.data[:]=1;dg=np.maximum(np.asarray(G.sum(1)).ravel(),1)
        for _ in range(6):ao=.4*ao+.6*(G@ao)/dg
        # UV
        bm=np.where(~hv)[0];fh=hv[F[:,0]];mp=-np.ones(len(V),int);mp[bm]=np.arange(len(bm));sv=V[bm]*np.array([p['d'] for p in ps])[T[bm]][:,None]
        for j,p in enumerate(ps):
            k=T[bm]==j;sv[k]+=0
        hd_=(T[bm]==[p['n'] for p in ps].index('body'))&(V[bm][:,1]>s.LT[152,1]-30);sv[hd_]*=1.35
        best=None
        for mc,nw_,it_,sp in((16.,.8,1,0),(8.,1.2,2,0),(16.,.8,1,1),(4.,2.,2,1)):
            at=xatlas.Atlas();fa=mp[F[~fh]].astype(np.uint32);tf_=T[bm][fa[:,0]] if sp else np.zeros(len(fa),int);grp=[];
            for j_ in np.unique(tf_):
                g_=fa[tf_==j_];u_=np.unique(g_);r_=np.zeros(len(sv),np.uint32);r_[u_]=np.arange(len(u_));grp.append(u_);at.add_mesh(sv[u_].astype(np.float32),r_[g_],N[bm][u_].astype(np.float32))
            co=xatlas.ChartOptions();co.max_cost=mc;co.normal_deviation_weight=nw_;co.max_iterations=it_;po=xatlas.PackOptions();po.resolution=2048;po.padding=6;po.bilinear=True;at.generate(co,po);o_=0;Q_=[[],[],[]]
            for u_,(a_,b_,c_) in zip(grp,[at[z_] for z_ in range(len(grp))]):Q_[0].append(u_[a_]);Q_[1].append(b_.astype(np.int64)+o_);Q_[2].append(c_);o_+=len(a_)
            vm,f2,uv=np.concatenate(Q_[0]),np.vstack(Q_[1]),np.vstack(Q_[2]);P3=sv[vm];a3=np.linalg.norm(np.cross(P3[f2[:,1]]-P3[f2[:,0]],P3[f2[:,2]]-P3[f2[:,0]]),axis=1);e1_,e2_=uv[f2[:,1]]-uv[f2[:,0]],uv[f2[:,2]]-uv[f2[:,0]];dn=np.sqrt(np.abs(e1_[:,0]*e2_[:,1]-e1_[:,1]*e2_[:,0])/np.maximum(a3,1e-3));bd=float(a3[(dn<.4*np.median(dn))&(a3>2)].sum()/a3.sum());print('ชาร์ต',at.chart_count,at.width,at.height,'เบลอ %.2f%%'%(bd*100),'จุด',len(vm))
            if best is None or bd<best[0]-.003:best=(bd,vm,f2,uv)
            if bd<.004:break
        _,vm,f2,uv=best;ar=1
        uv=uv.astype(np.float32);uv=uv*[1,ar] if 0 else uv;uv=np.c_[uv[:,0],uv[:,1]*(1-HB-.004)]
        vm=bm[vm];h0=len(vm);hi=np.where(hv)[0];mh=-np.ones(len(V),int);mh[hi]=np.arange(len(hi))+h0;f2=np.vstack([f2.astype(np.int32),mh[F[fh]]]).astype(np.int32);hu=np.vstack([p['uv'] for p in ps if 'uv' in p]) if len(hi) else np.zeros((0,2));vm=np.r_[vm,hi];uv=np.vstack([uv,hu]).astype(np.float32);v,n,w,t,a=V[vm],N[vm],W[vm],T[vm],ao[vm]
        bf=f2[:len(f2)-fh.sum()];_,fi,bc=rast(np.c_[uv*X,np.zeros(len(uv))].astype(np.float32),bf,X,X);M=fi>=0;ff=bf[fi[M]];b_=bc[M].astype(np.float32);tp=t[ff[:,0]];it=lambda q,k:np.einsum('ij,ijk->ik',b_[k],q[ff[k]].astype(np.float32)) if q.ndim>1 else (q[ff[k]]*b_[k]).sum(1)
        C=np.zeros((M.sum(),3),np.float32);AO=np.zeros(len(C),np.float32);SK=np.zeros(len(C),np.float32);GO=SK.copy();al_=np.arange(len(C))
        for j,p in enumerate(ps):
            k=np.where(tp==j)[0]
            if not len(k) or 'uv' in p:continue
            ak=it(a,k);AO[k]=ak;col=np.tile(p['base'],(len(k),1));num=np.zeros_like(col);den=np.zeros(len(k),np.float32);sk=np.zeros(len(k),np.float32);gg=np.zeros(len(k),np.float32)
            for vw,(px,wt) in p['src'].items():
                PX=np.zeros((len(V),2),np.float32);PX[off[j]:off[j+1]]=px;WT=np.zeros(len(V),np.float32);WT[off[j]:off[j+1]]=wt;PX=PX[vm];WT=WT[vm];q_=it(PX,k)*s.S;wk=it(WT,k).clip(0,1);PR=s.prep(p['im'][vw],vw);cl=smp(s.pc[id(p['im'][vw])][2],q_[:,0],q_[:,1],cv2.INTER_CUBIC).clip(0,255);sg=smp(PR,q_[:,0],q_[:,1]);sk+=sg[:,0]*wk;gg+=sg[:,1]*wk;num+=cl*wk[:,None];den+=wk
            cm=num/np.maximum(den,1e-3)[:,None];m=np.clip(den,0,1)
            if p['gain']=='skin': # ผิวในภาพ → โทนเดียวกับใบหน้า
                sk=(sk/np.maximum(den,1e-3)).clip(0,1);L=cm.sum(1)+1;qv=np.array(c['skin'],np.float32);lr=L/qv.sum()*c.get('skg',1.);lr=np.where(lr>1,1+.12*np.tanh((lr-1)*2.5),1-(1-lr)*.92);tone=p['base']*np.stack([lr**1.25,lr**1.1,lr],1);cm=cm*(1-sk[:,None])+tone*sk[:,None];SK[k]=np.maximum(sk,1-m);gg*=1-sk
                if c.get('only_skin'):m=m*sk
            elif isinstance(p['gain'],str) and p['gain']=='tint':
                L_=cm.mean(1);st_=(cm.max(1)-cm.min(1))/(cm.max(1)+1);tw=(1-sm(.2,.38,st_))*sm(90,140,L_);bq=np.array(p['base'],np.float32);bq=bq/bq.mean();cm=cm*(1-tw[:,None])+(np.minimum(L_,150)*.62)[:,None]*bq*tw[:,None]
            elif p['gain'] is not None:cm=cm*np.array(p['gain'],np.float32)
            GO[k]=gg/np.maximum(den,1.)
            if p['z']=='gold':
                l=cm.sum(1)/3;gq=np.array(c.get('goldc',(50,130,205)),np.float32);gq=gq/gq.mean();l=np.where(l>125,125+45*np.tanh((l-125)/90),l).clip(38,None)*1.0;t_=(l/165).clip(0,1)[:,None];cm=(l[:,None]*(gq*(1-t_*.25)+t_*.25)).astype(np.float32);col=cm*0+np.array([42,112,178],np.float32)
            C[k]=col*(1-m[:,None])+cm*m[:,None];
            if p['n']=='body':
                if c.get('tcloth'):
                    pk=it(v,k);aw=it(w[:,[BI[e] for e in('aN','aF','eN','eF')]].sum(1),k);ty0,ty1,tc=c['tcloth'][:3];hx_=np.abs(it(n,k)[:,0]);tm=(1-sm(.42,.6,aw))*sm(ty0-3,ty0+3,pk[:,1])*(1-sm(ty1-3,ty1+3,pk[:,1]))*sm(.45,.75,hx_);C[k]=C[k]*(1-tm[:,None])+np.array(tc,np.float32)*tm[:,None];SK[k]*=1-tm
                pk=it(v,k);ak=1-(1-ak)*(1-.8*sm(s.LT[152,1]-22,s.LT[152,1]+4,pk[:,1])*sm(-60,-20,pk[:,2]-(s.HC[2] if s.hs else 0)));AO[k]=ak
            C[k]*=np.stack([(1-p['ao']*(1-ak))**e for e in(1.2,1.08,1.)],1)
            if p['z']=='skin':SK[k]=np.maximum(SK[k],1-m)
        zs=np.array([p['z'] for p in ps])[tp]
        # ใบหน้า
        F_,mk,Fx=s.face();bj=[p['n'] for p in ps].index('body');k=np.where(((tp==bj)|(zs=='eye')))[0];pk=it(v,k);nk=it(n,k);hw_=sm(s.LT[152,1]-26,s.LT[152,1]+6,pk[:,1])*sm(s.HC[2]-30 if s.hs else -10,s.HC[2]+15 if s.hs else 20,pk[:,2])*(zs[k]=='skin');fx=((pk[:,0]-s.fc[0])/s.wu+512);fy=((s.fc[1]-pk[:,1])/s.wu+512);ok=(fx>1)&(fx<1022)&(fy>1)&(fy<1022)&(pk[:,2]>s.fz)&(nk[:,2]>-.05);mw=np.where(ok,smp(mk,fx.clip(0,1023),fy.clip(0,1023)),0)*sm(-.05,.25,nk[:,2]);ex_=smp(Fx,fx.clip(0,1023),fy.clip(0,1023));C[k]=C[k]*(1-hw_[:,None])+ex_*hw_[:,None];C[k]=C[k]*(1-mw[:,None])+smp(F_,fx.clip(0,1023),fy.clip(0,1023),cv2.INTER_LINEAR)*mw[:,None]
        # ไรผมบนหนังศีรษะ
        hc=s.c.get('scalp',(22,24,30));up=sm(s.LT[10,1]+2,s.LT[10,1]+16,pk[:,1]+.35*np.clip(C_[1] if 0 else (pk[:,2]*0),0,1));bk=sm(20,-10,-(-pk[:,2]))*0;hz=s.HC[2] if s.hs else 0;back=(1-sm(hz-30,hz-14,pk[:,2]))*sm(s.LT[152,1]+8,s.LT[152,1]+30,pk[:,1]) if s.hs and s.c.get('scalpback',1) else 0;ear=(np.abs(pk[:,0])>np.abs(s.LT[234,0])*1.02)&(pk[:,1]<s.LT[10,1]-20*s.hsc)&(pk[:,2]>s.HC[2]-32*s.hsc);hh=np.maximum(up,back*(~ear))*(1-mw)
        if s.hs is not None:C[k]=C[k]*(1-hh[:,None])+np.array(hc,np.float32)*hh[:,None];SK[k]*=1-hh
        full=np.zeros((X,X,3),np.float32);full[M]=C;g=bleed(full,M);Y0=int((1-HB)*X)
        def wbz(arr,sz,q_,strip=None,alpha=None):
            z_=np.zeros((X,X,3),np.float32);z_[M]=arr;o=z_[g[...,0],g[...,1]];o[Y0:]=0
            if strip is not None:o[Y0:]=strip
            o=cv2.resize(o,(sz,sz),interpolation=cv2.INTER_AREA).clip(0,255).astype(np.uint8)
            if alpha is not None:o=np.dstack([o,cv2.resize(alpha,(sz,sz),interpolation=cv2.INTER_AREA)])
            return o
        enc=lambda o,q_:'data:image/webp;base64,'+base64.b64encode(cv2.imencode('.webp',o,[cv2.IMWRITE_WEBP_QUALITY,q_])[1].tobytes()).decode()
        st=np.zeros((X-Y0,X,3),np.float32);sa=np.zeros((X-Y0,X),np.float32);sh=st.copy()
        gold=lambda c_:(lambda mx,mn,h:sm(.42,.6,(mx-mn)/(mx+1))*sm(.38,.52,h)*(1-sm(.95,1.05,h))*sm(70,120,mx)*(c_[...,2]>=c_[...,1]))(c_.max(-1),c_.min(-1),(c_[...,1]-c_[...,0])/(c_[...,2]-c_[...,0]+1))
        if s.hs is not None:
            Tz,al=s.hs;st[8:8+SH,:SW]=Tz;st[:8,:SW]=Tz[:1];st[8+SH:,:SW]=Tz[-1:];sa[8:8+SH,:SW]=al;sa[:8,:SW]=al[:1];gz=s.hg;sh[8:8+SH,:SW]=np.dstack([255*(1-gz),255*gz,0*gz]);st[:,SW:]=st[:,SW-1:SW]
        s.st=st;Al=np.full((X,X),255,np.uint8);Al[Y0:]=(sa*255).astype(np.uint8);TEX=wbz(C,web,q,st,Al)
        # ลายนูนจากความสว่าง
        lum=np.zeros((X,X),np.float32);lum[M]=C.sum(1)/3;lum=lum[g[...,0],g[...,1]];lum[Y0:]=st.sum(2)/3;hgt=cv2.GaussianBlur(lum,(0,0),1.6)-cv2.GaussianBlur(lum,(0,0),14);gx=cv2.Sobel(hgt,cv2.CV_32F,1,0,ksize=3)/8;gy=cv2.Sobel(hgt,cv2.CV_32F,0,1,ksize=3)/8;nxy=np.stack([(-gx*5.5).clip(-90,90)+128,(-gy*5.5).clip(-90,90)+128],-1);lim_=s.fc
        A_=((AO*.75+.25)*255).clip(0,255);n0=np.dstack([np.full((X,X),0,np.float32),nxy[...,1],nxy[...,0]]);z_=np.zeros((X,X),np.float32);z_[M]=A_;z_=z_[g[...,0],g[...,1]];z_[Y0:]=235;n0[...,0]=z_;nb=enc(cv2.resize(n0,(1280,1280),interpolation=cv2.INTER_AREA).clip(0,255).astype(np.uint8),86)
        gd=np.where(zs=='gold',1,GO)*(zs!='eye')*np.where(zs=='skin',1-SK,1);gd=np.where(np.isin(zs,['hair']),gd*.8,gd);mm=np.stack([255.*(zs=='hair')*(1-gd),255*gd,255*np.where(zs=='skin',SK*(1-gd),0)],1);mb=enc(wbz(mm,1024,84,sh),84)
        # ท่าพัก: กางแขนออก
        dl=np.radians(c.get('arm',24));VR=v.copy();NR=n.copy();JR={k:q_.copy() for k,q_ in s.TJ.items()}
        for S_,sx in(('N',-1),('F',1)):
            p0=s.TJ['a'+S_];th=dl*sx;R=np.array([[np.cos(th),-np.sin(th),0],[np.sin(th),np.cos(th),0],[0,0,1]]) # พัก → ภาพ = R^-1
            wa=w[:,[BI[e+S_] for e in 'aeh']].sum(1);k_=np.where(wa>1e-4)[0];Ri=R.T;Mx=np.eye(3)[None]*(1-wa[k_])[:,None,None]+Ri[None]*wa[k_][:,None,None];tt=(p0-Ri@p0)[None]*wa[k_][:,None];iv=np.linalg.inv(Mx);VR[k_]=np.einsum('nij,nj->ni',iv,v[k_]-tt);NR[k_]=nz(np.einsum('nij,nj->ni',iv,n[k_]))
            for e in 'eh':JR[e+S_]=R@(s.TJ[e+S_]-p0)+p0
        np.savez(f'k/{s.i}_m.npz',v=v,f=f2,uv=uv,n=n,t=t,w=w,vr=VR);cv2.imwrite(f'k/{s.i}_t.png',TEX)
        if not js:return
        ix=np.argsort(-w,1)[:,:4];ww=np.take_along_axis(w,ix,1);ww/=ww.sum(1,keepdims=True);w8=np.floor(ww*255);w8[:,0]+=255-w8.sum(1);VP=VR*U;mx=np.abs(VP).max()*1.001;b=lambda q_:base64.b64encode(q_.tobytes()).decode()
        geo='|'.join([b(np.round(VP/mx*32767).astype('<i2')),b(np.round(NR*127).clip(-127,127).astype('i1')),b(np.round(uv*65535).clip(0,65535).astype('<u2')),b(ix.astype('u1')),b(w8.astype('u1')),b(f2.astype('<u2' if len(v)<65536 else '<u4'))])
        id_=IDS[s.i];src=f'old/{id_}.js';txt=open(src).read();dc=json.JSONDecoder();p0=txt.index('{');h_,_=dc.raw_decode(txt,p0);p1=txt.index('{"fr":');X0,e1=dc.raw_decode(txt,p1);qz,tz=s.old();mvx=lambda e:[(e[0]/U*qz+tz[0])*U,(e[1]/U*qz+tz[1])*U]+[z_*qz for z_ in e[2:]];fc=h_['fc'];fc['e']=[mvx(e) for e in fc['e']];fc['m']=mvx(fc['m']);fc['c']=float((s.LT[152,1]-2)*U);fc['z']=float(s.fz*U);fc['pr']=json.loads('[[0.178,0,0],[0.1731,0.2491,0.2844],[0.1862,0.2282,0.2928],[0.2911,0.2898,0.0882],[0.2931,0.2778,0.0795]]');sbgr=(s.SK/255)[::-1]
        hx=X0['h'];hs=c.get('hand',(hx.get('N',hx.get('F'))['s']+hx.get('F',hx.get('N'))['s'])/2 if hx else .95);hcL=[round(float(z_)*g_,3) for z_,g_ in zip(sbgr,(.9,.86,.82))]
        x=dict(fr=[float(s.fc[0]*U),float(s.fc[1]*U),float(824*s.wu*U)],e=[mvx(e) for e in X0['e']] if X0['e'] else None,s=[round(float(z_)*.95,3) for z_ in sbgr],nc=1,h={S_:dict(s=hs,r=[.03,.03],o=[0,0],c=c.get('hc',hcL)) for S_ in 'NF'})
        q1=np.arange(1024);r1=sm(104,134,q1)*(1-sm(890,920,q1));RM=np.outer(r1,r1).astype(np.float32)
        xs=[nb,mb,enc(F_[100:924,100:924].clip(0,255).astype(np.uint8),92),enc(np.dstack([mk*255*RM]*3)[100:924,100:924][::4,::4].clip(0,255).astype(np.uint8),88)]
        rd=lambda o:json.loads(json.dumps(o),parse_float=lambda z_:round(float(z_),4));jt={k:[float(z_)*U for z_ in q_] for k,q_ in JR.items()};jt['tN'][1]=jt['tF'][1]=.0226
        CH=[[a_,[[float(z_)*U for z_ in q_] for q_ in p_]]+([0,sd,hw] if sd else []) for a_,p_,sd,hw,_ in (s.CH or [])]
        out=f'hero3("{id_}",{json.dumps(rd(dict(n=len(v),f=len(f2),m=round(float(mx),6),j=jt,c=CH,fc=fc,h=float(VP[:,1].max()))),separators=(",",":"))},"{geo}","{enc(TEX,q)}",{json.dumps(rd(x),separators=(",",":"))},{json.dumps(xs)});\n';open(f'../gt/heroes/{id_}.js','w').write(out);print(id_,len(v),len(f2),len(out)//1024,'KB')
    def face(s):
        S=1024;F_=s.ph.copy();LP=np.c_[(s.LT[:,0]-s.fc[0])/s.wu+512,(s.fc[1]-s.LT[:,1])/s.wu+512];fh=LP[152,1]-LP[10,1];ov=LP[OV].copy();c0=LP[[10,152]].mean(0);ov=c0+(ov-c0)*s.c.get('fo',.93);top=LP[10,1]+s.c.get('ft',.05)*fh;ov[:,1]=np.maximum(ov[:,1],top);m=np.zeros((S,S),np.float32);cv2.fillPoly(m,[ov.round().astype(np.int32)],1.);L=cv2.GaussianBlur(F_,(0,0),3).sum(2)
        e=cv2.erode(m,np.ones((3,3)),iterations=int(fh*.05));br=np.zeros((S,S),np.uint8)
        dk=((L<150)|((cv2.GaussianBlur(F_,(0,0),3)[...,2]>cv2.GaussianBlur(F_,(0,0),3)[...,1]*2.3)));ring=(m>0)&(e<.5)|((np.arange(S)[:,None]<LP[[105,334],1].min()-.03*fh)&(m>0));bad=cv2.dilate((dk&ring).astype(np.uint8),np.ones((9,9)));mk=np.where(bad>0,0,m).astype(np.float32);mk=cv2.erode(mk,np.ones((3,3)),iterations=int(fh*.035));mk=cv2.GaussianBlur(mk,(0,0),fh*.04);s.fz=float(s.VP[(s.W[:,4]>.6)&(np.abs(s.VP[:,0])<6)][:,2].max()-78*s.hsc)
        kp=cv2.erode((mk>.75).astype(np.uint8),np.ones((9,9)))>0;kp&=cv2.dilate(dk.astype(np.uint8),np.ones((25,25)))<1;Fx=s.fill(cv2.GaussianBlur(F_,(0,0),2),kp.astype(np.float32));Fx=cv2.GaussianBlur(Fx,(0,0),10);d=EDT(~kp)/fh;t=sm(.0,.55,d)[...,None];Fx=(Fx*(1-t)+s.SK*t).astype(np.float32);return F_,mk,Fx
