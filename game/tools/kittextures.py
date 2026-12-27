"""Fine surfaces for furniture, cloth, food and fittings, made from scratch (no photographs). Lettering: Noto Sans, OFL.

  python tools/kittextures.py

kit-color.jpg   albedo, 4 columns of 512 px cells, neutral with a linear mean of 0.5 so the models paint them
kit-normal.jpg  normal x, normal y, roughness
src/kit.json    layer names, metres per tile and metalness
"""
import json,pathlib
import numpy as np
from PIL import Image
base=pathlib.Path(__file__).resolve().parents[1];out=base/'app/src/main/assets';C=512
rng=np.random.default_rng(11);v,u=np.mgrid[0:C,0:C]/C;tau=2*np.pi
def noise(fu,fv=None,oct=5,gain=.5,seed=0):
 "Tileable fractal noise from random waves on a periodic lattice."
 fv=fv or fu;r=np.random.default_rng(seed+977);s=np.zeros((C,C));a=1
 for _ in range(oct):
  g=r.random((max(1,int(fv)),max(1,int(fu))));y=v*g.shape[0];x=u*g.shape[1];j=y.astype(int);i=x.astype(int);fy=y-j;fx=x-i;fy=fy*fy*(3-2*fy);fx=fx*fx*(3-2*fx);j1=(j+1)%g.shape[0];i1=(i+1)%g.shape[1]
  s+=a*((g[j,i]*(1-fx)+g[j,i1]*fx)*(1-fy)+(g[j1,i]*(1-fx)+g[j1,i1]*fx)*fy);a*=gain;fu*=2;fv*=2
 return (s-s.min())/(s.max()-s.min())
def cells(n,seed=0):
 "Distance to the nearest and second nearest of n*n jittered points, tileable."
 r=np.random.default_rng(seed+55);p=(np.stack(np.meshgrid(np.arange(n),np.arange(n)),-1).reshape(-1,2)+.15+.7*r.random((n*n,2)))/n;d1=np.full((C,C),9.);d2=d1.copy();idx=np.zeros((C,C),int)
 for k,(a,b) in enumerate(p):
  dx=np.abs(u-a);dx=np.minimum(dx,1-dx);dy=np.abs(v-b);dy=np.minimum(dy,1-dy);d=np.hypot(dx,dy)*n;m=d<d1;d2=np.where(m,d1,np.minimum(d2,d));idx=np.where(m,k,idx);d1=np.where(m,d,d1)
 return d1,d2,r.random(n*n)[idx]
def weave(n,m=None,over=1,shift=1):
 "Threads that pass over and under each other."
 m=m or n;x=u*n;y=v*m;i=x.astype(int);j=y.astype(int);fx=x-i;fy=y-j;up=((i*shift+j)%(over+1))<over if over>1 else (i+j)%2==0
 a=np.sin(np.pi*fx)**.7*(.55+.45*np.sin(np.pi*fy));b=np.sin(np.pi*fy)**.7*(.55+.45*np.sin(np.pi*fx));r=np.random.default_rng(3);ti=r.random(n)[i];tj=r.random(m)[j]
 return np.where(up,a,b),np.where(up,ti,tj),up
g=lambda a,k=1:np.stack([a*k]*3,-1)
L=[]
def layer(name,size,h,col,rough,depth,metal=0):
 "h: height 0..1, depth: how steep the relief reads, col: gray or rgb factor around 1."
 col=g(col) if col.ndim==2 else col;col=col*(.5/col.mean());dx=(np.roll(h,-1,1)-np.roll(h,1,1))*depth*C/512*.5*40;dy=(np.roll(h,-1,0)-np.roll(h,1,0))*depth*C/512*.5*40
 n=np.stack([-dx,dy,np.ones_like(h)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True);L.append((name,size,np.clip(col,0,1),n,np.clip(rough*np.ones_like(h),0,1),metal))
N=noise
layer('plain',.6,N(8,seed=1),1+.05*(N(5,seed=2)-.5),.5+.12*N(9,seed=3),.03)
h,t,_=weave(96);layer('cotton',.16,h,.86+.16*h+.07*(t-.5)+.05*(N(6,seed=4)-.5),.86+.1*(1-h),.09)
h,t,up=weave(56,56,3);layer('twill',.10,h,.72+.32*h+.22*(t-.5),.84,.13)
k=N(10,seed=6);x=u*22;row=(v*30).astype(int);p=np.abs(((x+.5*(row%2))%1)-.5)*2;q=(v*30)%1;kn=np.clip(np.sin(np.pi*q)*(1-.55*np.abs(p-q)),0,1);layer('wool',.24,kn*.8+.2*N(64,seed=7),.72+.34*kn+.16*(N(80,seed=8)-.5),.95,.13)
d1,d2,r=cells(26,2);cr=np.clip((d2-d1)*2.2,0,1)**.5;layer('leather',.22,cr*.8+.2*N(20,seed=9),.8+.2*cr+.14*(N(5,seed=10)-.5),.42+.22*(1-cr),.07)
def wood(rings,seed,fig=.6):
 w=N(3,1,4,seed=seed);d=u*rings+w*2.4*fig+.4*N(2,6,3,seed=seed+1);ring=.5+.5*np.sin(tau*d);pore=N(150,5,2,seed=seed+2);fib=N(90,3,3,seed=seed+3);return ring,pore,fib
r1,p1,f1=wood(9,20);tone=.70+.26*r1**1.6+.20*(f1-.5)-.32*np.clip(.36-p1,0,1);layer('teak',.8,f1*.5+p1*.5,np.stack([tone*1.05,tone*.98-.02*r1,tone*.90-.05*r1],-1),.36+.18*(1-r1)+.12*(p1<.3),.018)
r1,p1,f1=wood(5,40,1.1);tone=.86+.12*r1+.10*(f1-.5)-.2*np.clip(.3-p1,0,1);layer('pine',.9,f1*.5+p1*.4,np.stack([tone*1.03,tone*.99,tone*.92],-1),.52+.14*f1,.018)
b=N(2,220,4,seed=50).T if False else N(3,200,3,seed=50);layer('steel',.5,b,.93+.12*(b-.5)+.08*(N(5,seed=51)-.5),.26+.2*b+.06*N(6,seed=52),.012,1)
layer('enamel',.7,N(6,seed=60),1+.04*(N(4,seed=61)-.5)-.10*(N(60,seed=62)>.86),.12+.08*N(7,seed=63),.006)
vein=np.abs(N(3,seed=70)*2-1+.35*(N(9,seed=71)-.5));vn=np.clip(1-vein*7,0,1);mb=.94+.10*(N(4,seed=72)-.5)-.36*vn**1.5-.06*(N(40,seed=73)-.5);layer('marble',1.1,1-vn*.1,np.stack([mb,mb*1.0,mb*1.02],-1),.14+.12*vn+.05*N(8,seed=74),.004)
d1,d2,r=cells(34,5);sp=np.where(r>.72,1.45,np.where(r<.22,.45,.95));layer('granite',.35,d1,sp*(.85+.3*N(60,seed=75))[...],.16+.1*r,.004)
h1,t,up=weave(14,14);hole=np.clip(h1*1.5-.35,0,1);layer('cane',.14,hole,.35+.75*hole*(.85+.3*t),.55,.17)
layer('plastic',.3,N(120,seed=80),1+.03*(N(9,seed=81)-.5),.42+.1*N(30,seed=82),.012)
f=N(14,seed=90)*.6+N(50,seed=91)*.4;bl,_,_=cells(12,9);bub=np.clip(1-bl*1.5,0,1);layer('fried',.10,f*.6+bub*.5,np.stack([.8+.5*f,.68+.55*f-.1*bub,.5+.55*f-.15*bub],-1),.42+.3*f,.09)
s1,s2,sr=cells(40,12);cry=np.clip((s2-s1)*2,0,1);layer('sugar',.06,cry,.86+.2*cry+.12*(sr-.5),.35+.35*sr,.13)
layer('milk',.12,N(18,seed=95),1+.07*(N(10,seed=96)-.5)+.05*(N(70,seed=97)-.5),.55+.12*N(30,seed=98),.03)
layer('clay',.5,N(40,seed=100)*.5+N(2,60,3,seed=101)*.5,.92+.18*(N(8,seed=102)-.5)+.12*(N(90,seed=103)-.5),.86,.05)
pile=N(110,seed=110);layer('rug',.4,pile,.78+.4*pile,.97,.13)
layer('paper',.4,N(70,seed=120),1+.04*(N(60,seed=121)-.5)+.03*(N(5,seed=122)-.5),.8,.02)
gx=np.minimum((u*4)%1,1-(u*4)%1);gy=np.minimum((v*4)%1,1-(v*4)%1);gr=np.clip((np.minimum(gx,gy)-.012)/.012,0,1);ti=np.random.default_rng(8).random((4,4))[(v*4).astype(int),(u*4).astype(int)];layer('tile',1.2,gr,gr*(.96+.08*(ti-.5)+.03*(N(6,seed=130)-.5))+(1-gr)*.55,.10+.72*(1-gr)+.05*N(8,seed=131),.03)
# ---- finer surfaces of the better houses and hotels
d1,d2,r=cells(30,21);e1,e2,_=cells(17,22);curl=np.clip(1-d1*1.25,0,1)**.6;layer('boucle',.16,curl*.75+.25*np.clip(1-e1,0,1),.66+.42*curl+.10*(r-.5),.97,.16)
h,t,_=weave(72);sl=N(2,60,3,seed=140)*.5+N(60,2,3,seed=141)*.5;layer('linen',.22,h*(.7+.6*sl),.80+.14*h+.30*(sl-.5)+.10*(t-.5),.90,.10)
w=u+.10*N(3,seed=150)+.03*N(9,seed=151);c1=N(3,seed=152);c2=N(7,seed=153);v1=np.clip(1-np.abs(N(3,seed=154)*2-1+.30*(N(8,seed=155)-.5))*16,0,1)**1.4;v2=np.clip(1-np.abs(N(6,seed=156)*2-1+.25*(N(14,seed=157)-.5))*20,0,1)**2
b=.93+.16*(c1-.5)+.10*(c2-.5)+.05*(N(30,seed=158)-.5);layer('botticino',2.0,1-.1*v1,np.stack([b+.10*v1*.5+.05*v2,b*.985+.08*v1*.5-.02*v2,b*.955+.02*v1-.07*v2],-1),.09+.05*c2+.05*v1,.003)
v1=np.clip(1-np.abs(N(2,seed=160)*2-1+.42*(N(6,seed=161)-.5))*9,0,1);v2=np.clip(1-np.abs(N(4,seed=162)*2-1+.30*(N(12,seed=163)-.5))*24,0,1);cl=np.clip(1-np.abs(N(2,seed=160)*2-1+.42*(N(6,seed=161)-.5))*2.6,0,1)
b=1.06-.62*v1**1.6*(.35+.65*N(7,seed=164))-.30*v2**2-.16*cl;layer('calacatta',1.7,1-.1*v1,np.stack([b,b*.992,b*.985],-1),.08+.06*v1+.04*N(8,seed=165),.003)
gr_=N(70,2,4,seed=170);gd=N(18,1,3,seed=171);po=N(190,6,2,seed=172);tone=.62+.42*(gd-.5)+.34*(gr_-.5)-.30*np.clip(.34-po,0,1)+.05*(N(3,seed=173)-.5);layer('walnut',.7,gr_*.5+po*.5,np.stack([tone*1.06,tone*.97,tone*.88],-1),.40+.14*(1-gr_)+.10*(po<.3),.02)
d1,d2,r=cells(40,23);layer('stucco',.7,N(26,seed=180)*.55+N(90,seed=181)*.45,.97+.08*(N(4,seed=182)-.5)+.05*(N(40,seed=183)-.5),.86,.075)
q=N(2,seed=190)*1.6+.5*N(5,seed=191);ban=.5+.5*np.sin(tau*q*5);fin=.5+.5*np.sin(tau*q*17);layer('onyx',1.5,ban*.1,np.stack([.78+.30*ban,.60+.34*ban+.05*fin,.38+.36*ban+.06*fin],-1),.10,.002)
# A carved carpet: squares within squares, each tile turned against the next.
def maze(n):
 x=u*n;y=v*n;i=x.astype(int);j=y.astype(int);fx=x-i-.5;fy=y-j-.5;d=np.maximum(np.abs(fx),np.abs(fy));k=(d*13+.25)%1;ln=(k<.42);cut=(np.abs(fx+fy*((i+j)%2*2-1))<.022);return ln&~cut
mz=maze(2);pl=N(120,seed=200);layer('maze',1.7,np.where(mz,.15,1.)*(.8+.2*pl),np.where(mz,.24,.78)*(.8+.4*pl),.96,.10)
# Leaves pressed into plaster.
hh=np.zeros((C,C));r=np.random.default_rng(77)
for k in range(34):
 a=r.random()*tau;x0,y0=r.random(2);L_=.13+.11*r.random();dx=(u-x0+.5)%1-.5;dy=(v-y0+.5)%1-.5;p=(dx*np.cos(a)+dy*np.sin(a))/L_;q=(-dx*np.sin(a)+dy*np.cos(a))/L_;wd=.34*np.sqrt(np.clip(1-p*p,0,1))*(1-.35*p);ins=np.clip((wd-np.abs(q))*14,0,1);ribs=.5+.5*np.sin((p*7+np.abs(q)*9)*tau);z=ins*(.45+.4*np.clip(1-np.abs(q)*9,0,1)+.18*ribs*np.clip(np.abs(q)*8,0,1)+.25*r.random());hh=np.where(ins>.02,z*.8+hh*.12,hh)
layer('relief',1.4,hh+.03*N(60,seed=210),.90+.14*hh,.84,.075)
# ---- printed labels: sixteen a sheet, all invented for this game, drawn at half strength like every other layer
from PIL import ImageDraw,ImageFont
fonts=base/'tools/fonts';F={k:lambda s,k=k:ImageFont.truetype(str(fonts/k),s) for k in('dev700.ttf','lat400.ttf','lat700.ttf')}
def sheet(cells):
 K=4;q=C*K//4;im=Image.new('RGB',(C*K,C*K));
 for i,f in enumerate(cells):
  c=Image.new('RGB',(q,q));d=ImageDraw.Draw(c)
  def text(t,y,size,fill,x=.5,font=None):
   runs=[];deva=lambda c:'\u0900'<=c<='\u097f' or c=='₹'
   for c_ in t:
    k=runs[-1][0] if c_==' ' and runs else 'dev700.ttf' if deva(c_) else 'lat700.ttf'
    if runs and runs[-1][0]==k:runs[-1][1]+=c_
    else:runs.append([k,c_])
   width=lambda z:sum(d.textlength(w,font=F[k](int(z*q))) for k,w in runs)
   while width(size)>q*.92:size*=.94
   X=x*q-width(size)/2
   for k,w in runs:g=F[k](int(size*q));d.text((X,y*q),w,font=g,fill=fill,anchor='lm');X+=d.textlength(w,font=g)
  def rect(a,b,e,g,fill,**k):d.rectangle([a*q,b*q,e*q,g*q],fill=fill,**k)
  def disc(x,y,r,fill,**k):d.ellipse([(x-r)*q,(y-r)*q,(x+r)*q,(y+r)*q],fill=fill,**k)
  f(d,text,rect,disc);im.paste(c,(i%4*q,i//4*q))
 a=np.asarray(im.resize((C,C),Image.LANCZOS),float)/255;return np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4)*.5
def pack(bg,ink,hi,en,small,mark=None,band=None):
 def f(d,text,rect,disc):
  rect(0,0,1,1,bg)
  if band:rect(0,.0,1,.16,band);rect(0,.86,1,1,band)
  if mark:mark(d,rect,disc)
  text(hi,.36,.2,ink);text(en,.6,.13,ink);text(small,.77,.07,ink)
 return f
def hills(c):
 def m(d,rect,disc):d.polygon([(0,512*.16),(120,60),(210,120),(330,30),(512,110),(512,140),(0,140)],fill=c) if False else None;disc(.5,.09,.05,c)
 return m
def flower(c):
 def m(d,rect,disc):
  for k in range(6):disc(.5+.045*np.cos(k*np.pi/3),.09+.045*np.sin(k*np.pi/3),.03,c)
  disc(.5,.09,.025,'#fff3c4')
 return m
def page(title,lines,ink='#2a3a44',bg='#f5f1e6',head='#a03a2a'):
 def f(d,text,rect,disc):
  rect(0,0,1,1,bg);text(title,.13,.11,head)
  for k,l in enumerate(lines):text(l,.29+k*.115,.075,ink)
 return f
def picture(sky,hill,water,sun=None,boat=None):
 def f(d,text,rect,disc):
  q=512;rect(0,0,1,1,sky)
  if sun:disc(.72,.24,.07,sun)
  d.polygon([(0,.5*q),(.16*q,.34*q),(.3*q,.44*q),(.52*q,.22*q),(.72*q,.42*q),(.88*q,.32*q),(q,.46*q),(q,.62*q),(0,.62*q)],fill=hill);d.polygon([(0,.6*q),(.3*q,.5*q),(.62*q,.58*q),(q,.52*q),(q,.66*q),(0,.66*q)],fill=tuple(int(v*.7) for v in __import__('PIL.ImageColor',fromlist=['x']).getrgb(hill)))
  rect(0,.62,1,1,water)
  for k in range(14):y=.65+k*.025;x=(k*.37)%1;rect(x*.7,y,x*.7+.22,y+.005,sky)
  if boat:d.polygon([(.3*q,.76*q),(.56*q,.76*q),(.51*q,.82*q),(.34*q,.82*q)],fill=boat);rect(.425,.55,.435,.76,'#4a3322');d.polygon([(.44*q,.56*q),(.44*q,.74*q),(.56*q,.74*q)],fill='#f6efe0')
 return f
L.append(('labels',1.,None,None,None,0));L.append(('prints',1.,None,None,None,0));L.append(('art',1.,None,None,None,0))
# Two tall paintings for big walls: an aipan ring in rice paste on red ochre, and ridges in ink under a red sun.
def art():
 r=np.random.default_rng(5);q=np.zeros((C,C,3));x=u*2%1;y=v;left=u<.5
 px=x-.5;py=(y-.5)*2;rad=np.hypot(px,py);an=np.arctan2(py,px);ln=np.zeros((C,C))
 for k,(R,n,a) in enumerate(((.07,8,.02),(.13,12,.016),(.19,16,.018),(.26,24,.014),(.33,32,.016),(.41,40,.012))):
  ln=np.maximum(ln,np.clip(1-np.abs(rad-R-a*np.abs(np.sin(an*n/2)))/.0045,0,1));ln=np.maximum(ln,np.clip(1-np.abs(rad-R-.030)/.003,0,1));ln=np.maximum(ln,np.clip(1-np.hypot((an*n/tau%1-.5)*tau*R/n*1.0,rad-R-.045)/.006,0,1))
 ln=np.maximum(ln,np.clip(1-np.abs(np.maximum(np.abs(px)/.92,np.abs(py))-.46-.0)/.006,0,1));gd=np.array([.46,.055,.035])*(.8+.4*N(5,seed=300)[...,None]);a_=gd*(1-ln[...,None]*.92)+np.array([.86,.80,.68])*ln[...,None]*.92
 pap=np.array([.80,.72,.58])*(.92+.16*N(6,seed=301)[...,None]);b_=pap.copy();sun=np.clip((.115-np.hypot(px+.12,py+.42))*120,0,1)[...,None];b_=b_*(1-sun)+np.array([.62,.06,.035])*sun
 for k in range(6):
  base=-.18+k*.17;hh_=sum((.16-.012*k)/(m+1)*np.sin((x*(m+1)*1.0+r.random())*tau) for m in range(5));edge=base-hh_*.8;t=np.clip((py-edge)*70,0,1)*np.exp(-np.clip(py-edge,0,9)*(2.6-.2*k));b_=b_*(1-(t*(.34+.10*k))[...,None])+np.array([.045,.055,.065])*(t*(.34+.10*k))[...,None]
 return np.where(left[...,None],a_,b_)*.5
SHEETS={'art':art(),'labels':sheet([pack('#f6e7c1','#7a1f2b','बाल मिठाई','BAL MITHAI','ALMORA RECIPE · 500 g',flower('#c8882a'),'#7a1f2b'),pack('#8d2038','#f7d98a','नैनी स्वीट्स','NAINI SWEETS','TALLITAL · नैनीताल',flower('#f2b84a'),'#6d1628'),pack('#e9b23a','#5b1d14','मोतीचूर लड्डू','LADDU','FRESH DAILY · 1 kg',flower('#a83224'),'#b5432a'),pack('#2f6d5a','#f4eccb','पहाड़ी नमकीन','NAMKEEN','ROASTED · 200 g',flower('#e3b24a'),'#1f4d40'),
  pack('#f3f0e4','#24557a','पहाड़ी चाय','HILL TEA','KUMAON LEAF · 250 g',flower('#4b8a4a'),'#4b8a4a'),pack('#c8442c','#fff1cf','मिर्च मसाला','CHILLI MASALA','STONE GROUND · 100 g',flower('#ffd05a'),'#8e2a1b'),pack('#f0c23b','#3d2a14','सरसों तेल','MUSTARD OIL','COLD PRESSED · 1 L',flower('#7a5a16'),'#7a5a16'),pack('#f4f7f6','#2a6f8c','दवा','HILL PHARMA','TABLETS · 10 × 10',None,'#5aa6b8'),
  pack('#e8f1ec','#3a7a55','आयुर्वेद','BURANSH','SYRUP · 200 ml',flower('#c23b4b'),'#3a7a55'),pack('#2b4a78','#f6efdc','साबुन','LAKE SOAP','4 × 75 g',flower('#f0c0c8'),'#1d3557'),pack('#d9812e','#fff7e2','ग्लूकोज़ बिस्कुट','HILL BISCUIT','120 g',flower('#ffe08a'),'#8a4414'),pack('#7b9a3c','#fbf8e4','बुरांश शरबत','FRUIT SQUASH','MADE IN KUMAON',flower('#d23f4e'),'#4f6a20'),
  pack('#f7efe0','#8a4a2a','मोमबत्ती','LAKE CANDLES','HAND POURED',flower('#d98a3a'),'#d98a3a'),pack('#fbfaf5','#333a40','बिल','RECEIPT','THANK YOU · धन्यवाद'),pack('#5a3f7a','#f3e6c4','अगरबत्ती','INCENSE','20 STICKS',flower('#e7c25a'),'#3f2b5a'),pack('#e4e8ea','#27506e','खनिज जल','SPRING WATER','1 L · DRINK COLD',flower('#5ba0c0'),'#7fb6d0')]),
 'prints':sheet([picture('#a9cbe0','#567a5e','#4f8a98',None,'#a8352c'),picture('#f0b98a','#6b5a72','#a06a62','#ffe6b0','#3f2f3a'),picture('#dfe8ee','#8a9aa8','#7f9aa8'),picture('#23365a','#1a2438','#2a4468','#f2eecb','#caa24a'),
  page('इस सप्ताह',['SUN  lake walk','MON  market','WED  temple','FRI  film night','SAT  boats']),page('NOTICE · सूचना',['Keep the lake clean','झील को साफ रखें','Queue on the left','धन्यवाद'],head='#24557a'),page('आँखों की जाँच',['E  F','P  T  O','L  K  D  N','A  B  C  E  G','n  r  t  a  e  s']),page('PRICE LIST',['Bal mithai  ₹90','Laddu  ₹60','Samosa  ₹20','Jalebi  ₹50','Rasgulla  ₹30'],bg='#23302c',ink='#f3ead0',head='#f0c050'),
  page('तालिका · TIMETABLE',['08:40  Hindi','09:30  Science','10:20  Maths','11:30  Games','12:20  Music']),page('कुमाऊँ',['NAINITAL','ALMORA','BAGESHWAR','PITHORAGARH'],bg='#dfe9d8',head='#3a6a45'),picture('#c9dce8','#4b6b49','#3f6f7a','#fff6d8'),picture('#f4d9b0','#8a5f4a','#7a9a9a','#fff4cc','#2f5a78'),
  page('SOUND OF THE LAKE',['LIVE · TALLITAL','शनिवार 7 बजे','AYAAN + FRIENDS'],bg='#26324f',ink='#f4e8c8',head='#f2b84a'),page('AUTO WORKS',['TYRES','BRAKES','ENGINE OIL','WIPERS'],bg='#22384c',ink='#e9eef0',head='#f0b43a'),page('CALENDAR 2026',['सो मं बु गु शु श र','1  2  3  4  5  6  7','8  9 10 11 12 13 14','15 16 17 18 19 20 21','22 23 24 25 26 27 28']),page('स्वागत है',['WELCOME','PLEASE REMOVE SHOES','कृपया जूते उतारें'],head='#8a5a2a')])}
L=[l for l in L[:20]]+[l for l in L if l[0] in('labels','prints')]+[l for l in L[20:] if l[0] not in('labels','prints')] # the models know layers by number: new ones go last
W=4;H=-(-len(L)//W);col=np.zeros((H*C,W*C,3));nor=col.copy()
srgb=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.clip(c,1e-9,None)**(1/2.4)-.055)
for i,(name,size,c,n,r,m) in enumerate(L):
 s=np.s_[i//W*C:(i//W+1)*C,i%W*C:(i%W+1)*C]
 if name in SHEETS:col[s]=srgb(SHEETS[name]);nor[s]=np.array([.5,.5,.62]);continue
 col[s]=srgb(c);nor[s]=np.stack([n[...,0]*.5+.5,n[...,1]*.5+.5,r],-1)
save=lambda a,n,**k:Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8)).save(out/n,optimize=True,**k)
save(col,'kit-color.jpg',quality=84);save(nor,'kit-normal.jpg',quality=88,subsampling=0)
(base/'src/kit.json').write_text(json.dumps({'cell':C,'cols':W,'rows':H,'layers':[{'name':n,'size':s,'metal':m} for n,s,_,_,_,m in L]}))
for n in ('color','normal'):print(n,(out/f'kit-{n}.jpg').stat().st_size//1024,'kB')
print([l[0] for l in L])
