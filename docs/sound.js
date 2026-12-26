// Every sound is made here. Each side of the card has its own "room", which fades out the moment the card is turned.
export default function makeSound(test){
 let ac=null,master,wet,amb,room,muted=false,N,P;const rr=Math.random,W=[];
 const T=()=>ac.currentTime+.01;
 const noise=(sec,fn)=>{const b=ac.createBuffer(1,ac.sampleRate*sec|0,ac.sampleRate),d=b.getChannelData(0);fn(d);return b};
 const gain=(v,to)=>{const g=ac.createGain();g.gain.value=v;to&&g.connect(to);return g};
 const filt=(type,f,q,to)=>{const b=ac.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;b.connect(to);return b};
 const pan=(v,to)=>{const p=ac.createStereoPanner();p.pan.value=v;p.connect(to);return p};
 const src=(buf,to,t,dur,rate=1)=>{const s=ac.createBufferSource();s.buffer=buf;s.playbackRate.value=rate;s.connect(to);s.start(t,rr()*(buf.duration-dur*rate-.1));s.stop(t+dur);return s};
 // smooth swell: never starts or stops on a corner
 const swell=(g,t,dur,peak,at=.4)=>{const n=64,c=new Float32Array(n);for(let i=0;i<n;i++){const x=i/(n-1),y=x<at?x/at:1-(x-at)/(1-at);c[i]=peak*y*y*(3-2*y)}g.gain.value=0;g.gain.setValueCurveAtTime(c,t,dur)};
 const newRoom=()=>{room=gain(1,master);const s=gain(.30);room.connect(s);s.connect(wet)};
 function start(){if(ac||(test&&!window.__aud))return;const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=new C();
  const lim=ac.createDynamicsCompressor();lim.threshold.value=-9;lim.knee.value=6;lim.ratio.value=10;lim.attack.value=.004;lim.release.value=.2;lim.connect(ac.destination);master=gain(muted?0:1.5,lim);
  N=noise(7,d=>{for(let i=0;i<d.length;i++)d[i]=rr()*2-1});
  P=noise(23,d=>{let a=0,b=0,c=0;for(let i=0;i<d.length;i++){const w=rr()*2-1;a=.997*a+w*.05;b=.97*b+w*.10;c=.75*c+w*.16;d[i]=(a+b+c)*.55}const k=ac.sampleRate*2;for(let i=0;i<k;i++){const x=i/k;d[i]=d[i]*Math.sqrt(x)+d[d.length-k+i]*Math.sqrt(1-x)}});
  // the lane: a short soft echo off stone walls and snow
  const ir=ac.createBuffer(2,ac.sampleRate*1.5|0,ac.sampleRate);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);let l=0;for(let i=0;i<d.length;i++){const t=i/ac.sampleRate;const k=Math.exp(-t*2.2);l+=(rr()*2-1-l)*(.12+.5*k);d[i]=l*Math.exp(-t*4.6)*(t<.012?t/.012:1)*.5}}
  const cv=ac.createConvolver();cv.buffer=ir;cv.connect(master);wet=cv;newRoom();amb=gain(1,master);gust()}
 // wind comes in separate gusts with quiet between them
 let nextGust=0;function gust(){nextGust=T()+.4}
 function tick(level){if(!ac)return;const t=ac.currentTime;if(t<nextGust)return;const d=5+rr()*4,g=gain(0,amb),p=pan(rr()*1.2-.6,g),f=filt('bandpass',240,.8,p),f2=filt('lowpass',900,.3,f);f.frequency.setValueAtTime(210+rr()*60,t);f.frequency.linearRampToValueAtTime(330+rr()*190,t+d*.45);f.frequency.linearRampToValueAtTime(200,t+d);const s=ac.createBufferSource();s.buffer=P;s.connect(f2);s.start(t,2.1+rr()*10);s.stop(t+d+.05);swell(g,t,d,level*(.7+rr()*.5),.45);nextGust=t+d*.8+1.5+rr()*4}
 const cut=()=>{if(!ac)return;const o=room;o.gain.setTargetAtTime(0,ac.currentTime,.07);test||window.setTimeout(()=>o.disconnect(),900);newRoom()};
 // small hand-cast bells: each has its own fixed voice, struck by a clapper, two close partials beating
 const VO=[[611,1],[498,1.25],[688,.92]],PT=[[.5,.20,1.0],[1,.62,.85],[1.003,.30,.8],[1.19,.34,.6],[1.51,.26,.5],[2.01,.40,.42],[2.66,.20,.28],[3.41,.13,.18],[4.32,.08,.11]];
 const strike=(i,v,delay=0,far=0)=>{if(!ac)return;const t=T()+delay,[f0,len]=VO[i],p=pan((i-1)*-.32,room),lp=filt('lowpass',far?1300:1500+v*5200,.3,p),o=gain(v*(far?.30:.36),lp),hum=.985+rr()*.03;
  for(const [r,a,d] of PT){const e=gain(0,o),s=ac.createOscillator();s.frequency.value=f0*r;const D=d*len*(.55+.6*v),A=a*hum*(r>1.6?.35+.8*v:1);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(A,t+.0025);e.gain.setTargetAtTime(0,t+.0025,D/3.2);s.connect(e);s.start(t);s.stop(t+D*2.2)}
  const k=gain(0,o),b=filt('bandpass',2900+rr()*700,1.4,k);src(N,b,t,.05);k.gain.setValueAtTime(.8*v,t);k.gain.exponentialRampToValueAtTime(.001,t+.035)};
 const jangle=(n,v,delay=0,far=0)=>{let t=delay;for(let i=0;i<n;i++){strike([1,0,2,0,1][i%5],v*(1-.5*i/n)*(.8+rr()*.3),t,far);t+=.10+rr()*.17}};
 // one hoof pressing into snow: a low thud, then many tiny crunches
 const hoof=(delay,v,p)=>{const t=T()+delay,o=pan(p,room),th=gain(0,o),l=filt('lowpass',150,.7,th);src(P,l,t,.24);swell(th,t,.22,v*2.6,.2);const n=15;for(let i=0;i<n;i++){const u=i/n,at=t+.01+u*.19+rr()*.012,d=.014+rr()*.022,g=gain(0,o),b=filt('bandpass',850+rr()*1700+u*500,.8,g);src(N,b,at,d+.01);swell(g,at,d,v*(.35+rr()*.9)*Math.sin(Math.PI*(.15+u*.8)),.25)}};
 const walk=(n,v0,v1,gap,delay=0)=>{if(!ac)return;let t=delay;for(let i=0;i<n;i++){hoof(t,v0+(v1-v0)*i/Math.max(1,n-1),(i%2?.2:-.2));t+=gap*(.93+rr()*.14)}};
 const breath=(inn,v,delay=0)=>{if(!ac)return;const t=T()+delay,d=inn?1.15:1.7,g=gain(0,room);swell(g,t,d,v,inn?.62:.28);for(const [f,q,a] of inn?[[620,.9,.55],[1500,1,.22]]:[[360,.8,1],[840,.9,.42],[1900,.9,.08]]){const b=filt('bandpass',f,q,gain(a,g));b.frequency.linearRampToValueAtTime(f*(inn?1.25:.78),t+d);src(P,b,t,d+.02)}};
 const growl=(v,d=2.4,delay=0)=>{if(!ac)return;const t=T()+delay,g=gain(0,room);swell(g,t,d,v,.34);const hp=filt('highpass',58,.6,g),lp=filt('lowpass',1900,.4,hp),am=gain(.6,lp);
  const sh=ac.createWaveShaper(),c=new Float32Array(257);for(let i=0;i<257;i++){const x=i/128-1;c[i]=Math.tanh(x*2.4)}sh.curve=c;sh.connect(am);
  // throat flutter, never quite even
  const j=new Float32Array(90);let y=0;for(let i=0;i<90;i++){y=y*.8+(rr()*2-1)*.5;j[i]=27+y*4+Math.sin(i/90*Math.PI)*7}const fl=ac.createOscillator();fl.type='triangle';fl.frequency.setValueCurveAtTime(j,t,d);const fg=gain(.42,am.gain);fl.connect(fg);fl.start(t);fl.stop(t+d+.05);
  const F=[[230,2.2,.9,330],[520,3,.55,760],[1080,3.5,.26,1350],[1900,3,.07,2100]].map(([f,q,a,f2])=>{const b=filt('bandpass',f,q,gain(a,sh));b.frequency.setValueAtTime(f,t);b.frequency.linearRampToValueAtTime(f2,t+d*.42);b.frequency.linearRampToValueAtTime(f*.85,t+d);return b});
  const k=new Float32Array(90);y=0;for(let i=0;i<90;i++){y=y*.85+(rr()*2-1)*.35;k[i]=(64+y*4)*(1+.16*Math.sin(i/90*Math.PI)-.10*i/90)}
  for(const [m,a] of [[1,.34],[1.011,.26],[.5,.30]]){const o=ac.createOscillator();o.type='sawtooth';o.frequency.setValueCurveAtTime(k.map(z=>z*m),t,d);const e=gain(a);o.connect(e);F.forEach(b=>e.connect(b));o.start(t);o.stop(t+d+.05)}
  const e=gain(1.5);src(P,e,t,d+.02);F.forEach(b=>e.connect(b))};
 // stiff card turning in the hand
 const turn=()=>{if(!ac)return;const t=T(),g=gain(0,master),b=filt('bandpass',620,.6,g);b.frequency.linearRampToValueAtTime(1500,t+.16);b.frequency.linearRampToValueAtTime(520,t+.36);src(P,b,t,.38);swell(g,t,.36,.22,.4);const s=gain(0,master),h=filt('highpass',1900,.5,s);src(N,h,t+.25,.05);swell(s,t+.25,.04,.05,.15)};

 // little brass sleigh bells: many tiny bright pellets
 const jingle=(v,n=3,delay=0)=>{if(!ac)return;for(let k=0;k<n;k++){const t=T()+delay+k*(.16+rr()*.05);for(let i=0;i<5;i++){const g=gain(0,room),o=ac.createOscillator(),f=2350+rr()*3300;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*.05*(1-k*.18),t+.003+i*.004);g.gain.setTargetAtTime(0,t+.02,.05+rr()*.07);o.connect(g);o.start(t);o.stop(t+.7)}const g=gain(0,room),b=filt('highpass',5200,.5,g);src(N,b,t,.09);swell(g,t,.08,v*.05,.15)}};
 // steel comb music box
 const box=(tune,v=.1,bpm=96,delay=0)=>{if(!ac)return 0;const b=60/bpm;let t=T()+delay;for(const [m,l] of tune){if(m){const f=440*2**((m-69)/12);for(const [r,a,d] of [[1,1,.95],[2.0,.22,.5],[3.01,.10,.28],[5.42,.10,.10]]){const g=gain(0,room),o=ac.createOscillator();o.frequency.value=f*r;const A=v*a*(.85+rr()*.3);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(A,t+.004);g.gain.setTargetAtTime(0,t+.005,d*.55);o.connect(g);o.start(t+rr()*.004);o.stop(t+d*3.2)}}t+=l*b*(1+(rr()-.5)*.02)}return t-T()};
 // goose quill on paper
 const quill=(d,v)=>{if(!ac)return;let t=T();const e=t+d;while(t<e){const l=.05+rr()*.13,g=gain(0,room),b=filt('bandpass',2600+rr()*1900,1.1,g);b.frequency.linearRampToValueAtTime(2200+rr()*2600,t+l);src(N,b,t,l+.02);swell(g,t,l,v*(.5+rr()*.7),.35);t+=l+.02+rr()*.07}};
 // log fire: soft bed plus odd cracks
 let fg=null,nextCrack=0;const fire=v=>{if(!ac)return;if(!fg||fg.r!==room){const g=gain(0,room),f=filt('lowpass',420,.4,g),s=ac.createBufferSource();s.buffer=P;s.loop=true;s.loopStart=2.1;s.loopEnd=20;s.connect(f);s.start(0,3+rr()*9);g.gain.setTargetAtTime(v*.5,ac.currentTime,.8);fg={r:room}}const t=ac.currentTime;if(t>nextCrack){nextCrack=t+.05+rr()*rr()*.9;const l=.006+rr()*.02,g=gain(0,room),b=filt('bandpass',900+rr()*3600,1.2,g);src(N,b,t+.01,l+.01);swell(g,t+.01,l,v*(rr()<.12?2.6:.9)*rr(),.1)}};
 // ice creeping over glass, and a finger clearing it
 const ice=v=>{if(!ac)return;const t=T(),g=gain(0,room),o=ac.createOscillator(),f=3200+rr()*4200;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*(.86+rr()*.3),t+.05);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*(.3+rr()),t+.002);g.gain.setTargetAtTime(0,t+.003,.012+rr()*.03);o.connect(g);o.start(t);o.stop(t+.25)};
 const rub=v=>{if(!ac)return;const t=T(),g=gain(0,room),b=filt('bandpass',900+rr()*500+v*700,4,g);b.frequency.linearRampToValueAtTime(1100+rr()*900+v*900,t+.11);src(P,b,t,.13);swell(g,t,.12,.10+v*.35,.4)};
 const thump=(v,delay=0)=>{if(!ac)return;const t=T()+delay,g=gain(0,room),f=filt('lowpass',190,.8,g);src(P,f,t,.4);swell(g,t,.36,v,.08)};
 // small parts for the newer cards: a gliding tone and a filtered puff of noise, combined into everyday noises
 const tone=(f0,f1,d,v,delay=0,type='sine')=>{if(!ac)return;const t=T()+delay,g=gain(0,room),o=ac.createOscillator();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.004);g.gain.setTargetAtTime(0,t+.006,d*.32);o.connect(g);o.start(t);o.stop(t+d*1.8)};
 const puff=(f0,f1,d,v,delay=0,q=.8,at=.15)=>{if(!ac)return;const t=T()+delay,g=gain(0,room),b=filt('bandpass',f0,q,g);b.frequency.exponentialRampToValueAtTime(f1,t+d);src(P,b,t,d+.02);swell(g,t,d,v,at)};
 const knock=(v=.4,dl=0)=>{for(const [f,a,d] of [[1180,.5,.10],[2830,.25,.07],[4270,.12,.05]])tone(f*(.98+rr()*.04),f*.99,d,v*a*.35,dl);puff(2400,1300,.04,v*1.3,dl,1.2,.05);puff(180,90,.12,v*2.2,dl,.8,.05)};
 const clack=(v=.4,dl=0)=>{puff(1500,900,.035,v*2.2,dl,2.4,.05);puff(420,260,.06,v*1.8,dl,2,.05)};
 const splat=(v=.6)=>{puff(900,240,.18,v*2.2,0,.7,.04);puff(3200,1500,.10,v*.6,.01,.8,.1);for(let i=0;i<6;i++)puff(1500+rr()*1500,900,.03,v*.4*rr(),.06+rr()*.25,1.5)};
 const crunch=(v=.5)=>{for(let i=0;i<9;i++)puff(900+rr()*2600,700+rr()*900,.02+rr()*.03,v*(.6+rr()),i*.016+rr()*.012,1.4,.1)};
 const sneeze=(v=.6)=>{puff(500,1500,.42,v*.35,0,.9,.85);puff(1900,420,.36,v*2.3,.46,.6,.06);tone(210,95,.26,v*.12,.47,'triangle')};
 const chain=(n=8,v=.3,dl=0)=>{let t=dl;for(let i=0;i<n;i++){const f=1500+rr()*1500;for(const [r,a] of [[1,.5],[1.47,.35],[2.13,.2]])tone(f*r,f*r*.995,.05+rr()*.06,v*a*.16,t);puff(3400,2400,.02,v*.7,t,1.4,.1);t+=.04+rr()*.11}};
 const purr=(v=.3,d=2.2)=>{let t=0;while(t<d){puff(130,110,.05,v*2.2*Math.sin(Math.PI*Math.min(1,t/d+.08)),t,.9,.3);t+=.042}};
 const flump=(v=.5,dl=0)=>{puff(420,170,.34,v*1.7,dl,.5,.14);puff(1700,900,.22,v*.35,dl+.03,.6,.2)};
 const match=(v=.5)=>{puff(3400,5200,.10,v*1.5,0,.8,.5);puff(5200,2200,.55,v*1.1,.09,.5,.07);puff(900,600,.5,v*.4,.2,.6,.2)};
 const toll=(v=.4,dl=0)=>{for(const [r,a,d] of [[1,.5,3.4],[2,.34,2.6],[2.4,.30,2.2],[3,.18,1.5],[4.1,.12,1],[5.4,.07,.6]])tone(196*r,196*r*.999,d,v*a*.4,dl)};
 const tock=(v=.2,i=0,dl=0)=>puff(i?1700:2300,i?1400:1900,.022,v*2,dl,5,.08);
 const creak=(v=.25,d=.8,dl=0)=>{let t=0;let g=.05;while(t<d){puff(620+t*380+rr()*60,560+t*380,.018,v*1.4,dl+t,9,.1);g=.014+.05*Math.abs(Math.sin(t*5));t+=g}};
 const glass=(v=.3,n=8)=>{for(let i=0;i<n;i++)tone(1400*2**([0,2,4,7,9,12,14,16,19,21][i%10]/12),1400*2**([0,2,4,7,9,12,14,16,19,21][i%10]/12),.9,v*.12,i*.07)};
 const tap=(v=.25)=>{puff(1100,700,.03,v*1.8,0,1.6,.08)};
 return{tone,puff,knock,clack,splat,crunch,sneeze,chain,purr,flump,match,toll,tock,creak,glass,tap,jingle,box,quill,fire,ice,rub,thump,start,tick,cut,strike,jangle,walk,breath,growl,turn,mute:m=>{muted=m;if(master)master.gain.setTargetAtTime(m?0:1.5,ac.currentTime,.04)},pause:h=>{if(ac)h?ac.suspend():ac.resume()},wake:()=>ac&&ac.resume&&ac.resume()}}
