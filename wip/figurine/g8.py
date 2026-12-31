# เสียงฮีโร่ชุดสี่ 6 ตัว: หาเสียงต้นแบบ → อัดทุกประโยค คัดเทคด้วยตัวตรวจหน่วยเสียง → r8/<key>.wav + r8.json
import re,time,sys;from regen import *;import gop;from ph import phon,TX
from voxcpm import VoxCPM
torch.set_num_threads(int(os.environ.get('TH','3')));m=VoxCPM.from_pretrained('m',load_denoiser=False,optimize=False);SR=m.tts_model.sample_rate;os.makedirs('r8',exist_ok=True)
D2=dict(narai='A divine Thai god, very calm deep resonant noble male voice, serene, slow and clear',suea='A powerful Thai sea ogress queen, deep husky dramatic woman voice, proud and wounded, clear',ruesi='A kind very old Thai hermit grandfather, warm slightly raspy male voice, gentle, wise and playful, clear',sukrip='A mighty Thai monkey general, strong rough commanding baritone male voice, bold and clear',ngo='A lively young Thai jungle man about twenty, light quick clear male voice, cheeky and brave',chang='A rich plump middle aged Thai man, round nasal theatrical male voice, boastful and funny, clear')
SP=dict(chang=('โปรยทองฟาดหน้า!','พุงกระแทกสะเทือนเรือน!','ทองคำของข้า! ท่วมฟ้าไปเลย!'),ngo=('ลูกดอกยางน่อง!','โหนเถาวัลย์ไปเลย!','ลมหายใจแห่งป่า! พุ่งไป!'),sukrip=('กระบองแม่ทัพ!','ถอนต้นรัง!','พลวานรทั้งหลาย! ตามข้ามา!'),suea=('กรงเล็บคลื่นคลั่ง!','พายุทะเล กลืนมันไป!','ทะเลเอ๋ย! กลืนมันให้หมด!'),ruesi=('ลูกแก้วมนตรา!','ยันต์คุ้มภัย!','จักรวาลเอ๋ย! ฟังคำข้า!'),narai=('จักรตัดอธรรม!','รับคทาของเรา!','จักรของเรา! คืนสมดุลให้โลก!'))
TA={l.split(' ',1)[0]:json.loads(l.split(' ',1)[1]) for l in open('ta8.txt')}
GR=dict(narai=('ฮึ่ม!','ฮ้า!'),suea=('ฮ้า!','ย้าก!'),ruesi=('ฮึบ!','ฮ้า!'),sukrip=('ฮ้าก!','ย้าก!'),ngo=('ย้า!','ฮึ่บ!'),chang=('ฮึ่บ!','ย้าก!'))
R8=json.load(open('r8.json')) if os.path.exists('r8.json') else {};sv=lambda:json.dump(R8,open('r8.json','w'),ensure_ascii=False)
T1='ข้าจะเล่าเรื่องนี้ให้เจ้าฟัง พระรามกับหนุมานเดินทางข้ามทะเล เพื่อไปช่วยนางสีดาที่กรุงลงกา'
gen=lambda t,ref,c,mx,seed:(torch.manual_seed(seed),np.asarray(m.generate(text=t,reference_wav_path=ref,cfg_value=c,inference_timesteps=10,max_len=int(mx*14)),np.float32).reshape(-1))[1]
J=[]
for w in D2:
    t=TA[w];J+=[(f'v_{w}_{i}',w,SP[w][i],'powerful, epic, loud' if i==2 else 'energetic, commanding') for i in range(3)]+[(f'v_{w}_3',w,t['o'],'proud, confident'),(f'v_{w}_4',w,t['w'],'calm, satisfied'),(f't_{w}_r',w,t['r'],'confident, teasing'),(f't_{w}_t',w,t['t'],'confident'),(f't_{w}_l',w,t['l'],'determined, strong')]
J+=[(k,*v) for k,v in TA['_r'].items()]
def main():
    for w in D2:
        if os.path.exists(f'ref/{w}.json'):continue
        best=None
        for n in range(5):
            a=gen(f'({D2[w]})'+T1,None,[2,2.4,2.8,2.,2.4,2.8][n],12,100+n*13);q=gop.score(gop.rs(a,SR),T1);sf.write(f'ref/{w}_{n}.wav',a,SR);print('ref',w,n,q['s'],q['d'],flush=True)
            if best is None or q['s']>best[0]:best=(q['s'],n)
            if best[0]>-.25:break
        json.dump(dict(n=best[1],s=best[0],t=T1),open(f'ref/{w}.json','w'))
    for k,w,t,e in J:
        if k in R8:continue
        rf=f'ref/{w}.json';ref=f"ref/{w}_{json.load(open(rf))['n']}.wav" if os.path.exists(rf) else f'o2/_{w}.wav';p=cl(phon(t));b=cl(t);ex=max(.8,len(re.sub(r'[ัิีึืฺุู็่้๊๋์ํ๎ ]','',p))*.09);best=None
        for n,(y,s,c) in enumerate([(b,'speaking clearly, '+e,2.),(p,'speaking clearly, '+e,2.4),(p,'',2.),(p,'clear slow articulation',2.)]):
            t0=time.time();a=gen((f'({s})' if s else '')+y,ref,c,ex*2+1,9100+n*131);q=gop.score(gop.rs(a,SR),t);q['s']-=.4*(q['d']>ex*2+.4);q.update(v=n,g=round(time.time()-t0))
            if best is None or q['s']>best['s']:best=q;sf.write(f'r8/{k}.wav',a,SR)
            if best['s']>-.22 and best['n']==0 or n==2 and best['s']>-.6:break
        R8[k]=best;sv();print('#',k,round(best['s'],2),best['n'],'v',best['v'],best['g'],best['d'],best['bad'],flush=True)
    for w in D2:
        for j,t,e in(('a',GR[w][0],'explosive short battle shout, exerting full strength'),('b',GR[w][1],'short fierce grunt of effort while striking'),('h','โอ๊ย!','sudden sharp pain, gasping'),('k','อ๊ากกก!','agonized dying scream, fading out')):
            f=f'r8/v_{w}_{j}.wav'
            if os.path.exists(f):continue
            n=json.load(open(f'ref/{w}.json'))['n'];a=min((gen(f'({e})'+t,f'ref/{w}_{n}.wav',2.4,1.9,17*q+3) for q in range(2)),key=len);sf.write(f,a,SR);print(f,len(a)/SR,flush=True)
    print('DONE',flush=True)
main()
