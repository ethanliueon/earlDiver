# One person at a time: the owner's picture cut from its paper, its own colours kept, and exposed for the talk plate.
from base import *
from mat import matte2
P=OUT+'/'
def poly(shape,pts,soft=6):
    m=np.zeros(shape[:2],np.uint8); cv2.fillPoly(m,[np.array(pts,np.int32)],255); return cv2.GaussianBlur(m.astype(np.float32)/255.,(0,0),soft)
def s2l(x): return np.where(x<=0.04045,x/12.92,((x+0.055)/1.055)**2.4)
def l2s(x): x=np.clip(x,0,None); return np.where(x<=0.0031308,x*12.92,1.055*x**(1/2.4)-0.055)
def Lstar(Y): return np.where(Y>0.008856,116*np.cbrt(Y)-16,903.3*Y)
def Yof(L): return np.where(L>8,((L+16)/116)**3,L/903.3)
DEF=[(0,0),(8,7),(12,13),(16,20),(22,31),(30,44),(36,51),(45,58),(70,72),(100,85)]
def curve(L,pts):
    xs=np.array([p[0] for p in pts],np.float32); ys=np.array([p[1] for p in pts],np.float32)
    lut_x=np.linspace(0,100,401); lut=np.interp(lut_x,xs,ys); k=np.ones(25)/25; lut=np.convolve(np.pad(lut,12,mode='edge'),k,mode='valid')
    return np.interp(L,lut_x,lut)
def expose(bgr,Lnew_fn):
    lin=s2l(bgr); Y=0.0722*lin[...,0]+0.7152*lin[...,1]+0.2126*lin[...,2]; L=Lstar(Y); L2=Lnew_fn(L)
    r=np.clip(Yof(L2)/np.maximum(Y,1e-4),0,9); return l2s(lin*r[...,None])
def prop(col,core):
    inner=core.astype(np.float32).copy(); col=col.copy()
    for s_ in (2,4,8,16,32):
        den=cv2.GaussianBlur(inner,(0,0),s_); near=cv2.GaussianBlur(col*inner[...,None],(0,0),s_)/np.maximum(den,1e-4)[...,None]
        ok=(den>0.03).astype(np.float32); w=((1-inner)*ok)[...,None]; col=col*(1-w)+near*w; inner=np.maximum(inner,ok)
    return col
def finish(n,bgr,f,src=None,h=440,er=2,core_r=4):
    # the cut. Every edge pixel is the figure's own colour from just inside, and its strength is how much of that colour
    # the picture has there (so a wisp of hair is a thin dark wisp, never a pale one carrying the paper with it).
    H,W=f.shape; src=(load(n).astype(np.float32)/255.) if src is None else src
    core=cv2.erode(f,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*core_r+1,2*core_r+1)))
    out_=cv2.dilate(f,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7)))
    F=prop(cv2.GaussianBlur(src,(0,0),0.8),core); B=prop(cv2.GaussianBlur(src,(0,0),2),1-out_)
    d=F-B; den=(d*d).sum(2); a=((src-B)*d).sum(2)/np.maximum(den,1e-5); a=ss(a,0.22,0.78)
    hard=cv2.GaussianBlur(cv2.erode(f,np.ones((3,3),np.uint8)).astype(np.float32),(0,0),1.0)
    a=np.where(den>0.004,a,hard); al=np.where(core>0,1,a*out_); al=cv2.GaussianBlur(al.astype(np.float32),(0,0),0.6)
    col=prop(bgr,core); t=cv2.GaussianBlur(core.astype(np.float32),(0,0),1.5)[...,None]; col=bgr*t+col*(1-t)
    ys,xs=np.nonzero(f); y0,y1,x0,x1=ys.min(),ys.max()-2,max(0,xs.min()-2),min(W,xs.max()+3)
    al[y1-1:]=0
    out=np.dstack([col,al])[max(0,y0-2):y1,x0:x1]; out=(np.clip(out,0,1)*255).astype(np.uint8)
    out=cv2.resize(out,(round(out.shape[1]*h/out.shape[0]),h),interpolation=cv2.INTER_AREA)
    c_=out[...,:3].astype(np.float32); sh=c_+0.35*(c_-cv2.GaussianBlur(c_,(0,0),1.0)); k_=(out[...,3:]>245); out[...,:3]=np.clip(np.where(k_,sh,c_),0,255)
    return out
def onplate(a,h=440):
    a=cv2.resize(a,(round(a.shape[1]*h/a.shape[0]),h),interpolation=cv2.INTER_AREA) if a.shape[0]!=h else a
    w=400; a=a[:,max(0,(a.shape[1]-390)//2):][:,:390]; t=np.zeros((h+16,w,3),np.float32); t[:]=(26,19,20); t[:h//2]=(74,46,22)
    x0=(w-a.shape[1])//2; al=a[...,3:4]/255.; t[8:8+h,x0:x0+a.shape[1]]=t[8:8+h,x0:x0+a.shape[1]]*(1-al)+a[...,:3]*al
    return t.astype(np.uint8)
def side(old,new,path):
    o=cv2.imread(P+old+'.png',cv2.IMREAD_UNCHANGED); a=onplate(o); b=onplate(new); cv2.imwrite(path,np.hstack([a,b]))
def stats(tag,a):
    m=a[...,3]>200; L=lab(a[...,:3]); ch=np.hypot(L[...,1],L[...,2]); print(tag.ljust(10),'L',np.percentile(L[...,0][m],[5,25,50,75,95]).round(0),'chroma',ch[m].mean().round(1))
