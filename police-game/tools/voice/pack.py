"""ตัดเงียบ ปรับความดัง รวมเป็นไฟล์เดียวต่อเสียง: pack.py lines.json VOICEDIR OUTDIR"""
import sys,json,os,hashlib,subprocess,numpy as np,soundfile as sf
L=json.load(open(sys.argv[1]));V=sys.argv[2];O=sys.argv[3];os.makedirs(O,exist_ok=True)
key=lambda v,t:hashlib.sha1((v+'|'+t).encode()).hexdigest()[:10]
by={}; miss=0
for x in L: by.setdefault(x['v'],[]).append(x)
idx={}; SR=24000
def clean(f):
    a,sr=sf.read(f); a=a if a.ndim==1 else a.mean(1); a=a[::2] if sr==48000 and False else a
    if sr!=SR: a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],stdout=subprocess.PIPE,check=True).stdout,np.float32).copy()
    w=int(SR*.02); e=np.sqrt(np.convolve(a*a,np.ones(w)/w,'same')); th=max(e.max()*.045,.004); i=np.where(e>th)[0]; a=a[max(0,i[0]-int(.05*SR)):i[-1]+int(.12*SR)]
    # หุบความเงียบกลางประโยคที่ยาวเกิน 0.45 วิ
    e=np.sqrt(np.convolve(a*a,np.ones(w)/w,'same'))>th; out=[]; s=0; q=None
    for k in range(0,len(a),w):
        if not e[k:k+w].any(): q=k if q is None else q
        else:
            if q is not None and k-q>int(.45*SR): out.append(a[s:q+int(.2*SR)]); s=k-int(.1*SR)
            q=None
    out.append(a[s:]); a=np.concatenate(out); rms=np.sqrt(np.mean(a[np.abs(a)>.01]**2)); a=a*(.14/max(rms,1e-4)); a=np.tanh(a*1.05)/1.02
    n=int(.012*SR); a[:n]*=np.linspace(0,1,n); a[-n:]*=np.linspace(1,0,n); return a
for n,(v,X) in enumerate(by.items()):
    P=[np.zeros(int(.2*SR))];t=.2;l={}
    for x in X:
        f=f'{V}/{key(v,x["t"])}.wav'
        if not os.path.exists(f): miss+=1; continue
        a=clean(f); l[x['t']]=[round(t,3),round(len(a)/SR,3)]; P+=[a,np.zeros(int(.25*SR))]; t+=len(a)/SR+.25
    if not l: continue
    fn=f'v{n:02d}.mp3'; r=subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','48k',f'{O}/{fn}'],input=np.concatenate(P).astype(np.float32).tobytes(),check=True); idx[v]={'f':fn,'l':l}
json.dump(idx,open(f'{O}/index.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(idx),'เสียง',sum(len(b['l']) for b in idx.values()),'บรรทัด ขาด',miss,'รวม',round(sum(os.path.getsize(f'{O}/{f}') for f in os.listdir(O))/1e6,2),'MB')
