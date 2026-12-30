import sys,numpy as np
for i in sys.argv[1:]:
    z=np.load(f'k/{i}_m.npz');f,uv,v,t=z['f'],z['uv'],z['v'],z['t'];a3=np.linalg.norm(np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]),axis=1)/2;e,g=uv[f[:,1]]-uv[f[:,0]],uv[f[:,2]]-uv[f[:,0]];a2=np.abs(e[:,0]*g[:,1]-e[:,1]*g[:,0])/2*2560**2;d=np.sqrt(a2/np.maximum(a3,1e-3));m=np.median(d);b=(d<.4*m)&(a3>1);tp=t[f[:,0]];print(i,'px/หน่วย',m.round(2),'เบลอ %.2f%%'%(100*a3[b].sum()/a3.sum()),[(int(j),round(100*a3[b&(tp==j)].sum()/a3[tp==j].sum())) for j in np.unique(tp[b]) if a3[b&(tp==j)].sum()/a3[tp==j].sum()>.03])
