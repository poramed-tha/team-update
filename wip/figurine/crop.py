import sys;sys.path.insert(0,'../rm')
src=open('../rm/up.py').read().split("R=cv2.imread")[0];exec(src)
T=cv2.imread('../rm/tsheet.png');L=cv2.imread('../rm/lsheet.png')
for n,I,(x0,y0,x1,y1) in(('roar',T,(686,508,794,602)),('calm',T,(566,508,674,602)),('smirk',T,(930,508,1038,602)),('fr',T,(626,196,684,272)),('sd',T,(1056,200,1112,275))):
    u=up(I[y0:y1,x0:x1]);cv2.imwrite(f'../nf/{n}.png',u)
