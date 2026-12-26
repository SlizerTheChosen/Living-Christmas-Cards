node pops.mjs po $1 & node pops.mjs po $2 & wait
python3 -c "
import cv2,numpy as np
L=[int(x) for x in '$1,$2'.split(',')]
R=[np.hstack([cv2.imread('t3/po_%02d_%d.jpg'%(t,k))[10:720,10:550] for k in range(5)]) for t in L]
n=(len(R)+1)//2
R=[cv2.resize(r,None,fx=.62,fy=.62,interpolation=3) for r in R]
if len(R)%2: R.append(R[0]*0)
cv2.imwrite('look.jpg',np.vstack([np.hstack([R[i],R[i+1]]) for i in range(0,len(R),2)]),[1,92])"
