import re
s=open('../rm/face5.py').read();i=s.index('D=dict(');j=s.index('def up(')
P=lambda xs,ys:[(x,y) for y in ys for x in xs]
D=dict(ruesi=(P((526,637,747),(490,609)),100,(20,60,440,456)),ngo=(P((457,574,690),(509,617)),95,(30,0,400,415)),chang=(P((514,610,706),(497,614)),86,(30,40,340,353)),suea=(P((497,598,698),(506,619)),90,(60,0,380,394)))
# เรียงใหม่: 0 ปกติ 1 มุ่งมั่น 2 โกรธ 3 ตกใจ 4 ยิ้ม 5 จริงจัง
O_=dict(ruesi=(0,3,2,2,1,3),chang=(2,4,4,3,0,4),suea=(0,2,1,3,4,5),narai=(0,2,3,3,1,4),sukrip=(0,3,2,4,1,3),ngo=(0,2,4,3,1,5))
D['narai']=(P((523.5,631,738),(510.5,623)),90,(120,95,370,384));D['sukrip']=(P((488.5,597,705),(511.5,626)),96,(95,60,330,342))
for h in D:D[h]=([D[h][0][q] for q in O_[h]],*D[h][1:])
if __name__=='__main__':
    src=s[i:].replace(s[i:j],'').replace("'../c.jpg',np.vstack([np.hstack(R[:2]),np.hstack(R[2:])])","'../c.jpg',np.vstack([np.hstack(R[q:q+2]) for q in(0,2,4)])");exec(open('../rm/face5.py').read()[:i]+src)
