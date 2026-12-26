# frames.py <card>: embossed foil border, name plate and back. Same card stock for the whole deck, different ornament for each.
import numpy as np,cv2,cairocffi as C,math,sys,json
src=open('frame.py').read();exec(src.split("# ---------- front relief")[0].replace("WX0,WX1,WY0,WY1=128,1272,128,1650;R=118","WX0,WX1,WY0,WY1=128,1272,128,1650;R=118"))
c0=sys.argv[1];K={
'jack':dict(num='I',title='Jack Frost',tf='macondo-swash-caps-latin-400-normal.woff2',ts=150,ty=1850,sub='The First Frost of December',lac=(112,58,18),gold=(236,232,226),motif='frost'),
'santa':dict(num='XXIV',title='Santa Claus',tf='berkshire-swash-latin-400-normal.woff2',ts=146,ty=1852,sub='The Night Before Christmas',lac=(26,20,112),gold=(66,164,240),motif='holly')};exec(open('kits.py').read());K=K[c0]
K.setdefault('motif','none');rng=np.random.default_rng(len(K['title']));FD='../node_modules/@fontsource/'
import glob
font=lambda n:glob.glob(FD+'*/files/'+n)[0]
SC=font('im-fell-english-sc-latin-400-normal.woff2')
from fontTools.pens.basePen import BasePen
class CPen(BasePen):
    def __init__(s,g,c): super().__init__(g);s.c=c
    def _moveTo(s,p): s.c.move_to(*p)
    def _lineTo(s,p): s.c.line_to(*p)
    def _curveToOne(s,a,b,p): s.c.curve_to(*a,*b,*p)
    def _closePath(s): s.c.close_path()
def text(c,fn,s,x,y,size,track=0,center=True):
    f=TTFont(fn);gs=f.getGlyphSet();cm=f.getBestCmap();k=size/f['head'].unitsPerEm;adv=[gs[cm[ord(h)]].width*k+track for h in s]
    if center:x-=(sum(adv)-track)/2
    for h,a in zip(s,adv):
        c.new_path();c.save();c.translate(x,y);c.scale(k,-k);gs[cm[ord(h)]].draw(CPen(gs,c));c.restore();c.fill();x+=a
def taper(c,pts,w0,w1):
    n=len(pts)
    if n<2: return
    for i in range(n-1): c.set_line_width(w0+(w1-w0)*i/(n-1));c.move_to(*pts[i]);c.line_to(*pts[i+1]);c.stroke()
def frond(c,x,y,a,L,w,d=0):
    # a fern of ice: a gently bent stem with barbs that carry their own barbs
    n=max(2,int(L/ (15 if d==0 else 9)));px,py,aa=x,y,a;pts=[(x,y)]
    for i in range(n):
        aa+=.012*(1 if d%2==0 else -1)*(1 if L>100 else 0);px+=L/n*math.cos(aa);py+=L/n*math.sin(aa);pts.append((px,py));t=(i+1)/n
        if d<2 and i>0:
            for s in (1,-1): frond(c,px,py,aa+s*1.0,L*(.34 if d==0 else .42)*(1-t*.86)*(1 if d==0 else .8),w*.55,d+1)
    taper(c,pts,w,w*.35)
def flake(c,x,y,r,rot=0,w=6):
    for k in range(6):
        a=rot+k*math.pi/3;taper(c,[(x+r*t*math.cos(a),y+r*t*math.sin(a)) for t in np.linspace(0,1,14)],w,w*.6)
        for q,l in ((.42,.30),(.68,.24)):
            for s in (1,-1): bx,by=x+r*q*math.cos(a),y+r*q*math.sin(a);taper(c,[(bx+r*l*t*math.cos(a+s*1.05),by+r*l*t*math.sin(a+s*1.05)) for t in np.linspace(0,1,8)],w*.8,w*.5)
    berry(c,x,y,w*.9)
def holly(c,x,y,a,l,w):
    c.save();c.translate(x,y);c.rotate(a);c.move_to(0,0);n=4
    for s in (1,-1):
        P=[(l*(i+.0)/n,s*w*math.sin(math.pi*(i/n))*(1.25)) for i in range(n+1)]
        for i in range(n): 
            p,q=P[i],P[i+1];m=((p[0]+q[0])/2,(p[1]+q[1])/2-s*w*.32);c.curve_to(m[0],m[1],m[0],m[1],q[0],q[1])
        if s==1:
            pass
        c.line_to(l,0) if s==1 else None
        if s==1: c.line_to(0,0) if False else None
        c.move_to(0,0) if s==1 else None
    c.fill();c.set_operator(C.OPERATOR_CLEAR);c.set_line_width(max(2.2,w*.13));c.move_to(l*.10,0);c.line_to(l*.84,0);c.stroke();c.set_operator(C.OPERATOR_OVER);c.restore()
def sprig(c,x,y,a,s=1):
    holly(c,x,y,a+.62,46*s,15*s);holly(c,x,y,a-.62,46*s,15*s)
    for dx,dy in ((0,0),(11,7),(11,-7)): berry(c,x+s*(dx*math.cos(a)-dy*math.sin(a)),y+s*(dx*math.sin(a)+dy*math.cos(a)),7.2*s)
from motifs import around,corner_,draw
def run(c,L):
    if K['motif']=='frost':
        n=int(L//150);st=L/n
        for i in range(n):
            s=1 if i%2==0 else -1;frond(c,i*st,-s*20,s*.16,st*.98,6.5);
            if i%2==1: flake(c,i*st,s*4,17,.2*i,4)
    else:
        n=int(L//118);st=L/n;pts=[(x,9*math.sin(x/st*math.pi)) for x in np.linspace(0,L,int(L/3))];taper(c,pts,7,7)
        for i in range(n):
            x=(i+.5)*st;s=1 if i%2==0 else -1;sprig(c,x,s*9,0 if s>0 else math.pi)
            for q in (.0,.99): spiral(c,i*st+st*q*.0+4,-s*11,13,s*.4,1.2,s,5,3.5) if q==0 else None
def corner(c,big=1):
    if K['motif']=='frost':
        flake(c,30*big,30*big,56*big,.26,8*big)
        for a,l in ((-.32,150),(math.pi/2+.32,150)): frond(c,8,8,a,l*big*.72,7*big)
    else:
        for m in (0,1):
            c.save()
            if m: c.transform(C.Matrix(0,1,1,0,0,0))
            taper(c,curve((8,8),(40,-28),(88,-24),(92,14)),15,5);spiral(c,64,18,28,-1.2,1.3,1,8,5);holly(c,24,-10,-.42,58*big,17*big);c.restore()
        holly(c,16,16,math.pi/4,66*big,20*big)
        for x,y in ((6,6),(24,0),(0,24)): berry(c,x,y,12)
def common2(c,front):
    for off,lw in ((30,9),(47,3.5)): c.set_line_width(lw);c.rectangle(off,off,W-2*off,H-2*off);c.stroke()
    if front and 'el' in K: around(c,K)
    elif front:
        L=(WY1-WY0)-2*R-30
        for sx in (1,-1):
            for sy in (1,-1):
                c.save();c.translate(700+sx*(87-700),(WY0+WY1)/2);c.scale(sx,sy);c.rotate(math.pi/2);run(c,L/2);c.restore()
        L=(WX1-WX0)-2*R-30
        for sx in (1,-1): c.save();c.translate(700,87);c.scale(sx,1);c.translate(104,0);run(c,L/2-104);c.restore()
s,c=surf();common2(c,True)
for off,lw in ((-15,11),(-29,3)): c.set_line_width(lw);notch(c,WX0+off,WY0+off,WX1-off,WY1-off,R);c.stroke()
for (x,y,sx,sy) in ((WX0,WY0,1,1),(WX1,WY0,-1,1),(WX0,WY1,1,-1),(WX1,WY1,-1,-1)): corner_(c,K,1,x,y,sx,sy) if 'el' in K else (c.save(),c.translate(x,y),c.scale(sx,sy),corner(c),c.restore())
c.save();c.set_operator(C.OPERATOR_CLEAR);c.arc(700,92,84,0,7);c.fill();c.set_operator(C.OPERATOR_OVER);c.restore()
c.set_line_width(8);c.arc(700,92,66,0,7);c.stroke();c.set_line_width(3);c.arc(700,92,53,0,7);c.stroke()
for a in np.linspace(0,2*math.pi,28,endpoint=False): berry(c,700+77*math.cos(a),92+77*math.sin(a),4.2)
ns={1:86,4:41,5:36}.get(len(K['num']),62 if len(K['num'])<3 else 50);text(c,SC if len(K['num'])>1 else SC,K['num'],700,92+ns*.33,ns)
bx0,bx1,by0,by1=196,1204,1716,1896
for off,lw in ((0,9),(15,3)): c.set_line_width(lw);notch(c,bx0+off,by0+off,bx1-off,by1-off,34);c.stroke()
_f=TTFont(font(K['tf']));_w0=sum(_f.getGlyphSet()[_f.getBestCmap()[ord(h)]].width for h in K['title'])/_f['head'].unitsPerEm
if 'el' in K and _w0*K['ts']>860: K['ty']-=(K['ts']-860/_w0)*.28;K['ts']=860/_w0
text(c,font(K['tf']),K['title'],700,K['ty'],K['ts'],track=4)
for sx in (1,-1):
    c.save();c.translate(700+sx*(-560),1806);c.scale(sx,1)
    if 'el' in K: c.scale(sx,1);draw(c,K.get('side',K['ce']),0,0,52)
    elif K['motif']=='frost':
        flake(c,0,0,46,0,7);frond(c,0,34,1.75,62,6);frond(c,0,-34,-1.75,62,6)
    else: holly(c,0,0,math.pi/2+.35,82,22);holly(c,0,0,-math.pi/2-.35,82,22);[berry(c,x,y,11) for x,y in ((0,0),(-14,12),(-14,-12))]
    c.restore()
text(c,SC,K['sub'],700,1966,45,track=2.5);orn=arr(s)
s,c=surf();notch(c,WX0,WY0,WX1,WY1,R);c.fill();c.set_operator(C.OPERATOR_CLEAR);c.arc(700,92,86,0,7);c.fill();win=arr(s)
s,c=surf();common2(c,False)
for off,lw in ((78,9),(94,3)): c.set_line_width(lw);notch(c,off,off,W-off,H-off,96);c.stroke()
for (x,y,sx,sy) in ((78,78,1,1),(W-78,78,-1,1),(78,H-78,1,-1),(W-78,H-78,-1,-1)): corner_(c,K,.74,x,y,sx,sy) if 'el' in K else (c.save(),c.translate(x,y),c.scale(sx,sy),corner(c,.74),c.restore())
ob=arr(s);s,c=surf();notch(c,86,86,W-86,H-86,96);c.fill();pan=arr(s)
s,c=surf();rr=34
for (x,y,a) in ((rr,rr,math.pi),(W-rr,rr,1.5*math.pi),(W-rr,H-rr,0),(rr,H-rr,.5*math.pi)): c.arc(x,y,rr,a,a+math.pi/2)
c.close_path();c.fill();cardm=arr(s)
body=src.split("def pack(")[1].split("pack(orn,'front')")[0].split("s,c=surf();rr=34")[0];body="def pack("+body
body=body.replace("np.array([70,158,226],np.float32)","np.array(K['gold'],np.float32)").replace("np.array([34,44,16],np.float32)","np.array(K['lac'],np.float32)")
def noise(sg): n=cv2.GaussianBlur(rng.standard_normal((H,W)).astype(np.float32),(0,0),sg);return n/n.std()
edge=np.minimum(np.minimum(np.arange(W)[None],W-1-np.arange(W)[None]),np.minimum(np.arange(H)[:,None],H-1-np.arange(H)[:,None])).astype(np.float32)
out=f'app/assets/{c0}';_w=cv2.imwrite
class CV:  # same painter, saved as webp for the site
    def __getattr__(s,k): return getattr(_cv,k)
    def imwrite(s,p,i,q=None): return _w(f"{out}/{p.replace('.jpg','.webp')}",i,[cv2.IMWRITE_WEBP_QUALITY,90])
_cv=cv2;cv2=CV();exec(body);pack(orn,'front');pack(ob,'back',pan);cv2=_cv
cv2.imwrite(f'{out}/f_win.webp',np.dstack([win*0,cardm*255,win*255]).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,101])
i=cv2.imread(f'{out}/f_front_col.webp').astype(np.float32);i=i*(1-win[...,None])+40*win[...,None]
cv2.imwrite(f'{c0}/fchk.jpg',cv2.resize(np.hstack([i,cv2.imread(f'{out}/f_back_col.webp')]).astype(np.uint8),None,fx=.42,fy=.42,interpolation=3))
