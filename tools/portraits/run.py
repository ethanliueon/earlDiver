from p import *
from heads import HEAD,EXTRA
CLOTH=[(0,0),(8,8),(12,15),(16,22),(22,31),(30,42),(45,56),(100,85)]
MAT={'kade':(7,0.45,975),'kade_b':(7,0.8,972)}
def masks(n,im):
    t=MAT.get(n,(5,0.45,None)); f,_=matte2(im,t[0],t[1])
    if t[2]: f[t[2]:]=0; f[:,750:]=0
    h=poly(im.shape,HEAD[n],10); ex=np.zeros_like(h)
    for e in EXTRA.get(n,[]): ex=np.maximum(ex,poly(im.shape,e,8))
    return f,h,ex
def steel(L):
    loc=cv2.GaussianBlur(L[...,0],(0,0),18); ch=np.hypot(L[...,1],L[...,2])
    s=((L[...,0]>loc+4)&(ch<7)).astype(np.uint8); s=cv2.morphologyEx(s,cv2.MORPH_OPEN,np.ones((5,5),np.uint8)); return cv2.GaussianBlur(cv2.dilate(s,np.ones((7,7),np.uint8)).astype(np.float32),(0,0),2)
def run(n,pre=None,head=DEF,cloth=CLOTH,tint=None,light=0.10,ldir=(1,-0.6),post=None,chroma=1.0,sallow=0.25,tmin=0,lc=0.3,soft=0,csoft=2.0,hchroma=1.0):
    im=load(n); f,h,ex=masks(n,im); H,W=f.shape; yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
    L=lab(im); a=cv2.GaussianBlur(L[...,1],(0,0),1.2); b=cv2.GaussianBlur(L[...,2],(0,0),1.2)     # the file's colour grain quieted (it grows when darks are lifted)
    dk=1-ss(L[...,0],14,26); L[...,1]=L[...,1]*(1-dk)+a*dk; L[...,2]=L[...,2]*(1-dk)+b*dk
    c=(1-np.maximum(h,ex))
    if csoft:                                    # the cloth's dab-mottle calmed, its folds and its steel kept
        Lc=L[...,0].copy()
        for _ in range(2): Lc=cv2.bilateralFilter(Lc,-1,csoft,W/110)
        st_=steel(L); L[...,0]=L[...,0]*(1-c*(1-st_))+Lc*c*(1-st_)
    if soft:
        Ls=cv2.bilateralFilter(L[...,0],-1,soft,W/90); L[...,0]=L[...,0]*(1-h)+Ls*h
    ctx=dict(n=n,im=im,f=f,h=h,ex=ex,c=c,xx=xx,yy=yy)
    if pre: L=pre(L,ctx)
    sm_=np.maximum(h,ex)*sallow*ss(L[...,1],3,6); L[...,1]*=(1-sm_)                 # rosy skin made sallow (the first batch's finish)
    if tint:                                    # the cloth's own colour, one cloth: (a,b), how much in shadow, how much in light
        ta,tb,k0,k1=tint; cm=c*(1-steel(L))*ss(L[...,0],tmin-2,tmin+2); m=cm[f>0]; g=L[...,0]; lo,hi=np.percentile(g[(f>0)&(c>0.5)],[25,88])
        if tmin==0: cm=cm*(1-ss(g,hi+3,hi+7))            # flesh below the collar line is lighter than a dark coat: never tinted
        w=cm*(k0+(k1-k0)*np.clip((g-lo)/max(1,hi-lo),0,1)); L[...,1]=L[...,1]*(1-w)+ta*w; L[...,2]=L[...,2]*(1-w)+tb*w
    hm_=np.maximum(h,ex); L[...,1]*=chroma*(1+(hchroma-1)*hm_); L[...,2]*=chroma*(1+(hchroma-1)*hm_)
    x=unlab(L)
    # the light: from in front and above, across the head (a slope, not a spot)
    ys,xs=np.nonzero((h>0.5)&(f>0)); cx,cy=xs.mean(),ys.mean(); r=max(xs.max()-xs.min(),ys.max()-ys.min())/2
    d=((xx-cx)*ldir[0]+(yy-cy)*ldir[1])/(r*np.hypot(*ldir)); gl=1+light*np.clip(d,-1,1)*np.maximum(h,ex*0)
    def Lf(l): return (curve(l,head)*np.maximum(h,ex)+curve(l,cloth)*c)*gl
    out=expose(x,Lf)
    ff=f.astype(np.float32); big=cv2.GaussianBlur(out*ff[...,None],(0,0),W/70)/np.maximum(cv2.GaussianBlur(ff,(0,0),W/70),1e-3)[...,None]
    out=np.clip(out+lc*(out-big)*ff[...,None],0,1)                # planes parted a little (the first batch is crisper)
    if post: out=post(out,ctx)
    return finish(n,out,f)
