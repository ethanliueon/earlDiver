# (8.9.2, owner) The boats of Kade's fleet and the Station's No. 7 are the owner's own sheet of submarines
# (tools/subs_src/sheet.webp), each side view cut from its blue ground. Run: python3 tools/cut_subs.py
import cv2, numpy as np, os
H=os.path.dirname(os.path.abspath(__file__)); a=cv2.imread(H+'/subs_src/sheet.webp').astype(np.float32)/255.
BOX={'sub7':(35,52,413,172),'cyl':(36,355,408,161),'bubble':(723,32,297,191),'wing':(752,271,342,114),'research':(713,607,227,122),'explorer':(1145,831,260,124),'attack':(355,611,188,102)}
ss=lambda x,a_,b_: (lambda t:t*t*(3-2*t))(np.clip((x-a_)/(b_-a_),0,1))
for n,(x,y,w,h) in BOX.items():
    # (8.9.3, owner: "try increasing the resolution yourself") each crop was enlarged three times by a trained enlarger
    # (tools/subs_src/up/upscale.cjs, the RDN model of @upscalerjs/esrgan-medium) and kept in subs_src/up; plain
    # resampling stands in for a boat that has no enlarged crop yet.
    p=6; u=cv2.imread(H+'/subs_src/up/%s.png'%n)
    c=u.astype(np.float32)/255. if u is not None else np.clip(cv2.resize(a[y-p:y+h+p,x-p:x+w+p],None,fx=3,fy=3,interpolation=cv2.INTER_LANCZOS4),0,1)
    L=cv2.cvtColor(c,cv2.COLOR_BGR2Lab); edge=np.concatenate([L[:12].reshape(-1,3),L[-12:].reshape(-1,3),L[:,:12].reshape(-1,3),L[:,-12:].reshape(-1,3)]); med=np.median(edge,0)
    bgc=np.median(np.concatenate([c[:8].reshape(-1,3),c[-8:].reshape(-1,3)]),0)
    d=np.sqrt((((L-med)*np.array([0.55,1,1]))**2).sum(2)); al=ss(d,5,13)
    m=(al>0.5).astype(np.uint8); nn,lab,st,_=cv2.connectedComponentsWithStats(m)            # the sheet's lettering and specks go; the boat is the biggest piece and whatever touches it
    big=1+np.argmax(st[1:,4]); keep=cv2.dilate((lab==big).astype(np.uint8),np.ones((13,13),np.uint8)); al=al*keep
    col=(c-(1-al[...,None])*bgc)/np.maximum(al[...,None],0.25); col=np.clip(col,0,1)             # the blue taken back out of the soft edge
    ys,xs=np.nonzero(al>0.05); y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
    out=(np.dstack([col,al])[y0:y1,x0:x1]*255).astype(np.uint8); cv2.imwrite(H+'/../assets/fleet/%s.webp'%n,out,[cv2.IMWRITE_WEBP_QUALITY,92]); print(n,out.shape[1],out.shape[0])
# No. 7 also faces the other way in the game, and a mirrored boat's number would read backwards: a second picture with
# the 7 turned over in its place, so that mirrored it reads true.
a7=cv2.imread(H+'/../assets/fleet/sub7.webp',-1); x0,y0,x1,y1=393,180,518,348; box=a7[y0:y1,x0:x1,:3]
g=cv2.cvtColor(box,cv2.COLOR_BGR2GRAY).astype(np.float32); loc=cv2.GaussianBlur(g,(0,0),21); m=((g-loc)>16).astype(np.uint8)
m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); nn,lab,st,_=cv2.connectedComponentsWithStats(m); big=1+np.argmax(st[1:,4]); m=(lab==big).astype(np.uint8)
md=cv2.dilate(m,np.ones((11,11),np.uint8)); hull=cv2.inpaint(box,md*255,7,cv2.INPAINT_TELEA)
al=cv2.GaussianBlur(cv2.dilate(m,np.ones((3,3),np.uint8)).astype(np.float32),(0,0),0.8)[...,None]; alf=al[:,::-1]; dig=box[:,::-1].astype(np.float32)
out=a7.copy(); out[y0:y1,x0:x1,:3]=np.clip(hull*(1-alf)+dig*alf,0,255).astype(np.uint8); cv2.imwrite(H+'/../assets/fleet/sub7m.webp',out,[cv2.IMWRITE_WEBP_QUALITY,92]); print('sub7m')
