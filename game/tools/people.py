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
# skin target (sRGB), hair tone, moustache, stubble, fabric colours for the garments made in Blender, tints for suit
LOOK={
 'hero':dict(skin=(172,121,90),src=('young_caucasian_male','young_african_male',.32),hair=(.030,.024,.021),stubble=.62,stache=.35,tint=(42,58,78),muffler=(150,52,38),pack=(66,74,58)),
 'dev':dict(skin=(150,102,74),src=('middleage_caucasian_male','middleage_african_male',.4),hair=(.045,.040,.037),stubble=.5,stache=.95,vest=(104,78,48)),
 'meera':dict(skin=(166,115,85),src=('middleage_caucasian_female','middleage_african_female',.35),hair=(.026,.021,.018),bindi=1,kurta=(128,36,50),salwar=(214,200,176),shawl=(92,96,88)),
 'kabir':dict(skin=(143,97,70),src=('young_caucasian_male2','young_african_male',.42),hair=(.028,.023,.020),stubble=.8,stache=.55,tint=(58,78,104),beanie=(46,50,56)),
 'leela':dict(skin=(174,126,97),src=('old_caucasian_female','old_african_female',.28),hair=(.085,.080,.076),bindi=1,kurta=(78,62,118),salwar=(196,190,204),cardigan=(120,92,120)),
 'tara':dict(skin=(184,134,102),src=('young_caucasian_female','young_african_female',.25),hair=(.030,.022,.018),tint=(52,108,98),muffler=(206,170,92)),
 'elder':dict(skin=(152,106,80),src=('old_caucasian_male','old_african_male',.36),hair=(.42,.41,.40),stubble=.75,stache=.95,white=1,vest=(74,70,66),topi=(92,40,44)),
 'youth':dict(skin=(160,111,82),src=('young_caucasian_male','young_african_male',.38),hair=(.030,.025,.022),stubble=.2,stache=.25,sweater=(70,92,84),beanie=(128,60,44)),
 'visitor':dict(skin=(182,132,102),src=('middleage_caucasian_male','middleage_african_male',.24),hair=(.040,.033,.028),stubble=.6,stache=.3,tint=(140,74,44),beanie=(60,64,74)),
 'aunt':dict(skin=(160,112,84),src=('middleage_caucasian_female','middleage_african_female',.36),hair=(.10,.095,.09),bindi=1,skirt=(66,60,84),sweater=(150,58,58),shawl=(150,128,100)),
}
DENSITY={'body':1.0,'low-poly':3.2,'strap':.5,'pack':.55,'muffler':.8,'topi':.9,'beanie':.9}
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
def fabric(kind,u,v):
 # Height in metres and a shade factor for woven and knitted cloth; u, v in metres.
 if kind in('sweater','cardigan','beanie','muffler'):
  s=.0062 if kind!='muffler' else .009;x=u/s;y=v/(s*.8);c=np.abs((x%1)-.5)*2;w=(y+np.abs((x%1)-.5)*1.1)%1;h=np.sin(np.clip(w,0,1)*np.pi)**.8*(1-c**3);rib=0
  if kind=='sweater':cab=np.abs(((u/.052)%1)-.5)*2;h=h*(.7+.3*np.cos(cab*np.pi*2))
  return h*.0016,.62+.5*h
 if kind in('vest',):q=np.abs(((v/.046)%1)-.5)*2;h=np.sqrt(np.clip(1-q**4,0,1));w=.5+.5*np.sin(u*5200)*np.sin(v*5200);return h*.0075+w*.0001,.72+.3*h
 if kind=='shawl':w=.5+.25*np.sin(u*2600+np.sin(v*300))+.25*np.sin(v*2600);return w*.0005,.78+.3*w
 if kind=='pack':w=.5+.5*np.sin(u*3400)*np.sin(v*3400);return w*.0003,.86+.18*w
 if kind=='topi':w=.5+.5*np.sin((u+v)*2200);return w*.0004,.82+.24*w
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
 height=np.zeros((size,size),np.float32);dens=np.ones((size,size),np.float32);cover=np.zeros((size,size),bool);kindmap=np.full((size,size),-1);lum=[0,0]
 for k,p in enumerate(P):
  tri=d[f'{k}_0_tri'];vi=d[f'{k}_0_vi'];co=d[f'{k}_0_v'][vi];no=d[f'{k}_0_n'][vi];ref=np.zeros((len(vi),2))
  uv=d[f'{k}_0_uv']
  for i,o in enumerate(owner):
   if o==k:q,s,w=boxes[i];m=((uv>=q[:2]-1e-4)&(uv<=q[2:]+1e-4)).all(1);ref[m]=uv[m]*s
  a,hit=raster(PX[k],np.c_[co,no,ref],tri,size);cover|=hit;kindmap[hit]=p['kind'];x,y,z=a[...,0],a[...,1],a[...,2];ids=[i for i,o in enumerate(owner) if o==k]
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
   t=p['tex'];u,v=a[...,6],a[...,7];h,sh=fabric(t,u,v);q=a[...,:3]*np.array((9,9,4.5 if t not in('kurta','skirt') else 1.6));w1=1-np.abs(tile_noise(q*1.6,7)*2-1);w2=1-np.abs(tile_noise(q*3.7+4,9)*2-1);amp={'pack':.002,'beanie':.001,'topi':.001,'vest':.004,'muffler':.004}.get(t,.0075);crease=(w1**3*.7+w2**3*.3);h=h+crease*amp;base=lin(np.array(look.get(t,(120,120,120)))/255.);shade=sh*(.80+.28*crease)*(.90+.2*tile_noise(a[...,:3]*26,11));c=base*shade[...,None]
   if t in('shawl',):
    band=np.exp(-((z-(J['spine_02'][2]+.05))/.012)**2)+np.exp(-((z-(J['spine_02'][2]+.085))/.004)**2);c=c*(1-.75*band[...,None])+np.array((.30,.09,.03))*.75*band[...,None]
   if t=='kurta':
    r=np.hypot(((x*62)%1)-.5,((z*62+np.floor(x*62)%2*.5)%1)-.5);m=(1-ss(.12,.2,r))[...,None];hem=(np.abs(z-(J['calf_l'][2]-.055))<.02)[...,None];c=c*(1-m*.55)+np.array((.62,.42,.16))*m*.42;c=np.where(hem,np.array((.52,.33,.10))*(.7+.5*m),c)
   if t=='sweater':
    z0=J['spine_03'][2]-.03;m=(np.abs(z-z0)<.045)&(np.abs(((x+y)*28+np.floor((z-z0)*70)*.5)%1-.5)<.2);c=np.where(m[...,None],c*.3+np.array((.5,.46,.38))*.55,c)
   if t=='topi':m=(z<z[hit].min()+.03)[...,None];g=np.abs(((np.arctan2(x,y)*9)%1)-.5)*2;c=np.where(m,np.stack([.55*g,.34*g+.03,.05+.2*(1-g)],-1)*(.7+.3*sh[...,None]),c)
   col[...,:3]=np.where(hit[...,None],srgb(c.clip(0,1)),col[...,:3]);col[...,3]=np.where(hit,1,col[...,3]);height=np.where(hit,h,height)
  elif p['kind']==UPPER:
   if look.get('tint') and 'suit05' in p['tex']:
    # Recolour the jacket, keep its lining and the jeans.
    hsv=np.asarray(Image.fromarray((col[...,:3]*255).astype(np.uint8)).convert('HSV'),np.float32)/255
   col[...,3]=np.where(hit,1,col[...,3])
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
 entry=dict(name=name,lods=[],joints=[[round(float(v),5) for v in(-j[0],j[2],j[1])] for j in d['joints']],eye=[round(float(v),5) for v in(-eye[0],eye[2],eye[1])],tone=None);tl=[]
 for l in range(3):
  V=[];I=[];base=0
  for k,p in enumerate(P):
   tri=d[f'{k}_{l}_tri'];vi=d[f'{k}_{l}_vi'];co=d[f'{k}_{l}_v'];no=d[f'{k}_{l}_n'];px=place(k,d[f'{k}_{l}_uv'])/size;kd=np.full(len(co),p['kind']%10 if p['kind']<10 else OVER)
   if p['kind']==UPPER and '/' in p['tex']:
    t=vi[tri];g=coo_matrix((np.ones(len(t)*2),(np.r_[t[:,0],t[:,1]],np.r_[t[:,1],t[:,2]])),shape=(len(co),)*2);nc,lab=connected_components(g,directed=False)
    for c in range(nc):
     m=lab==c
     if co[m,2].max()<J['spine_02'][2]:kd[m]=LOWER
   uq=np.unique(np.c_[vi,np.round(px*65535).astype(int)],axis=0,return_inverse=True);q,inv=uq[0],uq[1].reshape(-1);a=np.zeros(len(q),dtype=[('p','<i2',3),('k','<i2'),('n','i1',4),('uv','<u2',2),('j','u1',4),('w','u1',4)])
   c=co[q[:,0]];a['p']=np.round(np.c_[-c[:,0],c[:,2],c[:,1]]*16000);nn=no[q[:,0]];a['n'][:,:3]=np.round(np.c_[-nn[:,0],nn[:,2],nn[:,1]]*127);a['k']=kd[q[:,0]];a['uv']=np.clip(q[:,1:],0,65535);a['j']=d[f'{k}_{l}_j'][q[:,0]];w=np.round(d[f'{k}_{l}_w'][q[:,0]]*255);w[:,0]+=255-w.sum(1);a['w']=w;V.append(a);I.append(inv[tri]+base);base+=len(q)
  V=np.concatenate(V);I=np.concatenate(I);use16=len(V)<65536;vb=V.tobytes();ib=I.astype('<u2' if use16 else '<u4').tobytes();ib+=b'\0'*(-len(ib)%4);entry['lods'].append(dict(v=[len(blob),len(V)],i=[len(blob)+len(vb),I.size,2 if use16 else 4]));blob+=vb+ib
 up=(kindmap==UPPER)&cover;entry['tone']=round(float((lin(col[...,:3])[up]@np.array((.2126,.7152,.0722))).mean()),4) if up.any() else .2;entry['tint']=list(look['tint']) if look.get('tint') else None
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
if __name__=='__main__':
 names=[n for n in LOOK if os.path.exists(os.path.join(IN,n+'.npz'))] if len(sys.argv)<2 else sys.argv[1:]
 blob=bytearray();cast=[]
 for n in names:cast.append(figure(n,2048,blob))
 bones=cast[0]['bones'];PARENT=dict(zip(bones,cast[0]['parents']));assert all(c['bones']==bones for c in cast);parents=cast[0]['parents']
 for c in cast:c.pop('bones');c.pop('parents')
 cl,rest=clips(bones,blob);json.dump(dict(bones=bones,parents=parents,rest=rest,cast=cast,clips=cl),open(os.path.join(OUT,'cast.json'),'w'),separators=(',',':'));open(os.path.join(OUT,'cast.bin'),'wb').write(blob);print(len(blob),{k:v.get('pace') for k,v in cl.items() if 'pace' in v})
