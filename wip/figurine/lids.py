# เปลือกตาปิดจากผิวจริง → ใส่ใน heroes2/<id>.js (fc.bk = ภาพ, fc.bw = กรอบ)
import sys;sys.path.insert(0,'../nf');sys.path.insert(0,'../rm')
from fr import *
P={'rama':([(118,232),(150,207),(200,192),(270,188),(330,206),(385,234),(408,262),(412,300),(385,338),(330,364),(240,368),(188,347),(163,300)],[(899,205),(870,190),(800,181),(730,187),(660,210),(632,238),(626,270),(638,312),(670,348),(730,364),(800,361),(848,332),(868,280),(882,240)],[(140,270),(265,352),(402,300)],[(872,262),(750,352),(634,300)],14),
'lak':([(153,160),(200,145),(280,150),(350,180),(395,208),(418,250),(422,287),(390,302),(350,324),(290,316),(230,303),(186,288),(166,220)],[(828,158),(790,149),(720,160),(650,183),(600,212),(588,228),(602,272),(638,309),(675,324),(722,309),(792,256),(818,215)],[(168,225),(285,312),(412,272)],[(818,215),(705,312),(598,262)],11),
'hanu':([(108,158),(170,163),(260,174),(330,203),(378,243),(400,275),(388,303),(340,304),(290,329),(220,329),(158,303),(126,260),(130,205)],[(896,152),(840,163),(760,173),(690,203),(632,243),(608,275),(622,303),(665,304),(715,334),(790,324),(853,293),(869,240),(878,200)],[(122,232),(250,318),(392,282)],[(882,228),(750,320),(612,282)],13),
'thot':([(218,222),(262,188),(330,186),(400,212),(440,250),(448,280),(410,302),(330,308),(258,302),(228,270)],None,[(226,240),(325,306),(438,282)],None,13)}
def one(h):
    d=meta(h);e,cx,cy,W,H=win(d);px=1000/W;I,_=front(h,cx,cy,W,H,px);a,b,l1,l2,t=P[h]
    if b is None:b=[(1000-x,y) for x,y in a];l2=[(1000-x,y) for x,y in l1]
    M=np.zeros(I.shape[:2],np.uint8);[cv2.fillPoly(M,[np.array(q,np.int32)],1) for q in(a,b)];D=cv2.dilate(M,np.ones((15,15)));f=I.astype(np.float32)
    ref=np.median(np.concatenate([f[y-6:y+22,x-30:x+30].reshape(-1,3) for x,y in((250,385),(750,385))] if h not in('hanu','thot') else ([f[95:125,200:260].reshape(-1,3),f[95:125,740:800].reshape(-1,3)] if h=='hanu' else [f[325:345,215:235].reshape(-1,3),f[325:345,765:785].reshape(-1,3),f[80:110,280:330].reshape(-1,3)])),0)
    g=((D<1)&(np.abs(f-ref).max(2)<(48 if h!='hanu' else 60))).astype(np.float32);B=np.zeros_like(f);w=np.zeros(g.shape,np.float32)
    for s,k in((14,1.),(40,.02),(120,.0004)):B+=cv2.GaussianBlur(f*g[...,None],(0,0),s)*k;w+=cv2.GaussianBlur(g,(0,0),s)*k
    B=B/(w[...,None]+1e-6);yy,xx=np.mgrid[:I.shape[0],:1000].astype(np.float32);S=np.zeros(g.shape,np.float32);C=np.zeros_like(S)
    for L in(l1,l2):
        p0,p1,p2=np.array(L,float);c=2*p1-(p0+p2)/2;u=np.linspace(0,1,60)[:,None];Q=(1-u)**2*p0+2*u*(1-u)*c+u*u*p2
        for i in range(59):
            r=1.7*t*(.35+.65*np.sin(np.pi*min(1,(i/59)*.75+.25))) ;cv2.line(S,tuple((Q[i]*8).astype(int).tolist()),tuple((Q[i+1]*8).astype(int).tolist()),1.,max(2,int(r)),cv2.LINE_AA,3)
        q=Q.copy();q[:,1]-=62;q=q[8:52];cv2.polylines(C,[(q*8).astype(np.int32).reshape(-1,1,2)],False,1.,6,cv2.LINE_AA,3)
        w2=q[0]
    sh=cv2.GaussianBlur(S,(0,0),16);B=B*(1-.35*np.clip(sh*2.2,0,1)[...,None]*.6);C=cv2.GaussianBlur(C,(0,0),3)[...,None];B=B*(1-.12*C);S=cv2.GaussianBlur(S,(0,0),1.6)[...,None].clip(0,1);B=B*(1-S)+np.array([14,10,16.])*S
    A=cv2.GaussianBlur(cv2.dilate(M,np.ones((9,9))).astype(np.float32),(0,0),4);o=np.dstack([B.clip(0,255),A*255]).astype(np.uint8);o=cv2.resize(o,(640,320),interpolation=cv2.INTER_AREA);V=(f*(1-A[...,None])+B*A[...,None]).clip(0,255).astype(np.uint8)
    p=f'../gt/heroes2/{h}.js';s=open(p).read();i=s.index('{');dd,n=json.JSONDecoder().raw_decode(s[i:]);dd['fc']['bk']='data:image/webp;base64,'+base64.b64encode(cv2.imencode('.webp',o,[cv2.IMWRITE_WEBP_QUALITY,92])[1].tobytes()).decode();dd['fc']['bw']=[round(cx,4),round(cy,4),round(W,4)];open(p,'w').write(s[:i]+json.dumps(dd,separators=(',',':'))+s[i+n:]);return V
R=[one(h) for h in sys.argv[1:]]
if len(R)%2:R.append(np.zeros_like(R[0]))
R=[cv2.resize(r,(1000,500)) for r in R];cv2.imwrite('../c.jpg',np.vstack([np.hstack(R[i:i+2]) for i in range(0,len(R),2)]))
