from run import *
import sys
HD=[(0,0),(8,7),(12,13),(16,20),(22,31),(30,45.5),(36,52),(45,58),(70,70),(100,82)]
CL=[(0,0),(8,7),(11.5,12),(13,16),(15,22),(17,27),(20,32),(30,43),(45,54),(100,82)]
PALE=[(0,0),(8,7),(12,13),(16,19),(22,27),(30,36),(36,41.5),(45,49),(100,80)]        # a pale coat must not outshine the face
def black(hp,amt=1.0,ab=(0.3,-1.2),dim=0.10,face=None):
    def pre(L,c):
        m=poly(L.shape,hp,8) if hp else c['h']*(1-poly(L.shape,face,10))
        skinlike=ss(L[...,1],5.5,8.5)*ss(L[...,0],16,20); m=m*(1-skinlike)
        m=np.maximum(m,c['h']*(1-ss(L[...,0],16,19.5))*(1-ss(L[...,1],5,7)))*amt        # and every dark strand, brow and lash
        L[...,1]=L[...,1]*(1-m)+ab[0]*m; L[...,2]=L[...,2]*(1-m)+ab[1]*m; L[...,0]*=(1-dim*m); return L
    return pre
def chain(*fs):
    def pre(L,c):
        for f_ in fs: L=f_(L,c)
        return L
    return pre
def hue_dull(test,k,shift=(0,0),where='h'):
    def pre(L,c):
        m=test(L)*(c[where] if where else 1); m=cv2.GaussianBlur(m.astype(np.float32),(0,0),1.5)
        L[...,1]=L[...,1]*(1-m)+(L[...,1]*k+shift[0])*m; L[...,2]=L[...,2]*(1-m)+(L[...,2]*k+shift[1])*m; return L
    return pre
FH=[(150,90),(700,90),(700,300),(600,330),(520,340),(430,340),(360,300),(300,300),(250,360),(280,470),(240,500),(150,470)]
JF=[(730,300),(900,250),(1090,280),(1110,470),(1050,640),(960,720),(760,720),(700,600),(720,420)]
FH2=[(200,80),(740,80),(760,420),(640,420),(600,330),(480,330),(400,300),(330,330),(300,420),(330,500),(250,490),(190,300)]
def hd(sv,T): return [(0,0),(8,7),(12,13),(sv,T),(sv+15,T+8.5),(100,84)]
def cl(p10,p50,p90,tm=19.5,spread=11,gmax=2.6):
    g=min(gmax,max(1.15,spread/max(0.5,p90-p10))); f_=lambda v:tm+g*(v-p50); lo=p10-2.5
    return [(0,0),(max(4,lo-4),max(3,f_(lo)-5)),(lo,f_(lo)),(p90+2,f_(p90+2)),(p90+14,f_(p90+2)+8),(100,84)]
def bone(L,c):       # Margaret's hair: bone grey, not cream
    m=c['h']*ss(L[...,0],28,32)*(1-ss(L[...,1],3.6,5.2)); L[...,1]=L[...,1]*(1-0.4*m); L[...,2]=L[...,2]*(1-0.5*m); return L
R={
'margaret':dict(head=hd(33,48.0),cloth=cl(17,19.5,21.1,18,9),tint=(1,-9,0.6,0.8),pre=bone),
'margaret_b':dict(head=hd(33,48.0),cloth=cl(16.8,19.3,21.1,18,9),tint=(1,-9,0.6,0.8),pre=bone),
'finn':dict(head=hd(30,47.5),cloth=cl(12.5,14.1,15.4),pre=black(FH2),tint=(-2.5,6,0.45,0.75),light=0.14),
'finn_b':dict(head=hd(30,47.5),cloth=cl(12.5,13.8,15.3),pre=black(FH),tint=(-2.5,6,0.45,0.75),light=0.14),
'kade':dict(head=[(0,0),(8,7),(12,12.5),(20,23),(31,46),(46,54.5),(100,84)],cloth=cl(12.2,14.9,16.8,17,7),tint=(0,0.5,0.8,0.8)),
'kade_b':dict(head=[(0,0),(8,7),(12,12.5),(20,23),(30,45),(45,53.5),(100,84)],cloth=cl(12.2,14.1,17.3,17,7),tint=(0,0.5,0.8,0.8)),
'parker':dict(head=hd(23,37.0),cloth=cl(12,13.5,15,18.5,10),light=0.16),
'parker_b':dict(head=hd(23,37.0),cloth=cl(12,13.4,15.1,18.5,10),light=0.16),
'listener':dict(head=hd(31,47.0),cloth=cl(15.3,17.5,19.2,19.5,10),tint=(-3,6,0.3,0.5)),
'mother':dict(head=hd(30,45.0),cloth=cl(15.2,16.9,18.5,19,10),tint=(8,4,0.3,0.5)),
'june':dict(head=hd(28.5,46.5),cloth=cl(13.5,15.2,17.3,19,10),pre=black(None,0.9,face=JF)),
'ellis':dict(soft=3,hchroma=1.35,lc=0.45,head=[(0,0),(8,7),(12.5,11.5),(14.5,15),(16,19),(18.5,25),(21,30.5),(26,35),(40,40),(100,82)],cloth=[(0,0),(12,12),(16,17),(24,27),(31,34.5),(35,39),(45,47),(100,80)],light=0.3,tint=(1,6,0.78,0.78),tmin=25,sallow=0.1),
'pryce':dict(head=hd(29,47.0),cloth=[(0,0),(12,12),(19,20),(24,27),(29.5,34.5),(32.4,38.5),(45,47),(100,80)],tint=(1,6,0.78,0.78),tmin=25,sallow=0.4),
'ossie':dict(head=hd(26,44.0),cloth=[(0,0),(12,12),(16.4,17.5),(21,23.5),(24.4,28.5),(26.4,31.5),(40,44),(100,80)],tint=(2,10.5,0.85,0.85),tmin=20,sallow=0.4),
'sid':dict(sallow=0.55,head=[(0,0),(8,7),(12,12.5),(18,21),(24,31),(28,38.5),(43,47),(100,84)],cloth=cl(12.3,13.6,14.5,18,9),pre=hue_dull(lambda L:(L[...,1]>9)&(L[...,0]<21)&(L[...,0]>13),0.62,(-1,3))),
'ansel':dict(sallow=0.5,tint=(1,6,0.78,0.78),tmin=25,head=hd(29,44.0),cloth=[(0,0),(12,12),(20,21),(25,27.5),(30.6,35),(33.2,39),(45,47),(100,80)],pre=hue_dull(lambda L:(L[...,1]>8)&(L[...,0]<24.5),0.75)),
'diver':dict(sallow=0.2,soft=3,hchroma=1.15,head=[(0,0),(8,7),(13,12.5),(15.4,17),(17.8,24.5),(20.2,31.5),(22,36),(30,42),(45,52),(100,82)],cloth=[(0,0),(12,12),(14,15),(17,21),(20,27),(26,34),(40,46),(100,80)],light=0.18),
'dave':dict(sallow=0.5,head=hd(26.5,44.0),cloth=cl(13.1,15.2,17.2,18.5,10)),
}
GAME={'margaret':'margaret_b','margaret_b':'margaret','finn':'tomas','finn_b':'tomas_b','kade':'kade','kade_b':'kade_b','ellis':'ellis','june':'june','pryce':'pryce','ossie':'ossie','listener':'keeper','sid':'hunter','ansel':'student','diver':'crew','mother':'mother','parker':'parker','parker_b':'parker_b','dave':'dave2'}
# which first-batch picture each is judged beside (Margaret: old everyday beside new everyday)
OLD={'margaret':'margaret','margaret_b':'margaret_b','finn':'tomas','finn_b':'tomas_b','kade':'kade','kade_b':'kade_b','ellis':'ellis','june':'june','pryce':'pryce','ossie':'ossie','listener':'keeper','sid':'hunter','ansel':'student','diver':'crew','mother':'mother','dave':'dave2'}
def make(n):
    kw=dict(R[n]); A=run(n,**kw); cv2.imwrite(os.path.join(OUT,GAME[n]+'.png'),A); return A
if __name__=='__main__':
    for n in (sys.argv[1:] or list(R)): make(n); print(n,'->',GAME[n])
