import sys,json,base64; sys.path.insert(0,'.')
from lib import *
def norm(v): return v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12)
def basis(down,x): # คอลัมน์: x, y=-down, z
    y=-norm(down); x=norm(x-(x*y).sum(-1,keepdims=True)*y); return np.stack([x,y,np.cross(x,y)],-1)
def m2q(M):
    K=np.zeros((len(M),4,4)); m=M
    K[:,0,0]=m[:,0,0]-m[:,1,1]-m[:,2,2];K[:,1,1]=m[:,1,1]-m[:,0,0]-m[:,2,2];K[:,2,2]=m[:,2,2]-m[:,0,0]-m[:,1,1];K[:,3,3]=m.trace(axis1=1,axis2=2)
    K[:,0,1]=K[:,1,0]=m[:,0,1]+m[:,1,0];K[:,0,2]=K[:,2,0]=m[:,0,2]+m[:,2,0];K[:,1,2]=K[:,2,1]=m[:,1,2]+m[:,2,1]
    K[:,0,3]=K[:,3,0]=m[:,2,1]-m[:,1,2];K[:,1,3]=K[:,3,1]=m[:,0,2]-m[:,2,0];K[:,2,3]=K[:,3,2]=m[:,1,0]-m[:,0,1]
    w,v=np.linalg.eigh(K); return v[:,:,-1]
def hinge(Ra,Rb,sgn): # แกนบานพับในแกนของท่อนบน จากการหมุนสัมพัทธ์
    d=np.einsum('fji,fjk->fik',Ra,Rb); q=m2q(d); q*=np.sign(q[:,3:]+1e-9); v=q[:,:3]; u,s,vt=np.linalg.svd(v,full_matrices=False); a=vt[0]; 
    if (v@a).mean()*sgn<0: a=-a
    return a
def prep(f):
    T,P,R,par,nm=load(f+'.glb'); o={}
    for s,k in (('L','l'),('R','r')):
        ha=hinge(R[k+'humerus'],R[k+'radius'],-1); hl=hinge(R[k+'femur'],R[k+'tibia'],1)
        o[s+'U']=basis(P[k+'radius']-P[k+'humerus'],R[k+'humerus']@ha); o[s+'A']=basis(P[k+'wrist']-P[k+'radius'],R[k+'humerus']@ha)
        o[s+'T']=basis(P[k+'tibia']-P[k+'femur'],R[k+'femur']@hl); o[s+'C']=basis(P[k+'foot']-P[k+'tibia'],R[k+'femur']@hl)
        d=P[k+'toes']-P[k+'foot']; n=np.linalg.norm(d[0]); pt=np.arcsin(d[:,1]/n); flat=np.median(pt[P[k+'foot'][:,1]<np.percentile(P[k+'foot'][:,1],30)]); pt=pt-flat
        y=np.arctan2(d[:,0],d[:,2]); cy,sy,cp,sp=np.cos(y),np.sin(y),np.cos(pt),np.sin(pt); z=np.zeros_like(y)
        Ry=np.stack([cy,z,sy,z,z+1,z,-sy,z,cy],1).reshape(-1,3,3); Rx=np.stack([z+1,z,z,z,cp,sp,z,-sp,cp],1).reshape(-1,3,3); o[s+'F']=Ry@Rx
        e=P[k+'toes_end']-P[k+'toes']; te=np.arcsin(np.clip(e[:,1]/np.linalg.norm(e[0]),-1,1)); te-=np.median(te[P[k+'foot'][:,1]<np.percentile(P[k+'foot'][:,1],30)]); o[s+'toe']=te-pt
        o[s+'low']=np.minimum(P[k+'foot'][:,1]-np.percentile(P[k+'foot'][:,1],4),P[k+'toes'][:,1]-np.percentile(P[k+'toes'][:,1],4))
    for a,b in (('P','root'),('S1','lowerback'),('S2','upperback'),('S3','thorax'),('N','lowerneck'),('H','head')): o[a]=R[b]
    o['root']=P['root'].copy(); o['hop']=np.maximum(0,np.minimum(o['Llow'],o['Rlow'])); o['lf']=P['lfoot']; o['rf']=P['rfoot']; return T,o
SEG=['P','S1','S2','S3','N','H','LU','LA','RU','RA','LT','LC','LF','RT','RC','RF']
def yawM(a): c,s=np.cos(a),np.sin(a); return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def turn(o,a): # หมุนให้หันไป +z
    M=yawM(-a); r=dict(o)
    for k in SEG: r[k]=M@o[k]
    for k in ('root','lf','rf'): r[k]=o[k]@M.T
    return r
def qblend(q,w0): pass
def finish(name,o,a,b,n,cyc,leg):
    idx=np.linspace(a,b,n+1); i0=np.floor(idx).astype(int); i1=np.minimum(i0+1,len(o['hop'])-1); f=(idx-i0)[:,None]; ramp=np.linspace(-.5,.5,n+1)[:,None]
    cols=[]
    for k in SEG:
        q=m2q(o[k][a:b+2] if b+2<=len(o[k]) else o[k][a:]); 
        for i in range(1,len(q)):
            if (q[i]*q[i-1]).sum()<0: q[i]*=-1
        j0=i0-a; j1=np.minimum(j0+1,len(q)-1); s=q[j0]*(1-f)+q[j1]*f; d=s[-1]-s[0]; s=s-ramp*d; s=norm(s)[:n]; cols.append(s)
    r=o['root']; L=np.hypot(*(r[b]-r[a])[[0,2]])
    def sc(x,loop=True): x=x[i0]*(1-f[:,0])+x[i1]*f[:,0]; x=x-ramp[:,0]*(x[-1]-x[0]); return x[:n]
    ex=[sc(o['hop'])/leg, sc(o['Ltoe']), sc(o['Rtoe']), sc(r[:,0])/leg, sc(r[:,2])/leg]
    if cyc: # หักการเคลื่อนที่ไปข้างหน้า เหลือการโยก
        z=(r[i0,2]*(1-f[:,0])+r[i1,2]*f[:,0]); z=z-np.linspace(z[0],z[-1],n+1); ex[4]=z[:n]/leg
    for k in (3,4): ex[k]=ex[k]-ex[k].mean()
    ex[0]=np.maximum(0,ex[0]-(0.006 if name in('jog','run','run2') else 9))
    X=np.concatenate([*cols,np.stack(ex,1)],1); out[name]={'n':n,'d':round((b-a)/60,3),'L':round(float(L/leg),3),'b':base64.b64encode((np.clip(X,-1.99,1.99)*16384).round().astype('<i2').tobytes()).decode()}
    print(name,'frames',a,b,'dur %.2f'%((b-a)/60),'L/leg %.2f'%(L/leg),'speed %.2f'%(L/((b-a)/60)),'hop %.3f'%ex[0].max())
def feat(o): return np.concatenate([o[k][:,:,1] for k in SEG]+[o[k][:,:,2]*.5 for k in ('LF','RF')],1)
def cycle(name,f,lo,hi,n=24,rng=None,leg=None):
    T,o=prep(f); r=o['root']; X=feat(o); V=np.gradient(X,axis=0)*6; F=np.concatenate([X,V],1); best=None; A,B=rng or (0,len(T)-1)
    for a in range(A,B-lo):
        for p in range(lo,min(hi,B-a)):
            e=((F[a]-F[a+p])**2).sum(); 
            if best is None or e<best[0]: best=(e,a,a+p)
    e,a,b=best; d=r[b]-r[a]; h=np.arctan2(d[0],d[2]); o=tilt(turn(o,h),-np.radians(LEAN.get(name,0))); lg=(np.median(r[:,1])-.05)
    # เลื่อนเฟสให้ 0 = เท้าซ้ายอยู่หน้าสุด (ใช้เฟรมภายในรอบ)
    lf=(o['lf']-o['root'])[a:b,2]; s=int(lf.argmax()); finish(name,o,a,b,n,True,lg); print('   err %.3f shift %d/%d'%(e,s,b-a)); c=out[name]; x=np.frombuffer(base64.b64decode(c['b']),'<i2').reshape(n,-1); x=x.copy(); k=round(s/(b-a)*n)%n; x=np.roll(x,-k,0)
    for i in range(1,n): 
        for g in range(16):
            if (x[i,g*4:g*4+4].astype(float)*x[i-1,g*4:g*4+4]).sum()<0: x[i,g*4:g*4+4]*=-1
    c['b']=base64.b64encode(x.tobytes()).decode()
def loop(name,f,sec,fps=10,rng=None):
    T,o=prep(f); X=feat(o); V=np.gradient(X,axis=0)*6; F=np.concatenate([X,V,o['root'][:,[0,2]]*4],1); n0=int(sec*60); best=None; A,B=rng or (0,len(T)-1)
    for a in range(A,B-n0,3):
        for p in range(n0,min(int(n0*1.25),B-a),3):
            e=((F[a]-F[a+p])**2).sum()
            if best is None or e<best[0]: best=(e,a,a+p)
    e,a,b=best; c=o['P'][a:b,:,2].mean(0); o=turn(o,np.arctan2(c[0],c[2])); finish(name,o,a,b,int((b-a)/60*fps),False,np.median(o['root'][:,1])-.05); print('   err %.3f'%e)
out={}
LEAN={'run':16,'jog':4,'run2':4} # ต้นแบบก้มตัวจากการเร่ง ลดให้เป็นท่าวิ่งคงที่
def tilt(o,a):
    c,s=np.cos(a),np.sin(a); M=np.array([[1,0,0],[0,c,-s],[0,s,c]])
    for k in ('P','S1','S2','S3','N'): o[k]=M@o[k]
    return o
cycle('walk','104_19',60,80,rng=(95,400)); cycle('jog','35_22',36,52); cycle('run','127_06',30,50); cycle('run2','09_01',32,50); cycle('sneak','136_09',60,90,rng=(200,530)); cycle('old','137_33',44,60,rng=(130,640)); 
loop('idle','82_08',6,8,rng=(0,540)); loop('talkA','18_08',6); loop('talkB','19_08',6); loop('angry','18_11',5); loop('scared','79_73',5)
json.dump(out,open('moc.json','w')); print(len(open('moc.json').read()))
