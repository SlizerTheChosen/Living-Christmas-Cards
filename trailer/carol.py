# The music on the wall: Carol of the Bells into Silent Night, on a music box, made so the end runs into the start.
import re
src=open('music.py').read();src=src[:src.index('# 0-3 eyes in the dark')].replace('LEN=57','LEN=96');exec(src)
B1=1.26;C=[(70,0,1),(69,1,.5),(70,1.5,.5),(67,2,1)]
def mot(t,ins,oc,v,p=0,ln=1.0):
    for m,s,d in C: note(ins,m+12*oc,t+s*B1/3,d*B1/3*ln+.1,v*(1 if s==0 else .82),p,.5,.55)
def harp(t,bar,ns,v): 
    for k,m in enumerate(ns): note('orchestral_harp',m,t+k*bar/len(ns),bar/len(ns)*1.6,v*(1 if k==0 else .68),-.2,.9,.5)
def pad(ms,t,d,v): 
    for m in ms: note('string_ensemble_1',m,t,d,v,rng.uniform(-.3,.3),.9,.7,.5)
LOW=[43,41,39,38]
t=0
for b in range(24):
    i=b%4;s=b*B1;mot(s,'music_box',1,.50 if b<16 else .42,.12)
    if b>=4: harp(s,B1,[LOW[i],TRI[i][0],TRI[i][1]],.30)
    if b>=8: pad(TRI[i],s,B1,.055+.004*min(8,b-8))
    if b>=12: note('celesta',[74,72,70,69][i] if b<20 else [79,77,75,74][i],s,B1*.95,.20,-.25,.6,.6)
    if b in(4,12,20): note('glockenspiel',[86,86,91][(b-4)//8],s,2,.05,.3,1,.9)
    if b>=16: mot(s,'celesta',0,.13,-.3)
t=24*B1
Q=.70 # one beat
F=[(65,1.5),(67,.5),(65,1),(62,3)];M2=F+F+[(72,2),(72,1),(69,3),(70,2),(70,1),(65,3)]+([(67,2),(67,1),(70,1.5),(69,.5),(67,1)]+F)*2+[(72,2),(72,1),(75,1.5),(72,.5),(69,1),(70,3),(74,3),(70,1),(65,1),(62,1),(65,1.5),(63,.5),(60,1),(58,6)]
I=[46,53,58,62,58,53];V=[41,53,57,63,57,53];IV=[39,51,55,58,55,51];H=[I]*4+[V]*2+[I]*2+[IV]*2+[I]*2+[IV]*2+[I]*2+[V]*2+[I]*3+[V]+[I]*2
PD={id(I):[58,62,65],id(V):[57,60,63],id(IV):[55,58,63]}
s=t
for m,d in M2:
    note('music_box',m+12,s,d*Q*.98+.25,.46,.1,.8,.6);note('celesta',m,s,d*Q*.95,.17,-.2,.6,.6);s+=d*Q
assert abs((s-t)/Q-72)<1e-6,(s-t)/Q
for b,h in enumerate(H):
    x=t+b*3*Q;harp(x,3*Q,h if b<23 else h[:3],.27);pad(PD[id(h)],x,3*Q,.075 if b<16 else .095)
    if b in(4,8,16,19): note('glockenspiel',PD[id(h)][2]+24,x,2.5,.05,.3,1,.9)
    if b>=16 and b<22: note('choir_aahs',PD[id(h)][1],x,3*Q,.07,.1,.8,.8,.4);note('choir_aahs',PD[id(h)][0],x,3*Q,.07,-.1,.8,.8,.4)
L=t+72*Q;print('loop',L)
h=src;exec(open('music.py').read().split('# a hall: soft tail')[1].split("mix=mix[:SR*LEN]")[0])
TAIL=5;n=int((L+TAIL)*SR);mix=mix[:n];k=int(1.2*SR);mix[-k:]*=np.linspace(1,0,k)[:,None]**1.5
mix*=.70/np.abs(mix).max();mix.astype(np.float32).tofile('carol.f32');open('carol.txt','w').write(f'{L:.5f}')
e=[np.sqrt((mix[int(i*5*SR):int((i+1)*5*SR)]**2).mean()) for i in range(int((L+TAIL)/5))];print(' '.join(f'{x:.3f}' for x in e))
