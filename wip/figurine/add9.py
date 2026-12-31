import glob,os,subprocess,numpy as np,base64,re,json,sys,soundfile as sf
s=open('npack3.py').read();exec(s[s.index("def enc"):s.index("D='gt/js/'")])
for f in sorted(glob.glob('vox/r9/*.wav')):
    k=os.path.basename(f)[:-4];j=k[-1];g=(.2 if j=='2' else .185 if j in '01' else .155) if k[:2]=='v_' else .165 if k[:2]=='r_' else .15
    p='gt/js/'+('voices.js' if k[:2]=='v_' else 'vo/end.js' if k[0]=='e' else 'vo/taunt.js');t=open(p).read();t,n=re.subn(r"(?<![\w])"+k+r":'[^']*'",lambda m:f"{k}:'{enc(f,g)}'",t);assert n==1,(k,n);open(p,'w').write(t)
print(len(glob.glob('vox/r9/*.wav')))
R=[("ซมพลาอยู่นี่ ก้าวเข้าป่าแล้วอย่าหวังออก!","ซมพลาอยู่นี่ เข้าป่ามาแล้ว อย่าคิดหนีออกไป!"),("แพ้วันนี้ เพื่อรู้ในวันหน้า จำไว้เถิด","แพ้วันนี้ เพื่อรู้ในวันข้างหน้า จำเอาไว้เถิด"),("เสียงปี่ครั้งนี้ ข้าขอเป่าเพื่อขอโทษ","ข้าเสียใจ ขอเล่นเพลงนี้ให้เจ้า"),("ทศกัณฐ์ ข้ามาทวงแค้นให้พลวานร!","เจ้ายักษ์ ข้ามาแก้แค้นให้ลิงทุกตัว!"),("น้าสุครีพ มาลองแรงกันหน่อย!","มาเลยน้า มาวัดแรงกันหน่อย!"),("'อวตารของเรา เจ้าเหนื่อยไหม'","'ร่างอวตารของเรา เจ้าเหนื่อยไหม'")]
t=open('gt/js/data.js').read();m=re.search("คุกเข่าลง เจ้ามดปลวก[^']*",t).group();R.append((m,"คุกเข่าลง เจ้ามดตัวน้อย!"))
for a,b in R:assert t.count(a)==1,(a,t.count(a));t=t.replace(a,b)
open('gt/js/data.js','w').write(t)
