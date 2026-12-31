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
import shutil
os.makedirs('r8_old',exist_ok=True)
for k,w,t,e in J:
    b0=R8[k]
    if b0['s']>-.5:continue
    if not os.path.exists(f'r8_old/{k}.wav'):shutil.copy(f'r8/{k}.wav','r8_old')
    ref=f"ref/{w}_{json.load(open(f'ref/{w}.json'))['n']}.wav" if os.path.exists(f'ref/{w}.json') else f'o2/_{w}.wav';p=cl(phon(t));b=cl(t);ex=max(.8,len(re.sub(r'[ัิีึืฺุู็่้๊๋์ํ๎ ]','',p))*.09)
    for n in range(8):
        y=[t,p,b,phon(t)][n%4];s_=['','calm clear speech','','slow clear articulation'][n//2];a=gen((f'({s_})' if s_ else '')+y,ref,[2.,2.4,1.8,2.8][n%4],ex*2+1,300+n*77);q=gop.score(gop.rs(a,SR),t);q['s']-=.4*(q['d']>ex*2+.4);q.update(v=20+n,g=0)
        if q['s']>R8[k]['s']:R8[k]=q;sf.write(f'r8/{k}.wav',a,SR);sv()
        if R8[k]['s']>-.2:break
    print('#',k,round(b0['s'],2),'->',round(R8[k]['s'],2),R8[k]['bad'],flush=True)
print('DONE',flush=True)
