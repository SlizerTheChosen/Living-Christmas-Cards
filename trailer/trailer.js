// what happens in the film. Every reaction is the card's own: the film only moves the finger.
const L=(a,b,t)=>a+(b-a)*Math.max(0,Math.min(1,t)),S=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
const reach=(from,to,at,o={})=>l=>{const q=S(at-.55,at-.02,l);return{w:[L(from[0],to[0],q),L(from[1],to[1],q)],down:l>=at&&l<at+(o.hold??.16),a:S(0,.18,l)*(1-S(at+(o.stay??.6),at+(o.stay??.6)+.2,l))}};
const snap=(d=.25)=>(l)=>.86+.12*S(0,d,l)+.02*l;
export const SHOTS=[
 // two eyes in the dark
 {t1:3,id:'yulecat',stage:0,pre:.4,size:[1240,1900],px:1290,z:l=>.84+.40*S(0,3,l),py:640,init:c=>{c.C.wake=0},look:l=>l<.8?[-.75,.1]:l<1.5?[.8,.05]:[0,-.05],tilt:l=>[.16*Math.sin(l*1.3-1.6),.03],cap:['These','Christmas cards'],cx:325,cy:560,fs:82},
 {t1:5,id:'yulecat',stage:3,pre:.75,size:[1120,1400],px:1290,py:560,z:(l)=>.90+.10*S(0,.3,l)+.02*l,tilt:l=>[.08*Math.sin(l*2),0],cap:['are awake.'],cx:400,cy:580,fs:120},
 {t1:8,draw({wall,ss,mix,clamp,x,W,H},l,d){const u=l/d,e=u*u*(3-2*u);wall({cx:mix(520,1330,e),cy:mix(470,560,e),z:mix(2.25,1.85,Math.sin(u*3.14)),lit:clamp(u*1.15)});}},
 {t1:11,id:'jack',stage:0,pre:1.4,init:c=>{c.ice.ph='hold';c.ice.lv=1.12},after:c=>{c.ice.ph='hold';c.ice.t=0;c.ice.lv=1.12;c.ice.poll=9},tick:c=>{c.ice.poll=9;if(c.ice.ph!=='hold')c.ice.ph='hold';c.ice.t=1},finger:l=>{const u=Math.max(0,(l-.35)/1.9),k=Math.min(1,u);return{w:[.5+.30*Math.sin(k*13.5)*(1-.15*k),.30+.44*k],down:1,drag:l>.35&&l<2.24,a:S(0,.15,l)*(1-S(2.3,2.5,l))}},cap:['Wipe','the frost.'],z:.95},
 {t1:13,id:'mrsclaus',stage:0,pre:2,side:'r',init:c=>{c.B.n=3},finger:reach([.95,.60],[.44,.905],.55,{stay:.12}),do:[{at:.55,tap:[.44,.905]}],cap:['Steal','a biscuit.'],z:l=>1.22+.02*l,py:415,px:600,cx:1470},
 {t1:15,id:'blitzen',stage:0,pre:2,finger:reach([.1,.95],[.51,.565],.55,{stay:.35}),do:[{at:.55,tap:[.51,.565]}],cap:['Boop','a reindeer.'],z:.97},
 {t1:18,id:'matchgirl',stage:0,pre:1.6,side:'r',finger:reach([.95,.9],[.47,.52],.7,{stay:.3}),do:[{at:.7,tap:[.47,.52]}],cap:['Strike','a match.'],z:.97},
 {t1:20,id:'santa',stage:0,pre:4.0,cap:['Read what he','wrote about you.'],fs:86,cx:450,z:1.12,py:500,px:1330,tilt:l=>[.05*Math.sin(l*1.4),0],look:()=>[-.2,.1]},
 {t1:23,id:'krampus',stage:0,pre:2,side:'r',free:1,do:[{at:.45,fn:(c,E)=>E.flip(1)},{at:1.30,fn:(c,E)=>{c.pending=4;E.flip(1)}}],cap:['Turn him','over.'],z:.93},
 // quick ones
 {t1:24,id:'nutcracker',stage:0,pre:2,do:[{at:.12,tap:[.5,.52]}],z:snap(),size:[1120,1400],tick:(c,l)=>{}},
 {t1:25,id:'snowman',stage:3,pre:1.2,do:[{at:.18,fn:c=>c.D.throwAt(c,c.snd)}],z:snap(),size:[1120,1400]},
 {t1:27,id:'ginger',stage:2,pre:1.5,z:.96,tilt:l=>[.12*Math.sin(l*2),0]},
 {t1:28,id:'mari',stage:2,pre:.62,z:snap(),size:[1120,1400]},
 {t1:29,id:'gryla',stage:3,pre:1.0,z:snap(),size:[1120,1400]},
 {t1:30,id:'befana',stage:0,pre:1.5,do:[{at:.12,tap:[.17,.52]}],z:snap(),size:[1120,1400]},
 {t1:31,id:'mouseking',stage:2,pre:1.0,z:snap(),size:[1120,1400],do:[{at:.1,fn:c=>{c.M.v=3.2}}]},
 {t1:32,id:'snowqueen',stage:2,pre:1.6,z:snap(),size:[1120,1400],finger:reach([.9,.9],[.66,.40],.30,{stay:.3}),do:[{at:.30,tap:[.66,.40]}]},
 {t1:34,id:'elf',stage:0,pre:1.65,z:.96,tilt:()=>[0,0]},
 // how one card is made, with the real pieces
 {t1:36,make:1,cap:['It starts as a picture.'],fs:84,cx:1400,cy:560,draw(k,l,d){const {x,ss,mix}=k;k.back();const q=ss(0,.35,l),c=ss(.95,1.35,l),w=800,X=560,Y=540+(1-q)*60;x.save();x.translate(X,Y);x.rotate(-.045+.02*l);x.scale(1+.02*l,1+.02*l);x.globalAlpha=q*(1-c);x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=50;x.shadowOffsetY=20;x.drawImage(k.pic,-w/2,-w/2,w,w);x.shadowColor='transparent';x.globalAlpha=q;x.drawImage(k.cut,-w/2,-w/2,w,w);x.restore()}},
 {t1:39,make:1,cap:['Voyager turns it','into a 3D shape.'],fs:84,cx:1400,draw(k,l){k.back();const m=l<1.5?0:1;k.x.drawImage(k.M.mesh(-.75+l*.62,m,8.0-.1*l,0),-400,0)}},
 {t1:42,make:1,cap:['Then a painted world','and a gold border.'],fs:80,cx:1480,cy:560,draw(k,l,d){k.back();const e=k.ss(0,.8,l),u=l/d,v=u*u*(3-2*u);k.x.drawImage(k.M.layers(e,k.mix(.95,-.80,v),.12,18.6,0),-330,-20)}},
 {t1:43,make:1,draw(k,l){k.back();const e=1-k.ss(.05,.92,l);k.x.drawImage(k.M.layers(e,-.80*e,.12*e,k.mix(18.05,18.6,e),0),k.mix(330,-330,e),-20*e)}},
 {t1:44,id:'nutcracker',stage:2,pre:2.6,do:[{at:.10,tap:[.5,.62]}],z:l=>.90+.06*l,size:[1120,1400],cap:['And code','wakes it up.'],fs:92},
 // he comes round in the end
 {t1:45,id:'scrooge',stage:0,pre:2.4,z:l=>.96+.03*l,tilt:()=>[0,0],do:[{at:.1,fn:c=>{c.S0.t=c.now}}],px:1290},
 {t1:47,id:'scrooge',stage:2,pre:1.35,z:l=>.92+.10*S(0,.3,l)+.012*l,size:[1120,1400],do:[{at:.05,fn:c=>{c.S0.give=c.now}}],cap:['Even him.'],cx:480,cy:560,fs:120},
 {t1:50,id:'you',stage:0,pre:1,free:1,size:[1240,1700],after:(c,E)=>{E.rot.ty=E.rot.y=Math.PI;E.rot.vy=0},do:[{at:.55,fn:(c,E)=>E.flip(1)}],cap:['And one of them','is you.'],fs:88,cx:385,z:l=>.76+.38*S(.9,3,l),py:570,px:1330},
 {t1:57,draw({wall,ss,mix,clamp,x,W,H},l,d){const e=ss(0,1.9,l);wall({cx:960,cy:mix(590,540,e),z:mix(1.9,1.0,e),lit:clamp((l-.4)/2.0),sway:1.2,y0:mix(282,322,1)});const a=ss(1.5,1.9,l);x.save();x.globalAlpha=a;x.textAlign='center';x.shadowColor='rgba(2,12,7,.95)';x.shadowBlur=30;x.shadowOffsetY=4;x.fillStyle='#f7d78f';x.font='92px "Berkshire Swash"';x.fillText('The Living Christmas Cards',W/2,212+(1-a)*18);x.globalAlpha=ss(2.6,2.9,l);x.fillStyle='#fff4dc';x.font='40px "Fell"';x.fillText('Twenty-four of them. Go and wake one up.',W/2,270);x.globalAlpha=ss(3.6,3.9,l);x.font='34px "Fell"';x.shadowBlur=16;x.fillText('Made with Voyager',W/2,1046);x.restore()}},
];
export const LEN=57;
