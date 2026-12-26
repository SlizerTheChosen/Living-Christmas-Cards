import {clamp,mix,ss,rnd,rot,fuss,WIN,picAt,met,left} from './engine.js';
const room=(vx,vy,inn,z,p=.85)=>(x,y)=>{const m=Math.max(x>vx?(x-vx)/(1-vx):(vx-x)/vx,y>vy?(y-vy)/(1-vy):(vy-y)/vy);return -z*(1-Math.pow(clamp((m-inn)/(1-inn)),p))};
const up=(n,o=12)=>n.map(([m,l])=>[m&&m+o,l]);
const holly=(ink)=>x=>{for(const s of[-1,1]){x.save();x.scale(s,1);x.rotate(-.25);x.beginPath();x.moveTo(4,0);x.quadraticCurveTo(14,-15,26,-12);x.quadraticCurveTo(34,-18,44,-4);x.quadraticCurveTo(34,10,26,8);x.quadraticCurveTo(14,14,4,0);x.fillStyle='#24512f';x.fill();x.restore()}x.fillStyle='#a11d1d';for(const [a,b] of[[-6,2],[6,2],[0,-7]]){x.beginPath();x.arc(a,b,6.5,0,7);x.fill()}};
const flake=x=>{x.lineWidth=3.2;x.lineCap='round';for(let i=0;i<6;i++){x.rotate(Math.PI/3);x.beginPath();x.moveTo(0,0);x.lineTo(0,-30);x.moveTo(0,-17);x.lineTo(-8,-25);x.moveTo(0,-17);x.lineTo(8,-25);x.stroke()}};
const hooves=x=>{for(const s of[-1,1]){x.save();x.translate(s*15,0);x.rotate(s*.16);x.beginPath();x.moveTo(-9,20);x.bezierCurveTo(-15,0,-7,-22,s*4,-26);x.bezierCurveTo(9,-14,12,6,8,20);x.closePath();x.fill();x.restore()}};

// ------------------------------------------------------------------ Jack Frost
const jack={id:'jack',pupil:1.3,hold:.9,gaze:.7,turn:.06,name:'Jack Frost',H:1184,depth:room(.5,.56,.42,1.7),vignette:.55,wind:.06,foil:[.86,1.06,1.5],tex:{frost:'frost'},
 fig:{ctr:[520,450],hwp:[335,445,100,1],pivot:[0,50,-50],lid:[1,1,1],iris:[8.7,[.45,.70,.90],[.16,.36,.62]],sclera:[.80,.78,.80],jaw:16,
  eyes:[{c:[478,255.4,20,0],h:[10.3,5.4],i:[476.1,252.4]},{c:[556.8,246.4,19,-.217],h:[11.7,7.7],i:[558.6,243.9]}],
  mouth:[[487,337],[501,341.7],[516,342],[530,340.7],[543,336],[556,329],[570,314.3]],cheek:[488,336,569,315],brow:[474,236,6,1],breathAt:[522,342]},
 light:{amb:[.72,.79,.92],key:[.42,.50,.62],keyDir:[-.6,.5,.6],fill:[.62,.38,.16],fillDir:[.8,.1,.5],rim:[1.0,.62,.26],gain:1.08},
 stages:[{on:1,an:[520,6],at:[.5,.045],s:.0056,z:-.6,dim:.92},{on:1,an:[522,285],at:[.5,.47],s:.0099,z:-.12,pitch:.06,smile:.25,brow:-.3,dim:.8},{on:0,dim:1.08},{on:1,an:[520,280],at:[.17,.47],s:.0079,z:-.35,roll:-.26,yaw:.10,smile:.2,dim:.92}],
 breath:{color:0xe4f2ff},tune:{bpm:84,notes:up([[69,1.5],[70,.5],[72,1],[69,1],[67,2],[65,2],[67,1.5],[69,.5],[67,1],[62,1],[67,4],[69,1.5],[70,.5],[72,1],[69,1],[67,2],[65,2],[67,1],[69,1],[67,1.5],[65,.5],[65,4]])},
 back:{font:'176px "Macondo Swash Caps"',fy:446,ink:'#14243c',accent:'#2b5d93',mark:flake,head:'Card the First',sub:'who paints the windows at night',p:['Before anyone wakes, he goes from house to house and draws on the glass. Ferns, feathers and stars, never the same one twice.','He means no harm by it. The cold nose and the numb fingers are only how he says good morning.'],rows:[['Comes','with the first hard frost'],['Carries','nothing, he is always in a hurry'],['Stopped by','one warm finger']],lines:['Wipe the glass. He hates that.','He was here a second ago.','Look again, but closer.','He will not hold still for a portrait.']},
 setup(c,T,{ST,U,plainV,NOISE}){const cv=document.createElement('canvas');cv.width=192;cv.height=256;const x=cv.getContext('2d',{willReadFrequently:true});x.fillStyle='#000';x.fillRect(0,0,192,256);const tx=new T.CanvasTexture(cv);tx.colorSpace=T.NoColorSpace;
  const u={fr:c.FU.frost,wp:{value:tx},bg:{value:c.worlds[0]},lv:{value:.24},tl:c.FU.tilt,t:U.t,print:U.print,sg:{value:0}};
  const m=new T.Mesh(new T.PlaneGeometry(WIN.x*1.01,WIN.y*1.01),new T.ShaderMaterial({...ST,uniforms:u,transparent:true,depthWrite:false,depthTest:false,vertexShader:plainV,fragmentShader:`varying vec2 u;uniform sampler2D fr,wp,bg;uniform float lv,t,print,sg;uniform vec2 tl;${NOISE}
   void main(){vec2 e=vec2(1./768.,1./1024.);vec4 f=texture2D(fr,u);float wv=texture2D(wp,u+(vec2(vn(u*60.),vn(u*60.+9.))-.5)*mix(.018,.007,sg)).r;float ic=smoothstep(0.,.085,lv*1.10-f.r-.03),wd=smoothstep(.22,.62,wv),cov=ic*(1.-wd);float ink=ic*wd*sg*.74;if(cov+ink<.004)discard;
   float gx=texture2D(fr,u+vec2(e.x*1.5,0.)).g-texture2D(fr,u-vec2(e.x*1.5,0.)).g,gy=texture2D(fr,u+vec2(0.,e.y*1.5)).g-texture2D(fr,u-vec2(0.,e.y*1.5)).g;vec3 n=normalize(vec3(-gx*1.6,-gy*1.6,1.));
   vec3 b=textureLod(bg,u,5.2).rgb*.62+textureLod(bg,u,6.6).rgb*.38;vec3 H=normalize(normalize(vec3(-.5+tl.x*2.2,.5-tl.y*2.2,.7))+vec3(0.,0.,1.));float sp=pow(max(0.,dot(n,H)),34.);
   vec3 c=mix(b*1.05+vec3(.05,.08,.12),vec3(.90,.95,1.),.16+.66*f.g);c+=sp*vec3(1.,.93,.80)*.55*f.g;float tw=h21(floor(u*vec2(300.,400.)));c+=step(.9965,tw)*pow(.5+.5*sin(t*2.+tw*900.+tl.x*30.),8.)*1.2;
   float ridge=smoothstep(.10,.24,wv)*smoothstep(.55,.30,wv);c+=ridge*.20;float al=cov*(.70+.28*f.g+ridge*.2);c=mix(vec3(.03,.09,.24),c,al/max(.001,al+ink));gl_FragColor=vec4(c,clamp(al+ink,0.,1.));}`}));
  m.position.set(0,WIN.c,-.01);c.add(m,7);c.ice={m,u,cv,x,tx,lv:.24,ph:'idle',t:0,clear:0,poll:0,fade:0,last:null}},
 touch(c,k,w){const I=c.ice;if(k==='down'){if(I.lv<.42||!c.vis)return false;I.last=w;return true}if(k==='up'){I.last=null;return}const x=I.x,a=I.last||w;x.globalCompositeOperation='lighter';x.lineCap='round';for(const [lw,al] of[[30,.22],[22,.45],[15,1]]){x.strokeStyle=`rgba(255,255,255,${al})`;x.lineWidth=lw;x.beginPath();x.moveTo(a[0]*192,a[1]*256);x.lineTo(w[0]*192+.01,w[1]*256);x.stroke()}x.globalCompositeOperation='source-over';const v=Math.hypot(w[0]-a[0],w[1]-a[1]);if(v>.012&&c.now-(I.rub||0)>.085){I.rub=c.now;c.snd?.rub(clamp(v*4))}I.last=w;I.tx.needsUpdate=true},
 sign(c,q){const I=c.ice,x=I.x,st=c.stage;x.globalCompositeOperation='lighter';x.strokeStyle='#fff';x.fillStyle='#fff';x.lineCap='round';x.lineWidth=11;
  if(st===2){x.save();x.beginPath();x.rect(0,0,14+q*170,256);x.clip();x.translate(96,118);x.rotate(-.09);x.font='62px "Macondo Swash Caps"';x.textAlign='center';x.lineJoin='round';x.lineWidth=1.5;for(const [s,a,b] of[['Catch',0,0],['me!',8,60]]){x.fillText(s,a,b);x.strokeText(s,a,b)}x.restore()}
  else{const cx=st===3?120:96,cy=112,r=46;x.beginPath();x.arc(cx,cy,r,-Math.PI/2,-Math.PI/2+Math.PI*2*clamp(q/.5));x.stroke();if(q>.55){x.beginPath();x.arc(cx-16,cy-12,6,0,7);x.fill()}if(q>.65){x.beginPath();x.arc(cx+16,cy-12,6,0,7);x.fill()}if(q>.7){x.beginPath();x.arc(cx,cy+2,25,Math.PI*.12,Math.PI*(.12+.76*clamp((q-.7)/.28)));x.stroke()}}
  x.globalCompositeOperation='source-over';I.tx.needsUpdate=true},
 act(c,P,el,dt,S){const I=c.ice,s=jack.stages[c.stage];c.snd=S;I.m.visible=c.vis;I.t+=dt;const go=p=>{I.ph=p;I.t=0};
  I.poll-=dt;if(I.poll<0){I.poll=.25;const d=I.x.getImageData(0,0,192,256).data;let a=0,n=0;for(let i=0;i<d.length;i+=4*37){a+=Math.min(1,d[i]/110);n++}I.clear=a/n;
   // wiped glass slowly freezes over again
   if(!I.last&&I.ph!=='sign'&&I.ph!=='seen'){I.x.globalCompositeOperation='source-over';I.x.fillStyle='rgba(0,0,0,.022)';I.x.fillRect(0,0,192,256);I.tx.needsUpdate=true}}
  if(c.w<.95||!c.vis){if(!c.vis&&I.ph!=='idle'){go('idle');I.lv=Math.min(I.lv,.34);I.x.fillStyle='#000';I.x.fillRect(0,0,192,256);I.tx.needsUpdate=true}I.u.lv.value=I.lv;return}
  if(I.ph==='idle'){I.lv+=(.24-I.lv)*dt*.8;if(I.t>(s.on?4.2:3.2)&&el>2.6)go(s.on?'blow':'grow')}
  if(I.ph==='blow'){const q=ss(0,.35,I.t)*(1-ss(1.25,1.6,I.t));P.smile-=q*.35;P.brow-=q*.4;P.pitch+=q*.10;P.hz+=q*18;P.lid=q*.10;if(!I.puffed&&I.t>.3){I.puffed=1;c.puff(7,1.9);S.breath(0,.5)}if(I.t>1.5){I.puffed=0;go('grow')}}
  if(I.ph==='grow'){I.lv=Math.min(1.12,I.lv+dt*(I.lv<.5?.20:.125));if(rnd()<dt*26*ss(.2,.9,I.lv))S.ice(.018);P.smile+=.2*ss(0,2,I.t);if(I.lv>=1.12&&I.clear<.22&&I.t>1)go('swap');else if(I.lv>=1.12&&I.clear>.42)go('seen')}
  if(I.ph==='swap'&&I.t>.9){c.setStage((c.stage+1)%4);go('sign');I.q=0}
  if(I.ph==='sign'){const q=clamp((I.t-.7)/2.1);if(q>0&&I.q<1){I.q=q;jack.sign(c,q);if(rnd()<dt*9)S.rub(.12)}if(I.t>3.2)go('hold')}
  if(I.ph==='hold'){if(I.clear>.34)go('seen');else if(I.t>13)go('melt')}
  if(I.ph==='seen'){if(c.stage===1&&I.t<.6)P.br=ss(0,.12,I.t)*(1-ss(.36,.5,I.t));if(I.t>6.5)go('melt')}
  if(I.ph==='melt'){I.lv+=(.22-I.lv)*dt*1.1;if(I.t>3.4){I.x.fillStyle='#000';I.x.fillRect(0,0,192,256);I.tx.needsUpdate=true;go('idle')}}
  I.u.lv.value=I.lv;I.u.sg.value+=((I.ph==='sign'||(I.ph==='hold'&&!I.last)?1:0)-I.u.sg.value)*Math.min(1,dt*7);
  {const a=c.now-(I.pk??-9),q=ss(0,.07,a)*(1-ss(.45,.8,a));P.lid=Math.max(P.lid,q*.92);P.hz-=q*22;P.pitch-=q*.09;P.brow+=q*.5}
  if(c.stage===1){P.hz+=10;P.pitch+=Math.sin(c.now*.9)*.02}if(c.stage===3){P.roll+=Math.sin(c.now*.8)*.05;P.hx=-26*(1-ss(.2,1.1,I.ph==='seen'?I.t:9))}
  if(c.stage===0){P.smile+=ss(4,16,el)*.25;P.roll+=Math.sin(c.now*.43)*.035}},
 poke(c,w,m){const s=jack.stages[c.stage],I=c.ice;if(!s.on||I.lv>.4||m<2||c.now-(I.pk||-9)<3)return;const [x,y]=picAt(s,w);if(Math.hypot(x-522,y-290)<42){I.pk=c.now;c.puff(8,1.5);for(let i=0;i<9;i++)setTimeout(()=>c.snd?.ice(.03),i*45)}},
 onBreath(c,inn){if(!inn&&c.stage!==1)c.puff(2,.6)},
 onBack:Array(4).fill(S=>{for(let i=0;i<14;i++)setTimeout(()=>S.ice(.03),200+i*90+Math.random()*120);S.walk(5,.05,.16,.34,.9)})};

// ------------------------------------------------------------------ Santa Claus
const santa={id:'santa',pupil:1.45,hold:.55,tex:{boots:'boots'},gaze:.62,turn:.06,name:'Santa Claus',H:1184,worlds:2,depth:room(.47,.42,.36,2.9),vignette:.7,wind:.03,air:{kind:'motes',n:110},
 fig:{ctr:[510,430],hwp:[390,610,150,1],pivot:[0,-10,-80],lid:[.98,1,1],iris:[8.2,[.68,.47,.21],[.30,.21,.09]],sclera:[.74,.68,.62],
  eyes:[{c:[471.2,217.5,16.2,.20],h:[9.0,4.6],i:[471,215]},{c:[561.2,232.4,17.4,.08],h:[8.9,4.6],i:[561.4,230]}],cheek:[446,268,588,280],brow:[466,188,5,1],breathAt:[508,320]},
 light:{amb:[.70,.65,.60],key:[.58,.40,.22],keyDir:[-.8,.25,.5],fill:[.36,.24,.13],fillDir:[.7,-.1,.6],rim:[1.0,.55,.20],gain:1.0},
 uniforms:{ink:()=>null,cap:()=>0},
 figGL:{DECL:'uniform sampler2D ink;uniform float cap;',
  POPCUT:'al*=p.y<290.?1.:smoothstep(286.,306.,p.x)*(p.y<356.?1.:smoothstep(724.,700.,p.x));',
  // the bell is a solid thing: it turns on its ring, nothing around it bends
  WARP:`if(q.x>690.&&q.x<785.&&q.y>296.&&q.y<366.){vec2 d=q-vec2(733.,291.);float cs=cos(cap),sn=sin(cap);vec2 r=vec2(733.,291.)+vec2(cs*d.x+sn*d.y,-sn*d.x+cs*d.y);bool now=length(r-vec2(737.,326.))<25.||(abs(r.x-733.)<11.&&r.y<306.);bool was=length(q-vec2(737.,326.))<26.;if(now)q=r;else if(was)q=vec2(1000.,30.);}`,
  PAINT:`{vec2 k=vec2((q.x-262.)/492.,(q.y-566.)/320.);if(k.x>0.&&k.x<1.&&k.y>0.&&k.y<1.)c=mix(c,vec3(.11,.055,.03),texture2D(ink,vec2(k.x,1.-k.y)).r*.9);metal=max(metal,smoothstep(27.,22.,length(q-vec2(737.,326.))));}`},
 worldGL:{WARP:`vec2 P=vec2(v.x*768.,(1.-v.y)*1024.);{float k=exp(-dot((v-vec2(.51,.50))/vec2(.075,.055),(v-vec2(.51,.50))/vec2(.075,.055)));v.x+=(vn(vec2(u.x*34.,u.y*20.-t*3.2))-.5)*.020*k;v.y+=(vn(vec2(u.x*30.+7.,u.y*18.-t*3.6))-.5)*.022*k;}
`,
  DECL:'uniform sampler2D boots;vec4 bt(vec2 p,float half_){if(p.x<232.||p.x>491.||p.y<296.||p.y>515.)return vec4(0.);return texture2D(boots,vec2(((p.x-232.)/260.+half_)*.5,1.-(p.y-296.)/220.));}',
  MIX:`if(ev>0.&&P.x>226.&&P.x<498.&&P.y>296.&&P.y<516.){vec3 b=texture2D(m2,v).rgb;c=b;if(ev2<1.&&P.y>320.){for(int L=0;L<2;L++){float cx=L==0?308.:416.,s=sin(t*8.5+(L==0?0.:2.6))*ev*.13;vec2 pv=vec2(cx,330.),d=P-pv;d.y+=ev2*185.;float cs=cos(s),sn=sin(s);
    vec2 A=pv+vec2(cs*d.x+sn*d.y,-sn*d.x+cs*d.y);if(L==0?A.x<363.:A.x>=363.){vec4 k=bt(A,0.);c=mix(c,k.rgb,k.a);}}c=mix(c,b,bt(P,1.).a);}}`,
  FX:`c+=vec3(1.,.42,.10)*exp(-dot((u-vec2(.51,.49))/vec2(.26,.17),(u-vec2(.51,.49))/vec2(.26,.17)))*(.05+.09*vn(vec2(t*6.,2.)));`},
 stages:[{on:1,an:[510,4],at:[.5,.030],s:.00528,z:-.6,dim:.82},{on:0,world:1,dim:1.05},{on:1,pop:1,an:[512,250],at:[.5,.44],s:.0076,z:-.35,pitch:.10,smile:.5,dim:.62}],
 tune:{bpm:116,notes:up([[69,1],[69,1],[69,1],[69,1],[67,1],[67,1],[67,2],[65,1],[65,1],[65,1],[65,1],[69,4],[62,1],[62,1],[62,1],[62,1],[60,1],[60,1],[65,2],[67,1],[65,1],[67,1],[69,1],[67,4],[69,1],[69,1],[69,1],[69,1],[67,1],[67,1],[67,2],[65,1],[65,1],[65,1],[65,1],[69,4],[62,1],[62,1],[62,1],[62,1],[60,1],[60,1],[65,2],[67,1],[65,1],[67,1],[69,1],[65,4]])},
 back:{font:'158px "Berkshire Swash"',fy:440,accent:'#8c1a1a',mark:holly(),head:'Card the Twenty-Fourth',sub:'who is already on his way',p:['He has one night, one sleigh and every chimney in the world. Nobody has ever caught him at it, though plenty have found the crumbs.','He keeps a list and he checks it twice. Watch the parchment, it writes itself, and it never gets anything wrong.'],rows:[['Comes','while you are asleep'],['Carries','a sack that is never empty'],['Leaves','crumbs, soot and presents']],lines:['Your name is on the list.','Look up the chimney. Quickly.','He knows you are awake.']},
 setup(c,T){const cv=document.createElement('canvas');cv.width=984;cv.height=640;const x=cv.getContext('2d'),tx=new T.CanvasTexture(cv);tx.colorSpace=T.NoColorSpace;c.FU.ink.value=tx;c.L={x,tx,lines:[],q:0,cap:0,cv:0,go:9,page:0}},
 // what he knows about you. Every line is true: the clock, the calendar, and what you really did
 facts(c,page){const L=c.L,d=new Date(),h=d.getHours(),m=String(d.getMinutes()).padStart(2,'0'),n=c.turns||0,k=fuss(),xm=new Date(d.getFullYear(),11,25);if(d>=new Date(d.getFullYear(),11,26))xm.setFullYear(xm.getFullYear()+1);const days=Math.max(0,Math.ceil((xm-d)/864e5)),others=[['krampus','Krampus'],['jack','Jack Frost']],new_=others.find(o=>!met().includes(o[0]));
  if(page===1)return['Also',`Been staring for ${Math.round(c.now)} seconds`,new_?`Has not met ${new_[1]} yet`:'Has met the others. Brave.',days===0?'It is Christmas. Go!':days===1?'One more sleep':`${days} sleeps to go`];
  if(page===2)return['Note',L.tk?`Tickled my beard ${L.tk===1?'once':L.tk+' times'}`:'Has not tickled my beard',left()?'Wandered off, but came back':'Has not looked away once',L.tk?'Do it again':'Go on, then'];
  return['You',h<5||h>=23?`Still awake at ${h}:${m}`:h<11?`Up early, ${h}:${m}`:h<18?`Not at work at ${h}:${m}`:`By the fire at ${h}:${m}`,n===0?'Has not turned me over yet':n===1?'Turned me over once':`Turned me over ${n} times`,k>=5?'Naughty, very naughty':k>=3?'Verdict: cannot sit still':'Verdict: nice']},
 poke(c,w,m){const L=c.L,s=santa.stages[c.stage];if(!s.on||m<1.5)return;const [x,y]=picAt(s,w);if(Math.hypot(x-737,y-322)<48&&c.now-(L.bp||-9)>.25){L.bp=c.now;L.cv+=(x<737?1:-1)*7;c.snd?.jingle(.55,1);return}
  if(((x-508)/150)**2+((y-430)/120)**2<1&&c.now-(L.tick||-9)>2.6){L.tick=c.now;L.tk=(L.tk||0)+1;c.snd?.jingle(.4,4,.05)}},
 write(c,q){const L=c.L,x=L.x;x.globalAlpha=1;x.fillStyle='#000';x.fillRect(0,0,984,640);x.globalAlpha=L.fade??1;x.fillStyle='#fff';x.strokeStyle='#fff';x.textBaseline='alphabetic';let left=q;L.lines.forEach((s,i)=>{const y=[118,262,398,570][i];let f=[132,92,92,108][i];x.font=f+'px "Belle"';f*=Math.min(1,850/x.measureText(s).width);x.font=f+'px "Belle"';x.textAlign='left';const w=x.measureText(s).width,X=(984-w)/2,p=clamp(left/s.length);left-=s.length;if(p<=0)return;x.save();x.beginPath();x.rect(X-24,y-130,24+w*p+(p>=1?40:0),190);x.clip();x.fillText(s,X,y);x.restore();if(p>=1&&(i===0||i===3)){x.lineWidth=4;x.lineCap='round';x.beginPath();x.moveTo(X-6,y+26);x.quadraticCurveTo(492,y+40,X+w+6,y+22);x.stroke()}});L.tx.needsUpdate=true},
 act(c,P,el,dt,S){const L=c.L;c.snd=S;
  if(c.vis&&c.w>.6)S.fire(.10);
  {const a=c.now-(L.tick??-9),q=ss(0,.12,a)*(1-ss(1.1,1.7,a));P.shake=Math.sin(a*23)*.85*q;P.pitch+=Math.sin(a*23)*.012*q-.03*q;P.smile+=.35*q;P.lid+=.42*q;L.lol=q}
  if(c.stage===0){ // the list fills itself in; he follows it, looks up at you, and starts a new page
   if(el<.1&&!c.st.on){c.st.on=1;L.page=0;L.q=0;L.fade=1;L.lines=[];L.go=1.6;santa.write(c,0)}
   if(el>L.go&&c.w>.9){if(!L.lines.length){L.lines=santa.facts(c,L.page);L.q=0;L.fade=1;L.t0=el}const tot=L.lines.join('').length;
    if(L.q<tot){const o=Math.floor(L.q);L.q=Math.min(tot,L.q+dt*15);santa.write(c,L.q);if(Math.floor(L.q)!==o&&(!L.scr||c.now>L.scr)){S.quill(.24,.045);L.scr=c.now+.27}L.end=el}
    const done=L.q>=tot,e2=el-L.end,k=done?1-ss(0,.45,e2):ss(0,.5,el-L.t0);if(k>.02&&L.lol<.2){P.gy=k;if(k>.3)P.gx=-.55+1.1*((L.q*.055)%1)}P.pitch+=k*.08;P.yaw+=k*.05*Math.sin(L.q*.35);
    if(done){P.brow-=ss(.3,.6,e2)*(1-ss(2.6,3.2,e2))*.8;P.smile+=.22*ss(.4,1.2,e2);P.pitch+=Math.sin(clamp((e2-1.1)/.9)*Math.PI*2)*.05;if(L.page===0)P.br=Math.max(P.br,ss(2.5,2.62,e2)*(1-ss(2.9,3.06,e2)));
     if(e2>5){const f=1-ss(5,5.9,e2);if(f!==L.fade){L.fade=f;santa.write(c,tot)}if(f<=0){L.page=(L.page+1)%3;L.lines=[];L.go=el+.7}}}}
   P.roll+=Math.sin(c.now*.37)*.022}
  if(c.stage===1){c.LU.m2.value=c.worlds[0];const k=ss(.7,1.2,el)*(1-ss(4.7,5,el));c.LU.ev.value=Math.max(.0001,k*(.55+.45*Math.sin(el*2.3)));c.LU.ev2.value=clamp(ss(3.5,3.9,el)*.10+ss(4.75,5.15,el)*.95);const st=c.st;for(const [i,t] of[[1,1.3],[2,2.2],[3,3.5],[4,4.75]])if(el>t&&!st[i]&&c.vis){st[i]=1;S.thump(i>2?.9:.5);if(i===4)S.jingle(.8,6,.35)}c.group.position.x+=el>4.75&&el<5.1?Math.sin(el*90)*.02:0}
  if(c.stage===2){const a=el-1.1,s=santa.stages[2],l=ss(0,.45,a)*ss(.25,.8,c.f);c.place(s,mix(s.z,.10,l),1+.20*l,-.06*l);P.hz=26+l*30;P.smile=.1+.25*ss(.5,1.2,a);const wk=ss(1.35,1.48,a)*(1-ss(1.85,2.05,a));P.br=wk;P.roll=-.05-wk*.07+Math.sin(c.now*.4)*.02;P.brow=-.35*ss(1.1,1.4,a);if(a>1.35&&!c.st.w&&c.vis){c.st.w=1;S.jingle(.8,3)}if(a>5.5){const q=(a-5.5)%7;P.br=Math.max(P.br,ss(0,.12,q)*(1-ss(.45,.6,q)))}}},
 swing(c,dt,br,w,S){const L=c.L;L.cv+=(-L.cap*30-L.cv*2.4+clamp(c.spin[0],-3,3)*5+Math.sin(c.now*1.2)*.25*w)*dt;const o=L.pv||0;L.cap=clamp(L.cap+L.cv*dt,-.5,.5);if(L.cv*o<0&&Math.abs(L.cap)>.045&&c.vis&&santa.stages[c.stage].on&&c.now-(L.r||0)>.4){L.r=c.now;S.jingle(clamp(Math.abs(L.cap)*3.4,.1,.6),1)}L.pv=L.cv||o;c.FU.cap.value=L.cap},
 onBack:[(S)=>{S.jingle(.5,2,.3);S.thump(.35,1.1);S.thump(.3,1.8)},S=>{S.jingle(.45,8,.5)},S=>{S.jingle(.3,2,.8)}]};

// ------------------------------------------------------------------ Krampus
const krampus={id:'krampus',windy:1,name:'Krampus',H:1840,tex:{bell:'bell'},vignette:.95,
 depth:(u,v)=>{const x=Math.abs(u-.5)/.5,y=v>.665?(v-.665)/.335:(.665-v)/.665*.62;const m=Math.max(x*1.02,y,v<.16?1-v/.16*.5292:0);return -3.4*(1-Math.pow(clamp((m-.18)/.82),.8))},
 fig:{ctr:[515,450],hwp:[395,600,105,.55],pivot:[0,-10,-70],iris:[6.9,[.93,.60,.10],[.62,.30,.03]],sclera:[.60,.50,.43],jaw:30,
  eyes:[{c:[476.4,291.2,14.6,.08],h:[6.6,4.6],i:[475.5,290.2]},{c:[560.2,293.8,14.6,-.02],h:[6,4.6],i:[559.5,292.5]}],
  mouth:[-1,-.75,-.4,0,.4,.75,1].map(s=>[516.5+47.5*s,383.8-13.5*Math.pow(Math.abs(s),2.4)]),cheek:[466,372,566,370],brow:[476,268,5,1],breathAt:[515,388]},
 light:{amb:[.368,.423,.515],key:[.94,.605,.33],keyDir:[-.78,.18,.55],fill:[.23,.33,.47],fillDir:[.35,.75,.5],rim:[.16,.26,.36],gain:1.28},
 uniforms:{sway:()=>[0,0,0]},
 figGL:{HW:'hw=max(hw,smoothstep(250.,215.,p.y));',DECL:`uniform sampler2D bell;uniform vec3 sway;
  float bang(vec2 q,vec2 pv,float a,float x0,float x1,out vec4 b){float c=cos(a),s=sin(a);vec2 r=q-pv;r=vec2(c*r.x+s*r.y,-s*r.x+c*r.y)+pv;b=vec4(0.);if(r.x<x0||r.x>x1||r.y<602.||r.y>788.)return 0.;b=texture2D(bell,vec2((r.x-360.)/320.,1.-(r.y-600.)/190.));return b.a;}`,
  KEEP:`keep=tri(q,vec2(483.6,376.5),vec2(492.6,378.),vec2(489.2,395.))>-.4||tri(q,vec2(543.8,379.),vec2(553.4,376.),vec2(548.2,394.5))>-.4;`,
  PAINT:`if(q.y>590.&&q.y<840.&&q.x>270.&&q.x<770.){vec4 b;vec2 o=q-vec2(5.,9.);float s1=max(max(bang(o,vec2(429.,625.),sway.x,362.,452.,b),bang(o,vec2(518.,650.),sway.y,472.,566.,b)),bang(o,vec2(608.,622.),sway.z,585.,668.,b));c*=1.-.55*s1;
   float k=bang(q,vec2(429.,625.),sway.x,362.,452.,b);c=mix(c,b.rgb,k);metal=max(metal,k);k=bang(q,vec2(518.,650.),sway.y,472.,566.,b);c=mix(c,b.rgb,k);metal=max(metal,k);k=bang(q,vec2(608.,622.),sway.z,585.,668.,b);c=mix(c,b.rgb,k);metal=max(metal,k);n=normalize(mix(n,vec3(n.xy*.4,1.),metal));}`,
  GAP:`float tw=6.2,ti=floor((p.x-516.5)/tw),tx=fract((p.x-516.5)/tw)-.5,hg=(.26+.16*h21(vec2(ti,3.)))*step(abs(ti+.5),4.6),th=smoothstep(.0,.12,hg*(1.-pow(abs(tx)*2.,2.6))-gd);c=mix(c,vec3(.52,.42,.27)*(.55+.45*smoothstep(0.,.2,gd)),th*smoothstep(.25,.6,jaw));`,
  POST:`o*=1.-.75*smoothstep(960.,1120.,p.y)*(1.-fog);`},
 stages:[{on:1,an:[515,8],at:[.5,.045],s:.0056,z:-.62,pitch:.02,dim:.62},{on:0,dim:1.08},{on:1,an:[515,1826],at:[.505,.70],s:.0005,z:-2.7,pitch:.05,fog:.62,glow:1,light:.42,dim:1},{on:1,an:[515,1022],at:[.53,1.03],s:.00345,z:-1.1,yaw:.20,pitch:.12,roll:.22,fog:.16,glow:.6,light:.60,dim:.84,smile:.2,brow:.3},{on:1,pop:1,an:[515,330],at:[.5,.5],s:.00735,z:-.35,yaw:-.05,pitch:.13,roll:-.13,glow:.12,light:.9,dim:.45,smile:.55,brow:.9,rate:1.9}],
 back:{font:'200px "Pirata One"',mark:hooves,head:'Card the Fifth',sub:'who walks behind Saint Nicholas',p:['On the night before Saint Nicholas’ Day, the good children of the Alps are given sweets. The others are given to him.','Half goat and half demon, he comes down from the mountain with birch rods for the naughty and a basket for the very worst. His name is thought to come from an old word for claw.'],rows:[['Comes','the fifth of December'],['Carries','birch rods and a basket'],['Heard as','bells, then no bells']],lines:['He only moves when you are not looking.','He was standing here a moment ago.','Count the hoofprints.','He has stopped ringing the bells.','Do not turn this over quickly.'],
  over(x,k){if(k!==4)return;x.lineCap='round';for(let i=0;i<4;i++){const X=930+i*74,Y=1090+Math.abs(i-1.4)*46;const g=x.createLinearGradient(X,Y,X-96,Y+380);g.addColorStop(0,'rgba(20,10,6,0)');g.addColorStop(.15,'rgba(20,10,6,.9)');g.addColorStop(.7,'rgba(20,10,6,.8)');g.addColorStop(1,'rgba(20,10,6,0)');x.beginPath();x.moveTo(X,Y);x.bezierCurveTo(X-14,Y+130,X-52,Y+240,X-96,Y+380);x.strokeStyle=g;x.lineWidth=15-i;x.stroke();x.save();x.translate(9,2);x.lineWidth=4;x.strokeStyle='rgba(240,215,170,.35)';x.stroke();x.restore()}}},
 setup(c,T){c.FU.sway.value=new T.Vector3();c.B={w:[0,0,0],v:[0,0,0],p:[0,0,0],r:[0,0,0]}},
 act(c,P,el,dt,S){const w=c.w,st=c.stage;if(st===0){P.smile=ss(5,22,el)*.85*w;P.brow=ss(8,20,el)*.5;P.roll=ss(6,24,el)*.07*w;P.pitch+=ss(6,24,el)*.05*w}
  if(st===4){const s=krampus.stages[4],a=el-1.5,o=ss(0,.5,a)*(1-ss(1.5,2.3,a)),l=ss(0,.32,a)*(1-ss(1.6,2.9,a)*.45)*ss(.25,.8,c.f);P.jaw=o;P.brow=.9+o*.4;P.roll=mix(P.roll,.02,o);P.pitch=mix(P.pitch,-.04,o);P.pupil=1-.35*o;P.breath=1.3;P.hy=-l*18;P.hz=l*70+26;c.place(s,mix(s.z,.15,l),1+.31*l,-.10*l);if(a>0&&!c.bit&&c.vis){c.bit=1;S.growl(.62,2.5);S.jangle(4,.4,.15);c.puff(9,1.6);for(let i=0;i<3;i++)c.B.v[i]+=(i-1||.6)*2.6}}},
 onBreath(c,inn,S){if(!inn){if(c.stage!==2)c.puff(3,c.stage===4?1:.5);if(c.stage===4)S.breath(0,.42);else if(c.stage===0)S.breath(0,.10)}else if(c.stage===4)S.breath(1,.26)},
 swing(c,dt,br,w,S){const B=c.B,on=krampus.stages[c.stage].on;for(let i=0;i<3;i++){const k=[34,26,31][i];B.v[i]+=(-B.w[i]*k-B.v[i]*2.1+clamp(c.spin[0],-3,3)*4.6+Math.sin(c.now*(1.1+i*.23)+i)*.5*w+br*.25*(i-1))*dt;B.w[i]=clamp(B.w[i]+B.v[i]*dt,-.4,.4);const v=B.v[i],o=B.p[i];if(v*o<0&&Math.abs(B.w[i])>.075&&c.vis&&on&&c.stage!==2&&c.now-B.r[i]>.34){B.r[i]=c.now;S.strike(i,clamp((Math.abs(B.w[i])-.05)*1.5,.06,.6))}B.p[i]=v||o}c.FU.sway.value.set(...B.w)},
 onBack:[S=>{S.walk(6,.22,.03,.46,.35);S.jangle(4,.30,.5)},S=>S.jangle(3,.42,1,1),S=>{S.walk(6,.05,.24,.44,.5);S.jangle(3,.38,3.2)},S=>{S.walk(3,.24,.30,.55,.3);S.breath(1,.35,2.1);S.breath(0,.5,3.4)},S=>{S.walk(4,.28,.08,.5,.3);S.jangle(4,.34,.6)}]};
import * as A from './cards_a.js';import * as B from './cards_b.js';import * as C from './cards_c.js';
const L={jack,krampus,santa,...A,...B,...C};
const TIP={jack:'Wipe the frost off with your finger.',holle:'Give the pillow a shake.',snowqueen:'Tap the glass. If you dare.',you:'',krampus:'Turn him over. Then look again.',nutcracker:'Put a finger in his mouth.',mouseking:'Flick his crowns.',befana:'Have a rummage in her sack.',gryla:'Do not touch the sack.',snowman:'Hit him with a snowball.',yulecat:'Tap to wake it. Then stroke it, slowly.',yulelad:'Keep an eye on the gold number.',mari:'Knock on the glass, as many times as you like.',ginger:'Catch him.',scrooge:'Reach for the purse.',marley:'Tilt the card and hear the chain.',past:'Whatever you do, do not touch the flame.',present:'Make him laugh.',yettocome:'Turn it over. It gets closer.',elf:'The border has come loose. Watch.',matchgirl:'Strike the match, then keep the wind off it.',blitzen:'Boop his nose.',mrsclaus:'Try to take a biscuit.',santa:'Tickle his beard, or flick the bell.'};for(const k in TIP)L[k].tip=TIP[k];
export default ['jack','holle','snowqueen','you','krampus','nutcracker','mouseking','befana','gryla','snowman','yulecat','yulelad','mari','ginger','scrooge','marley','past','present','yettocome','elf','matchgirl','blitzen','mrsclaus','santa'].map(k=>L[k]);
