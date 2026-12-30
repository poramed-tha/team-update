from fin import *; import hcfg
def B(*a,**k): # เริ่มตัวละคร
    i=a[0];c=hcfg.C[i];c.update(k);s=Hero(i,c);s.sk={};s.build();s.setskin();s.Y=lambda py:s.yb-py;return s
def T(s,names,py,S_='N'): # y ในภาพ → t ตามแขน/ขา
    y=np.array([s.px(0,s.TJ[n+S_])[0][1] for n in names]);t=np.arange(len(y));r=np.interp(py,y,t);r=np.where(np.array(py)>y[-1],t[-1]+(np.array(py)-y[-1])/(y[-1]-y[-2]),r);return np.where(np.array(py)<y[0],(np.array(py)-y[0])/(y[1]-y[0]),r)
def band(s,n,names,y0,y1,nr=8,S_='N',side=None,**k): # side: [(y ในภาพหน้า, ซ้าย,ขวา,y ในภาพข้าง)]
    ts=np.linspace(*T(s,names,[y0,y1],S_),nr)
    if side:k['side']=[(float(T(s,names,[a],S_)[0]),b,c,d) for a,b,c,d in side]
    if k.get('w') is not None and not callable(k['w']):k['w']=[(float(T(s,names,[a],S_)[0]),b) for a,b in k['w']]
    if isinstance(k.get('ratio'),list):k['ratio']=[(float(T(s,names,[a],S_)[0]),b) for a,b in k['ratio']]
    if isinstance(k.get('zoff'),list):k['zoff']=[(float(T(s,names,[a],S_)[0]),b) for a,b in k['zoff']]
    k.setdefault('mir',S_);s.limb(n,names,ts,**k)
def rod(s,n,A,B_,ra,rb,k,W,na=28,nr=14,z='cloth',base=(60,80,110),cover=(),cap=3,**kw): # แท่ง ใช้สีจากภาพ k
    A,B_=np.array(A,float),np.array(B_,float);ax=nz(B_-A);e1=nz(np.cross(ax,[0,0,1.]));e2=np.cross(ax,e1);th=np.arange(na)/na*2*np.pi;V=[];Q=[]
    for t,c_ in [(0,.05)]+[(t,1) for t in np.linspace(0,1,nr)]+[(1,.05)]:
        r=ra+(rb-ra)*t;c=A+(B_-A)*t;V.append(c+np.outer(np.cos(th)*r*c_,e1)+np.outer(np.sin(th)*r*c_,e2));Q.append(c+np.outer(np.cos(th)*r*c_*.86,e1))
    v=np.vstack(V);q=np.vstack(Q);f=grid(nr+2,na);f=orient(v,f,np.repeat(A[None]+(B_-A)[None]*np.r_[0,np.linspace(0,1,nr),1][:,None],na,0)[f].mean(1));s.add(n,v,f,s.wb(W,len(v)),{k:(s.px(k,q),np.ones(len(v)))},z,base,im={k:s.clean(k,cover)},**kw)
def lathe(s,n,rows,cz=None,xc=None,ycut=None,W='hd',na=56,zs=1.,cover={},z='cloth',base=(50,130,205),lin=.35,views=(0,4),sq=.93,**kw): # แจกัน/มงกุฎ rows=[(y ภาพ,กลาง x ภาพ,ครึ่งกว้าง)]
    th=np.arange(na)/na*2*np.pi;V=[];Q=[];SN=[];C=[]
    R=[(y,x,w) for y,x,w in rows];yy=[]
    if ycut is not None:
        v=np.vstack([p['v'] for p in s.P if p['n']=='hair']);q=v[(np.abs(v[:,1]-(ycut-5))<7)&(np.abs(v[:,0])<60)];mn,mx=np.percentile(q[:,[0,2]],3,axis=0),np.percentile(q[:,[0,2]],97,axis=0);xc=(mn[0]+mx[0])/2;z1=(mn[1]+mx[1])/2;print('ยอด',xc,z1,(mx-mn)/2);cz=z1 if cz is None else (lambda y,f=cz:z1+f(y))
    for j,(y,x,w) in enumerate([(R[0][0],R[0][1],.4)]+R+[(R[-1][0],R[-1][1],R[-1][2]*.7)]):
        c=s.Fi[0](np.array([[x,y]],float))[0];x0=c[0] if xc is None else xc;V.append(np.c_[x0+np.cos(th)*w,np.full(na,c[1]),(cz(c[1]) if callable(cz) else cz)+np.sin(th)*w*zs]);sf=(1-lin)*np.cos(th)+lin*(2/np.pi)*np.arcsin(np.cos(th));Q.append(np.c_[c[0]+sf*w*sq,np.full(na,c[1]),0*th]);SN.append(np.sin(th));C.append(np.tile([x0,c[1],V[-1][:,2].mean()],(na,1)))
    v=np.vstack(V);q=np.vstack(Q);sn=np.concatenate(SN);C=np.vstack(C);f=grid(len(V),na);f=orient(v,f,C[f].mean(1)-[0,0,0]);src={k:(s.px(k,q),sm(-.12,.12,sn if k==0 else -sn) if len(views)>1 else np.ones(len(v))) for k in views};s.add(n,v,f,s.wb(W,len(v)),src,z,base,im={k:s.clean(k,cover.get(k,()),er=9) for k in views},**kw)
DIA=lambda x,y,w,h:[(x,y-h),(x+w*.55,y-h*.45),(x+w,y),(x+w*.55,y+h*.45),(x,y+h),(x-w*.55,y+h*.45),(x-w,y),(x-w*.55,y-h*.45)]
def body(s,y0,y1,disp=(),**k): # ตัดส่วนใต้ผ้า y0..y1 (ภาพ)
    s.skinbody(hide=lambda c,w:(c[:,1]<s.Y(y0))&(c[:,1]>s.Y(y1))&(np.abs(c[:,0])<400)&(w[:,[BI[k_] for k_ in('eN','eF','aN','aF','hN','hF')]].sum(1)<.4),disp=disp,**k);s.eyes()
def zpx(s,x):return s.px(2,np.zeros(3))[0][0]-x # x ในภาพข้าง → z
def mirr(P,cx):return [(2*cx-x,y) for x,y in P][::-1]
def wing(s,n,P,side,x0=130,k=.8,z0=30,**kw): # ชายผ้าข้างสะโพก โค้งไปด้านหลังตามระยะจากตัว
    s.sheet(n,0,P,off=4,step=12,W=lambda V:s.nearp(V,('pant'+side,),n=30,r=60),bump=1.5,zf=lambda x,y:z0-k*max(0,abs(x)-x0)*(1),**kw)
def skw(s,V,x0=130,hip=.45): # น้ำหนักกระโปรงยาว: ขาซ้าย/ขวาไล่เนียน
    yh=s.TJ['lN'][1];yk=s.TJ['kN'][1];y=V[:,1];t=sm(yh+15,yh-140,y) if 0 else sm(-15,140,yh-y);f=t*(1-hip*(1-sm(100,320,yh-y)));kn=sm(-70,70,yk-y)*f;th=f-kn;r=sm(-x0,x0,V[:,0]);w=np.zeros((len(V),19));w[:,BI['hips']]=1-f
    for S_,q in(('F',r),('N',1-r)):w[:,BI['l'+S_]]+=th*q;w[:,BI['k'+S_]]+=kn*q
    return w
def skirt(s,n,rows,cover={},**k): # rows=[(y ภาพ,ครึ่งกว้าง,หน้า x ข้าง,หลัง x ข้าง)]
    R=sorted(rows);Y=s.Y;ys=np.linspace(Y(R[0][0]),Y(R[-1][0]),30);a=lambda f:[(Y(r[0]),f(r)) for r in R][::-1]
    s.ring(n,ys,a(lambda r:r[1]),a(lambda r:(r[3]-r[2])/2),cz=a(lambda r:zpx(s,(r[2]+r[3])/2)),na=96,W=lambda V:skw(s,V),cover=cover,**k)
def patch(s,k,ops,cover=()): # ops=[(polygon,แกนพลิก x หรือ None,dx,dy)] คัดลายผ้าข้างเคียงมาปิดส่วนที่ถูกบัง
    a=s.clean(k,cover).copy();h,w=a.shape[:2];src=a.copy();yy,xx=np.mgrid[:h,:w].astype(np.float32)
    for P,ax,dx,dy in ops:
        mx=(2*ax*s.S-xx if ax is not None else xx+dx*s.S);b=cv2.remap(src,mx.astype(np.float32),yy+dy*s.S,cv2.INTER_LINEAR);m=cv2.GaussianBlur(s.poly(k,P).astype(np.float32),(0,0),3.)[...,None];a=(a*(1-m)+b*m).astype(np.float32)
    return a
def flip(s,a,ax2): # พลิกภาพหน้าไปใช้ด้านหลัง: x→ax2-x
    h,w=a.shape[:2];yy,xx=np.mgrid[:h,:w].astype(np.float32);return cv2.remap(a,(ax2*s.S-xx).astype(np.float32),yy,cv2.INTER_LINEAR)
def bodyA(s,y0,y1,ya,disp=(),**k): # ซ่อนแขนใต้แขนเสื้อด้วย (ต่ำกว่า ya)
    s.skinbody(hide=lambda c,w:((c[:,1]<s.Y(y0))&(c[:,1]>s.Y(y1))&(np.abs(c[:,0])<400)&(w[:,[BI[k_] for k_ in('eN','eF','aN','aF','hN','hF')]].sum(1)<.4))|((w[:,[BI[k_] for k_ in('eN','eF','aN','aF')]].sum(1)>.85)&(c[:,1]<s.Y(ya))),disp=disp,**k);s.eyes()
