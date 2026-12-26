"""Pack the renders made by tools/blender/foliage.py into the game's foliage atlases.

python tools/foliage.py   raw/out/*.png -> app/src/main/assets/trees-*.webp, cards-*.webp, trees.json, plant-*.glb
"""
import json,pathlib,shutil
import numpy as np
from PIL import Image
from scipy import ndimage
root=pathlib.Path(__file__).resolve().parents[1];src=root/'raw/out';dst=root/'app/src/main/assets'
NAMES=['deodar','fir','slim','young','oak','broad'];CARDS=6
def load(p,size):
    return np.asarray(Image.open(p).convert('RGBA').resize((size,size),Image.LANCZOS),np.float32)/255
def bleed(c,a):
    """Spread edge colours outwards so mip levels do not pick up black fringes."""
    i=ndimage.distance_transform_edt(a<.5,return_distances=False,return_indices=True);return c[i[0],i[1]]
def atlas(kind,cols,rows,size,name,gain):
    col=np.zeros((rows*size,cols*size,4),np.float32);nor=np.zeros((rows*size,cols*size,3),np.float32)
    for r,n in enumerate(NAMES):
        for k in range(cols):
            c=load(src/name(n,k,'color'),size);m=load(src/name(n,k,'normal'),size);a=c[...,3];y,x=r*size,k*size
            rgb=np.where(a[...,None]>.02,c[...,:3]/np.maximum(a[...,None],.02) if False else c[...,:3],0)
            col[y:y+size,x:x+size,:3]=np.clip(bleed(rgb,a)*gain,0,1);col[y:y+size,x:x+size,3]=a;nor[y:y+size,x:x+size]=bleed(m[...,:3],a)
    Image.fromarray((col*255+.5).astype(np.uint8),'RGBA').save(dst/f'{kind}-color.webp',quality=86,alpha_quality=90,method=6,exact=True)
    Image.fromarray((nor*255+.5).astype(np.uint8),'RGB').save(dst/f'{kind}-normal.webp',quality=84,method=6)
atlas('trees',8,6,512,lambda n,k,m:f'{n}-{m}-{k}.png',1)
atlas('cards',CARDS,6,256,lambda n,k,m:f'{n}-card{k}-{m}.png',1)
info=[json.loads((src/f'tree-{n}.json').read_text()) for n in NAMES]
(dst/'trees.json').write_text(json.dumps(info,separators=(',',':')))
# Only what forest.js loads is copied. The other models stay in raw/out.
for n,k in (('fern','plant'),('shrub','plant'),('tuft','plant'),('mossrock','prop'),('stone','prop')):shutil.copy(src/f'{n}.glb',dst/f'{k}-{n}.glb')
for p in sorted([*dst.glob('trees*'),*dst.glob('cards*'),*dst.glob('plant*'),*dst.glob('prop*')]):print(p.name,round(p.stat().st_size/1e3),'kB')
