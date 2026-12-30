src=open('../rm/up.py').read().split("R=cv2.imread")[0];exec(src)
k=1.298;D={'rama':('',0,0,[(381,513,74),(465,513,74),(549,513,74)],[0,0,1,1,2,0]),'hanu':('h',1288,0,[(1717,342,82),(1829,342,82),(1942,342,82)],[2,2,1,1,0,2]),'thot':('t',0,725,[(441+93.4*(i%4),1120+94*(i//4),61) for i in range(8)],[0,6,1,5,2,3]),'lak':('l',1288,725,[(1664+81*(i%3),1099+97*(i//3),62) for i in range(6)],[0,1,2,3,4,5])}
B={'rama':(0,60,600,622),'hanu':(0,40,520,539),'thot':(0,20,520,539),'lak':(0,0,480,498)}
for h,(s,ox,oy,P,ix) in D.items():
    I=cv2.imread(f'../rm/{s}sheet.png');L=[]
    for x,y,w in P:
        x0,y0=int((x-ox)*k),int((y-oy)*k);w_=int(w*k);u=up(I[y0:y0+int(w_*249/220),x0:x0+w_]);L.append(cv2.resize(u,(220,249),interpolation=cv2.INTER_AREA))
    o=np.vstack([np.hstack([L[i] for i in ix[:3]]),np.hstack([L[i] for i in ix[3:]])]);cv2.imwrite(f'../gt/art/{h}2_face.webp',o,[cv2.IMWRITE_WEBP_QUALITY,88]);cv2.imwrite(f'../f_{h}.jpg',o)
    x,y,w,H=B[h];cv2.imwrite(f'../gt/art/{h}2_big.webp',cv2.resize(I[y:y+H,x:x+w],(856,888),interpolation=cv2.INTER_LANCZOS4),[cv2.IMWRITE_WEBP_QUALITY,88])
cv2.imwrite('../c.jpg',np.vstack([np.hstack([cv2.imread(f'../f_{h}.jpg') for h in('rama','hanu')]),np.hstack([cv2.imread(f'../f_{h}.jpg') for h in('thot','lak')])]))
