# prep_card.py <card>: picture + 3D model -> layers for the engine
import numpy as np,cv2,json,struct,sys,os
c=sys.argv[1];OUT=f'app/assets/{c}';cfg=json.load(open(f'{c}/cfg.json'))
b=open(f'{c}/k.glb','rb').read();jl=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+jl]);O=20+jl+8
def acc(i,t,n):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];return np.frombuffer(b,t,a['count']*n,O+v['byteOffset']+a.get('byteOffset',0)).reshape(-1,n)
pr=j['meshes'][0]['primitives'][0];P=acc(pr['attributes']['POSITION'],'<f4',3);ia=j['accessors'][pr['indices']];I=acc(pr['indices'],'<u2' if ia['componentType']==5123 else '<u4',1).reshape(-1,3).astype(int)
im=cv2.imread(f'{c}/k.png');F=cv2.imread(f'{c}/F.png').astype(np.float32);A=np.load(f'{c}/a.npy');H=W=1024;HH=cfg.get('H',1184)
# colour bleeds outward so edges never show the old backdrop
kn=cv2.erode((A>.9).astype(np.uint8),np.ones((2,2))).astype(np.float32);col=F*kn[...,None];out=col.copy();done=kn>0;w8=kn.copy()
for sg in (1.5,3,6,12,24,48,96,180,300):
    cw=cv2.GaussianBlur(w8,(0,0),sg);cc=cv2.GaussianBlur(col,(0,0),sg)/(cw[...,None]+1e-9);t=(~done)&(cw>.02);out[t]=cc[t];done|=t
m=np.clip(A*1.4,0,1)[...,None];out=np.where(A[...,None]>.35,F*m+out*(1-m),out)
# depth
ys,xs=np.where(A>.5);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1;mn,mx=P.min(0),P.max(0);sc=(y1-y0)/(mx[1]-mn[1])
u=x0+(P[:,0]-mn[0])/(mx[0]-mn[0])*(x1-x0);v=y0+(mx[1]-P[:,1])/(mx[1]-mn[1])*(y1-y0);z=P[:,2]
D=np.full((H,W),-9.,np.float32)
for t in I:
    U,V,Zz=u[t],v[t],z[t];den=(V[1]-V[2])*(U[0]-U[2])+(U[2]-U[1])*(V[0]-V[2])
    if abs(den)<1e-6: continue
    a0,a1,b0,b1=max(int(U.min()),0),min(int(U.max())+2,W),max(int(V.min()),0),min(int(V.max())+2,H)
    if a1<=a0 or b1<=b0: continue
    yy,xx=np.mgrid[b0:b1,a0:a1];l0=((V[1]-V[2])*(xx-U[2])+(U[2]-U[1])*(yy-V[2]))/den;l1=((V[2]-V[0])*(xx-U[2])+(U[0]-U[2])*(yy-V[2]))/den;l2=1-l0-l1
    q=(l0>=-1e-3)&(l1>=-1e-3)&(l2>=-1e-3);zz=l0*Zz[0]+l1*Zz[1]+l2*Zz[2];S=D[b0:b1,a0:a1];k=q&(zz>S);S[k]=zz[k]
if cfg.get('close'):
    ke=cv2.getStructuringElement(2,(cfg['close'],)*2);lo=P[:,2].min();T=np.where((D>-8)&(A>.3),D,lo);T2=cv2.morphologyEx(T,cv2.MORPH_CLOSE,ke);hole=(T2-T>.06)&(A>.9);hole=cv2.dilate(hole.astype(np.uint8),np.ones((9,9)))>0;D=np.where(hole&(A>.5),-9,D).astype(np.float32)
k=((D>-8)&(A>.3)).astype(np.float32);d0=np.where(k>0,D,0);E=d0.copy();dn=k>0
for sg in (2,5,12,30,80,200,400):
    cw=cv2.GaussianBlur(k,(0,0),sg);t=(~dn)&(cw>.02);E[t]=(cv2.GaussianBlur(d0*k,(0,0),sg)/(cw+1e-9))[t];dn|=t
E=cv2.bilateralFilter(E.astype(np.float32),0,.05,5);E=cv2.GaussianBlur(E,(0,0),4)
r=cfg['z0'];E=(E-np.median(E[r[1]:r[3],r[0]:r[2]]))*sc;E*=cfg.get('zs',1);print(c,'depth',round(float(E[A>.5].min())),round(float(E[A>.5].max())))
if cfg.get('synth'):  # the model came out turned: build the relief from the outline and a few hand-placed rounds instead
    dt=cv2.distanceTransform((A>.5).astype(np.uint8),2,5);E=cfg['synth'].get('h',90)*(1-np.exp(-dt/cfg['synth'].get('r',90)))-cfg['synth'].get('b',50);yy,xx=np.mgrid[0:H,0:W]
    for cx,cy,rx,ry,h in cfg['synth'].get('bumps',[]): E=E+h*np.exp(-((xx-cx)/rx)**2-((yy-cy)/ry)**2)
    E=cv2.GaussianBlur(E.astype(np.float32),(0,0),8)
for poly,zv in cfg.get('flat',[]):
    mk=np.zeros((H,W),np.float32);cv2.fillPoly(mk,[np.array(poly,np.int32)],1);mk=cv2.GaussianBlur(mk,(0,0),cfg.get('fb',7));E=E*(1-mk)+zv*mk
zl,zh=-cfg.get('zmin',-150),cfg.get('zmax',90);E=np.where(E>0,zh*np.tanh(E/zh),-zl*np.tanh(-E/zl)).astype(np.float32)
# extend downwards by mirroring, for steep tilts
ex=HH-H;mir=lambda a:np.concatenate([a,a[H-2:H-2-ex:-1]],0)
C=mir(out)*np.concatenate([np.ones(H),np.linspace(1,.5,ex)])[:,None,None];AA=np.concatenate([A,np.repeat(np.minimum(A[H-3:H-2],1),ex,0)],0);Z=mir(E)
Zn=Z.copy()
g_=cfg.get('slope',.5);s_=4;zz=cv2.resize(Z.astype(np.float32),(W//s_,HH//s_),interpolation=cv2.INTER_AREA);am=cv2.resize(AA.astype(np.float32),(W//s_,HH//s_),interpolation=cv2.INTER_AREA);zz=np.where(am>.3,zz,-400.)
for _ in range(260):
    o_=zz.copy()
    for dx,dy,l in ((1,0,1),(-1,0,1),(0,1,1),(0,-1,1),(1,1,1.414),(1,-1,1.414),(-1,1,1.414),(-1,-1,1.414)): zz=np.maximum(zz,cv2.warpAffine(zz,np.float32([[1,0,dx],[0,1,dy]]),(W//s_,HH//s_),borderValue=-400)-g_*s_*l)
    if np.abs(zz-o_).max()<.01: break
Z=cv2.GaussianBlur(cv2.resize(zz,(W,HH),interpolation=cv2.INTER_CUBIC),(0,0),7)
print('gentle depth',round(float(Z[AA>.5].min())),round(float(Z[AA>.5].max())))
lum=cv2.GaussianBlur(C.mean(2).astype(np.float32),(0,0),.8);fi=(lum-cv2.GaussianBlur(lum,(0,0),7))*cfg.get('fine',.05);big=cv2.GaussianBlur(Zn,(0,0),3).astype(np.float32);q=lambda a,s:np.tanh(a/s)*s
gx=q(cv2.Sobel(big,5,1,0,ksize=3)/8,cfg.get('nk',.8))+cv2.Sobel(fi.astype(np.float32),5,1,0,ksize=3)/8;gy=q(cv2.Sobel(big,5,0,1,ksize=3)/8,cfg.get('nk',.8))+cv2.Sobel(fi.astype(np.float32),5,0,1,ksize=3)/8
n=np.dstack([-gx,gy,np.ones_like(gx)]);n/=np.linalg.norm(n,axis=2,keepdims=True)
soft=np.zeros((HH,W),np.uint8)
for pts in cfg.get('soft',[]): cv2.fillPoly(soft,[np.array(pts)],255)
for pts in cfg.get('hard',[]): cv2.fillPoly(soft,[np.array(pts)],0)
soft=cv2.GaussianBlur(soft,(0,0),12)
w=lambda n_,i,ql:cv2.imwrite(f'{OUT}/{n_}.webp',i,[cv2.IMWRITE_WEBP_QUALITY,ql])
w('col',C.clip(0,255).astype(np.uint8),92);w('nrm',((n[...,::-1]*.5+.5)*255).astype(np.uint8),88);w('mask',np.dstack([np.zeros_like(soft),soft,(AA*255).astype(np.uint8)]),100)
for i,f in enumerate(cfg['worlds']): w(f'world{i}',cv2.imread(f'{c}/{f}'),92)
import base64;open(f'{OUT}/z.txt','w').write(base64.b64encode((cv2.resize(Z.astype(np.float32),(W//4+1,HH//4+1),interpolation=cv2.INTER_AREA)*32).astype('<i2').tobytes()).decode())
dv=((E-E.min())/(E.max()-E.min())*255*(A>.3)).astype(np.uint8);cv2.imwrite(f'{c}/dchk.jpg',cv2.resize(np.hstack([cv2.cvtColor(dv,8),((n[:H,:,::-1]*.5+.5)*255).astype(np.uint8)]),None,fx=.6,fy=.6))
