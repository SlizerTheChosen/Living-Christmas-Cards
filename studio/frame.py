import numpy as np,cv2,cairocffi as C,math
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
W,H=1400,2040;WX0,WX1,WY0,WY1=128,1272,128,1650;R=118
rng=np.random.default_rng(5)
def surf(): s=C.ImageSurface(C.FORMAT_A8,W,H);c=C.Context(s);c.set_source_rgba(1,1,1,1);c.set_line_cap(C.LINE_CAP_ROUND);return s,c
def arr(s): s.flush();return np.frombuffer(bytes(s.get_data()),np.uint8).reshape(H,s.get_stride())[:,:W].astype(np.float32)/255
def notch(c,x0,y0,x1,y1,r):
    c.new_path();c.arc_negative(x0,y0,r,math.pi/2,0);c.line_to(x1-r,y0);c.arc_negative(x1,y0,r,math.pi,math.pi/2);c.line_to(x1,y1-r);c.arc_negative(x1,y1,r,-math.pi/2,math.pi);c.line_to(x0+r,y1);c.arc_negative(x0,y1,r,0,-math.pi/2);c.close_path()
def taper(c,pts,w0,w1):
    n=len(pts)
    for i in range(n):
        t=i/(n-1);w=w0+(w1-w0)*t;c.arc(pts[i][0],pts[i][1],w/2,0,7);c.fill()
def spiral(c,x,y,r,a0,turns,d,w0,w1):
    # starts on the rim and curls to an eye
    p=[]
    for i in range(int(90*turns)+1):
        t=i/(90*turns);rr=r*(1-t)**.85*.92+r*.10;a=a0+d*t*turns*2*math.pi;p.append((x+rr*math.cos(a),y+rr*math.sin(a)))
    taper(c,p,w0,w1);c.arc(p[-1][0],p[-1][1],w1*.95,0,7);c.fill();return p[0]
def leaf(c,x,y,a,l,w):
    c.save();c.translate(x,y);c.rotate(a);c.move_to(0,0);c.curve_to(l*.3,-w,l*.7,-w*.7,l,0);c.curve_to(l*.7,w*.35,l*.3,w*.6,0,0);c.fill();c.restore()
def curve(p0,p1,p2,p3,n=70):
    return [tuple(((1-t)**3*np.array(p0)+3*(1-t)**2*t*np.array(p1)+3*(1-t)*t*t*np.array(p2)+t**3*np.array(p3))) for t in np.linspace(0,1,n)]
def berry(c,x,y,r): c.arc(x,y,r,0,7);c.fill()
def vine(c,L,amp,step):
    # a running scroll along +x, centred on y=0, mirrored halves are made by the caller
    n=int(L//step);step=L/n
    p=[(x,amp*math.sin(x/step*math.pi)) for x in np.linspace(0,L,int(L/3))];taper(c,p,7,7)
    for k in range(n):
        s=1 if k%2==0 else -1;cx=(k+.5)*step;cy=-s*amp*.12
        spiral(c,cx,cy,amp*.98,s*(-math.pi*.62),1.55,s,8,5)
        for q,(da,l) in enumerate(((.5,30),(1.15,24),(-.1,26))):
            leaf(c,cx-step*.36,s*amp*.72,-s*(da),l,9)
        berry(c,cx+step*.5,-0,6.5)
def text(c,font,s,x,y,size,track=0,center=True,draw=True):
    f=TTFont(font);gs=f.getGlyphSet();cm=f.getBestCmap();k=size/f['head'].unitsPerEm
    adv=[gs[cm[ord(ch)]].width*k+track for ch in s];w=sum(adv)-track
    if center:x-=w/2
    for ch,a in zip(s,adv):
        pen=DecomposingRecordingPen(gs);gs[cm[ord(ch)]].draw(pen);c.save();c.translate(x,y);c.scale(k,-k);cur=(0,0)
        for op,pt in pen.value:
            if op=='moveTo':c.move_to(*pt[0]);cur=pt[0]
            elif op=='lineTo':c.line_to(*pt[0]);cur=pt[0]
            elif op=='curveTo':c.curve_to(*pt[0],*pt[1],*pt[2]);cur=pt[2]
            elif op=='qCurveTo':
                pts=list(pt)
                for i in range(len(pts)-1):
                    q=pts[i];e=pts[i+1] if i==len(pts)-2 else ((pts[i][0]+pts[i+1][0])/2,(pts[i][1]+pts[i+1][1])/2)
                    c.curve_to(cur[0]+2/3*(q[0]-cur[0]),cur[1]+2/3*(q[1]-cur[1]),e[0]+2/3*(q[0]-e[0]),e[1]+2/3*(q[1]-e[1]),*e);cur=e
            elif op=='closePath':c.close_path()
        c.restore();c.fill();x+=a
    return w
def common(c,front):
    for off,lw in ((30,9),(47,3.5)):
        c.set_line_width(lw);c.rectangle(off,off,W-2*off,H-2*off);c.stroke()
    # beads between the rules
    if front:
        L=(WY1-WY0)-2*R-30
        for sx in (1,-1):
            for sy in (1,-1):
                c.save();c.translate(700+sx*(87-700),(WY0+WY1)/2);c.scale(sx,sy);c.rotate(math.pi/2);vine(c,L/2,27,112);c.restore()
        L=(WX1-WX0)-2*R-30
        for sx in (1,-1):
            c.save();c.translate(700,87);c.scale(sx,1);c.translate(96,0);vine(c,L/2-96,27,112);c.restore()
# ---------- front relief
s,c=surf();common(c,True)
for off,lw in ((-15,11),(-29,3)):
    c.set_line_width(lw);notch(c,WX0+off,WY0+off,WX1-off,WY1-off,R+off*.0);c.stroke()
for (x,y,sx,sy) in ((WX0,WY0,1,1),(WX1,WY0,-1,1),(WX0,WY1,1,-1),(WX1,WY1,-1,-1)):
    c.save();c.translate(x,y);c.scale(sx,sy)
    # corner boss: horned scrolls springing from a rosette
    for m in (0,1):
        c.save()
        if m: c.transform(C.Matrix(0,1,1,0,0,0))
        taper(c,curve((8,8),(40,-28),(88,-24),(92,14)),17,5);spiral(c,64,18,30,-1.2,1.4,1,9,5)
        for a,l in ((-.75,40),(-1.25,34),(-.3,30)): leaf(c,14,-6,a,l,10)
        c.restore()
    berry(c,2,2,20);c.restore()
# crest at the top: a bell-shaped medallion with the card number
c.save();c.set_operator(C.OPERATOR_CLEAR);c.arc(700,92,84,0,7);c.fill();c.set_operator(C.OPERATOR_OVER);c.restore()
c.set_line_width(8);c.arc(700,92,66,0,7);c.stroke();c.set_line_width(3);c.arc(700,92,53,0,7);c.stroke()
for a in np.linspace(0,2*math.pi,28,endpoint=False): berry(c,700+77*math.cos(a),92+77*math.sin(a),4.2)
text(c,'pirata-one-latin-400-normal.woff2','V',700,122,86)
# name plate
bx0,bx1,by0,by1=196,1204,1716,1896
for off,lw in ((0,9),(15,3)):
    c.set_line_width(lw);notch(c,bx0+off,by0+off,bx1-off,by1-off,34);c.stroke()
text(c,'pirata-one-latin-400-normal.woff2','Krampus',700,1845,150,track=7)
for sx in (1,-1):
    c.save();c.translate(700+sx*(-572),1806);c.scale(sx,1)
    for m in (1,-1):
        c.save();c.scale(1,m);taper(c,curve((4,0),(-6,60),(44,96),(62,62)),13,5);spiral(c,38,60,24,-.2,1.3,1,8,5)
        for a,l in ((.9,40),(1.5,46),(2.1,30)): leaf(c,2,10,a,l,10)
        c.restore()
    berry(c,2,0,15);c.restore()
text(c,'im-fell-english-sc-latin-400-normal.woff2','The Night of the Fifth of December',700,1966,45,track=2.5)
orn=arr(s)
s,c=surf();notch(c,WX0,WY0,WX1,WY1,R);c.fill();c.set_operator(C.OPERATOR_CLEAR);c.arc(700,92,86,0,7);c.fill();win=arr(s)
# ---------- back relief
s,c=surf();common(c,False)
for off,lw in ((78,9),(94,3)):
    c.set_line_width(lw);notch(c,off,off,W-off,H-off,96);c.stroke()
for (x,y,sx,sy) in ((78,78,1,1),(W-78,78,-1,1),(78,H-78,1,-1),(W-78,H-78,-1,-1)):
    c.save();c.translate(x,y);c.scale(sx,sy)
    for m in (0,1):
        c.save()
        if m: c.transform(C.Matrix(0,1,1,0,0,0))
        taper(c,curve((0,0),(26,-14),(66,-12),(70,14)),13,4);spiral(c,46,16,23,-1.2,1.3,1,8,4.5);c.restore()
    berry(c,0,0,16);c.restore()
ob=arr(s);s,c=surf();notch(c,86,86,W-86,H-86,96);c.fill();pan=arr(s)
def noise(sg): n=cv2.GaussianBlur(rng.standard_normal((H,W)).astype(np.float32),(0,0),sg);return n/n.std()
edge=np.minimum(np.minimum(np.arange(W)[None],W-1-np.arange(W)[None]),np.minimum(np.arange(H)[:,None],H-1-np.arange(H)[:,None])).astype(np.float32)
def pack(orn,name,panel=None,hole=None):
    d=cv2.distanceTransform((orn>.5).astype(np.uint8),cv2.DIST_L2,5);b=np.sqrt(np.clip(d/7.5,0,1));b=cv2.GaussianBlur(b,(0,0),1.1)
    Y,X=np.mgrid[0:H,0:W].astype(np.float32)
    guil=np.sin((X+14*np.sin(Y/37))/3.1)*np.sin((Y+14*np.sin(X/37))/3.1)
    gmask=(1-orn)*(1 if panel is None else 1-panel)
    h=b*8.5+gmask*guil*.32+noise(1.1)*.10+noise(9)*.35
    gx=cv2.Sobel(h.astype(np.float32),5,1,0)/8;gy=cv2.Sobel(h.astype(np.float32),5,0,1)/8
    n=np.dstack([-gx,gy,np.ones_like(gx)]);n/=np.linalg.norm(n,axis=2,keepdims=True)
    cv2.imwrite(f'f_{name}_nrm.jpg',cv2.resize(((n[...,::-1]*.5+.5)*255).astype(np.uint8),(1050,1530),interpolation=3),[1,86])
    wear=np.clip(noise(2.2)*.5+noise(14)*.6+(14-edge)/9,0,3);wear=cv2.GaussianBlur(np.clip((wear-1.75)*1.6,0,1).astype(np.float32),(0,0),1)
    hi=np.clip(cv2.GaussianBlur(b,(0,0),2)-.0,0,1);cre=cv2.GaussianBlur(orn,(0,0),7)*(1-orn)
    gold=np.array([70,158,226],np.float32)*(0.78+.10*np.clip(noise(5),-2,2)[...,None]*.6+.2*hi[...,None])
    lac=np.array([34,44,16],np.float32)*(1+.10*noise(1.6)[...,None]+.12*noise(60)[...,None]);lac=lac*(1-.55*cre[...,None])
    pap=np.array([164,200,218],np.float32)*(1+.018*noise(.9)[...,None]+.03*noise(30)[...,None])
    fox=np.clip(noise(7)-2.2,0,1)[...,None];pap=pap*(1-fox*np.array([.35,.22,.12]))
    base=lac
    if panel is not None:
        dd=cv2.distanceTransform((panel>.5).astype(np.uint8),cv2.DIST_L2,5);sh=np.exp(-dd/70)[...,None]
        pp=pap*(1-sh*np.array([.52,.40,.30]));base=lac*(1-panel[...,None])+pp*panel[...,None]
    col=base*(1-orn[...,None])+gold*orn[...,None];w=(wear*(.75 if panel is None else .75))[...,None]
    if panel is not None: w=w*(1-panel[...,None])
    col=col*(1-w)+pap*.8*w
    met=orn*(1-w[...,0]);rough=np.where(orn>.5,.30+.10*np.clip(noise(4),-2,2)*.5,.62)+w[...,0]*.3
    if panel is not None: rough=rough*(1-panel)+panel*.95*(1-orn)+panel*orn*.3
    cv2.imwrite(f'f_{name}_col.jpg',col.clip(0,255).astype(np.uint8),[1,88])
    cv2.imwrite(f'f_{name}_mr.jpg',cv2.resize(np.dstack([met*255,rough.clip(0,1)*255,np.zeros_like(met)]).clip(0,255).astype(np.uint8),(700,1020),interpolation=3),[1,85])
s,c=surf();rr=34
for (x,y,a) in ((rr,rr,math.pi),(W-rr,rr,1.5*math.pi),(W-rr,H-rr,0),(rr,H-rr,.5*math.pi)): c.arc(x,y,rr,a,a+math.pi/2)
c.close_path();c.fill();card=arr(s)
cv2.imwrite('f_win.png',np.dstack([win*0,card*255,win*255]).astype(np.uint8))
pack(orn,'front');pack(ob,'back',pan)
i=cv2.imread('f_front_col.jpg').astype(np.float32);i=i*(1-win[...,None])+40*win[...,None]
cv2.imwrite('chkf.jpg',cv2.resize(np.hstack([i,cv2.imread('f_back_col.jpg')]).astype(np.uint8),None,fx=.55,fy=.55,interpolation=3))
