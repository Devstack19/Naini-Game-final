"""Pack the photoscanned material sets in raw/textures into three atlases for the game.

  python tools/textures.py

library-color.jpg   albedo, 4 x 5 cells
library-normal.jpg  normal x, normal y, roughness
library-height.jpg  height (R), ambient occlusion (G)
src/library.json    layer names, cell size and real-world tile size in metres
Layers marked 'tint' are made neutral with a mean of 0.5, so the game can paint them any colour.
"""
import json,pathlib,sys
import numpy as np
from PIL import Image
base=pathlib.Path(__file__).resolve().parents[1];src=base/'raw/textures';out=base/'app/src/main/assets'
CELL=int(sys.argv[1]) if len(sys.argv)>1 else 1024
# name, source, metres per tile, options
LAYERS=[('asphalt','asphalt_02',4,{}),('leaves','forest_leaves_02',3,{'sat':.62,'gain':.82}),('ground','forrest_ground_01',3.2,{'sat':.8,'gain':.86}),('dry','withered_grass',3,{'sat':.8,'gain':.74}),
 ('rock','rock_face_03',5,{'sat':.55}),('gravel','rocky_trail',2.6,{'sat':.8}),('masonry','castle_wall_slates',3.2,{'sat':.7}),('plaster','painted_plaster_wall',4,{'tint':1}),
 ('worn','worn_mossy_plasterwall',4,{'tint':.55}),('concrete','concrete_wall_006',4,{'tint':.8}),('tin','corrugated_iron_02',2.6,{'tint':1}),('rust','rusty_corrugated_iron',2.6,{'sat':.7}),
 ('paving','pavement_02',2.6,{'sat':.55}),('planks','weathered_brown_planks',2.2,{}),('bark','pine_bark',1.6,{'sat':.6}),('snow','snow_02',3,{'gain':1.35,'sat':.4}),
 ('brick','red_brick_03',1.6,{'sat':.9}),('oakbark','bark_brown_02',1.6,{'sat':.7}),('turf','aerial_grass_rock',9,{'sat':.55,'gain':.7}),('stones','stacked_stone_wall',2.4,{'sat':.45})]
def img(a,k,mode='RGB'):
 p=next((src/a).glob(k+'.*'));return np.asarray(Image.open(p).convert(mode).resize((CELL,CELL),Image.LANCZOS),dtype=np.float32)/255
def gray(a,k):
 p=next((src/a).glob(k+'.*'));i=Image.open(p)
 v=np.asarray(i,dtype=np.float32);v=v[...,0] if v.ndim==3 else v
 v=v/(65535 if v.max()>255 else 255);return np.asarray(Image.fromarray(v).resize((CELL,CELL),Image.BILINEAR))
lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4);srgb=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.clip(c,0,None)**(1/2.4)-.055)
W,H=4,5;color=np.zeros((H*CELL,W*CELL,3),np.float32);normal=color.copy();height=color.copy();meta=[]
for i,(name,a,size,o) in enumerate(LAYERS):
 y,x=i//W*CELL,i%W*CELL;s=np.s_[y:y+CELL,x:x+CELL]
 c=lin(img(a,'Diffuse'));l=(c@[.2126,.7152,.0722])[...,None]
 if 'tint' in o:
  t=o['tint'];c=(l*t+c*(1-t));c=c*(.5/c.mean((0,1)))
 else:
  c=(l+(c-l)*o.get('sat',1))*o.get('gain',1)
 color[s]=srgb(np.clip(c,0,1))
 n=img(a,'nor_gl');normal[s]=np.stack([n[...,0],n[...,1],gray(a,'Rough')],-1)
 h=gray(a,'Displacement');lo,hi=np.percentile(h,[.5,99.5]);h=np.clip((h-lo)/(hi-lo+1e-6),0,1)
 height[s]=np.stack([h,gray(a,'AO'),h],-1)
 meta.append({'name':name,'source':a,'size':size,'tint':1 if 'tint' in o else 0})
 print(i,name,'mean',(c.mean((0,1))).round(3))
save=lambda a,n,**k:Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8)).save(out/n,optimize=True,**k)
save(color,'library-color.jpg',quality=84);save(normal,'library-normal.jpg',quality=86,subsampling=0);save(height,'library-height.jpg',quality=82)
(base/'src/library.json').write_text(json.dumps({'cell':CELL,'cols':W,'rows':H,'layers':meta}))
for n in ('color','normal','height'):print(n,round((out/f'library-{n}.jpg').stat().st_size/1e6,1),'MB')
