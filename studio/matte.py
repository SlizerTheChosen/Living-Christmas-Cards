# matte.py <card>: outline from a cutout network, then exact soft edges against the plain grey backdrop
import cv2,numpy as np,sys,onnxruntime as ort
c=sys.argv[1];im=cv2.imread(f'{c}/k.png');H,W=im.shape[:2]
s=ort.InferenceSession('isnet.onnx',providers=['CPUExecutionProvider'])
x=cv2.cvtColor(im,4).astype(np.float32);x=cv2.resize(x,(1024,1024));x=x/255-.5
o=s.run(None,{s.get_inputs()[0].name:x.transpose(2,0,1)[None]})[0][0,0];o=(o-o.min())/(o.max()-o.min());o=cv2.resize(o,(W,H))
fg=cv2.erode((o>.95).astype(np.uint8),np.ones((13,13)));bg=cv2.erode((o<.04).astype(np.uint8),np.ones((13,13)))
# the backdrop is nearly flat: anything close to it AND undecided is backdrop, seen through hair or not
f=im.astype(np.float64);w=cv2.GaussianBlur(bg.astype(np.float64),(0,0),60);B=cv2.GaussianBlur(f*bg[...,None],(0,0),60)/(w[...,None]+1e-9);med=np.median(f[bg>0],0);B=np.where(w[...,None]>1e-4,B,med)
d=np.linalg.norm(cv2.GaussianBlur(f,(0,0),.7)-B,axis=2)
tri=np.where(fg>0,1.,np.where(bg>0,0.,.5));tri=np.where((tri==.5)&(d<5)&(o<.85),0.,tri);tri=np.where((tri==.5)&(d>70),1.,tri)
from pymatting import estimate_alpha_cf,estimate_foreground_ml
rgb=im[...,::-1]/255.;a=estimate_alpha_cf(rgb,tri);F=estimate_foreground_ml(rgb,a)
a=np.clip((a-.05)/.9,0,1)
n,l,st,_=cv2.connectedComponentsWithStats((a>.15).astype(np.uint8));k=1+np.argmax(st[1:,4]);a=a*(cv2.dilate((l==k).astype(np.uint8),np.ones((3,3)))>0)
np.save(f'{c}/a.npy',a.astype(np.float32));cv2.imwrite(f'{c}/F.png',(F[...,::-1]*255).clip(0,255).astype(np.uint8))
t=np.array([60,30,20]);cv2.imwrite(f'{c}/cut.jpg',cv2.resize((F[...,::-1]*255*a[...,None]+t*(1-a[...,None])).astype(np.uint8),None,fx=.85,fy=.85,interpolation=3),[1,92])
