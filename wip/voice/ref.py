# ref.py i n who... : หาเสียงต้นแบบที่ชัดถ้อยชัดคำ → ref/<who>.wav + ทดสอบกับประโยคยาก
import sys,os,json,time;from regen import *;torch.set_num_threads(int(os.environ.get('TH','2')))
import gop;from voxcpm import VoxCPM
m=VoxCPM.from_pretrained('m',load_denoiser=False,optimize=False);SR=m.tts_model.sample_rate;os.makedirs('ref',exist_ok=True)
D2=json.load(open('d2.json'))
I,N=int(sys.argv[1]),int(sys.argv[2]);T1='ข้าจะเล่าเรื่องนี้ให้เจ้าฟัง พระรามกับหนุมานเดินทางข้ามทะเล เพื่อไปช่วยนางสีดาที่กรุงลงกา'
for w in sys.argv[3:][I::N]:
    best=None
    for n in range(4):
        if os.path.exists(f"ref/{w}_{n}.wav"): q=gop.score(gop.rd(f"ref/{w}_{n}.wav"),T1); best=(q["s"],n) if best is None or q["s"]>best[0] else best; continue
        torch.manual_seed(100+n*13);a=np.asarray(m.generate(text=f'({D2[w]})'+T1,cfg_value=[2,2.4,2.8][n%3],inference_timesteps=12,max_len=170),np.float32).reshape(-1);q=gop.score(gop.rs(a,SR),T1);print(w,n,q['s'],q['n'],q['d'],q['h'][:80],flush=True);sf.write(f'ref/{w}_{n}.wav',a,SR)
        if best is None or q['s']>best[0]: best=(q['s'],n)
        if best[0]>-.13 and n>0: break
    json.dump(dict(n=best[1],s=best[0],t=T1),open(f'ref/{w}.json','w'))
print('DONE')
