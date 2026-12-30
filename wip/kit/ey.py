import json,re,base64,cv2,numpy as np,sys
from lm import lm
ids='krai phaen thot sida rama lak aphai phip wan sud hanu inda'.split();R=[];out={}
for n in ids:
    t=open(f'../gt/heroes/{n}.js').read();d=json.JSONDecoder();h,_=d.raw_decode(t,t.index('{'));x,_=d.raw_decode(t,t.index('{"fr":'))
    I=[cv2.imdecode(np.frombuffer(base64.b64decode(b),np.uint8),1) for b in re.findall(r'data:image/(?:jpeg|webp|png);base64,([A-Za-z0-9+/=]+)',t)]
    im=[i for i in I if i is not None and i.shape[:2]==(824,824)]
    if not im:print(n,'no',[i.shape for i in I if i is not None]);continue
    im=im[0].copy();N=824;fr=x['fr'];g=lambda X,Y:(((X-fr[0])/fr[2]+.5)*N,(.5-(Y-fr[1])/fr[2])*N)
    big=cv2.copyMakeBorder(im,100,100,100,100,cv2.BORDER_REPLICATE)
    try:
        L=lm(big)[:,:2]-100;E=[]
        for r in((33,7,163,144,145,153,154,155,133,173,157,158,159,160,161,246),(263,249,390,373,374,380,381,382,362,398,384,385,386,387,388,466)):
            p=L[list(r)];a,b=p.min(0),p.max(0);c=(a+b)/2;w=(b[0]-a[0])/2;hh=(b[1]-a[1])/2;E.append((c[0],c[1],w*1.12,max(hh*1.35,w*.52)))
        out[n]=[[(e[0]/N-.5)*fr[2]+fr[0],(.5-e[1]/N)*fr[2]+fr[1],e[2]/N*fr[2],e[3]/N*fr[2]] for e in E];ok=1
    except Exception as ex:print(n,'lm',ex);E=[]
    for e in h['fc']['e']:c=g(*e[:2]);cv2.ellipse(im,(int(c[0]),int(c[1])),(int(e[2]/fr[2]*N),int(e[3]/fr[2]*N)),0,0,360,(0,255,0),2)
    for e in E:cv2.ellipse(im,(int(e[0]),int(e[1])),(int(e[2]),int(e[3])),0,0,360,(0,0,255),2)
    c=g(*h['fc']['m'][:2]);cv2.ellipse(im,(int(c[0]),int(c[1])),(int(h['fc']['m'][2]/fr[2]*N),int(h['fc']['m'][3]/fr[2]*N)),0,0,360,(255,0,0),2)
    R.append(cv2.resize(im,(480,480)));print(n,'ok')
json.dump({k:[[float(z) for z in e] for e in v] for k,v in out.items()},open('eyes.json','w'))
while len(R)%4:R.append(R[0]*0)
cv2.imwrite('../c.jpg',np.vstack([np.hstack(R[i:i+4]) for i in range(0,len(R),4)]))
