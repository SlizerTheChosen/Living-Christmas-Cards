# window frost: ice ferns grow in from the edges and stop where they meet another one. R = when ice arrives, G = crystal detail
import numpy as np,cv2,math
W,H=768,1024;rng=np.random.default_rng(23);occ=np.zeros((H+80,W+80),np.int32);S=[]
def grow(x,y,a,L,w,t,d,me,bend):
    st=[9,7,5][d];n=int(L/st);out=[]
    for i in range(n):
        q=i/n;a+=bend+rng.normal(0,.015);nx,ny=x+st*math.cos(a),y+st*math.sin(a);X,Y=int(nx+40),int(ny+40)
        if not(0<=X<W+80 and 0<=Y<H+80): break
        o=occ[Y,X]
        if o and o!=me: break
        S.append((t+i*st,x,y,nx,ny,w*(1-q*.7),d));x,y=nx,ny;out.append((x,y,a,q,t+i*st))
    return out
def fern(x,y,a,L,me):
    b0=len(S);tr=grow(x,y,a,L,4.0,rng.uniform(0,60),0,me,rng.normal(0,.010));kids=[]
    if len(tr)<5:
        del S[b0:];mark[0]=len(S);occ[int(min(max(y,0),H-1))+40,int(min(max(x,0),W-1))+40]=me;return
    for i,(x,y,a,q,t) in enumerate(tr[1:]):
        for s in (1,-1):
            l=min(150,L*.36)*(1-q)**.75*rng.uniform(.7,1.1)+10;kids.append((grow(x,y,a+s*rng.normal(1.0,.05),l,2.5,t,1,me,-s*.006),l))
    for tr2,l in kids:
        for i,(x,y,a,q,t) in enumerate(tr2):
            for s in (1,-1): grow(x,y,a+s*1.0,(l*.30*(1-q)+4)*rng.uniform(.6,1.1),1.3,t,2,me,0)
    m=np.zeros_like(occ,np.uint8)
    for t,x,y,X,Y,w,d in S[mark[0]:]: cv2.line(m,(int(x+40),int(y+40)),(int(X+40),int(Y+40)),1,5)
    occ[(m>0)&(occ==0)]=me;mark[0]=len(S)
mark=[0];me=1
seeds=[]
for i in range(26):
    p=((i+rng.uniform(.2,.8))/26)*2*(W+H)
    s=(p,-8) if p<W else (W+8,p-W) if p<W+H else (2*W+H-p,H+8) if p<2*W+H else (-8,2*(W+H)-p);seeds.append(s)
rng.shuffle(seeds)
for s in seeds: fern(s[0],s[1],math.atan2(H*rng.uniform(.3,.7)-s[1],W*rng.uniform(.3,.7)-s[0])+rng.normal(0,.2),rng.uniform(380,720),me);me+=1
for i in range(160):
    free=np.argwhere(cv2.distanceTransform((occ[40:-40,40:-40]==0).astype(np.uint8),cv2.DIST_L2,5)>9)
    if len(free)<40: break
    y,x=free[rng.integers(len(free))];b=len(S);fern(float(x),float(y),rng.uniform(0,6.28),rng.uniform(70,190),me);me+=1
    e=min(H,W)*.5;edge=min(x,W-x,y,H-y);S[b:]=[(q[0]+edge*1.15+40,)+q[1:] for q in S[b:]]
print(len(S),me);SC=2;T=np.full((H,W),2e3,np.float32);D=np.zeros((H*SC,W*SC),np.uint8);S.sort(key=lambda q:-q[0])
for t,x,y,X,Y,w,d in S:
    p=lambda u,v:(int(u*SC*16),int(v*SC*16));cv2.line(D,p(x,y),p(X,Y),int([255,215,170][d]),max(1,int(round(w*SC*.62))),cv2.LINE_AA,4);cv2.line(T,(int(x),int(y)),(int(X),int(Y)),float(t),max(1,int(w*.6)))
D=cv2.resize(D,(W,H),interpolation=cv2.INTER_AREA)/255.
for _ in range(60): T=np.minimum(T,cv2.erode(T,np.ones((3,3)))+5)
T=T-T.min();R=np.clip(T/np.percentile(T,99.6),0,1).astype(np.float32);R=cv2.GaussianBlur(R,(0,0),1)
G=np.clip(D*.9+cv2.GaussianBlur(D.astype(np.float32),(0,0),3)*.35,0,1)
cv2.imwrite('app/assets/jack/frost.webp',np.dstack([np.zeros_like(R),G*255,R*255]).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,101])
half=np.clip((.55-R)*9,0,1);cv2.imwrite('look.jpg',np.hstack([G*255,R*255,half*(.35+.65*G)*255]).astype(np.uint8))
