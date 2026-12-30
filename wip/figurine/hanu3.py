# หนุมาน: หัวปั้นจริง (hhead) + ลำตัว (hbody) — ไม่ใช้ภาพทาบ
import json,sys,hhead as H;from hhead import *
U=1.66/220;c0=type('c',(),{})
s=open('../rm/hanu_old.js').read();i=s.index('{');D,_=json.JSONDecoder().raw_decode(s[i:])
t0=np.array(D['j']['hips']);cp=np.array(D['c'][1][1])-t0+J['hips']+A3(0,-.045,.03)
fig=Fig({},1)
for p in H.Q:
    k=dict(p['k']);f=k.get('post')
    if f:k['post']=(lambda f:lambda a,n,C:f(a*U,n,C))(f)
    fig.add(p['name'],p['V']/U,p['F'],p['W'],**k)
for p in hb.P:
    k=dict(p['k']);f=k.get('post')
    if f:k['post']=(lambda f:lambda a,n,C:f(a*U,n,C))(f)
    fig.add(p['name'],p['V']/U,p['F'],np.pad(p['W'],((0,0),(0,NBH-NB))),**k)
# หาง: ท่อเรียวเรียบตามแนวเดิม
kn=np.r_[0,np.cumsum(np.linalg.norm(np.diff(cp,axis=0),axis=1))];TV,TF,ut=tube(np.vstack([cp[:-1],cp[-2]*.10+cp[-1]*.90,cp[-1]])/U,np.array([6.2,5.9,5.2,5.0,4.6,3.3,1.6]),22,64);L=np.repeat(ut,22);L=np.r_[L,np.full(len(TV)-len(L),1.)]*5;W=np.zeros((len(TV),NBH));W[:,21]=1
for a in range(1,5):q=sm(a-.45,a+.45,L);W[:,21+a]=W[:,20+a]*q;W[:,20+a]*=1-q
g=sm(0,.5,L)[:,None];fig.add('tail',TV,TF,W,col=A3(184,178,214)*(1-g)+A3(248,246,252)*g,uvs=.55)
fig.bake(2048)
names=[q['n'] for q in fig.P] # ทิศผิวตรงจากรูปปั้น (ไม่ใช่จากสามเหลี่ยม) เงาจึงเรียบ
for nm,f in dict(face=mt(face),ear=mt(ear),hair=mt(hair),body=skin,pants=pants,legN=lambda X:leg(mir(X)),legF=lambda X:leg(mir(X))).items():
    k=np.where(fig.pid==names.index(nm))[0];g=grad(f,fig.v[k]*U,{'hair':6e-3,'ear':3.5e-3}.get(nm,2e-3));o=fig.nm[k];a=np.clip((np.einsum('ij,ij->i',g,o)-(-.1 if nm=='hair' else .45))/.25,0,1)[:,None];fig.nm[k]=nz(g*a+o*(1-a))
zf=lambda y:bz+.141+.072*float(sm(.63,.50,y));zb=lambda y:bz-.133-.060*float(sm(.63,.50,y))
fig.CH=[[0,[[0,.632/U,zf(.632)/U],[0,.49/U,zf(.49)/U],[0,.35/U,zf(.35)/U]],1,10],[0,(cp/U).tolist(),0,0],[0,[[0,.632/U,zb(.632)/U],[0,.505/U,zb(.505)/U],[0,.39/U,zb(.39)/U]],-1,9]]
fig.J={k:p/U for k,p in J.items()}
fc=dict(e=[[9,9,1,1],[9,9,1,1]],m=[9,9,1,1],s=[1,1,1],l=[1,1,1],c=8,z=9,pr=D['fc']['pr'])
fig.save('hanu',U,fc,extra=dict(wpn=D['wpn'],gp=D.get('gp'),rig=RIG))
