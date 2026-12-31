# เพิ่มเสียงชุดใหม่ต่อท้าย voices.js / vo/taunt.js (รันซ้ำได้)
import os,re,json
s=open('npack3.py').read();exec(s[:s.index("import glob")] if 0 else "import glob,os,subprocess,numpy as np,base64,re,json,sys,soundfile as sf\n"+s[s.index("def enc"):s.index("D='gt/js/'")])
A={'gt/js/voices.js':[], 'gt/js/vo/taunt.js':[]}
for f in sorted(glob.glob('vox/r8/*.wav')):
    k=os.path.basename(f)[:-4];j=k.split('_')[-1];v=k[:2]=='v_'
    g=(.2 if j in('2','k') else .185 if j in 'ab01h' else .155) if v else .165
    A['gt/js/voices.js' if v else 'gt/js/vo/taunt.js'].append((k,enc(f,g)))
for p,L in A.items():
    t=open(p).read().rstrip()
    for k,_ in L:t=re.sub(r",\n"+k+r":'[^']*'",'',t)
    assert t.endswith('});');t=t[:-3]+''.join(f",\n{k}:'{b}'" for k,b in L)+'});\n';open(p,'w').write(t);print(p,len(L),len(t)//1024,'KB')
