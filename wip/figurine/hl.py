# ไลบรารีปั้นร่วม: ดึงฟังก์ชันจาก hbody/hhead โดยไม่สร้างชิ้นของหนุมาน (ตัวแปรกลางแก้ได้จากสคริปต์ของแต่ละตัว)
import ast
from bf import *
from skimage.measure import marching_cubes
from scipy.interpolate import CubicSpline
import hashlib,os,sys,subprocess,json
A3=lambda *p:np.array(p,float)
_W={'allh','LAY','PETS','sk0','skm','skb','J','mir','S_','E_','H_','L_','K_','F_','T_','du','dw','skin','fd','fs','FT','TO','FUR','PINK','GOLD','GDK','GHI','RED','RDK','CRM','CDK','mx','NB','P','bone','bz','wb','sk','RIM','FBG','KH','HD0','M_','U_','mt','ab','smax','MT','MW','MH','mh','_t','_x','MP','JP','CR','LIFT','HB','JB','LN','LF','GN','GF','NBH','Q','bb','WH','SHD','PK','RP','LINE','LIP','GEMC','GZ'}
def _load(fn):
    t=ast.parse(open('../rm/'+fn).read());o=[]
    for n in t.body:
        if isinstance(n,ast.FunctionDef):o.append(n)
        elif isinstance(n,ast.For) and 'J[k + ' in ast.unparse(n):o.append(n)
        elif isinstance(n,ast.Assign):
            m=set()
            for g in n.targets:
                for e in ast.walk(g):
                    if isinstance(e,ast.Name):m.add(e.id)
            if m and m<=_W:o.append(n)
    exec(compile(ast.Module(o,[]),fn,'exec'),globals())
_load('hbody.py');_load('hhead.py')
def meshes(MS,cut,fn): # ปั้นหลายชิ้นขนานกัน เก็บผลไว้ถ้ารูปทรงไม่เปลี่ยน | MS: ชื่อ→(sdf เมตร, lo, hi, step, n)
    s=open(fn).read();s=s[:s.index(cut)]+open('../rm/human.py').read().split('#CUT')[0]+''.join(open('../rm/%s.py'%m).read().split('#CUT')[0] for m in('fem','male','kit6') if m in s);tag=os.path.basename(fn)[:-3];h=lambda i:'../rm/_g_%s_%s_%s.npz'%(tag,i,hashlib.md5(s.encode()).hexdigest()[:10])
    if 'HP' in os.environ:
        for i in os.environ['HP'].split(','):
            f,a,b,st,n=MS[i];V,F=mesh(f,a,b,st,n);np.savez(h(i),V=V,F=F)
        sys.exit()
    T=[i for i in MS if not os.path.exists(h(i))];G=[T[i::4] for i in range(4)];p=[subprocess.Popen([sys.executable,fn],env=dict(os.environ,HP=','.join(g),OPENBLAS_NUM_THREADS='1',OMP_NUM_THREADS='1')) for g in G if g]
    for q in p:q.wait()
    return {i:(lambda z:(z['V'],z['F']))(np.load(h(i))) for i in MS}
