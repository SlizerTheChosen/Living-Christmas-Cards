import numpy as np,subprocess
m=np.load('music.npy')[:44100*57].astype(np.float64);f=np.fromfile('fx.raw',np.int16).reshape(-1,2)[:len(m)]/32768.
rms=lambda x:np.sqrt((x**2).mean(1))
def env(x,w=8820):
    p=rms(x);c=np.cumsum(np.r_[0,p**2]);n=len(p);i=np.arange(n);a=np.maximum(0,i-w//2);b=np.minimum(n,i+w//2);return np.sqrt((c[b]-c[a])/(b-a))
m*=.95/np.abs(m).max()*.78
# the card sounds sit just above the music, and the music dips a little under them
E=env(f,4410);duck=1-.35*np.clip(E/.06,0,1);k=np.hanning(4410);k/=k.sum();duck=np.convolve(duck,k,'same')
g=np.minimum(1,.055/np.maximum(E,1e-4))**.75;g=np.convolve(g,k,'same')
x=m*duck[:,None]+f*g[:,None]*.95
for s in range(0,57): print(s,'music %.3f fx %.3f pk %.2f'%(rms(m[s*44100:(s+1)*44100]).max()*0+np.sqrt((m[s*44100:(s+1)*44100]**2).mean()),np.sqrt((f[s*44100:(s+1)*44100]**2).mean()),np.abs(f[s*44100:(s+1)*44100]).max()))
x.astype(np.float32).tofile('mix.f32')
