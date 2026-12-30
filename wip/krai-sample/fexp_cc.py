import numpy as np
def cc(P,Q):
    n=len(P); fp=P[Q].mean(1); E={}; ef=[]; 
    for qi,q in enumerate(Q):
        for a,b in zip(q,np.roll(q,-1)):
            e=(min(a,b),max(a,b)); E.setdefault(e,len(E)); ef.append((E[e],qi))
    ed=np.array(list(E)); ef=np.array(ef); cnt=np.bincount(ef[:,0],minlength=len(ed)); fs=np.zeros((len(ed),3)); np.add.at(fs,ef[:,0],fp[ef[:,1]]); mid=P[ed].mean(1); ep=np.where((cnt==2)[:,None],(P[ed].sum(1)+fs)/4,mid)
    nf=np.bincount(Q.ravel(),minlength=n); F=np.zeros((n,3)); [np.add.at(F,Q[:,j],fp) for j in range(4)]; ne=np.bincount(ed.ravel(),minlength=n); R=np.zeros((n,3)); [np.add.at(R,ed[:,j],mid) for j in(0,1)]
    bd=np.zeros(n,bool); bd[ed[cnt==1].ravel()]=1; m=np.maximum(nf,1)[:,None]; NP=np.where((bd|(nf==0))[:,None],P,(F/m+2*R/np.maximum(ne,1)[:,None]+(m-3)*P)/m)
    out=[]
    for qi,q in enumerate(Q):
        e=[n+E[(min(a,b),max(a,b))] for a,b in zip(q,np.roll(q,-1))]; c=n+len(ed)+qi
        out+=[[q[j],e[j],c,e[j-1]] for j in range(4)]
    return np.vstack([NP,ep,fp]),np.array(out)
