# ja.py dir i n : ถอดเสียงด้วยตัวถอดเสียงไทยรุ่นใหญ่ → dir.ja.i.json
import sys,os,glob,json,difflib,wave,numpy as np
from ph import *; from faster_whisper import WhisperModel
d,I,N=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);out=f'{d}.ja.{I}.json';J=json.load(open(out)) if os.path.exists(out) else {};only=set(sys.argv[4:])
m=WhisperModel('tyc',device='cpu',compute_type='int8',cpu_threads=int(os.environ.get('TH','2')))
F=[(f,os.path.basename(f)[:-4]) for f in sorted(glob.glob(d+'/*.wav'))];F=[(f,k) for f,k in F if (k in TX or k.rsplit('_',1)[0] in TX) and (not only or k in only or k.rsplit('_',1)[0] in only)][I::N]
N_=lambda t:KEEP(phon(t))
for f,k in F:
    if k in J and J[k]['m']==os.path.getmtime(f): continue
    t=TX.get(k) or TX[k.rsplit('_',1)[0]];w=wave.open(f);r=w.getframerate();a=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768;n=int(len(a)*16000/r);a=np.interp(np.arange(n)*r/16000,np.arange(len(a)),a).astype(np.float32)
    s,_=m.transcribe(np.concatenate([np.zeros(4000,np.float32),a,np.zeros(4000,np.float32)]),language='th',beam_size=1,without_timestamps=True,condition_on_previous_text=False);h=''.join(x.text for x in s)
    J[k]=dict(r=round(difflib.SequenceMatcher(None,N_(t),N_(h),autojunk=False).ratio(),2),h=h,m=os.path.getmtime(f));json.dump(J,open(out,'w'),ensure_ascii=False)
print('done',len(F))
