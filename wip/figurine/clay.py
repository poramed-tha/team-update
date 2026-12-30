import sys,re
n=sys.argv[1];src=open(f'../rm/{n}.py').read();i=src.index('fig=Fig(');exec(src[:i])
def clay(V,F,gs=(0,-60,-120,180,120,60),Sz=800,col=None):
    R=[];nn=np.array(trimesh.Trimesh(V,F,process=False).vertex_normals);lo,hi=V.min(0),V.max(0);z=Sz*.96/max(hi[1]-lo[1],(hi[0]-lo[0])*1.0)
    for g in gs:
        q=V@rot(g).T;W=int(Sz*1.0);P=np.c_[q[:,0]*z+W/2,Sz*.98-(q[:,1]-lo[1])*z,q[:,2]*z].astype(np.float32);Zb,fi,bc=rast(P,F.astype(np.int32),W,Sz);m=fi>=0;ff=F[fi[m]];l=((nn[ff]*bc[m][...,None]).sum(1)@rot(g).T)@nz(np.array([-.4,.6,.7]));c=np.full((len(l),3),200.) if col is None else (col[ff]*bc[m][...,None]).sum(1);o=np.full((Sz,W,3),40,np.uint8);o[m]=(c*(.45+.55*np.clip(l,0,1))[:,None]).clip(0,255);R.append(o)
    return np.vstack([np.hstack(R[:3]),np.hstack(R[3:])])
C=np.array([[200,200,200],[80,80,255],[255,120,80]],float);a=W[:,[BI['aN'],BI['eN'],BI['hN']]].sum(1);b=W[:,[BI['aF'],BI['eF'],BI['hF']]].sum(1)
cv2.imwrite('../c.jpg',clay(Vb,Fb,col=C[0]*(1-a-b)[:,None]+C[1]*a[:,None]+C[2]*b[:,None]))
