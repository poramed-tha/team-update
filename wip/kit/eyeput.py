# ใส่ตำแหน่งตาจริงจากรูปหน้า ลงไฟล์ฮีโร่
import json,re
E=json.load(open('eyes.json'));ids='krai phaen thot sida rama lak aphai phip wan sud hanu inda'.split()
for n in ids:
    p=f'../gt/heroes/{n}.js';t=open(p).read();d=json.JSONDecoder();i=t.index('{');h,_=d.raw_decode(t,i);x,_=d.raw_decode(t,t.index('{"fr":'));fr=x['fr'];X=lambda u:(u/480-.5)*fr[2]+fr[0];Y=lambda v:(.5-v/480)*fr[2]+fr[1];k=fr[2]/480
    if n=='hanu':e=[[X(140),Y(162),46*k*1.08,24*k*1.25],[X(342),Y(162),46*k*1.08,24*k*1.25]]
    elif n=='wan':e=[[X(178),Y(186),42*k*1.1,26*k],[X(329),Y(185),42*k*1.1,26*k]]
    else:e=[[a,b,w*1.14,max(q*1.15,w*.62)] for a,b,w,q in E[n]]
    if n=='sud':e=[[a,b,w,q*1.18] for a,b,w,q in e]
    s=re.search(r'"e": ?\[\[.*?\]\]',t[i:i+4000]) ;new='"e": '+json.dumps([[round(z,4) for z in q] for q in e]);t=t[:i+s.start()]+new+t[i+s.end():]
    h2,_=d.raw_decode(t,i);assert len(h2['fc']['e'])==2 and h2['fc']['m']==h['fc']['m'];open(p,'w').write(t);print(n,new)
