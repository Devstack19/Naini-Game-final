import bpy, os, random, sys, time
from mathutils import Vector as V, Matrix, Euler
from math import *
from random import uniform as U, choice as pick, randint as ri
random.seed(520)
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.render.engine='CYCLES'
sc.render.image_settings.file_format='PNG'
sc.render.image_settings.color_mode='RGB'
sc.render.resolution_percentage=100
sc.view_settings.view_transform='AgX'
sc.view_settings.look='AgX - Medium High Contrast'
sc.cycles.max_bounces=6
sc.cycles.diffuse_bounces=2
sc.cycles.glossy_bounces=3
sc.cycles.use_denoising=True
sc.cycles.sample_clamp_indirect=5
def gpu():
 c=bpy.context.preferences.addons['cycles'].preferences
 c.compute_device_type='OPTIX'
 c.refresh_devices()
 for d in c.devices:d.use=d.type=='OPTIX'
 if any(d.use for d in c.devices):sc.cycles.device='GPU'
gpu()
def col(s):
 return tuple((int(s[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
def mat(name,h,rough=.67,metal=0,grain=None,shine=0,img=None):
 m=bpy.data.materials.new(name);m.use_nodes=True;m.diffuse_color=col(h)
 t=m.node_tree;n=t.nodes.new;link=t.links.new
 p=t.nodes.get('Principled BSDF');p.location=(140,200)
 def setp(k,v):p.inputs[k].default_value=v
 setp('Base Color',col(h));setp('Metallic',metal);setp('Roughness',rough)
 if shine:setp('Emission Color',col(h));setp('Emission Strength',shine)
 if img:
  a=n('ShaderNodeTexImage');a.image=bpy.data.images.load(root+'/source/signs/'+img+'.png');a.location=(-400,200)
  link(a.outputs[0],p.inputs[0])
 if grain:
  other,size,bheight=grain
  coord=n('ShaderNodeTexCoord');coord.location=(-1120,100)
  def noise(scale,y):
   a=n('ShaderNodeTexNoise');a.location=(-890,y)
   a.inputs['Scale'].default_value=scale;a.inputs['Detail'].default_value=5;a.inputs['Roughness'].default_value=.69
   link(coord.outputs['Object'],a.inputs[0]);return a.outputs[0]
  a=noise(size,410)
  ramp=n('ShaderNodeValToRGB');ramp.location=(-530,370)
  for e,v,cl in zip(ramp.color_ramp.elements,(.275,.72),(h,other)):e.position=v;e.color=col(cl)
  link(a,ramp.inputs[0]);link(ramp.outputs[0],p.inputs[0])
  b=n('ShaderNodeBump');b.location=(-245,-80);b.inputs['Strength'].default_value=.58;b.inputs['Distance'].default_value=bheight
  link(noise(max(2.5,size*8),-70),b.inputs['Height']);link(b.outputs[0],p.inputs['Normal'])
 return m
black=mat('Wrought iron','222527',.42,.45)
dark=mat('Shop interior','191714')
iron=mat('Zinc','8d9397',.33,.71)
silver=mat('Mirror trim','c6c9c6',.21,.86)
gold=mat('Old brass','bd7933',.36,.58)
white=mat('Limewash','fff5dc',grain=('c6bca6',2,.009))
red=mat('Oxide sheet','a43827',.44,.35,('672325',2,.004))
green=mat('Deep mountain green','18453b',.4,.15)
glass=mat('Reflections • smoke','19303b',.125,.39)
amber=mat('Indicator','ff8212',.2,.15,shine=.18)
ruby=mat('Red lens','bc190e',.2,.14)
lit=mat('Tungsten','ffbe68',shine=4)
wall=mat('Ochre plaster','dfb369',grain=('83502f',1,.025))
blue=mat('Indigo','123677',.37,.24)
stone=mat('Limestone','b5a48b',grain=('584f47',4,.032))
con=mat('Aged cement','b3aa9c',grain=('736d61',2,.021))
wood=mat('Teak','6c3621',grain=('331f18',4,.009))
asphalt=mat('Bitumen • aggregate','414245',.81,0,('88847c',.54,.023))
paint=mat('Traffic paint','e3daba',grain=('a09d96',7,.006))
tyre=mat('Rubber','1a191c',.86,0,('3a3936',6,.005))
buspaint=mat('Porcelain enamel','f5f3e8',.32,.14,('c8c8bc',1,.002))
yellow=mat('Marigold','f8a522',.42)
boards={}
# Build individual editable assemblies, sharing materials across all geometry
def group(s):
 global C
 C=bpy.data.collections.new(s);sc.collection.children.link(C)
def obj(name,data):
 o=bpy.data.objects.new(name,data);C.objects.link(o);return o
I=Matrix.Identity(3)
def reset():
 global verts,faces,mats,ids,sm,decals,R,T
 verts=[];faces=[];mats={};ids=[];sm=[];decals=[];R=I;T=V((0,0,0))
reset()
def local(x=0,y=0,z=0,r=0):
 global R,T
 R=Matrix.Rotation(r,3,'Z');T=V((x,y,z))
def world(p):return R@V(p)+T
def poly(v,f,m,smooth=False):
 k=len(verts);verts.extend(world(a) for a in v)
 faces.extend(tuple(i+k for i in a) for a in f);ids.extend([mats.setdefault(m,len(mats))]*len(f));sm.extend([smooth]*len(f))
def finish(name,bev=0):
 if not verts:return
 me=bpy.data.meshes.new(name);me.from_pydata(verts,[],faces)
 for m in mats:me.materials.append(m)
 me.polygons.foreach_set('material_index',ids);me.polygons.foreach_set('use_smooth',sm)
 if decals:
  uv=me.uv_layers.new()
  for i in decals:
   for j,a in zip(me.polygons[i].loop_indices,[(0,0),(1,0),(1,1),(0,1)]):uv.data[j].uv=a
 me.update();o=obj(name,me)
 if bev:
  b=o.modifiers.new('Rolled edges','BEVEL');b.width=bev;b.segments=2;b.harden_normals=True;b.use_clamp_overlap=False;b.angle_limit=.66
 reset();return o
def box(x,y,z,w,d,h,m,rot=None):
 a,b,c=w/2,d/2,h/2
 v=[(-a,-b,-c),(a,-b,-c),(a,b,-c),(-a,b,-c),(-a,-b,c),(a,-b,c),(a,b,c),(-a,b,c)]
 if rot:
  M=Euler(rot).to_matrix() if type(rot)==tuple else rot
  v=[M@V(p) for p in v]
 poly([(x+i,y+j,z+k) for i,j,k in v],[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],m)
def beam(p,q,w,d,m):
 a=V(p);b=V(q);box(*((a+b)/2),w,d,(b-a).length,m,(b-a).to_track_quat('Z','Y').to_matrix())
def tube(p,q,r,m,n=10,end=None):
 a=V(p);b=V(q);M=(b-a).to_track_quat('Z','Y').to_matrix()
 u=M.col[0];v=M.col[1];ring=[u*cos(i*tau/n)+v*sin(i*tau/n) for i in range(n)]
 poly([a+j*r for j in ring]+[b+j*(end if end!=None else r) for j in ring],[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)],m,True)
 poly([a+j*r for j in ring]+[b+j*(end if end!=None else r) for j in ring],[tuple(reversed(range(n))),tuple(range(n,2*n))],m)
def rail(path,r,m,n=8):
 for a,b in zip(path,path[1:]):tube(a,b,r,m,n)
def oval(x,y,z,a,b,c,m,n=12,k=8):
 v=[(x+a*sin(i*pi/k)*cos(j*tau/n),y+b*sin(i*pi/k)*sin(j*tau/n),z+c*cos(i*pi/k)) for i in range(k+1) for j in range(n)]
 poly(v,[(i*n+j,(i+1)*n+j,(i+1)*n+(j+1)%n,i*n+(j+1)%n) for i in range(k) for j in range(n)],m,True)
def sign(key,x,y,z,w,h,ang=0):
 if key not in boards:boards[key]=mat('Paint • '+key,'eeeeee',.51,img=key)
 decals.append(len(faces))
 poly([(x+u*cos(ang),y+u*sin(ang),z+v) for u,v in [(-w/2,-h/2),(w/2,-h/2),(w/2,h/2),(-w/2,h/2)]],[(0,1,2,3)],boards[key])
def arch(x,y,z,w,h,trim,m,pane,rise=None):
 r=w/2;v=rise or r;top=z+h-v
 box(x,y,z+(h-v)/2,w,.12,h-v,pane)
 pts=[(x+r*cos(i*pi/32),y-.058,top+v*sin(i*pi/32)) for i in range(33)]
 poly(pts,[tuple(range(33))],pane)
 for s in (-1,1):
  box(x+s*(r+trim/2),y-.05,z+(h-v)/2,trim,.25,h-v,m)
  box(x+s*(r+trim/2),y-.09,top,trim*1.55,.32,.14,m)
 for i in range(17):
  a=i*pi/17+.002;b=(i+1)*pi/17-.002
  vert=[(x+(r+t)*cos(o),y+dy,top+(v+t)*sin(o)) for dy in (-.202,.05) for t,o in [(0,a),(trim,a),(trim,b),(0,b)]]
  poly(vert,[(0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)],m)
def roof(x,y,z,w,d,rise,m,detail=True):
 for s in (-1,1):
  length=hypot(w/2,rise);ang=s*atan2(rise,w/2)
  box(x+s*w/4,y,z+rise/2,length,d,.137,m,(0,ang,0))
  if detail:
   for i in range(int(d/.23)+1):
    yy=y-d/2+i*.23
    tube((x,yy,z+rise+.074),(x+s*w/2,yy,z+.074),.025,m,6)
   box(x+s*w/2,y,z-.09,.125,d,.22,black)
   for side in [-1,1]:box(x+s*w/4,y+side*d/2,z+rise/2,length,.14,.21,black,(0,ang,0))
 tube((x,y-d/2,z+rise+.094),(x,y+d/2,z+rise+.094),.103,m)
def gable(x,y,z,w,d,rise,m):
 poly([(x+a,y+b,z+c) for b in (-d/2,d/2) for a,c in [(-w/2,0),(w/2,0),(0,rise)]],[(0,1,2),(5,4,3),(0,3,4,1),(1,4,5,2),(2,5,3,0)],m)

group('01   /   Bishop Shaw • stone church')
rocks=[mat('Split fieldstone %02d'%i,h,grain=('473d38',6,.028)) for i,h in enumerate(['a99579','9d8971','79695a','ac9e85','716459','ccb99c','8b7e70','ae9273'])]
def masonry(x,y,z,w,h,g=0):
 rows=round(h/.174);ht=h/rows
 for i in range(rows):
  span=w*(1-(i+.42)/rows) if g else w
  a=x-span/2
  while a<x+span/2-.045:
   b=min(x+span/2,a+U(.19,.53))
   box((a+b)/2,y+U(-.021,.021),z+ht*(i+.5),b-a-.014,.114,ht-.014,pick(rocks),(0,U(-.03,.03),0))
   a=b
masonry(5.4,8,4.3,9,5.6);masonry(5.4,8,9.9,9,4.35,1)
masonry(-.94,8.32,4.3,3.65,11.55)
local(-2.82,10.2,0,-pi/2);masonry(0,0,4.3,3.65,11.55);local(.94,10.2,0,pi/2);masonry(0,0,4.3,3.65,11.55);local()
masonry(11,9.22,4.3,2.3,4.65)
finish('Hand-set rubble • nave, tower & aisle',.008)
mortar=mat('Shadow mortar','494137')
box(5.4,15.05,7.1,9,14,5.6,mortar);gable(5.4,15.05,9.9,9,14,4.35,mortar);roof(5.4,15,9.9,9.74,14.85,4.65,red)
box(11,15.3,6.6,2.3,12,4.7,mortar);roof(11,15,8.97,2.78,12.5,1.16,red)
box(-.94,10.2,10.05,3.65,3.65,11.6,mortar)
for z,w,h,m in [(15.55,3.79,.14,stone),(15.86,3.82,.52,white),(16.19,3.96,.19,stone),(16.34,4.12,.14,black)]:
 box(-.94,10.2,z,w,w,h,m)
for i in range(7):
 for s in [-1,1]:
  box(-.94+(i-3)*.532,10.2+s*1.92,15.87,.31,.08,.356,stone)
  box(-.94+s*1.92,10.2+(i-3)*.532,15.87,.08,.31,.356,stone)
corn=[(-.94+a*2.13,10.2+b*2.13,16.42) for a,b in [(-1,-1),(1,-1),(1,1),(-1,1)]]
tip=(-.94,10.2,21.49)
poly(corn+[tip],[(i,(i+1)%4,4) for i in range(4)],red)
for i in range(4):
 for j in range(16):
  a=V(corn[i]).lerp(V(corn[(i+1)%4]),j/16)
  tube(a,tip,.024 if j else .058,red,6,.012)
tube(tip,(-.94,10.2,22.9),.041,black);tube((-1.39,10.2,22.41),(-.49,10.2,22.41),.038,black)
for i in [-1,1]:
 for j in range(5):
  box(5.4+i*(4.28-.447*j),7.889,10.05+.43*j,.36,.26,.62,white)
 box(5.4+i*2.94,7.84,8.89,3.3,.35,.145,white)
 box(5.4+i*4.36,7.9,7.2,.29,.38,5.62,stone)
box(8.7,11.3,12.04,.85,.89,3.8,stone);box(8.7,11.3,13.92,1,1,.31,black)
finish('Bell tower • spire, ironwork & folded sheet roofs')
arch(-.94,8.14,10.83,1.66,4.07,.28,stone,wood)
for i in range(34):
 z=10.86+i*.116;w=1.64*sqrt(max(.04,1-(max(0,z-14.07)/.83)**2))
 box(-.94,8.026,z,w,.145,.078,wood,(.32,0,0))
for x,y,w,h in [(5.4,7.79,2.26,5.94),(2.24,7.79,1.06,3.52),(8.56,7.79,1.06,3.52),(-.93,8.1,1.13,3.6),(11,9,1.04,3.5)]:
 arch(x,y,4.68,w,h,w*.124+.085,white,green,w*.61)
 box(x,y-.14,4.61,w+.55,.39,.19,white)
 for i in range(-2,3):
  box(x+i*w*.19,y-.086,4.68+(h-w*.64)/2,w*.169,.052,h-w*.64,glass)
 for i in range(1,7):box(x,y-.143,4.68+(h-w*.63)*i/6,w,.068,.055,green)
 for i in range(1,8):beam((x,y-.132,4.68+h-w*.615),(x+w*.49*cos(i*pi/8),y-.132,4.68+h-w*.615+w*.59*sin(i*pi/8)),.038,.036,green)
 if w>2:
  for j in range(5):
   for k in range(7):
    a=x+(j-2)*.425;b=5.05+k*.61
    rail([(a,y-.16,b+.29),(a+.19,y-.16,b),(a,y-.16,b-.29),(a-.19,y-.16,b),(a,y-.16,b+.29)],.014,iron,5)
finish('Lime arches • fanlights and leaded glazing')
box(5.14,13,2.15,16,12,4.3,wall)
for i in range(5):
 x=-1.2+3.17*i
 arch(x,6.87,.11,2.75,3.45,.146,wall,dark,.88)
 box(x,6.705,1.388,2.68,.11,2.62,wood if i==3 else con)
 for j in range(13):box(x-1.276+j*.212,6.631,1.4,.014,.05,2.56,iron)
 box(x,6.62,2.68,2.79,.22,.095,black)
 if i==3:box(x,6.6,1.25,1.03,.1,2.41,red)
 box(x+1.58,6.696,1.84,.33,.53,3.65,wall)
 for z in [.22,2.69,3.49]:box(x+1.58,6.62,z,.49,.57,.22,wall)
box(5.14,6.78,4.084,16.1,.77,.68,white)
box(5.14,6.78,4.48,16.25,.8,.13,con)
sign('school',6.6,6.38,4.072,11.8,.62)
finish('School terrace • shuttered arcades',.006)
group('02   /   Tallital • terminal')
box(-6.4,8,2.48,11.65,2,4.96,white)
box(-12.04,4.175,2.56,.32,5.94,5.12,white)
box(-6.34,4,4.96,11.94,6.6,.32,con)
for x in [-11.91,-9.16,-6.36,-3.56,-.78]:
 box(x,5.9,2.47,.33,.39,4.94,white)
 box(x,3.52,4.66,.24,5.7,.39,white)
 box(x,3.55,4.43,.085,2.14,.046,lit)
for x in [-10.5,-7.76,-5,-2.17]:
 box(x,6.91,1.7,2.49,.23,3.25,green)
 box(x,6.755,2.04,2.325,.087,1.86,dark)
 for i in range(9):box(x-1+i*.25,6.68,2.05,.025,.04,1.8,iron)
 box(x,6.46,1.09,2.38,.55,.1,con)
box(-6.35,.665,5.11,11.98,.22,.46,green)
box(-6.35,.62,5.86,11.96,.17,1.32,black)
box(-12.16,3.89,5.87,.175,6.42,1.31,black)
sign('bank',-8.46,.52,5.88,3.79,1.28)
sign('atm',-11.46,.52,5.88,1.65,1.28)
sign('atm',-12.26,1.57,5.88,1.89,1.28,-pi/2)
sign('bank',-12.26,4.77,5.88,4.48,1.28,-pi/2)
sign('utc',-2.947,.515,5.88,5.07,1.28)
sign('logo',-6.01,.514,5.88,1.08,1.28)
sign('name',-3.42,.539,5.012,6.03,.355)
sign('utc',-6.4,6.74,3.895,10.88,1.17)
sign('info',-2.1,6.56,2.92,2.15,.33)
box(-6.4,5.73,.09,11.4,2.54,.18,con)
for i in range(16):
 box(-12+i*.751,.55,5.17,.019,.185,.045,iron)
finish('Transport office • steel cantilever & bilingual fascia',.009)

group('03   /   Kumaon hill buses')
def wheel(x,y,r,s):
 def disk(offset,w,radius,ma):tube((x+s*offset,y,r),(x+s*(offset+w),y,r),radius,ma,36)
 disk(-.167,.295,r,tyre);disk(.128,.019,r*.88,tyre);disk(.14,.025,r*.624,iron);disk(.16,.017,r*.466,black);disk(.17,.045,r*.26,iron)
 for i in range(8):
  a=tau*i/8
  for d,rad,m in [(.536,.06,black),(.34,.033,silver)]:
   u=y+cos(a)*r*d;v=r+sin(a)*r*d;tube((x+s*.161,u,v),(x+s*.19,u,v),r*rad,m,9)
def bus(x,y,angle,i):
 def origin():local(x,y,0,angle)
 origin()
 box(0,0,2.335,2.37,8.455,1.83,black)
 box(0,0,3.21,2.44,8.55,.36,buspaint)
 box(0,0,1.255,2.414,8.49,.78,buspaint)
 box(0,0,.68,1.82,8.27,.63,black)
 box(0,-4.155,.812,2.401,.19,.782,buspaint)
 box(0,-4.319,.427,2.479,.22,.182,black)
 box(0,4.167,1.65,2.4,.181,2.41,buspaint)
 finish('Coach %02d • pressed bodywork'%i,.067)
 origin()
 for s in (-1,1):
  for yy in [-2.705,2.54]:wheel(1.064*s,yy,.467,s)
  for a,b in [(-4.2,-3.229),(-2.181,2.016),(3.064,4.208)]:
   box(1.168*s,(a+b)/2,.746,.08,b-a,.574,buspaint)
   for j in range(round(b-a)):
    box(s*1.215,a+j+.04,.777,.01,.013,.47,iron)
    box(s*1.218,a+j+.19,.879,.022,.118,.037,black)
  for yy in [-2.705,2.54]:
   rail([(s*1.206,yy+.526*cos(j*pi/22),.47+.545*sin(j*pi/22)) for j in range(23)],.029,black)
   for j in range(22):
    b=yy+.526*cos(j*pi/22);a=yy+.526*cos((j+1)*pi/22);h=.47+.535*sin((j+.5)*pi/22)
    box(s*1.186,(a+b)/2,(1.047+h)/2,.046,b-a,1.047-h,buspaint)
  for z,h,m in [(1.062,.071,yellow),(1.116,.016,ruby),(1.575,.078,blue),(1.483,.028,blue),(3.025,.038,silver),(.476,.028,iron)]:
   box(1.213*s,0,z,.024,8.34,h,m)
  for j in range(8):
   yy=-3.63+j*1.035
   if j==1 and s==-1:
    box(-1.22,yy,1.69,.073,.846,2.566,black)
    for k in [-1,1]:
     box(-1.265,yy+k*.195,1.861,.034,.33,1.976,glass)
     box(-1.293,yy+k*.195,1.64,.015,.32,.049,iron)
    continue
   box(s*1.193,yy,2.348,.047,.987,1.267,glass)
   for zz in [1.736,2.949,2.659]:box(s*1.225,yy,zz,.027,1.021,.028,iron)
   box(s*1.233,yy,2.34,.044,.042,1.206,black)
   for z in [1.885,2.014]:tube((1.25*s,yy-.514,z),(1.25*s,yy+.514,z),.013,iron,6)
  sign('livery',s*1.238,.441,1.308,3.38,.284,s*pi/2)
  for k in range(4):box(s*1.23,3.61,1.19+k*.073,.021,.741,.032,black)
  for yy in [-3.94,-1.67,1.805,3.83]:box(s*1.246,yy,1.06,.041,.123,.074,amber)
  box(.588*s,-4.248,2.325,1.117,.05,1.338,glass)
  box(1.156*s,-4.23,2.346,.056,.088,1.423,buspaint)
  box(.59*s,-4.263,1.65,1.14,.064,.039,silver)
  tube((s*.81,-4.321,1.58),(s*.21,-4.354,2.19),.021,black)
  tube((s*.11,-4.36,2.17),(s*1.009,-4.36,2.27),.021,black)
  rail([(s*1.15,-4.05,2.87),(s*1.452,-4.25,2.877),(s*1.47,-4.378,2.486)],.023,black)
  box(1.467*s,-4.382,2.446,.173,.112,.358,black)
  box(s*.965,-4.265,1.38,.223,.067,.103,amber)
  box(s*.924,-4.263,.847,.453,.088,.442,black)
  box(s*.924,-4.322,.772,.327,.056,.215,silver)
  box(s*.924,-4.358,.779,.258,.031,.146,lit if i==1 else white)
  box(s*.97,4.274,.86,.245,.08,.38,ruby)
  box(s*.96,4.28,1.125,.244,.08,.124,amber)
  box(s*.914,-4.291,3.198,.117,.061,.061,ruby)
 box(0,-4.289,2.31,.041,.049,1.39,black)
 box(0,-4.264,.958,1.41,.076,.62,black)
 for j in range(8):box(0,-4.322,.683+j*.078,1.41,.038,.021,iron if i!=2 else buspaint)
 box(0,-4.347,.958,.102,.046,.53,silver)
 tube((0,-4.376,.958),(0,-4.413,.958),.118,silver,24)
 tube((0,-4.413,.958),(0,-4.425,.958),.078,black,24)
 sign('tata',0,-4.277,1.409,.654,.15)
 sign('plate'+str(i),-.52,-4.444,.441,.563,.137)
 sign(['route','route3','route2'][i-1],0,-4.309,1.754,1.006,.149)
 sign('depot',0,-4.294,3.19,1.52,.195)
 sign('board',0,-4.299,2.866,2.165,.201)
 box(0,4.29,2.29,2.17,.079,1.196,glass)
 for j in range(11):tube((-1.045,-2.01+j*.574,3.46),(1.045,-2.01+j*.574,3.46),.027,iron)
 for s in (-1,1):
  tube((s*1.045,-2.01,3.663),(s*1.045,3.73,3.663),.028,iron)
  for j in range(6):tube((s*1.045,-2.01+j*1.148,3.355),(s*1.045,-2.01+j*1.148,3.665),.026,iron)
 for j in [-.98,-.46]:tube((j,4.401,.491),(j,4.401,3.64),.034,black)
 for j in range(10):tube((-.98,4.401,.594+j*.319),(-.46,4.401,.594+j*.319),.024,black)
 finish('Coach %02d • running gear, roof carrier & routes'%i,.005)
bus(-9.78,.012,-.09,1);bus(-6.51,.752,-.049,2);bus(-3.215,1.322,.068,3)
group('04   /   Bazaar • hotels & kiosks')
cream=mat('Pale butter','ecd698',grain=('b39869',1.6,.029))
mint=mat('Mint','b4c7b6',grain=('71958b',1.7,.022))
rust=mat('Terracotta','b76240',grain=('753b30',1.1,.018))
tin=mat('Green roofing','3b7068',.49,.37,('215146',2,.003))
def window(x,y,z,w,h,m):
 box(x,y,z,w+.2,.165,h+.21,m)
 box(x,y-.102,z,w,.071,h,glass)
 for j in [-1,0,1]:box(x+j*w*.29,y-.154,z,.047,.047,h,m)
 box(x,y-.146,z+h*.235,w,.081,.051,m)
 box(x,y-.125,z-h/2-.075,w+.33,.33,.087,white)
def balcony(x,y,z,w,m):
 box(x,y,z,w,1.12,.171,con)
 for k in range(round(w*6)+1):tube((x-w/2+k*w/round(w*6),y-.53,z),(x-w/2+k*w/round(w*6),y-.53,z+1.02),.019,m,6)
 for zz in [.15,.93,1.023]:tube((x-w/2,y-.53,z+zz),(x+w/2,y-.53,z+zz),.032,m)
def block(x,y,z,w,d,fl,m,r=0):
 local(x,y,z,r);h=fl*3.09
 box(0,d/2,h/2,w,d,h,m)
 for j in range(fl):
  box(0,d/2,j*3.09+.042,w+.33,d+.33,.207,white)
  for k in range(round(w/2.05)):
   a=w*((k+.5)/round(w/2.05)-.5)
   window(a,-.045,1.56+j*3.09,1.291,1.679,wood if m==rust else green)
  if j>=1 and j%2:balcony(0,-.522,j*3.09,w,black)
  for side in [-1,1]:
   for k in range(4):
    yy=(k+.5)*d/4
    box(side*w/2,yy,j*3.09+1.63,.13,1.29,1.63,wood)
    box(side*(w/2+.09),yy,j*3.09+1.63,.061,1.103,1.509,glass)
    box(side*(w/2+.135),yy,j*3.09+1.63,.039,.058,1.509,white)
 roof(0,d/2,h,w+1.06,d+1.05,w*.159,pick([tin,red]),True);gable(0,d/2,h,w,d,w*.159,m)
 for s in [-1,1]:tube((s*(w/2-.11),-.24,0),(s*(w/2-.11),-.24,h),.064,iron)
 finish('Hill lodging • %s m'%w,.008)
block(-18.3,5.36,0,10.88,9,4,rust,.23);block(-26.26,2.72,0,6,8,4,cream,.325)
block(16.7,5.13,0,7.48,8,2,cream,-.195);block(24.94,2.58,0,9.41,9,3,mint,-.397)
block(-12.68,15,2.45,9.28,8,3,mint);block(17,15,3.7,8,8,3,white)
def shop(x,y,w,r,key,m):
 local(x,y,0,r)
 box(0,2.05,1.85,w,4.1,3.7,wall)
 box(0,-.101,1.377,w-.29,.166,2.681,dark)
 box(0,-.169,3.188,w,.332,.883,m)
 sign(key,0,-.342,3.2,w-.06,.81)
 for k in range(16):
  xx=w*((k+.5)/16-.5);ma=m if k%2 else white
  box(xx,-.718,2.614,w/16,1.33,.061,ma,(.198,0,0))
  box(xx,-1.369,2.39,w/16,.054,.193,ma)
 box(0,-.26,.133,w,.965,.253,con)
 for s in [-1,1]:
  box(s*(w/2-.136),-.14,1.46,.204,.26,2.75,wood)
  box(s*(w/2-.111),-.672,2.573,.06,1.417,.087,black,(.198,0,0))
 box(-.48,-.396,.638,w*.62,.68,.965,m)
 box(-.48,-.396,1.122,w*.65,.75,.087,wood)
 for j in range(3):
  box(.12,-.199,1.34+j*.4,w*.91,.239,.056,wood)
  for k in range(ri(9,16)):
   xx=U(-w*.37,w*.392);z=1.38+j*.4
   tube((xx,-.208,z),(xx,-.208,z+U(.189,.282)),.074,pick([green,red,amber,white,blue]),8)
 box(0,-.29,2.478,w*.74,.08,.067,lit)
 finish('Shopfront • '+key,.007)
shop(-14.67,1.535,4.61,.171,'tea',red);shop(-19.42,.535,4.92,.227,'tel',green)
shop(-24.28,-.794,4.96,.304,'hotel',rust)
shop(20.94,1.897,4.324,-.362,'tours',blue);shop(25.2,.27,4.52,-.362,'mills',green)

group('05   /   Nainital Road • public realm')
box(0,-3,-.256,180,88,.51,asphalt)
# hand-laid kerbs, tactile strips & traffic island
paver=[mat('Paver '+h,h,grain=('867565',5,.009)) for h in ['987864','aa8f7a','b79f87','847569','887568']]
def kerb(x,y,l):
 for i in range(l):
  box(x+i*.71,y,.087,.701,.277,.176,black if i%2 else white)
kerb(-39,-2.76,37);kerb(13.9,-1.97,35)
for x,y,w in [(-26.1,-1.44,24.94),(25.8,-.62,24.4)]:
 box(x,y,.047,w,2.46,.098,con)
 for i in range(72):
  for j in range(7):
   box(x-w/2+(i+.5)*w/72,y+(j-3)*.34,.116,w/72-.007,.334,.049,pick(paver))
for i in range(5):
 x=-11.54+i*3.27
 box(x,-1.62,.001,.087,6.71,.003,paint)
for y in (-10.4,-17.7):
 for i in range(17):box(-38+i*4.94,y,.002,2.52,.089,.003,paint)
for x in [-20.4,17.9]:
 for i in range(17):box(x,-20.5+i*.805,.002,3.61,.402,.004,paint)
box(4,-14,.139,14.1,1.92,.284,con)
soil=mat('Soil','463726',grain=('181715',5,.037))
box(4,-14,.289,13.79,1.65,.077,soil)
for end in [-3,11]:
 tube((end,-14,0),(end,-14,.29),.961,con,32)
 tube((end,-14,.28),(end,-14,.33),.816,soil,32)
for j in [-1,1]:
 for i in range(22):
  box(-2.66+i*.637,-14+j*.92,.183,.629,.19,.358,white if i%2 else black)
 for k in range(10):
  a=j*pi/2+k*pi/10;b=a+pi/10
  beam((4-7*j+.92*cos(a),-14+.92*sin(a),.195),(4-7*j+.92*cos(b),-14+.92*sin(b),.195),.18,.18,con)
for x in [-17,-14.1,14.11,17.1,20.1]:
 y=-2.44 if x<0 else -1.67
 tube((x,y,0),(x,y,.85),.108,green,10,.078)
 tube((x,y,.65),(x,y,.7),.093,yellow)
 oval(x,y,.842,.095,.095,.091,black)
for i in range(4):
 x=-17.5+i*10.21
 tube((x,-6.34,.001),(x,-6.34,.005),.392,black,40)
 tube((x,-6.34,.005),(x,-6.34,.008),.363,iron,40)
 for j in range(-6,7):box(x+j*.048,-6.34,.01,.024,.648*sqrt(1-(j/7)**2),.004,black)
finish('Zebra crossings, promenade & planted divider')
# weathering
crack=mat('Tar seams','323233',.83)
for i in range(62):
 x=U(-25,25);y=U(-21,-3);a=U(0,tau)
 for j in range(ri(4,24)):
  a+=U(-.79,.79);d=U(.07,.29);u=x+d*cos(a);v=y+d*sin(a)
  beam((x,y,.001),(u,v,.001),U(.005,.022),.004,crack)
  x,y=u,v
for i in range(1550):
 x=U(-24,25);y=pick([U(-3.4,-2.38),U(-5,2),U(-20,-3),U(-15.4,-12.65)])
 box(x,y,.003,U(.008,.063),U(.009,.042),U(.003,.023),pick([con,stone,wood,iron,wall]),(U(0,.4),.13,U(0,tau)))
finish('Street wear • patching, grit & leaf litter')
# Older utility lines and a lighting mast
for x,y,h in [(-19,-1.84,10.53),(14.48,2.8,10.2),(26.31,-5,11.2)]:
 tube((x,y,0),(x,y,h),.154,wood,12,.095)
 tube((x,y,0),(x,y,1.56),.185,white)
 for z in [h-.32,h-1.46]:
  box(x,y,z,.088,1.8,.116,black)
  for k in [-1,0,1]:
   tube((x,y+k*.77,z),(x,y+k*.77,z+.23),.064,iron)
   for j in range(3):tube((x,y+k*.77,z+.076+j*.061),(x,y+k*.77,z+.113+j*.061),.102,green)
 box(x,y-.18,2.44,.44,.24,.71,iron)
for i in range(6):
 a=-19;b=14.48;h=10.435-1.14*(i//3);sag=U(1.1,2.23)
 rail([(a+t*(b-a),-1.84+4.64*t+(i%3-1)*.77,h-.33*t-4*t*(1-t)*sag) for t in [k/32 for k in range(33)]],.011 if i%3 else .02,black,6)
for x,y in [(-18.2,-2.35),(17.5,-1.35)]:
 tube((x,y,0),(x,y,11.76),.119,iron,16,.059)
 for a in range(5):
  b=tau*a/5;u=x+cos(b)*.62;v=y+sin(b)*.62
  tube((x,y,11.44),(u,v,11.44),.052,black)
  box(u,v,11.44,.432,.339,.202,black,(0,.42,b));box(u,v,11.36,.393,.326,.069,white,(0,.42,b))
finish('Service drops, insulators & floodlights')
group('06   /   Hillside • Kumaon')
# Terrain and background roofs
forest=mat('Hillside scrub','293f35',grain=('78824b',.52,.233))
distant=mat('Far contours','577384',grain=('98a6a3',.16,.31))
def height(x,y):
 return 1.7+.36*(y-19)+2.4*sin(x*.105+y*.054)+1.4*cos(x*.184-y*.145)+.93*cos(x*.34+y*.317)+.08*abs(x)
for j in range(2):
 v=[];f=[]
 for k in range(72):
  for l in range(141):
   x=(l-70)*(4.35 if j else 2.25);y=18+1.47*k+100*j
   z=height(x,y) if not j else -20+1.01*(y-118)+13*sin(x*.058+.85)+3*sin(x*.17)
   v.append((x,y,(z+U(-.6,.6)) if k else -11))
   if k*l:
    a=k*141+l;f.append((a-142,a-141,a,a-1))
 poly(v,f,[forest,distant][j],True)
finish('Two ridgelines')
for i in range(116):
 x=U(-81,106);y=U(26,90);z=height(x,y)-3.75
 w=U(4.6,10);h=U(5,10);m=pick([cream,mint,white,rust,white,wall])
 local(x,y,z,U(-.58,.58))
 box(0,0,h/2,w,6.89,h,m)
 for j in range(2):
  for k in range(4):box((k-1.5)*w*.24,-3.467,h-1.46-j*2.578,1.146,.09,1.442,glass)
  box(0,-3.5,h-2.61-j*2.578,w+.37,.85,.17,white)
 gable(0,0,h,w,6.89,1.5,m);roof(0,0,h,w+.76,7.72,1.61,pick([red,tin,iron]),False)
 if ri(0,1):tube((1,0,h+1),(1,0,h+2.44),.69,black)
finish('Terraced hillside • verandahs and cisterns')
# Layered foliage. Every tree is a mesh instance with branchlets and individually tilted leaves
bark=mat('Himalayan oak • bark','443325',grain=('7b684d',5,.027))
leaves=[mat('Canopy '+h,h,.79) for h in ['283d20','415425','586930','708238','9a9d46','314c31','3b582b','a6ae50']]
def tuft(p,r,m,count):
 for j in range(count):
  a=U(0,tau);b=U(-1,1);t=U(.12,1)**.333*r
  q=p+V((cos(a)*sqrt(1-b*b)*t,sin(a)*sqrt(1-b*b)*t,b*t*.64))
  d=U(0,tau);s=r*U(.065,.18);A=V((cos(d),sin(d),U(-.8,.8)))*s;B=V((-sin(d),cos(d),U(-.75,.7)))*s*.564
  poly([q-A,q+B,q+A,q-B,q+V((0,0,.054*s))],[(0,1,4),(1,2,4),(2,3,4),(3,0,4)],pick([m,m,m,pick(leaves)]))
def oak(id,detail=True):
 rail([(0,0,-.6),(.14,.1,1.87),(-.1,.055,3.89),(.08,.15,5.7)],.248,bark)
 for j in range(16):
  a=j*2.399;h=U(1.9,4.42)*(1-j*.035);z=3.19+j*.175
  p=V((0,.08,z));q=V((cos(a)*h,sin(a)*h,z+U(2.51,4.12)+j*.13))
  b=p.lerp(q,.485)+V((.22,-.19,-.382))
  oval(*b,.113,.113,.114,bark,8,5)
  tube(p,b,.166,bark,8,.107);tube(b,q,.102,bark,7,.043)
  m=pick(leaves[:4]+leaves[5:7])
  for k in range(7 if detail else 4):
   aa=U(0,tau);end=q+V((cos(aa)*U(.4,1.38),sin(aa)*U(.4,1.38),U(-.42,1.65)))
   tube(b.lerp(q,U(.35,.97)),end,.043,bark,6,.014)
   rad=U(.67,1.23)
   for u in range(3):
    b1=end+V((U(-.56,.56),U(-.56,.56),U(-.33,.48)))*rad
    tube(end,b1,.018,bark,5,.004)
    tuft(b1,rad*.41,m,27 if detail else 9)
   tuft(end,rad,m,204 if detail else 64)
 return finish('Oak • %02d'%id)
trees=[oak(i,i<3) for i in range(6)]
def place(o,x,y,z,s):
 o.location=(x,y,z);o.rotation_euler.z=U(0,tau);o.scale=(s,s,s*U(1,1.32))
for o,p in zip(trees,[(12.84,6.55,0,1.34),(-14,10,0,1.27),(21,10,0,1.21),(-5.3,19,0,.86),(6,22,1.2,.88),(28,16,0,1.13)]):place(o,*p)
for i in range(328):
 x=U(-72,100);y=U(21,111)
 o=obj('Oak stand',pick(trees[3:]).data);place(o,x,y,height(x,y)-1,U(.37,.865))
for j in range(80):
 x=U(-3.02,11.11);y=U(-14.58,-13.45)
 tuft(V((x,y,.515)),U(.21,.43),pick(leaves),48)
 for k in range(3):oval(x+U(-.12,.12),y+U(-.12,.12),U(.62,.807),.044,.044,.039,pick([amber,yellow,ruby]),6,4)
for j in range(41):
 x=U(-1.1,12.3);p=V((x,6.41,4.43))
 for k in range(ri(1,6)):tuft(p+V((.041*k,-.1,-.114*k)),.184,pick(leaves[:4]),26)
finish('Marigolds • terrace ivy')


group('07   /   Road users & passengers')
azure=mat('Lake blue','1a6594',.235,.42)
cab=mat('Ivory taxi','e5e4dc',.263,.29)
def taxi(x,y,a,m):
 local(x,y,0,a)
 box(0,0,.684,1.72,4.077,.646,m)
 box(0,.35,1.097,1.575,2.84,.636,black)
 box(0,.418,1.635,1.584,2.362,.157,m)
 box(0,-1.592,.925,1.658,.905,.155,m)
 box(0,-2.01,.465,1.72,.236,.227,m)
 box(0,1.911,.918,1.661,.256,1.18,m)
 finish('Hill taxi • coachwork',.074)
 local(x,y,0,a)
 box(0,-.99,1.297,1.516,.072,.913,glass,(-.694,0,0))
 box(0,1.738,1.325,1.488,.07,.75,glass,(.437,0,0))
 for s in [-1,1]:
  for j in [-1.287,1.331]:wheel(s*.735,j,.337,s)
  box(.811*s,-.274,1.301,.071,.948,.526,glass)
  box(.811*s,.707,1.301,.071,.919,.526,glass)
  box(.811*s,1.389,1.301,.071,.355,.526,glass)
  for j in [-1.097,-.257,.715,1.389]:
   if j< -1:box(.802*s,j,1.162,.074,.491,.285,glass)
   box(.856*s,j+.257,1.298,.042,.073,.583,black)
  beam((.824*s,-1.296,.986),(.795*s,-.702,1.607),.068,.095,m)
  beam((.824*s,1.894,.983),(.795*s,1.574,1.607),.077,.096,m)
  box(.861*s,.06,.777,.025,3.846,.07,black)
  for j in [.028,.966]:
   box(.873*s,j,.936,.029,.181,.05,black)
   box(.882*s,j+.136,.698,.013,.013,.552,iron)
  oval(.948*s,-.952,1.129,.149,.091,.084,m)
  box(.569*s,-2.038,.848,.479,.085,.194,silver)
  box(.75*s,-2.075,.848,.104,.036,.186,amber)
  box(.701*s,2.039,.956,.226,.052,.352,ruby)
  box(.646*s,.459,1.8,.053,2.179,.05,black)
  for j in [-.472,1.4]:box(.646*s,j,1.731,.053,.055,.18,black)
 for j in range(6):box(0,-2.051,.668+j*.052,.682,.049,.032,black)
 box(0,-2.14,.482,.963,.063,.146,black)
 sign('plate3',0,-2.181,.484,.477,.12)
 if m==cab:
  box(0,-.274,1.833,.479,.151,.198,yellow);sign('taxi',0,-.36,1.834,.417,.169)
 finish('Taxi • glazing, grille & roof rails',.009)
taxi(2.456,3.49,-.463,azure);taxi(10.87,3.44,.137,cab);taxi(15.1,-7.74,-1.724,cab)
def scoot(x,y,a,m):
 local(x,y,.0,a)
 for j in [-.627,.553]:
  tube((-.085,j,.259),(.085,j,.259),.259,tyre,24)
  tube((-.09,j,.259),(.09,j,.259),.164,iron,22)
  tube((-.101,j,.259),(.101,j,.259),.075,black,16)
 box(0,.062,.279,.387,1.068,.094,black)
 oval(0,.414,.547,.29,.51,.278,m,18,12);oval(0,.276,.799,.273,.546,.092,tyre)
 oval(0,-.573,.45,.124,.291,.123,m)
 oval(0,-.432,.711,.263,.133,.379,m)
 tube((0,-.51,.41),(0,-.342,1.091),.067,iron)
 tube((-.403,-.342,1.073),(.403,-.342,1.073),.032,black)
 oval(0,-.383,1.077,.26,.147,.118,m)
 oval(0,-.492,1.077,.137,.072,.087,silver)
 box(0,.868,.632,.304,.051,.106,ruby)
 box(0,.906,.489,.264,.035,.117,white)
 for s in [-1,1]:
  tube((s*.21,-.361,1.074),(s*.332,-.411,1.299),.012,iron)
  oval(s*.332,-.411,1.305,.079,.035,.054,black)
  tube((s*.088,-.636,.269),(s*.088,-.429,.692),.027,iron)
  tube((s*.093,.25,.32),(s*.115,.393,.01),.019,iron)
 finish('Scooter')
for j,x in enumerate([-16.85,-15.86,-14.88,-13.89,5.42,6.42,7.46,8.49,13.25]):
 scoot(x,-3.812+U(-.16,.07) if x<0 else 4+U(-.23,.14),U(-.29,.063)+pi,pick([cab,ruby,azure,iron,black]))
# Trussed baggage on the Ranikhet road
canvas=mat('Weathered canvas','837d65',grain=('434340',4,.005))
for x,y,r in [(-9.78,.012,-.09),(-3.215,1.322,.068)]:
 local(x,y,0,r)
 for j in range(4):
  yy=-.882+j*.993
  oval(.28,yy,3.682,.644,.641,U(.256,.463),pick([canvas,wood,blue,canvas]),18,10)
  rail([(-1.044,yy,3.66),(-.41,yy,4.067),(.87,yy,4.067),(1.044,yy,3.66)],.019,black)
 finish('Canvas luggage & tiedowns')
# Local figures, woollen caps, shawls and luggage
coats=[mat('Wool '+h,h,.85) for h in ['c76320','b92e41','155866','434652','e5cd9f','292634','376599','87405c','585632','704435','eb9e2c']]
skin=[mat('Skin '+h,h,.72) for h in ['ae6d4b','7e492e','b77c56','92533a']]
hair=mat('Hair','211b19',.52)
def person(x,y,angle,stride=0,bag=False,z=0):
 local(x,y,z,angle)
 sk=pick(skin);coat=pick(coats);jean=pick([coats[3],coats[5],black,coats[8],blue]);hat=pick(coats)
 def limb(p,q,a,b,m):
  tube(p,q,a,m,12,b);oval(*q,b,b,b,m)
 for s in [-1,1]:
  t=stride*s
  p=(s*.106,.02,.879);q=(s*.121,t*.57-.061,.507);e=(s*.124,t,.112+max(0,t)*.236)
  limb(p,q,.101,.084,jean);limb(q,e,.081,.065,jean)
  oval(e[0],e[1]-.049,e[2]-.042,.085,.149,.064,tyre)
  oval(e[0],e[1]-.054,e[2]-.088,.085,.15,.023,con)
  a=(s*.194,0,1.371);b=(s*.266,.038-t*.475,1.112);c=(s*.278,-.106-t*.85,.891+abs(t)*.19)
  if not stride and s==1 and not bag:c=(.116,-.234,1.194)
  oval(*a,.093,.109,.102,coat);limb(a,b,.091,.074,coat);limb(b,c,.077,.055,coat)
  oval(c[0],c[1],c[2]-.052,.047,.054,.094,sk)
 tube((0,0,.864),(0,0,1.389),.202,coat,16,.226)
 tube((0,0,.819),(0,0,.873),.203,coat,16,.205)
 tube((0,-.214,.857),(0,-.228,1.43),.009,black)
 for ss in [-1,1]:beam((ss*.128,-.158,.92),(ss*.159,-.149,1.012),.018,.012,jean)
 oval(0,0,1.346,.245,.198,.129,coat)
 tube((0,0,1.414),(0,0,1.574),.075,sk)
 oval(0,-.02,1.621,.112,.119,.153,sk,16,10)
 oval(0,.018,1.679,.124,.142,.121,hair)
 oval(0,.065,1.626,.117,.082,.124,hair)
 oval(0,-.14,1.603,.023,.036,.032,sk)
 for side in [-1,1]:
  oval(side*.109,-.009,1.608,.023,.026,.045,sk)
  oval(side*.046,-.135,1.636,.014,.011,.009,hair)
 tube((-.026,-.133,1.563),(.026,-.133,1.563),.005,wood)
 for ss in [-1,1]:tube((ss*.026,-.137,1.662),(ss*.071,-.125,1.66),.006,hair)
 if ri(0,1):
  oval(0,-.003,1.728,.133,.149,.097,hat)
  tube((0,0,1.677),(0,0,1.734),.146,hat,16)
 if ri(0,1):
  oval(0,-.014,1.443,.179,.185,.062,hat)
  box(.088,-.21,1.238,.107,.044,.408,hat,(0,.123,0))
 if bag:
  oval(0,.219,1.148,.203,.161,.284,jean)
  oval(0,.329,1.068,.166,.085,.134,coat)
  for s in [-1,1]:rail([(s*.146,.207,1.294),(s*.149,0,1.474),(s*.164,-.168,1.327),(s*.196,-.103,1.031)],.025,jean)
  box(.375,-.042,.335,.317,.464,.602,hat)
  for j in [-.158,.077]:
   tube((.343,j,.632),(.343,j,.823),.015,iron)
   for a in [.266,.48]:oval(a,j,.044,.027,.048,.048,black)
  tube((.343,-.158,.823),(.343,.077,.823),.018,black)
 o=finish('Traveller');o.scale.z=U(.91,1.045);o.location.z=z*(1-o.scale.z)
for p in [(-12.66,-2.22,2.48,.115),(-11.74,-.94,-2.47),(-13.84,-1.81,-2.2,0,False,.14),(-15.26,-1.169,2.73,0,False,.14),(-7.91,-5.14,1.07,0,True),(-7.22,-5.54,-2.07),(-5.08,-3.75,2.89,0,True),(-4.994,-2.38,.4),(-1.436,-3.19,.59,.23),(2.25,-2.45,1.96,.174),(3.38,-1.88,1.95,.19),(6.12,1.622,.91,0,True),(6.97,1.23,-1.78),(12.6,.44,-.45,.185),(15.989,1.6,1.41),(16.7,1.68,2.9),(-19.87,-1.545,-.8,0,False,.14),(-21.22,-5.49,.2,.22),(19.59,-4.78,-.79,.16)]:person(*p)


group('08   /   Street details & atmosphere')
block(-32.18,1.91,0,6.57,9.2,3,white,.05)
block(-38.92,3.42,0,7.62,9.2,4,rust,-.17)
# nearby street beyond frame for broken shadows and glazing reflections
for i in range(8):
 x=-43+i*7.8
 ob=obj('Trees along approach',trees[i%3].data);place(ob,x,-25.81 if i<=4 else -44,-.25,U(1.07,1.49))
for j in range(5):
 ob=obj('Oak avenue',trees[j%3].data);place(ob,-29.14,-5-j*4.8,-.19,U(.87,1.11))
for x,y,r in [(-9.78,.012,-.09),(-6.51,.752,-.049),(-3.215,1.322,.068)]:
 local(x,y,r=r)
 for s in [-1,1]:
  box(1.136*s,-4.255,1.564,.047,.044,.056,silver)
  box(1.143*s,-4.255,1.147,.047,.044,.056,silver)
  for h in [1.255,1.318]:
   box(.449*s,-4.292,h,.356,.029,.023,black)
  tube((s*.977,-4.326,.435),(s*.977,-4.33,.59),.035,iron)
  oval(.818*s,-4.291,1.794,.061,.015,.079,white)
 if x< -9:
  for a in range(3):
   u=lambda i:(.025+.206*sin(i*tau/3),-4.46,.997+.206*cos(i*tau/3))
   beam(u(a),u(a+1),.048,.039,ruby)
  for s in [-1,1]:
   tube((s*.051,-4.31,1.135),(s*.051,-4.44,1.135),.021,black)
 if x> -4:
  box(0,-4.33,.98,1.328,.02,.45,iron)
  for i in range(6):box(0,-4.347,.792+i*.073,1.307,.026,.03,black)
 finish('Coach • badges and vents')
# street stall outfitting
local(-14.67,1.535,0,.171)
for j in range(9):
 x=-1.6+.282*j
 tube((x,-.465,1.168),(x,-.465,1.447),.112,pick([amber,red,wall,cream]),14)
 tube((x,-.465,1.449),(x,-.465,1.484),.117,silver,14)
for u in [1.34,1.99]:
 tube((u,-.92,.152),(u,-.92,.694),.164,wood,10,.119)
 tube((u,-.92,.68),(u,-.92,.739),.204,wood,12)
tube((-.36,-.619,1.122),(-.36,-.619,1.745),.143,iron,16)
tube((-.36,-.619,1.745),(-.36,-.619,1.832),.156,silver,16,.046)
tube((-.36,-.619,1.325),(-.36,-.851,1.293),.027,black)
finish('Chai shop • counter')
# Promenade barrier with hanging chains
for i in range(7):
 x=-13.86-i*1.692;y=-16.9
 tube((x,y,0),(x,y,.723),.163,stone,8,.111)
 tube((x,y,.724),(x,y,.809),.149,white,8)
 oval(x,y,.868,.088,.088,.093,black)
 if i:
  rail([(x+1.692*j/16,y,.723-.219*sin(pi*j/16)) for j in range(17)],.023,black)
finish('Pedestrian edge')
mist=bpy.data.materials.new('Mountain air');mist.use_nodes=True
n=mist.node_tree.nodes;n.remove(n.get('Principled BSDF'))
fog=n.new('ShaderNodeVolumeScatter');fog.inputs['Density'].default_value=.0026;fog.inputs['Color'].default_value=(.636,.781,.93,1);fog.inputs['Anisotropy'].default_value=.31
mist.node_tree.links.new(fog.outputs[0],n.get('Material Output').inputs['Volume'])
box(0,65,44,360,252,105,mist)
air=finish('Thin mountain haze');air.display_type='WIRE';air.hide_set(True)



