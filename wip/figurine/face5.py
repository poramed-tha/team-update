# ภาพหน้าเลือกตัว + 6 อารมณ์ จากชีตชุดสาม
import cv2,numpy as np,sys
D=dict(krai=([(490,507),(600,507),(710,507),(490,610),(600,610),(710,610)],97,(95,100,360,373)),aphai=([(439,507),(543,507),(647,507),(439,619),(543,619),(647,619)],92,(5,80,405,420)),
 sud=([(544,509),(640,509),(736,509),(544,616),(640,616),(736,616)],86,(95,80,340,353)),inda=([(494,511),(603,511),(708,511),(494,626),(603,626),(603,626)],90,(5,50,420,440)))
def up(I,w,h):J=cv2.resize(I,(w,h),interpolation=cv2.INTER_LANCZOS4);return np.clip(J*1.35-cv2.GaussianBlur(J,(0,0),2.)*.35,0,255).astype(np.uint8)
R=[]
for h,(P,w,B) in D.items():
    I=cv2.imread(f'../ref/{h}.png').astype(np.float32);H=w-14;W=H*220/249;L=[up(I[int(y-H/2):int(y+H/2),int(x-W/2):int(x+W/2)],220,249) for x,y in P]
    o=np.vstack([np.hstack(L[:3]),np.hstack(L[3:])]);cv2.imwrite(f'../gt/art/{h}2_face.webp',o,[cv2.IMWRITE_WEBP_QUALITY,88]);x,y,W,H=B;b=up(I[y:y+H,x:x+W],856,888);cv2.imwrite(f'../gt/art/{h}2_big.webp',b,[cv2.IMWRITE_WEBP_QUALITY,88]);R.append(np.hstack([o,cv2.resize(b,(480,498))]))
cv2.imwrite('../c.jpg',np.vstack([np.hstack(R[:2]),np.hstack(R[2:])]))
