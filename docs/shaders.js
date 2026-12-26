// GLSL shared by every card. Cards add their own lines at the /*…*/ markers.
export const NOISE=`
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
vec3 printed(vec3 c,vec2 q,float a){ // old printed card: warm paper grain, faint engraving in the darks
 float l=dot(c,vec3(.3,.59,.11));vec2 r=vec2(q.x+q.y,q.x-q.y)*62.;float ln=.5+.5*sin(r.x+vn(q*7.)*2.5),ln2=.5+.5*sin(r.y);
 float ink=(1.-smoothstep(0.,.55,l+ln*.42))*.55+(1.-smoothstep(0.,.3,l+ln2*.26))*.35;float pg=vn(q*90.)*.6+vn(q*31.)*.4;
 vec3 o=mix(c,vec3(l)*vec3(1.08,1.,.86),.30*a);o=mix(o,o*.93+vec3(.075,.062,.045),a);o*=1.-ink*.25*a;o*=1.+(pg-.5)*(.05+.17*a);return o;}`;
export const figV=`attribute float az;uniform vec3 pos,ht,eye,hc;uniform vec4 hwp;uniform vec2 anc,ctr;uniform mat3 hr;uniform float sc,depth,breath,HH,rz,lunge;uniform vec2 rc;varying vec2 p;varying float hw;varying vec3 L;varying mat3 hR;
void main(){p=vec2(uv.x*1024.,(1.-uv.y)*HH);float dx=abs(p.x-ctr.x);
 hw=smoothstep(hwp.y,hwp.x,p.y+max(0.,dx-hwp.z)*hwp.w);
 /*HW*/
 float ln=lunge>0.?1.:0.;vec3 q=vec3(p.x-ctr.x,-(p.y-ctr.y),az*mix(1.,.55,ln));
 float ch=smoothstep(ctr.y-30.,ctr.y+150.,p.y)*smoothstep(ctr.y+600.,ctr.y+330.,p.y);q.z+=breath*ch*11.;q.x*=1.+breath*ch*.012;q.y+=breath*5.*smoothstep(ctr.y+550.,ctr.y+110.,p.y);
 vec3 h=hr*(q-hc)+hc+ht*vec3(1.,1.,mix(1.,.30,ln));q=mix(q,h,hw);
 {vec2 o=vec2(rc.x-ctr.x,-(rc.y-ctr.y)),d=q.xy-o;float c=cos(rz),s=sin(rz);q.xy=o+vec2(c*d.x-s*d.y,s*d.x+c*d.y);}
 vec3 a=vec3(anc.x-ctr.x,-(anc.y-ctr.y),0.);L=(q-a)*sc;L.z*=depth;L+=vec3(pos.xy,pos.z*depth);
 if(lunge>0.){float b=(L.z/max(depth,.001)-lunge);b=b>-.22?-.22+.17*(1.-exp(-(b+.22)/.17)):max(b,-.45);L.z=mix(b*depth,L.z,smoothstep(.10,.95,hw));}hR=hr;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(L,1.);}`;
export const figF=`precision highp float;varying vec2 p;varying float hw;varying vec3 L;varying mat3 hR;
uniform sampler2D col,nrm,mask;uniform float t,print,jaw,smile,brow,fog,glow,light,wind,pupil,depth,HH,iR,gain,jawPx;uniform vec2 gaze,tilt,blink;
uniform vec4 eC[2];uniform vec2 eH[2],eI[2];uniform vec3 irA,irB,scl0,amb,kCol,kDir,fCol,fDir,rim,haze;uniform vec2 mp[7];uniform float mouthOn;uniform vec4 lidC;uniform vec4 cheek,browP;
uniform sampler2D bgw,popm;uniform float popOn;uniform float ghost,bgd,sink,bgs;uniform vec3 gtint;
/*DECL*/
${NOISE}
vec2 T(vec2 q){return vec2(q.x/1024.,1.-q.y/HH);}
float mouthY(float x){if(x<=mp[0].x)return mp[0].y;for(int i=0;i<6;i++){vec2 a=mp[i],b=mp[i+1];if(x<=b.x){vec2 z=i>0?mp[i-1]:2.*a-b,w=i<5?mp[i+2]:2.*b-a;float u=(x-a.x)/(b.x-a.x);return .5*((2.*a.y)+(-z.y+b.y)*u+(2.*z.y-5.*a.y+4.*b.y-w.y)*u*u+(-z.y+3.*a.y-3.*b.y+w.y)*u*u*u);}}return mp[6].y;}
float seg(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));}
float tri(vec2 q,vec2 a,vec2 b,vec2 c){vec2 e0=b-a,e1=c-b,e2=a-c;float s=sign(e0.x*e2.y-e0.y*e2.x);vec2 v0=q-a,v1=q-b,v2=q-c;return min(min(s*(v0.x*e0.y-v0.y*e0.x)/length(e0),s*(v1.x*e1.y-v1.y*e1.x)/length(e1)),s*(v2.x*e2.y-v2.y*e2.x)/length(e2));}
vec4 eyeball(vec2 q,int i,float bl){vec4 C=eC[i];vec2 hh=eH[i];float s=(q.x-C.x)/C.z;if(abs(s)>1.)return vec4(0.);float k=1.-s*s,mid=C.y+C.w*(q.x-C.x),up=mid-hh.x*k,lo=mid+hh.y*k;
 float lid=mix(up,lo+.4,bl);float cov=smoothstep(-.55,.55,q.y-lid)*smoothstep(.7,-.5,q.y-lo);if(cov<=0.)return vec4(0.);
 float K=iR/6.9;vec2 r=q-eI[i]-gaze*vec2(5.6,2.8)*K;r.x*=1.03;r/=K;float d=length(r);
 vec3 sc=scl0*(1.-.40*abs(s));sc=mix(sc,vec3(.62,.30,.25)*(.6+scl0),smoothstep(.55,1.,abs(s))*.4);sc*=.92+.16*vn(q*1.7);
 float an=atan(r.y,r.x);float fib=vn(vec2(an*7.,d*.55))*.6+vn(vec2(an*17.,d*.3))*.4;
 vec3 ir=mix(irA,irB,smoothstep(2.,6.6,d))*(.62+.62*fib);ir=mix(ir,irA*1.12+.04,smoothstep(3.6,2.4,d)*.35);ir*=1.-.72*smoothstep(5.4,6.9,d);ir+=glow*irA*.9*smoothstep(7.,1.,d);
 float pr=2.75*pupil;ir=mix(ir,vec3(.015,.012,.015),smoothstep(pr+.6,pr-.5,d));vec3 e=mix(sc,ir,smoothstep(7.1,6.3,d));
 float shd=smoothstep(-.5,5.5*K,q.y-lid);e*=.38+.62*shd;e*=1.-.30*smoothstep(2.2,0.,lo-q.y);
 e+=vec3(1.,.95,.86)*smoothstep(1.55,.35,length(r+gaze*vec2(5.6,2.8)*.75-vec2(-1.8,-2.6)-tilt*vec2(5.,-4.)))*.9*shd;e+=vec3(.6,.7,.9)*smoothstep(1.2,.2,length(r-vec2(2.6,2.4)))*.22;return vec4(e,cov);}
vec2 lidwarp(vec2 q,int i,float bl){vec4 C=eC[i];vec2 hh=eH[i];float s=(q.x-C.x)/C.z;float k=max(0.,1.-s*s),mid=C.y+C.w*(q.x-C.x),up=mid-hh.x*k,lo=mid+hh.y*k,lid=mix(up,lo,bl),top=up-(hh.x*.8+2.)*sqrt(k);
 if(abs(s)<1.&&q.y>top&&q.y<lid+.01){float f=(q.y-top)/max(lid-top,.01);q.y=top+f*(up-top-.6);}return q;}
float bump(vec2 q,vec2 c,vec2 r){vec2 d=(q-c)/r;return exp(-dot(d,d));}
void main(){vec2 q=p;vec2 gX=dFdx(T(p)),gY=dFdy(T(p));
 #ifdef POP
 float pm=popOn>.5?texture2D(popm,vec2(p.x/1024.,1.-p.y/HH)).r:hw;if(pm<.5)discard;
 #endif
 float fm=textureGrad(mask,T(q),gX,gY).g;float gust=.55+.45*sin(t*.7+q.x*.004);
 q+=(vec2(vn(q*.013+vec2(t*.55,0.))-.5,vn(q*.017+vec2(3.,t*.45))-.5))*vec2(9.,4.)*fm*wind*gust;q.x+=(vn(q*.05+vec2(t*1.6,7.))-.5)*3.*fm*wind;
 /*WARP*/
 vec4 ey=vec4(0.);bool gap=false;float gd=0.;float mc=.5*(mp[0].x+mp[6].x),mw=.5*(mp[6].x-mp[0].x)+3.;
 q.y-=brow*browP.z*(bump(q,browP.xy,vec2(28.,15.))+browP.w*bump(q,vec2(2.*ctrX()-browP.x,browP.y),vec2(28.,15.)));
 if(smile!=0.){float a=bump(q,cheek.xy,vec2(26.,22.)),b=bump(q,cheek.zw,vec2(26.,22.));q+=smile*vec2(a*5.-b*5.,(a+b)*7.);q.y+=smile*3.*(bump(q,cheek.xy-vec2(14.,37.),vec2(24.,20.))+bump(q,cheek.zw+vec2(14.,-37.),vec2(24.,20.)));}
 if(mouthOn>0.&&abs(q.x-mc)<130.){float m=mouthY(q.x),s=(q.x-mc)/mw,w=max(0.,1.-s*s);bool keep=false;
  /*KEEP*/
  if(q.y>m-.3&&!keep){float side=smoothstep(mw*2.2,mw*.9,abs(q.x-mc));float o=jaw*jawPx*mix(pow(w,.6),side*.75,smoothstep(m,m+60.,q.y));float ny=q.y-o*smoothstep(m+250.,m+20.,q.y);if(o>.5&&abs(s)<1.&&ny<m){gap=true;gd=(q.y-m)/max(o,.001);}else if(o>.01)q.y=max(ny,m);}}
 for(int i=0;i<2;i++){float bl=i==0?blink.x:blink.y;ey+=eyeball(q,i,bl)*(1.-smoothstep(.90,.99,bl));}
 vec2 q0=q;if(lidC.a<.5)for(int i=0;i<2;i++){float bl=i==0?blink.x:blink.y;q=lidwarp(q,i,bl);}
 vec2 tc=T(q);vec4 mk=textureGrad(mask,tc,gX,gY);float a=mk.r;vec3 c=textureGrad(col,tc,gX,gY).rgb;vec3 n=textureGrad(nrm,tc,gX,gY).xyz*2.-1.;float metal=0.;
 // a real eyelid: its own smooth skin, a crease above and a lash line below. Nothing around the eye is dragged.
 if(lidC.a>.5)for(int i=0;i<2;i++){float bl=i==0?blink.x:blink.y;vec4 C=eC[i];float s=(q0.x-C.x)/C.z;if(bl<.02||abs(s)>=1.)continue;float k=1.-s*s,mid=C.y+C.w*(q0.x-C.x),up=mid-eH[i].x*k-.6,lo=mid+eH[i].y*k,ld=mix(up,lo+.6,bl);
  float cv=smoothstep(up-.8,up+.5,q0.y)*smoothstep(ld+max(.55,fwidth(q0.y)*.7),ld-max(.35,fwidth(q0.y)*.5),q0.y);if(cv<=0.)continue;float u=clamp((q0.y-up)/max(ld-up,.5),0.,1.);
  float R_=eH[i].x+eH[i].y;vec2 pa=T(vec2(mix(q0.x,C.x,.25),up-R_*.30-2.)),pb=T(vec2(mix(q0.x,C.x,.25),lo+R_*.45+3.));vec2 pd=vec2(q0.x*.8+C.x*.2,lo+R_*.30+2.+(ld-q0.y)*.7);vec3 sa=textureLod(col,pa,2.6).rgb,sb=textureLod(col,pb,2.8).rgb,dt=textureLod(col,T(pd),0.).rgb/max(textureLod(col,T(pd),3.5).rgb,.04);vec3 sk=mix(sa,sb,.35+.45*u)*mix(vec3(1.),clamp(dt,.6,1.5),.75)*lidC.rgb;
  sk*=mix(.70,1.,smoothstep(0.,.30,u))*(1.+.16*sin(u*3.14))*mix(1.,.90,smoothstep(.75,1.,u))*(1.-.10*s*s)*(.97+.06*vn(q0*.8));sk=mix(sk,sk*.30,smoothstep(max(1.5,fwidth(q0.y)*1.5),.0,ld-q0.y)*(1.-smoothstep(.72,1.,abs(s))));cv*=1.-smoothstep(.90,1.,abs(s))*.6;c=mix(c,sk,cv);vec3 nb=textureLod(nrm,pb,3.).xyz*2.-1.;n=normalize(mix(n,normalize(nb+vec3(s*.18,.10-.25*u,.3)),cv));}
 /*PAINT*/
 if(gap){a=1.;n=vec3(0.,0.,1.);vec2 r=vec2((p.x-mc)/mw,gd);c=mix(vec3(.05,.012,.01),vec3(.20,.035,.03),smoothstep(.5,1.,gd)*(1.-r.x*r.x));
  /*GAP*/
 }
 c=pow(c,vec3(1.22));c=mix(c,vec3(dot(c,vec3(.3,.59,.11))),.10*(1.-metal));
 vec3 N=normalize(mix(n,hR*n,hw));N=normalize(N+vec3(tilt*.35,0.));
 float key=max(0.,dot(N,normalize(kDir))),fil=max(0.,dot(N,normalize(fDir))),back=pow(clamp(1.-N.z,0.,1.),2.2);float flk=.90+.10*vn(vec2(t*5.,1.));
 vec3 li=amb+kCol*key*flk+fCol*fil;vec3 o=c*li*light*gain;o+=back*rim*flk*light*(.35+max(0.,N.y)*.5+abs(N.x)*.4)*smoothstep(0.,.3,dot(c,vec3(.33)));
 vec3 H=normalize(normalize(vec3(-.6+tilt.x*1.6,.45-tilt.y*1.6,.8))+vec3(0.,0.,1.));float sp=pow(max(0.,dot(N,H)),mix(26.,60.,metal));o+=sp*mix(vec3(.10,.085,.07)*(1.-fm*.75),vec3(.95,.68,.32)*.8,metal)*c*2.6*light;
 if(ey.a>0.&&!gap)o=mix(o,ey.rgb*(mix(vec3(.95),li,.4)*light+glow*.8),ey.a);
 if(ghost>0.||sink>0.){vec3 B=texture2D(bgw,vec2(L.x/4.0857+.5,(L.y-.467857)/5.435714+.5)).rgb*bgd;B=mix(B,vec3(dot(B,vec3(.35,.55,.10)))*vec3(1.12,1.,.80),bgs);float g=ghost*(.80+.35*vn(p*.006+vec2(0.,t*.25)))*mix(1.,.62,smoothstep(.5,.95,N.z));g=max(g,sink*smoothstep(540.,900.,p.y));o=mix(o,B*1.02+o*gtint*(.40+.5*back)*(1.-sink*smoothstep(600.,930.,p.y)),clamp(g,0.,1.));}
 o=mix(o,haze,fog*(1.-ey.a*glow));
 /*POST*/
 o=printed(o,L.xy,print*(1.-fog));float al=a;
 #ifdef POP
 al*=popOn>.5?smoothstep(.5,.72,pm):smoothstep(.5,.74,hw);
 /*POPCUT*/
 #endif
 #ifdef EDGE
 if(al>.6||al<.02)discard;gl_FragColor=vec4(o,al/.6);
 #else
 if(al<=.6)discard;gl_FragColor=vec4(o,1.);
 #endif
}`.replace('/*DECL*/','uniform vec2 ctr;float ctrX(){return ctr.x;}\n/*DECL*/');
export const laneF=`varying vec2 u,q;varying float d;uniform sampler2D m,m2;uniform float t,print,dim,ev,ev2;uniform vec3 gp;${NOISE}
/*DECL*/
void main(){vec2 v=u;/*WARP*/
 vec3 c=texture2D(m,v).rgb;/*MIX*/
 float warm=smoothstep(.10,.45,c.r-c.b)*smoothstep(.35,.8,c.r);float fl=.80+.40*vn(vec2(t*4.+u.x*37.,u.y*29.))*(.7+.3*sin(t*11.+u.x*60.));c*=mix(1.,.94+.22*(fl-.8)*2.,warm);
 /*FX*/
 c+=vec3(1.,.62,.26)*gp.z*exp(-length((u-gp.xy)*vec2(4.09,5.44))/.42)*(.88+.2*vn(vec2(t*6.,4.)));
 c*=dim;gl_FragColor=vec4(printed(c,q,print),1.);}`;
