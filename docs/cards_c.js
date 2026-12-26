// The last card. It is empty until somebody turns up. The camera or photo never leaves this page.
import {clamp,mix,ss,rnd,WIN} from './engine.js';
import {room,pane} from './kit.js';
import {once,every,ic} from './cards_a.js';
export const you={id:'you',name:'You',nofig:1,H:1184,depth:room(.5,.46,.36,2.4),vignette:.6,wind:.02,air:{kind:'snow',n:170},
 fig:{ctr:[512,512],hwp:[300,400,100,1]},light:{amb:[1,1,1],key:[0,0,0],keyDir:[0,0,1],fill:[0,0,0],fillDir:[0,0,1],rim:[0,0,0],gain:1},
 worldGL:{DECL:'',FX:'if(ev>0.){vec3 g=pow(max(c,0.),vec3(1.12))*vec3(1.10,1.0,.88);float l=dot(g,vec3(.3,.59,.11));g=mix(vec3(l),g,1.12);g+=vec3(1.,.55,.2)*.10*exp(-dot((u-vec2(.05,.2))/vec2(.5,.5),(u-vec2(.05,.2))/vec2(.5,.5)));c=mix(c,g,ev);}'},
 stages:[{on:0,dim:1.02},{on:0,dim:1.02},{on:0,dim:1.02}],
 back:{font:'190px "Berkshire Swash"',fy:452,accent:'#8c1a4a',mark:ic(x=>{x.beginPath();x.moveTo(0,28);x.bezierCurveTo(-46,-4,-24,-38,0,-14);x.bezierCurveTo(24,-38,46,-4,0,28);x.fill()}),head:'Card the Fourth',sub:'who turned up',p:['There is a chair by the fire and it has been kept for you. The biscuits are real. The present has your name on it.','Everybody else in this pack is a story. You are the only one who can put the card down and go and hug somebody.'],rows:[['Comes','when asked, mostly'],['Carries','more than anyone knows'],['Missed','when not here']],lines:['Sit down. Stay a while.','You are running a little late.','Now go and find the others.']},
 setup(c,T,X){pane(c,T,X,{col:[.90,.93,1],mix:.6,al:.85,drops:.7,min:.08});const mk=(w,h)=>{const q=document.createElement('canvas');q.width=w;q.height=h;return q};const cv=mk(480,640),tx=new T.CanvasTexture(cv);tx.colorSpace=T.NoColorSpace;tx.minFilter=T.LinearFilter;tx.generateMipmaps=false;
  const g=c.lane.geometry,b=g.clone(),n=g.attributes.uv.count,z=new Float32Array(n);for(let i=0;i<n;i++){const x=g.attributes.uv.getX(i)-.5,y=.46-(1-g.attributes.uv.getY(i));z[i]=-1.5*(1-Math.exp(-(x*x/.085+y*y/.13)*1.0))-.15}b.setAttribute('az',new T.BufferAttribute(z,1));
  c.U={cv,x:cv.getContext('2d'),tx,flat:g,bulge:b,src:null,ring:Array.from({length:26},()=>mk(240,320)),k:0,on:0};
  c.take=(src,mirror)=>{c.U.src=src;c.U.mir=mirror;c.U.on=0;c.U.t=c.now;c.pane.fade(1);c.pane.fill(1);c.lane.geometry=src?b:g;c.LU.m.value=src?tx:c.worlds[0];if(src)you.draw(c);c.snd?.glass(.25,8)}},
 onStage(c){if(!c.U)return;if(c.U.src)c.LU.m.value=c.U.tx;c.pane.fade(1)},
 draw(c){const Q=c.U,s=Q.src,W=s.videoWidth||s.naturalWidth||s.width,H=s.videoHeight||s.naturalHeight||s.height;if(!W)return;const k=Math.max(480/W,640/H),w=W*k,h=H*k;const put=(x,a,b)=>{x.save();if(Q.mir){x.translate(a,0);x.scale(-1,1)}x.drawImage(s,(480-w)/2*a/480,(640-h)*(Q.mir?.5:.32)*b/640,w*a/480,h*b/640);x.restore()};
  if(Q.mir){put(Q.ring[Q.k].getContext('2d'),240,320);Q.k=(Q.k+1)%Q.ring.length}
  if(Q.mir&&c.stage===1)Q.x.drawImage(Q.ring[Q.k],0,0,480,640);else put(Q.x,480,640);Q.tx.needsUpdate=true},
 touch(c,k,w){return c.pane.touch(k,w,c.snd)},
 act(c,P,el,dt,S){c.snd=S;c.pane.tick(dt);const Q=c.U;if(c.vis&&c.w>.6)S.fire(.08);if(Q.src){Q.on=ss(0,1.5,c.now-Q.t);c.LU.ev.value=Math.max(.001,Q.on);Q.p=(Q.p||0)-dt;if(Q.mir&&Q.p<=0&&c.vis){Q.p=1/22;you.draw(c)}const a=c.now-Q.t;if(!c.pane.held&&a>.6&&a<5)c.pane.fade(dt*.55)}
  else if(!c.pane.held&&c.pane.cover>0)c.pane.fade(dt*.05)},
 onBack:[S=>S.jingle(.3,3,.4),S=>S.tock(.2),S=>S.jingle(.4,4,.4)]};
