"""เลือกเทคที่ดีที่สุด → ตัดเงียบ ปรับความดัง → clips/<h>.mp3: pack.py lines.json WAVROOT CLIPS"""
import sys,json,os,glob,subprocess,numpy as np
from concurrent.futures import ThreadPoolExecutor
L=json.load(open(sys.argv[1]));V,O=sys.argv[2:4];os.makedirs(O,exist_ok=True);SR=24000
C={os.path.basename(f)[2:-5]:json.load(open(f)) for f in glob.glob(f'{V}/c_*.json')}
LOUD=dict(call=.17,angry=.15,hit=.15,ko=.13,low=.125,sad=.12)
def rate(r,f):  # ตรงบท + ไม่ยืด/ไม่เร่งผิดปกติ
    lo=3 if f in('call','ko','hit','low') else 5
    return r['s']-.15*(r['cps']<lo)-.15*(r['cps']>20)
def pick(x): 
    c=[(rate(r[x['h']],x['f']),k) for k,r in C.items() if x['h'] in r and os.path.exists(f'{V}/{k}/{x["h"]}.wav')]
    return max(c) if c else None
def clean(f,g):
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-af','highpass=f=55','-f','f32le','-'],stdout=subprocess.PIPE,check=True).stdout,np.float32).copy()
    w=int(SR*.02);E=lambda a:np.sqrt(np.convolve(a*a,np.ones(w)/w,'same'));e=E(a);th=max(e.max()*.03,.003);i=np.where(e>th)[0];a=a[max(0,i[0]-int(.04*SR)):i[-1]+int(.16*SR)]
    e=E(a)>th;o=[];s=0;q=None
    for k in range(0,len(a),w):
        if not e[k:k+w].any(): q=k if q is None else q
        else:
            if q is not None and k-q>int(.7*SR): o.append(a[s:q+int(.35*SR)]);s=k-int(.15*SR)
            q=None
    o.append(a[s:]);x=o[0];n=int(.01*SR);u=np.linspace(0,1,n)
    for y in o[1:]: x=np.concatenate([x[:-n],x[-n:]*(1-u)+y[:n]*u,y[n:]])
    a=x*(g/max(np.sqrt(np.mean(x[np.abs(x)>.01]**2)),1e-4));p=np.abs(a);a=np.where(p>.7,np.sign(a)*(.7+.25*np.tanh((p-.7)/.25)),a)
    a[:n]*=u;m=int(.06*SR);a[-m:]*=np.linspace(1,0,m);return a
def one(x):
    b=pick(x)
    if not b: return x['h'],None
    a=clean(f'{V}/{b[1]}/{x["h"]}.wav',LOUD.get(x['f'],.135));subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','56k','-map_metadata','-1',f'{O}/{x["h"]}.mp3'],input=a.astype(np.float32).tobytes(),check=True);return x['h'],b
with ThreadPoolExecutor(4) as P: R=dict(P.map(one,L))
keep=set(x['h'] for x in L)
print('ขาด',sum(v is None for v in R.values()),'ไฟล์',len(R),'MB',round(sum(os.path.getsize(f) for f in glob.glob(O+'/*.mp3'))/1e6,2),'ส่วนเกิน',[f for f in os.listdir(O) if f[:-4] not in keep][:5])
