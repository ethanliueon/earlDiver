from base import *
def matte2(im,thr=5.0,wl=0.45):
    H,W=im.shape[:2]; L=lab(cv2.GaussianBlur(im,(0,0),1.0))
    # the paper's own colour, allowed to drift across the sheet: a plane fitted through the border strips
    b=np.zeros((H,W),bool); b[:40]=1; b[:int(H*0.45),:30]=1; b[:int(H*0.2),-30:]=1
    yy,xx=np.mgrid[0:H,0:W].astype(np.float32); A=np.stack([np.ones(b.sum()),xx[b]/W,yy[b]/H],1)
    bg=np.zeros_like(L)
    for c in range(3):
        v=L[...,c][b]; ok=np.abs(v-np.median(v))<6; co=np.linalg.lstsq(A[ok],v[ok],rcond=None)[0]; bg[...,c]=np.median(v) if c==0 else co[0]+co[1]*xx/W+co[2]*yy/H
    d=np.sqrt((wl*(L[...,0]-bg[...,0]))**2+(2*(L[...,1]-bg[...,1]))**2+(2*(L[...,2]-bg[...,2]))**2)
    f=(d>thr).astype(np.uint8)
    f=cv2.morphologyEx(f,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5)))
    f=cv2.morphologyEx(f,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7)))
    k,lb,st,_=cv2.connectedComponentsWithStats(f); f=(lb==1+np.argmax(st[1:,4])).astype(np.uint8)
    k,lb,st,_=cv2.connectedComponentsWithStats(1-f)
    for i in range(1,k):
        x,y,w,h,a=st[i]
        if not(x==0 or y==0 or x+w>=W or y+h>=H) and a<160: f[lb==i]=1
    f=(cv2.GaussianBlur(f.astype(np.float32),(0,0),1.6)>0.5).astype(np.uint8)
    return f,d
if __name__=='__main__':
    ts=[]
    for n in SRC:
        im=load(n); f,d=matte2(im); v=cv2.convertScaleAbs(im,alpha=1.6); v[f==0]=(40,40,200)
        ed=cv2.dilate(f,np.ones((3,3),np.uint8))-f; 
        s=330/v.shape[1]; v=cv2.resize(v,(330,int(v.shape[0]*s)),interpolation=cv2.INTER_AREA); t=np.zeros((440,330,3),np.uint8); t[:min(440,v.shape[0])]=v[:440]; ts.append(t)
    cv2.imwrite('matte.png',np.vstack([np.hstack(ts[i:i+6]) for i in range(0,18,6)]))
