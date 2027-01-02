"""ถอดเสียงทุกบรรทัดเทียบบท: check.py lines.json VOICEDIR out.json i/n  (คะแนน = สัดส่วนพยัญชนะ/สระที่ตรงลำดับ)"""
import sys,json,os,re,hashlib,difflib
sys.argv[0]='x'; L=json.load(open(sys.argv[1]));V=sys.argv[2];O=sys.argv[3];i,n=map(int,sys.argv[4].split('/'))
import asr
key=lambda v,t:hashlib.sha1((v+'|'+t).encode()).hexdigest()[:10]
sys.path.insert(0,'/home/user/team-update/police-game/tools/voice')
R=json.load(open(O)) if os.path.exists(O) else {}
T=str.maketrans({'ณ':'น','ญ':'ย','ศ':'ส','ษ':'ส','ฆ':'ค','ฎ':'ด','ฏ':'ต','ฐ':'ถ','ฑ':'ท','ฒ':'ท','ธ':'ท','ภ':'พ','ฬ':'ล','ใ':'ไ','ซ':'ส'})
def nz(s):
    s=re.sub(r'(\S+?)\s*ๆ',r'\1\1',s); return re.sub(r'[^ก-ฮะ-ูเ-ไ]','',s.translate(T))
for x in L[i::n]:
    k=key(x['v'],x['t']); f=f'{V}/{k}.wav'
    if not os.path.exists(f): continue
    sg=f'{os.path.getmtime(f):.0f}'
    if k in R and R[k][3]==sg: continue
    h=asr.hear(f); a,b=nz(x['t']),nz(h); m=sum(q.size for q in difflib.SequenceMatcher(None,a,b,False).get_matching_blocks()); c=m/max(1,len(a)); ex=len(b)/max(1,len(a))
    R[k]=[round(c,2),round(ex,2),h,sg,x['v'],x['t'],os.path.getsize(f)/96000]; json.dump(R,open(O,'w'),ensure_ascii=False)
