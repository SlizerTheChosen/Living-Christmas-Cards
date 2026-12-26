# bundles each card's files into one download
import cv2,os,json,struct,glob,sys
ids=[d for d in sorted(os.listdir('app/assets')) if os.path.isdir('app/assets/'+d) and d not in('site','scrooge2','c','j')]
os.makedirs('dist/c',exist_ok=True)
for i in ids:
    if len(sys.argv)>1 and i not in sys.argv[1:]: continue
    fs={f:f'app/assets/{i}/{f}' for f in sorted(os.listdir(f'app/assets/{i}'))}
    if i=='scrooge': fs.update({'alt_'+f:f'app/assets/scrooge2/{f}' for f in os.listdir('app/assets/scrooge2')})
    import base64;o={}
    for f,p in fs.items():
        d=open(p,'rb').read()
        if f in('f_back_nrm.webp','f_back_col.webp','f_front_nrm.webp','f_front_col.webp'):
            im=cv2.imread(p)
            if f=='f_back_nrm.webp': im=cv2.resize(im,(1000,1457),interpolation=3)
            d=cv2.imencode('.webp',im,[cv2.IMWRITE_WEBP_QUALITY,84 if 'back' in f else 87])[1].tobytes()
        o[f]=d.decode().strip() if f.endswith('z.txt') else base64.b64encode(d).decode()
    os.makedirs('dist/j',exist_ok=True);json.dump(o,open(f'dist/j/{i}.json','w'),separators=(',',':'))
