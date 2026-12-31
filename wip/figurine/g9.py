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
AL=[]
for w,(d,ts) in L.items():
    for q,t in enumerate(ts):
        f=f'o3/{w}_{q}.wav'
        if os.path.exists(f):AL.append((f'v_{w}_{q}',f,w,t))
for k,(w,t,*_) in SJ.items():
    f=f'st3/{k}.wav'
    if os.path.exists(f):AL.append((k,f,w,t))
R9=json.load(open('r9.json')) if os.path.exists('r9.json') else {}
def sv9():json.dump(R9,open('r9.json','w'),ensure_ascii=False)
for k,f,w,t in AL:
    if k in R9:continue
    a,r=sf.read(f,dtype='float32');a=a if a.ndim==1 else a.mean(1);q=gop.score(gop.rs(a,r),t);R9[k]=dict(s0=q['s'],s=q['s'],bad=q['bad'],h=q.get('h'),new=0);sv9()
print('SCORED',len(R9),sorted([(round(v['s'],2),k,v['bad'],v['h']) for k,v in R9.items() if v['s']<-.35]),flush=True)
# ประโยคชุดใหม่: เขียนให้อ่านชัดขึ้นได้หลายทาง
N8=dict(v_narai_1=('narai',['รับคะทาของเรา!','คะทาของเรา รับไป!','รับกระบองของเรา!']),v_ngo_3=('ngo',['ซมพลาอยู่นี่ เข้าป่ามาแล้ว อย่าคิดหนีออกไป!','ข้าคือซมพลา เข้าป่ามาแล้ว อย่าคิดหนีออกไป!','ซมพะลาอยู่นี่ เข้าป่ามาแล้ว อย่าคิดหนีออกไป!']),
 r_sukrip_thot_0=('sukrip',['เจ้ายักษ์สิบหน้า ข้ามาทวงแค้นให้พวกลิง!','เจ้าทดสะกัน ข้ามาทวงแค้นให้ลิงทุกตัว!']),r_hanu_sukrip_0=('hanu',['น้าสุครีบ มาประลองแรงกันหน่อย!','น้าสุครีบ มาสู้กันสักตั้ง!']),
 r_aphai_suea_0=('aphai',['เพลงปี่ครั้งนี้ ข้าขอเป่าเพื่อขอโทษ','ครั้งนี้ ข้าขอเป่าปี่ เพื่อขอโทษเจ้า']),r_narai_rama_0=('narai',['อะวะตานของเรา เจ้าเหนื่อยไหม','ร่างอวตารของเรา เจ้าเหนื่อยไหม']),v_ruesi_1=('ruesi',['ยันคุ้มไพ!','ยันศักดิ์สิทธิ์ คุ้มไพ!']),v_ruesi_4=('ruesi',['แพ้วันนี้ เพื่อรู้ในวันข้างหน้า จำเอาไว้เถิด']),v_narai_0=('narai',['จักตัดความชั่ว!','จัก ตัดอะทำ!']),v_narai_2=('narai',['จักของเรา จงคืนสมดุลให้โลก!','กงจักของเรา คืนสมดุลให้โลก!']))
JJ=[]
for k,(w,ts) in N8.items():JJ.append((k,w,ts,R8[k]['s'],None))
for k,f,w,t in AL:
    if R9[k]['s0']<-.4 and not R9[k]['new']:JJ.append((k,w,[t],R9[k]['s0'],1))
for k,w,ts,s0,old in JJ:
    if k in R9 and R9[k].get('done'):continue
    ref=f"ref/{w}_{json.load(open(f'ref/{w}.json'))['n']}.wav" if os.path.exists(f'ref/{w}.json') else f'o2/_{w}.wav';best=dict(s=s0)
    for n in range(9):
        t=ts[(n//2)%len(ts)];y=[t,cl(phon(t))][n%2];ex=max(.8,len(re.sub(r'[ัิีึืฺุู็่้๊๋์ํ๎ ]','',cl(phon(t))))*.09)
        a=gen(('(clear confident speech)' if n in(2,5,6) else '')+y,ref,[2.,2.4,1.8][n%3],ex*2+1,700+n*91);q=gop.score(gop.rs(a,SR),t);q['s']-=.4*(q['d']>ex*2+.4)
        if q['s']>best['s']+.05:best=dict(q,t=t,new=1);sf.write(f'r9/{k}.wav',a,SR)
        if best['s']>-.13:break
    R9[k]=dict(R9.get(k,{}),**{x:best.get(x) for x in('s','bad','h','t','new')},s0=s0,done=1);sv9();print('#',k,round(s0,2),'->',round(best['s'],2),best.get('t'),best.get('h'),flush=True)
print('DONE',flush=True)
