# ornaments for each card's border. Every one is drawn upright, centred on 0,0, about r tall each way.
import math,numpy as np,cairocffi as C
def poly(c,P,close=True):
    c.move_to(*P[0]);[c.line_to(*p) for p in P[1:]]
    if close:c.close_path()
def cut(c,f):
    c.set_operator(C.OPERATOR_CLEAR);f();c.set_operator(C.OPERATOR_OVER)
def dot(c,x,y,r): c.new_sub_path();c.arc(x,y,r,0,7);c.fill()
def ring(c,x,y,r,w): c.set_line_width(w);c.new_sub_path();c.arc(x,y,r,0,7);c.stroke()
def line(c,w,*P): c.set_line_width(w);c.set_line_cap(1);c.set_line_join(1);poly(c,P,False);c.stroke()
def star(c,r):
    P=[((r if i%2==0 else r*.52)*math.sin(i*math.pi/5),-(r if i%2==0 else r*.52)*math.cos(i*math.pi/5)) for i in range(10)]
    c.set_line_join(1);c.set_line_width(r*.24);poly(c,P);c.fill_preserve();c.stroke();cut(c,lambda:[dot(c,r*.42*math.sin(i*1.2566),-r*.42*math.cos(i*1.2566),r*.10) for i in range(5)])
def bell(c,r):
    ring(c,0,-r*.86,r*.15,r*.10);c.new_sub_path();c.arc(0,r*.08,r*.74,0,7);c.fill()
    def f():
        line(c,r*.10,(-r*.8,r*.05),(r*.8,r*.05));line(c,r*.13,(0,r*.28),(0,r*.66));dot(c,-r*.38,r*.42,r*.10);dot(c,r*.38,r*.42,r*.10)
    cut(c,f)
def flake6(c,r):
    for k in range(6):
        a=k*math.pi/3+math.pi/6;u=(math.cos(a),math.sin(a));line(c,r*.13,(0,0),(u[0]*r,u[1]*r))
        for q in (.45,.72):
            for s in (1,-1): b=a+s*1.0;line(c,r*.10,(u[0]*r*q,u[1]*r*q),(u[0]*r*q+math.cos(b)*r*.26,u[1]*r*q+math.sin(b)*r*.26))
def mitten(c,r):
    c.new_path();c.move_to(-r*.42,r*.45);c.line_to(-r*.46,-r*.35);c.curve_to(-r*.44,-r*1.0,r*.38,-r*1.0,r*.40,-r*.35);c.line_to(r*.40,-r*.12);c.curve_to(r*.62,-r*.42,r*.98,-r*.22,r*.78,r*.06);c.curve_to(r*.62,r*.26,r*.44,r*.30,r*.40,r*.45);c.close_path();c.fill()
    c.rectangle(-r*.52,r*.54,r*1.02,r*.36);c.fill()
def gear(c,r):
    for i in range(8): c.save();c.rotate(i*math.pi/4);c.rectangle(-r*.17,-r,r*.34,r*.5);c.fill();c.restore()
    dot(c,0,0,r*.74);cut(c,lambda:(dot(c,0,0,r*.24),[dot(c,r*.48*math.cos(i*math.pi/2.5),r*.48*math.sin(i*math.pi/2.5),r*.09) for i in range(5)]))
def hammer(c,r):
    for s in (1,-1):
        c.save();c.scale(s,1);c.rotate(.7);line(c,r*.17,(0,r*.95),(0,-r*.6));c.rectangle(-r*.42,-r*.95,r*.84,r*.38);c.fill();c.restore()
def candy(c,r):
    dot(c,0,0,r*.92)
    def f():
        for i in range(6):
            a=i*math.pi/3;c.set_line_width(r*.15);c.move_to(0,0);c.curve_to(r*.35*math.cos(a),r*.35*math.sin(a),r*.75*math.cos(a+.5),r*.75*math.sin(a+.5),r*1.0*math.cos(a+1.0),r*1.0*math.sin(a+1.0));c.stroke()
    cut(c,f);dot(c,0,0,r*.16);ring(c,0,0,r*.96,r*.09)
def ginger(c,r):
    dot(c,0,-r*.56,r*.42);c.set_line_cap(1);line(c,r*.40,(-r*.62,-r*.02),(r*.62,-r*.02));line(c,r*.44,(0,0),(-r*.34,r*.78));line(c,r*.44,(0,0),(r*.34,r*.78))
    cut(c,lambda:[dot(c,x*r,y*r,r*.075) for x,y in ((-.15,-.62),(.15,-.62),(0,-.04),(0,.24))])
def feather(c,r):
    c.save();c.rotate(.45);c.move_to(0,r*.55);c.curve_to(-r*.62,r*.2,-r*.42,-r*.6,0,-r);c.curve_to(r*.42,-r*.6,r*.62,r*.2,0,r*.55);c.fill()
    cut(c,lambda:(line(c,r*.06,(0,r*.6),(0,-r*.75)),[line(c,r*.05,(0,r*y),(s*r*.5,r*(y-.24))) for y in (.3,0,-.3) for s in (1,-1)]));line(c,r*.10,(0,r*.5),(0,r));c.restore()
def paw(c,r):
    c.save();c.scale(1,.8);dot(c,0,r*.42,r*.50);c.restore()
    for x,y,s in ((-.62,-.05,.21),(-.24,-.46,.24),(.24,-.46,.24),(.62,-.05,.21)): c.save();c.translate(x*r,y*r);c.scale(1,1.35);dot(c,0,0,r*s);c.restore()
def flame(c,r):
    c.new_path();c.move_to(0,-r);c.curve_to(r*.2,-r*.5,r*.56,-r*.25,r*.5,r*.18);c.curve_to(r*.45,r*.62,-r*.45,r*.62,-r*.5,r*.18);c.curve_to(-r*.52,-r*.15,-r*.18,-r*.35,0,-r);c.fill()
    def f(): c.new_path();c.move_to(0,-r*.35);c.curve_to(r*.1,-r*.1,r*.24,0,r*.2,r*.2);c.curve_to(r*.15,r*.38,-r*.15,r*.38,-r*.2,r*.2);c.curve_to(-r*.22,0,-r*.1,-r*.1,0,-r*.35);c.fill()
    cut(c,f);line(c,r*.17,(0,r*.6),(0,r*1.0))
def candle(c,r): 
    c.save();c.translate(0,-r*.55);flame(c,r*.45);c.restore();c.rectangle(-r*.22,-r*.05,r*.44,r*.8);c.fill();c.save();c.translate(0,r*.8);c.scale(1,.35);dot(c,0,0,r*.6);c.restore()
def broom(c,r):
    c.save();c.rotate(.5);line(c,r*.12,(0,-r),(0,r*.1));c.new_path();c.move_to(-r*.14,r*.1);c.curve_to(-r*.5,r*.45,-r*.45,r*.8,-r*.42,r);c.line_to(r*.42,r);c.curve_to(r*.45,r*.8,r*.5,r*.45,r*.14,r*.1);c.close_path();c.fill()
    cut(c,lambda:(line(c,r*.07,(-r*.4,r*.32),(r*.4,r*.32)),[line(c,r*.05,(x*r*.6,r*.5),(x*r,r)) for x in (-.2,0,.2)]));c.restore()
def spoon(c,r):
    c.save();c.rotate(.6);c.save();c.translate(0,-r*.6);c.scale(.75,1);dot(c,0,0,r*.42);c.restore();cut(c,lambda:(c.save(),c.translate(0,-r*.6),c.scale(.75,1),dot(c,0,0,r*.22),c.restore()));line(c,r*.17,(0,-r*.2),(0,r*.95));c.restore()
def coin(c,r): dot(c,0,0,r*.92);cut(c,lambda:(ring(c,0,0,r*.70,r*.07),line(c,r*.12,(r*.28,-r*.26),(r*.02,-r*.42),(-r*.16,-r*.2),(-r*.08,r*.1),(-r*.2,r*.38),(r*.32,r*.38)),line(c,r*.10,(-r*.28,r*.02),(r*.14,r*.02))))
def key(c,r):
    ring(c,0,-r*.55,r*.32,r*.17);line(c,r*.17,(0,-r*.2),(0,r*.95));line(c,r*.15,(0,r*.88),(r*.36,r*.88));line(c,r*.15,(0,r*.58),(r*.28,r*.58))
def lock(c,r):
    c.set_line_width(r*.18);c.new_sub_path();c.arc(0,-r*.22,r*.40,math.pi,0);c.stroke();c.rectangle(-r*.62,-r*.18,r*1.24,r*1.05);c.fill();cut(c,lambda:(dot(c,0,r*.22,r*.15),line(c,r*.12,(0,r*.25),(0,r*.55))))
def heart(c,r): c.new_path();c.move_to(0,r*.85);c.curve_to(-r*1.3,-r*.1,-r*.65,-r*1.1,0,-r*.42);c.curve_to(r*.65,-r*1.1,r*1.3,-r*.1,0,r*.85);c.fill()
def pine(c,r):
    for i in range(3): y=-r+i*r*.5;w=r*(.42+.2*i);poly(c,[(0,y),(w,y+r*.72),(-w,y+r*.72)]);c.fill()
    c.rectangle(-r*.12,r*.7,r*.24,r*.3);c.fill()
def glass(c,r):
    for s in (1,-1): c.save();c.scale(1,s);poly(c,[(-r*.52,-r*.8),(r*.52,-r*.8),(r*.07,0),(-r*.07,0)]);c.fill();c.rectangle(-r*.68,-r*.98,r*1.36,r*.17);c.fill();c.restore()
    cut(c,lambda:(poly(c,[(-r*.3,-r*.66),(r*.3,-r*.66),(0,-r*.2)]),c.fill()))
def grape(c,r):
    for y,xs in ((-.35,(-.45,0,.45)),(0,(-.23,.23)),(.35,(0,)),( -.66,(-.25,.25))): [dot(c,x*r,(y+.2)*r,r*.22) for x in xs]
    line(c,r*.12,(0,-r*.5),(r*.14,-r*1.0))
def shard(c,r):
    poly(c,[(0,-r),(r*.5,-r*.2),(r*.22,r),(-r*.42,r*.3)]);c.fill();cut(c,lambda:(line(c,r*.07,(0,-r),(-r*.02,r*.05),(r*.22,r)),line(c,r*.07,(-r*.42,r*.3),(-r*.02,r*.05),(r*.5,-r*.2))))
def crown(c,r):
    poly(c,[(-r*.85,r*.6),(-r*.95,-r*.45),(-r*.42,r*.02),(0,-r*.8),(r*.42,r*.02),(r*.95,-r*.45),(r*.85,r*.6)]);c.fill();[dot(c,x*r,y*r,r*.15) for x,y in ((-.95,-.55),(0,-.9),(.95,-.55))];cut(c,lambda:line(c,r*.09,(-r*.8,r*.34),(r*.8,r*.34)))
def drum(c,r):
    c.rectangle(-r*.72,-r*.5,r*1.44,r*1.1);c.fill();cut(c,lambda:(line(c,r*.08,(-r*.7,-r*.28),(-r*.35,r*.4),(0,-r*.28),(r*.35,r*.4),(r*.7,-r*.28)),line(c,r*.06,(-r*.8,-r*.32),(r*.8,-r*.32)),line(c,r*.06,(-r*.8,r*.44),(r*.8,r*.44))));line(c,r*.11,(-r*.7,-r*.95),(r*.2,-r*.6));line(c,r*.11,(r*.7,-r*.95),(-r*.2,-r*.6))
def bow(c,r):
    for s in (1,-1):
        c.save();c.scale(s,1);c.new_path();c.move_to(0,-r*.1);c.curve_to(r*.4,-r*.9,r*1.1,-r*.7,r*.95,-r*.15);c.curve_to(r*.9,r*.25,r*.4,r*.2,0,-r*.1);c.fill();poly(c,[(r*.05,0),(r*.62,r*.95),(r*.3,r*.82),(r*.12,r*1.0),(-r*.02,r*.1)]);c.fill();cut(c,lambda:line(c,r*.07,(r*.25,-r*.22),(r*.7,-r*.3)));c.restore()
    dot(c,0,-r*.08,r*.2)
def pot(c,r):
    c.new_path();c.move_to(-r*.75,-r*.15);c.curve_to(-r*1.05,r*.95,r*1.05,r*.95,r*.75,-r*.15);c.close_path();c.fill();c.rectangle(-r*.92,-r*.36,r*1.84,r*.17);c.fill()
    for x in (-.4,0,.4): c.set_line_width(r*.10);c.move_to(x*r,-r*.5);c.curve_to((x+.18)*r,-r*.65,(x-.18)*r,-r*.8,x*r,-r*.98);c.stroke()
def cheese(c,r): poly(c,[(-r*.95,r*.55),(-r*.95,r*.02),(r*.85,-r*.62),(r*.95,r*.55)]);c.fill();cut(c,lambda:(dot(c,-r*.45,r*.28,r*.15),dot(c,r*.22,r*.12,r*.19),dot(c,r*.62,-r*.24,r*.10),line(c,r*.07,(-r*.95,r*.02),(r*.95,r*.02)) if 0 else None))
def flower(c,r): [dot(c,r*.5*math.cos(i*1.2566-1.57),r*.5*math.sin(i*1.2566-1.57),r*.36) for i in range(5)];cut(c,lambda:ring(c,0,0,r*.24,r*.08))
def frame_(c,r): c.set_line_width(r*.2);c.rectangle(-r*.6,-r*.8,r*1.2,r*1.6);c.stroke();star(c,r*.4)
def apple(c,r): dot(c,-r*.25,r*.15,r*.58);dot(c,r*.25,r*.15,r*.58);line(c,r*.13,(0,-r*.3),(r*.1,-r*.9))
EL=dict(star=star,bell=bell,flake=flake6,mitten=mitten,gear=gear,hammer=hammer,candy=candy,ginger=ginger,feather=feather,paw=paw,flame=flame,candle=candle,broom=broom,spoon=spoon,coin=coin,key=key,lock=lock,heart=heart,pine=pine,glass=glass,grape=grape,shard=shard,crown=crown,drum=drum,bow=bow,pot=pot,cheese=cheese,flower=flower,frame=frame_,apple=apple)
def rail(c,kind,x0,y0,x1,y1,st):
    L=math.hypot(x1-x0,y1-y0);c.save();c.translate(x0,y0);c.rotate(math.atan2(y1-y0,x1-x0));t=np.linspace(0,L,int(L/3));c.set_line_cap(1)
    P=lambda f:[(x,f(x)) for x in t]
    if kind=='wave': line(c,6.5,*P(lambda x:15*math.sin(x/st*math.pi*2)));[ (dot(c,(i+.25)*st,-15 +30,5),dot(c,(i+.75)*st,-15,5)) for i in range(int(L/st))]
    elif kind=='rope':
        for s in (0,math.pi): line(c,6,*P(lambda x:9*math.sin(x/46*math.pi*2+s)))
    elif kind=='chain':
        n=int(L//40);k=L/n
        for i in range(n):
            c.save();c.translate((i+.5)*k,0)
            if i%2: line(c,8,(-k*.62,0),(k*.62,0))
            else: c.scale(1,.55);ring(c,0,0,k*.60,8)
            c.restore()
    elif kind=='scallop':
        n=int(L//44);k=L/n;c.set_line_width(8)
        for i in range(n): c.new_sub_path();c.arc((i+.5)*k,-10,k/2,0,math.pi);c.stroke();dot(c,i*k,-10,7)
    elif kind=='zig': n=int(L//36);k=L/n;line(c,6.5,*[(i*k,11 if i%2 else -11) for i in range(n+1)])
    elif kind=='stitch':
        n=int(L//30);k=L/n;[line(c,8,((i+.2)*k,0),((i+.72)*k,0)) for i in range(n)]
    elif kind=='twig':
        line(c,6.5,*P(lambda x:5*math.sin(x/90)));n=int(L//26);k=L/n
        for i in range(n): s=1 if i%2 else -1;line(c,5,(i*k,0),(i*k+22,s*17))
    c.restore()
def draw(c,e,x,y,r,a=0):
    c.save();c.translate(x,y)
    if a:c.rotate(a)
    c.new_path();c.set_operator(C.OPERATOR_CLEAR);c.arc(0,0,r*1.22,0,7);c.fill();c.set_operator(C.OPERATOR_OVER);c.new_path();EL[e](c,r);c.restore()
def around(c,K):
    e=K['el'];rl=K['rail'];r=K.get('er',25);st=K.get('st',150)
    segs=[(87,889,87,889-628),(87,889,87,889+628),(1313,889,1313,889-628),(1313,889,1313,889+628),(804,87,1139,87),(596,87,261,87)]
    for s in segs: rail(c,rl,*s,st)
    for x in (87,1313):
        for i in range(-4,5): draw(c,e[i%len(e)],x,889+i*st,r)
    for s in (1,-1): [draw(c,e[(i+1)%len(e)],700+s*(182+i*st*.98),87,r) for i in range(2)]
def corner_(c,K,big,X,Y,sx,sy):
    e=K['ce'];draw(c,e,X+sx*34*big,Y+sy*34*big,54*big);k=K.get('cs')
    c.save();c.translate(X,Y);c.scale(sx,sy)
    for m in (0,1):
        c.save()
        if m:c.transform(C.Matrix(0,1,1,0,0,0))
        t=np.linspace(0,1,24);line(c,7*big+1,*[(100*big+88*big*q,(14+20*math.sin(q*math.pi))*big) for q in t]);dot(c,194*big,12*big,10*big);dot(c,104*big,40*big,8*big);dot(c,126*big,52*big,5.5*big);c.restore()
    c.restore()
