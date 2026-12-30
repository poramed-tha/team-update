# g5.py = รอบเก็บตก (g4) : อัดใหม่ ใช้ต้นแบบที่ชัด คัดเทคด้วยตัวตรวจหน่วยเสียง → r4/<key>.wav + r4.json
import re,time;from regen import *;import gop;from ph import phon,TX
from voxcpm import VoxCPM
torch.set_num_threads(4);m=VoxCPM.from_pretrained('m',load_denoiser=False,optimize=False);SR=m.tts_model.sample_rate;os.makedirs('r4',exist_ok=True)
R4=json.load(open('r4.json')) if os.path.exists('r4.json') else {};BASE=json.load(open('base.json'));NEW={'hanu','thot','lak','inda','sud'};MAX=int(os.environ.get('MAX','5'))
J=[(os.path.basename(o)[:-4],x,w,t) for o,x,w,t in jobs() if t];AL=json.load(open('alt_ym.json'));cp0=0
TX.update(json.load(open('alt_ym.json')) if os.path.exists('alt_ym.json') else {})
for k,r in R4.items():
    if k in AL: r['best']=None;r['tr']=[]
    elif 0: q=gop.score(gop.rd(f'r4/{k}.wav'),TX[k]);q['v']=r['best'].get('v',0);r['best']=q
J=[(k,x,w,TX[k]) for k,x,w,t in J if k in AL]
print(len(J),'lines',flush=True);good=lambda q:q['s']>-.1 and q['n']==0
SOFT={'fierce battle shout, attacking':'energetic, commanding','roaring at full power, explosive battle cry':'powerful, epic, loud','furious, shouting':'angry, firm','urgent, shouting a warning':'urgent, tense','laughing loudly':'amused, laughing tone','hurt, exhausted, breathing heavily':'tired, hurt','grieving, voice breaking, slow':'sad, slow','fearful, trembling voice':'afraid','mysterious, slow, almost whisper':'mysterious, slow','cold, threatening, low voice':'cold, threatening'}
for k,x,w,t in J:
    r=R4.setdefault(k,dict(tr=[],best=None));em=re.match(r'^\(([^)]*)\)',x).group(1);so=SOFT.get(em,em);p=cl(phon(t));b=cl(t);ex=max(.8,len(re.sub(r'[ัิีึืฺุู็่้๊๋์ํ๎ ]','',p))*.09)
    if w in NEW: n=json.load(open(f'ref/{w}.json'))['n'];ref=f'ref/{w}_{n}.wav'
    else: ref=f'o2/_{w}.wav'
    P=[(b,'speaking clearly, '+so,2.),(p,'speaking clearly, '+so,2.4),(p,'',2.),(b,'',2.6),(p,'clear slow articulation',2.),(b,so,2.),(p,so,2.8)]
    for n in range(MAX):
        if r['best'] and good(r['best']): break
        y,e,c=P[n%7];t0=time.time();torch.manual_seed(9100+n*131);a=np.asarray(m.generate(text=(f'({e})' if e else '')+y,reference_wav_path=ref,cfg_value=c,inference_timesteps=10,max_len=int((ex*2.0+1)*14)),np.float32).reshape(-1)
        q=gop.score(gop.rs(a,SR),t);q.update(v=n,g=round(time.time()-t0));q['s']-=.4*(q['d']>ex*2.0+.4);r['tr'].append(q)
        if r['best'] is None or q['s']>r['best']['s']: r['best']=q;sf.write(f'r4/{k}.wav',a,SR)
        json.dump(R4,open('r4.json','w'),ensure_ascii=False)
    q=r['best'];print('#',k,BASE[k]['s'],'→',round(q['s'],2),q['n'],'v',q['v'],'/',len(r['tr']),q['d'],[z['g'] for z in r['tr']],q['bad'],flush=True)
print('DONE')
