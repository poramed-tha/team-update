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

os.makedirs('r9',exist_ok=True)
L=json.load(open('lines.json'));SJ=json.load(open('story.json'))
R9=json.load(open('r9.json'))
def sv9():json.dump(R9,open('r9.json','w'),ensure_ascii=False)
N8=dict(r_hanu_sukrip_0=('hanu',['น้าชาย มาประลองกำลังกัน!','มาเลยน้า มาวัดแรงกันหน่อย!']),r_aphai_suea_0=('aphai',['เพลงนี้ ข้าเล่นให้เจ้า ข้าขอโทษ','ข้าเสียใจ ขอเล่นเพลงนี้ให้เจ้า']),r_sukrip_thot_0=('sukrip',['วันนี้ ข้ามาแก้แค้นให้ลิงทุกตัว!','เจ้ายักษ์ ข้ามาแก้แค้นให้ลิงทุกตัว!']),v_sud_0=('sud',['ไม้เท้าของอาจารย์!','ไม้เท้าวิเศษ!']),v_sud_1=('sud',['ลุยเลย ม้ามังกร!','ไปเลย ม้ามังกร!']),v_lak_2=('lak',['พะยานาก จงรัดมันไว้!','งูใหญ่ จงมัดมันไว้!']),v_inda_0=('inda',['ลูกสอนสายฟ้า!','สายฟ้าฟาด!']),v_inda_2=('inda',['ลูกสอนแห่งฟ้า จงทำลายมัน!','พลังแห่งฟ้า จงทำลายมัน!']),t_thot_t=('thot',['คุกเข่าลง เจ้ามดตัวน้อย!','คุกเข่าลง เจ้าตัวเล็ก!']))
JJ=[(k,w,ts,R9[k]['s'],None) for k,(w,ts) in N8.items() if not R9[k].get('d2')]
for k,w,ts,s0,old in JJ:
    
    ref=f"ref/{w}_{json.load(open(f'ref/{w}.json'))['n']}.wav" if os.path.exists(f'ref/{w}.json') else f'o2/_{w}.wav';best=dict(s=s0)
    for n in range(9):
        t=ts[(n//2)%len(ts)];y=[t,cl(phon(t))][n%2];ex=max(.8,len(re.sub(r'[ัิีึืฺุู็่้๊๋์ํ๎ ]','',cl(phon(t))))*.09)
        a=gen(('(clear confident speech)' if n in(2,5,6) else '')+y,ref,[2.,2.4,1.8][n%3],ex*2+1,1500+n*53);q=gop.score(gop.rs(a,SR),t);q['s']-=.4*(q['d']>ex*2+.4)
        if q['s']>best['s']+.05:best=dict(q,t=t,new=1);sf.write(f'r9/{k}.wav',a,SR)
        if best['s']>-.13:break
    R9[k]=dict(R9.get(k,{}),**{x:best.get(x) for x in('s','bad','h','t','new')},s0=s0,done=1,d2=1);sv9();print('#',k,round(s0,2),'->',round(best['s'],2),best.get('t'),best.get('h'),flush=True)
print('DONE',flush=True)
