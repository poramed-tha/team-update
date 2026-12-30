# ใบหน้าพระลักษมณ์: ผิวเรียบสมมาตรตามสัดส่วนชีต (หน่วยพิกเซลชีต, จุดกำเนิดระดับตา)
from thead import smin,ell,cap,lathe
from fk import *
from skimage.measure import marching_cubes
def lskin(nt=9000):
    h=.55;lo=np.array([-32,-25,-26.]);n=np.ceil((np.array([32,30,32.])-lo)/h).astype(int);p=np.stack(np.meshgrid(*[lo[i]+np.arange(n[i])*h for i in range(3)],indexing='ij'),-1);q=p.copy();q[...,0]=np.abs(q[...,0]);y=p[...,1]
    a=21.6*(1-.2*sm(-5,-21,y));P=2.7;l=((q[...,0]/a)**P+(np.abs(y)/np.where(y>0,36.,21.2))**P+(np.abs(p[...,2]-1)/24.)**P)**(1/P);d=(l-1)*20
    d=smin(d,ell(p,(0,-15.5,14),(8.5,5.6,6.5)),6);d=smin(d,ell(p,(0,-6.3,25),(1.7,1.7,2.3)),2.2)
    e=ell(q,(24.6,-1.2,-9.5),(5.2,7.,3.6));e=np.maximum(e,-ell(q,(27.4,-.6,-6.6),(2.2,4.4,2.3)));d=smin(d,e,1.4)
    d=np.maximum(d,y-26.5)
    v,f,_,_=marching_cubes(d,0.);v=v*h+lo;m=trimesh.Trimesh(v,f,process=True);m.invert() if m.volume<0 else 0;trimesh.smoothing.filter_taubin(m,iterations=10);return simp(np.array(m.vertices),np.array(m.faces),nt)
def drops(OY):
    o=[]
    for s in(-1,1):V,F=lathe([(0,1.4),(1.,.9),(.7,-.4),(2.0,-1.8),(2.3,-3.2),(1.4,-4.7),(0,-5.4)],14);n=np.array(trimesh.Trimesh(V,F,process=False).vertex_normals);u=np.clip(.5+.5*n[:,1:2],0,1);o.append((V+[s*25.6,OY-8.6,-8.4],F,np.array([22,100,200.])+(np.array([120,225,255.])-[22,100,200])*u))
    return o
def nape(OY,nt=2500):
    V=trimesh.creation.icosphere(subdivisions=4);v=np.array(V.vertices);y=v[:,1:2];v=v*[23.6,19.5,21.5]*np.c_[1-.16*np.clip(-y,0,1)[:,0],np.ones(len(v)),np.ones(len(v))];v+=[0,OY+3.,-14.];return simp(v,np.array(V.faces),nt)
