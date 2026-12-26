# Carol of the Bells (Leontovych, 1916) arranged for 57 one-second bars. Real sampled instruments, mixed here.
import re,base64,subprocess,numpy as np,os
SR=44100;LEN=57;N=SR*(LEN+2)
names='C Db D Eb E F Gb G Ab A Bb B'.split()
def bank(n):
    t=open(f'sf/{n}.js').read();return dict(re.findall(r'"([A-G]b?\d)": "data:audio/mp3;base64,([^"]+)"',t))
B={};cache={}
def smp(ins,m):
    k=(ins,m)
    if k in cache: return cache[k]
    B.setdefault(ins,None)
    if B[ins] is None: B[ins]=bank(ins)
    for d in (0,1,-1,2,-2,3,-3,5,-5,7,-7,12,-12):
        nm=names[(m+d)%12]+str((m+d)//12-1)
        if nm in B[ins]:
            raw=subprocess.run(['ffmpeg','-loglevel','error','-i','-','-f','f32le','-ac','2','-ar',str(SR),'-'],input=base64.b64decode(B[ins][nm]),capture_output=True).stdout
            a=np.frombuffer(raw,np.float32).reshape(-1,2)
            i0=np.argmax(np.abs(a).max(1)>.004);a=a[max(0,i0-60):]
            if d: r=2**(-d/12);x=np.arange(0,len(a)-1,r);a=np.stack([np.interp(x,np.arange(len(a)),a[:,c]) for c in (0,1)],1)
            cache[k]=a;return a
    raise KeyError(k)
dry=np.zeros((N,2));wet=np.zeros((N,2));rng=np.random.default_rng(5)
def note(ins,m,t,d,v,pan=0,rel=.25,rv=.35,att=0):
    a=smp(ins,m);n=min(len(a),int((d+rel)*SR));a=a[:n].copy();e=np.ones(n);r=int(rel*SR);s=int(d*SR)
    if s<n: e[s:]=np.linspace(1,0,n-s)**1.6
    if att: q=min(n,int(att*SR));e[:q]*=np.linspace(0,1,q)**1.3
    t=max(0,t+rng.normal(0,.004));i=int(t*SR);n=min(n,N-i);g=np.array([min(1,1-pan),min(1,1+pan)])*v
    x=a[:n]*e[:n,None]*g;dry[i:i+n]+=x;wet[i:i+n]+=x*rv
q=1/3
MIN=[(70,0,1),(69,1,.5),(70,1.5,.5),(67,2,1)];MAJ=[(71,0,1),(69,1,.5),(71,1.5,.5),(67,2,1)]
def motif(bar,ins,oc,v,pan=0,M=MIN,ln=1.0):
    for m,b,l in M: note(ins,m+12*oc,bar+b*q,l*q*ln,v*(1.12 if b==0 else .9),pan,.5)
def chord(ins,ms,t,d,v,pan=0,att=.05,rel=.35,rv=.45): [note(ins,m,t,d,v,pan+(i-1)*.18,rel,rv,att) for i,m in enumerate(ms)]
def drum(t,v,m=36): note('taiko_drum',m,t,1.2,v,0,.4,.35)
def timp(m,t,v,d=1.1): note('timpani',m,t,d,v,.1,.4,.45)
def sleigh(t,v):
    n=int(.09*SR);i=int(t*SR);x=rng.standard_normal((n,2))*np.exp(-np.arange(n)/SR*48)[:,None]
    f=np.fft.rfft(x,axis=0);fr=np.fft.rfftfreq(n,1/SR);f*=(np.exp(-((fr-7200)/2600)**2)+.35*np.exp(-((fr-4300)/500)**2))[:,None];x=np.fft.irfft(f,n,axis=0);x/=np.abs(x).max()+1e-9
    dry[i:i+n]+=x*v;wet[i:i+n]+=x*v*.4
BASS=[43,41,39,38];TRI=[[55,62,70],[53,60,69],[55,58,63],[54,57,62]]
# 0-3 eyes in the dark
for b in range(0,3): motif(b,'celesta',1,.50);motif(b,'music_box',1,.16,.2)
chord('tremolo_strings',[43,50],1,1.9,.20,att=1.2)
# 3 awake
for b in (3,): drum(3,1.0);timp(43,3,.9);chord('choir_aahs',[55,62,67],3,1.8,.34);chord('string_ensemble_1',[43,55,62,70],3,1.6,.34);note('tubular_bells',67,3,3,.45,0,1)
for b in range(3,8):
    motif(b,'celesta',1,.46);motif(b,'pizzicato_strings',0,.42,-.25);i=(b-3)%4
    note('contrabass',BASS[i],b,.8,.45);note('pizzicato_strings',BASS[i]+12,b,.5,.40,.2)
# 8-20 the play section
for b in range(8,20):
    i=b%4;motif(b,'celesta',1,.38,.15);motif(b,'pizzicato_strings',0,.48,-.3)
    if b>=11: motif(b,'glockenspiel',1,.10,.35)
    for k in range(3): note('pizzicato_strings',BASS[i]+(12 if k else 0),b+k*q,.3,.44 if k==0 else .26,.2)
    note('contrabass',BASS[i],b,.9,.50);chord('string_ensemble_1',TRI[i],b,1.0,.13+.008*(b-8),att=.12)
    for k in range(6): sleigh(b+k*q/2,.030 if k%2 else .055)
    if b>=13: note('french_horn',[62,60,58,57][i],b,.95,.30,-.2,.3,.5,.05)
    if b in(11,13,15,18): drum(b,.42);timp(BASS[i],b,.35)
# 20-23 build
for b in range(20,23):
    i=b%4;motif(b,'celesta',1,.4);motif(b,'pizzicato_strings',0,.5,-.3);motif(b,'string_ensemble_1',0,.20,.2);note('contrabass',38,b,1,.5);chord('tremolo_strings',[50,57,60 if b<22 else 66],b,1.02,.20+.09*(b-20),att=.1)
    for k in range(6 if b<22 else 12): drum(b+k*(q/2 if b<22 else q/4),(.12+.03*k)*(1 if b<22 else .8)*(.6+.3*(b-20)))
    for k in range(6): sleigh(b+k*q/2,.06)
for k,m in enumerate([62,64,66,67,69,70,72,74,76,78,79,81]): note('orchestral_harp',m,22+k/12,.5,.40,.1);note('string_ensemble_1',m,22+k/12,.10,.20)
# 23-34 full
for b in range(23,34):
    i=(b-23)%4;o=TRI[i]
    for oc,ins,v,p in ((1,'celesta',.36,.2),(1,'glockenspiel',.15,.35),(0,'string_ensemble_1',.36,-.2),(1,'string_ensemble_1',.24,.2),(0,'pizzicato_strings',.45,-.3)): motif(b,ins,oc,v,p,ln=.9)
    for k,vv in ((0,1.0),(1,.45),(1.5,.55),(2,.7)): drum(b+k*q,vv*.85)
    timp(BASS[i],b,.75);timp(BASS[i],b+2*q,.4)
    note('contrabass',BASS[i],b,.95,.62);note('contrabass',BASS[i]-12 if BASS[i]>39 else BASS[i],b,.95,.40)
    chord('brass_section',[m-12 if m>66 else m for m in o],b,.42,.24,att=.01);chord('choir_aahs',[m+(12 if b>=27 else 0) for m in o],b,1.0,.24,att=.05)
    note('french_horn',[62,60,63,62][i] if b<27 else [67,65,63,66][i],b,.95,.42,-.25,.3,.5,.03)
    for k in range(6): sleigh(b+k*q/2,.10 if k%2==0 else .055)
    if b%2==1: note('tubular_bells',[67,65,63,62][i],b,2,.26,0,.8)
# 34-44 the workshop: small and busy, then it all goes into place
drum(34,.8);timp(43,34,.6)
for b in range(34,44):
    i=(b-34)%4;motif(b,'pizzicato_strings',0,.46,-.3);motif(b,'music_box',1,.12,.3)
    if b>=36: motif(b,'celesta',1,.34,.15)
    if b>=39: motif(b,'glockenspiel',1,.10,.35);note('french_horn',[62,60,58,57][i],b,.95,.26,-.2,.3,.5,.05)
    for k in range(3): note('pizzicato_strings',BASS[i]+(12 if k else 0),b+k*q,.3,.42 if k==0 else .24,.2)
    note('contrabass',BASS[i],b,.9,.44);chord('string_ensemble_1',TRI[i],b,1.0,.08+.016*(b-34),att=.12)
    for k in range(6): sleigh(b+k*q/2,.022+.004*(b-34))
    if b in(36,39,42): drum(b,.5);timp(BASS[i],b,.4)
for k in range(12): drum(42+k/12,.10+.05*k);timp(38,42+k/12,.06+.03*k,.25)
for k,mm in enumerate([62,64,66,67,69,70,72,74,76,78,79,81]): note('orchestral_harp',mm,42+k/12,.5,.42,.1)
drum(43,1.0);timp(43,43,.9);note('tubular_bells',67,43,2.5,.45,0,1);chord('brass_section',[55,62,67],43,.6,.28,att=.01);chord('choir_aahs',[55,62,67,70],43,.95,.32)
# 34 a breath: one music box
motif(44,'music_box',0,.42,ln=1);note('contrabass',38,44,1,.35)
# 35 he comes round: the same tune, now in the major
drum(45,1.0);timp(43,45,.9);note('tubular_bells',67,45,4,.5,0,1)
MB=[43,42,40,48,43];MT=[[55,62,71],[54,62,69],[55,64,71],[55,60,67],[55,62,71]]
for b in range(45,50):
    i=b-45;f=1 if b<47 else .55
    motif(b,'celesta',1,.42,.15,MAJ);motif(b,'glockenspiel',1,.12*f,.3,MAJ);motif(b,'string_ensemble_1',0,.30*f,-.2,MAJ);chord('string_ensemble_1',MT[i],b,1.05,.28*f,att=.08);chord('choir_aahs',MT[i],b,1.05,.24*f,att=.08);note('contrabass',MB[i],b,1,.5*f);note('french_horn',[74,74,71,72,74][i]-12,b,1,.36*f,-.2,.3,.5,.05)
    for k in range(6): sleigh(b+k*q/2,(.08 if k%2==0 else .045)*f)
    if b<47: [drum(b+k*q,v) for k,v in((0,.6),(2,.35))]
for k,m in enumerate([62,64,66,67,69,71,72,74,76,78,79,81]): note('orchestral_harp',m,49+k/12,.6,.42,.1)
for k in range(12): timp(38,49+k/12,.10+.045*k,.3)
# 40-47 the wall
FB=[43,42,40,36,38,43];FT=[[55,62,67,71],[54,62,69,74],[55,59,64,71],[55,60,64,72],[54,60,62,69],[55,62,67,71]]
for b in range(50,55):
    i=b-50
    for oc,ins,v,p in ((1,'celesta',.36,.2),(1,'glockenspiel',.15,.35),(0,'string_ensemble_1',.32,-.2),(1,'string_ensemble_1',.20,.2)): motif(b,ins,oc,v,p,MAJ if i not in(4,) else [(72,0,1),(69,1,.5),(72,1.5,.5),(66,2,1)])
    chord('string_ensemble_1',FT[i],b,1.05,.30,att=.05);chord('choir_aahs',FT[i],b,1.05,.34,att=.05);chord('brass_section',FT[i][:3],b,.9,.20,att=.03)
    note('french_horn',[62,62,64,60,62][i],b,1,.42,-.25,.3,.5,.03);note('contrabass',FB[i],b,1,.62);timp(FB[i] if FB[i]>37 else 48,b,.65);note('tubular_bells',[67,66,64,72,66][i],b,2,.36,0,1)
    for k,v in((0,.7),(1.5,.35),(2,.5)): drum(b+k*q,v)
    for k in range(6): sleigh(b+k*q/2,.09 if k%2==0 else .05)
drum(55,1.0);timp(43,55,.95,2);note('tubular_bells',67,55,3,.5,0,1);note('tubular_bells',55,55,3,.35,0,1)
for ins,v in(('string_ensemble_1',.32),('choir_aahs',.34)): chord(ins,[43,55,62,67,71],55,1.0,v,att=.02,rel=1.1)
chord('brass_section',[55,59,62],55,.8,.22,att=.02,rel=.8);note('contrabass',43,55,1.2,.6,rel=.8)
for m,b in((83,0),(81,1),(83,1.5),(79,2),(91,3)): note('celesta',m,55+b*q,1,.40,.15,.8);note('music_box',m,55+b*q,1,.14,-.1,.8)
# a hall: soft tail
n=int(2.3*SR);tt=np.arange(n)/SR;ir=rng.standard_normal((n,2))*(np.exp(-tt*3.0)*np.minimum(1,tt/.012))[:,None]
F=np.fft.rfft(ir,axis=0);fr=np.fft.rfftfreq(n,1/SR);F*=(1/(1+(fr/3800)**2)*(fr>140))[:,None];ir=np.fft.irfft(F,n,axis=0);ir/=np.sqrt((ir**2).sum(0))
M=1<<int(np.ceil(np.log2(N+n)));R=np.fft.irfft(np.fft.rfft(wet,M,axis=0)*np.fft.rfft(ir,M,axis=0),M,axis=0)[:N]
mix=dry+R*.55
F=np.fft.rfft(mix,axis=0);fr=np.fft.rfftfreq(N,1/SR);F[fr<32]=0;mix=np.fft.irfft(F,N,axis=0);mix=mix[:SR*LEN]
f=np.ones(len(mix));k=int(.5*SR);f[-k:]=np.linspace(1,0,k)**1.5;mix*=f[:,None]
np.save('music.npy',mix.astype(np.float32));print('peak',np.abs(mix).max());
e=[np.sqrt((mix[i*SR:(i+1)*SR]**2).mean()) for i in range(LEN)];print(' '.join(f'{x:.3f}' for x in e))
