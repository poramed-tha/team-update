# เพลงและเสียงประกอบสังเคราะห์เองทั้งหมด 120 bpm: python3 music.py out.wav
import numpy as np, sys, wave
SR=44100; CUT=[0,3,8.5,13,17,21,26.5,30.5,34.5,38.5,41,45]; D=45.0
L=np.zeros(int(SR*(D+1))); R=L.copy(); rng=np.random.default_rng(4)
def add(t,x,g=1,p=0):
    i=int(t*SR)
    if i<0 or i>=len(L): return
    x=x[:len(L)-i]; L[i:i+len(x)]+=x*g*(1-max(0,p)); R[i:i+len(x)]+=x*g*(1+min(0,p))
T=lambda d:np.arange(int(d*SR))/SR
f=lambda m:440*2**((m-69)/12)
def lp(x,k): return np.convolve(x,np.hanning(k)/np.hanning(k).sum(),'same')
def kick():
    t=T(.3); return np.sin(2*np.pi*(48*t+9*(1-np.exp(-t*32))))*np.exp(-t*13)
def clap():
    t=T(.2); n=rng.normal(size=len(t)); n-=lp(n,24); return n*np.exp(-t*26)*.5
def hat(d=.05):
    t=T(.12); n=rng.normal(size=len(t)); return np.diff(n,prepend=0)*np.exp(-t/d)*.3
def ep(m,d):
    t=T(d); w=2*np.pi*f(m)*t; return np.sin(w+1.3*np.exp(-t*5)*np.sin(w*2)+.4*np.exp(-t*18)*np.sin(w*7))*np.exp(-t*2.2)*np.minimum(1,t*300)*np.minimum(1,(d-t)*60)
def bass(m,d):
    t=T(d); w=2*np.pi*f(m)*t; return np.tanh(1.6*np.sin(w)+.5*np.sin(2*w)*np.exp(-t*9))*np.minimum(1,t*200)*np.minimum(1,(d-t)*50)
def bell(m,d=.7):
    t=T(d); w=2*np.pi*f(m)*t; return (np.sin(w)+.35*np.sin(2*w)+.2*np.sin(4.01*w)*np.exp(-t*12))*np.exp(-t*6)*np.minimum(1,t*500)
CH=[([65,69,72,76],41),([67,71,74,77],43),([64,67,71,74],40),([69,72,76,79],45)]
MEL=[[84,0,83,79,0,76,79,0],[83,0,79,81,0,83,86,0],[79,0,76,79,0,83,79,76],[81,0,84,0,88,0,86,84]]
for b in range(int(D*2)):          # จังหวะ
    t=b*.5; intro=t<3; last=t>=43.5
    if last: break
    if not intro:
        add(t,kick(),.8)
        if b%2: add(t,clap(),.55)
        for k in range(4): add(t+k*.125,hat(.05 if k==2 else .02),[.25,.14,.4,.14][k],.3)
    elif b%2==0: add(t,kick(),.5)
for q in range(int(D/2)+1):        # คอร์ดและทำนอง
    t=q*2.0; c,bs=CH[q%4]
    if t>=43.5: break
    for h in ([0,.75,1.5] if t>=2 else [0]):
        for i,m in enumerate(c): add(t+h,ep(m,.65 if t>=2 else 1.9),.085,(i-1.5)*.35)
    if t>=2:
        for h,o in [(0,0),(.375,0),(.75,12),(1,0),(1.375,7),(1.75,12)]: add(t+h,bass(bs+o-0,.22),.24)
        if t>=4:
            for i,m in enumerate(MEL[q%4]):
                if m: add(t+i*.25,bell(m-(0 if (q//4)%2 else 12)),.13,.25*(-1)**i)
for m in [53,60,65,69,72,76,79]: add(43.5,ep(m,1.4),.13)
add(43.5,kick(),.8)
def whoosh(d=.55):
    t=T(d); n=lp(rng.normal(size=len(t)),14); return n*np.sin(np.pi*t/d)**2*2.2
def snip():
    x=np.zeros(int(.2*SR))
    for o in (0,.07): t=T(.06); i=int(o*SR); x[i:i+len(t)]+=(rng.normal(size=len(t))*.4+np.sin(2*np.pi*4200*t))*np.exp(-t*80)
    return x
def thud(): t=T(.16); return np.sin(2*np.pi*(120*t-160*t*t))*np.exp(-t*26)+.3*lp(rng.normal(size=len(t)),6)*np.exp(-t*50)
def blip(m): t=T(.09); return np.sin(2*np.pi*f(m)*t*(1+t*3))*np.exp(-t*32)
def win(t):
    for i,m in enumerate([84,88,91,96]): add(t+i*.06,bell(m,.6),.16)
for c in CUT[1:-1]: add(c-.1,whoosh(),.42)
for i in range(30): add(.1+i*.085,lp(rng.normal(size=2600),4)*np.exp(-np.arange(2600)/500),.12+.004*i,rng.uniform(-.7,.7))
for c in CUT[2:-2]: add(c+.8,blip(84),.22,.3); add(c+1.3,blip(88),.22,-.3)
win(3.5); win(8.5+2.9); win(21+4.5); win(34.5+1.7); win(30.5+3.05); win(41+1.5)
for i in range(9): add(21.45+i*.13+.5,blip(76+i),.13)
add(21+3.0,blip(60),.4); add(21+3.12,blip(55),.4)
for t in (26.5+2.2,): add(t,snip(),.55)
for t in (2,2.35,2.7,3.05): add(30.5+t,thud(),.75)
for i in range(8): add(41.7+i*.1,blip(79+i),.16)
x=np.stack([L,R],1)[:int(D*SR)]; e=int(.35*SR); x[-e:]*=np.linspace(1,0,e)[:,None]
x=np.tanh(x*1.15); x*=.89/abs(x).max()
w=wave.open(sys.argv[1],'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype('<i2').tobytes()); w.close()
