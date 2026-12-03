# (8.9.0) The portraits' bench: one person at a time. Run: python3 tools/portraits/all.py  (writes assets/people/*.png)
import cv2, numpy as np
import os
HERE=os.path.dirname(os.path.abspath(__file__)); SRCD=os.path.join(HERE,'..','people_src','cast4'); OUT=os.path.join(HERE,'..','..','assets','people')
# (8.9.0, owner) the fourth cast: the owner's own painterly pictures, one file a face (the pairs already carry their approved
# coat tints, Kade's black, the repainted 7 and Parker's quieted skin: the scratch work of the sessions before)
NAMES=['margaret','margaret_b','finn','finn_b','kade','kade_b','parker','parker_b','listener','mother','june','ellis','pryce','ossie','sid','ansel','diver','dave']
SRC={n:os.path.join(SRCD,n+'.png') for n in NAMES}
def ss(x,a,b): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def load(n): return cv2.imread(SRC[n])
def matte(im,thr=16):
    s=im.astype(np.float32); H,W=s.shape[:2]
    # the paper: a smooth field fitted through the border
    bgc=np.median(np.vstack([s[:50,:50].reshape(-1,3),s[:50,-50:].reshape(-1,3),s[50:300,:25].reshape(-1,3)]),0)
    d=np.abs(cv2.GaussianBlur(s,(0,0),1.3)-bgc).sum(2)
    f=(d>thr).astype(np.uint8)
    f=cv2.morphologyEx(f,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))
    k,lab,st,_=cv2.connectedComponentsWithStats(f); f=(lab==1+np.argmax(st[1:,4])).astype(np.uint8)
    inv=1-f; k,lab,st,_=cv2.connectedComponentsWithStats(inv)          # holes filled (no see-through coats)
    for i in range(1,k):
        x,y,w,h,a=st[i]
        if not(x==0 or y==0 or x+w>=W or y+h>=H) : f[lab==i]=1
    f=cv2.morphologyEx(f,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7)))
    k,lab,st,_=cv2.connectedComponentsWithStats(f); f=(lab==1+np.argmax(st[1:,4])).astype(np.uint8)
    return f,bgc
def skin(im,f,dark=False):
    h=cv2.cvtColor(im,cv2.COLOR_BGR2HSV)
    if dark: m=(h[...,0]>1)&(h[...,0]<24)&(h[...,1]>60)&(h[...,2]>38)
    else: m=(h[...,0]>2)&(h[...,0]<23)&(h[...,1]>55)&(h[...,2]>44)
    return (m&(f>0)).astype(np.uint8)
def lab(im): return cv2.cvtColor(im.astype(np.float32)/255.,cv2.COLOR_BGR2LAB)
def unlab(L): return np.clip(cv2.cvtColor(L.astype(np.float32),cv2.COLOR_LAB2BGR),0,1)
