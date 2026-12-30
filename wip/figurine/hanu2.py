# หนุมานรุ่นปั้นใหม่: หัวจากชีต (hanu.py) + ลำตัวจาก hbody.py
import sys,json,pickle;import hanu as h;from hbody import *
U=1.66/220;OFF=A3(0,-2.4,0) # ย้ายตัวใหม่ออกนอกแนวหัวขณะลงสีจากภาพ
old=h.fig;HS=.93;hd0=np.array(old.J['hd'])*U;hd1=J['hd'];hd=lambda p:(np.asarray(p,float)-hd0)*HS+hd1
fig=Fig(h.VW,h.c.S);q=old.P[0];w=np.zeros((len(q['V']),NB));w[:,BI['hd']]=1;fig.add('head',q['V'],q['F'],w,uvs=1.2)
t=[p for p in old.P if p['n']=='tail'][0];TV=t['V']*U;t0=np.array(old.J['hips'])*U;TV=TV-t0+J['hips']+A3(0,-.045,.03);tw=np.zeros((len(TV),NB));tw[:,:26]=t['W'];sh=lambda V:(V+OFF)/U
fig.add('tail',sh(TV),t['F'],tw,col=t['col'],uvs=.55)
for p in P:
    k=dict(p['k'])
    if 'post' in k:k['post']=(lambda f:lambda a,n,C:f(a*U-OFF,n,C))(k['post'])
    fig.add(p['name'],sh(p['V']),p['F'],p['W'],**k)
fig.bake(2048)
hm=fig.pid==0;v=fig.v*U;v[hm]=hd(v[hm]);v[~hm]-=OFF;fig.v=v/U
s=open('../rm/hanu_old.js').read();i=s.index('{');D,_=json.JSONDecoder().raw_decode(s[i:]);fc=D['fc']
for e in fc['e']:e[:2]=hd([e[0],e[1],0])[:2].tolist();e[2]*=HS;e[3]*=HS
m=fc['m'];m[:2]=hd([m[0],m[1],0])[:2].tolist();m[2]*=HS;m[3]*=HS;fc['c']=float(hd([0,fc['c'],0])[1]);fc['z']=float(hd([0,0,fc['z']])[2])
if 'bw' in fc:b=fc['bw'];b[:2]=hd([b[0],b[1],0])[:2].tolist();b[2]*=HS
CP=np.array(D['c'][1][1])-t0+J['hips']+A3(0,-.045,.03);zf=lambda y:bz+.141+.072*float(sm(.63,.50,y));zb=lambda y:bz-.133-.060*float(sm(.63,.50,y))
fig.CH=[[0,[[0,.632/U,zf(.632)/U],[0,.49/U,zf(.49)/U],[0,.35/U,zf(.35)/U]],1,10],[0,(CP/U).tolist(),0,0],[0,[[0,.632/U,zb(.632)/U],[0,.505/U,zb(.505)/U],[0,.39/U,zb(.39)/U]],-1,9]]
fig.J={k:p/U for k,p in J.items()};fig.show('../c_hanu.jpg');cv2.imwrite('../rm/hanu2_t.png',fig.T)
fig.save('hanu',U,fc,extra=dict(wpn=D['wpn'],gp=D.get('gp')))
