import json,struct,numpy as np
def load(p):
    b=open(p,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); bn=b[20+n+8:]
    def acc(i):
        a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; k={'SCALAR':1,'VEC3':3,'VEC4':4}[a['type']]; o=v.get('byteOffset',0)+a.get('byteOffset',0)
        t={5126:'f4',5122:'i2',5120:'i1'}[a['componentType']]; x=np.frombuffer(bn,'<'+t,a['count']*k,o).reshape(-1,k).astype(float)
        if t=='i2': x=np.maximum(x/32767,-1)
        return x
    N=j['nodes']; par=[-1]*len(N)
    for i,q in enumerate(N):
        for c in q.get('children',[]): par[c]=i
    an=j['animations'][0]; T=None; ch={}
    for c in an['channels']:
        s=an['samplers'][c['sampler']]; t=acc(s['input'])[:,0]; ch[(c['target']['node'],c['target']['path'])]=(t,acc(s['output']))
        if T is None or len(t)>len(T): T=t
    F=len(T)
    def qm(q): 
        x,y,z,w=q.T; return np.stack([1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w),2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w),2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)],1).reshape(-1,3,3)
    def samp(i,path,d):
        if (i,path) in ch:
            t,v=ch[(i,path)]
            return v if len(t)==F else np.stack([np.interp(T,t,v[:,k]) for k in range(v.shape[1])],1)
        return np.repeat(np.array([N[i].get(path,d)],float),F,0)
    R=[None]*len(N);P=[None]*len(N)
    def go(i):
        if R[i] is not None: return
        l=qm(samp(i,'rotation',[0,0,0,1])); t=samp(i,'translation',[0,0,0])
        if par[i]<0: R[i]=l;P[i]=t
        else: go(par[i]); R[i]=R[par[i]]@l; P[i]=P[par[i]]+np.einsum('fij,fj->fi',R[par[i]],t)
    for i in range(len(N)): go(i)
    nm={q.get('name',str(i)):i for i,q in enumerate(N)}
    return T,{n:P[i] for n,i in nm.items()},{n:R[i] for n,i in nm.items()},par,nm
