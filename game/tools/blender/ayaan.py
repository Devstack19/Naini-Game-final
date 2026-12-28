"""Ayaan Rawat, twenty-three: a strong young man with a wolf cut. His body is modelled as muscles that flow into each other, his shirt lies
over them, and every lock of his hair is laid by hand-set rules. Head, hands and shoes start from the cast's own parts.
Run with Blender's Python: python tools/blender/ayaan.py [names]. Replaces hero, hero_coat and hero_vest in cast.bin and cast.json and
writes their pictures; blender/ayaan.blend keeps them editable. The other figures are read, never changed."""
import json,math,os,sys
import numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import arjun as A,castio
from castio import ASSETS,VERT
from PIL import Image
from scipy import ndimage as ndi
from arjun import Piece,ss,lin,srgb,LUM,IX,BONES,CAST,SKIN,UPPER,LOWER,HAIR,SHOE,EYE,OVER,smooth_normals,single,noise2
from skimage.measure import marching_cubes
WORK=os.environ.get('AYAAN_WORK',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','raw','out','ayaan'))
# ---- skeleton: 1.83 m, broad shoulders. The first hero's own figure is kept in the work folder, because this one takes its name.
BASE='rohan';S0=np.array(CAST[BASE]['joints']);J=S0*.992;J[:,0]=(J[:,0]-J[[IX[b[:-1]+('r' if b.endswith('l') else 'l')] if b[-2:] in('_l','_r') else i for i,b in enumerate(BONES)],0])/2
for s,k in(('l',-1),('r',1)):
 for b in BONES[IX['clavicle_'+s]+1:][:19]:J[IX[b],0]+=k*.024
EYE_=np.array(CAST[BASE]['eye'])*.992
A.J,A.EYE_=J,EYE_;A.J0[BASE]=S0
Y=lambda b:J[IX[b],1]
def fields(p):
 """A young face: firm jaw with a clean angle, high cheekbones over a slight hollow, straight nose, fuller lips, open eyes, strong neck."""
 e=EYE_;d=np.zeros_like(p);x=p[:,0];y=p[:,1]-e[1];z=p[:,2]-e[2];sx=np.sign(x);ax=np.abs(x);front=ss(.075,.02,z)
 g=lambda cx,cy,cz,rx,ry,rz:np.exp(-((ax-cx)/rx)**2-((y-cy)/ry)**2-((z-cz)/rz)**2)
 d[:,0]+=sx*(.0098*g(.054,-.090,.045,.022,.018,.038)+.0040*g(.057,-.028,.018,.018,.014,.03)-.0042*g(.045,-.062,.004,.020,.018,.03)-.0050*g(.080,-.020,.085,.02,.05,.04)-.0018*g(.013,-.040,-.01,.010,.016,.03)+.0010*g(.022,-.078,-.01,.010,.008,.02))
 d[:,1]+=-.0040*g(0,-.118,.0,.026,.018,.04)+.0020*g(.052,-.088,.045,.022,.014,.03)+.0014*g(.030,.014,-.012,.022,.010,.02)*front+.0010*g(.046,.001,-.004,.010,.006,.02)
 d[:,2]+=-(.0062*g(0,-.112,-.002,.026,.016,.03)+.0030*g(.024,.018,-.012,.024,.010,.02)+.0030*g(0,-.004,-.02,.008,.018,.03)+.0018*g(0,-.040,-.03,.010,.010,.03)+.0030*g(.050,-.026,.0,.016,.012,.03)+.0014*g(0,-.074,-.02,.020,.010,.02)-.0020*g(.042,-.060,.0,.016,.014,.03))
 # The neck of someone who trains: wider below the jaw, widest where it runs into the shoulders.
 c=EYE_[2]+.088;k=ss(-.105,-.165,y)*.10*ss(-.04,.05,z);d[:,0]+=x*k;d[:,2]+=(p[:,2]-c)*k*.8
 return d
A.fields=fields
# ---- the body: distances to muscles, joined softly
def smin(a,b,k):h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
def ell(P,c,r,axis=None,up=None):
 q=P-np.asarray(c)
 if axis is not None:
  a=np.asarray(axis,float);a/=np.linalg.norm(a);u=np.asarray(up,float);u=u-a*(u@a);u/=np.linalg.norm(u);v=np.cross(a,u);q=np.stack([q@u,q@a,q@v],-1)
 r=np.asarray(r);k0=np.linalg.norm(q/r,axis=-1);k1=np.linalg.norm(q/(r*r),axis=-1);return k0*(k0-1)/np.maximum(k1,1e-6)
def cone(P,a,b,ra,rb):a,b=np.asarray(a),np.asarray(b);d=b-a;t=np.clip(((P-a)@d)/(d@d),0,1);return np.linalg.norm(P-a-t[...,None]*d,axis=-1)-(ra+(rb-ra)*t)
H=.005;LO=np.array((-.64,.86,-.34));N=(257,170,114)
def body():
 g=[LO[i]+H*np.arange(N[i]) for i in range(3)];X=np.stack(np.meshgrid(*g,indexing='ij'),-1).astype('f4');P=X.copy();P[...,0]=np.abs(P[...,0])
 y3,yc,yn,yh=Y('spine_03'),Y('clavicle_r'),Y('neck_01'),Y('pelvis');a,b,c=(J[IX[k+'_r']] for k in('upperarm','lowerarm','hand'))
 f=ell(P,(0,y3+.095,.008),(.148,.215,.116));u=lambda q,k=.03:smin(f,q,k)
 f=u(ell(P,(0,y3-.135,-.002),(.138,.20,.096)),.06);f=u(ell(P,(0,yh-.02,.008),(.152,.13,.108)),.07)
 f=u(ell(P,(.104,y3+.050,.036),(.048,.165,.058),(.30,1,.02),(1,0,0)),.055) # lats, wider towards the armpit
 f=u(ell(P,(.088,y3+.165,.080),(.078,.088,.036),(.25,1,-.1),(1,0,0)),.03) # shoulder blades
 f=u(cone(P,(.020,yn+.010,.010),(.175,yc-.010,.002),.043,.038),.032) # trapezius
 f=u(cone(P,(0,yc-.02,-.002),(0,yn+.10,-.030),.072,.069),.03)
 pec=ell(P,(.084,y3+.158,-.074),(.106,.066,.034),(-.12,1,.20),(1,0,0));f=u(pec,.026)
 d=(b-a)/np.linalg.norm(b-a);w=c-b;L1=np.linalg.norm(w);w=w/L1;L0=np.linalg.norm(b-a);bic=w-d*(w@d);bic/=np.linalg.norm(bic);out=np.cross(d,bic);out*=np.sign(out[0]+out[1])
 for i,(yy,r) in enumerate(((.028,.030),(-.038,.030),(-.106,.031))):f=u(ell(P,(.034,y3+yy,-.088+.004*i),(.031,r,.017)),.012) # the stomach
 f=u(ell(P,(.112,y3-.115,-.030),(.030,.085,.060),(-.22,1,0),(1,0,0)),.03)
 arm=cone(P,a,b,.044,.037);v=lambda q,k=.016:smin(arm,q,k)
 arm=v(ell(P,a+d*.052+out*.008,(.055,.090,.059),d,out),.02) # deltoid
 arm=v(ell(P,a+d*.052+bic*.022+out*.004,(.046,.080,.046),d,bic),.014)
 arm=v(ell(P,a+d*.58*L0+bic*.023,(.036,.084,.039),d,bic));arm=v(ell(P,a+d*.50*L0-bic*.022+out*.010,(.037,.096,.037),d,bic));arm=v(ell(P,a+d*.46*L0-bic*.020-out*.016,(.034,.090,.034),d,bic))
 arm=v(ell(P,b,(.039,.040,.039),d,bic));n=np.cross(w,d);n/=np.linalg.norm(n)
 arm=v(cone(P,b,c,.037,.0265));up=np.cross(n,w)
 arm=v(ell(P,b+w*.27*L1+n*.013+up*.006,(.034,.092,.037),w,n));arm=v(ell(P,b+w*.24*L1-n*.014-up*.004,(.034,.090,.037),w,n));arm=v(ell(P,b+w*.10*L1+out*.014,(.027,.075,.027),w,n))
 f=smin(f,arm,.026);return f
def surface(f,level=0):
 v,t,_,_=marching_cubes(f,level);v=v*H+LO;return v,t[:,::-1]
def grad(f,p,h=1.):
 q=((p-LO)/H).T;g=np.stack([ndi.map_coordinates(f,q+np.eye(3)[i][:,None]*h,order=1)-ndi.map_coordinates(f,q-np.eye(3)[i][:,None]*h,order=1) for i in range(3)],-1);return g/np.maximum(np.linalg.norm(g,axis=1,keepdims=True),1e-9)
at_=lambda f,p:ndi.map_coordinates(f,((p-LO)/H).T,order=1)
def arm_t(p):
 """How far along the arm a point lies: 0 at the shoulder, 1 at the elbow, 2 at the wrist. Which arm: -1 left, 1 right."""
 sg=np.where(p[:,0]<0,-1,1);q=p*np.array((1,1,1.));q[:,0]=np.abs(q[:,0]);a,b,c=(J[IX[k+'_r']] for k in('upperarm','lowerarm','hand'));t0=((q-a)@(b-a))/((b-a)@(b-a));t1=((q-b)@(c-b))/((c-b)@(c-b));d0=np.linalg.norm(q-a-np.clip(t0,-.4,1)[:,None]*(b-a),axis=1);d1=np.linalg.norm(q-b-np.clip(t1,0,1.2)[:,None]*(c-b),axis=1);t=np.where(d1<d0,1+t1,np.minimum(t0,1));t=np.where((q[:,0]<.200)&(q[:,1]<Y('spine_03')+.150),-.5,t);return t,np.minimum(d0,d1),sg
def raw_weights(p):
 """Weights for a point on the body, by where it lies."""
 t,d,sg=arm_t(p);y=p[:,1];W=np.zeros((len(p),len(BONES)));q=np.abs(p[:,0]);a=J[IX['upperarm_r']]
 k=ss(a[0]-.085,a[0]+.020,q+.35*np.clip(a[1]-y,-.05,.10)*(t<.5))*ss(-.35,.12,t);k=np.where(t>.45,1,k) # arm against trunk
 lv=[('pelvis',Y('pelvis')-.02),('spine_01',Y('spine_01')),('spine_02',Y('spine_02')),('spine_03',Y('spine_03')+.05),('spine_03',Y('clavicle_r'))];T=np.zeros_like(W)
 for (b0,y0),(b1,y1) in zip(lv[:-1],lv[1:]):m=(y>=y0)&(y<y1);h=((y-y0)/(y1-y0))[m];T[m,IX[b0]]+=1-h;T[m,IX[b1]]+=h
 T[y<lv[0][1],IX['pelvis']]=1;T[y>=lv[-1][1],IX['spine_03']]=1
 nk=ss(Y('neck_01')-.055,Y('neck_01')+.03,y)*ss(.10,.05,q);T*=(1-nk)[:,None];T[:,IX['neck_01']]+=nk
 cl=ss(.03,.13,q)*ss(Y('clavicle_r')-.13,Y('clavicle_r')-.01,y)*.65*(1-nk)
 for s,g in(('l',-1),('r',1)):
  m=sg==g;T[m,IX['clavicle_'+s]]+=cl[m];e=ss(.80,1.20,t);h=ss(1.84,2.06,t);W[m,IX['upperarm_'+s]]=((1-e)*k)[m];W[m,IX['lowerarm_'+s]]=(e*(1-h)*k)[m];W[m,IX['hand_'+s]]=(e*h*k)[m]
 T/=T.sum(1,keepdims=True);W+=T*(1-k)[:,None];return W
GRID=None
def skinned(p):
 """The same weights, softened through the body, so that shoulders and elbows bend without a crease. Every layer of cloth reads one field."""
 global GRID
 if GRID is None:
  f=solid()[::2,::2,::2];g=[LO[i]+2*H*np.arange(f.shape[i]) for i in range(3)];X=np.stack(np.meshgrid(*g,indexing='ij'),-1).reshape(-1,3);m=(f<.035).reshape(-1);W=np.zeros((len(X),len(BONES)),'f4');W[m]=raw_weights(X[m]);M=ndi.gaussian_filter(m.reshape(f.shape).astype('f4'),3.6);use=np.nonzero(W.any(0))[0];GRID=(use,[ndi.gaussian_filter(W[:,b].reshape(f.shape),3.6)/np.maximum(M,1e-4) for b in use])
 use,Q=GRID;W=np.zeros((len(p),len(BONES)));q=((p-LO)/(2*H)).T
 for b,a in zip(use,Q):W[:,b]=ndi.map_coordinates(a,q,order=1,mode='nearest')
 T=arm_t(p)[0];k=ss(1.55,1.75,T)[:,None];W=W*(1-k)+raw_weights(p)*k;W/=W.sum(1,keepdims=True);o=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,o,1);w/=w.sum(1,keepdims=True);w=np.floor(w*255);w[:,0]+=255-w.sum(1);return o.astype(np.uint8),w.astype(np.uint8)
def reduce(v,t,want):
 """Fewer triangles by Blender's decimator, then a picture layout by xatlas."""
 import bpy
 me=bpy.data.meshes.new('m');me.from_pydata(v.tolist(),[],t.tolist());o=bpy.data.objects.new('m',me);bpy.context.collection.objects.link(o);bpy.context.view_layer.objects.active=o
 if len(t)>want:m=o.modifiers.new('d','DECIMATE');m.ratio=want/len(t);m.use_collapse_triangulate=True
 e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();V=np.array([p.co[:] for p in e.vertices]);T=np.array([p.vertices[:] for p in e.polygons]);bpy.data.objects.remove(o);return V,T
def unwrap(v,t):
 import xatlas
 a=xatlas.Atlas();a.add_mesh(v.astype('f4'),t.astype('u4'));c=xatlas.ChartOptions();c.max_iterations=2;c.normal_deviation_weight=1.2;p=xatlas.PackOptions();p.padding=6;p.resolution=1024;p.bruteForce=False;a.generate(c,p);m,i,uv=a[0];return m.astype(int),i.astype(int),uv
def clip_edge(v,t,s):
 """Cuts a mesh exactly where s crosses zero and keeps the side where s < 0."""
 v=list(map(tuple,v));s=list(s);cut={};T=[]
 def mid(a,b):
  k=(min(a,b),max(a,b))
  if k not in cut:h=s[a]/(s[a]-s[b]);cut[k]=len(v);v.append(tuple(np.array(v[a])*(1-h)+np.array(v[b])*h));s.append(0.)
  return cut[k]
 for q in t:
  q=list(q);i=[s[k]<0 for k in q];n=sum(i)
  if n==3:T.append(q)
  elif n:
   while not(i[0] and (n==1 or i[1])) :q=q[1:]+q[:1];i=i[1:]+i[:1]
   a,b,c=q
   if n==1:T.append([a,mid(a,b),mid(a,c)])
   else:x,y=mid(b,c),mid(a,c);T+=[[a,b,x],[a,x,y]]
 v=np.array(v);T=np.array(T);u,inv=np.unique(T.reshape(-1),return_inverse=True);return v[u],inv.reshape(-1,3)
def drop(v,t,keep):
 t=t[keep[t].all(1)];u,i=np.unique(t.reshape(-1),return_inverse=True);return v[u],i.reshape(-1,3)
def clip_piece(q,s):
 """The same clean cut for a finished part, with its picture coordinates, normals and weights."""
 A_=[q.p,q.n,q.uv];X=[list(map(np.array,a)) for a in A_];jj=list(q.j);ww=list(q.w);s=list(s);cut={};T=[]
 def mid(a,b):
  k=(min(a,b),max(a,b))
  if k not in cut:
   h=s[a]/(s[a]-s[b]);cut[k]=len(jj);[x.append(x[a]*(1-h)+x[b]*h) for x in X];c=a if h<.5 else b;jj.append(jj[c]);ww.append(ww[c]);s.append(0.)
  return cut[k]
 for t in q.tri:
  t=list(t);i=[s[k]<0 for k in t];n=sum(i)
  if n==3:T.append(t)
  elif n:
   while not(i[0] and (n==1 or i[1])):t=t[1:]+t[:1];i=i[1:]+i[:1]
   a,b,c=t
   if n==1:T.append([a,mid(a,b),mid(a,c)])
   else:x,y=mid(b,c),mid(a,c);T+=[[a,b,x],[a,x,y]]
 z=Piece(q.name,X[0],X[1],X[2],np.array(jj),np.array(ww),T,q.code,q.src);return z.keep(np.ones(len(z.p),bool))
F=None
def folds(p,n,tight):
 """Creases of a fitted shirt: pulled from the armpits across the chest, gathered at the waist, a few rings on the sleeve."""
 y=p[:,1];x=np.abs(p[:,0]);z=p[:,2];y3=Y('spine_03');t,_,_s=arm_t(p);sg=np.tanh(p[:,0]*22);h=np.zeros(len(p))
 pit=np.array((.185,y3+.115));dx=x-pit[0];dy=y-pit[1];rr=np.hypot(dx,dy);an=np.arctan2(dy,dx);h+=.0009*np.sin(an*9+z*12+sg*.8)*np.exp(-((rr-.055)/.045)**2)
 w=ss(y3+.02,y3-.10,y);h+=w*(.0034*np.sin(y*92+4.0*np.sin(x*17+z*9+sg)+z*20)+.0024*np.sin(y*51+x*30*sg-z*26+1.3))*(.55+.45*np.sin(x*21+z*15+2*sg))
 a=ss(.05,.25,t);h+=a*.0016*np.sin(t*34+z*40+x*22);return h*tight
_cache={}
def solid():
 global F
 if F is None:
  import hashlib,inspect;k=os.path.join(WORK,'body-%s.npy'%hashlib.md5((inspect.getsource(body)+repr(J.tolist())).encode()).hexdigest()[:8]);os.makedirs(WORK,exist_ok=True)
  if not os.path.exists(k):q=body().astype('f4');np.save(k+'.%d.npy'%os.getpid(),q);os.replace(k+'.%d.npy'%os.getpid(),k)
  F=np.load(k)
 return F
COLLAR=lambda p:p[:,1]-(Y('neck_01')+.006+.95*np.clip(p[:,2]+.02,-.10,.004)) # a round neck, deeper in front
def shirt(l,cut='tee'):
 def cuts(v):
  T,d,sg=arm_t(v);y3=Y('spine_03');low=Y('pelvis')-.062+.012*np.cos(v[:,0]*9)*np.sign(-v[:,2]+.01)
  if cut=='tee':edge=np.where(T>.3,(T-.60)*.27,-1)
  else: # bare shoulders
   q=np.abs(v[:,0]);side=.140-.030*ss(y3+.12,y3+.22,v[:,1])+.080*ss(y3+.13,y3+.06,v[:,1]);o_,w_=skinned(v);arm_=(np.isin(o_,[IX[b+k] for b in('upperarm_','lowerarm_','hand_') for k in'lr'])*w_).sum(1)/255.;edge=np.maximum(np.minimum(q-side,v[:,1]-(y3+.06)),np.where(T>.8,1,np.where(v[:,1]>y3-.10,(arm_-.30)*.10,-1)))
  return np.maximum.reduce([low-v[:,1],edge,COLLAR(v)])
 f=solid();y=(LO[1]+H*np.arange(N[1]))[None,:,None];z=(LO[2]+H*np.arange(N[2]))[None,None,:];y3=Y('spine_03')
 big=ndi.gaussian_filter(f,(4.5,6.5,4.5));mid=ndi.gaussian_filter(f,(2.6,2.6,2.4));k=ss(y3+.16,y3+.06,y);g=np.minimum(mid*(1-k)+(big-.006)*k,f);loose=.0055+.012*ss(y3+.03,y3-.15,y)+.012*ss(y3-.12,y3-.26,y)+.0035*ss(Y('neck_01')-.12,Y('neck_01')-.04,y);v,t=surface(g-loose)
 keep=cuts(v)<.02;v,t=drop(v,t,keep);n=grad(g,v,2.);c_=cuts(v);v=v+n*folds(v,n,1.)[:,None]*(1 if l<2 else .4);v,t=clip_edge(v,t,c_);v,t=reduce(v,t,(12000,2900,800)[l])
 m,i,uv=unwrap(v,t);V=v[m];nn=smooth_normals(V,i);k=(nn*grad(g,V,2.)).sum(1);i,nn=(i[:,::-1],-nn) if k.mean()<0 else (i,nn);j,w=skinned(V);return Piece('tee',V,nn,uv,j,w,i,UPPER+8,'new:cloth')
_hands={}
def hands(l):
 """The borrowed hands, cut off level above the wrist, and the two rims that the new arms have to meet."""
 if l not in _hands:
  h=A.grown('hero',l)[0];h=h.keep(h.p[:,1]<1.35);o={};S_=[]
  for s,g in(('l',-1),('r',1)):
   q=h.keep(h.p[:,0]*g>0);b,c=J[IX['lowerarm_'+s]],J[IX['hand_'+s]];ax=(c-b)/np.linalg.norm(c-b);t=(q.p-b)@ax;_,w=np.unique(np.round(q.p,5),axis=0,return_inverse=True);w=w.reshape(-1);e=np.sort(w[np.r_[q.tri[:,[0,1]],q.tri[:,[1,2]],q.tri[:,[2,0]]]],1);u,n=np.unique(e,axis=0,return_counts=True);rim_=np.isin(w,u[n==1].reshape(-1));cut=t[rim_].max()+.001;q=clip_piece(q,cut-t);m=(q.p-b)@ax<cut+2e-4;o[g]=(q.p[m],ax,cut/np.linalg.norm(c-b),b,q.n[m]);S_.append(q)
  a,b=S_;_hands[l]=(Piece('skin',np.r_[a.p,b.p],np.r_[a.n,b.n],np.r_[a.uv,b.uv],np.r_[a.j,b.j],np.r_[a.w,b.w],np.r_[a.tri,b.tri+len(a.p)],a.code,a.src),o)
 return _hands[l]
def arms(l,vest):
 f=solid();v,t=surface(f);y3=Y('spine_03')
 def cuts(v):
  T,d,sg=arm_t(v)
  if vest:q=np.abs(v[:,0]);s=np.where(T>.35,-1,np.where(v[:,1]>y3-.03,.100-q,1))
  else:s=np.where(T>.0,(.42-T)*.27,1)
  o=np.ones(len(v))*9
  for g,(q,ax,e,b,_n) in hands(l)[1].items():o=np.where(sg==g,T-1-e-.022,o)
  return np.maximum(s,o*.27)
 v,t=drop(v,t,cuts(v)<.02);v,t=reduce(v,t,((13000,3400,900) if vest else (9000,2400,600))[l]);v,t=clip_edge(v,t,cuts(v));T,d,sg=arm_t(v);W=hands(l)[1]
 for g,(q,ax,e,b,_n) in W.items():
  m=(sg==g);c0=q.mean(0);end=1+e;k=ss(end-.30,end-.01,T)*m;h=(v-b)@ax;L=np.linalg.norm(J[IX['hand_r']]-J[IX['lowerarm_r']]);cen=b+ax*h[:,None];off=c0-(b+ax*((c0-b)@ax));cen=cen+off*k[:,None]
  fr=np.array((0,0,-1.));u0=fr-ax*(fr@ax);u0/=np.linalg.norm(u0);v0=np.cross(ax,u0);qq=q-c0;qq=qq-np.outer(qq@ax,ax);aq=np.arctan2(qq@v0,qq@u0);rq=np.linalg.norm(qq,axis=1);r=v-(b+ax*h[:,None]);an=np.arctan2(r@v0,r@u0);R=np.linalg.norm(r,axis=1)
  w=np.exp(-(np.angle(np.exp(1j*(an[:,None]-aq[None])))/.30)**2);rh=(w@rq)/np.maximum(w.sum(1),1e-9)*.985;dirn=r/np.maximum(R,1e-6)[:,None];z=cen+dirn*(R*(1-k)+rh*k)[:,None];v=np.where(m[:,None]&(k>0)[:,None],z,v)
 m,i,uv=unwrap(v,t);V=v[m];nn=smooth_normals(V,i);G=grad(f,V,2.);i,nn=(i[:,::-1],-nn) if (nn*G).sum(1).mean()<0 else (i,nn);j,w=skinned(V)
 # The shading runs on across the wrist, so no line shows where one part ends.
 from scipy.spatial import cKDTree
 hp,hn=(np.concatenate([a[i_] for a in hands(l)[1].values()]) for i_ in(0,4));d_,q_=cKDTree(hp).query(V);k=ss(.030,.004,d_)[:,None];nn=nn*(1-k)+hn[q_]*k;nn/=np.linalg.norm(nn,axis=1,keepdims=True)
 return Piece('arm',V,nn,uv,j,w,i,SKIN,'new:arm')
def throat(l,head,bare):
 """The neck of the body from the collar up to where the head's own neck ends, and that head cut off level."""
 f=solid();yn=Y('neck_01');lev=lambda p:yn-.012+.052*ss(-.105,-.030,p[:,2]) # low under the chin, higher at the sides and the back, where the borrowed skin stops
 top=clip_piece(head,np.maximum(lev(head.p)-head.p[:,1],np.abs(head.p[:,0])-np.where(head.p[:,1]<yn+.035,.080,9)));near=np.abs(top.p[:,1]-lev(top.p))<2e-4;ring=top.p[near];rn=top.n[near];c0=ring.mean(0);aq=np.arctan2(ring[:,0]-c0[0],ring[:,2]-c0[2]);rq=np.hypot(ring[:,0]-c0[0],ring[:,2]-c0[2])
 v,t=surface(f)
 cut=lambda v:np.maximum(v[:,1]-lev(v)-.005,np.hypot(v[:,0]*(.80 if not bare else .72),v[:,2]+.016)-(.106 if not bare else .120));v,t=drop(v,t,cut(v)<.02);v,t=reduce(v,t,(3600,1100,300)[l]);v,t=clip_edge(v,t,cut(v))
 k=ss(-.060,-.002,v[:,1]-lev(v));an=np.arctan2(v[:,0]-c0[0],v[:,2]-c0[2]);W=np.exp(-(np.angle(np.exp(1j*(an[:,None]-aq[None])))/.22)**2);rh=(W@rq)/np.maximum(W.sum(1),1e-9)-.0009;R=np.hypot(v[:,0]-c0[0],v[:,2]-c0[2]);g=(1-k)+k*rh/np.maximum(R,1e-6);v=v.copy();v[:,0]=c0[0]+(v[:,0]-c0[0])*g;v[:,2]=c0[2]+(v[:,2]-c0[2])*g
 m,i,uv=unwrap(v,t);V=v[m];nn=smooth_normals(V,i);G=grad(f,V,2.);i,nn=(i[:,::-1],-nn) if (nn*G).sum(1).mean()<0 else (i,nn)
 k=ss(-.035,-.002,V[:,1]-lev(V))[:,None];an=np.arctan2(V[:,0]-c0[0],V[:,2]-c0[2]);W=np.exp(-(np.angle(np.exp(1j*(an[:,None]-aq[None])))/.22)**2);b=W@rn;b/=np.maximum(np.linalg.norm(b,axis=1,keepdims=True),1e-9);nn=nn*(1-k)+b*k;nn/=np.linalg.norm(nn,axis=1,keepdims=True);j,w=skinned(V);return top,Piece('arm',V,nn,uv,j,w,i,SKIN,'new:neck')
def rim(q,depth):
 """Cloth has a thickness: its open edges are turned in."""
 _,w=np.unique(np.round(q.p,5),axis=0,return_inverse=True);w=w.reshape(-1);t=q.tri;e=np.r_[t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]];key=np.sort(w[e],1);_,ix,c=np.unique(key,axis=0,return_index=True,return_counts=True);e=e[ix[c==1]];n=len(q.p);a,b=e[:,0],e[:,1];m=len(e);into=np.r_[q.p[a]-q.n[a]*depth,q.p[b]-q.n[b]*depth];src=np.r_[a,b]
 P=np.r_[q.p,q.p[src],into];N_=np.r_[q.n,q.n[src]*.3,-q.n[src]*.6];i=np.arange(m);T=np.r_[t,np.c_[n+i,n+2*m+i,n+m+i],np.c_[n+m+i,n+2*m+i,n+3*m+i]];cp=lambda x:np.r_[x,x[src],x[src]]
 return Piece(q.name,P,N_,cp(q.uv),cp(q.j),cp(q.w),T,q.code,q.src)
def collar(q):
 """Stands a strip of leather up along the neckline."""
 yn=Y('neck_01');_,w=np.unique(np.round(q.p,5),axis=0,return_inverse=True);w=w.reshape(-1);t=q.tri;e=np.r_[t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]];key=np.sort(w[e],1);_,ix,c=np.unique(key,axis=0,return_index=True,return_counts=True);e=e[ix[c==1]];mid=q.p[e].mean(1);e=e[np.abs(mid[:,1]-(yn-.006+.45*np.clip(mid[:,2]+.02,-.10,.05)))<.004];P=q.p;N_=q.n;T=t;uv=q.uv;J_=q.j;W=q.w;a,b=e[:,0],e[:,1];last=(a,b);c0=np.array((0,0,-.012))
 for h,o in((.016,.001),(.034,.009)):
  n=len(P);m=len(e);i=np.arange(m);up=lambda k:q.p[k]+np.array((0,h,0))+((q.p[k]-c0)*(1,0,1))/np.linalg.norm((q.p[k]-c0)[:,[0,2]],axis=1,keepdims=True)*o
  P=np.r_[P,up(a),up(b)];T=np.r_[T,np.c_[last[0],n+i,last[1]],np.c_[last[1],n+i,n+m+i]];uv=np.r_[uv,q.uv[a]+(0,.002),q.uv[b]+(0,.002)];J_=np.r_[J_,q.j[a],q.j[b]];W=np.r_[W,q.w[a],q.w[b]];last=(n+i,n+m+i)
 nn=smooth_normals(P,T);return Piece('coat',P,nn,uv,J_,W,T,q.code,q.src)
def jacket(l):
 """A leather jacket worn open: long sleeves, a short stand-up collar, a hem at the hips."""
 f=solid();y=(LO[1]+H*np.arange(N[1]))[None,:,None];y3=Y('spine_03');yn=Y('neck_01');g=np.minimum(ndi.gaussian_filter(f,(4.0,5.0,4.0))-.004,f);loose=.0165+.010*ss(y3+.02,y3-.15,y);v,t=surface(g-loose)
 def cuts(v):
  T,d,sg=arm_t(v);low=Y('pelvis')-.030;gap=np.where((v[:,2]<-.02)&(v[:,1]<yn+.05),.052+.028*ss(y3-.02,y3+.22,v[:,1])+.012*ss(y3-.05,y3-.25,v[:,1])-np.abs(v[:,0]),-1);r_=np.hypot(v[:,0]*.92,v[:,2]+.012)
  return np.maximum.reduce([low-v[:,1],np.where(T>.4,(T-1.97)*.27,-1),gap,v[:,1]-(yn-.006+.45*np.clip(v[:,2]+.02,-.10,.05))])
 v,t=drop(v,t,cuts(v)<.02);v,t=reduce(v,t,(13000,3000,900)[l]);v,t=clip_edge(v,t,cuts(v));n=grad(g,v,2.);T,d,sg=arm_t(v);z=v[:,2]
 h=folds(v,n,1.35)+ss(.6,1.0,T)*ss(1.9,1.5,T)*.0042*np.sin(T*30+z*30*sg)+.0030*np.exp(-((T-1.0)/.16)**2)*np.sin(T*70+z*44)-.004*np.exp(-((T-1.90)/.03)**2)-.0045*np.exp(-((v[:,1]-Y('pelvis')-.022)/.008)**2)*(T<.2);v=v+n*h[:,None]*(1 if l<2 else .4)
 m,i,uv=unwrap(v,t);V=v[m];nn=smooth_normals(V,i);i,nn=(i[:,::-1],-nn) if (nn*grad(g,V,2.)).sum(1).mean()<0 else (i,nn);j,w=skinned(V);return rim(collar(Piece('coat',V,nn,uv,j,w,i,SHOE+8,'new:coat')),.007)
def finer(q):
 """Splits every triangle in four and bends the new corners along the old curvature."""
 _,w=np.unique(np.round(q.p,5),axis=0,return_inverse=True);n=smooth_normals(q.p,q.tri);t=q.tri;e=np.sort(np.r_[t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]],1);u,inv=np.unique(e,axis=0,return_inverse=True);inv=inv.reshape(-1)+len(q.p);a,b=u[:,0],u[:,1];m=(q.p[a]+q.p[b])/2;pa=m-n[a]*((m-q.p[a])*n[a]).sum(1,keepdims=True);pb=m-n[b]*((m-q.p[b])*n[b]).sum(1,keepdims=True);m=m*.25+(pa+pb)/2*.75;k=len(t);x,y,z=inv[:k],inv[k:2*k],inv[2*k:]
 T=np.r_[np.c_[t[:,0],x,z],np.c_[t[:,1],y,x],np.c_[t[:,2],z,y],np.c_[x,y,z]];A_=lambda v:np.r_[v,(v[a]+v[b])/2];heavy=np.where(q.w[a].max(1)>=q.w[b].max(1),a,b);P=np.r_[q.p,m];return Piece(q.name,P,smooth_normals(P,T),A_(q.uv),np.r_[q.j,q.j[heavy]],np.r_[q.w,q.w[heavy]],T,q.code,q.src)
def thin(q,want):
 """Blender's decimator on a finished part: the picture seams stay closed, and weights come from the nearest old corner."""
 import bpy
 from scipy.spatial import cKDTree
 if len(q.tri)<=want:return q
 _,w=np.unique(np.round(q.p,5),axis=0,return_inverse=True);w=w.reshape(-1);P=np.zeros((w.max()+1,3));P[w]=q.p;T=w[q.tri];ok=(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2]);T=T[ok];uv=q.uv[q.tri[ok]]
 me=bpy.data.meshes.new('m');me.from_pydata(P.tolist(),[],T.tolist())
 if len(me.polygons)!=len(T):return q
 u=me.uv_layers.new(name='u');u.data.foreach_set('uv',uv.reshape(-1));o=bpy.data.objects.new('m',me);bpy.context.collection.objects.link(o);m=o.modifiers.new('d','DECIMATE');m.ratio=want/len(T);m.use_collapse_triangulate=True;e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();V=np.array([p.co[:] for p in e.vertices]);t=np.array([p.vertices[:] for p in e.polygons]);U=np.zeros(len(e.loops)*2);e.uv_layers[0].data.foreach_get('uv',U);U=U.reshape(-1,2);n=smooth_normals(V,t);bpy.data.objects.remove(o)
 c=np.c_[t.reshape(-1),np.round(U*20000)].astype(int);_,ix,inv=np.unique(c,axis=0,return_index=True,return_inverse=True);k=c[ix,0];near=cKDTree(q.p).query(V[k])[1];return Piece(q.name,V[k],n[k],U[ix],q.j[near],q.w[near],inv.reshape(-1,3),q.code,q.src)
def jeans(l):
 """Slim jeans over strong legs, with creases behind the knee and stacked at the ankle."""
 q=A.lift(BASE,'trousers',l,lambda k,p:k==26).copy(code=LOWER+24);src=q.copy()
 for _ in range((2,1,0)[l]):q=finer(q)
 rng=None
 from scipy.spatial import cKDTree
 if l<2:
  d,i=cKDTree(src.p).query(q.p,k=4);wt=1/(d+.004)**2;W=np.zeros((len(q.p),len(BONES)))
  for a in range(4):
   for b in range(4):np.add.at(W,(np.arange(len(q.p)),src.j[i[:,a],b]),wt[:,a]*src.w[i[:,a],b])
  o=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,o,1);w/=w.sum(1,keepdims=True);w=np.floor(w*255);w[:,0]+=255-w.sum(1);q.j,q.w=o.astype(np.uint8),w.astype(np.uint8)
 p=q.p;y=p[:,1];hip,knee,ank=Y('thigh_r'),Y('calf_r'),Y('foot_r');sg=np.where(p[:,0]<0,-1,1);k_=J[IX['calf_r']];f_=J[IX['foot_r']];h_=J[IX['thigh_r']];u=np.clip((knee-y)/(knee-ank),0,1.1)[:,None];v=np.clip((hip-y)/(hip-knee),0,1)[:,None];cen=np.where(y[:,None]<knee,k_*(1-u)+f_*u,h_*(1-v)+k_*v)*np.stack([sg,np.ones(len(p)),np.ones(len(p))],1);cen[:,2]+=.012*(1-u[:,0]);off=(p-cen)*(1,0,1)
 slim=1-.20*ss(knee+.05,knee-.14,y)*ss(ank-.03,ank+.02,y)-.10*ss(ank+.13,ank+.02,y)-.05*np.exp(-((y-knee)/.07)**2)+.10*ss(knee+.06,knee+.20,y)*ss(hip+.02,hip-.07,y);p+=off*(slim[:,None]-1)
 if l<2:
  z=off[:,2]/np.maximum(np.linalg.norm(off,axis=1),1e-6);x=off[:,0]*sg/np.maximum(np.linalg.norm(off,axis=1),1e-6);H_=ss(ank+.17,ank+.03,y)*.0050*np.sin(y*150+x*2.2+z*1.6)+np.exp(-((y-knee)/.075)**2)*(.0042*np.sin(y*105+x*2.5)*(.5+.5*z)+.0016*np.sin(y*80-x*3))+ss(hip-.13,hip-.03,y)*ss(.2,-.8,z)*.0035*np.sin((y+abs(p[:,0])*.9)*120)+.0016*np.sin(y*46+x*3+z*2);p+=smooth_normals(p,q.tri)*H_[:,None]
 # The waistband sits on the hips, under the shirt.
 f=solid();m=p[:,1]>Y('pelvis')-.075;d=at_(f,p[m]);over=ss(-.075,-.040,p[m][:,1]-Y('pelvis'))*np.maximum(d-.003,0);p[m]-=grad(f,p[m],2.)*over[:,None]*np.array((1,.0,1));q.p=p;q.n=smooth_normals(p,q.tri);return thin(q,(9000,2600,900)[l])
def sneakers(l):return A.lift('youth','sneaker',l,lambda k,p:k==4).copy(code=SHOE)
def tube(P,r,side,name,code,bone=None):
 P=np.asarray(P);T=np.roll(P,-1,0)-np.roll(P,1,0);T/=np.linalg.norm(T,axis=1,keepdims=True);n=np.array((0,1.,0))-T*T[:,1:2];n/=np.linalg.norm(n,axis=1,keepdims=True);b=np.cross(T,n);V=[];N_=[];U=[]
 for i in range(len(P)):
  for k in range(side):a=k/side*math.tau;d=n[i]*math.cos(a)+b[i]*math.sin(a);V.append(P[i]+d*r*(1.25 if i%2 else .85));N_.append(d);U.append((k/side*.9+.05,.2+.6*(i%2)))
 F_=[]
 for i in range(len(P)):
  for k in range(side):a=i*side+k;c=i*side+(k+1)%side;e=(i+1)%len(P)*side;F_+=[(a,c,e+k),(c,e+(k+1)%side,e+k)]
 V=np.array(V);j,w=skinned(V);return Piece(name,V,N_,U,j,w,F_,code,'new:metal')
def chain():
 f=solid();yn=Y('neck_01');P=[]
 for i in range(110):
  a=i/110*math.tau;q=np.array((math.sin(a)*.074,yn+.020-.070*max(0,math.cos(a))**1.5,-.018-math.cos(a)*.085))
  for _ in range(6):g=grad(f,q[None],2.)[0];q=q-g*(at_(f,q[None])[0]-.0022)*np.array((1,.15,1))
  P.append(q)
 P=ndi.gaussian_filter1d(np.array(P),1.6,axis=0,mode='wrap')
 return tube(P,.0010,5,'metal',SHOE)
# ---- the wolf cut: guide locks first, then the strands that gather round them
C_=lambda:np.array((0,EYE_[1]+.030,EYE_[2]+.093));SK=np.array((.0765,.092,.100))
def wolf(head,l):
 ok,c=A.scalp(head);low=(head.p[:,1]-EYE_[1]>-.098)&(head.p[:,2]-EYE_[2]>.108)&(np.abs(head.p[:,0])<.060);ok=ok|low;t=head.tri[ok[head.tri].all(1)];P=head.p;ar=np.linalg.norm(np.cross(P[t[:,1]]-P[t[:,0]],P[t[:,2]]-P[t[:,0]]),axis=1);r=np.random.default_rng(11);e=EYE_;f=solid();seg=(6,3,2)[l]
 from scipy.spatial import cKDTree
 skin_=cKDTree(P)
 def out_of(q):
  d_,i_=skin_.query(q);h=((q-P[i_])*head.n[i_]).sum(-1);return q+head.n[i_]*np.maximum(.0035-h,0)[...,None]*(d_<.03)[...,None]
 def roots(n):pick=r.choice(len(t),n,p=ar/ar.sum());b=r.dirichlet((1,1,1),n);return (P[t[pick]]*b[...,None]).sum(1)
 def grow(q,wild,rr):
  """One lock from its root: where it goes and how long it is depends on where it grows."""
  o=(q-c);nr=o/SK;nr/=np.linalg.norm(nr);x,y,z=q[0],q[1]-e[1],q[2]-e[2];top=ss(.062,.105,y);front=ss(.075,.010,z);back=ss(.10,.16,z);nape=back*ss(.03,-.03,y);part=.016;s_=1 if x>part else -1;ax=abs(x-part)
  flow=np.array((s_*(.62+.55*front),-.05,.42-.90*front))*top+np.array((s_*.10,-1.,.16+.20*back))*(1-top)
  L=.080*top+.012*front*top+(.050+.030*ss(.02,.06,y))*(1-top)+.055*nape+back*(1-nape)*(.020+.055*ss(.10,.0,y))*(1-.5*top);L*=(.66+.60*rr.random())*(1-.42*front*top*ss(.040,.012,abs(x)))
  lift=(.62*top*(1-.45*front)+.12+.10*nape);flow=flow+rr.normal(0,wild,3);flow-=nr*(flow@nr)*.9;flow/=np.linalg.norm(flow);d=flow+nr*lift;d/=np.linalg.norm(d);p=q-nr*.002;out=[p];k=12;curl=rr.normal(0,.5);flick=.45+.5*rr.random()
  for i in range(k):
   u=i/k;p=p+d*L/k;h=(p-c)/SK;R=np.linalg.norm(h);wall=1.045+.05*top
   if R<wall:p=c+(p-c)*wall/R
   p=out_of(p[None])[0]
   if p[1]<e[1]-.06:
    s=at_(f,p[None])[0]
    if s<.013:p=p+grad(f,p[None],2.)[0]*(.013-s)
   nn=(p-c)/SK;nn/=np.linalg.norm(nn);pull=np.array((0,-1.35,0))*(.5+u);tip=ss(.62,1.,u);d=d+(pull*(1-.75*tip)-nn*.35*top*(1-tip)+nn*flick*tip*(1-.55*front)+np.array((s_*1.5,.1,-.1))*front*top*ss(.25,.9,u)*.9+np.cross(nn,d)*curl*.35)*(2.6/k);d/=np.linalg.norm(d);out.append(p)
  return np.array(out),nr,L,top
 G=roots(230 if l==0 else 150);guide=[grow(q,.20,r) for q in G];from scipy.spatial import cKDTree;tree=cKDTree(G);V=[];N_=[];U=[];F_=[];n=(2700,560,130)[l];wide=(.0115,.022,.036)[l]
 for q in roots(n):
  _,i=tree.query(q);gp,gn,gl,gt=guide[i];own,nr,L,top=grow(q,.10,r);off=q-G[i];u=np.linspace(0,1,13)[:,None];pull=ss(.05,.95,u)*(.90 if r.random()<.86 else .35);path=own*(1-pull)+(gp+off*(1-.80*u)+np.cross(gn,off)*u*.25)*pull;path[0]=own[0]
  h=(path-c)/SK;R=np.linalg.norm(h,axis=1);path=np.where((R<1.03)[:,None],c+(path-c)*(1.03/np.maximum(R,1e-6))[:,None],path);path[1:]=out_of(path[1:]);k=len(V);var=r.integers(0,4);w=wide*(.6+.7*r.random());pp=np.stack([np.interp(np.linspace(0,1,seg+1),u[:,0],path[:,a]) for a in range(3)],1);T=np.gradient(pp,axis=0);T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-9;roll=r.normal(0,.35)
  for s in range(seg+1):
   u_=s/seg;nn=(pp[s]-c)/SK;nn[1]=max(nn[1],-.12);nn/=np.linalg.norm(nn);A_=np.cross(T[s],nn);A_/=np.linalg.norm(A_)+1e-9;A_=A_*math.cos(roll)+nn*math.sin(roll);wid=w*(1-.70*u_**1.7)*(.6 if s==0 else 1);m=np.cross(A_,T[s]);m=m if m@nn>0 else -m
   for sg in(-1,1):V.append(pp[s]+A_*wid*.5*sg);N_.append(m*.8+nn*.35+A_*sg*.30);U.append(((var+(.04 if sg<0 else .96))/4,u_*.98+.01))
  for s in range(seg):a=k+s*2;F_+=[(a,a+1,a+3),(a,a+3,a+2)]
 V=np.array(V);N_=np.array(N_);N_/=np.linalg.norm(N_,axis=1,keepdims=True);j,w=single(len(V),'head');return Piece('hair',V,N_,U,j,w,F_,HAIR,'new:hair')
def brows(head,l):
 """Real brows: short hairs that lie outwards along the ridge."""
 from scipy.spatial import cKDTree
 r=np.random.default_rng(5);face=head.keep((head.p[:,1]-EYE_[1]>-.02)&(head.p[:,2]-EYE_[2]<.05));tr=cKDTree(face.p[:,:2]);V=[];N_=[];U=[];F_=[]
 for sg in(-1,1):
  for i in range((210,60,14)[l]):
   u=r.random()**.9;x=.0125+.041*u;mid=.0148+.0082*ss(0,.62,u)-.0085*ss(.60,1.,u);thick=.0043*(1-.62*u)*ss(-.12,.12,u+.02);y=mid+r.normal(0,.45)*thick;q=np.array((sg*x,EYE_[1]+y));_,k=tr.query(q,k=3);p=np.array((q[0],q[1],face.p[k,2].mean()-.0002));n=face.n[k].mean(0);n/=np.linalg.norm(n)
   d=np.array((sg*(.55+.6*u),.95-1.5*u,0))+np.r_[r.normal(0,.16,2),0];d-=n*(d@n);d/=np.linalg.norm(d);L=(.0062+.0030*r.random())*(1,1.4,2.2)[l];s=np.cross(d,n);w=(.0011,.0022,.006)[l]*(.7+.6*r.random());a=len(V);var=r.integers(0,4)
   for h in range(3):
    o=p+d*L*h/2+n*(.0005+.0007*math.sin(h/2*3.1))
    for g in(-1,1):V.append(o+s*g*w*.5*(1-.35*h));N_.append(n+s*g*.3);U.append(((var+.5+g*.22)/4,.10+.40*h))
   for h in range(2):b=a+h*2;F_+=[(b,b+1,b+3),(b,b+3,b+2)]
 V=np.array(V);N_=np.array(N_);N_/=np.linalg.norm(N_,axis=1,keepdims=True);j,w=single(len(V),'head');return Piece('brow2',V,N_,U,j,w,F_,HAIR,'new:hair')
def parts(name,l):
 G=A.grown(name,l);head,G=G[0],G[1:];full=head.keep(head.p[:,1]>=1.35);out=[]
 for q in G:
  if q.name=='brow': # the lashes stay, the brow cards go
   q=q.keep(np.abs(q.p[:,0])>.0175);v_=np.zeros(len(q.p),[('p','<i4',3)]);v_['p']=np.round(q.p*16000);L_=A.labels(v_,q.tri);q=q.keep(np.array([q.p[L_==k,1].max()<EYE_[1]+.0125 for k in range(L_.max()+1)])[L_])
  if len(q.tri):out.append(q)
 top,neck=throat(l,full,name=='hero_vest');out=[top,hands(l)[0].copy()]+out+[neck,arms(l,name=='hero_vest'),rim(shirt(l,'vest' if name=='hero_vest' else 'tee'),.003),jeans(l),sneakers(l),A.cap(l,(.050,.085,.115)[l]),wolf(full,l),brows(full,l)]
 if name=='hero_coat':out.append(jacket(l))
 if l==0:out.append(chain())
 return out
# ---- pictures
SIZE={'hair':(512,384),'arm':(900,900),'arm1':(420,420),'arm2':(160,160),'neck':(420,420),'neck1':(200,200),'neck2':(90,90),'shirt':(1000,1000),'shirt1':(460,460),'shirt2':(180,180),'coat':(1000,1000),'coat1':(460,460),'coat2':(180,180),'metal':(8,8)};A.NEW.update({k:v[::-1] for k,v in SIZE.items()})
OUTFITS=('hero','hero_coat','hero_vest');SKIN_TONE=(172,120,88)
def vnoise(p,f,seed):
 """Smooth noise in space, so a pattern runs on across the seams of the picture layout."""
 r=np.random.default_rng(seed).random((64,64,64));return ndi.map_coordinates(r,(p*f).reshape(-1,3).T%64,order=1,mode='grid-wrap').reshape(p.shape[:-1])
def build(name):
 L=[parts(name,l) for l in range(3)];new={'arm':'arm','neck':'neck','tee':'shirt','coat':'coat'}
 for l,G in enumerate(L):
  for q in G:
   if q.src.startswith('new:') and q.src[4:] in('arm','neck','cloth','coat'):q.src='new:'+('shirt' if q.src=='new:cloth' else q.src[4:])+(str(l) if l else '');q.name=q.name+(str(l) if l else '')
   q.kind=q.name.rstrip('12') if q.name!='brow2' else 'brow2'
 keys={}
 for G in L:
  for q in G:keys.setdefault((q.name,q.src),[]).append(q)
 jobs=[]
 for (nm,src),Q in keys.items():
  if src.startswith('new:'):R=[[0,0,1,1]];own=np.zeros(sum(len(q.uv) for q in Q),int)
  else:uv=np.concatenate([q.uv for q in Q]);o=np.cumsum([0]+[len(q.uv) for q in Q]);R,own=A.rects(uv,np.concatenate([q.tri+o[i] for i,q in enumerate(Q)]))
  Hh,W=A.source(src)[0].shape[:2];cut=np.cumsum([0]+[len(q.uv) for q in Q])
  for i,q in enumerate(Q):q.own=own[cut[i]:cut[i+1]]
  for k,r_ in enumerate(R):jobs.append((Q,src,r_,W,Hh,k))
 f=1.0;pad=3;S=2048
 while True:
  sizes=[(int(math.ceil((r_[2]-r_[0])*W*f))+2*pad+1,int(math.ceil((r_[3]-r_[1])*Hh*f))+2*pad+1) for _,s_,r_,W,Hh,_k in jobs];at=A.pack(sizes,S)
  if at:break
  f*=.965
 col=np.zeros((S,S,4));nor=np.dstack([np.full((S,S),.5),np.full((S,S),.5),np.ones((S,S))])
 for i,(Q,src,r_,W,Hh,box) in enumerate(jobs):
  c,n=A.source(src);x,y=at[i];w,h=sizes[i];X=(np.arange(w)-pad+.5)/f+r_[0]*W-.5;Y_=(np.arange(h)-pad+.5)/f+r_[1]*Hh-.5;g=np.meshgrid(Y_.clip(0,Hh-1),X.clip(0,W-1),indexing='ij')
  for a,out in((c,col),(n,nor)):
   if f<.8:a=ndi.gaussian_filter(a,(.35/f,.35/f,0))
   for ch in range(out.shape[2]):out[y:y+h,x:x+w,ch]=ndi.map_coordinates(a[...,ch],g,order=1)
  for q in Q:ok=q.own==box;q.new=getattr(q,'new',q.uv.copy());q.new[ok]=((q.uv[ok]-np.array(r_[:2]))*np.array((W,Hh))*f+np.array((x+pad,y+pad)))/S
 for G in L:
  for q in G:q.uv=q.new
 draw=L[0]+[q for G in L[1:] for q in G if q.src.startswith('new:') and q.kind in('arm','tee','coat')];pos,who=A.raster(S,draw);C=lin(col[...,:3]);on=lambda *k:np.isin(who,[i for i,q in enumerate(draw) if q.kind in k]);e=EYE_
 x,y,z=pos[...,0],pos[...,1]-e[1],pos[...,2]-e[2];l_=C@LUM;f_=solid();bump=np.zeros((S,S));bumped=np.zeros((S,S),bool)
 def shade(m,far=.030,k=.55):
  """Light is lost in the hollows between the muscles."""
  p=pos[m];g=grad(f_,p,2.);o=np.clip(at_(f_,p+g*far)/far-at_(f_,p)/far*.0,0,1);return 1-k*(1-np.clip(o,0,1))
 # ---- skin
 sk=on('skin');m=sk|on('arm');tone=lin(np.array(SKIN_TONE)/255.);face=sk&(y>-.17);k=l_/np.median(l_[sk]);k=1+(np.clip(k,.05,1.9)-1)*.90;warm=C/np.maximum(l_[...,None],1e-4);warm/=np.median(warm[sk],axis=0);seam_=ss(-.120,-.165,y)*sk;k=k*(1-seam_)+seam_;warm=warm*(1-seam_[...,None])+seam_[...,None];new_=tone*k[...,None]*(warm*.75+.25);a=on('arm');P=pos[a];n1=vnoise(P,70,1);n2=vnoise(P,420,2);n3=vnoise(P,16,3)
 T,_,sg=arm_t(P);new_[a]=tone*((.93+.10*n1+.07*n2+.06*(n3-.5))*shade(a))[:,None]*(1+(n3-.5)[:,None]*np.array((.05,0,-.06)));sunny=ss(.25,.7,T)[:,None];new_[a]*=1-sunny*np.array((.10,.15,.18));bump[a]=.00035*n2+.00025*vnoise(P,900,4)
 A3,B3,C3=(J[IX[b+'_r']] for b in('upperarm','lowerarm','hand'));q=P.copy();q[:,0]=abs(q[:,0]);wn=vnoise(P,26,7)-.5
 for (o,d,off) in((B3,C3-B3,.35),(B3,C3-B3,-.55),(A3+(B3-A3)*.35,(B3-A3)*.65,.15)): # veins along the forearm and the biceps
  L_=np.linalg.norm(d);u=d/L_;h=(q-o)@u;rr=q-o-np.outer(h,u);fr=np.array((0,0,-1.))-u*(-u[2]);fr/=np.linalg.norm(fr);v=np.cross(u,fr);an=np.arctan2(rr@v,rr@fr)-off+wn*.55+.12*np.sin(h*42);vein=np.exp(-(an*.036/.0017)**2)*ss(-.01,.03,h)*ss(L_*.96,L_*.75,h);bump[a]+=.0011*vein;new_[a]*=1-vein[:,None]*np.array((.10,.055,.02))
 bumped|=a
 sun=(np.exp(-((np.abs(x)-.046)/.018)**2-((y+.034)/.016)**2)*.8+np.exp(-(x/.012)**2-((y+.034)/.016)**2))*(z<.03)*face;new_*=1+sun[...,None]*np.array((.09,-.05,-.09))
 fine=vnoise(pos,900,31)-.5;blot=vnoise(pos,45,32)-.5;new_*=(1+.10*fine*sk+.09*blot*sk)[...,None]
 b=np.zeros((S,S));b[sk]=A.beard_mask(pos[sk]);stub=b*.36*(.5+.9*noise2(S,S,.75,.75,33));new_=new_*(1-stub[...,None])+np.array((.030,.024,.022))*stub[...,None] # shaved this morning
 lip=face&(np.abs(x)<.028)&(z<.0)&(y<-.060)&(y>-.094);red=np.clip((C[...,0]/np.maximum(C[...,1],1e-4))/np.median((C[...,0]/np.maximum(C[...,1],1e-4))[sk])-1.12,0,.5)*2*lip;new_*=1-red[...,None]*np.array((.10,.34,.30))
 u_=np.clip((np.abs(x)-.0125)/.041,0,1);mid=.0148+.0082*ss(0,.62,u_)-.0085*ss(.60,1.,u_);bw=np.exp(-((y-mid)/(.0036*(1-.55*u_)))**2)*ss(.010,.015,np.abs(x))*ss(.058,.050,np.abs(x))*(z<.04)*face*.55;new_=new_*(1-bw[...,None])+np.array((.018,.012,.009))*bw[...,None]
 # Whatever brows the borrowed face had are painted out above the new ones.
 pp=pos[sk];tmp=Piece('t',pp,pp,pp[:,:2],np.zeros((len(pp),4)),np.zeros((len(pp),4)),[],0,'');hs=np.zeros((S,S));hs[sk]=A.scalp(tmp)[0]|((pp[:,1]-e[1]>-.095)&(pp[:,2]-e[2]>.110)&(np.abs(pp[:,0])<.060));hs=ndi.gaussian_filter(hs,6)*sk;new_=new_*(1-.88*hs[...,None])+np.array((.016,.011,.0085))*.88*hs[...,None]
 C[m]=new_[m]
 # ---- cloth
 t=on('tee');P=pos[t];c=lin(np.array((26,27,30) if name!='hero_vest' else (206,206,200))/255.);C[t]=c*((.90+.22*vnoise(P,300,8)+.10*(vnoise(P,18,9)-.5))*(shade(t,.045,.35)))[:,None];yy,xx=np.mgrid[:S,:S];rib=.00022*(np.sin(xx*2.1)*.5+np.sin(yy*2.1)*.5);bump[t]=rib[t]+.0011*vnoise(P*np.array((1,.45,1)),42,10)+.0009*np.abs(vnoise(P*np.array((.6,1.5,.6)),60,11)-.5);bumped|=t;T=arm_t(P)[0]
 y0=pos[t][:,1];hem=(np.abs(COLLAR(P)+.016)<.0011)|((T>.3)&(np.abs(T-.53)<.004))|((T<.2)&(np.abs(y0-(Y('pelvis')-.040))<.001));bump[np.nonzero(t)[0][hem],np.nonzero(t)[1][hem]]-=.0012
 t=on('coat')
 if t.any():
  P=pos[t];T,_,sg=arm_t(P);g=vnoise(P,240,12);c=lin(np.array((58,40,30))/255.);wear_=np.clip(ndi.gaussian_filter(vnoise(pos,60,13),1)[t]-.55,0,1);C[t]=c*((.72+.5*g+.5*wear_)*shade(t,.05,.30))[:,None];bump[t]=.0010*g+.0016*vnoise(P*np.array((1,.6,1)),55,14)+.0007*vnoise(P,600,15)
  y3=Y('spine_03');fr=P[:,2]<0;ax_=np.abs(P[:,0]);seam=((np.abs(ax_-.112-.02*np.sin(P[:,1]*9))<.0012)&fr&(T<.05)&(P[:,1]<y3+.12))|((np.abs(P[:,1]-(y3+.155+.10*(ax_-.05)))<.0012)&(T<.15))|((np.abs(P[:,1]-(Y('pelvis')+.020))<.0012)&(T<.2))|(np.abs(T-1.86)<.004);zip_=(np.abs(ax_-.128)<.0022)&fr&(T<.05)&(np.abs(P[:,1]-(y3-.09))<.055);I=np.nonzero(t);bump[I[0][seam],I[1][seam]]-=.0016;C[I[0][seam],I[1][seam]]*=.5;C[I[0][zip_],I[1][zip_]]=(.16,.15,.13);bumped|=t
 t=on('trousers');P=pos[t];k=l_[t]/max(np.median(l_[t]),1e-3);hip,knee=Y('thigh_r'),Y('calf_r');fade=np.exp(-((P[:,1]-(hip-.20))/.13)**2)*ss(.0,-.05,P[:,2]+.02)*.55+np.exp(-((P[:,1]-knee)/.06)**2)*ss(.0,-.04,P[:,2]+.03)*.35;c=lin(np.array((36,42,54))/255.);C[t]=(c*(1+(np.minimum(k,2.2)-1)*.40)[:,None]*(.86+.28*vnoise(P*np.array((1.,.35,1.)),500,16))[:,None])*(1+fade[:,None]*np.array((1.1,1.25,1.45)));bump[t]=.00030*np.sin((xx+yy)*1.6)[t]+.0010*vnoise(P*np.array((.7,1.6,.7)),60,17);bumped|=t
 t=on('sneaker');k=l_[t]/max(np.median(l_[t]),1e-3);C[t]=lin(np.array((214,212,204))/255.)*np.minimum(1+(k-1)*.7,1.25)[:,None]*(.94+.1*vnoise(pos[t],200,18))[:,None];col[...,3][t]=.5
 C[on('metal')]=(.40,.39,.37);ey=on('eye');lum=l_[ey];C[ey]*=(1+.55*ss(.18,.40,lum))[:,None];col[...,3][on('metal','coat')]=.5+.5*(on('coat')[on('metal','coat')])
 col[...,3][m|on('tee','trousers')]=1;br=on('brow','brow2');C[br]=np.minimum(C[br],1)*np.array((.70,.62,.58));cp=on('cap');C[cp]=np.array((.0155,.0108,.0084))*(.5+.8*np.clip(l_[cp]/max(np.median(l_[cp]),1e-3),.2,2))[:,None];hr=on('hair');C[hr]*=np.array((1.25,1.12,1.0));col[...,:3]=srgb(np.clip(C,0,1))
 # ---- fine relief as a normal picture: slopes of the height, measured in metres on the body
 du=np.linalg.norm(np.gradient(pos,axis=1),axis=2);dv=np.linalg.norm(np.gradient(pos,axis=0),axis=2);good=lambda d:np.where((d>1e-5)&(d<.004),d,np.nan);md=np.nanmedian(good(du)[bumped]);hx=np.gradient(ndi.gaussian_filter(bump,.6),axis=1);hy=np.gradient(ndi.gaussian_filter(bump,.6),axis=0);sx=np.clip(-hx/np.nan_to_num(good(du),nan=md),-.7,.7);sy=np.clip(-hy/np.nan_to_num(good(dv),nan=md),-.7,.7);edge=ndi.binary_erosion(bumped,iterations=2);sx*=edge;sy*=edge;n=np.dstack([sx,sy,np.ones((S,S))]);n/=np.linalg.norm(n,axis=2,keepdims=True);nor[bumped]=(n*.5+.5)[bumped]
 cover=who>=0;idx=ndi.distance_transform_edt(~cover,return_distances=False,return_indices=True);d=ndi.distance_transform_edt(~cover);g=(~cover)&(d<6)&~hr;col[g]=col[idx[0][g],idx[1][g]];nor[g]=nor[idx[0][g],idx[1][g]];col[(~cover)&(d>=6)]=(.3,.22,.18,1)
 hy_=pos[cp];yy_=hy_[:,1]-e[1];zz=hy_[:,2]-e[2];line=np.where(zz<.045,.066-.25*np.clip(np.abs(hy_[:,0])-.045,0,1),.060-2.3*np.clip(zz-.045,0,.10));col[...,3][cp]=ss(-.010,.006,yy_-np.maximum(line,-.06)+.012*(noise2(S,S,1.0,1.0,52)[cp]-.5))
 hm=on('hair','cap','brow','brow2');good_=hm&(col[...,3]>=.5);i2=ndi.distance_transform_edt(~good_,return_distances=False,return_indices=True);low=hm&(col[...,3]<.35);col[low,:3]=col[i2[0][low],i2[1][low],:3]
 tones=[]
 for sl in(1,2,3):
  m=np.isin(who,[i for i,q in enumerate(draw) if q.code//8==sl and not(name=='hero_coat' and q.kind=='tee')])&(col[...,3]>.9);tones.append(round(float(np.median(lin(col[...,:3])[m]@LUM)),4) if m.any() else 0)
 Image.fromarray((col*255).clip(0,255).astype(np.uint8),'RGBA').save(f'{ASSETS}/cast-{name}.webp',quality=88,alpha_quality=90,method=4,exact=True);Image.fromarray((nor*255).clip(0,255).astype(np.uint8)).save(f'{ASSETS}/cast-{name}-normal.webp',quality=84,method=4)
 blob=bytearray();ent=dict(name=name,lods=[],joints=[[round(float(v),5) for v in j] for j in J],eye=[round(float(v),5) for v in EYE_],tones=tones)
 for G in L:
  V=[];I=[];o=0
  for q in G:
   a=np.zeros(len(q.p),VERT);a['p']=np.round(q.p*16000);a['k']=q.code if not(name=='hero_coat' and q.kind=='tee') else UPPER+16;n=q.n/np.maximum(np.linalg.norm(q.n,axis=1,keepdims=True),1e-9);a['n'][:,:3]=np.round(n*127);a['uv']=np.clip(np.round(q.uv*65535),0,65535);a['j']=q.j;a['w']=q.w;V.append(a);I.append(q.tri+o);o+=len(a)
  V=np.concatenate(V);I=np.concatenate(I).reshape(-1);vb=V.tobytes();wide=len(V)>65535;ib=I.astype('<u4' if wide else '<u2').tobytes();ib+=b'\0'*(-len(ib)%4);ent['lods'].append(dict(v=[len(blob),len(V)],i=[len(blob)+len(vb),int(I.size),4 if wide else 2]));blob+=vb+ib
 print({q.name+str(i):len(q.tri) for i,q in enumerate(L[0])},[len(G) and sum(len(q.p) for q in G) for G in L])
 print('BUILT',name,'scale %.2f'%f,'tris',[x['i'][1]//3 for x in ent['lods']],'tones',tones,flush=True);return ent,bytes(blob)
if __name__=='__main__':
 from concurrent.futures import ProcessPoolExecutor
 want=sys.argv[1:] or OUTFITS;solid()
 with ProcessPoolExecutor(3) as pool:done=list(pool.map(build,want))
 castio.install(done)
 A.INFO=castio.info();A.editable(OUTFITS,'ayaan.blend')
