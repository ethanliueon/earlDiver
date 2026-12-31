# (8.9.2, owner) The boats of Kade's fleet and the Station's No. 7 are the owner's own sheet of submarines
# (tools/subs_src/sheet.webp), each side view cut from its blue ground. Run: python3 tools/cut_subs.py
import cv2, numpy as np, os
H=os.path.dirname(os.path.abspath(__file__)); a=cv2.imread(H+'/subs_src/sheet.webp').astype(np.float32)/255.
BOX={'sub7':(35,52,413,172),'cyl':(36,355,408,161),'bubble':(723,32,297,191),'wing':(752,271,342,114),'research':(713,607,227,122),'explorer':(1145,831,260,124),'attack':(355,611,188,102)}
# (10.0.0, owner: the player's subs "(his sheet's unused boats)" become his pictures too) the boats the story does not use,
# cut the same way into assets/subs. True = the picture's bow is to the left on the sheet: turned over, so that every
# player's boat faces right as the game draws her.
MINE={'plain':(61,256,394,84,False),'grey2':(732,414,370,92,False),'support':(732,832,258,108,False),'mining':(332,837,244,93,True),'cargo':(1094,606,250,113,True),
      'attack':(355,611,188,102,False),'research':(713,607,227,122,True),'explorer':(1145,831,260,124,True)}
# (10.0.26, owner's list: "front views for mid-turn") the sheet's end-on view of each of the player's boats (the plain
# cylinder's is its short three-quarter view; the grey two-window boat has none), for the moment she turns about
FRONT={'plain_f':(480,254,178,94),'attack_f':(560,572,94,164),'support_f':(1002,806,112,148),'research_f':(954,572,96,164),'mining_f':(594,790,98,156),'cargo_f':(1358,558,128,178),'explorer_f':(1422,800,104,158)}
os.makedirs(H+'/../assets/subs',exist_ok=True); JOBS=[(n,b,0) for n,b in BOX.items() if n!='attack']+[(n,b[:4],1) for n,b in MINE.items()]+[(n,b,1) for n,b in FRONT.items()]
ss=lambda x,a_,b_: (lambda t:t*t*(3-2*t))(np.clip((x-a_)/(b_-a_),0,1))
for n,(x,y,w,h),mine in JOBS:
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
    ys,xs=np.nonzero(al>0.05); fb=(ys.min(),ys.max()+1,xs.min(),xs.max()+1)   # (10.0.26) a fleet boat keeps the frame it was first cut to: the game's places on her (her 7, Kade's footing, her lamps) are in its pixels
    if True:
        # (10.0.26) the fleet's boats and No. 7 too: they had kept the fringe (it was keyed out only for the player's boats)
        # (10.0.0) the sheet lays a soft dark-blue shadow under every boat, which the cut above keeps as a blue fringe
        # (seen under the skids and along the keel). Whatever is still blue (the ground's own hue, however dark) and
        # joined to the outside goes, and so do the pockets of ground shut in between a hull and its skids or pipes; a
        # window's blue-grey glass is far greyer than the ground and stays.
        blue=1-np.clip((L[...,2]-med[2])/max(1e-6,-med[2]),0,1); sh=((blue>0.42)|(al<0.5)).astype(np.uint8)
        nn,lab,st,_=cv2.connectedComponentsWithStats(sh); edge_l=np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])); gone=np.union1d(edge_l[edge_l>0],1+np.nonzero(st[1:,4]>150)[0]); out_m=np.isin(lab,gone).astype(np.float32)
        out_m=cv2.dilate(out_m,np.ones((3,3),np.uint8)); al=al*(1-cv2.GaussianBlur(out_m,(0,0),1.1)); al=ss(al,0.12,0.9)
        m=(al>0.5).astype(np.uint8); nn,lab,st,_=cv2.connectedComponentsWithStats(m); big=1+np.argmax(st[1:,4]); al=al*cv2.dilate((lab==big).astype(np.uint8),np.ones((9,9),np.uint8))
    col=(c-(1-al[...,None])*bgc)/np.maximum(al[...,None],0.25); col=np.clip(col,0,1)             # the blue taken back out of the soft edge
    ys,xs=np.nonzero(al>0.05); y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
    if not mine: y0,y1,x0,x1=fb
    out=(np.dstack([col,al])[y0:y1,x0:x1]*255).astype(np.uint8)
    if mine and n in MINE and MINE[n][4]: out=np.ascontiguousarray(out[:,::-1])
    cv2.imwrite(H+'/../assets/%s/%s.webp'%('subs' if mine else 'fleet',n),out,[cv2.IMWRITE_WEBP_QUALITY,92]); print(n,out.shape[1],out.shape[0])
# No. 7 also faces the other way in the game, and a mirrored boat's number would read backwards: a second picture with
# the 7 turned over in its place, so that mirrored it reads true.
a7=cv2.imread(H+'/../assets/fleet/sub7.webp',-1); x0,y0,x1,y1=393,180,518,348; box=a7[y0:y1,x0:x1,:3]
g=cv2.cvtColor(box,cv2.COLOR_BGR2GRAY).astype(np.float32); loc=cv2.GaussianBlur(g,(0,0),21); m=((g-loc)>16).astype(np.uint8)
m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); nn,lab,st,_=cv2.connectedComponentsWithStats(m); big=1+np.argmax(st[1:,4]); m=(lab==big).astype(np.uint8)
md=cv2.dilate(m,np.ones((11,11),np.uint8)); hull=cv2.inpaint(box,md*255,7,cv2.INPAINT_TELEA)
al=cv2.GaussianBlur(cv2.dilate(m,np.ones((3,3),np.uint8)).astype(np.float32),(0,0),0.8)[...,None]; alf=al[:,::-1]; dig=box[:,::-1].astype(np.float32)
out=a7.copy(); out[y0:y1,x0:x1,:3]=np.clip(hull*(1-alf)+dig*alf,0,255).astype(np.uint8); cv2.imwrite(H+'/../assets/fleet/sub7m.webp',out,[cv2.IMWRITE_WEBP_QUALITY,92]); print('sub7m')
# (10.0.0) the player's compact boat carries a 12: the same for her, both figures turned over in their place
a12=cv2.imread(H+'/../assets/subs/attack.webp',-1); x0,y0,x1,y1=200,128,318,232; box=a12[y0:y1,x0:x1,:3]
g=cv2.cvtColor(box,cv2.COLOR_BGR2GRAY).astype(np.float32); loc=cv2.GaussianBlur(g,(0,0),21); m=((g-loc)>16).astype(np.uint8)
m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); nn,lab,st,_=cv2.connectedComponentsWithStats(m); m=np.isin(lab,1+np.nonzero(st[1:,4]>250)[0]).astype(np.uint8)
md=cv2.dilate(m,np.ones((11,11),np.uint8)); hull=cv2.inpaint(box,md*255,7,cv2.INPAINT_TELEA)
al=cv2.GaussianBlur(cv2.dilate(m,np.ones((3,3),np.uint8)).astype(np.float32),(0,0),0.8)[...,None]; alf=al[:,::-1]; dig=box[:,::-1].astype(np.float32)
out=a12.copy(); out[y0:y1,x0:x1,:3]=np.clip(hull*(1-alf)+dig*alf,0,255).astype(np.uint8); cv2.imwrite(H+'/../assets/subs/attackm.webp',out,[cv2.IMWRITE_WEBP_QUALITY,92]); print('attackm')
