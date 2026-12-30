# อัดเสียงใหม่ทั้งหมดแบบกำกับอารมณ์รายประโยค → st2/ o2/
import sys,json,os,time,re,torch;torch.jit.script=lambda f,*a,**k:f
import soundfile as sf,numpy as np; torch.set_num_threads(int(os.environ.get('TH','4')))
L=json.load(open('lines.json'));S=json.load(open('story.json'))
D={'krai':'A rugged brave Thai crocodile hunter in his late twenties, deep chesty masculine voice, warm and fearless',
'sud':'A cheerful brave Thai boy about thirteen, bright high youthful voice, full of energy',
'phaen':'A charismatic Thai swordsman in his thirties, low velvety baritone, cool and dangerous',
'wan':'A proud elegant Thai woman about thirty, rich smooth alto voice, dignified with hidden sadness',
'aphai':'A gentle Thai prince about thirty, soft airy tenor voice, tender and melancholic',
'hanu':'A wild mischievous monkey warrior, raspy gravelly voice, very lively, growling and laughing',
'lak':'A disciplined young Thai archer prince, clear firm tenor voice, controlled and serious',
'sida':'A graceful Thai princess in her twenties, pure soft clear voice, gentle but unbreakable',
'phip':'A very old wise astrologer, thin hoarse breathy low voice, slow and mysterious',
'rama':'A noble Thai king about forty, deep calm resonant baritone, majestic and compassionate',
'inda':'An arrogant young demon prince, cold sharp dark voice, bitter and proud',
'thot':'A gigantic demon king, extremely deep thunderous rumbling bass voice, menacing and weary',
'nar':'A wise old Thai storyteller, deep warm resonant male narrator voice, slow dramatic cinematic narration',
'ann':'An epic fighting game announcer, loud booming deep dramatic male voice'}
E_=dict(a='furious, shouting',b='amused, mocking',c='calm, steady',d='determined, strong',e='excited, joyful',f='fearful, trembling voice',g='grieving, voice breaking, slow',h='hurt, exhausted, breathing heavily',i='curious, soft question',l='laughing loudly',m='mysterious, slow, almost whisper',p='proud, commanding',q='quiet, gentle, sad',s='surprised, shocked',t='tender, loving, warm',u='urgent, shouting a warning',w='cold, threatening, low voice',x='shy, hesitant, small voice',z='serious, tense')
M='''s0r2 a s0r3 u s0r4 z s0o0 z s0o1 w s0o2 z s1r1 w s1r2 a s1r3 w s1o0 q s1o1 i s1o2 g s2r1 b s2r2 q s2r3 g s2o0 h s2o1 c s2o2 d s3r1 q s3r2 u s3r3 i s3r4 g s3o0 s s3o1 i s3o2 g s3o3 x s4r1 l s4r2 q s4r3 e s4o0 e s4o1 i s4o2 z s5r1 u s5r2 e s5r3 w s5o0 q s5o1 t s5o2 x s6r1 u s6r2 w s6r3 d s6o0 c s6o1 i s6o2 q s7r1 m s7r2 i s7r3 q s7o0 z s7o1 a s7o2 q s7o3 s s8r1 z s8r2 c s8r3 g s8o0 s s8o1 b s8o2 d s9r1 a s9r2 q s9r3 a s9o0 h s9o1 t s10r1 q s10r2 d s10o0 t s10o1 e s11r1 w s11r2 i s11r3 a s11r4 p s11o0 h s11o1 c s11o2 a s11o3 t ealone0 x ealone3 g eall0 c eall1 e eall2 l eall3 g
t_krai_r b t_krai_t p t_krai_l h t_sud_r a t_sud_t b t_sud_l d t_phaen_r w t_phaen_t w t_phaen_l h t_wan_r b t_wan_t b t_wan_l a t_aphai_r m t_aphai_t c t_aphai_l h t_hanu_r l t_hanu_t b t_hanu_l d t_lak_r w t_lak_t c t_lak_l h t_sida_r w t_sida_t c t_sida_l d t_phip_r m t_phip_t m t_phip_l h t_rama_r c t_rama_t p t_rama_l d t_inda_r w t_inda_t e t_inda_l a t_thot_r p t_thot_t a t_thot_l a
r_krai_thot_0 b r_krai_thot_1 w r_rama_thot_0 p r_rama_thot_1 b r_thot_rama_0 w r_thot_rama_1 t r_hanu_thot_0 b r_hanu_thot_1 a r_phaen_wan_0 q r_phaen_wan_1 z r_wan_phaen_0 a r_wan_phaen_1 g r_sud_aphai_0 e r_sud_aphai_1 t r_aphai_sud_0 t r_aphai_sud_1 e r_lak_inda_0 z r_lak_inda_1 b r_inda_lak_0 w r_inda_lak_1 d r_sida_thot_0 d r_sida_thot_1 q r_phip_thot_0 q r_phip_thot_1 a r_thot_phip_0 w r_thot_phip_1 q r_hanu_inda_0 b r_hanu_inda_1 w r_rama_lak_0 t r_rama_lak_1 t'''.split()
EM=dict(zip(M[::2],M[1::2]))
WIN=dict(krai='c',sud='e',phaen='w',wan='p',aphai='t',hanu='e',lak='c',sida='q',phip='m',rama='p',inda='e',thot='l'); INTRO=dict(krai='p',sud='d',phaen='w',wan='c',aphai='t',hanu='l',lak='z',sida='d',phip='m',rama='p',inda='w',thot='p')
cl=lambda t:re.sub(r'\s+',' ',re.sub(r'["“”]','',t.replace('...',' ').replace('ๆ ๆ','ๆ'))).strip()
def jobs():
    J=[]
    for w in D: J.append((f'o2/_{w}.wav',f'({D[w]})'+{'nar':'กาลครั้งหนึ่งนานมาแล้ว ในสมุดไทยดำเล่มเก่า มีเรื่องเล่าที่ไม่เคยจบ','ann':'ยกสุดท้าย! เตรียมตัวให้พร้อม! ใครจะเป็นผู้ชนะ!'}.get(w,L.get(w,[0,['']*4])[1][3]),None,None))
    for w,(d,T) in L.items():
        for j,t in enumerate(T):
            e='roaring at full power, explosive battle cry' if j==2 else 'fierce battle shout, attacking' if j<2 else E_[INTRO.get(w,'p')] if j==3 else E_[WIN.get(w,'c')]
            J.append((f'o2/{w}_{j}.wav',f'({"loud booming, dramatic, exciting" if w=="ann" else e})'+cl(t),w,t))
        if w!='ann':
            G=dict(krai=('ย้าก!','ฮึ่บ!'),sud=('ฮ้า!','ย้า!'),phaen=('ฮึ่ม!','ย้าก!'),wan=('ฮ้า!','ย้า!'),aphai=('ฮึบ!','ย้า!'),hanu=('ฮ้าก!','ว้าก!'),lak=('ฮ้า!','ฮึ่บ!'),sida=('ฮ้า!','ย้า!'),phip=('ฮึ่ม!','ฮ้า!'),rama=('ฮ้า!','ฮึ่ม!'),inda=('ย้าก!','ฮ้า!'),thot=('ฮึ่ม!','โฮก!'))[w]
            for j,t,e in(('a',G[0],'explosive short battle shout, exerting full strength'),('b',G[1],'short fierce grunt of effort while striking'),('h','โอ๊ย!','sudden sharp pain, gasping'),('k','อ๊ากกก!','agonized dying scream, fading out')): J.append((f'o2/{w}_{j}.wav',f'({e})'+t,w,None))
    P=lambda k:1 if S[k][0]=='nar' else 0
    for k in sorted(S,key=P): w,t=S[k]; J.append((f'st2/{k}.wav',f'({"slow dramatic cinematic narration, heavy with feeling" if w=="nar" else E_[EM[k]]})'+cl(t),w,t))
    return J
if __name__=='__main__':
    assert all(k in EM for k in S if S[k][0]!='nar'),[k for k in S if S[k][0]!='nar' and k not in EM]
    from voxcpm import VoxCPM
    m=VoxCPM.from_pretrained('m',load_denoiser=False,optimize=False);SR=m.tts_model.sample_rate; os.makedirs('st2',exist_ok=True); os.makedirs('o2',exist_ok=True)
    for o,x,w,t in jobs():
        if os.path.exists(o): continue
        b=re.sub(r'^\([^)]*\)','',x); ex=max(1.0,len(re.sub(r'[ัิีึืฺุู็่้๊๋์ํ๎ ]','',b))*.09); mx=1.9 if w and t is None else ex*2.3+1.5; best=None; t0=time.time()
        for k in range(3):
            torch.manual_seed(k*17+len(b)); a=m.generate(text=x,reference_wav_path=f'o2/_{w}.wav' if w else None,cfg_value=2.4,inference_timesteps=10,max_len=int(mx*14)); d=len(a)/SR; e=abs(d-ex)/ex
            if best is None or e<best[0]: best=(e,a,d)
            if ex*.5<d<ex*1.9: break
        sf.write(o,best[1],SR); print(o,round(best[2],2),round(ex,2),round(time.time()-t0),flush=True)
    print('DONE',flush=True)
