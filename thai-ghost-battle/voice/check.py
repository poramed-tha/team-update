"""ตรวจเสียง: ถอดเสียงเทียบบท + ระดับเสียง (hz) + ความยาว: check.py lines.json(h,w,t) WAVDIR out.json MODELDIR"""
import sys,json,os,re,difflib,subprocess,numpy as np
from faster_whisper import WhisperModel
L=json.load(open(sys.argv[1]));D,O=sys.argv[2:4];M=WhisperModel(sys.argv[4],device='cpu',compute_type='int8',cpu_threads=int(os.environ.get('TH','4')))
R=json.load(open(O)) if os.path.exists(O) else {}
T=str.maketrans(dict(zip('ณญศษฆฎฏฐฑฒธภฬใซขฉถผฝห','นยสสคดตททททพลไสคชทพฟฮ')))
def nz(s): s=re.sub(r'(\S+?)\s*ๆ',r'\1\1',s);return re.sub(r'[^ก-ฮะ-ูเ-ไ]','',s.translate(T))
def f0(a,sr=16000):
    o=[];n=640
    for i in range(0,len(a)-n*2,320):
        x=a[i:i+n*2]
        if np.sqrt((x*x).mean())<.02: continue
        x=x-x.mean();r=np.fft.irfft(np.abs(np.fft.rfft(x,4096))**2)[:400];r=r/(r[0]+1e-9);k=40+int(r[40:290].argmax())
        if r[k]>.45:o.append(sr/k)
    return round(float(np.median(o))) if o else 0
for x in L:
    f=f'{D}/{x["h"]}.wav'
    if not os.path.exists(f) or x['h'] in R: continue
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32)
    g,_=M.transcribe(a,language='th',beam_size=3,condition_on_previous_text=False,without_timestamps=True);h=''.join(s.text for s in g).strip()
    p,q=nz(x['t']),nz(h);m=sum(b.size for b in difflib.SequenceMatcher(None,p,q,False).get_matching_blocks())
    R[x['h']]=dict(w=x['w'],s=round(2*m/max(1,len(p)+len(q)),2),hz=f0(a),d=round(len(a)/16000,2),cps=round(len(p)/(len(a)/16000),1),t=x['t'],a=h);json.dump(R,open(O,'w'),ensure_ascii=False)
