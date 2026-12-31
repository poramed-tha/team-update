# บีบพิกัดโมเดลแบบไม่เสียข้อมูล: เรียงสามเหลี่ยมให้การ์ดจอใช้แคชได้ดี → เก็บผลต่าง → แยกระนาบไบต์ → deflate
import re,sys,base64,zlib,numpy as np
def b(s,t):return np.frombuffer(base64.b64decode(s),t)
def tipsify(F,n,K=20):
    nt=len(F);cnt=np.bincount(F.ravel(),minlength=n);off=np.concatenate([[0],np.cumsum(cnt)]).tolist();adj=(np.argsort(F.ravel(),kind='stable')//3).tolist();live=cnt.tolist();T=F.tolist();em=bytearray(nt);C=[0]*n;t=K+1;dead=[];out=[];cur=0;f=0
    while f>=0:
        cand=[]
        for q in adj[off[f]:off[f+1]]:
            if em[q]:continue
            em[q]=1;out.append(q)
            for v in T[q]:
                dead.append(v);cand.append(v);live[v]-=1
                if t-C[v]>K:C[v]=t;t+=1
        best=-1;f=-1
        for v in cand:
            if live[v]>0:
                p=t-C[v] if t-C[v]+2*live[v]<=K else 0
                if p>best:best=p;f=v
        if f<0:
            while dead:
                v=dead.pop()
                if live[v]>0:f=v;break
            else:
                while cur<n and live[cur]<=0:cur+=1
                f=cur if cur<n else -1
    return np.array(out)
def acmr(F,K=20):
    q=[];m=0;s=set()
    for v in F.ravel().tolist():
        if v not in s:
            m+=1;q.append(v);s.add(v)
            if len(q)>K:s.discard(q.pop(0))
    return m/len(F)
def pack(path,re_):
    s=open(path).read()
    m=re.search(r'"([^"\\|]*(?:\|[^"\\|]*){5})"',s)
    if not m or m[1].startswith('Z'):print(path,'skip');return
    g=m[1].split('|');n=len(b(g[0],'<i2'))//3
    A=[b(g[0],'<i2').reshape(n,3),b(g[1],'i1').reshape(n,3),b(g[2],'<u2').reshape(n,2),b(g[3],'u1').reshape(n,4),b(g[4],'u1').reshape(n,4)]
    F=b(g[5],'<u2' if n<65536 else '<u4').astype(np.int64).reshape(-1,3);a0=acmr(F[:20000])
    if re_:
        F=F[tipsify(F,n)];u,i=np.unique(F.ravel(),return_index=True);o=u[np.argsort(i)];rest=np.setdiff1d(np.arange(n),o);o=np.concatenate([o,rest]);inv=np.empty(n,int);inv[o]=np.arange(n);F=inv[F];A=[a[o] for a in A]
    out=[]
    for a in A:
        two=a.dtype.itemsize==2;w=np.uint16 if two else np.uint8;sg=np.int16 if two else np.int8;d=np.diff(a.astype(np.int64),axis=0,prepend=0).astype(w).view(sg).astype(np.int64);z=np.where(d<0,-2*d-1,2*d).astype(np.int64)
        for c in range(a.shape[1]):
            out.append((z[:,c]&255).astype(np.uint8))
            if two:out.append((z[:,c]>>8).astype(np.uint8))
    x=F.ravel()
    if re_:hw=np.maximum.accumulate(np.concatenate([[-1],x]))[:-1]+1;z=hw-x
    else:d=np.diff(x,prepend=0);z=np.where(d<0,-2*d-1,2*d)
    assert z.min()>=0 and z.max()<1<<24
    for k in(0,8,16):out.append(((z>>k)&255).astype(np.uint8))
    raw=b''.join(o.tobytes() for o in out);c=zlib.compressobj(9,8,-15,9);q=c.compress(raw)+c.flush()
    e='Z%d|%d|%d|'%(1 if re_ else 0,n,len(F))+base64.b64encode(q).decode();t=s[:m.start(1)]+e+s[m.end(1):];open(path,'w').write(t);print(path,len(s)//1024,'->',len(t)//1024,'KB acmr %.2f->%.2f'%(a0,acmr(F[:20000])))
if __name__=='__main__':
    for p in sys.argv[2:]:pack(p,sys.argv[1]=='1')
