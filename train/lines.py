"""Level each page and cut out its five line pairs.  python3 train/lines.py
pages/pNN.png -> ln/pNN_1x.png (Xiao'erjing) and ln/pNN_1c.png (the Chinese under it)"""
import cv2,glob,os
import numpy as np
os.makedirs('level',exist_ok=True)
# ---- find the long ruled lines, and turn the page until they are flat
out={}
for f in sorted(glob.glob('pages/*.png')):
    g=cv2.imread(f,0); H,W=g.shape
    b=(g<140).astype(np.uint8)*255
    # skew from long horizontal rules
    best=(0,-1)
    for a in np.arange(-2.5,2.51,0.1):
        M=cv2.getRotationMatrix2D((W/2,H/2),a,1)
        r=cv2.warpAffine(b,M,(W,H)); p=(r>127).sum(1).astype(float)
        s=np.sort(p)[-14:].sum()
        if s>best[1]: best=(a,s)
    a=best[0]
    M=cv2.getRotationMatrix2D((W/2,H/2),a,1)
    g=cv2.warpAffine(g,M,(W,H),borderValue=255); cv2.imwrite(f.replace('pages','level'),g)
    b=(g<140).astype(np.uint8)*255
    op=cv2.morphologyEx(b,cv2.MORPH_OPEN,np.ones((1,60),np.uint8))
    p=(op>0).sum(1)
    ys=[y for y in range(H) if p[y]>0.35*W]
    gr=[]
    for y in ys:
        if gr and y-gr[-1][-1]<=6: gr[-1].append(y)
        else: gr.append([y])
    c=[int(np.mean(x)) for x in gr]
    out[f[6:-4]]=c
# ---- lay the book's form over them, and cut
T=[0,62,107,152,241,302,347,393,482,543,588,634,723,784,829,875,965,1026,1071,1118]
X=[(62,107),(241,302),(482,543),(723,784),(965,1026)]
C=[(107,152),(302,347),(543,588),(784,829),(1026,1071)]
os.makedirs('ln',exist_ok=True)
for p,c in out.items():
    c=np.array(c); best=None
    for o in np.arange(45,100):
        d=np.abs(c[:,None]-(np.array(T)+o)[None]).min(1); s=(d<6).sum()-d.clip(0,20).mean()/50
        if best is None or s>best[1]: best=(o,s)
    o=best[0]
    snap=lambda t: (lambda d: int(c[d.argmin()]) if d.min()<=9 else int(t+o))(np.abs(c-(t+o)))
    g=cv2.imread(f'level/{p}.png',0); H,W=g.shape
    b=(g<140).astype(np.uint8)*255
    rule=cv2.morphologyEx(b,cv2.MORPH_OPEN,np.ones((1,60),np.uint8)); rule=cv2.dilate(rule,np.ones((3,3),np.uint8))
    cl=g.copy(); cl[rule>0]=255
    # frame verticals
    v=cv2.morphologyEx(b,cv2.MORPH_OPEN,np.ones((45,1),np.uint8)); xs=np.where((v>0).sum(0)>0.25*H)[0]
    L=[x for x in xs if x<W*0.2]; Rr=[x for x in xs if x>W*0.8]
    x0=max(L)+2 if L else 25; x1=min(Rr)-2 if Rr else W-25
    for i,((a,b1),(e,f)) in enumerate(zip(X,C),1):
        ya,yb=snap(a),snap(b1); yc,yd=snap(e),snap(f)
        cv2.imwrite(f'ln/{p}_{i}x.png',cl[ya-3:yb+5,x0-6:x1+6]); cv2.imwrite(f'ln/{p}_{i}c.png',cl[yc-2:yd+4,x0-6:x1+6])
