# ผูกกระดูก 19 ชิ้น + โซ่ผ้า → game/heroes/<id>.js
import os,sys,json,base64,numpy as np,cv2,trimesh
from scipy import sparse,ndimage; from scipy.sparse.csgraph import dijkstra,connected_components; from scipy.spatial import cKDTree
IDS=['','krai','phaen','thot','sida','rama','lak','aphai','phip','wan','sud','hanu','inda']; OUT=os.environ.get('OUT','/tmp/claude-0/s/406034535359/scratchpad/gt/heroes')
BN=['hips','sp','ch','nk','hd','cN','aN','eN','hN','cF','aF','eF','hF','lN','kN','fN','lF','kF','fF']; U=1/620
CFG={3:dict(ar=95),4:dict(dress=1,ar=44,fr=40,hair=(120,62,40)),9:dict(dress=1,ar=46,fr=42),11:dict(ar=88,fr=98)}
EY={9:(1.02,.72),4:(.86,.56),10:(1.,.8),11:(.8,.42)}
def SG_u(ed,vu,nu): return sparse.csr_matrix((np.linalg.norm(vu[ed[:,0]]-vu[ed[:,1]],axis=1)+.01,(ed[:,0],ed[:,1])),shape=(nu,nu))
# ชนิด ลาย x y ยาว กว้างบน กว้างล่าง เอียง หลัง
SHEET={1:[('p',0,3,664,400,104,128,0,0),('t',1,-14,650,400,64,104,-.06,1),('t',1,46,648,350,54,88,.24,1),('r',2,0,0,235,14,30,-1,1),('r',2,0,0,205,14,27,1,1)],
10:[('p',0,-60,650,210,62,84,0,0),('t',1,-96,640,320,50,92,-.26,1),('t',1,-28,640,320,50,92,.26,1)]}
def retouch(i,tex,v,f,uv,n): # ลบรอยแต้มค้างบนกางเกง เติมด้วยสีผ้ารอบข้าง
    from b3 import rast
    X=tex.shape[0]; f=f[(f<len(uv)).all(1)]; _,fi,bc=rast(np.c_[uv*X,np.zeros(len(uv))].astype(np.float32),f.astype(np.int32),X,X); M=fi>=0; ff=f[fi[M]]; b_=bc[M][...,None]; p=(v[ff]*b_).sum(1); T=tex[M].astype(np.float32); b,g,r=T.T; x0,y0,y1={1:(3,300,640),10:(-60,330,640)}[i]; hand=((p[:,0]-x0>(185 if i==10 else 163))|(x0-p[:,0]>(117 if i==10 else 163)))&(p[:,1]>(484 if i==10 else 495)); rg=(p[:,1]>y0)&(p[:,1]<y1)&~hand
    if i==1: bad=rg&(p[:,1]>322)&(r>125)&(r-b>72); 
    else: bad=rg&(b<r*1.45)&(b+r>70)
    m2=np.zeros((X,X),np.uint8); yy,xx=np.where(M); m2[yy[bad],xx[bad]]=1; m2=cv2.dilate(cv2.morphologyEx(m2,cv2.MORPH_OPEN,np.ones((3,3))),np.ones((11,11))); bad=(m2[yy,xx]>0)&rg; good=np.where(rg&~bad)[0][::23]; tr=cKDTree(p[good]); idx=np.where(bad)[0]
    if len(idx): d,j=tr.query(p[idx],k=10,workers=4); w=1/(d+6)**2; T[idx]=(T[good][j]*w[...,None]).sum(1)/w.sum(1,keepdims=True)
    o=tex.astype(np.float32); o[M]=T; m8=(~M).astype(np.uint8); _,lab=cv2.distanceTransformWithLabels(m8,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); LL=np.zeros((lab.max()+1,2),int); LL[lab[yy,xx]]=np.c_[yy,xx]; G=LL[lab]; print('เก็บรอย',len(idx)); return o[G[...,0],G[...,1]].clip(0,255).astype(np.uint8)
def dbg(i,v,f,n,C):
    import b3; from b3 import rot,rast
    R=[]
    for g in(0,-90,180,90):
        q=v@rot(g).T; S=620; z=S/1250; P=np.c_[q[:,0]*z+S/2,S-10-q[:,1]*z,q[:,2]*z].astype(np.float32); Z,fi,bc=rast(P,f,S,S); m=fi>=0; o=np.full((S,S,3),50.); o[m]=(C[f[fi[m]]]*bc[m][...,None]).sum(1)*(.45+.55*np.abs((n[f[fi[m]]]*bc[m][...,None]).sum(1)@rot(g).T[:,2]))[:,None]; R.append(o)
    cv2.imwrite(f'../w{i}.jpg',np.hstack(R))
def run(i,q=88):
    c=CFG.get(i,{}); C4=os.path.exists(f'c4/{i}_z.npy') and not os.environ.get('CM'); d=np.load(f'c4/{i}.npz' if C4 else f'b4/{i}.npz'); v,f,uv,n,hd=d['v'].copy(),d['f'],d['uv'],d['n'],d['hd']; A=d['A']; K=np.array(json.load(open('pose.json'))[str(i)]['k']); _,_,s,dx,dy=A[0]
    X=lambda k:np.array([(K[k][0]-dx)/s,(dy-K[k][1])/s]); J2=dict(no=X(0),shF=X(5),shN=X(6),elF=X(7),elN=X(8),wrF=X(9),wrN=X(10),hiF=X(11),hiN=X(12),knF=X(13),knN=X(14),anF=X(15),anN=X(16))
    if c.get('dress'):
        for a in('kn','an'): m=(J2[a+'F'][0]+J2[a+'N'][0])/2; w=max(42,(J2[a+'F'][0]-J2[a+'N'][0])/2); J2[a+'F']=np.array([m+w,J2[a+'F'][1]]); J2[a+'N']=np.array([m-w,J2[a+'N'][1]])
    # ปริมาตร
    G=6.; lo=v.min(0)-3*G; N_=((v.max(0)+3*G-lo)/G).astype(int)+1; O=np.zeros(N_,bool); pts=np.vstack([v,trimesh.sample.sample_surface(trimesh.Trimesh(v,f,process=False),600000,seed=0)[0]]); O[tuple(((pts-lo)/G).astype(int).T)]=1
    for y in range(N_[1]): O[:,y]=ndimage.binary_fill_holes(O[:,y])
    def z(p,near=None):
        a,b=((np.asarray(p)-lo[:2])/G).astype(int); col=O[max(0,a-1):a+2,max(0,b-1):b+2].any((0,1)); l,m=ndimage.label(col)
        if not m: return near if near is not None else 0.
        L=[np.where(l==k+1)[0] for k in range(m)]; cz=[u.mean()*G+lo[2]+G/2 for u in L]; return cz[int(np.argmin([abs(x-near)-len(u)*G*.3 for x,u in zip(cz,L)]))] if near is not None else cz[int(np.argmax([len(u) for u in L]))]
    pel=(J2['hiF']+J2['hiN'])/2; neck=(J2['shF']+J2['shN'])/2; tz=np.median([z(pel*(1-t)+neck*t) for t in(.4,.5,.6,.7,.8)]); hw=abs(J2['shF'][0]-J2['shN'][0])
    j={k:np.array([*p,z(p,tz if k[:2]!='no' else tz)]) for k,p in J2.items()}
    for k in('hiF','hiN'): j[k][2]=tz
    for k in('shF','shN'): j[k][2]=tz*.6+j[k][2]*.4
    B={'hips':np.array([pel[0],pel[1]+28,tz]),'ch':np.array([(pel*.42+neck*.58)[0],(pel*.42+neck*.58)[1],tz]),'nk':np.array([neck[0]*.6+J2['no'][0]*.4,neck[1]+14,tz])}
    B['sp']=B['hips']*.55+B['ch']*.45; hy=J2['no'][1]; hz=np.median(v[hd,2]) if hd.any() else tz; chin=neck[1]+.42*(hy-neck[1]); B['hd']=np.array([J2['no'][0]*.75+neck[0]*.25,chin+4,tz*.6+z(np.array([J2['no'][0],chin-6]),tz)*.4])
    for q_ in 'NF':
        sg=-1 if q_=='N' else 1; sh=j['sh'+q_].copy(); sh[1]-=8; B['a'+q_]=sh; B['c'+q_]=np.array([neck[0]+sg*hw*.13,sh[1]+6,tz]); B['e'+q_]=j['el'+q_]; B['h'+q_]=j['wr'+q_]; B['l'+q_]=j['hi'+q_]; B['k'+q_]=j['kn'+q_]; B['f'+q_]=j['an'+q_]; B['f'+q_][1]=max(B['f'+q_][1],30)
        if c.get('dress') or i in(3,8,2): B['k'+q_][2]=tz+12; B['f'+q_][2]=(B['f'+q_][2]+tz)/2 if c.get('dress') else B['f'+q_][2]
    if i in(4,9): # แขนอยู่หน้าผ้าสไบ: ยึดผิวหน้าสุดเป็นหลัก
        F1_=lambda p_,r_=13:np.percentile(v[(np.hypot(v[:,0]-p_[0],v[:,1]-p_[1])<r_)&~hd,2],96)
        for q_ in 'NF': print('แขน',q_,np.round(B['e'+q_]),np.round(B['h'+q_]),end=' → '); B['e'+q_][2]=F1_(B['e'+q_])-30; B['h'+q_][2]=F1_(B['h'+q_])-22; print(np.round(B['e'+q_][2]),np.round(B['h'+q_][2]))
    if i==3: # ทศกัณฐ์: แขนหลักคือคู่หน้าสุด ตัดแขนเสริมที่ซ้อนอยู่ออกแล้วปิดรู
        F0_=lambda p_,r_=16:np.percentile(v[(np.hypot(v[:,0]-p_[0],v[:,1]-p_[1])<r_)&~hd,2],96)
        rm=np.zeros(len(v),bool)
        for q_ in 'NF':
            e_,h_,a_=B['e'+q_],B['h'+q_],B['a'+q_]; e_[2]=F0_(e_)-44; h_[2]=F0_(h_)-38; fd=(h_-e_)/np.linalg.norm(h_-e_); hh_=h_+fd*95; PT=np.vstack([a_+(e_-a_)*t for t in np.linspace(0,1,14)]+[e_+(h_-e_)*t for t in np.linspace(0,1,14)]+[h_+(hh_-h_)*t for t in np.linspace(0,1,10)]); RT=np.r_[np.linspace(92,62,14),np.linspace(62,52,14),np.linspace(56,66,10)]
            dd_,jj_=cKDTree(PT).query(v,k=6); g_=(dd_-RT[jj_]).min(1); sg=-1 if q_=='N' else 1; print('แขนหลัก',q_,np.round(a_),np.round(e_),np.round(h_)); rm|=((v[:,0]-pel[0])*sg>152)&(v[:,1]>B['hips'][1]-10)&(v[:,1]<neck[1]+30)&~hd&(g_>0)
        key_=np.round(v,2); _,ii_=np.unique(key_,axis=0,return_inverse=True); ii_=ii_.ravel(); f=f[~rm[f].any(1)]
        # เก็บเฉพาะชิ้นใหญ่ + ปิดรู
        nn_=ii_.max()+1; g_=ii_[f]; _,cl_=connected_components(sparse.csr_matrix((np.ones(len(g_)*2),(np.r_[g_[:,0],g_[:,1]],np.r_[g_[:,1],g_[:,2]])),shape=(nn_,nn_)),directed=False); cn_=np.bincount(cl_); f=f[(cn_[cl_[g_[:,0]]]>400)|hd[f[:,0]]]; g_=ii_[f]
        E_=np.vstack([g_[:,[0,1]],g_[:,[1,2]],g_[:,[2,0]]]); Eo=np.vstack([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]); hs=set((E_[:,0]*nn_+E_[:,1]).tolist()); near_rm=np.zeros(nn_,bool); near_rm[ii_[rm]]=1; bnd=[(int(a),int(b),int(o)) for (a,b),o in zip(E_,Eo[:,0]) if int(b)*nn_+int(a) not in hs]; nx={a:(b,o) for a,b,o in bnd}; nv=[];nf=[];base_=len(v)
        while nx:
            a,(b,o)=nx.popitem(); L=[(a,o)]
            while b!=a and b in nx: b2,o=nx.pop(b); L.append((b,o)); b=b2
            if len(L)<4 or len(L)>400 or hd[L[0][1]]: continue
            os_=[o for _,o in L]; c_=v[os_].mean(0); 
            if c_[1]>neck[1]-5 or abs(c_[0]-pel[0])<60: continue
            k0=base_+len(nv); nv.append((c_,uv[os_[0]],n[os_].mean(0))); nf+=[(os_[(t+1)%len(os_)],os_[t],k0) for t in range(len(os_))]
        if nv: v=np.vstack([v,[a for a,_,_ in nv]]); uv=np.vstack([uv,[a for _,a,_ in nv]]).astype(uv.dtype); n=np.vstack([n,[a for _,_,a in nv]]); hd=np.r_[hd,np.zeros(len(nv),bool)]; f=np.vstack([f,nf]).astype(f.dtype)
        print('ตัดแขนเสริม',int(rm.sum()),'ปิดรู',len(nv))
    un=lambda a:a/np.linalg.norm(a); seg={'hips':[(B['hips'],B['sp']),(B['lN']+[0,8,0],B['lF']+[0,8,0])],'sp':[(B['sp'],B['ch'])],'ch':[(B['ch'],B['nk']),(B['cN']*.6+B['aN']*.4-[0,30,0],B['cF']*.6+B['aF']*.4-[0,30,0])],'nk':[(B['nk'],B['hd'])],'hd':[(B['hd']+[0,18,0],B['hd']+[0,max(110,(hy-chin)*2.2),0])]}
    toe={}
    for q_ in 'NF':
        fd=un(B['h'+q_]-B['e'+q_]); seg['c'+q_]=[(B['c'+q_],B['a'+q_]*.75+B['c'+q_]*.25)]; seg['a'+q_]=[(B['a'+q_]*.88+B['e'+q_]*.12,B['e'+q_])]; seg['e'+q_]=[(B['e'+q_]*.94+B['h'+q_]*.06,B['h'+q_])]; seg['h'+q_]=[(B['h'+q_]+fd*14,B['h'+q_]+fd*80)]; seg['l'+q_]=[(B['l'+q_]*.82+B['k'+q_]*.18,B['k'+q_])]; seg['k'+q_]=[(B['k'+q_]*.95+B['f'+q_]*.05,B['f'+q_])]
        near=np.abs(v[:,0]-B['f'+q_][0])<60; lowv=v[near&(v[:,1]<40)]; tp=lowv[np.argsort(-lowv[:,2])[:40]].mean(0) if len(lowv)>40 else B['f'+q_]+[0,-25,70]; toe[q_]=tp*.85+B['f'+q_]*.15; toe[q_][1]=14; seg['f'+q_]=[(B['f'+q_]+[0,-14,4],toe[q_]),(B['f'+q_]+[0,-22,0],B['f'+q_]+[0,-26,-20])]
    cells=np.argwhere(O); N=np.full(O.shape,-1,int); N[tuple(cells.T)]=np.arange(len(cells)); C=cells*G+lo+G/2; R=[];Cc=[];D=[]
    for a in range(-1,2):
        for b in range(-1,2):
            for e in range(-1,2):
                if (a,b,e)<=(0,0,0): continue
                nb=cells+[a,b,e]; ok=((nb>=0)&(nb<N_)).all(1); t=np.full(len(cells),-1); t[ok]=N[tuple(nb[ok].T)]; k=t>=0; R.append(np.where(k)[0]);Cc.append(t[k]);D.append(np.full(k.sum(),np.sqrt(a*a+b*b+e*e)*G))
    M=sparse.csr_matrix((np.concatenate(D),(np.concatenate(R),np.concatenate(Cc))),shape=(len(cells),)*2); tr=cKDTree(C); _,near=tr.query(v,k=3); W=np.zeros((len(v),19)); E=np.zeros((len(v),19))
    for b,nm in enumerate(BN):
        P=np.vstack([a+(e-a)*t for a,e in seg[nm] for t in np.linspace(0,1,16)[:,None]]); _,src=tr.query(P); g=dijkstra(M,directed=False,indices=np.unique(src),min_only=True); W[:,b]=g[near].min(1); E[:,b]=cKDTree(P).query(v)[0]
    W[~np.isfinite(W)]=5e3; geo=W.copy(); AR=[6,7,8,10,11,12]; ar=c.get('ar',52); W=1/(W+14)**4.5; y=v[:,1]
    # แขน: เฉพาะผิวที่ห่างแกนแขนไม่เกินรัศมี
    ad=E[:,AR].min(1); far=np.clip((ad-ar)/14,0,1); W[:,AR]*=(1-far)[:,None]
    key0=np.round(v,2); _,iv=np.unique(key0,axis=0,return_inverse=True); iv=iv.ravel(); n0=iv.max()+1; F0=iv[f]; e0=np.vstack([F0[:,:2],F0[:,1:],F0[:,[2,0]]]); v0=np.zeros((n0,3)); v0[iv]=v; l0=np.linalg.norm(v0[e0[:,0]]-v0[e0[:,1]],axis=1)+.01; SG=sparse.csr_matrix((l0,(e0[:,0],e0[:,1])),shape=(n0,n0)); 
    for q_,ks in(('N',[6,7,8]),('F',[10,11,12])):
        ax=B['h'+q_]-B['e'+q_]; ln=np.linalg.norm(ax); t=((v0-B['e'+q_])@ax)/ln/ln; r0=np.linalg.norm(v0-B['e'+q_]-np.outer(t,ax),axis=1); hp_=np.array([[(a-dx)/s,(dy-b)/s] for a,b in json.load(open('pose.json'))[str(i)]['h'+q_]]); hp_=np.vstack([hp_,hp_.mean(0),(hp_[0]+hp_[5])/2,(hp_[0]+hp_[17])/2]); hd2=cKDTree(hp_).query(v0[:,:2])[0]; hw_=110 if (i==8 and q_=='F') else 36 if i not in(3,11) else 46; so=np.where((t>.35)&(t<.8)&(r0<ar))[0]; r1=np.linalg.norm(v0-B['a'+q_],axis=1); ds=dijkstra(SG,directed=False,indices=so,min_only=True); tt=np.clip(t,0,1); past=np.linalg.norm(v0-(B['h'+q_]+ax/ln*42),axis=1); bad=(ds>ln*.85+135)|((t>.95)&(hd2>hw_)&(r0>30))|((t>.3)&(t<=1.05)&(r0>c.get('fr',60)))|((t>1)&(np.abs(v0[:,2]-B['h'+q_][2]-ax[2]/ln*40)>72)); 
        W[:,ks]*=(1.-bad[iv])[:,None]
    for q_,ks in(('N',(8,7)),('F',(12,11))): W[:,ks[0]]*=1+3*np.clip(((v-B['h'+q_])@un(B['h'+q_]-B['e'+q_]))/20,0,1)
    if i in SHEET: # ผิวลำตัวที่หันเข้าหาแกนแขน = ลำตัว ไม่ใช่แขน
        for q_ in 'NF':
            for a_,b_,k_ in(('a','e',(6,7,8) if q_=='N' else (10,11,12)),('e','h',(6,7,8) if q_=='N' else (10,11,12))):
                p0,p1=B[a_+q_],B[b_+q_]; ax=p1-p0; t_=((v-p0)@ax)/(ax@ax); rv=v-p0-np.outer(np.clip(t_,0,1),ax); rl=np.linalg.norm(rv,axis=1)+1e-6; c_=(rv*n).sum(1)/rl/(np.linalg.norm(n,axis=1)+1e-6); inn=(np.sign(p0[0]-pel[0])*(rv[:,0])<4); bad_=(t_>.12)&(t_<.92)&inn&(c_<-.25)&(rl>18)&(rl<95); W[np.ix_(np.where(bad_)[0],list(k_))]=0
    if hd.any(): h_=np.clip((y-B['hd'][1]+6)/26,0,1)*hd; W*=(1-h_)[:,None]; W[:,4]+=h_*(W.sum(1)+1e-12)*0+h_*1e-6+h_*W.max()*0; W[h_>=1]=np.eye(19)[4]
    W/=W.sum(1,keepdims=True)
    if i==8: W[:,9]+=W[:,10:13].sum(1); W[:,10:13]=0 # มือซ้ายถือคัมภีร์แนบอก: ทั้งแขนไปกับไหล่
    if i==3:
        ex=(~hd)&(np.abs(v[:,0]-pel[0])>95)&(E[:,AR].min(1)>ar)&(y>B['ch'][1]-160)&(y<neck[1]+80); W[ex]=np.eye(19)[2]; hh=(y>B['hd'][1]+20)&(E[:,AR].min(1)>ar); W[hh]=np.eye(19)[4]
    # ขา/กางเกง/กระโปรง: แบ่งตามระนาบข้อต่อ ผิวจึงไม่ยืดฉีก
    armw=W[:,AR].sum(1); ss=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1)); wd=100 if c.get('dress') else 26; cx=(B['kN'][0]+B['kF'][0])/2; cx=pel[0]+(cx-pel[0])*np.clip((pel[1]-y)/(pel[1]-B['kN'][1]),0,1.6); sd=1/(1+np.exp(-(v[:,0]-cx)/(wd/2.4))); Lw=np.zeros((len(v),19))
    for ks,q_,sh in(((13,14,15),'N',1-sd),((16,17,18),'F',sd)):
        dl=un(un(B['l'+q_]-B['k'+q_])+un(B['k'+q_]-B['f'+q_])); th_=ss((B['l'+q_][1]+38+.25*np.abs(v[:,0]-pel[0])-y)/105); kn=ss(.5-((v-B['k'+q_])@dl)/70); ft=ss(.5-((v-B['f'+q_])@un(B['k'+q_]-B['f'+q_]))/44); ft=ft*np.clip((85-E[:,ks[2]])/25,0,1); Lw[:,ks[0]]=sh*th_*(1-kn); Lw[:,ks[1]]=sh*th_*kn*(1-ft); Lw[:,ks[2]]=sh*th_*kn*ft
    Lw[:,0]=1-Lw.sum(1); lk=ss((B['hips'][1]+25-y)/40)*(1-np.clip(armw*1.6,0,1)); W=W*(1-lk)[:,None]+Lw*lk[:,None]
    # ตัดเยื่อที่เชื่อมมือ/ปลายแขนกับลำตัว ผ้า หรือขา (มือแนบสะโพกในท่ายืน)
    am=W.argmax(1); fa=np.isin(am,[7,8,11,12]); up=np.isin(am,[6,10]); lowb=~(fa|up); web=(fa[f].any(1)&lowb[f].any(1)); aw_=np.isin(am,[6,7,8,10,11,12]); web|=(aw_[f].any(1)&np.isin(am,[0,13,14,15,16,17,18])[f].any(1)); 
    # เศษนิ้วมือที่หลุด: คืนให้มือข้างที่ใกล้สุด
    g=iv[f[~web]]; _,cl_=connected_components(sparse.csr_matrix((np.ones(len(g)*2),(np.r_[g[:,0],g[:,1]],np.r_[g[:,1],g[:,2]])),shape=(n0,n0)),directed=False); cnt_=np.bincount(cl_); small=(cnt_[cl_]<500)[iv]&lowb; ha=np.where(np.isin(am,[8,12]))[0]; dd,jj=cKDTree(v[ha]).query(v[small]); si=np.where(small)[0][dd<60]; si=si[(~((v[si,1]<484)|(v[si,0]>-177)))|(v[si,0]>100)] if i==10 else si; _,jj2=cKDTree(v[ha]).query(v[si]); W[si]=W[ha[jj2]]; am=W.argmax(1); fa=np.isin(am,[7,8,11,12]); lowb=~(fa|np.isin(am,[6,10])); web=(fa[f].any(1)&lowb[f].any(1)); aw_=np.isin(am,[6,7,8,10,11,12]); web|=(aw_[f].any(1)&np.isin(am,[0,13,14,15,16,17,18])[f].any(1)); print('ตัดเยื่อ',int(web.sum()),'คืนนิ้ว',len(si)); f=f[~web]
    if i==3: # เศษเล็กลอยที่แขน
        g=iv[f]; _,c3=connected_components(sparse.csr_matrix((np.ones(len(g)*2),(np.r_[g[:,0],g[:,1]],np.r_[g[:,1],g[:,2]])),shape=(n0,n0)),directed=False); n3=np.bincount(c3); d3=(n3[c3]<220)[iv]&(W[:,AR].sum(1)>.3); f=f[~d3[f].any(1)]; print('เศษแขน',int(d3.sum()))
    if i==4: # เศษสไบลอยข้างเอว + ปอยผมแข็งเหนือไหล่
        aw4=W[:,AR].sum(1); d4=v[:,0]-pel[0]; dx4=np.abs(d4); hy4=B['hips'][1]+8; free=(aw4<.5)&~hd; cut4=free&(dx4>96)&(y>hy4)&(y<B['ch'][1]-30); f=f[~cut4[f].any(1)]
        sh4=free&(dx4>86)&(y<=hy4+6)&(y>hy4-230); s4=np.clip((hy4-y[sh4])/215,0,1)**.75; v[sh4,0]=pel[0]+np.sign(d4[sh4])*(84+(dx4[sh4]-86)*(.1+.9*s4)); v[sh4,2]=tz+(v[sh4,2]-tz)*(.6+.4*s4)
        hr4=free&(y>B['aN'][1]+34)&(np.abs(v[:,0]-B['nk'][0])>66); v[hr4,0]=B['nk'][0]+np.sign(v[hr4,0]-B['nk'][0])*(66+(np.abs(v[hr4,0]-B['nk'][0])-66)*.3); y=v[:,1]; print('ตัดเศษ',int(cut4.sum()),int(sh4.sum()),int(hr4.sum()))

    # เรียบน้ำหนัก (รวมจุดซ้ำตามตะเข็บ UV)
    key=np.round(v,2); _,inv=np.unique(key,axis=0,return_inverse=True); inv=inv.ravel(); nu=inv.max()+1; Fm=inv[f]; ed=np.vstack([Fm[:,:2],Fm[:,1:],Fm[:,[2,0]]]); Mx=sparse.csr_matrix((np.ones(len(ed)*2),(np.r_[ed[:,0],ed[:,1]],np.r_[ed[:,1],ed[:,0]])),shape=(nu,nu)); Mx.data[:]=1; Mx=sparse.diags(1/np.maximum(1,np.asarray(Mx.sum(1)).ravel()))@Mx
    # จุดปลายแขนที่น้ำหนักไปเกาะลำตัว: คืนแขน
    tb=np.linalg.norm(v[:,:2]-np.clip(v[:,:2],[B['cN'][0]-40,0],[B['cF'][0]+40,1e4]),axis=1); am=W.argmax(1)
    for q_,ks in(('N',[6,7,8]),('F',[10,11,12])):
        sg=-1 if q_=='N' else 1; odd=np.isin(am,[1,2,3,5,9])&(E[:,ks].min(1)<c.get('fr',60)+15)&((v[:,0]-pel[0])*sg>hw*.5+30)&(y<B['a'+q_][1]-60)&(y>B['h'+q_][1]-40); near_=np.where(np.isin(am,ks))[0]
        if odd.sum() and len(near_) and i!=3: dd,jj=cKDTree(v[near_]).query(v[odd]); oi=np.where(odd)[0][dd<30]; W[oi]=W[near_[jj[dd<30]]]; print('คืนแขน',q_,len(oi))
    rig_=np.zeros(len(v),bool)
    if i in(5,6): rig_=((v[:,0]-B['hd'][0]>58)|(v[:,0]-B['hd'][0]>10)&(v[:,1]>neck[1]+14))&~hd&(v[:,1]>neck[1]-10)&(v[:,2]<tz+30)&(E[:,AR].min(1)>45); W[rig_]=np.eye(19)[2]
    hr=np.zeros(len(v),bool); hc_=c.get('hair')
    if hc_: hr=(v[:,2]<tz-hc_[1])&(np.abs(v[:,0]-B['hd'][0])<hc_[0])&(v[:,1]>B['ch'][1]-hc_[2])&(v[:,1]<B['hd'][1]+30); W[hr]=np.eye(19)[2]
    Wu=np.zeros((nu,19)); np.add.at(Wu,inv,W); Wu/=np.bincount(inv)[:,None]; vu=np.zeros((nu,3)); np.add.at(vu,inv,v); vu/=np.bincount(inv)[:,None]; hu=np.bincount(inv,hd)>0
    # ผ้าพลิ้ว: ไกลจากกระดูก
    # ผ้า = ส่วนบางที่อยู่ห่างเนื้อตัว (วัดความหนาจริงจากปริมาตร)
    R0=c.get('R',26); core=ndimage.distance_transform_edt(np.pad(O,1))[1:-1,1:-1,1:-1]*G>=R0; dc=ndimage.distance_transform_edt(~core)*G; vi=((v-lo)/G).astype(int); de=dc[tuple(vi.T)]-R0; aw=W[:,AR].sum(1); de=np.maximum(de,(E.min(1)-92)*(y<B['hips'][1])) if c.get('dress') else de; de=np.where(aw>.25,0,de); de=np.where((y<75)&(E.min(1)<95),0,de); de=np.where(hd&(y>B['hd'][1]+(150 if i!=3 else 0)),0,de); de=np.where(hd&(v[:,2]>B['hd'][2]-40),0,de)
    de=np.where(rig_,0,de); de=np.where(hr,60,de)
    dist=np.zeros(nu); np.add.at(dist,inv,de); dist/=np.bincount(inv); thr=c.get('cl',12); cm=dist>thr
    np.save(f'c4/{i}_cm.npy',dist[inv]-thr) if os.environ.get('CM') else None
    if i==11: cm&=~((vu[:,2]<tz-60)&(np.abs(vu[:,0]-pel[0])>75))
    if i==3: cm&=vu[:,1]<pel[1]
    if C4: cm&=False
    sel=np.where(cm)[0]; chains=[]; CW={}
    if len(sel):
        sub=Mx[sel][:,sel]; k,lab=connected_components(sub,directed=False)
        # รวมชิ้นที่อยู่ใกล้กัน
        cen=[vu[sel[lab==a]].mean(0) for a in range(k)]; cnt=np.bincount(lab)
        for a in np.argsort(-cnt):
            if cnt[a]<70: continue
            ids=sel[lab==a]; P=vu[ids]; hgt=P[:,1].max()-P[:,1].min()
            if hgt<70: continue
            nb=2 if hgt<170 else 3; qs=np.linspace(P[:,1].max(),P[:,1].min(),nb+1); cs=[P[(P[:,1]<=qs[m]+1)&(P[:,1]>=qs[m]-(qs[0]-qs[-1])/nb*.5)].mean(0) if m<nb else P[P[:,1]<qs[-1]+25].mean(0) for m in range(nb+1)]
            top=ids[P[:,1]>qs[0]-30]; par=int(Wu[top].sum(0).argmax()); par={6:2,7:2,8:0,10:2,11:2,12:0,13:0,14:0,16:0,17:0,5:2,9:2}.get(par,par); chains.append([par,[[round(float(x),4) for x in p*U] for p in cs]]); CW[len(chains)-1]=(ids,qs,nb,par)
            if len(chains)>=(6 if i!=3 else 4): break
    nb0=19; ncol=nb0+sum(len(c_[1])-1 for c_ in chains); Wc=np.zeros((nu,ncol)); Wc[:,:19]=Wu; o=nb0
    for m,(ids,qs,nb,par) in CW.items():
        t=(qs[0]-vu[ids,1])/(qs[0]-qs[-1])*nb; bl=np.clip((dist[ids]-thr)/22,0,1)*np.clip(t/.35,0,1); bl=bl*bl*(3-2*bl); w=np.stack([np.clip(1-np.abs(t-(b+.5)),0,1) if 0<b<nb-1 else np.clip(1.5-t,0,1) if b==0 else np.clip(t-(nb-1.5),0,1) for b in range(nb)],1); w/=w.sum(1,keepdims=True)+1e-9
        bw=Wc[ids,:19]*.35; bw[:,par]+=.65; Wc[ids]=0; Wc[ids,:19]=bw*(1-bl)[:,None]; Wc[ids,o:o+nb]=w*bl[:,None]; o+=nb
    if i==11:
        su=SG_u(ed,vu,nu); bz=(np.abs(vu[:,0]-pel[0])<70)&(np.abs(vu[:,1]-B['hips'][1]+20)<25); base=np.where(bz)[0][vu[bz,2].argmin()]; low_=np.where((vu[:,2]<vu[:,2].min()+75)&(vu[:,1]<B['kN'][1]+90)&(vu[:,1]>60))[0]; d0=dijkstra(su,directed=False,indices=base); d0[~np.isfinite(d0)]=-1; tip=low_[d0[low_].argmax()]; dt=dijkstra(su,directed=False,indices=tip); Lt=dt[base]; tl=np.where((dt<Lt+10)&(d0>=0)&(d0+dt<Lt+90)&(vu[:,2]<tz-20))[0]; nb=5; t=np.clip((Lt-dt[tl])/Lt*nb,0,nb); print('หาง',len(tl),round(float(Lt)),vu[base].round(),vu[tip].round(),'tz',tz,B['kN'],vu[:,2].min())
        cs=[vu[tl[np.abs(t-k)<.22]].mean(0) for k in range(nb+1)]; chains.append([0,[[round(float(x),4) for x in p*U] for p in cs],1]); w=np.stack([np.clip(1-np.abs(t-(b+.5)),0,1) if 0<b<nb-1 else np.clip(1.5-t,0,1) if b==0 else np.clip(t-(nb-1.5),0,1) for b in range(nb)],1); w/=w.sum(1,keepdims=True)+1e-9; bl=np.clip(t/.5,0,1)[:,None]; Wc=np.hstack([Wc,np.zeros((nu,nb))]); Wc[tl]=0; Wc[tl,0]=(1-bl)[:,0]; Wc[tl[:,None],np.arange(o,o+nb)[None]]=w*bl; o+=nb
        # ตัดเยื่อหาง-ขา: เศษที่หลุดตามหางไปด้วย
        T_=np.zeros(nu); T_[tl]=t; isT=np.zeros(nu,bool); isT[tl]=1; far_=isT&(T_>.8); FF=inv[f]; wb=(far_[FF].any(1)&(~isT[FF]).any(1)); G2=FF[~wb]; _,cl=connected_components(sparse.csr_matrix((np.ones(len(G2)*2),(np.r_[G2[:,0],G2[:,1]],np.r_[G2[:,1],G2[:,2]])),shape=(nu,nu)),directed=False); cn=np.bincount(cl); loose=np.where((~isT)&(cn[cl]<4000)&(cn[cl]>0)&(vu[:,1]<B['hips'][1]))[0]; tf=np.where(far_)[0]; dd,jj=cKDTree(vu[tf]).query(vu[loose]); Wc[loose[dd<45]]=Wc[tf[jj[dd<45]]]; isT[loose[dd<45]]=1; far_[loose[dd<45]]=1; wb=(far_[FF].any(1)&(~isT[FF]).any(1)); print('เยื่อหาง',wb.sum(),len(loose)); f=f[~wb]; Fm=inv[f]; ed=np.vstack([Fm[:,:2],Fm[:,1:],Fm[:,[2,0]]]); Mx=sparse.csr_matrix((np.ones(len(ed)*2),(np.r_[ed[:,0],ed[:,1]],np.r_[ed[:,1],ed[:,0]])),shape=(nu,nu)); Mx.data[:]=1; Mx=sparse.diags(1/np.maximum(1,np.asarray(Mx.sum(1)).ravel()))@Mx
    RBN=[]
    if i in SHEET: # แผ่นผ้าจริง: มีจีบ ขอบเรียบ แกว่งตามแรง
        bod=v[~hd]; fz=lambda x,y,w,sg:(lambda q:(q[:,2]*sg).max()*sg if len(q) else np.nan)(bod[(np.abs(bod[:,0]-x)<w)&(np.abs(bod[:,1]-y)<9)]); hv_=v[hd]; mx_=np.median(hv_[:,0]); bk=hv_[np.abs(hv_[:,0]-mx_)<34]; kz=np.percentile(bk[:,2],.4); kp=bk[bk[:,2]<kz+16].mean(0)
        for kind,art,x0,y0,L_,w0,w1,dx_,back in SHEET[i]:
            m_=26; col=12; t=np.linspace(0,1,m_+1); sg=-1 if back else 1
            if kind=='r': par=4; pth=np.c_[kp[0]+dx_*(6+34*t**.8),kp[1]-6-L_*t**1.12,kp[2]+8-10*np.sin(t*2.2)-46*t+7*np.sin(t*5+dx_)]; nb=3; tip=.09;fork=1; phi=.5*dx_
            else:
                par=0; nb=5; tip=.146; fork=0; phi=0 if kind=='p' else (.55 if dx_>=0 else -.55); ys=y0-L_*t; z=np.array([fz(x0+dx_*L_*a_,yy,w0*.5,sg) for a_,yy in zip(t,ys)]); 
                ok=~np.isnan(z); z=np.interp(t,t[ok],z[ok])*sg; z=np.maximum.accumulate(z)+(5 if kind=='p' else 9)+t*(10 if kind=='p' else 46); z=np.convolve(np.pad(z,3,mode='edge'),np.ones(7)/7,'valid'); pth=np.c_[x0+dx_*L_*t,ys,z*sg]
            wd=w0+(w1-w0)*np.clip(t/.8,0,1)**.8; cs_=[pth[int(round(m_*a_/nb))] for a_ in range(nb+1)]; chains.append([par,[[round(float(x),4) for x in p*U] for p in cs_]]+([0,sg,round(float(w1*U*.4),4)] if kind!='r' else [])); Wc=np.hstack([Wc,np.zeros((nu,nb))]); V_=[];uv_=[];w_=[];F_=[]; pl=5.5 if kind!='r' else 2.; 
            for a_ in range(m_+1):
                for b_ in range(col+1):
                    e_=b_/col*2-1; sh_=(1-abs(e_)) if fork else abs(e_); yy=1-tip*sh_; ta=t[a_]*yy; q_=np.array([np.interp(ta,t,pth[:,k]) for k in range(3)]); wq=np.interp(ta,t,wd); ple=pl*(np.sin(e_*7.2+x0*.1+ta*1.5)*(.25+.75*ta))-(9 if kind!='r' else 3)*e_*e_
                    an=phi*min(1,ta*1.6); V_.append(q_+[e_*wq*.5*np.cos(an)-sg*ple*np.sin(an),0,e_*wq*.5*np.sin(an)+sg*ple*np.cos(an)]); uv_.append([ .9+.1*(.03+.94*b_/col),(art+.004+.992*(ta))/3]); r_=np.zeros(Wc.shape[1]); tt=ta*nb; bl=np.clip(ta/.12,0,1); bl=bl*bl*(3-2*bl); r_[par]=1-bl; ww=np.clip(1-np.abs(np.clip(tt,.5,nb-.5)-(np.arange(nb)+.5)),0,1); r_[o:o+nb]=ww/ww.sum()*bl; w_.append(r_)
                    if a_ and b_: k_=(a_-1)*(col+1)+b_-1; F_+=[(k_,k_+1,k_+col+2),(k_,k_+col+2,k_+col+1)]
            RBN.append((np.array(V_),np.array(uv_),np.array(w_),np.array(F_),sg)); o+=nb
    keep=hu&(vu[:,1]>B['hd'][1]+20)&~cm
    W0=Wc.copy()
    for _ in range(6): Wc=.4*Wc+.6*(Mx@Wc)
    Wc[keep]=W0[keep]
    if C4: # รักแร้: เกลี่ยเพิ่มแบบขอบนุ่ม กันผิวฉีก
        pk=np.zeros(len(Wc))
        for sh in('aN','aF'):
            if sh in B: d_=np.linalg.norm((vu[:len(Wc)]-(B[sh]-np.array([0,70,0])))/np.array([75,95,95]),axis=1); pk=np.maximum(pk,np.clip(1.6-d_*1.1,0,1))
        print('รักแร้',int((pk>.5).sum()),[b_ for b_ in BN if b_[0] in'se'])
        for _ in range(40): Wc=Wc+pk[:,None]*.7*((Mx@Wc)-Wc)
        Wc/=Wc.sum(1,keepdims=True).clip(1e-6)
    W=Wc[inv]
    if C4: # มือ/ปลายแขนตามแขนล้วน
        for ks in([6,7,8],[10,11,12]):
            a_=W[:,ks].sum(1); f_=W[:,ks[1:]].sum(1); k_=(f_>.42)|((a_>.55)&(f_>.3)); q_=np.zeros_like(W); q_[:,ks]=W[:,ks]; W[k_]=q_[k_]/q_[k_].sum(1,keepdims=True); print('มือล้วน',int(k_.sum()))
    if i in(4,9) and not os.environ.get('CM'): # เลื่อนจมูกของทรงให้ตรงกับจมูกในภาพหน้า
        mt_=json.load(open('face2/meta.json'))[str(i)]; k_=1024/mt_['w']; X_p=(v[:,0]-mt_['c'][0])*k_+512; Y_p=512-(v[:,1]-mt_['c'][1])*k_; y0_,dy_=(505,50) if i==9 else (533,30); g_=np.where(Y_p<y0_,np.clip((Y_p-(y0_-90))/90,0,1),np.clip((y0_+110-Y_p)/110,0,1)); g_=np.sin(g_*np.pi/2)**2*np.exp(-((X_p-512)/70)**2)*(n[:,2]>-.3)*(v[:,2]>B['hd'][2]); v=v.copy(); v[:,1]-=g_*dy_/k_
    if not os.environ.get('CM'): # รีดผิวให้เรียบ: เกลี่ยทรง+ทิศผิวโดยรักษาสันคม
        q_=np.round(v*50).astype(np.int64); _,fi0,iv=np.unique(q_,axis=0,return_index=True,return_inverse=True); iv=iv.ravel(); P_=v[fi0].astype(np.float64).copy(); Fw=iv[f]; Fw=Fw[(Fw[:,0]!=Fw[:,1])&(Fw[:,1]!=Fw[:,2])&(Fw[:,0]!=Fw[:,2])]; E_=np.unique(np.sort(np.vstack([Fw[:,[0,1]],Fw[:,[1,2]],Fw[:,[2,0]]]),1),axis=0); E_=np.vstack([E_,E_[:,::-1]]); ho_=np.zeros(len(P_),bool); 
        ec=np.unique(np.sort(np.vstack([Fw[:,[0,1]],Fw[:,[1,2]],Fw[:,[2,0]]]),1),axis=0,return_counts=True); ho_[ec[0][ec[1]!=2].ravel()]=True
        def nrm_(P):
            fn=np.cross(P[Fw[:,1]]-P[Fw[:,0]],P[Fw[:,2]]-P[Fw[:,0]]); N=np.zeros_like(P); [np.add.at(N,Fw[:,k],fn) for k in range(3)]; return N/(np.linalg.norm(N,axis=1,keepdims=True)+1e-9)
        Nw=nrm_(P_); hv_=np.zeros(len(P_)); hdw=np.zeros(len(P_),bool); hdw[iv[:len(hd)][hd]]=True
        for it in range(14): # Taubin ถ่วงน้ำหนักตามทิศผิว
            lam=.5 if it%2==0 else -.52; w_=np.clip((Nw[E_[:,0]]*Nw[E_[:,1]]).sum(1)-.35,0,1)[:,None]+1e-4; A_=np.zeros_like(P_); Wt=np.zeros((len(P_),1)); np.add.at(A_,E_[:,0],P_[E_[:,1]]*w_); np.add.at(Wt,E_[:,0],w_); d_=np.where(Wt>1e-9,A_/np.maximum(Wt,1e-9)-P_,0); d_[ho_]=0; d_[hdw]*=.35; P_+=lam*d_
            if it%4==3: Nw=nrm_(P_)
        mv=np.linalg.norm(P_-v[fi0],axis=1); print('รีดเรียบ ขยับเฉลี่ย/มากสุด',mv.mean().round(2),mv.max().round(1)); v=P_[iv].astype(v.dtype)
        Nw=nrm_(P_)
        for it in range(5):
            w_=np.clip((Nw[E_[:,0]]*Nw[E_[:,1]]).sum(1)-.45,0,1)[:,None]**1.5; A_=Nw*.6; np.add.at(A_,E_[:,0],Nw[E_[:,1]]*w_); Nw=A_/(np.linalg.norm(A_,axis=1,keepdims=True)+1e-9)
        n2=Nw[iv]; ok_=(n2*n).sum(1)>.2; n=np.where(ok_[:,None],n2,n).astype(n.dtype)
    if not os.environ.get('CM') and i!=11: # แสงบนหน้านวล: ผสมทิศผิวหน้ากับทรงมน
        mt_=json.load(open('face2/meta.json'))[str(i)]; k_=1024/mt_['w']; X_p=(v[:,0]-mt_['c'][0])*k_; Y_p=(v[:,1]-mt_['c'][1])*k_; N_s=np.c_[X_p/430,Y_p/520,np.sqrt(np.clip(1-(X_p/430)**2-(Y_p/520)**2,.05,1))]; N_s/=np.linalg.norm(N_s,axis=1,keepdims=True); g_=np.exp(-((X_p/250)**4+(Y_p/290)**4))*np.clip((n[:,2]+.1)/.3,0,1)*(v[:,2]>B['hd'][2])*{5:.68,8:.5,12:.5,3:.4}.get(i,.42); n=n*(1-g_[:,None])+N_s*g_[:,None]; n=(n/(np.linalg.norm(n,axis=1,keepdims=True)+1e-9)).astype(np.float32)
    # ตัดมือก้อนเดิมที่ข้อมือ แล้ววัดขนาดตอแขน (มือ 5 นิ้วใส่ตอนรัน)
    XH={}
    if not os.environ.get('CM'):
        rm_=np.zeros(len(f),bool)
        for q_,kh,ks in(('N',8,[6,7,8]),('F',12,[10,11,12])):
            if i==8 and q_=='F': continue
            h_,e_=B['h'+q_],B['e'+q_]; d_=un(h_-e_); to=np.array([-1. if q_=='N' else 1.,0,0]); c_=d_@to; x_=np.cross(d_,to); Kx=np.array([[0,-x_[2],x_[1]],[x_[2],0,-x_[0]],[-x_[1],x_[0],0]]); RQ=np.eye(3)+Kx+Kx@Kx/(1+c_); pc=(v-h_)@RQ.T; pc[:,0]*=to[0]; aw_=W[:,ks].sum(1); own=(aw_>.45)
            cut_=(own&(pc[:,0]>3)&(np.hypot(pc[:,1],pc[:,2])<120)); rm_|=cut_[f].all(1); st_=own&(np.abs(pc[:,0])<16)&(np.hypot(pc[:,1],pc[:,2])<60); ce=np.median(pc[st_][:,1:],0) if st_.sum()>12 else np.zeros(2); rr=np.percentile(np.abs(pc[st_][:,1:]-ce),88,axis=0) if st_.sum()>12 else np.array([24,26.]); fl_=np.linalg.norm(h_-e_)*U; base=fl_*(.78 if i not in(4,9) else .70)/.188; s_=float(np.clip(rr.mean()*U/.0262,base*.92,base*1.22)); s_=float(np.clip(s_,1.02 if i not in(4,9,10) else .86,1.45)); s_={3:1.42,8:1.16}.get(i,s_); rr=np.minimum(rr,{3:78}.get(i,62)); XH[q_]=dict(s=round(s_,3),r=[round(float(max(rr[0]*U,.0225*s_)),4),round(float(max(rr[1]*U,.029*s_)),4)],o=[round(float(x*U),4) for x in ce],fa=np.where(own&(pc[:,0]>-75)&(pc[:,0]<-6)&(np.hypot(pc[:,1],pc[:,2])<70))[0]); print('ข้อมือ',q_,'แขน',round(fl_,3),'ตอ',(rr*U).round(3),'s',round(s_,2),'ตัด',int(cut_[f].all(1).sum()))
        f=f[~rm_]
    XF={}
    if i in(1,) and not os.environ.get('CM'): # เท้าเปล่า 5 นิ้ว
        rf_=np.zeros(len(f),bool)
        for q_,kn_,fo_ in(('N',14,15),('F',17,18)):
            own=(W[:,[kn_,fo_]].sum(1)>.5); a_=B['f'+q_]; low=v[own&(v[:,1]<28)]; fwd=toe[q_]-a_; an_f=np.arctan2(fwd[0],fwd[2]); ln_=(low[:,[0,2]]@np.array([np.sin(an_f),np.cos(an_f)])); LN=float(np.percentile(ln_,99)-np.percentile(ln_,1)); LN=min(LN*1.0,172.); yc=LN*.44
            ring=v[own&(np.abs(v[:,1]-yc)<7)]; ce=np.array([(np.percentile(ring[:,k_],3)+np.percentile(ring[:,k_],97))/2 for k_ in(0,2)]); rr=[float(np.percentile(np.abs(ring[:,k_]-ce[j_]),96)*1.04) for j_,k_ in enumerate((0,2))]
            cu=own&(v[:,1]<yc); nl_=(np.hypot(v[:,0]-a_[0],v[:,2]-a_[2])<130)&(v[:,1]<yc+22)&(W[:,[kn_,fo_]].sum(1)>.2); ot_=nl_&((np.abs(v[:,0]-ce[0])>rr[0]*1.02)|(np.abs(v[:,2]-ce[1])>rr[1]*1.02)); rf_|=cu[f].all(1)|(nl_&(v[:,1]<yc-2))[f].any(1)|ot_[f].any(1); XF[q_]=dict(l=round(LN*U,4),a=round(float(an_f),3),c=[round(float(x*U),4) for x in ce],r=[round(x*U,4) for x in rr]); print('ข้อเท้า',q_,XF[q_],'พื้น',round(float(v[:,1].min()*U),3))
        f=f[~rf_]
    # ปิดรูที่มือ/ปลายแขน: เกลี่ยขอบให้เรียบแล้วปิดด้วยผิวสีเดียวกัน
    from collections import defaultdict
    aa_=np.zeros(nu); np.maximum.at(aa_,inv,W[:,[7,8,11,12]].sum(1))
    for rep in range(6): # ริ้วแหลมที่ขอบ: ตัดสามเหลี่ยมที่เกาะด้านเดียว
        g=inv[f]; e3=np.stack([np.sort(g[:,[0,1]],1),np.sort(g[:,[1,2]],1),np.sort(g[:,[2,0]],1)],1).astype(np.int64); k3=e3[...,0]*nu+e3[...,1]; u3,i3,c3_=np.unique(k3.ravel(),return_inverse=True,return_counts=True); op=(c3_[i3].reshape(-1,3)==1).sum(1)>=2; f=f[~(op&(aa_[g].min(1)>.35))]
    g=inv[f]; _,cz=connected_components(sparse.csr_matrix((np.ones(len(g)*2),(np.r_[g[:,0],g[:,1]],np.r_[g[:,1],g[:,2]])),shape=(nu,nu)),directed=False); cy=np.bincount(cz)[cz]; dz=(cy[g[:,0]]<160)&(aa_[g].min(1)>.3); f=f[~dz]; print('เศษมือ',int(dz.sum()))
    FF=inv[f]; de_=np.vstack([FF[:,[0,1]],FF[:,[1,2]],FF[:,[2,0]]]); ko_=de_[:,0]*nu+de_[:,1]; bd_=de_[~np.isin(ko_,de_[:,1]*nu+de_[:,0])]; hw8=np.zeros(nu); np.maximum.at(hw8,inv,W[:,[7,8,11,12]].sum(1)); bd_=bd_[(hw8[bd_]>.35).all(1)&(bd_[:,0]!=bd_[:,1])]; nx=defaultdict(list); [nx[a].append(b) for a,b in bd_]; vp=np.zeros((nu,3)); vp[inv]=v; one=np.zeros(nu,int); one[inv]=np.arange(len(v)); done_=[0,0]
    pal_=cv2.imread(f'x/{i}_t.png'); ns=pal_.shape[0]; AV,AN,AU,AW,AF=[],[],[],[],[]
    while any(nx.values()):
        s0=next(k for k,q in nx.items() if q); lp=[s0]; cu=s0
        while nx[cu]:
            cu=nx[cu].pop()
            if cu in lp: lp=lp[lp.index(cu):]; break
            lp.append(cu)
        if len(lp)<4: continue
        lp=np.array(lp); clo=np.linalg.norm(vp[lp[0]]-vp[lp[-1]])<30; P=vp[lp].copy(); per=np.linalg.norm(P-np.roll(P,1,0),axis=1).sum()
        if not clo or per<6 or per>700: done_[1]+=1; continue
        for _ in range(30): P=.5*P+.25*(np.roll(P,1,0)+np.roll(P,-1,0))
        vp[lp]=P; c0=P.mean(0); m_=len(lp); hj=[7,8] if W[one[lp]][:,[7,8]].sum()>W[one[lp]][:,[11,12]].sum() else [11,12]; near=np.where(W[:,hj].sum(1)>.6)[0]; hc=v[near].mean(0) if len(near) else c0
        rr=np.vstack([P,c0+(P-c0)*.55,c0[None]]); fa_=[]
        for a_ in range(m_):
            b_=(a_+1)%m_; fa_+=[(b_,a_,m_+a_),(b_,m_+a_,m_+b_),(m_+b_,m_+a_,2*m_)]
        fa_=np.array(fa_); fn=np.cross(rr[fa_[:,1]]-rr[fa_[:,0]],rr[fa_[:,2]]-rr[fa_[:,0]]); vn_=fn.sum(0); vn_/=np.linalg.norm(vn_)+1e-9; r_=np.sqrt(per)*.55; rr[m_:2*m_]+=vn_*r_*.7; rr[2*m_]+=vn_*r_
        ro=n[one[lp]]; N_=np.vstack([un_ if (np.linalg.norm(un_)>0) else vn_ for un_ in (ro*.6+vn_*.6)]+[vn_]*(m_+1)); N_/=np.linalg.norm(N_,axis=1,keepdims=True)+1e-9
        cand=near[np.linalg.norm(v[near]-c0,axis=1).argsort()[:400]] if len(near) else one[lp]; px=pal_[(uv[cand,1]*ns).astype(int).clip(0,ns-1),(uv[cand,0]*ns).astype(int).clip(0,ns-1)].astype(float); md=np.median(px,0); cu_=uv[cand[np.abs(px-md).sum(1).argmin()]]
        w0=W[one[lp]]; AF.append(fa_+sum(map(len,AV))+len(v)); AV.append(rr); AN.append(N_); AU.append(np.repeat(cu_[None],len(rr),0)); AW.append(np.vstack([w0,w0,w0.mean(0)[None]])); done_[0]+=1
    v=vp[inv]; print('ปิดรูมือ',i,done_)
    if AV and not os.environ.get('CM'): f=np.vstack([f]+AF).astype(f.dtype); v=np.vstack([v]+AV); n=np.vstack([n]+AN).astype(n.dtype); uv=np.vstack([uv]+AU).astype(uv.dtype); W=np.vstack([W]+AW)
    uv0=uv.copy()
    if os.environ.get('CM'): np.save(f'c4/{i}_h.npy',W[:len(v),8]+W[:len(v),12]); np.save(f'c4/{i}_a.npy',W[:len(v)][:,[6,7,8,10,11,12]].sum(1))
    if RBN: uv=uv*np.array([.9,1])
    for V_,uv_,w_,F_,sg_ in RBN:
        fn=np.cross(V_[F_[:,1]]-V_[F_[:,0]],V_[F_[:,2]]-V_[F_[:,0]]); vn_=np.zeros_like(V_); [np.add.at(vn_,F_[:,k],fn) for k in range(3)]; vn_/=np.linalg.norm(vn_,axis=1,keepdims=True)+1e-9
        if vn_[:,2].mean()*sg_<0: vn_*=-1; F_=F_[:,::-1]
        w_=np.pad(w_,((0,0),(0,W.shape[1]-w_.shape[1]))); f=np.vstack([f,F_+len(v)]).astype(f.dtype); v=np.vstack([v,V_]); n=np.vstack([n,vn_]); uv=np.vstack([uv,uv_]).astype(uv.dtype); W=np.vstack([W,w_])
    o4=np.argsort(-W,1)[:,:4]; w=np.take_along_axis(W,o4,1); w/=w.sum(1,keepdims=True); w8=np.round(w*255).astype(int); w8[:,0]+=255-w8.sum(1)
    # ส่งออก
    VP=v*U; mx=np.abs(VP).max()*1.001; g=np.concatenate; b64=lambda a:base64.b64encode(a.tobytes()).decode(); geo=b64(np.round(VP/mx*32767).astype('<i2'))+'|'+b64(np.round(n*127).astype('i1'))+'|'+b64(np.round(uv*65535).clip(0,65535).astype('<u2'))+'|'+b64(o4.astype('u1'))+'|'+b64(w8.astype('u1'))+'|'+b64(f.astype('<u2' if len(v)<65536 else '<u4'))
    XD=os.environ.get('XD','x2'); XT=os.path.exists(f'{XD}/{i}_t.png'); tex=cv2.imread(f'{XD}/{i}_t.png') if XT else cv2.imread(f'x/{i}_t.png' if os.path.exists(f'x/{i}_t.png') else f'b4/{i}_t.png')
    if C4: tex=retouch(i,tex,v,f,uv0,n)
    if RBN: A_=cv2.imread(f'x/{i}_art.png' if os.path.exists(f'x/{i}_art.png') else f'x/{i}_art0.png'); XX_,YY_=np.meshgrid(np.arange(1024),np.arange(1024)); u_=(XX_%352)/320.; go_=((A_[...,1]>105)&(A_[...,2]>150)).astype(np.float32); sh_=1-.3*np.clip(cv2.GaussianBlur(go_,(0,0),5)*2,0,1)*(1-cv2.GaussianBlur(go_,(0,0),1)); fo_=.9+.17*np.cos(u_*np.pi*5+.7*np.sin(YY_/260.))+.05*np.cos(u_*np.pi*11+YY_/190.); we_=1+.035*np.sin(XX_*2.1)*np.sin(YY_*2.1); A_=(A_*(sh_*fo_*we_)[...,None]*(1.12-.12*np.exp(-YY_/90.)*4)[...,None]).clip(0,255).astype(np.uint8); N_=tex.shape[0]; st_=np.vstack([cv2.resize(A_[:,352*k:352*k+320],(N_//10,N_//3),interpolation=cv2.INTER_AREA) for k in range(3)]); st_=cv2.resize(st_,(N_//10,N_)); tex=np.hstack([cv2.resize(tex,(N_-N_//10,N_),interpolation=cv2.INTER_AREA),st_])
    from b3 import rast as rs_
    FI=cv2.imread(f'face2/{i}_f.png').astype(np.float32); FS=np.median(np.vstack([FI[590:660,400:450].reshape(-1,3),FI[590:660,574:624].reshape(-1,3)]),0) if i!=3 else np.median(np.vstack([FI[495:530,330:365].reshape(-1,3),FI[495:530,660:695].reshape(-1,3)]),0); nm_=cv2.imread(f'nb/{i}_n.png'); vN=len(uv0); 
    HR=1024; FF_=f[(f<vN).all(1)]; _,fi_,bc_=rs_(np.c_[uv0*HR,np.zeros(vN)].astype(np.float32),FF_.astype(np.int32),HR,HR); m_=fi_>=0; hm_=np.zeros((HR,HR),np.float32); hdv=np.r_[hd,np.zeros(vN-len(hd),bool)].astype(np.float32); hm_[m_]=(hdv[FF_[fi_[m_]]]*bc_[m_]).sum(1); hm_=cv2.dilate(hm_,np.ones((5,5)))
    tw_=tex[:,:tex.shape[1]-tex.shape[0]//10] if RBN else tex; tq=cv2.GaussianBlur(cv2.resize(tw_,(HR,HR),interpolation=cv2.INTER_AREA),(0,0),1.6).astype(np.float32); mx_=tq.max(2); mn_=tq.min(2); dl=mx_-mn_; sat=dl/(mx_+1); hue=(tq[...,1]-tq[...,0])/(dl+1); wm_=(tq[...,2]>=tq[...,1])&(tq[...,1]>=tq[...,0]); ssm=lambda a_,b_,x_:(lambda t_:t_*t_*(3-2*t_))(np.clip((x_-a_)/(b_-a_),0,1))
    gd=wm_*ssm(.46,.62,sat)*ssm(.40,.54,hue)*ssm(70,130,mx_); ch_=np.abs(tq/(tq.sum(2,keepdims=True)+1)-FS/FS.sum()).sum(2); lu=tq.sum(2)/FS.sum(); sk=(1-ssm(.09,.17,ch_))*ssm(.22,.42,lu)*(1-ssm(1.35,1.7,lu))*(1-gd); hr_=hm_*(1-ssm(.28,.5,lu))*(1-gd)*(1-sk)
    if os.path.exists(f'{XD}/{i}_sk.png'): s0_=cv2.resize(cv2.imread(f'{XD}/{i}_sk.png',0),(sk.shape[1],sk.shape[0]),interpolation=cv2.INTER_AREA)/255.; sk=np.maximum(sk*(s0_>.0),s0_) if 0 else np.maximum(s0_,sk*.0); gd=gd*(1-s0_)
    MM=np.stack([hr_,gd,sk],-1)*255; MM=cv2.GaussianBlur(MM.astype(np.float32),(0,0),1.2).clip(0,255).astype(np.uint8)
    def lay_(I_,fill): # จัดผังเดียวกับภาพสีเมื่อมีแถบผ้า
        if not RBN: return I_
        N_=I_.shape[0]; st=np.zeros((N_,N_//10,3),np.uint8); st[:]=fill; return np.hstack([cv2.resize(I_,(N_-N_//10,N_),interpolation=cv2.INTER_AREA),st])
    web=lambda I_,q_:'data:image/webp;base64,'+base64.b64encode(cv2.imencode('.webp',I_,[cv2.IMWRITE_WEBP_QUALITY,q_])[1].tobytes()).decode()
    fm_=cv2.imread(f'face2/{i}_m.png',0); FO=FI.copy(); XS=[web(lay_(nm_,(235,128,128)),int(os.environ.get('NQ',82))),web(lay_(MM,(0,0,0)),80),web(FO.astype(np.uint8)[100:924,100:924],88),web(cv2.merge([fm_]*3)[100:924,100:924][::4,::4],85)]
    mt_=json.load(open('face2/meta.json'))[str(i)]; X_=dict(fr=[round(mt_['c'][0]*U,4),round(mt_['c'][1]*U,4),round(mt_['w']*824/1024*U,4)]); 
    for q_,h_ in XH.items():
        px=tex[(uv[h_['fa'],1]*tex.shape[0]).astype(int).clip(0,tex.shape[0]-1),(uv[h_['fa'],0]*tex.shape[1]).astype(int).clip(0,tex.shape[1]-1)].astype(float) if len(h_['fa']) else np.zeros((0,3)); c_=np.abs(px/(px.sum(1,keepdims=True)+1)-FS/FS.sum()).sum(1); l_=px.sum(1)/FS.sum(); g_=(c_<.10)&(l_>.45)&(l_<1.35); col=np.median(px[g_],0) if g_.sum()>40 else FS*.97; col=FS*{3:.66,8:.9}[i] if i in(3,8) else col*.5+FS*.48; h_['c']=[round(float(x)/255,3) for x in col[::-1]]; h_['k']=int(g_.sum()); del h_['fa']
    EM={1:[(131,141,40,19),(300,143,40,19)],2:[(123,133,38,17),(297,133,38,17)],3:[(130,148,38,15),(290,147,38,15)],4:[(130,143,42,22),(300,146,42,22)],5:[(128,131,42,19),(330,132,42,19)],6:[(128,135,40,18),(297,141,38,18)],7:[(131,137,40,19),(298,143,38,19)],8:[(143,153,36,15),(292,151,36,15)],9:[(127,150,46,28),(308,147,46,28)],10:[(123,147,44,30),(303,146,44,30)],12:[(122,145,40,17),(290,145,38,17)]}.get(i)
    X_['e']=[[round((110+a_*10/7-412)*X_['fr'][2]/824+X_['fr'][0],4),round((412-110-b_*10/7)*X_['fr'][2]/824+X_['fr'][1],4),round(c_*10/7*X_['fr'][2]/824,4),round(d_*10/7*X_['fr'][2]/824*1.08,4)] for a_,b_,c_,d_ in EM] if EM else None; X_['s']=[round(float(t_)/255*.95,3) for t_ in FS[::-1]]
    X_['h']=XH
    if XF: X_['f']=XF
    print('มือสี',{k:(h_['c'],h_['k']) for k,h_ in XH.items()},'ภาพเสริม KB',[len(x)//1370 for x in XS])
    TS=2560; tex=cv2.resize(tex,(TS,TS),interpolation=cv2.INTER_AREA) if tex.shape[0]>TS else tex
    ok,e=cv2.imencode('.webp',tex,[cv2.IMWRITE_WEBP_QUALITY,q]); jt={k:[round(float(x),4) for x in B[k]*U] for k in BN}; jt['tN']=[round(float(x),4) for x in toe['N']*U]; jt['tF']=[round(float(x),4) for x in toe['F']*U]
    # ใบหน้า: ตา ปาก สีเปลือกตา/ริมฝีปาก ในพิกัดโมเดล
    from hcom import box,RR,HS; FK=np.array(json.load(open('fk.json'))[str(i)]); im0=cv2.imread(f'hd/{i}_0.png'); bx,by=box(i,0); q_=HS.get(i); mp=lambda p:[((bx-RR(i)+p[0]/q_)-dx)/s*U,(dy-(by-RR(i)+p[1]/q_))/s*U]; sc=U/q_/s; me=lambda x,y,r=7:[round(float(t)/255,3) for t in np.median(im0[int(y)-r:int(y)+r,int(x)-r:int(x)+r].reshape(-1,3),0)[::-1]]; fc=dict(e=[])
    for a in(36,42):
        P=FK[a:a+6]; w_=np.ptp(P[:,0]); c_=P[:,:2].mean(0); fc['e'].append([*mp(c_),w_*EY.get(i,(.8,.5))[0]*sc,w_*EY.get(i,(.8,.5))[1]*sc])
    
    if C4:
        fz_=np.where(hd&(n[:len(hd),2]>.75)&(np.abs(VP[:len(hd),0]-fc['e'][0][0]*.5-fc['e'][1][0]*.5)<.085)&(VP[:len(hd),1]<fc['e'][0][1]-.03)&(VP[:len(hd),1]>fc['e'][0][1]-.09))[0]; N_=tex.shape[0]; px=tex[(uv0[fz_,1]*N_).astype(int).clip(0,N_-1),(uv0[fz_,0]*.9*N_).astype(int).clip(0,N_-1)]; SK=[round(float(t)/255*.93,3) for t in np.median(px,0)[::-1]]; print('ผิวหน้า',SK,len(fz_))
    P=FK[48:68]; w_=np.ptp(P[:,0]); c_=np.array([P[:,0].mean(),(P[:12,1].min()+P[:12,1].max())/2]); fc['m']=[*mp(c_),w_*.5*sc,np.ptp(P[:12,1])*.5*sc]; ec=FK[36:48,:2].mean(0); fc['s']=me(*(FK[42:48,:2].mean(0)*.5+FK[54,:2]*.5)); fc['l']=me(FK[57,0],FK[57,1]-np.ptp(P[:12,1])*.18,4); fc['c']=mp(FK[8])[1]; fc['z']=float(B['hd'][2]*U)
    if C4: fc['s']=SK
    if i==11: # หน้าใหม่ที่ลงสีตามรูปทรง
        hv_=d['v'][d['hd']]; q1=lambda X_,Y_:[(float(np.median(hv_[:,0]))+(X_-512)/4.2667)*U,(float(hv_[:,1].min()+92)+(512-Y_)/4.2667)*U]; fc['e']=[[*q1(367,388),68/4.2667*U,31/4.2667*U],[*q1(647,388),68/4.2667*U,31/4.2667*U]]; fc['m']=[*q1(507,668),150/4.2667*U,90/4.2667*U]; fc['c']=q1(507,862)[1]
    if not C4: # สีเปลือกตา/ปากจากพื้นผิวจริง
        def tc_(x0_,x1_,y0_,y1_):
            z_=np.where((VP[:,0]>x0_)&(VP[:,0]<x1_)&(VP[:,1]>y0_)&(VP[:,1]<y1_)&(n[:,2]>.55)&(VP[:,2]>fc['z']))[0]; N_=tex.shape[0]; return [round(float(t)/255*.96,3) for t in np.median(tex[(uv[z_,1]*N_).astype(int).clip(0,N_-1),(uv[z_,0]*N_).astype(int).clip(0,N_-1)],0)[::-1]] if len(z_)>8 else None
        e_=fc['e'][1]; c_=tc_(e_[0]-e_[2]*.7,e_[0]+e_[2]*.7,e_[1]-e_[3]*3.4,e_[1]-e_[3]*1.9); print('เปลือกตา',fc['s'],'→',c_); fc['s']=c_ or fc['s']
    if i in SHEET:
        PR=[]
        for a_,b_ in(('hips','ch'),('lN','kN'),('lF','kF'),('kN','fN'),('kF','fF')):
            p0,p1=B[a_],B[b_]; ax=p1-p0; vv=v[:len(hd)][~hd]; t_=((vv-p0)@ax)/(ax@ax); r_=np.linalg.norm(vv-p0-np.outer(t_,ax),axis=1); own=W[:len(hd)][~hd][:,BN.index(a_)]>.6; g_=lambda lo_,hi_:round(float(np.percentile(r_[own&(t_>=lo_)&(t_<hi_)],80)*U),4) if (own&(t_>=lo_)&(t_<hi_)).sum()>20 else 0; PR.append([g_(-.2,.35),g_(.3,.7),g_(.65,1.15)])
        fc['pr']=PR; print('รัศมี',PR)
    fc=json.loads(json.dumps(fc),parse_float=lambda x:round(float(x),4))
    js=f'hero3("{IDS[i]}",{json.dumps(dict(n=len(v),f=len(f),m=round(float(mx),6),j=jt,c=chains,fc=fc,h=round(float(VP[:,1].max()),4)),separators=(",",":"))},"{geo}","data:image/webp;base64,{base64.b64encode(e.tobytes()).decode()}",{json.dumps(X_,separators=(",",":"))},{json.dumps(XS)});\n'
    open(f'{OUT}/{IDS[i]}.js','w').write(js); pal=np.array([cv2.cvtColor(np.uint8([[[(k*47)%180,120+(k*53)%130,140+(k*71)%115]]]),cv2.COLOR_HSV2BGR)[0,0] for k in range(19)]+[[90+40*(k%4)]*3 for k in range(41)]); dbg(i,v,f,n,pal[np.argmax(W,1)]*1.0); print(IDS[i],len(v),len(f),'ผ้า',[(BN[c_[0]],len(c_[1])-1) for c_ in chains],len(js)//1024,'KB'); return v,f,W,B
if __name__=='__main__':
    for a in sys.argv[1:]: run(int(a))
