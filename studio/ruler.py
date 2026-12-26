import cv2,sys
# ruler.py out  card x0 y0 x1 y1 scale  ...
def g(im,x0,y0,x1,y1,s):
    c=cv2.resize(im[y0:y1,x0:x1],None,fx=s,fy=s,interpolation=2)
    for x in range((x0//10+1)*10,x1,10):
        cv2.line(c,((x-x0)*s,0),((x-x0)*s,6 if x%50 else 18),(0,255,255),1)
        if x%50==0: cv2.putText(c,str(x),((x-x0)*s+3,30),0,.5,(0,255,255),1)
    for y in range((y0//10+1)*10,y1,10):
        cv2.line(c,(0,(y-y0)*s),(6 if y%50 else 18,(y-y0)*s),(0,255,255),1)
        if y%50==0: cv2.putText(c,str(y),(20,(y-y0)*s+5),0,.5,(0,255,255),1)
    return c
import numpy as np
a=sys.argv[2:];o=[]
for i in range(0,len(a),6): o.append(g(cv2.imread(a[i]+'/k.png'),*map(int,a[i+1:i+6])))
h=max(i.shape[0] for i in o);o=[cv2.copyMakeBorder(i,0,h-i.shape[0],0,12,cv2.BORDER_CONSTANT) for i in o];cv2.imwrite(sys.argv[1],np.hstack(o),[1,94])
