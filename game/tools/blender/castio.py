"""Reads and writes the figures in cast.bin as plain arrays and as Blender objects (z up, facing -y)."""
import json,os,struct
import numpy as np
HERE=os.path.dirname(os.path.abspath(__file__));ASSETS=os.path.join(HERE,'..','..','app','src','main','assets')
VERT=np.dtype([('p','<i2',3),('k','<i2'),('n','i1',4),('uv','<u2',2),('j','u1',4),('w','u1',4)])
def info():return json.load(open(os.path.join(ASSETS,'cast.json')))
def blob():return open(os.path.join(ASSETS,'cast.bin'),'rb').read()
def lod(raw,c,l):
 L=c['lods'][l];v=np.frombuffer(raw,VERT,L['v'][1],L['v'][0]).copy();i=np.frombuffer(raw,'<u2' if L['i'][2]==2 else '<u4',L['i'][1],L['i'][0]).astype(int).reshape(-1,3);return v,i
# Game space (x right, y up, -z ahead) and Blender space (z up, -y ahead).
to_blender=lambda p:np.stack([-p[...,0],p[...,2],p[...,1]],-1)
to_game=lambda p:np.stack([-p[...,0],p[...,2],p[...,1]],-1)
def scene(name,l=0,tex=True):
 import bpy
 c=next(c for c in info()['cast'] if c['name']==name);v,i=lod(blob(),c,l);p=to_blender(v['p']/16000.);me=bpy.data.meshes.new(name);me.from_pydata(p.tolist(),[],i[:,::-1].tolist() if False else i.tolist());uv=me.uv_layers.new(name='UVMap');q=v['uv'][i.reshape(-1)]/65535.;q=np.c_[q[:,0],1-q[:,1]];uv.data.foreach_set('uv',q.reshape(-1));me.update();o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o)
 for f in me.polygons:f.use_smooth=True
 if tex:
  m=bpy.data.materials.new(name);m.use_nodes=True;N=m.node_tree;b=N.nodes['Principled BSDF'];b.inputs['Roughness'].default_value=.6;t=N.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(os.path.join(ASSETS,f'cast-{name}.webp'));N.links.new(t.outputs['Color'],b.inputs['Base Color']);me.materials.append(m);at=me.attributes.new('part','INT','POINT');at.data.foreach_set('value',v['k'].astype(int))
  # Only hair is cut out by the picture's alpha.
  a=N.nodes.new('ShaderNodeAttribute');a.attribute_name='part';M=N.nodes.new('ShaderNodeMath');M.operation='MODULO';M.inputs[1].default_value=8;C=N.nodes.new('ShaderNodeMath');C.operation='COMPARE';C.inputs[1].default_value=3;C.inputs[2].default_value=.2;X=N.nodes.new('ShaderNodeMix');X.inputs['A'].default_value=1;N.links.new(a.outputs['Fac'],M.inputs[0]);N.links.new(M.outputs[0],C.inputs[0]);N.links.new(C.outputs[0],X.inputs['Factor']);N.links.new(t.outputs['Alpha'],X.inputs['B']);N.links.new(X.outputs['Result'],b.inputs['Alpha'])
 return o,c,v,i
def install(done):
 """Puts the figures into cast.bin. The space of a figure that is replaced is closed up, and everything behind it moves along."""
 I=info();raw=blob();out=bytearray();names={e['name']:(e,b) for e,b in done};cast=[]
 for c in I['cast']+[e for e,_ in done if e['name'] not in{c['name'] for c in I['cast']}]:
  if c['name'] in names:
   c,b=names[c['name']]
   for l in c['lods']:l['v'][0]+=len(out);l['i'][0]+=len(out)
   out+=b
  else:
   for l in c['lods']:
    for k,n in(('v',24*l['v'][1]),('i',l['i'][1]*l['i'][2])):a=l[k][0];l[k][0]=len(out);out+=raw[a:a+n];out+=b'\0'*(-len(out)%4)
  cast.append(c)
 for c in I['clips'].values():n=2*c['n']*(3+3*len(I['bones']));a=c['o'];c['o']=len(out);out+=raw[a:a+n];out+=b'\0'*(-len(out)%4)
 I['cast']=cast;open(f'{ASSETS}/cast.bin','wb').write(out);json.dump(I,open(f'{ASSETS}/cast.json','w'),separators=(',',':'));print('cast.bin',len(raw),'->',len(out))
