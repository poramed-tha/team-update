# เลือกเทคที่ออกเสียงถูกที่สุดต่อประโยค → o3/ st3/
import json,os,shutil,glob
B=json.load(open('base.json'));R=json.load(open('r4.json'));NEW={'hanu','thot','lak','inda','sud'}
from ph import WHO
for a,b in(('o2','o3'),('st2','st3')):
    shutil.rmtree(b,ignore_errors=True);shutil.copytree(a,b)
AL=json.load(open('alt.json'));n=0;left=[]
for k,v in B.items():
    b=R.get(k,{}).get('best');s=v['s']
    if b and (k in AL or b['s']>s+.02 or (WHO[k] in NEW and b['s']>s-.15)):
        d='o3' if os.path.exists(f'o3/{k}.wav') else 'st3';shutil.copy(f'r4/{k}.wav',f'{d}/{k}.wav');n+=1;s=b['s'];v=b
    elif WHO[k] in NEW: print('เสียงเดิม',k,s,b and b['s'])
    if s<-.3 or v['n']>1: left.append((round(s,2),k,v['bad'],v['h']))
print('ใช้เทคใหม่',n);[print(*x) for x in sorted(left)];print(len(left));json.dump([x[1] for x in sorted(left)],open('left.json','w'))
