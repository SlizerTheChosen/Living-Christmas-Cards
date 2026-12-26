// The music box on the wall. It starts on the first touch, drops low while a card is open, and follows the Sound button.
const LOOP=80.64,WALL=.34,CARD=.075;const B=document.body,$=i=>document.getElementById(i);
let ac,out,buf,next=0,timer,off=false;
const label=document.createElement('button');label.id='mus';label.type='button';
label.style.cssText='position:fixed;right:max(18px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));z-index:6;font:inherit;font-size:clamp(15px,1.25vw,18px);padding:.45em .9em;color:#f5dc9d;background:rgba(10,24,14,.72);border:1px solid rgba(245,220,157,.45);border-radius:99px;cursor:pointer;transition:opacity .4s';
const show=()=>{label.textContent=off?'Sound off':'Sound on';label.setAttribute('aria-pressed',String(!off));const o=B.classList.contains('open');label.style.opacity=o?0:1;label.style.pointerEvents=o?'none':'auto';label.tabIndex=o?-1:0};
const level=(t=.5)=>{if(out)out.gain.setTargetAtTime(off?0:B.classList.contains('open')?CARD:WALL,ac.currentTime,t)};
// each pass overlaps the end of the one before it, so there is no gap
const plan=()=>{while(buf&&next<ac.currentTime+30){const s=ac.createBufferSource();s.buffer=buf;s.connect(out);s.start(Math.max(next,ac.currentTime+.05));next=Math.max(next,ac.currentTime+.05)+LOOP}};
async function start(){if(off)return;if(ac){if(ac.state!=='running'&&!document.hidden)ac.resume();return}
 const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=new C();ac.resume();out=ac.createGain();out.gain.value=0;out.connect(ac.destination);
 try{buf=await ac.decodeAudioData(await(await fetch('./assets/site/carol.mp3')).arrayBuffer());next=ac.currentTime+.1;plan();timer=setInterval(plan,8000);level(.8)}catch(e){console.warn('music',e)}}
if(!window.__test){B.append(label);show();
 for(const e of['pointerdown','pointerup','click','keydown'])addEventListener(e,ev=>{if(ev.target!==label)start()},{passive:true,capture:true});
 const set=v=>{if(off===v)return;off=v;show();if(!off)start();level(.12)};
 label.onclick=()=>{const first=!ac&&!off;if(first){start();return}const v=!off;if((/off/.test($('snd').textContent))!==v)$('snd').click();set(v)};
 new MutationObserver(()=>set(/off/.test($('snd').textContent))).observe($('snd'),{childList:true,characterData:true,subtree:true});
 let was=B.classList.contains('open');new MutationObserver(()=>{const o=B.classList.contains('open');if(o!==was){was=o;show();level(o?.35:.9)}}).observe(B,{attributes:true,attributeFilter:['class']});
 document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():ac.resume()})}
window.__music=()=>({state:ac&&ac.state,gain:out&&out.gain.value,ready:!!buf,off,next});
