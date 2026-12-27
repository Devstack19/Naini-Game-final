"""Hydraulic erosion of the Nainital slopes.

  python tools/erode.py      about two minutes

Rain drops run down the real elevation data, pick up soil where they speed up and drop it where they slow down.
app/src/main/assets/erosion.webp   gully slope (R, G) and running-water channels (B) at 5 m, for the ground shader
src/erosion.json                   height change in decimetres on the game's 18.46 m ground grid, zero near roads,
                                   buildings and the lake, so nothing that stands on the ground moves
"""
import base64,json,pathlib,time
import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as ndi
base=pathlib.Path(__file__).resolve().parents[1];src=base/'src';load=lambda n:json.loads((src/n).read_text(encoding='utf8'))
X0,Z0,CELL=-4050.,-4260.,5.;W,D=7200,8880;nx,nz=int(W/CELL)+1,int(D/CELL)+1
PITCH=4800/260;COLS,ROWS=390,480;GX,GZ=X0,-3060-65*PITCH
rng=np.random.default_rng(29)
raw=np.array(load('elevation.json'),float)
zz,xx=np.mgrid[0:nz,0:nx].astype(np.float32)
H=ndi.map_coordinates(raw,[zz*CELL/30,xx*CELL/30],order=3,mode='nearest').astype(np.float32)
start=H.copy()
H=ndi.gaussian_filter(H,7) # the extract repeats a row or column here and there, which would guide the water in straight lines
# The survey is smooth below 30 m. Fine unevenness, stronger on steep ground, gives the first drops something to follow.
gz,gx=np.gradient(H,CELL);steep=np.hypot(gx,gz);noise=sum(a*ndi.gaussian_filter(rng.standard_normal(H.shape),s)*s for a,s in((1.0,1.2),(1.2,2.5),(1.4,5)))
H+=(noise*np.clip(steep*1.6,0,1)).astype(np.float32)
def look(A,x,z):
 i=x.astype(np.int32);j=z.astype(np.int32);u=x-i;v=z-j;k=j*nx+i;a,b,c,d=A[k],A[k+1],A[k+nx],A[k+nx+1]
 return a*(1-u)*(1-v)+b*u*(1-v)+c*(1-u)*v+d*u*v,(b-a)*(1-v)+(d-c)*v,(c-a)*(1-u)+(d-b)*u,k,u,v
def put(A,k,u,v,m):
 for o,w in((0,(1-u)*(1-v)),(1,u*(1-v)),(nx,(1-u)*v),(nx+1,u*v)):A+=np.bincount(k+o,m*w,len(A)).astype(np.float32)
flow=np.zeros(nx*nz,np.float32);h=(H/CELL).ravel();N=160000;t0=time.time()
BATCHES=12
for batch in range(BATCHES):
 x=rng.uniform(1,nx-3,N);z=rng.uniform(1,nz-3,N);dx=np.zeros(N);dz=np.zeros(N);speed=np.ones(N);water=np.ones(N);soil=np.zeros(N)
 for step in range(56):
  y,sx,sz,k,u,v=look(h,x,z);dx=dx*.25-sx*.75;dz=dz*.25-sz*.75;l=np.hypot(dx,dz)+1e-9;dx/=l;dz/=l;X=np.clip(x+dx,1,nx-3);Z=np.clip(z+dz,1,nz-3)
  drop=look(h,X,Z)[0]-y;room=np.maximum(-drop,.004)*speed*water*1.3;rise=drop>0
  give=np.where(rise,np.minimum(drop,soil),np.where(soil>room,(soil-room)*.28,0));take=np.where(~rise&(soil<=room),np.minimum((room-soil)*.16,np.maximum(-drop,0)*.4),0)*.10
  put(h,k,u,v,give-take);soil+=take-give;put(flow,k,u,v,water);speed=np.sqrt(np.maximum(speed*speed-drop*2.2,.02)).clip(0,3);water*=.965;x,z=X,Z
 g=h.reshape(nz,nx);h=(g*.9+ndi.gaussian_filter(g,.8)*.1).ravel().astype(np.float32) # loose soil slumps
print('drops',BATCHES*N,'in',round(time.time()-t0),'s')
E_=h.reshape(nz,nx)*CELL;flow=flow.reshape(nz,nx);change=E_-start
# ---- shader map: the detail the ground mesh is too coarse to carry
fine=E_-ndi.gaussian_filter(E_,7);fz,fx=np.gradient(ndi.gaussian_filter(fine,.6),CELL);run=np.log1p(flow);lo,hi=np.percentile(run,[55,99.6]);run=np.clip((run-lo)/(hi-lo),0,1)
print('gully slope',np.percentile(np.hypot(fx,fz),[50,90,99]).round(3),'height change m',np.percentile(change,[1,50,99]).round(2))
rgb=np.dstack([.5+fx*.8,.5+fz*.8,run]);Image.fromarray((np.clip(rgb,0,1)*255+.5).astype(np.uint8)).save(base/'app/src/main/assets/erosion.webp',quality=88,method=6)
# ---- ground grid: broad ravines and spurs, only where nothing stands
S=4;keep=Image.new('L',(int(COLS*PITCH/S)+2,int(ROWS*PITCH/S)+2),255);pen=ImageDraw.Draw(keep);px=lambda p:[((a-GX)/S,(b-GZ)/S) for a,b in p]
city,geo=load('city.json'),load('geo.json')
for w,_,line in city['roads']:pen.line(px(line),fill=0,width=max(1,round(w*2/S)))
for b in load('buildings.json'):pen.polygon(px(list(zip(b[::2],b[1::2]))),fill=0)
pen.polygon(px(geo['lake']),fill=0)
for _,shore in city['tarns']:pen.polygon(px(shore),fill=0)
pen.polygon(px(city['golf']),fill=0)
for q in city['cable'] if isinstance(city['cable'][0],list) else []:pen.ellipse([(q[0]-GX-30)/S,(q[1]-GZ-30)/S,(q[0]-GX+30)/S,(q[1]-GZ+30)/S],fill=0)
far=ndi.distance_transform_edt(np.array(keep)>0)*S;free=np.clip((far-34)/60,0,1);free=free*free*(3-2*free)
jj,ii=np.mgrid[0:ROWS+1,0:COLS+1];wx,wz=GX+ii*PITCH,GZ+jj*PITCH
broad=ndi.map_coordinates(ndi.gaussian_filter(change,1.5),[(wz-Z0)/CELL,(wx-X0)/CELL],order=1,mode='nearest');mask=ndi.map_coordinates(free,[(wz-GZ)/S,(wx-GX)/S],order=1,mode='nearest')
d=np.clip(broad*mask,-9,9);out=np.clip(np.round(d*10),-127,127).astype(np.int8)
print('grid cells moved',int((abs(out)>2).sum()),'of',out.size,'range m',out.min()/10,out.max()/10)
(src/'erosion.json').write_text(json.dumps(base64.b64encode(out.tobytes()).decode()))
for p in(base/'app/src/main/assets/erosion.webp',src/'erosion.json'):print(p.name,round(p.stat().st_size/1e3),'kB')
Image.fromarray(np.clip(128+change*12,0,255).astype(np.uint8)).save(base/'raw/erosion-change.png')
light=np.dstack(np.gradient(E_,CELL));n=1/np.sqrt(1+(light**2).sum(2));Image.fromarray((np.clip((n*.7+(-light[...,0]*.35-light[...,1]*.5)*n)*.9+.1,0,1)*255).astype(np.uint8)).save(base/'raw/erosion-relief.png')
