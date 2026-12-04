# (9.7.0) The style sheet and two mock screens (docs/v9_record/mine_style_*), built only from assets/ui/orn (tools/bake_ornament.py)
# and the game's own item pictures (dumped by the scratchpad's lab/itemsdump.cjs). Paths point at a scratchpad: a tool for mock-ups, not the game.
# the style sheet and two mock screens, built only from assets/ui/orn and the game's own pictures
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import json
S='/tmp/claude-0/-home-user-earldiver/b41c1f7e-0b97-5070-b71a-d1c24bdba339/scratchpad/'
D='/home/user/earldiver/assets/ui/orn/'
SC=lambda sz,w='': ImageFont.truetype(S+('alegsc%s.ttf'%w if w else 'alegsc.ttf'), sz)
TX=lambda sz: ImageFont.truetype(S+'fonts/Alegreya[wght].ttf', sz)
L=lambda n: Image.open(D+n+'.png').convert('RGBA')
RAR={'common':(201,205,196),'uncommon':(138,174,124),'rare':(111,156,200),'exotic':(169,135,198),'legendary':(207,138,74)}
BONE=(226,218,200); DIM=(160,154,140); BOARD=(12,16,24)
items={x['id']:x for x in json.load(open(S+'items/items.json'))}
pic=lambda i: Image.open(S+'items/%s.png'%i).convert('RGBA')
def sc_(im,k): return im.resize((max(1,int(im.width*k)),max(1,int(im.height*k))),Image.LANCZOS)

def spaced(d, xy, t, f, fill, sp=0.06, anchor='l'):
    x,y=xy; w=sum(d.textlength(c,font=f) for c in t)+sp*f.size*(len(t)-1)
    if anchor=='c': x-=w/2
    if anchor=='r': x-=w
    for c in t: d.text((x,y),c,font=f,fill=fill); x+=d.textlength(c,font=f)+sp*f.size
    return w

def panel(bg, x0,y0,x1,y1, corner='corner_m', K=0.5, board=BOARD, legendary=False):
    """a framed panel: board, edges tiled between the corners, corners (flipped) on top"""
    d=ImageDraw.Draw(bg); d.rectangle([x0,y0,x1,y1],fill=board+(250,))
    c=L(corner); s=c.width; o=0.3*s; bwp=0.095*s; c=sc_(c,K); bwS=bwp*K
    e=L('edge'); Ke=K*bwp/(256*0.095); e=sc_(e,Ke)
    off=(o+bwp/2)*K; cx0=x0+bwS/2-off; cy0=y0+bwS/2-off; cs=c.width
    # edges
    yt, yb, xl, xr = y0+bwS/2, y1-bwS/2, x0+bwS/2, x1-bwS/2
    a0=cx0+cs-4; a1=(x1-bwS/2+off)-cs+4
    x=a0
    while a1-x>=1:
        w=int(min(e.width,a1-x)); 
        for yy,flip in ((yt,False),(yb,True)):
            im=e.crop((0,0,w,e.height)); im=im.transpose(Image.FLIP_TOP_BOTTOM) if flip else im
            bg.alpha_composite(im,(int(x),int(yy-e.height/2)))
        x+=w
    ev=e.rotate(90,expand=True); b0=cy0+cs-4; b1=(y1-bwS/2+off)-cs+4; y=b0
    while b1-y>=1:
        h=int(min(ev.height,b1-y))
        for xx,flip in ((xl,False),(xr,True)):
            im=ev.crop((0,0,ev.width,h)); im=im.transpose(Image.FLIP_LEFT_RIGHT) if flip else im
            bg.alpha_composite(im,(int(xx-ev.width/2),int(y)))
        y+=h
    leg=sc_(L('corner_leg'),K*L(corner).width/L('corner_leg').width) if legendary else c
    bg.alpha_composite(leg,(int(cx0),int(cy0)))
    bg.alpha_composite(c.transpose(Image.FLIP_LEFT_RIGHT),(int(x1-bwS/2+off-cs),int(cy0)))
    bg.alpha_composite(c.transpose(Image.FLIP_TOP_BOTTOM),(int(cx0),int(y1-bwS/2+off-cs)))
    bg.alpha_composite((leg if legendary else c).transpose(Image.ROTATE_180),(int(x1-bwS/2+off-cs),int(y1-bwS/2+off-cs)))

def plate(bg, name, x,y,w,h, text=None, f=None, col=BONE):
    im=L(name).resize((w,h),Image.LANCZOS); bg.alpha_composite(im,(x,y))   # whole, never sliced: its light runs across it
    if text:
        d=ImageDraw.Draw(bg); spaced(d,(x+w/2,y+h/2-f.size*0.62),text,f,col,0.08,'c')

def fitpic(im,w,h):
    im=im.copy(); bb=im.getbbox(); im=im.crop(bb) if bb else im; im.thumbnail((w,h),Image.LANCZOS); return im

def bgscene(W,H):
    import numpy as np
    yy,xx=np.mgrid[0:H,0:W]; r=np.hypot((xx-W/2)/(W*0.7),(yy-H/2)/(H*0.8)); k=np.clip(1-r,0,1)[...,None]
    c=np.array([6,9,14])*(1-k)+np.array([16,22,32])*k
    return Image.fromarray(np.dstack([c,np.full((H,W),255)]).astype('uint8'),'RGBA')

# ------------------------------------------------------------- the shop (844 x 390 at 2x)
def shop():
    W,H=1688,780; bg=bgscene(W,H); d=ImageDraw.Draw(bg)
    port=Image.open('/home/user/earldiver/assets/people/margaret.png').convert('RGBA'); port=fitpic(port,330,620)
    # the grid panel
    gx0,gy0,gx1,gy1=330,120,1090,650
    panel(bg,gx0,gy0,gx1,gy1,'corner_m',0.62)
    bg.alpha_composite(port,(10,H-port.height-6))
    # category tabs on its top edge
    cats=['For you','Fins','Suits','Nets','Air']; tw=138; tx=gx0+34
    for i,cn in enumerate(cats):
        im=L('tab_red' if i==0 else 'tab_grey').resize((tw,50),Image.LANCZOS); bg.alpha_composite(im,(tx+i*(tw+6),gy0-48))
        spaced(d,(tx+i*(tw+6)+tw/2,gy0-48+25-24*0.62+2),cn.upper(),SC(24,'700'),BONE if i==0 else DIM,0.08,'c')
    # the title tab: the shop's own name
    plate(bg,'btn_grey',(gx0+gx1)//2-200,4,400,56,"MARGARET'S HUT",SC(30,'700'))
    # wells: 3 across, 2 rows
    ids=['rubber','reeffin','oarcrest','dry','rebreather','oldskin']; ww,wh=226,232; sx=gx0+44; sy=gy0+40
    for k,i in enumerate(ids):
        it=items[i]; x=sx+(k%3)*(ww+14); y=sy+(k//3)*(wh+14)
        bg.alpha_composite(sc_(L('well'),ww/240),(x,y))
        p=fitpic(pic(i),ww-50,wh-90); bg.alpha_composite(p,(x+ww//2-p.width//2,y+wh//2-p.height//2+4))
        if it['rarity'] not in ('common',):
            n=it['name'] if len(it['name'])<20 else it['name'][:18]+'…'
            spaced(d,(x+ww/2,y+12),n.upper(),SC(19,'700'),RAR[it['rarity']],0.05,'c')
        pr='$'+f"{it['price']:,}"
        spaced(d,(x+ww-16,y+wh-44),pr,SC(26,'700'),(214,206,186),0.02,'r')
        if k==2: sel=(x,y)
    # the detail panel
    dx0,dy0,dx1,dy1=1130,40,1650,740
    it=items['oarcrest']; panel(bg,dx0,dy0,dx1,dy1,'corner_m',0.62,legendary=True)
    spaced(d,((dx0+dx1)/2,dy0+30),it['name'].upper(),SC(34,'700'),RAR['legendary'],0.06,'c')
    f=SC(22); a='LEGENDARY'; b=' FINS'; wa=d.textlength(a,font=f); wb=d.textlength(b,font=f); x=(dx0+dx1)/2-(wa+wb)/2
    d.text((x,dy0+76),a,font=f,fill=RAR['legendary']); d.text((x+wa,dy0+76),b,font=f,fill=DIM)
    p=fitpic(pic('oarcrest'),380,170); bg.alpha_composite(p,(int((dx0+dx1)/2-p.width/2),dy0+118))
    dv=sc_(L('divider'),(dx1-dx0-30)/512); bg.alpha_composite(dv,(dx0+15,dy0+300))
    spaced(d,(dx0+40,dy0+270),'SPEED +24 %',SC(24,'700'),BONE,0.04); spaced(d,(dx1-40,dy0+270),'AIR −6 %',SC(24,'700'),BONE,0.04,'r')
    # the description in the text face (Alegreya), wrapped
    words=it['line'].split(); line=''; y=dy0+350; ft=TX(25)
    for w_ in words:
        t=(line+' '+w_).strip()
        if d.textlength(t,font=ft)>dx1-dx0-80: d.text((dx0+40,y),line,font=ft,fill=(214,206,190)); y+=34; line=w_
        else: line=t
    d.text((dx0+40,y),line,font=ft,fill=(214,206,190)); y+=50
    d.text((dx0+40,y),'Tidecall III',font=SC(24,'700'),fill=RAR['legendary']); d.text((dx0+40+d.textlength('Tidecall III  ',font=SC(24,'700')),y+2),'fish come to the lamp',font=TX(23),fill=DIM)
    plate(bg,'btn_red',dx0+70,dy1-112,dx1-dx0-140,78,'BUY  $4,050,000',SC(30,'700'))
    # foot: buy / sell and the money
    plate(bg,'btn_red',gx0+10,gy1+28,180,64,'BUY',SC(28,'700')); plate(bg,'btn_grey',gx0+200,gy1+28,180,64,'SELL',SC(28,'700'),DIM)
    mb=sc_(L('money'),300/480); bg.alpha_composite(mb,(gx1-300,gy1+24)); spaced(d,(gx1-28,gy1+42),'$250,000',SC(30,'700'),(214,206,186),0.03,'r')
    cp=sc_(L('closeplate'),58/128); bg.alpha_composite(cp,(dx1-cp.width-24,dy0+22))
    bg.convert('RGB').save(S+'style_shop.png')

# ------------------------------------------------------------- an item card over the dimmed scene
def card():
    W,H=1688,780; bg=bgscene(W,H); it=items['rebreather']; ft=TX(23)
    x0,x1=540,1150; tmp=ImageDraw.Draw(bg)
    words=it['line'].split(); lines=[]; line=''
    for w_ in words:
        t=(line+' '+w_).strip()
        if tmp.textlength(t,font=ft)>x1-x0-90: lines.append(line); line=w_
        else: line=t
    lines.append(line)
    y0=14; ty=y0+420; y1=ty+len(lines)*30+118
    panel(bg,x0,y0,x1,y1,'corner_m',0.62); d=ImageDraw.Draw(bg)
    f=SC(30,'700')
    spaced(d,((x0+x1)/2,y0+28),'CLEARANCE DIVER’S',f,RAR['exotic'],0.05,'c'); spaced(d,((x0+x1)/2,y0+64),'REBREATHER SUIT',f,RAR['exotic'],0.05,'c')
    f2=SC(22); a='EXOTIC'; b=' SUIT'; wa=d.textlength(a,font=f2); wb=d.textlength(b,font=f2); x=(x0+x1)/2-(wa+wb)/2
    d.text((x,y0+106),a,font=f2,fill=RAR['exotic']); d.text((x+wa,y0+106),b,font=f2,fill=DIM)
    p=fitpic(pic('rebreather'),380,150); bg.alpha_composite(p,(int((x0+x1)/2-p.width/2),y0+146))
    dv=sc_(L('divider'),(x1-x0-30)/512); bg.alpha_composite(dv,(x0+15,y0+330))
    spaced(d,(x0+40,y0+302),'HEALTH 620',SC(24,'700'),BONE,0.04); spaced(d,(x1-40,y0+302),'RATED 2,400 M',SC(24,'700'),BONE,0.04,'r')
    im=L('tab_red').transpose(Image.FLIP_TOP_BOTTOM).resize((200,46),Image.LANCZOS); bg.alpha_composite(im,(int((x0+x1)/2-100),y0+352))
    spaced(d,((x0+x1)/2,y0+352+23-20*0.62-3),'COMPARE',SC(20,'700'),BONE,0.08,'c')
    for i,l in enumerate(lines): d.text((x0+44,ty+i*30),l,font=ft,fill=(214,206,190))
    plate(bg,'btn_red',x0+150,y1-92,x1-x0-300,64,'EQUIP',SC(30,'700'))
    cp=sc_(L('closeplate'),54/128); bg.alpha_composite(cp,(x1-cp.width-26,y0+22))
    bg.convert('RGB').save(S+'style_card.png')

# ------------------------------------------------------------- the sheet
def sheet():
    W,H=1800,1500; bg=Image.new('RGBA',(W,H),(9,12,18,255)); d=ImageDraw.Draw(bg)
    def head(t,y): spaced(d,(40,y),t,SC(30,'700'),BONE,0.12); d.line([(40,y+44),(W-40,y+44)],fill=(60,62,66),width=2)
    def lab(t,x,y): spaced(d,(x,y),t,SC(18),DIM,0.08)
    spaced(d,(40,26),'HATCHETFISH  ·  THE KIT',SC(40,'800'),BONE,0.14); d.text((40,82),'Every panel, card and shop is built only from these parts.',font=TX(24),fill=DIM)
    y=140; head('FRAME AND CORNERS',y); y+=64; x=40
    for n,lbl,k in (('corner_s','small: slots, chips',1),('corner_m','medium: cards',1),('corner_l','large: rooms',1),('corner_leg','legendary',1)):
        im=L(n); bg.alpha_composite(im,(x,y)); lab(lbl,x,y+im.height+6); x+=im.width+40
    e=L('edge'); bg.alpha_composite(e,(x,y+40)); lab('edge (repeats)',x,y+110); 
    y+=300; head('JOINTS AND TABS',y); y+=64; x=40
    for n,lbl in (('divider','divider'),('joint','joint'),('tab_red','tab, chosen'),('tab_grey','tab')):
        im=L(n); bg.alpha_composite(im,(x,y)); lab(lbl,x,y+im.height+6); x+=im.width+36
    y+=170; head('BUTTONS AND WELLS',y); y+=64; x=40
    for n,lbl,k in (('btn_red','action',0.6),('btn_red_down','pressed',0.6),('btn_grey','plain',0.6),('btn_grey_down','pressed',0.6)):
        im=sc_(L(n),k); bg.alpha_composite(im,(x,y)); lab(lbl,x,y+im.height+6); x+=im.width+26
    y2=y+130; x=40
    for n,lbl,k in (('well','item well',0.8),('slot','empty slot',0.9),('money','money box',0.6),('closeplate','close',0.9),('close','close (bare)',0.9)):
        im=sc_(L(n),k); bg.alpha_composite(im,(x,y2)); lab(lbl,x,y2+im.height+6); x+=im.width+40
    y=y2+260; head('TYPE AND COLOUR',y); y+=70
    spaced(d,(40,y),'OARFISH CREST',SC(40,'700'),RAR['legendary'],0.06); lab('names, titles: Alegreya SC, spaced',40,y+52)
    f=SC(24); a='LEGENDARY'; d.text((520,y+8),a,font=f,fill=RAR['legendary']); d.text((520+d.textlength(a,font=f),y+8),' FINS',font=f,fill=DIM); lab('kind line',520,y+52)
    spaced(d,(760,y+4),'BUY  $2,600',SC(30,'700'),BONE,0.08); lab('buttons, figures',760,y+52)
    d.text((40,y+100),'Split blades with a quiet edge. The reef does not hear them.',font=TX(28),fill=(214,206,190)); lab('descriptions, dialogue, notes: Alegreya',40,y+146)
    x=1100
    for nm,c in (('board',BOARD),('frame',(117,112,104)),('blood red',(70,14,13)),('plain',(38,38,40)),('bone',BONE),('living light',(110,170,210))):
        d.rectangle([x,y,x+90,y+70],fill=c,outline=(70,72,76)); lab(nm,x,y+78); x+=108
    x=1100
    for r in ('common','uncommon','rare','exotic','legendary'):
        d.rectangle([x,y+120,x+90,y+150],fill=RAR[r]); lab(r,x,y+156); x+=108
    bg=bg.crop((0,0,W,y+200)); bg.convert('RGB').save(S+'style_sheet.png')

shop(); card(); sheet(); print('ok')
