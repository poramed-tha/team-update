"""พากย์เสียงทุกบรรทัดด้วย VoxCPM2 (Apache-2.0) ผ่าน llama-server: ออกแบบเสียงใหม่จากคำบรรยาย 1 ครั้งต่อตัว แล้วใช้เสียงนั้นเป็นต้นแบบของทุกบรรทัด (ไม่ได้โคลนเสียงคนจริง)
ใช้: synth.py lines.json cast.json OUTDIR [http://127.0.0.1:9931]"""
import sys,json,os,hashlib,base64,urllib.request,re,io,wave
from pythainlp.tokenize import word_tokenize
L=json.load(open(sys.argv[1]));C=json.load(open(sys.argv[2]));O=sys.argv[3];U=(sys.argv[4:] or ['http://127.0.0.1:9931'])[0]+'/tts';os.makedirs(O,exist_ok=True)
EMO={'calm':'','shout':'(shouting loudly, urgent)','loud':'(loud, surprised)','run':'(out of breath while running, hurried)','tired':'(exhausted, panting)','plead':'(pleading, giving up)','angry':'(angry, threatening)','quiet':'(low voice, secretive)','urgent':'(serious, urgent)'}
def norm(t):
    o=[]
    for w in word_tokenize(t):
        if w.strip()=='ๆ' : 
            k=next((x for x in reversed(o) if x.strip()),''); o.append(k)
        elif w.endswith('ๆ'): o+= [w[:-1].strip()]*2
        else: o.append(w)
    return re.sub(r'\s+',' ',''.join(o)).strip()
def tts(t,seed,ref=None):
    b={'input':t,'seed':seed,'n_predict':90,'flow_steps':4 if ref else 0}
    if ref: b['speaker_ref_b64']=ref
    r=urllib.request.Request(U,json.dumps(b).encode(),{'Content-Type':'application/json'}); return urllib.request.build_opener(urllib.request.ProxyHandler({})).open(r,timeout=300).read()
def put(f,d): # เขียนเมื่อได้เสียงครบแล้วเท่านั้น ไม่ทิ้งไฟล์ว่าง
    open(f+'.part','wb').write(d); os.replace(f+'.part',f)
def head(f,sec=2.6): # ต้นแบบ 3 วินาทีพอให้เสียงคงเดิมและเร็วขึ้น
    w=wave.open(f); p=w.getparams(); d=w.readframes(int(sec*p.framerate)); o=io.BytesIO(); q=wave.open(o,'wb'); q.setparams(p); q.writeframes(d); q.close(); return base64.b64encode(o.getvalue()).decode()
key=lambda v,t:hashlib.sha1((v+'|'+t).encode()).hexdigest()[:10]
REF='สวัสดีครับ วันนี้อากาศดีนะ เดี๋ยวเราแวะไปดูที่ตลาดกันหน่อย แล้วค่อยกลับบ้านด้วยกัน'
if __name__=='__main__':
    for v in C:
        f=f'{O}/ref_{key(v,"ref")}.wav'
        if not os.path.exists(f): put(f,tts(f'({C[v]})'+(REF.replace('ครับ','ค่ะ') if re.search('woman|girl',C[v]) else REF),11)); print('ref',v,flush=True)
    n=0
    for x in L:
        f=f'{O}/{key(x["v"],x["t"])}.wav'; n+=1
        if os.path.exists(f): continue
        ref=head(f'{O}/ref_{key(x["v"],"ref")}.wav')
        put(f,tts(EMO[x['e']]+norm(x['t']),5,ref)); print(n,x['v'],x['t'],flush=True)
