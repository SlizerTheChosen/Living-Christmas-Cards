import {clamp,mix,ss,rnd,rot,picAt,WIN} from './engine.js';
import {room,pane,hop} from './kit.js';
const far=(x,y,X,Y)=>Math.hypot(x-X,y-Y);
const ic=(f)=>x=>{x.save();f(x);x.restore()};
const GOLD=[[1,.78,.36],[1,.9,.6],[.9,.55,.2]],SNOW=[[1,1,1],[.86,.93,1]];
const once=(c,k,t)=>{if(c.st[k]||c.now-c.T0<t||!c.vis)return false;c.st[k]=1;return true};
const every=(c,k,p)=>{const m=c.ev_||(c.ev_={});if(c.now<(m[k]||0)||!c.vis)return false;m[k]=c.now+p*(.7+rnd()*.6);return true};
const W=(u,v)=>[(u-.5)*WIN.x,WIN.c+(.5-v)*WIN.y];
const warmL={amb:[.72,.66,.60],key:[.56,.40,.24],keyDir:[-.7,.35,.55],fill:[.34,.24,.15],fillDir:[.7,-.05,.6],rim:[1.0,.58,.24],gain:1.02};
const nightL={amb:[.66,.73,.88],key:[.60,.46,.30],keyDir:[-.8,.2,.5],fill:[.24,.34,.48],fillDir:[.6,.6,.5],rim:[.55,.75,1.0],gain:1.05};

// ------------------------------------------------------------------ Mrs. Claus
const BIS=[[343,834],[449,834],[557,834],[668,834],[340,875],[448,877],[558,877],[668,877],[338,922],[446,924],[557,924],[668,924]];
export const mrsclaus={id:'mrsclaus',name:'Mrs. Claus',pupil:1.35,hold:.7,gaze:.6,turn:.06,H:1184,depth:room(.47,.42,0.46,1.58),vignette:.6,wind:.02,air:{kind:'motes',n:90},
 fig:{pop:[[310,0],[710,0],[695,300],[612,345],[520,388],[430,345],[345,300]],ctr:[520,470],hwp:[378,480,110,1],pivot:[0,30,-70],lid:[1,1,1],iris:[8.8,[.56,.60,.47],[.22,.28,.20]],sclera:[.80,.73,.69],
  eyes:[{c:[474,243.5,21,-.04],h:[12.3,3.6],i:[470.2,238.6]},{c:[559.5,229.2,20,-.33],h:[13,6.2],i:[558.2,227.4]}],cheek:[491,322,565,312],brow:[470,214,6,1],breathAt:[522,800]},
 light:warmL,uniforms:{eaten:()=>[0,0]},
 figGL:{DECL:'uniform vec2 eaten;',PAINT:(()=>{let s='if(q.y>805.&&q.y<950.){float B=0.;vec2 k=vec2(0.);';BIS.forEach(([x,y],i)=>s+=`if(mod(floor(eaten.${i<6?'x':'y'}/${2**(i%6)}.),2.)>.5)B=max(B,smoothstep(1.,.86,length((q-vec2(${x}.,${y}.))/vec2(47.,23.))));`);return s+'c=mix(c,vec3(.115,.088,.075)*(.85+.3*vn(q*.35)+.35*step(.90,vn(q*.6))),B);}'})()},
 worldGL:{FX:'c+=vec3(1.,.45,.12)*exp(-dot((u-vec2(.51,.40))/vec2(.16,.10),(u-vec2(.51,.40))/vec2(.16,.10)))*(.10+.14*vn(vec2(t*5.,1.)));'},
 stages:[{on:1,an:[520,14],at:[.5,.185],s:.00452,z:-.55,dim:.86},{on:0,dim:1.02},{on:1,pop:1,an:[520,250],at:[.5,.42],s:.0074,z:-.25,pitch:.08,dim:.6,smile:.2}],
 back:{font:'150px "Emilys Candy"',fy:440,accent:'#8d1c42',mark:ic(x=>{for(let i=0;i<10;i++){const r=i%2?14:30,a=i*Math.PI/5-Math.PI/2;x[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}x.closePath();x.lineJoin='round';x.lineWidth=8;x.stroke();x.fill()}),head:'Card the Twenty-Third',sub:'who actually runs the place',p:['He gets the songs, the statues and the biscuits by the fire. She bakes the biscuits. She also keeps the list of who has been at the biscuits.','She has been in the stories since 1849. In all that time nobody has got a hot one past her.'],rows:[['Found','wherever it smells of cinnamon'],['Carries','a tray, straight from the oven'],['Never','lets you have one yet']],lines:['Reach for a biscuit. Go on, try.','Read the glass.','All right. One.']},
 setup(c,T,X){pane(c,T,X,{col:[.86,.84,.80],mix:.62,al:.88,drops:1,min:.10});c.B={n:0,t:-9,hx:0}},
 onStage(c,k){if(!c.pane)return;c.pane.fade(1);c.B.w=0},
 touch(c,k,w){return c.stage===1?c.pane.touch(k,w,c.snd):false},
 poke(c,w,m){const s=mrsclaus.stages[c.stage],B=c.B;if(c.stage||m<8||c.now-B.t<1.3)return;const [x,y]=picAt(s,w);if(y>805&&y<960&&x>270&&x<740){let i=0,b=1e9;BIS.forEach(([X,Y],j)=>{const d=((x-X)/47)**2+((y-Y)/24)**2;if(d<b&&!(B.got&(1<<j))){b=d;i=j}});B.t=c.now;B.n++;
   if(B.n%4===0&&b<3){B.got=(B.got||0)|(1<<i);c.FU.eaten.value=[B.got&63,B.got>>6];B.nice=c.now;c.snd?.crunch(.4);const [X,Y,Z]=c.at(...BIS[i]);c.spray(X,Y,Z,10,{c:[[.95,.72,.40],[.75,.48,.22]],v:1.1,s:.05,life:.7})}
   else{B.slap=c.now;c.jolt(.9,x<510?1:-1);c.snd?.clack(.6);c.snd?.puff(1400,700,.05,.7)}}},
 act(c,P,el,dt,S){c.snd=S;c.pane.tick(dt);const B=c.B;if(c.vis&&c.w>.6)S.fire(.09);
  if(c.stage===0){const a=c.now-(B.slap??-9),q=ss(0,.08,a)*(1-ss(1.2,1.7,a));P.yaw+=Math.sin(a*15)*.085*q*(1-ss(.6,1.2,a));P.brow-=q*.95;P.smile-=q*.35;P.lid+=q*.18;P.pitch+=.05*q;
   const n=c.now-(B.nice??-9),r=ss(0,.2,n)*(1-ss(2.2,2.8,n));P.smile+=r*.5;P.brow+=r*.5;P.br=Math.max(ss(.5,.62,n)*(1-ss(.95,1.1,n)),P.br);P.roll+=r*.05+Math.sin(c.now*.41)*.02;
   if(q<.1&&r<.1&&el>3){const g=(c.now%11);if(g>7&&g<8.6){P.gy=1;P.gx=0;P.pitch+=.06*ss(7,7.4,g)*(1-ss(8.2,8.6,g))}}
   if(every(c,'stm',.5)){c.D.fig.breathAt[0]=300+rnd()*420;c.puff(1,1.5)}}
  if(c.stage===1){const k=ss(1.0,4.2,el);if(k<1||B.w<1){if(!c.pane.held&&k<1)c.pane.fill(dt*1.6)}if(el>4.6&&B.w<1){B.w=clamp(B.w+dt/2.6);c.pane.write(['They are','still hot.'],B.w,'Belle',46,112,52);if(rnd()<dt*9)S.rub(.12)}if(c.pane.held===false&&el>16&&c.pane.cover<.35)c.T0=c.now-0;if(once(c,'o',.5))S.creak(.2,.5)}
  if(c.stage===2){const a=el-.8,s=mrsclaus.stages[2],l=ss(0,.5,a)*ss(.25,.8,c.f);c.place(s,mix(s.z,.02,l),1+.14*l,-.05*l);P.hz=24+l*24;P.smile=.2+.35*ss(.5,1.3,a);const w=(a-1.5)%6.5;P.br=a>1.5?ss(0,.13,w)*(1-ss(.5,.68,w)):0;P.roll=-.04-P.br*.06;P.brow=.3*ss(.4,1,a);if(a>1.6&&once(c,'j',0))S.jingle(.4,2)}},
 onBack:[S=>{S.creak(.22,.6,.4);S.thump(.5,1.1)},S=>{for(let i=0;i<4;i++)S.clack(.3,.4+i*.35)},S=>{S.crunch(.35)}]};

// ------------------------------------------------------------------ Blitzen
export const blitzen={id:'blitzen',name:'Blitzen',pupil:1.5,hold:.75,gaze:.5,turn:.08,H:1184,depth:room(.55,.52,0.46,1.73),vignette:.55,wind:.06,windy:.55,air:{kind:'snow',n:200},
 fig:{pop:[[60,0],[970,0],[970,330],[800,345],[785,445],[695,455],[660,560],[600,650],[520,682],[440,650],[385,560],[345,455],[240,445],[225,345],[60,330]],ctr:[512,560],hwp:[560,740,180,.5],pivot:[0,-60,-60],lid:[.8,.8,.8],iris:[13,[.40,.20,.07],[.12,.06,.03]],sclera:[.20,.13,.09],
  eyes:[{c:[414,430.5,19,.40],h:[16,16],i:[411.9,430.8]},{c:[609,430.5,18,-.42],h:[16.5,16.5],i:[611.6,429.6]}],cheek:[-999,0,-999,0],brow:[412,404,5,1],breathAt:[521,545]},
 light:{...nightL,gain:1.1},figGL:{HW:'hw=max(hw,smoothstep(470.,410.,p.y));'},
 worldGL:{FX:'c+=vec3(.10,.55,.32)*smoothstep(.62,.95,v.y)*pow(vn(vec2(u.x*5.+t*.12,u.y*3.-t*.05)),3.)*.9;'},
 stages:[{on:1,an:[512,4],at:[.5,.115],s:.00490,z:-.6,dim:.92},{on:1,an:[521,505],at:[.5,.47],s:.0104,z:-.10,pitch:-.04,dim:.55},{on:0,dim:1.05},{on:1,pop:1,an:[515,430],at:[.5,.52],s:.0058,z:-.25,pitch:.10,dim:.66}],
 back:{font:'176px "Griffy"',fy:448,accent:'#3a3a8c',mark:ic(x=>{x.beginPath();x.arc(0,4,22,0,7);x.fill();x.fillRect(-4,-30,8,10);x.globalCompositeOperation='destination-out';x.fillRect(-24,2,48,4);x.fillRect(-2.5,10,5,14)}),head:'Card the Twenty-Second',sub:'who hates standing still',p:['Last in the line and first off the roof. The poem of 1823 calls the reindeer by name, and his comes at the very end, like a crack of thunder.','He will not hold a pose, he will not be brushed, and he has never once been late.'],rows:[['Name','means lightning'],['Runs','at the back, nearest the sleigh'],['Dislikes','having his nose touched']],lines:['Whatever you do, do not touch his nose.','He can smell the mince pie.','Listen. On the roof.','Hold on to your card.']},
 setup(c,T,X){pane(c,T,X,{col:[.88,.92,1],mix:.55,al:.72,drops:.5,min:.05});c.Z={}},
 onStage(c){c.pane?.fade(1);if(c.Z){c.Z.sn=null;c.Z.pop=null}},
 touch(c,k,w){return c.stage===1?c.pane.touch(k,w,c.snd):false},
 poke(c,w,m){const s=blitzen.stages[c.stage];if(!s.on||c.stage===1||m<8||c.now-(c.Z.sn??-9)<3.2)return;const [x,y]=picAt(s,w);if(far(x,y,521,520)<78){c.Z.sn=c.now;c.snd?.sneeze(.5)}else if(y>800&&c.now-(c.Z.b||-9)>.5){c.Z.b=c.now;c.snd?.jingle(.6,2)}},
 act(c,P,el,dt,S){c.snd=S;c.pane.tick(dt);const Z=c.Z,a=c.now-(Z.sn??-9),s=blitzen.stages[c.stage];
  {const inn=ss(0,.40,a)*(1-ss(.42,.48,a)),out=ss(.44,.50,a)*(1-ss(.62,1.2,a));P.pitch+=-.16*inn+.26*out;P.hy+=14*inn-26*out;P.hz+=40*out;P.lid=Math.max(P.lid,inn*.55,ss(.40,.46,a)*(1-ss(.8,1.1,a)));P.yaw+=Math.sin(a*30)*.05*ss(.7,.8,a)*(1-ss(1.1,1.6,a));
   if(a>.46&&Z.fx!==Z.sn){Z.fx=Z.sn;const [X,Y,Q]=c.at(521,520);c.spray(X,Y,Q+.2,46,{c:SNOW,v:4.2,g:2.4,s:.10,life:1.1,wide:.25,drag:1.4});c.jolt(1.5);S.jingle(.9,4,.1)}}
  if(c.stage===0){P.yaw+=Math.sin(c.now*.5)*.06;P.roll+=Math.sin(c.now*.83)*.035;const h=(c.now%9.5)-7;if(h>0&&h<1.6){const q=Math.sin(h/1.6*Math.PI);P.pitch-=.14*q;P.hy+=16*q;P.roll+=Math.sin(h*9)*.05*q;if(once(c,'h'+Math.floor(c.now/9.5),0)){S.jingle(.55,3);S.breath(0,.35)}}}
  if(c.stage===1){const k=Math.sin(c.now*1.5);P.hz+=20+k*10;P.pitch+=k*.02;P.yaw+=Math.sin(c.now*.7)*.05;P.hx=Math.sin(c.now*.7)*12;if(k>.3&&!c.pane.held){for(const x of[455,585]){const u=.5+(x-521)*s.s/WIN.x,v=.47+(560-505)*s.s/WIN.y;c.pane.blob(u,v,.16,dt*1.7)}}else if(!c.pane.held)c.pane.fade(dt*.13);if(every(c,'snf',5)){S.puff(900,1500,.16,.35);S.puff(900,1600,.18,.35,.24)}}
  if(c.stage===2){if(once(c,'r',1))for(let i=0;i<7;i++){S.thump(.5,i*.22);S.jingle(.30,1,i*.22)}if(el>1&&el<2.6)c.group.position.y-=hop(el-1,.22)*.02;if(once(c,'q',5))S.jingle(.25,6)}
  if(c.stage===3){const b=el-1.0,l=ss(0,.35,b)*ss(.25,.8,c.f),st=(1-ss(.35,1.6,b))*Math.sin(b*24)*.05;c.place(s,mix(s.z,.02,l),1+.34*l,-.10*l+st);P.hz=26+l*40;P.pitch=.10-.12*l+Math.sin(c.now*1.6)*.03;P.roll=Math.sin(c.now*.9)*.05*l;P.yaw+=Math.sin(c.now*.63)*.08;if(b>0&&once(c,'p',0)){c.jolt(2.2);S.jingle(1,7);S.thump(1);S.breath(0,.5,.3);const [X,Y,Q]=c.at(515,760);c.spray(X,Y,Q,40,{c:SNOW,v:3.6,g:3,s:.09,life:1.2,wide:1.6})}}},
 onBreath(c,inn,S){if(!inn&&c.stage!==1&&c.stage!==2)c.puff(c.stage===3?5:3,c.stage===3?1.5:1)},
 swing(c,dt,br,w,S){if(Math.abs(c.spin[0])>1.6&&c.vis&&c.stage!==2&&every(c,'bl',.5))S.jingle(clamp(Math.abs(c.spin[0])*.12,.15,.6),1)},
 onBack:[S=>{S.breath(1,.4,.3);S.breath(0,.5,1.4)},S=>S.jingle(.4,5,.4),S=>{for(let i=0;i<8;i++)S.thump(.35,.2+i*.2)},S=>S.jingle(.5,3,.5)]};

// ------------------------------------------------------------------ The Snowman
export const snowman={id:'snowman',name:'The Snowman',hold:.6,turn:.10,H:1184,depth:room(.52,.50,0.46,1.73),vignette:.5,wind:.05,air:{kind:'snow',n:200},
 fig:{pop:[[180,0],[780,0],[780,240],[705,300],[702,430],[620,480],[510,494],[400,480],[288,430],[268,365],[190,355]],ctr:[512,520],hwp:[470,590,170,.4],pivot:[0,-10,-60],cheek:[-999,0,-999,0],breathAt:[510,430]},
 light:{amb:[.76,.72,.80],key:[.46,.34,.24],keyDir:[-.7,.4,.5],fill:[.26,.22,.36],fillDir:[.7,.3,.5],rim:[1.0,.62,.50],gain:.98},
 uniforms:{flipf:()=>0},
 figGL:{DECL:'uniform float flipf;',HW:'hw=max(hw,smoothstep(370.,320.,p.y));',PAINT:'if(flipf>0.){vec2 m=vec2(1034.-q.x,q.y);float k=smoothstep(1.,.80,length((q-vec2(517.,378.))/vec2(168.,104.)))*flipf;c=mix(c,textureGrad(col,T(m),gX,gY).rgb,k);vec3 nn=textureGrad(nrm,T(m),gX,gY).xyz*2.-1.;nn.x=-nn.x;n=normalize(mix(n,nn,k));}'},
 stages:[{on:1,an:[512,6],at:[.5,.165],s:.00462,z:-.55,dim:.98},{on:1,an:[512,380],at:[.40,.47],s:.0062,z:-.4,roll:.20,dim:.86},{on:0,dim:1.04},{on:1,pop:1,an:[512,330],at:[.5,.405],s:.0065,z:-.25,roll:-.10,dim:.72}],
 back:{font:'138px "Snowburst One"',fy:436,ink:'#1d3148',accent:'#2f6ba0',mark:ic(x=>{for(let i=0;i<3;i++){x.beginPath();x.arc(0,18-i*20,17-i*4,0,7);x.fill()}}),head:'Card the Tenth',sub:'who remembers every snowball',p:['He was built before breakfast by three children and a very patient dog. He has a good hat, a bad scarf and nothing to do all day but aim.','When you turn him over he has to put himself back together. He does his best.'],rows:[['Made of','two hours and cold fingers'],['Good at','throwing'],['Bad at','indoors']],lines:['Throw one. He will throw one back.','He was in a hurry. Is that right?','He is behind you.','Duck.']},
 setup(c,T,X){pane(c,T,X,{col:[.93,.96,1.02],mix:.97,al:1,lump:1,w:38});c.Q={next:5}},
 onStage(c,k){c.pane?.fade(1);if(c.Q)c.Q.next=k===3?1.7:4;if(c.FU.flipf)c.FU.flipf.value=k===1?1:0},
 touch(c,k,w){return c.pane.touch(k,w,c.snd)},
 poke(c,w,m){const Q=c.Q,s=snowman.stages[c.stage];if(!s.on||m<8||c.now-(Q.hit||-9)<.5)return;const [x,y]=picAt(s,w);if(x>250&&x<790&&y>20){Q.hit=c.now;Q.dx=x<512?1:-1;Q.y=y;c.snd?.splat(.4);const [X,Y,Z]=c.at(x,y);c.spray(X,Y,Z,24,{c:SNOW,v:2,g:4,s:.09,life:.8});Q.next=Math.min(Q.next,c.now-c.T0+1.0)}},
 throwAt(c,S){const u=.25+rnd()*.5,v=.25+rnd()*.42,r=.13+rnd()*.07;c.pane.blob(u,v,r,1);for(let i=0;i<9;i++){const a=rnd()*6.28,d=r*(.7+rnd()*1.0);c.pane.blob(u+Math.cos(a)*d,v+Math.sin(a)*d*.8,.02+rnd()*.045,.95)}c.pane.blob(u+(rnd()-.5)*.05,v+r*1.0,.05,.9);S.splat(.8);c.jolt(1.1,u<.5?1:-1);const [X,Y]=W(u,v);c.spray(X,Y,.2,26,{c:SNOW,v:2.6,g:4,s:.09,life:.9})},
 act(c,P,el,dt,S){c.snd=S;c.pane.tick(dt);const Q=c.Q,h=c.now-(Q.hit??-9);if(!c.pane.held&&c.pane.cover>0)c.pane.fade(dt*.012);
  {const q=ss(0,.06,h)*(1-ss(.1,.7,h));P.roll+=q*.16*(Q.dx||1);P.pitch-=q*.10}
  if(c.vis&&c.w>.9&&(snowman.stages[c.stage].on||el>3)&&el>Q.next){Q.next=el+16+rnd()*8;Q.th=c.now;}
  const t=c.now-(Q.th??-9);{const w=ss(0,.35,t)*(1-ss(.42,.5,t)),r=ss(.42,.5,t)*(1-ss(.6,1.1,t));P.roll+=-.16*w+.12*r;P.pitch+=-.10*w+.12*r;P.hz+=r*24}if(t>.62&&Q.fx!==Q.th&&Q.th){Q.fx=Q.th;if(c.vis)snowman.throwAt(c,S)}
  P.roll+=Math.sin(c.now*.7)*.03;P.yaw+=Math.sin(c.now*.47)*.05;
  if(c.stage===1){P.hy=-6-5*Math.sin(c.now*.9);if(once(c,'s',1.2))S.creak(.12,.4)}
  if(c.stage===3){const a=el-.7,s=snowman.stages[3],l=ss(0,.45,a)*ss(.25,.8,c.f);c.place(s,mix(s.z,.02,l),1+.19*l,-.06*l);P.hz+=20+l*30;P.hx=Math.sin(c.now*.8)*10}},
 swing(c){},onBack:[S=>{S.walk(3,.2,.3,.3,.3)},S=>{S.splat(.4);S.walk(4,.2,.1,.3,.6)},S=>S.walk(5,.05,.2,.34,.4),S=>{S.splat(.3)}]};

// ------------------------------------------------------------------ The Elf
export const elf={id:'elf',name:'The Elf',pupil:1.3,hold:.55,gaze:.7,turn:.07,H:1184,depth:room(.5,.44,0.46,1.87),vignette:.65,wind:.02,air:{kind:'motes',n:100},
 fig:{pop:[[240,0],[735,0],[735,230],[665,300],[605,345],[520,388],[440,345],[368,300],[255,250]],ctr:[512,460],hwp:[340,450,130,.8],pivot:[0,40,-60],lid:[1,1,1],iris:[7.6,[.70,.48,.15],[.28,.20,.07]],sclera:[.76,.68,.58],rc:[512,512],
  eyes:[{c:[472,234.5,17.5,.08],h:[8.2,4.6],i:[469,233]},{c:[557,226.5,16.5,-.26],h:[8.6,4.6],i:[557.2,224.4]}],cheek:[472,304,574,288],brow:[470,205,5,1],breathAt:[520,310]},
 light:warmL,figGL:{HW:'hw=max(hw,smoothstep(330.,290.,p.y));'},
 stages:[{on:1,an:[512,6],at:[.5,.14],s:.00475,z:-.55,dim:.95},{on:1,an:[512,300],at:[.5,.30],s:.0056,z:-.4,rz:Math.PI,dim:.9},{on:0,dim:1.05},{on:1,pop:1,an:[515,240],at:[.5,.44],s:.0088,z:-.25,pitch:.06,dim:.6}],
 back:{font:'176px "Milonga"',fy:446,ink:'#1d2a18',accent:'#2c6338',mark:ic(x=>{for(let i=0;i<8;i++){x.rotate(Math.PI/4);x.fillRect(-5,-30,10,14)}x.beginPath();x.arc(0,0,21,0,7);x.arc(0,0,8,0,7,true);x.fill()}),head:'Card the Twentieth',sub:'who fixes what you break',p:['He has worked in the shop for four hundred years and has never been thanked for a yo-yo. He makes the toys, mends the sleigh and, lately, looks after these cards.','If the border hangs crooked, wait. He has noticed. He notices everything.'],rows:[['Works','nights, mostly the one'],['Carries','a hammer and a spare hammer'],['Charges','one biscuit']],lines:['The gold has come loose again.','He is checking the top edge.','Back in five minutes.','He is checking you, now.']},
 setup(c){c.X={rz:0,to:0,n:0,lane:1}},
 onStage(c,k){if(!c.X)return;const X=c.X;X.to=X.rz=k===2?.045:.036*(k%2?-1:1);X.v=0;X.n=0;X.hit=null;X.next=2.2},
 poke(c,w,m){if(m<8)return;const X=c.X,s=elf.stages[c.stage];const [,y]=picAt(s,w);if(s.on&&c.stage!==1&&X.n<6&&y>0)X.next=0,X.tp=c.now},
 act(c,P,el,dt,S){c.snd=S;const X=c.X,s=elf.stages[c.stage];c.lane.scale.setScalar(1.07);c.lane.position.set(0,-WIN.c*.07,0);
  // the loose frame swings on one nail until he has knocked it straight
  X.v=(X.v||0)+((X.to-X.rz)*220-X.v*9)*dt;X.rz+=X.v*dt;for(const m of[c.front,c.open,c.inner,c.edge])m.rotation.z=X.rz*ss(.2,.9,c.f);
  if(c.vis&&c.w>.9&&s.on&&el>X.next&&X.n<(c.stage===3?0:6)){X.hit=c.now;X.n++;X.next=el+(X.n%3===0?1.5:.52);X.to*=X.n>=6?0:.62;X.v+=(X.n%2?1:-1)*.5;S.knock(.55);c.jolt(.35);const o=[[-2.2,3],[2.2,3],[-2.2,-2],[2.2,-2],[0,3.15],[-2.25,.5]][X.n%6];c.spray(o[0],o[1],.15,16,{c:GOLD,v:2.4,g:6,s:.05,life:.55})}
  if(X.n>=6&&!X.done){X.done=1;setTimeout(()=>S.jingle(.4,2),350)}if(X.n<6)X.done=0;
  const a=c.now-(X.hit??-9),h=ss(0,.05,a)*(1-ss(.08,.36,a));P.pitch+=.09*h;P.lid=Math.max(P.lid,h*.75);P.hy-=9*h;const busy=X.n>0&&X.n<6&&s.on&&c.stage<2;if(busy){P.gx=X.n%2?-.9:.9;P.gy=-.5;P.brow-=.4;P.yaw+=(X.n%2?-1:1)*.09}else if(X.n>=6){P.smile+=.4;P.brow+=.3}
  P.roll+=Math.sin(c.now*.6)*.025;
  if(c.stage===1){P.rz=Math.PI+Math.sin(c.now*1.1)*.05;const q=ss(.5,1.1,el);c.place(s,s.z,1,1.6*(1-q));if(!busy){P.gx=null}}
  if(c.stage===2){if(once(c,'k',2))for(let i=0;i<5;i++)S.knock(.18,i*.42);if(el>9&&X.to){X.to=0;S.knock(.5)}}
  if(c.stage===3){const b=el-.8,l=ss(0,.4,b)*ss(.25,.8,c.f);c.place(s,mix(s.z,.02,l),1+.14*l,-.03*l);P.hz=22+l*24;P.smile=.1;const q=b-1.2;if(q>0&&q<3){P.gx=Math.sin(q*2.6)*.9;P.gy=.2;P.roll+=Math.sin(q*1.3)*.09;P.lid=.18;P.brow=-.6}else if(q>=3){P.smile=.55;P.brow=.5;const w=(q-3)%6;P.bl=ss(.2,.32,w)*(1-ss(.6,.74,w))}X.to=0;if(once(c,'t',3))S.tock(.3)}},
 onBack:[S=>{for(let i=0;i<4;i++)S.knock(.3,.4+i*.3)},S=>{S.knock(.4,.4);S.jingle(.3,1,.6)},S=>S.creak(.25,.7,.3),S=>S.knock(.3,.5)]};

// ------------------------------------------------------------------ The Gingerbread Man
const BITES=[[660,70],[330,565],[760,900],[640,480]];
export const ginger={id:'ginger',lean:0,name:'The Gingerbread Man',hold:.35,turn:.05,H:1184,depth:room(.5,.50,0.46,1.58),vignette:.5,wind:.02,air:{kind:'motes',n:90},
 fig:{ctr:[512,512],rc:[512,980],hwp:[3000,3100,900,0],pivot:[0,0,-20],breathAt:[500,300]},
 light:{amb:[.78,.72,.66],key:[.46,.34,.22],keyDir:[-.6,.5,.6],fill:[.26,.18,.12],fillDir:[.7,.2,.6],rim:[1.0,.62,.30],gain:1.0},
 uniforms:{bit:()=>0,ink2:()=>null},
 figGL:{DECL:`uniform float bit;float munch(vec2 q,vec2 c,float s){float d=1e3;for(int i=0;i<5;i++){float a=float(i)*1.2566+s;d=min(d,length(q-c-vec2(cos(a),sin(a))*30.)-34.);}return min(d,length(q-c)-46.);}`,
  PAINT:`for(int i=0;i<2;i++){vec2 e=i==0?vec2(442.8,204.6):vec2(566.6,203.4);float bl=i==0?blink.x:blink.y;if(length(q-e)<39.){c=mix(c,vec3(.90,.89,.86)*(1.-.0016*length(q-e)),smoothstep(28.,24.,length(q-e)));n=normalize(vec3((q-e)*vec2(.012,-.012),1.));vec2 g=gaze*vec2(13.,11.);vec2 r=(q-e-g);r.y/=max(.16,1.-bl*.9);float d=length(r);c=mix(c,vec3(.020,.016,.018),smoothstep(20.5,18.5,d));c+=vec3(.95)*smoothstep(5.5,3.,length(r-vec2(-6.,-7.)))+vec3(.35)*smoothstep(9.,2.,length(r-vec2(5.,8.)))*smoothstep(20.,17.,d);}}
   if(bit>0.){float m=1e3;${BITES.map(([x,y],i)=>`if(bit>${i}.5)m=min(m,munch(q,vec2(${x}.,${y}.),${i}.7));`).join('')}if(m<0.)a=0.;else if(m<11.)c=mix(c,vec3(.80,.55,.30)*(.7+.6*vn(q*.35)),smoothstep(11.,5.,m)*.85);}`},
 stages:[{on:1,an:[512,985],at:[.5,.90],s:.00330,z:-.45,dim:1},{on:1,an:[512,985],at:[.5,.96],s:.0052,z:-.4,dim:.9},{on:1,pop:1,an:[512,985],at:[.5,.86],s:.0021,z:-.2,dim:.95}],
 back:{font:'100px "Henny Penny"',fy:428,accent:'#9a4a17',mark:ic(x=>{x.beginPath();x.arc(0,-16,13,0,7);x.fill();x.lineCap='round';x.lineWidth=13;x.beginPath();x.moveTo(-18,2);x.lineTo(18,2);x.moveTo(0,0);x.lineTo(-10,24);x.moveTo(0,0);x.lineTo(10,24);x.stroke()}),head:'Card the Fourteenth',sub:'who would rather not be eaten',p:['He came out of the oven at four, got his buttons at ten past and was out of the door by quarter past. He has been running since a magazine first printed his story in 1875.','He is fast, he is rude and he is delicious, which is most of the trouble.'],rows:[['Made with','ginger, treacle and nerve'],['Runs from','everyone, foxes especially'],['Best','caught warm']],lines:['Catch him. Tap fast.','He says you were lucky.','He has got out of the card.']},
 setup(c){c.G={x:0,v:0,hop:0,b:0,t:0,dir:1,ph:0,run:0}},
 onStage(c){if(c.G){c.G.x=0;c.G.v=0;c.G.run=0;c.G.ph=0;c.G.tx=0}},
 poke(c,w,m){const G=c.G,s=ginger.stages[c.stage];if(c.stage===2)return;const px=c.FU.pos.value,sc=c.FU.sc.value,X=(w[0]-.5)*WIN.x,Y=WIN.c+(.5-w[1])*WIN.y,x=512+(X-px.x)/sc,y=985-(Y-px.y)/sc;const inb=x>180&&x<840&&y>20&&y<1010;
  if(m>=8&&inb&&c.now-G.t>.6)ginger.bite(c,x<512?1:-1);else if(Math.abs(x-512)<620&&y>-150&&c.now-(G.fl||-9)>.35){G.fl=c.now;G.run=1.1;G.dir=x<512?1:-1}},
 bite(c,d){const G=c.G;G.t=c.now;G.b=G.b>=4?1:G.b+1;c.FU.bit.value=G.b;c.snd?.crunch(.7);const [X,Y,Z]=c.at(...BITES[G.b-1]);c.spray(X,Y,Z,26,{c:[[.86,.55,.24],[.70,.40,.15],[1,.98,.95]],v:2,g:5,s:.06,life:.8});c.jolt(.5);G.run=1.6;G.dir=d;G.ow=c.now;if(G.b===4)G.reset=c.now+7},
 act(c,P,el,dt,S){c.snd=S;const G=c.G,s=ginger.stages[c.stage];if(G.reset&&c.now>G.reset){G.reset=0;G.b=0;c.FU.bit.value=0;S.jingle(.4,2)}
  const lim=c.stage===1?.75:1.25;
  if(c.stage===2){// round and round the gold edge
   const X0=2.02,Y0=2.55,Y1=-1.95,per=[2*X0,Y0-Y1,2*X0,Y0-Y1],tot=per.reduce((a,b)=>a+b);const go=ss(.9,1.4,el);G.ph+=dt*go*2.3*(1+.5*Math.sin(c.now*.7));let d=G.ph%tot,x,y,a;
   if(d<per[0]){x=-X0+d;y=Y1;a=0}else if((d-=per[0])<per[1]){x=X0;y=Y1+d;a=Math.PI/2}else if((d-=per[1])<per[2]){x=X0-d;y=Y0;a=Math.PI}else{d-=per[2];x=-X0;y=Y0-d;a=-Math.PI/2}
   let r=G.a??0,k=Math.atan2(Math.sin(a-r),Math.cos(a-r));G.a=r+k*Math.min(1,dt*9);const h=hop(G.ph,.42),nx=-Math.sin(G.a),ny=Math.cos(G.a);c.FU.pos.value.set(x+nx*(h*.20-.02),y+ny*(h*.20-.02),.45);P.rz=G.a+Math.sin(G.ph/.42*Math.PI)*.16-.10;P.yaw=.25;if(go>.5&&every(c,'st',.24))S.tap(.13);
   P.hz=0;return}
  G.run=Math.max(0,G.run-dt);const idle=G.run<=0;if(idle&&every(c,'wan',2.6)){G.tx=(rnd()-.5)*lim*1.4}const tgt=idle?(G.tx||0):G.x+G.dir*2;G.v+=((clamp(tgt,-lim,lim)-G.x)*(idle?5:14)-G.v*(idle?4.2:5))*dt;G.x=clamp(G.x+G.v*dt,-lim-.1,lim+.1);if(!idle&&Math.abs(G.x)>lim*.96)G.dir*=-1;
  const sp=clamp(Math.abs(G.v)/1.4),bt=clamp(sp+.0);G.hop+=dt*(1.6+sp*2.2)*(sp>.08||idle?1:1);const hh=Math.abs(Math.sin(G.hop*Math.PI))*(.05+.32*bt),low=Math.abs(Math.sin(G.hop*Math.PI))<.12;if(low&&!G.lw&&sp>.1&&c.vis)S.tap(.10+.12*sp);G.lw=low;
  c.place(s,s.z,1,hh,G.x*(1-s.z/17));P.rz=Math.sin(G.hop*Math.PI)*(.035+.10*bt)*(Math.floor(G.hop)%2?1:-1)-G.v*.06;P.yaw=clamp(G.v*.16,-.35,.35);const o=c.now-(G.ow??-9);if(o<1){P.gx=G.dir*-.9;P.gy=-.4;P.bl=P.br=ss(0,.05,o)*(1-ss(.25,.4,o))}
  P.breath=0},
 onBack:[S=>{for(let i=0;i<9;i++)S.tap(.2,0),S.puff(1100,700,.03,.3,.3+i*.14,1.6)},S=>S.crunch(.3),S=>{for(let i=0;i<12;i++)S.puff(1100,700,.03,.3,.2+i*.12,1.6)}]};
export {far,ic,once,every,W,warmL,nightL,GOLD,SNOW};
