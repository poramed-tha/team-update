# ภาพหน้าเลือกตัว + 6 อารมณ์ จากชีตชุดสอง
import cv2,numpy as np
U='/root/.claude/uploads/bccd8acb-6deb-579e-bcfc-9081d6a72029/';k=1671/850
D=dict(sida=('fc686199',[(238,226),(302,226),(360,226),(238,285),(302,285),(360,285)],50,(0,0,232,241)),phip=('cc6771e4',[(1111-850,238),(1166-850,238),(1219-850,238),(1111-850,299),(1166-850,299),(1219-850,299)],48,(8,0,236,245)),
 phaen=('3d04d2d7',[(222,882-640),(278,882-640),(334,882-640),(222,944-640),(278,944-640),(334,944-640)],50,(0,0,210,218)),wan=('d89ddcf0',[(1093-850,880-640),(1152-850,880-640),(1210-850,880-640),(1093-850,943-640),(1152-850,943-640),(1210-850,943-640)],50,(0,0,232,241)))
def up(I,w,h):J=cv2.resize(I,(w,h),interpolation=cv2.INTER_LANCZOS4);return np.clip(J*1.35-cv2.GaussianBlur(J,(0,0),2.)*.35,0,255).astype(np.uint8)
R=[]
for h,(f,P,w,B) in D.items():
    I=cv2.imread(U+f+'-image.png').astype(np.float32);L=[]
    for x,y in P:
        cx=(x+w/2+(0 if h=='phip' else 5))*k;cy=(y+w/2-(0 if h=='phip' else 3))*k;H=(w-6)*k;W=H*220/249;L.append(up(I[int(cy-H/2):int(cy+H/2),int(cx-W/2):int(cx+W/2)],220,249))
    o=np.vstack([np.hstack(L[:3]),np.hstack(L[3:])]);cv2.imwrite(f'../gt/art/{h}2_face.webp',o,[cv2.IMWRITE_WEBP_QUALITY,88]);x,y,W,H=[int(q*k) for q in B];b=up(I[y:y+H,x:x+W],856,888);cv2.imwrite(f'../gt/art/{h}2_big.webp',b,[cv2.IMWRITE_WEBP_QUALITY,88]);R.append(np.hstack([o,cv2.resize(b,(480,498))]))
cv2.imwrite('../c.jpg',np.vstack([np.hstack(R[:2]),np.hstack(R[2:])]))
