# คะแนนการออกเสียงระดับหน่วยเสียง รองรับคำพ้องเสียง
import re,json,wave,numpy as np,torch
from ph import *
from transformers import Wav2Vec2ForCTC
from transformers.utils import logging as _l;_l.set_verbosity_error();_l.disable_progress_bar()
_m=Wav2Vec2ForCTC.from_pretrained('wv').eval();V=json.load(open('wv/vocab.json'));B=V['[PAD]'];SP=V['|'];iv={v:k for k,v in V.items()}
def rd(f):
    w=wave.open(f);r=w.getframerate();a=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768;return rs(a,r)
def rs(a,r): n=int(len(a)*16000/r);return np.interp(np.arange(n)*r/16000,np.arange(len(a)),a).astype(np.float32)
def ctc(a):
    x=(a-a.mean())/(a.std()+1e-7)
    with torch.no_grad(): l=torch.log_softmax(_m(torch.tensor(x)[None]).logits[0].float(),-1).numpy().astype(np.float64)
    l[:,B]=np.logaddexp(l[:,B],l[:,SP]);l[:,SP]=-50;return l
def align(l,t,det=0):
    y=[V[c] for c in t if c in V];T=len(l);L=2*len(y)+1
    if T<len(y): return -99.,[-20]*len(y),[iv[c] for c in y]
    z=np.full(L,B);z[1::2]=y;e=l[:,z];sk=np.zeros(L,bool);sk[2:]=(z[2:]!=B)&(z[2:]!=z[:-2]);D=np.full(L,-1e9);D[0]=e[0,0];D[1]=e[0,1];P=np.zeros((T,L),np.int8);ar=np.arange(L)
    for i in range(1,T):
        c=np.full((3,L),-1e9);c[0]=D;c[1,1:]=D[:-1];c[2,2:]=np.where(sk[2:],D[:-2],-1e9);b=c.argmax(0);P[i]=b;D=c[b,ar]+e[i]
    s=L-1 if D[-1]>=D[-2] else L-2;tot=D[s];q=(tot-l.max(1).sum())/len(y)
    if not det: return q,None,None
    g=[-20.]*len(y);mx=l.max(1)
    for i in range(T-1,-1,-1):
        if s%2: g[s//2]=max(g[s//2],l[i,z[s]]-mx[i])
        s-=int(P[i,s])
    return q,g,[iv[c] for c in y]
LO=dict(zip('ขฉถผฝสห','คชทพฟซฮ'));HOM=re.compile('([ขฉถผฝสห])([ิีึืุูัํ]?)้')
HI={v:k for k,v in LO.items()};HO2=re.compile('([คชทพฟซฮ])([ิีึืุูัํ]?)่')
def segs(t):
    t=re.sub(r'(ฮ่า|จริง|จิง|สด)\s*ๆ',r'\1 \1',t);t=re.sub(r'((?:ฮ่า\s*)+)','§',t);o=[];i=0
    while i<len(t):
        if t[i]=='§': o.append(['ฮ่าฮ่าฮ่า','ฮ่าฮ่า','ฮ่า','ห้าห้า','','ฮาฮา']);i+=1;continue
        for a,b in R:
            if t.startswith(a,i): o.append([a,b]);i+=len(a);break
        else:
            m=re.compile(r'(?:เธอ|ไหม|ไหน|เถอะ|เถิด|หนุมาน)').match(t,i)
            if m: w=m.group();o.append([w]+{'ไหม':['มั้ย','ไม'],'เถอะ':['เทอะ'],'หนุมาน':['หะนุมาน']}.get(w,[]));i+=len(w);continue
            m=HOM.match(t,i)
            if m: o.append([m.group(),LO[m[1]]+m[2]+'่']);i=m.end();continue
            m=HO2.match(t,i)
            if m: o.append([m.group(),HI[m[1]]+m[2]+'้']);i=m.end();continue
            if t[i] in 'ใไ': o.append([t[i],'ใ' if t[i]=='ไ' else 'ไ'])
            elif KEEP(t[i]): o.append([t[i]])
            i+=1
    return o
def score(a,t):
    l=ctc(a);S=segs(t);c=[0]*len(S);J=lambda:''.join(s[k] for s,k in zip(S,c));b=align(l,J())[0]
    for i,s in enumerate(S):
        for k in range(1,len(s)):
            o=c[i];c[i]=k;q=align(l,J())[0]
            if q>b+1e-9:b=q
            else:c[i]=o
    q,g,y=align(l,J(),1);h='';p=-1
    for x in l.argmax(1):
        if x!=p and x!=B:h+=iv[x]
        p=x
    return dict(s=round(float(q),2),n=int(sum(x<-2.5 for x in g)),bad=''.join(x if u>-2.5 else '['+x+']' for x,u in zip(y,g)),h=h,d=round(len(a)/16000,2))
