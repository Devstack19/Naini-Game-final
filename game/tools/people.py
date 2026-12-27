"""Packs the cast: one colour and one normal atlas per figure, three levels of detail and a shared set of clips.
Reads raw/out/people (tools/blender/people.py) and raw/people/anims, writes cast-*.webp, cast.bin, cast.json."""
import json,struct,sys,os,glob
import numpy as np
from PIL import Image,ImageFilter
from scipy import ndimage as ndi
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
Image.MAX_IMAGE_PIXELS=None
HERE=os.path.dirname(os.path.abspath(__file__));RAW=os.path.join(HERE,'..','raw');IN=os.path.join(RAW,'out','people');OUT=os.path.join(HERE,'..','app','src','main','assets')
DATA=os.path.join(RAW,'blender','extensions','.user','user_default','mpfb','data')
SKIN,UPPER,LOWER,HAIR,SHOE,EYE,OVER=range(7)
lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
srgb=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.clip(c,0,None)**(1/2.4)-.055)
# skin target (sRGB), hair tone, moustache, stubble, then a colour for each garment.
def look(skin,age,other,m,hair=.028,**k):
 sex=k.pop('sex','male');return dict(skin=skin,src=(f'{age}_caucasian_{sex}' if '_' not in age else age,f'{other}_{sex}' if '_' in other else f'{age}_{other}_{sex}',m),hair=hair if isinstance(hair,tuple) else (hair*1.08,hair*.92,hair*.82),**k)
LOOK={
 'hero':look((172,121,90),'young','african',.32,stubble=.62,stache=.35,jacket=(42,58,78),muffler=(150,52,38),pack=(66,74,58)),
 'dev':look((150,102,74),'middleage','african',.4,.042,stubble=.5,stache=.95,shirt=(196,188,170),trouser=(58,54,50),gilet=(104,70,42)),
 'meera':look((166,115,85),'middleage','african',.35,.024,sex='female',bindi=1,kurta=(128,36,50),salwar=(214,200,176),shawl=(92,96,88)),
 'kabir':look((143,97,70),'young','african',.42,.025,stubble=.8,stache=.55,jeans=(62,66,74),knit=(92,38,34),gilet=(38,46,58),beanie=(46,50,56)),
 'leela':look((174,126,97),'old','african',.28,.082,sex='female',bindi=1,kurta=(78,62,118),salwar=(196,190,204),cardigan=(120,92,120)),
 'tara':look((184,134,102),'young','african',.25,.024,sex='female',jacket=(52,108,98),muffler=(206,170,92)),
 'elder':look((152,106,80),'old','african',.36,(.42,.41,.40),stubble=.75,stache=.95,white=1,knit=(116,96,64),blazer=(70,62,54),trouser=(74,68,60),topi=(40,40,44)),
 'youth':look((160,111,82),'young','african',.38,.027,stubble=.2,stache=.25,knit=(70,92,84),beanie=(128,60,44)),
 'visitor':look((182,132,102),'middleage','african',.24,.035,stubble=.6,stache=.3,puffer=(150,58,30),beanie=(60,64,74)),
 'aunt':look((160,112,84),'middleage','african',.36,.09,sex='female',bindi=1,knit=(116,40,60),sari=(150,44,64),pallu=(150,44,64),cardigan=(92,84,96)),
 'police':look((154,106,78),'young','african',.38,.024,stubble=.25,stache=.95,uniform=(161,136,94),khaki=(152,128,87),cap=(150,126,86),flash=1),
 'policewoman':look((168,118,88),'young','african',.33,.022,sex='female',uniform=(161,136,94),khaki=(152,128,87),cap=(150,126,86),flash=1),
 'singh':look((170,120,90),'middleage','african',.3,.030,stubble=.96,stache=.98,shirt=(186,196,206),trouser=(66,68,74),gilet=(34,48,44),turban=(176,74,28),beard=(34,28,24)),
 'lhamo':look((190,140,108),'middleage_asian_female','middleage_african',.22,.022,sex='female',knit=(168,72,92),skirt=(44,42,54),apron=(150,70,60)),
 'boatman':look((136,92,66),'young','african',.48,.026,stubble=.55,stache=.7,uniform=(118,128,118),khaki=(88,82,72),muffler=(140,96,52)),
 'porter':look((148,104,78),'middleage_asian_male','middleage_african',.36,.032,stubble=.4,stache=.6,shirt=(150,146,136),khaki=(96,92,84),cardigan=(84,58,44),topi=(120,40,46)),
 'nisha':look((190,140,108),'young','african',.2,.026,sex='female',jeans=(44,48,58),puffer=(196,150,150),muffler=(226,220,206)),
 'rohan':look((174,124,94),'young','african',.3,.026,stubble=.75,stache=.5,jacket=(92,64,40)),
 'didi':look((164,114,84),'young','african',.36,.022,sex='female',bindi=1,kurta=(34,96,104),salwar=(230,214,190),gilet=(74,48,66)),
}
PAINT={'jacket','jeans','trouser','khaki','shirt','uniform','blazer'} # pieces with a texture of their own that take a new colour
DENSITY={'body':1.0,'low-poly':3.2,'strap':.5,'pack':.55,'muffler':.8,'topi':.9,'beanie':.9,'cap':1.3,'turban':.9,'beard':1.1,'sari':.62,'skirt':.55,'kurta':.8,'salwar':.6,'pallu':.75,'shawl':.7,'apron':.8,'cardigan':.8,'puffer':.8,'gilet':.8,'knit':.85}
def img(path,mode='RGBA'):return Image.open(path).convert(mode)
def tex_files(src):
 d=os.path.join(DATA,os.path.dirname(src));f=os.listdir(d);pick=lambda k:next((os.path.join(d,x) for x in f if x.endswith(k)),None)
 if 'low-poly' in src:return os.path.join(DATA,'eyes','materials','brown_eye.png'),None,None
 return pick('diffuse.png') or pick('.png'),pick('normal.png'),pick('_ao.png')
def tile_noise(p,seed=0):
 # Value noise on 3D points, vectorised.
 i=np.floor(p).astype(np.int64);f=p-i;f=f*f*(3-2*f);out=0
 for a in(0,1):
  for b in(0,1):
   for c in(0,1):
    q=(i[...,0]+a)*374761393+(i[...,1]+b)*668265263+(i[...,2]+c)*2147483647+seed*974711;q=(q^(q>>13))*1274126177;h=((q^(q>>16))&0xffff)/65535.
    out=out+h*(f[...,0] if a else 1-f[...,0])*(f[...,1] if b else 1-f[...,1])*(f[...,2] if c else 1-f[...,2])
 return out
def fabric(kind,u,v,p=None):
 # Height in metres and a shade factor for woven, knitted and quilted cloth; u, v in metres, p in the figure's own space.
 if kind in('knit','cardigan','beanie','muffler'):
  s=.0056 if kind not in('muffler','beanie') else .0085;x=u/s;y=v/(s*.8);c=np.abs((x%1)-.5)*2;w=(y+np.abs((x%1)-.5)*1.1)%1;h=np.sin(np.clip(w,0,1)*np.pi)**.8*(1-c**3)
  return h*.0011,.66+.44*h
 if kind in('puffer','gilet'):
  q=(p[...,2]+np.abs(p[...,0])*.35)/.074;d=np.abs(q-np.round(q))*2;seam=np.exp(-(d/.07)**2);pk=1-np.abs(tile_noise(p*np.array((60,60,18.)),5)*2-1);return -seam*.0026+pk**3*.0012*(1-d*.6),(.94+.08*d)*(1-.32*seam)
 if kind in('shawl','pallu'):w=.5+.25*np.sin(u*2600+np.sin(v*300))+.25*np.sin(v*2600);return w*.0004,.80+.26*w
 if kind=='pack':w=.5+.5*np.sin(u*3400)*np.sin(v*3400);return w*.0003,.86+.18*w
 if kind in('topi','cap'):w=.5+.5*np.sin((u+v)*2200);return w*.0003,.84+.2*w
 if kind=='turban':w=.5+.25*np.sin(u*3200)+.25*np.sin(v*3200);return w*.0002,.86+.18*w
 if kind=='beard':g=tile_noise(np.stack([u*900,v*160,u*0],-1),4);g2=tile_noise(np.stack([u*2400,v*300,u*0],-1),6);h=g*.6+g2*.4;return h*.0026,.35+1.1*h
 w=.5+.25*np.sin(u*4600)+.25*np.sin(v*4600);return w*.00012,.9+.14*w
def islands(uv,tri,co):
 key=np.round(uv*8192).astype(np.int64);_,idx=np.unique(key[:,0]*100000+key[:,1],return_inverse=True);t=idx[tri];n=idx.max()+1
 g=coo_matrix((np.ones(len(t)*2),(np.r_[t[:,0],t[:,1]],np.r_[t[:,1],t[:,2]])),shape=(n,n));_,lab=connected_components(g,directed=False);fl=lab[t[:,0]];boxes=[]
 for k in np.unique(fl):
  q=uv[tri[fl==k]].reshape(-1,2);boxes.append([*q.min(0),*q.max(0)])
 boxes=[np.array(b) for b in boxes];merged=True;pad=.002
 while merged:
  merged=False
  for i in range(len(boxes)):
   for j in range(i+1,len(boxes)):
    a,b=boxes[i],boxes[j]
    if a[0]-pad<b[2] and b[0]-pad<a[2] and a[1]-pad<b[3] and b[1]-pad<a[3]:boxes[i]=np.r_[np.minimum(a[:2],b[:2]),np.maximum(a[2:],b[2:])];boxes.pop(j);merged=True;break
   if merged:break
 return np.array(boxes)
def pack(rects,size):
 order=np.argsort(-rects[:,1]);x=y=h=0;pos=np.zeros((len(rects),2))
 for i in order:
  w,t=rects[i]
  if x+w>size:x=0;y+=h;h=0
  if w>size or y+t>size:return None
  pos[i]=x,y;x+=w;h=max(h,t)
 return pos
def raster(uv,attr,tri,size):
 # uv in pixels. Returns interpolated attributes and coverage.
 out=np.zeros((size,size,attr.shape[-1]),np.float32);hit=np.zeros((size,size),bool)
 for t in tri:
  a,b,c=uv[t];x0,y0=np.floor(np.minimum(np.minimum(a,b),c)-1).astype(int);x1,y1=np.ceil(np.maximum(np.maximum(a,b),c)+1).astype(int);x0=max(x0,0);y0=max(y0,0);x1=min(x1,size);y1=min(y1,size)
  d=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1])
  if abs(d)<1e-9 or x1<=x0 or y1<=y0:continue
  gx,gy=np.meshgrid(np.arange(x0,x1)+.5,np.arange(y0,y1)+.5);l=((b[1]-c[1])*(gx-c[0])+(c[0]-b[0])*(gy-c[1]))/d;m=((c[1]-a[1])*(gx-c[0])+(a[0]-c[0])*(gy-c[1]))/d;n=1-l-m;e=-.25/max(1,abs(d)**.5);k=(l>=e)&(m>=e)&(n>=e)
  if k.any():out[y0:y1,x0:x1][k]=(l[k][:,None]*attr[t[0]]+m[k][:,None]*attr[t[1]]+n[k][:,None]*attr[t[2]]);hit[y0:y1,x0:x1]|=k
 return out,hit
def ss(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def figure(name,size,blob,preview=None):
 d=np.load(os.path.join(IN,name+'.npz'));meta=json.load(open(os.path.join(IN,name+'.json')));look=LOOK[name];P=meta['pieces'];J=dict(zip(meta['bones'],d['joints']));eye=d['eye']
 rects=[];owner=[];boxes=[]
 for k,p in enumerate(P):
  uv=d[f'{k}_0_uv'];tri=d[f'{k}_0_tri'];co=d[f'{k}_0_v'][d[f'{k}_0_vi']];b=islands(uv,tri,co);A=co[tri];area=np.linalg.norm(np.cross(A[:,1]-A[:,0],A[:,2]-A[:,0]),axis=1);U=uv[tri];e1=U[:,1]-U[:,0];e2=U[:,2]-U[:,0];ua=np.abs(e1[:,0]*e2[:,1]-e1[:,1]*e2[:,0]);cen=U.mean(1);cz=A.mean(1)[:,2]
  for q in b:
   m=(cen[:,0]>=q[0])&(cen[:,0]<=q[2])&(cen[:,1]>=q[1])&(cen[:,1]<=q[3]);s=np.sqrt(area[m].sum()/max(ua[m].sum(),1e-9));w=DENSITY.get(p['name'],2.2 if 'brow' in p['name'] else 1.6 if 'lash' in p['name'] else .8 if p['kind'] in(HAIR,SHOE) else .8)
   if p['kind']==SKIN and cz[m].mean()>J['neck_01'][2]-.02:w=2.5
   if p['kind']>9:w=.8
   rects.append((q[2:]-q[:2])*s*w);owner.append(k);boxes.append((q,s,w))
 rects=np.array(rects);lo,hi=50,20000
 for _ in range(26):
  mid=(lo+hi)/2;pos=pack(np.ceil(rects*mid)+8,size)
  if pos is None:hi=mid
  else:lo=mid
 D=lo;pos=pack(np.ceil(rects*D)+8,size)+4
 # Every corner of every level goes through the island it belongs to.
 def place(k,uv):
  ids=[i for i,o in enumerate(owner) if o==k];best=np.full(len(uv),1e9);out=np.zeros_like(uv)
  for i in ids:
   q,s,w=boxes[i];dd=np.maximum(np.maximum(q[:2]-uv,uv-q[2:]),0).max(1);m=dd<best;best[m]=dd[m];c=np.clip(uv[m],q[:2],q[2:]);px=(c-q[:2])*s*w*D;hh=(q[3]-q[1])*s*w*D;out[m]=np.c_[pos[i,0]+px[:,0],pos[i,1]+hh-px[:,1]]
  return out
 col=np.zeros((size,size,4),np.float32);nor=np.zeros((size,size,3),np.float32);nor[...]=(.5,.5,1);PX=[]
 for k,p in enumerate(P):
  if p['tex'] in('body','skin'):
   a,b,m=look['src'];find=lambda n:glob.glob(os.path.join(DATA,'skins',n,'*.png'))[0];A=np.asarray(img(find(a),'RGB'),np.float32)/255;B=np.asarray(img(find(b),'RGB'),np.float32)/255;rgb=lin(A)*(1-m)+lin(B)*m;src=[Image.fromarray((srgb(rgb)*255).clip(0,255).astype(np.uint8)).convert('RGBA'),None]
  elif '/' in p['tex']:
   f,n,ao=tex_files(p['tex']);c=img(f)
   if ao:a=np.asarray(img(ao,'L').resize(c.size),np.float32)/255;q=np.asarray(c,np.float32).copy();q[...,:3]*=(a**.8)[...,None];c=Image.fromarray(q.clip(0,255).astype(np.uint8))
   src=[c,img(n,'RGB') if n else None]
  else:src=None
  if src:
   for i,o in enumerate(owner):
    if o!=k:continue
    q,s,w=boxes[i];wpx,hpx=[max(2,int(np.ceil(v))) for v in (q[2:]-q[:2])*s*w*D];pad=4;x,y=[int(round(v)) for v in pos[i]];m=1/(s*w*D)
    for t,im in enumerate(src):
     if im is None:continue
     W,H=im.size;box=((q[0]-pad*m)*W,(1-q[3]-pad*m)*H,(q[2]+pad*m)*W,(1-q[1]+pad*m)*H);cw,ch=wpx+pad*2,hpx+pad*2
     if im.mode=='RGBA':
      r=np.asarray(im,np.float32)/255;pm=[Image.fromarray(r[...,c]*(r[...,3] if c<3 else 1)) for c in range(4)] if (r[...,3]<.99).any() else None
      if pm:cr=np.stack([np.asarray(z.transform((cw,ch),Image.EXTENT,box,Image.BICUBIC) if box[2]-box[0]<cw else z.crop([int(v) for v in box]).resize((cw,ch),Image.LANCZOS)) for z in pm],-1).clip(0,1);cr[...,:3]/=np.maximum(cr[...,3:],1e-3)
      else:cr=np.asarray(im.crop([int(round(v)) for v in box]).resize((cw,ch),Image.LANCZOS),np.float32)/255;cr[...,3]=1
     else:cr=np.asarray(im.crop([int(round(v)) for v in box]).resize((cw,ch),Image.LANCZOS),np.float32)/255
     y0,x0=max(0,y-pad),max(0,x-pad);y1,x1=min(size,y-pad+ch),min(size,x-pad+cw);cut=cr[y0-(y-pad):y0-(y-pad)+y1-y0,x0-(x-pad):x0-(x-pad)+x1-x0]
     if t==0:col[y0:y1,x0:x1]=cut.clip(0,1)
     else:c=cut.copy();c[...,1]=1-c[...,1];nor[y0:y1,x0:x1]=c
  PX.append(place(k,d[f'{k}_0_uv']))
 # Object-space painting.
 height=np.zeros((size,size),np.float32);dens=np.ones((size,size),np.float32);cover=np.zeros((size,size),bool);kindmap=np.full((size,size),-1);slotmap=np.zeros((size,size),int);lum=[0,0]
 for k,p in enumerate(P):
  tri=d[f'{k}_0_tri'];vi=d[f'{k}_0_vi'];co=d[f'{k}_0_v'][vi];no=d[f'{k}_0_n'][vi];ref=np.zeros((len(vi),2))
  uv=d[f'{k}_0_uv']
  for i,o in enumerate(owner):
   if o==k:q,s,w=boxes[i];m=((uv>=q[:2]-1e-4)&(uv<=q[2:]+1e-4)).all(1);ref[m]=uv[m]*s
  a,hit=raster(PX[k],np.c_[co,no,ref],tri,size);cover|=hit;kindmap[hit]=p['kind'];slotmap[hit]=p.get('slot',0);x,y,z=a[...,0],a[...,1],a[...,2];ids=[i for i,o in enumerate(owner) if o==k]
  for i in ids:
   q,s,w=boxes[i];X,Y=pos[i];W,H=(q[2:]-q[:2])*s*w*D;dens[max(0,int(Y-4)):int(Y+H+4),max(0,int(X-4)):int(X+W+4)]=w*D
  if p['tex']=='skin':
   c=lin(col[...,:3]);faceM=hit&(z>J['neck_01'][2]+.02);mean=c[faceM].mean(0);want=lin(np.array(look['skin'])/255.)*np.array((.80,.70,.64));c=c*(want/mean);dz=eye[2]-z;ax=np.abs(x);front=ss(.02,.05,J['head'][1]+.01-y)
   grain=tile_noise(a[...,:3]*900)*.6+tile_noise(a[...,:3]*2100,3)*.4;lips=((x/.027)**2+((dz-.0735)/.0125)**2)<1
   jaw=ss(.052,.075,dz+ax*.12)*ss(-.02,.03,J['head'][1]+.045-y)*(1-ss(.14,.165,dz))*(1-lips)
   up=np.exp(-((dz-.0585)/.0062)**2)*(1-ss(.030,.040,ax))*front;br=look.get('stubble',0)*jaw*(.35+.65*grain);mo=look.get('stache',0)*up*(.55+.45*grain);tone=np.array((.33,.32,.31) if look.get('white') else (.022,.017,.014));f=np.clip(np.maximum(br*.72,mo*1.15),0,.96)*hit;c=c*(1-f[...,None])+tone*f[...,None]
   if look.get('bindi'):r=np.hypot(x,z-eye[2]-.030);m=(1-ss(.0032,.0042,r))*front*hit;c=c*(1-m[...,None])+np.array((.30,.01,.012))*m[...,None]
   blotch=.93+.14*tile_noise(a[...,:3]*60,5);warm=np.exp(-((ax-.045)/.022)**2-((dz-.045)/.024)**2)*front;c=c*blotch[...,None]*(1+warm[...,None]*np.array((.10,-.02,-.03)));col[...,:3]=np.where(hit[...,None],srgb(c),col[...,:3]);col[...,3]=np.where(hit,1,col[...,3]);h=(tile_noise(a[...,:3]*1500,1)*.5+tile_noise(a[...,:3]*700,2)*.5)*.00022+mo*.0012+br*.00025;height=np.where(hit,h,height)
  elif p['kind']==HAIR:
   g=col[...,:3].mean(-1);m=hit&(col[...,3]>.3);b=np.percentile(g[m],75) if m.any() else .5;t=np.array(look['hair'])
   if 'lash' in p['name']:t=np.array((.012,.01,.009))
   s_=np.clip(g/max(b,.05),0,2.2)**1.35;X=srgb(t*s_[...,None]);big=ndi.binary_dilation(hit,iterations=4);col[...,:3]=np.where(big[...,None],X,col[...,:3])
  elif '/' not in p['tex']:
   t=p['tex'];u,v=a[...,6],a[...,7];h,sh=fabric(t,u,v,a[...,:3]);flow=t in('kurta','skirt','sari','apron');q=a[...,:3]*np.array((9,9,1.6 if flow else 4.5));w1=1-np.abs(tile_noise(q*1.6,7)*2-1);w2=1-np.abs(tile_noise(q*3.7+4,9)*2-1);amp={'pack':.002,'beanie':.001,'topi':.0008,'cap':.0006,'gilet':.0012,'puffer':.0012,'muffler':.003,'turban':.003,'beard':0,'knit':.0035,'cardigan':.0035}.get(t,.0045);crease=(w1**3*.7+w2**3*.3);h=h+crease*amp
   base=lin(np.array(look.get(t,(120,120,120)))/255.);shade=sh*(.84+.24*crease)*(.92+.16*tile_noise(a[...,:3]*26,11));c=base*shade[...,None];dye=np.ones((size,size),np.float32);gold=np.array((.52,.34,.11));ang=np.arctan2(x,-(y-J['pelvis'][1]))
   def over(m,k):
    nonlocal c,dye
    m=np.clip(m,0,1);c=c*(1-m[...,None])+np.array(k)*(shade[...,None]*.9+.1)*m[...,None];dye=dye*(1-m)
   zz=z[hit];lo,top=zz.min(),zz.max()
   if t=='shawl':over(np.exp(-((z-lo-.06)/.012)**2)+np.exp(-((z-lo-.09)/.004)**2)+np.exp(-((z-lo-.03)/.004)**2),(.30,.09,.03))
   if t=='kurta':
    r=np.hypot(((ang*9)%1)-.5,(((z*22+np.floor(ang*9)%2*.5)%1)-.5)*1.4);far=(z<J['spine_02'][2]-.02);over(((1-ss(.13,.19,r))-(1-ss(.05,.08,r)))*.8*far+(1-ss(.05,.08,r))*far,gold);r2=np.hypot(((x*30)%1)-.5,((z*30+np.floor(x*30)%2*.5)%1)-.5);over((1-ss(.10,.16,r2))*.7*(~far),gold);over((np.abs(z-lo-.022)<.017)*(.55+.45*(np.abs((ang*40)%1-.5)<.3)),gold);over((np.abs(x)<.028)&(z>J['spine_03'][2]-.06)&(y<J['spine_03'][1]),gold*.8)
   if t in('sari','pallu'):
    e=z-lo
    if t=='sari':over((e<.055)*(.6+.4*(np.abs((ang*30)%1-.5)<.26)),gold);over((np.abs(e-.066)<.004)+0.,gold);r=np.hypot(((ang*12)%1)-.5,((z*13+np.floor(ang*12)%2*.5)%1)-.5);over((1-ss(.07,.12,r))*.85*(e>.09),gold)
    else:r=np.hypot(((u*16)%1)-.5,((v*16+np.floor(u*16)%2*.5)%1)-.5);over((1-ss(.07,.12,r))*.8,gold)
   if t=='skirt':over(((z-lo)<.03)+0.,(.16,.05,.05))
   if t=='apron':
    q=z*46;i=np.floor(q).astype(int)%9;pal=np.array([(.42,.05,.06),(.72,.52,.10),(.05,.22,.20),(.60,.18,.34),(.08,.12,.36),(.70,.66,.58),(.34,.10,.30),(.10,.30,.10),(.62,.26,.05)]);over(np.ones_like(z),(0,0,0));c=pal[i]*shade[...,None]*(1-.5*(np.abs((q%1)-.5)>.44)[...,None])
   if t=='knit' and name in('youth','elder','lhamo'):
    z0=J['spine_03'][2]-.03;arm=np.abs(x)>.24;over(((np.abs(z-z0)<.040)&~arm&(np.abs(((ang*7)+np.floor((z-z0)*75)*.5)%1-.5)<.22))*.85+((np.abs(np.abs(z-z0)-.052)<.004)&~arm)*.8,(.50,.45,.36))
   if t in('puffer','gilet'):
    f=(y<J['spine_03'][1]-.02);over((np.abs(x)<.0042)&f,(.02,.02,.022));h=np.where((np.abs(x)<.012)&f,h*.2+.0012*(np.abs(x)<.0042),h)
   if t=='topi' and name=='porter':over(((np.abs((ang*5)%1-.5)<.16)&(np.abs(((z-lo)*22)%1-.5)<.3))*.8,(.55,.42,.10))
   if t=='cap':
    # Khaki crown, a red and blue ribbon, a black peak and the badge.
    e=eye[2];front=y<J['head'][1]-.02;peak=(y<(y[hit].min()+.062))&(z<e+.066);rib=(np.abs(z-(e+.074-(y-y[hit].min())*.09))<.011)&~peak;over(rib&((np.abs(z-(e+.074-(y-y[hit].min())*.09)))<.0055),(.30,.02,.03));over(rib&(np.abs(z-(e+.074-(y-y[hit].min())*.09))>=.0055),(.02,.03,.16));over(peak+0.,(.012,.012,.014));r=np.hypot(x/.013,(z-(e+.094))/.017);over((r<1)&front,gold*1.5);over((r<.45)&front,(.35,.03,.03))
   col[...,:3]=np.where(hit[...,None],srgb(c.clip(0,1)),col[...,:3]);col[...,3]=np.where(hit,.5+.5*dye,col[...,3]);height=np.where(hit,h,height)
  elif p['name'] in PAINT:
   c=lin(col[...,:3]);L=c@np.array((.2126,.7152,.0722));m=np.ones((size,size),np.float32)
   if p['name']=='blazer':m=1-ss(.10,.22,L)
   if p['name']=='khaki':belt=(z>z[hit].max()-.052)&(L<np.median(L[hit])*.72);m=np.where(ndi.binary_closing(belt&hit,iterations=2),0,1.)
   k_=look.get(p['name']);tone=np.median(L[hit&(m>.5)])
   if k_:
    base=lin(np.array(k_)/255.);r_=np.minimum(L/max(tone,1e-3),2.6);r_=1+(r_-1)*(.62 if p['name'] in('jeans','khaki') else .8);n_=base*r_[...,None];c=c*(1-m[...,None])+n_*m[...,None]
   if p['name']=='khaki' and look.get('flash'):c=np.where((m<.5)[...,None],np.array((.11,.045,.02))*(.7+L[...,None]*6),c)
   if p['name']=='uniform' and look.get('flash'):
    # Shoulder flash, name plate, pocket flaps and ribbon bar.
    f=y<J['spine_03'][1]-.03;cz=J['spine_03'][2]+.035;box=lambda cx,cz_,w,h_:(np.abs(x-cx)<w)&(np.abs(z-cz_)<h_)&f&hit
    for sx in(-1,1):
     e_=box(sx*.085,cz-.012,.040,.052)&~box(sx*.085,cz-.012,.0385,.0505);c=np.where(e_[...,None],c*.55,c);e_=box(sx*.085,cz+.022,.040,.0012);c=np.where(e_[...,None],c*.5,c)
    c=np.where(box(-.085,cz+.052,.032,.0065)[...,None],np.array((.012,.012,.014)),c);c=np.where((box(-.085,cz+.052,.026,.0018))[...,None],np.array((.7,.7,.7)),c)
    bar=box(.085,cz+.052,.026,.0075);i=np.floor(x*180).astype(int)%4;c=np.where(bar[...,None],np.array([(.35,.03,.03),(.03,.05,.28),(.5,.42,.2),(.05,.2,.08)])[i],c)
    for s_ in'lr':
     A_=J['upperarm_'+s_];B_=J['lowerarm_'+s_];d_=B_-A_;t_=((a[...,:3]-A_)@d_)/(d_@d_);out=(a[...,:3]-A_-t_[...,None]*d_)@np.array((0.,0,1));pt=(np.abs(t_-.34)<.13)&(out>.012)&(np.abs(y-(A_[1]+t_*d_[1]))<.034)&hit&(np.abs(x)>.17);c=np.where(pt[...,None],np.where((t_<.34)[...,None],np.array((.33,.02,.03)),np.array((.02,.04,.2))),c)
   col[...,:3]=np.where(hit[...,None],srgb(c.clip(0,1)),col[...,:3]);col[...,3]=np.where(hit,.5+.5*m,col[...,3])
  elif p['kind']==EYE:
   c=col[...,:3];iris=ss(.18,.4,c.max(-1)-c.min(-1));col[...,:3]=np.where(hit[...,None],c*(1-iris[...,None]*np.array((.62,.42,.30)))*.94,c);col[...,3]=np.where(hit,1,col[...,3])
  else:col[...,3]=np.where(hit,1,col[...,3])
 gy,gx=np.gradient(height);sx=-gx*dens;sy=-gy*dens;edge=ndi.binary_erosion(cover,iterations=1);sx*=edge;sy*=edge;n=nor*2-1;n=np.stack([n[...,0]+sx,n[...,1]+sy,np.maximum(n[...,2],.2)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True)
 # Grow the edges so mip levels stay clean.
 idx=ndi.distance_transform_edt(~cover,return_distances=False,return_indices=True);solid=np.isin(kindmap,(HAIR,));col=np.where((~cover)[...,None],np.dstack([col[idx[0],idx[1]][...,:3],np.where(solid[idx[0],idx[1]],col[...,3],1)]),col);n=np.where((~cover)[...,None],n[idx[0],idx[1]],n)
 m=(kindmap==HAIR)&(col[...,3]<.35)
 if m.any():
  good=(kindmap==HAIR)&(col[...,3]>=.5);i2=ndi.distance_transform_edt(~good,return_distances=False,return_indices=True);col[m,:3]=col[i2[0][m],i2[1][m],:3]
 # Vertex kinds: split one-piece suits into jacket and trousers by connected part.
 entry=dict(name=name,lods=[],joints=[[round(float(v),5) for v in(-j[0],j[2],j[1])] for j in d['joints']],eye=[round(float(v),5) for v in(-eye[0],eye[2],eye[1])]);tl=[]
 for l in range(3):
  V=[];I=[];base=0
  for k,p in enumerate(P):
   tri=d[f'{k}_{l}_tri'];vi=d[f'{k}_{l}_vi'];co=d[f'{k}_{l}_v'];no=d[f'{k}_{l}_n'];px=place(k,d[f'{k}_{l}_uv'])/size;kd=np.full(len(co),(p['kind']%10 if p['kind']<10 else OVER)+8*p.get('slot',0))
   uq=np.unique(np.c_[vi,np.round(px*65535).astype(int)],axis=0,return_inverse=True);q,inv=uq[0],uq[1].reshape(-1);a=np.zeros(len(q),dtype=[('p','<i2',3),('k','<i2'),('n','i1',4),('uv','<u2',2),('j','u1',4),('w','u1',4)])
   c=co[q[:,0]];a['p']=np.round(np.c_[-c[:,0],c[:,2],c[:,1]]*16000);nn=no[q[:,0]];a['n'][:,:3]=np.round(np.c_[-nn[:,0],nn[:,2],nn[:,1]]*127);a['k']=kd[q[:,0]];a['uv']=np.clip(q[:,1:],0,65535);a['j']=d[f'{k}_{l}_j'][q[:,0]];w=np.round(d[f'{k}_{l}_w'][q[:,0]]*255);w[:,0]+=255-w.sum(1);a['w']=w;V.append(a);I.append(inv[tri]+base);base+=len(q)
  V=np.concatenate(V);I=np.concatenate(I);use16=len(V)<65536;vb=V.tobytes();ib=I.astype('<u2' if use16 else '<u4').tobytes();ib+=b'\0'*(-len(ib)%4);entry['lods'].append(dict(v=[len(blob),len(V)],i=[len(blob)+len(vb),I.size,2 if use16 else 4]));blob+=vb+ib
 tone=[]
 for q in(1,2,3):m=(slotmap==q)&cover&(col[...,3]>.9);tone.append(round(float(np.median((lin(col[...,:3])[m]@np.array((.2126,.7152,.0722))))),4) if m.any() else 0)
 entry['tones']=tone
 Image.fromarray((col*255).clip(0,255).astype(np.uint8),'RGBA').save(os.path.join(OUT,f'cast-{name}.webp'),quality=88,alpha_quality=90,method=6,exact=True)
 Image.fromarray(((n*.5+.5)*255).clip(0,255).astype(np.uint8)).resize((size//2,)*2,Image.LANCZOS).save(os.path.join(OUT,f'cast-{name}-normal.webp'),quality=88,method=6)
 print(name,'px/m',round(D),'tris',[e['i'][1]//3 for e in entry['lods']],'verts',[e['v'][1] for e in entry['lods']],flush=True);entry['bones']=meta['bones'];entry['parents']=meta['parents'];return entry
def quat_mul(a,b):x,y,z,w=np.moveaxis(a,-1,0);X,Y,Z,W=np.moveaxis(b,-1,0);return np.stack([w*X+x*W+y*Z-z*Y,w*Y-x*Z+y*W+z*X,w*Z+x*Y-y*X+z*W,w*W-x*X-y*Y-z*Z],-1)
def quat_inv(a):return a*np.array((-1,-1,-1,1))
def rot(q,v):u=q[...,:3];t=2*np.cross(u,v);return v+q[...,3:]*t+np.cross(u,t)
CLIPS={'idle':'idle-subtle','stand':'idle-a','fold':'idle-foldarms','listen':'idle-listening','talk':'idle-talking','phone':'idle-talkingphone','walk':'walk','stroll':'walk-relaxed','stride':'walk-formal','sway':'walk-female','carry':'walk-carry','text':'texting-walk','back':'walk-backwards','left':'strafe-left','right':'strafe-right','jog':'jog','sprint':'sprint','dash':'run-female','drive':'driving','mount':'mount-idle','sit':'sitting-idle','chat':'sitting-talking','aim':'pistol-idle-aim','shoot':'pistol-shoot','reload':'pistol-reload','stalk':'pistol-walk','swim':'swim-fwd','tread':'swim-idle','leap':'jump-start','air':'jump-air','land':'jump-land','hurdle':'jump-running','fall':'freefall','rise':'laytoidle','die':'death-a','tumble':'tumbling','hit':'hit-chest','jab':'punch-jab','cross':'punch-cross','guard':'fighting-idle','pick':'pick-up','use':'interact','greet':'greeting','shiver':'shiver'}
GAIT={'walk','stroll','stride','sway','carry','text','back','left','right','jog','sprint','dash','stalk'};LOOP=GAIT|{'idle','stand','fold','listen','talk','phone','drive','mount','sit','chat','aim','swim','tread','air','fall','guard','shiver'}
def clips(bones,blob,fps=24):
 out={};flip=np.array((0,1,0,0.));rest=None
 for key,file in {'rest':'rest-pose',**CLIPS}.items():
  j=json.load(open(os.path.join(RAW,'people','open',file+'.json')));data=open(os.path.join(RAW,'people','open',file+'.bin'),'rb').read();N=j['nodes'];par={c:i for i,x in enumerate(N) for c in x.get('children',[])}
  def acc(i):
   a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];w={'SCALAR':1,'VEC3':3,'VEC4':4}[a['type']];c,z,m={5126:('f',4,1),5122:('h',2,32767),5120:('b',1,127),5123:('H',2,65535),5121:('B',1,255)}[a['componentType']];s=v.get('byteStride') or z*w;o=v.get('byteOffset',0)+a.get('byteOffset',0);return np.array([struct.unpack_from('<%d%s'%(w,c),data,o+k*s) for k in range(a['count'])],float)/m
  A=j['animations'][0];dur=max(j['accessors'][s['input']]['max'][0] for s in A['samplers']);F=max(2,int(round(dur*fps))+1);T=np.linspace(0,dur,F)
  if key=='rest':F=1;T=np.zeros(1)
  tr=[np.tile(np.array(x.get('translation',(0,0,0)),float),(F,1)) for x in N];ro=[np.tile(np.array(x.get('rotation',(0,0,0,1)),float),(F,1)) for x in N]
  if key!='rest':
   for c in A['channels']:
    s=A['samplers'][c['sampler']];t=acc(s['input'])[:,0];v=acc(s['output']);i=c['target']['node'];p=c['target']['path']
    if p=='scale':continue
    hi=np.clip(np.searchsorted(t,T,side='right'),1,len(t)-1) if len(t)>1 else np.zeros(F,int);lo=np.maximum(hi-1,0);f=np.clip((T-t[lo])/np.maximum(t[hi]-t[lo],1e-9),0,1)[:,None] if len(t)>1 else 0;a,z=v[lo],v[hi]
    if p=='rotation':z=np.where((a*z).sum(-1,keepdims=True)<0,-z,z);q=a*(1-f)+z*f;ro[i]=q/np.linalg.norm(q,axis=-1,keepdims=True)
    else:tr[i]=a*(1-f)+z*f
  W={};X={}
  def world(i):
   if i in W:return W[i],X[i]
   if i in par:q,p=world(par[i]);W[i]=quat_mul(q,ro[i]);X[i]=p+rot(q,tr[i])
   else:W[i]=ro[i];X[i]=tr[i]
   return W[i],X[i]
  ix={x['name']:i for i,x in enumerate(N)};Q=np.stack([world(ix[b])[0] for b in bones],1);Pw=np.stack([world(ix[b])[1] for b in bones],1);Pw=Pw*np.array((-1,1,-1))
  if key=='rest':rest=(Q,Pw);continue
  S=quat_mul(Q,quat_inv(rest[0]));S=S*np.array((-1,1,-1,1)) # turned to face -z
  S/=np.linalg.norm(S,axis=-1,keepdims=True)
  par_=[PARENT[b] for b in bones];L=np.stack([S[:,i] if par_[i]<0 else quat_mul(quat_inv(S[:,par_[i]]),S[:,i]) for i in range(len(bones))],1);hip=rest[1][0,0];H=hip[1];mv=(Pw[:,0]-hip*np.array((1,0,1)))/H
  info=dict(t=round(dur,3),n=F,loop=key in LOOP)
  if key in GAIT:
   # Ground speed from the planted feet, then start the loop at left heel strike so gaits blend in step.
   v=[]
   for s in'lr':
    f=Pw[:,bones.index('ball_'+s)];d=np.gradient(f,T,axis=0);low=f[:,1]<np.percentile(f[:,1],35);v.append(np.median(d[low],axis=0))
   v=np.mean(v,0);info['pace']=[round(float(-v[0]/H),3),round(float(-v[2]/H),3)];dirn=np.array((-v[0],-v[2]));dirn/=max(np.linalg.norm(dirn),1e-6)
   foot=(Pw[:,bones.index('foot_l')]-Pw[:,bones.index('foot_r')])[:,[0,2]]@dirn;k=int(np.argmax(foot[:-1]));L=np.concatenate([L[k:-1],L[:k+1]]);mv=np.concatenate([mv[k:-1],mv[:k+1]])
  if info['loop']:
   e=((L[0]*L[-1]).sum(-1)<0)[:,None];g=np.linspace(0,1,F)**6;tail=np.where(e,-L[0],L[0]);L=L*(1-g[:,None,None])+tail*g[:,None,None];mv=mv+(mv[0]-mv[-1])*g[:,None];L/=np.linalg.norm(L,axis=-1,keepdims=True)
  L=np.where(L[...,3:]<0,-L,L);info['o']=len(blob);q=np.round(L[...,:3]*32767).astype('<i2');m=np.round(np.clip(mv,-3.9,3.9)*8192).astype('<i2');blob+=np.concatenate([m.reshape(F,-1),q.reshape(F,-1)],1).astype('<i2').tobytes();blob+=b'\0'*(-len(blob)%4);out[key]=info
 R=rest[1][0];return out,[[round(float(v),5) for v in r] for r in R]
def packed(n):b=bytearray();return figure(n,2048,b),bytes(b)
if __name__=='__main__':
 names=[n for n in LOOK if os.path.exists(os.path.join(IN,n+'.npz'))] if len(sys.argv)<2 else sys.argv[1:]
 # Figures are packed side by side, then their buffers are joined.
 from concurrent.futures import ProcessPoolExecutor
 with ProcessPoolExecutor(min(7,os.cpu_count()//2)) as pool:done=list(pool.map(packed,names))
 blob=bytearray();cast=[]
 for c,b in done:
  for l in c['lods']:l['v'][0]+=len(blob);l['i'][0]+=len(blob)
  blob+=b;cast.append(c)
 bones=cast[0]['bones'];PARENT=dict(zip(bones,cast[0]['parents']));assert all(c['bones']==bones for c in cast);parents=cast[0]['parents']
 for c in cast:c.pop('bones');c.pop('parents')
 cl,rest=clips(bones,blob);json.dump(dict(bones=bones,parents=parents,rest=rest,cast=cast,clips=cl),open(os.path.join(OUT,'cast.json'),'w'),separators=(',',':'));open(os.path.join(OUT,'cast.bin'),'wb').write(blob);print(len(blob),{k:v.get('pace') for k,v in cl.items() if 'pace' in v})
