# o2/st2 → js/voices.js, js/vo/*.js : คงไดนามิกตามอารมณ์
import glob,os,subprocess,numpy as np,base64,re,json,sys,soundfile as sf
from collections import defaultdict
sys.path.insert(0,'vox'); os.chdir('vox'); src=open('regen.py').read(); ns={}
exec(src[src.index("M='''"):src.index("cl=lambda")],ns); EM=ns['EM']; os.chdir('..')
S=json.load(open('vox/story.json')); Q=dict(m=.115,s=.115,g=.12,t=.13,c=.14,h=.125,f=.13,i=.14,a=.2,b=.165,d=.175,e=.18,l=.18,p=.18,w=.165)
def enc(f,g):
    a,r=sf.read(f,dtype='float32'); a=a if a.ndim==1 else a.mean(1)
    n=r//100;e=np.array([np.sqrt((a[i:i+n]**2).mean()) for i in range(0,len(a)-n,n)]);k=np.where(e>max(.004,e.max()*.035))[0];a=a[max(0,k[0]*n-n*2):k[-1]*n+n*14].copy()
    v=np.sqrt((a[np.abs(a)>.02]**2).mean());a=a*g/v;p=np.abs(a).max()
    a=np.where(np.abs(a)>.7,np.sign(a)*(.7+.27*np.tanh((np.abs(a)-.7)/.27)),a);m=n*6;a[-m:]*=np.linspace(1,0,m);a[:n]*=np.linspace(0,1,n)
    return base64.b64encode(subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(r),'-ac','1','-i','-','-ar','24000','-b:a','48k','-map_metadata','-1','-f','mp3','-'],input=a.astype(np.float32).tobytes(),capture_output=True,check=True).stdout).decode()
D='gt/js/'; o=[]
for f in sorted(glob.glob('vox/o3/*.wav')):
    nm=os.path.basename(f)[:-4]
    if nm[0]=='_': continue
    j=nm.split('_')[1]; o.append(f"v_{nm}:'{enc(f,.2 if j in('2','k') or nm[:3]=='ann' else .185 if j in 'ab01h' else .155)}'")
open(D+'voices.js','w').write('// เสียงพูดไทยของตัวละคร (สังเคราะห์ด้วย VoxCPM2 กำกับอารมณ์รายประโยค)\nSnd.data({'+',\n'.join(o)+'});\n'); print(len(o))
G=defaultdict(list)
for k in sorted(S):
    f=f'vox/st3/{k}.wav'
    if not os.path.exists(f): print('ขาด',k); continue
    g='taunt' if k[:2] in('t_','r_') else 'end' if k[0]=='e' else re.match(r's\d+',k)[0]; G[g].append(f"{k}:'{enc(f,Q.get(EM.get(k),.15))}'")
for g,l in G.items(): open(D+'vo/'+g+'.js','w').write('Snd.data({'+',\n'.join(l)+'});\n')
print({g:len(l) for g,l in G.items()},sum(map(len,G.values())),'of',len(S))
