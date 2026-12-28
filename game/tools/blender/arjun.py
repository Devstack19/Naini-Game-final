"""Arjun Rawat: his face, beard and hair, and four sets of clothes, made in Blender from the cast's own body parts.
Run with Blender's Python: python tools/blender/arjun.py. Replaces the figures arjun, arjun_tee, arjun_down and arjun_rain in cast.bin
and cast.json and writes their pictures. The other figures are read, never changed. The editable figures go to blender/arjun.blend."""
import json,math,os,sys
import numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import castio
from castio import ASSETS,VERT
from PIL import Image,ImageFilter
from scipy import ndimage as ndi
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
INFO=castio.info();RAW=castio.blob();BONES=INFO['bones'];IX={b:i for i,b in enumerate(BONES)};CAST={c['name']:c for c in INFO['cast']}
SKIN,UPPER,LOWER,HAIR,SHOE,EYE,OVER=range(7);rng=np.random.default_rng(26)
lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4);srgb=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.clip(c,0,None)**(1/2.4)-.055)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));LUM=np.array((.2126,.7152,.0722))
J0={n:np.array(CAST[n]['joints']) for n in('rohan','youth','visitor','boatman','hero')}
# ---- his skeleton: 1.81 m, wide shoulders, long legs
J=J0['rohan']*.972
for s,k in(('l',-1),('r',1)):
 for b in BONES[IX['clavicle_l' if s=='l' else 'clavicle_r']+1:][:19]:J[IX[b],0]+=k*.011
EYE_=np.array(CAST['rohan']['eye'])*.972
ends={'upperarm':'lowerarm','lowerarm':'hand','thigh':'calf','calf':'foot'}
def refit(p,j,w,S):
 """Carries a vertex from one skeleton to another, bone by bone, by its own weights."""
 out=np.zeros_like(p);tot=np.linalg.norm(J[IX['head']]-J[IX['pelvis']])/np.linalg.norm(S[IX['head']]-S[IX['pelvis']]);k=np.full(len(BONES),tot)
 for s in'lr':
  for a,b in ends.items():k[IX[a+'_'+s]]=np.linalg.norm(J[IX[b+'_'+s]]-J[IX[a+'_'+s]])/np.linalg.norm(S[IX[b+'_'+s]]-S[IX[a+'_'+s]])
 for q in range(4):b=j[:,q];out+=(w[:,q]/255.)[:,None]*(J[b]+(p-S[b])*k[b][:,None])
 return out
class Piece:
 """A part of a figure: game-space points, normals, picture coordinates, weights and triangles."""
 def __init__(s,name,p,n,uv,j,w,tri,code,src):s.name,s.p,s.n,s.uv,s.j,s.w,s.tri,s.code,s.src=name,np.asarray(p,float),np.asarray(n,float),np.asarray(uv,float),np.asarray(j,np.uint8),np.asarray(w,np.uint8),np.asarray(tri,int),code,src
 def keep(s,ok):
  t=s.tri[ok[s.tri].all(1)];u,inv=np.unique(t.reshape(-1),return_inverse=True);return Piece(s.name,s.p[u],s.n[u],s.uv[u],s.j[u],s.w[u],inv.reshape(-1,3),s.code,s.src)
 def copy(s,**k):
  q=Piece(s.name,s.p.copy(),s.n.copy(),s.uv.copy(),s.j.copy(),s.w.copy(),s.tri.copy(),s.code,s.src)
  for a,b in k.items():setattr(q,a,b)
  return q
def labels(v,tri):
 _,w=np.unique(v['p'],axis=0,return_inverse=True);w=w.reshape(-1);t=w[tri];N=w.max()+1;_,l=connected_components(coo_matrix((np.ones(len(t)*2),(np.r_[t[:,0],t[:,1]],np.r_[t[:,1],t[:,2]])),shape=(N,N)),directed=False);return l[w]
def smooth_normals(p,tri):
 _,w=np.unique(np.round(p,5),axis=0,return_inverse=True);w=w.reshape(-1);f=np.cross(p[tri[:,1]]-p[tri[:,0]],p[tri[:,2]]-p[tri[:,0]]);n=np.zeros((w.max()+1,3))
 for q in range(3):np.add.at(n,w[tri[:,q]],f)
 n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12);return n[w]
def lift(fig,name,l,test):
 """One part of an existing figure, fitted to him."""
 v,tri=castio.lod(RAW,CAST[fig],l);L=labels(v,tri);p=v['p']/16000.;ok=np.zeros(len(v),bool)
 for c in np.unique(L):
  m=L==c
  if test(int(v['k'][m][0]),p[m]):ok|=m
 q=Piece(name,refit(p,v['j'],v['w'].astype(float),J0[fig]),v['n'][:,:3]/127.,v['uv']/65535.,v['j'],v['w'],tri,0,fig);return q.keep(ok)
def fields(p):
 """What makes the face his: a square jaw, straight nose, higher cheekbones, a stronger brow, closer ears."""
 e=EYE_;d=np.zeros_like(p);x=p[:,0];y=p[:,1]-e[1];z=p[:,2]-e[2];sx=np.sign(x);ax=np.abs(x);front=ss(.075,.02,z) # z grows backwards from the eyes
 g=lambda cx,cy,cz,rx,ry,rz:np.exp(-((ax-cx)/rx)**2-((y-cy)/ry)**2-((z-cz)/rz)**2)
 d[:,0]+=sx*(.0068*g(.052,-.092,.035,.022,.026,.045)+.0036*g(.056,-.030,.018,.018,.018,.03)-.0040*g(.080,-.020,.085,.02,.05,.04)-.0016*g(.012,-.040,-.01,.010,.018,.03))
 d[:,1]+=-.0055*g(0,-.118,.0,.030,.020,.04)+.0018*g(.030,.014,-.012,.022,.010,.02)*front
 d[:,2]+=-(.0052*g(0,-.112,-.002,.026,.018,.03)+.0040*g(.024,.018,-.012,.024,.010,.02)+.0034*g(0,-.008,-.02,.009,.018,.03)+.0022*g(0,-.040,-.03,.010,.010,.03)+.0024*g(.05,-.028,.0,.016,.016,.03))
 return d
def grown(name,l):
 """Pieces that every outfit shares: head, hands, eyes, brows, lashes."""
 out=[]
 h=lift('rohan','skin',l,lambda k,p:k==SKIN);m=(h.p[:,1]>EYE_[1]-.17);h.p[m]+=fields(h.p[m]);out.append(h.copy(code=SKIN))
 for part,nm in((EYE,'eye'),(HAIR,'brow')):
  q=lift('rohan',nm,l,lambda k,p,part=part:k==part and (p[:,1].max()-p[:,1].min()<.07));q.p+=fields(q.p)*(1 if nm=='brow' else .55)
  if nm=='brow':c=np.array((0,EYE_[1]+.012,0));q.p[:,1]=np.where(q.p[:,1]>EYE_[1]+.006,EYE_[1]+.0135+(q.p[:,1]-EYE_[1]-.0135)*1.35-.001,q.p[:,1])
  out.append(q.copy(code=part))
 return out
def weights_from(p,src):
 from scipy.spatial import cKDTree
 i=cKDTree(src.p).query(p)[1];return src.j[i],src.w[i]
def single(n,bone):j=np.zeros((n,4),np.uint8);j[:,0]=IX[bone];w=np.zeros((n,4),np.uint8);w[:,0]=255;return j,w
def patch(k,uv):return ('new:'+k,uv)
# ---- hair: tapered strips that grow from the scalp in a flow of his own, over a close cap
def scalp(head):
 e=EYE_;c=np.array((0,e[1]+.030,e[2]+.093));p=head.p;d=p-c;y=p[:,1]-e[1];z=p[:,2]-e[2];ear=np.exp(-((np.abs(p[:,0])-.075)/.02)**2-((y+.01)/.032)**2-((z-.095)/.026)**2)
 line=np.where(z<.045,.066-.25*np.clip(np.abs(p[:,0])-.045,0,1),.060-2.3*np.clip(z-.045,0,.10)) # high at the forehead, down behind the ears
 return (y>np.maximum(line,-.052))&(ear<.35)&(y>-.052),c
def hair(head,n,wide,l):
 ok,c=scalp(head);t=head.tri[ok[head.tri].all(1)];P=head.p;ar=np.linalg.norm(np.cross(P[t[:,1]]-P[t[:,0]],P[t[:,2]]-P[t[:,0]]),axis=1);r=np.random.default_rng(7);pick=r.choice(len(t),n,p=ar/ar.sum());b=r.dirichlet((1,1,1),n);root=(P[t[pick]]*b[...,None]).sum(1)
 V=[];N=[];U=[];T=[];e=EYE_;seg=4 if l==0 else 3
 for i,q in enumerate(root):
  o=q-c;nr=o/np.linalg.norm(o);y=q[1]-e[1];z=q[2]-e[2];top=ss(.075,.115,y);frontal=ss(.05,-.01,z);side=1-top
  part=1 if q[0]>-.028 else -1;flow=np.array((part*.80,.10,.12))*top+np.array((0,-.62,.72))*side;flow+=np.array((part*.25,.30,-.42))*frontal*top;flow+=r.normal(0,.20+.14*top,3);flow-=nr*flow@nr*.86;flow/=np.linalg.norm(flow)
  L=(.030+.030*top+.012*frontal*top)*(.8+.45*r.random())*(1 if side<.5 else .62+.3*ss(-.05,.06,y));curl=r.normal(0,.55);w=wide*(.75+.5*r.random())*(.8+.3*top);p=q-nr*.002;d=flow*(1.0)+nr*(.26*top+.10);d/=np.linalg.norm(d);A=np.cross(d,nr);A/=np.linalg.norm(A)+1e-9;k=len(V);var=r.integers(0,4)
  for s in range(seg+1):
   t_=s/seg;wid=w*(1-.62*t_**1.6)*(.55 if s==0 else 1);n_=nr*.75+(p-c)/np.linalg.norm(p-c)*.25+A*.0
   for sgn in(-1,1):V.append(p+A*wid*.5*sgn);N.append(n_+A*sgn*.38);U.append(((var+(.04 if sgn<0 else .96))/4,t_*.98+.01))
   if s<seg:
    p=p+d*L/seg;d=d+(-nr*(.52*top+.10)+np.cross(nr,d)*curl*.34*top+np.array((0,-.12,0)))*(1/seg)*1.25;rad=np.linalg.norm(p-c);d/=np.linalg.norm(d)
    # Never into the head: stay outside the ellipsoid of the skull.
    h=(p-c)/np.array((.0765,.092,.100));f=np.linalg.norm(h)
    if f<1.035:p=c+(p-c)*1.035/f
  for s in range(seg):a=k+s*2;T+=[(a,a+1,a+3),(a,a+3,a+2)]
 V=np.array(V);N=np.array(N);N/=np.linalg.norm(N,axis=1,keepdims=True);j,w=single(len(V),'head');return Piece('hair',V,N,U,j,w,T,HAIR,'new:hair')
def cap(l,grow):
 q=lift('rohan','cap',l,lambda k,p:k==HAIR and p[:,1].max()-p[:,1].min()>.12);c=np.array((0,EYE_[1]+.030,EYE_[2]+.093));d=q.p-c;f=np.linalg.norm(d/np.array((.0765,.092,.100)),axis=1,keepdims=True);q.p=c+d*(1+(np.minimum(f,1.0+grow)/f-1));return q.copy(code=HAIR,p=q.p)
# ---- beard: three thin shells of short hair over a painted shadow
def beard_mask(p):
 e=EYE_;x=np.abs(p[:,0]);y=p[:,1]-e[1];z=p[:,2]-e[2]
 cheek=ss(-.046,-.062,y+.55*np.clip(z-.01,0,.06)-.020*ss(.02,.05,x)*0);jaw=ss(-.142,-.126,y+.10*np.clip(z-.02,0,1));mouth=1-ss(1.18,.86,np.sqrt((x/.0275)**2+((y+.0765)/.0098)**2))*ss(.03,.0,z)
 side=ss(.112,.096,z);under=1-ss(.012,.020,x)*0;top=-.0505+.0045*np.cos(np.clip(x/.028,0,1)*math.pi)-.013*ss(.022,.040,x)+.018*ss(.048,.070,x);m=np.minimum.reduce([ss(top+.004,top-.006,y),jaw,side]);m*=1-ss(.070,.078,z)*ss(-.075,-.055,y);m=np.maximum(m,.8*ss(.062,.068,x)*ss(.046,.056,z)*ss(.080,.072,z)*ss(-.075,-.060,y)*ss(.058,.045,y))
 hollow=ss(.036,.050,x)*ss(-.072,-.055,y)*ss(.050,.02,z) # the cheek above the line stays bare
 return m*mouth*np.where(x>.060,1,1-hollow)*under
def beard(head,l):
 m=beard_mask(head.p);ok=m>.12;base=head.keep(ok);mk=beard_mask(base.p);out=[]
 if not len(base.tri):return out
 a=np.arctan2(base.p[:,0],-(base.p[:,2]-EYE_[2]-.075));v=(base.p[:,1]-EYE_[1]+.155)/.155
 for k,h in enumerate((.0007,.0014,.0022) if l==0 else (.0014,) if l==1 else ()):
  q=base.copy(name='beard',code=HAIR,src='new:beard');q.p=q.p+q.n*h*(.35+.65*mk)[:,None]+np.array((0,-.0006*k,0));q.uv=np.c_[np.clip((a/3.4+.5),.003,.997),np.clip((np.clip(v,.01,.99)+k)/3,.002,.998)];out.append(q)
 return out
# ---- clothes
def axis(p,s):
 A,B,C=J[IX['upperarm_'+s]],J[IX['lowerarm_'+s]],J[IX['hand_'+s]];o=[]
 for a,b,k in((A,B,0),(B,C,1)):
  d=b-a;t=((p-a)@d)/(d@d);c=a+np.clip(t,-.4 if k==0 else 0,1 if k==0 else 1.12)[:,None]*d;o.append((np.linalg.norm(p-c,axis=1),t+k,c))
 m=o[1][0]<o[0][0];return np.where(m,o[1][1],o[0][1]),np.where(m[:,None],o[1][2],o[0][2])
def arm_part(q):
 a=np.isin(q.j,[IX[b+s] for b in('upperarm_','lowerarm_','hand_') for s in'lr'])*q.w;return a.sum(1)/255.
def arm_skin(s,l,cloth):
 """A bare arm from under the sleeve to the edge of the hand: rings along the bones, wrist joined to the wrist of the hand."""
 hd=lift('rohan','skin',l,lambda k,p:k==SKIN and p[:,1].max()<1.3);sg=-1 if s=='l' else 1;hd=hd.keep(hd.p[:,0]*sg>0);A,B,C=(J[IX[b+s]] for b in('upperarm_','lowerarm_','hand_'));ax=(C-B)/np.linalg.norm(C-B);h=(hd.p-B)@ax;edge=h.min();near=hd.p[h<edge+(.012 if l<2 else .03)]
 rc=near.mean(0);m=(28,14,8)[l];n=(26,13,6)[l];up=np.array((0,1.,0));L0,L1=np.linalg.norm(B-A),np.linalg.norm(C-B);end=((rc-B)@ax+.006)/L1
 T_=np.linspace(.42,1+end,n+1);cen=[]
 for t in T_:
  k=np.clip((t-.84)/.32,0,1);p=A+(B-A)*t if t<.84 else B+(C-B)*(t-1) if t>1.16 else (A+(B-A)*.84)*(1-k)**2+B*2*k*(1-k)+(B+(C-B)*.16)*k*k;g=ss(1+end-.42,1+end,t);cen.append(p*(1-g)+(p+(rc-(B+(C-B)*((rc-B)@ax)/L1)))*g)
 cen=np.array(cen);tan=np.gradient(cen,axis=0);tan/=np.linalg.norm(tan,axis=1,keepdims=True);fr=np.array((0,0,-1.));V=[];U=[];jw=[];prof=np.interp(T_,[.3,.55,.85,1.0,1.16,1.35,1.6,1.8,2.0],[.0490,.0485,.0430,.0405,.0432,.0405,.0335,.0285,.0265])
 q=near-rc;q-=np.outer(q@ax,ax);u0=fr-ax*(fr@ax);u0/=np.linalg.norm(u0);v0=np.cross(ax,u0);ang=np.arctan2(q@v0,q@u0);rad=np.linalg.norm(q,axis=1)
 for i,(c,t,d) in enumerate(zip(cen,T_,tan)):
  u=fr-d*(fr@d);u/=np.linalg.norm(u);v=np.cross(d,u);g=ss(1+end-.30,1+end,t)
  for k in range(m+1):
   a=k/m*math.tau;w=np.exp(-((np.angle(np.exp(1j*(ang-a))))/.35)**2);rh=(w@rad)/max(w.sum(),1e-9)*.985;r_=prof[i]*(1+.07*math.cos(a)*(t<1)+.06*math.cos(2*a)*ss(1.3,1.7,t));V.append(c+(u*math.cos(a)+v*math.sin(a))*(r_*(1-g)+rh*g));U.append((k/m,i/n))
   e=ss(.80,1.18,t);f=ss(1.82,2.05,t);jw.append((1-e,e*(1-f),e*f))
 V=np.array(V);F=[];M=m+1
 for i in range(n):
  for k in range(m):a=i*M+k;F+=[(a,a+1,a+M+1),(a,a+M+1,a+M)]
 F=np.array(F);nn=smooth_normals(V,F);out=V-np.repeat(cen,M,0)
 if (nn*out).sum()<0:F=F[:,::-1];nn=-nn
 j=np.zeros((len(V),4),np.uint8);j[:,:3]=[IX[b+s] for b in('upperarm_','lowerarm_','hand_')];w=np.zeros((len(V),4),np.uint8);w[:,:3]=np.round(np.array(jw)*255);w[:,0]+=(255-w.sum(1).astype(int)).astype(np.uint8);return Piece('arm',V,nn,U,j,w,F,SKIN,'new:cloth')
def tee(l):
 """A fitted T-shirt from a jumper: short sleeves, and the forearms of the jumper made into arms."""
 k=lift('youth','tee',l,lambda k,p:k==9);k.p-=k.n*.0052;t=np.zeros(len(k.p));c=k.p.copy()
 for s,sg in(('l',-1),('r',1)):m=(k.p[:,0]*sg>.10);T_,C_=axis(k.p[m],s);t[m]=T_;c[m]=C_
 arm=(arm_part(k)>.5)&(np.abs(k.p[:,0])>.15);sleeve=k.copy(code=UPPER+8);cut=arm&(t>.60);inside=k.tri[(~cut[k.tri]).any(1)];ok=np.zeros(len(k.p),bool);ok[inside.reshape(-1)]=True
 for s in'lr':m=cut&ok&(k.p[:,0]*(-1 if s=='l' else 1)>0);A,B=J[IX['upperarm_'+s]],J[IX['lowerarm_'+s]];sleeve.p[m]-=(t[m]-.60)[:,None]*(B-A)
 sleeve.tri=inside;sleeve=sleeve.keep(ok)
 hem=sleeve.p[:,1]<J[0,1]+.012;sleeve.n=smooth_normals(sleeve.p,sleeve.tri);void=hem;return [sleeve]+[arm_skin(q,l,k) for q in'lr']
def coat(l):return [lift('rohan','jacket',l,lambda k,p:k==9).copy(code=UPPER+8),lift('rohan','inner',l,lambda k,p:k==1).copy(code=UPPER+16)]
def down(l):q=lift('visitor','puffer',l,lambda k,p:k==9);return [q.copy(code=UPPER+8)]
def rain(l):
 """A raincoat: the quilted jacket ironed flat, longer, and flared, with the hood lying on the back."""
 q=lift('visitor','raincoat',l,lambda k,p:k==9);_,w=np.unique(np.round(q.p,5),axis=0,return_inverse=True);w=w.reshape(-1);N=w.max()+1;P=np.zeros((N,3));np.add.at(P,w,q.p);cnt=np.bincount(w);P/=cnt[:,None];t=w[q.tri];E=np.unique(np.sort(np.r_[t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]],1),axis=0);deg=np.bincount(E.reshape(-1),minlength=N);A=coo_matrix((np.ones(len(E)*2),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),shape=(N,N)).tocsr();ec=np.sort(np.r_[t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]],1);u,c=np.unique(ec,axis=0,return_counts=True);rim=np.zeros(N,bool);rim[u[c==1].reshape(-1)]=True
 for _ in range((22,8,2)[l]):P=np.where(rim[:,None],P,P*.45+(A@P)/np.maximum(deg,1)[:,None]*.55)
 q.p=P[w];q.n=smooth_normals(q.p,q.tri);hip=J[0,1];low=np.clip((hip+.12-q.p[:,1])/.17,0,1)*(np.abs(q.p[:,0])<.26);q.p+=q.n*.004;q.p[:,1]-=low*.20;q.p[:,0]*=1+low*.10;q.p[:,2]=q.p[:,2]*(1+low*.10)
 z=J[IX['neck_01']];V=[];F=[];n,m=(20,9) if l==0 else (12,5) if l==1 else (8,3)
 for i in range(n+1):
  a=(i/n-.5)*math.pi*1.25;R=.092
  for k in range(m+1):
   b=k/m*math.pi*1.35-.35;o=.036*max(0.,math.cos(a*.8))**.7*(1+.10*math.sin(a*5+b*2));V.append(z+np.array((math.sin(a)*(R+math.sin(b)*o),.018-.060*max(0.,math.cos(a))*(1-math.cos(b))*.8-.030*(1-max(0.,math.cos(a*.8)))+o*math.cos(b)*.6,math.cos(a)*(R*.92+math.sin(b)*o*1.5)+.012)))
 for i in range(n):
  for k in range(m):a=i*(m+1)+k;F+=[(a,a+1,a+m+2),(a,a+m+2,a+m+1)]
 V=np.array(V);n_=smooth_normals(V,np.array(F));j,w_=single(len(V),'spine_03');h=Piece('hood',V,n_,np.c_[np.repeat(np.arange(n+1)/n,m+1),np.tile(np.arange(m+1)/m,n+1)],j,w_,F,UPPER+8,'new:cloth');return [q.copy(code=UPPER+8),h]
def trousers(l,cargo):
 q=lift('rohan','trousers',l,lambda k,p:k==26).copy(code=LOWER+24);q.p[:,[0,2]]+=q.n[:,[0,2]]*(.004 if cargo else 0)*ss(.10,.35,q.p[:,1])[:,None];out=[q]
 if cargo and l<2:
  for sg,s in((-1,'l'),(1,'r')):
   hip=J[IX['thigh_'+s]];knee=J[IX['calf_'+s]];ax=(knee-hip)/np.linalg.norm(knee-hip);c=hip+(knee-hip)*.60;m=(q.p[:,0]*sg>0)&(np.abs((q.p-c)@ax)<.075);side=np.array((sg*.97,0,.25));side-=ax*(side@ax);side/=np.linalg.norm(side);fw=np.cross(ax,side);R=np.max((q.p[m]-c)@side)
   V=[];U=[];F=[]
   def slab(a0,a1,b0,b1,h0,h1,bev):
    k=len(V);G=8
    for i in range(G+1):
     for g in range(G+1):
      u=a0+(a1-a0)*i/G;v=b0+(b1-b0)*g/G;edge=min(i,G-i,g,G-g);th=h0+(h1-h0)*(0 if edge==0 else min(1,.72+.28*edge/2));bend=u*u*4.2;V.append(c+fw*u+ax*v+side*(R-bend-.002+th));U.append((u/.16+.5,v/.20+.5))
    for i in range(G):
     for g in range(G):a=k+i*(G+1)+g;F.extend([(a,a+1,a+G+2),(a,a+G+2,a+G+1)])
   slab(-.062,.062,-.070,.085,0,.016,.004);slab(-.066,.066,-.082,-.030,.004,.021,.003)
   V=np.array(V);F=np.array(F);f=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);F=F if (f@side).sum()>0 else F[:,::-1];j,w=weights_from(V,q);out.append(Piece('pocket',V,smooth_normals(V,F),U,j,w,F,LOWER+24,'new:pocket'))
 return out
def shoes(l,boot):
 q=lift('rohan' if boot else 'youth','boot' if boot else 'sneaker',l,lambda k,p:k==4).copy(code=SHOE)
 if boot:
  for s in'lr':
   f=J[IX['foot_'+s]];m=(q.p[:,0]*(-1 if s=='l' else 1)>0);up=m&(q.p[:,1]>.075);q.p[up]=np.where(np.array((True,False,True)),f+(q.p[up]-f)*1.03,q.p[up]);low=m&(q.p[:,1]<=.075);q.p[low]+=q.n[low]*.0032
 return [q]
OUTFITS={'arjun':lambda l:coat(l)+trousers(l,True)+shoes(l,True),'arjun_tee':lambda l:tee(l)+trousers(l,False)+shoes(l,False),'arjun_down':lambda l:down(l)+trousers(l,True)+shoes(l,True),'arjun_rain':lambda l:rain(l)+trousers(l,True)+shoes(l,True)}
# ---- pictures drawn for him
NEW={'hair':(512,384),'beard':(1024,768),'pocket':(192,240),'cloth':(256,256)}
def noise2(h,w,sy,sx,seed):r=np.random.default_rng(seed);a=ndi.gaussian_filter(r.random((h,w)),(sy,sx),mode='wrap');a-=a.min();return a/a.max()
def draw(kind):
 w,h=NEW[kind];c=np.zeros((h,w,4));n=np.dstack([np.full((h,w),.5),np.full((h,w),.5),np.ones((h,w))])
 if kind=='hair':
  r=np.random.default_rng(3);q=w//4;tone=np.array((.018,.0125,.0095))
  for k in range(4):
   a=np.zeros((h,q));sh=np.zeros((h,q));t=np.linspace(0,1,h)
   for s in range(46):
    x0=r.uniform(.05,.95);len_=r.uniform(.62,1.0) if abs(x0-.5)<.34 else r.uniform(.4,.8);bow=r.normal(0,.05);x=(x0+(x0-.5)*-.55*t**1.6+bow*np.sin(t*3.1)+.012*np.sin(t*11+s))*q;wd=r.uniform(1.3,2.7)*(1-.55*t);l_=r.uniform(.45,1.7);yy=np.arange(q)[None];g=np.exp(-((yy-x[:,None])/wd[:,None])**2)*(ss(len_,len_-.22,t))[:,None];sh=np.where(g>a,l_,sh);a=np.maximum(a,g)
   c[:,k*q:(k+1)*q,:3]=tone*np.maximum(sh,.3)[...,None];c[:,k*q:(k+1)*q,3]=ss(.18,.62,a)
  c[...,:3]=srgb(c[...,:3])
 elif kind=='beard':
  H=h//3;r=np.random.default_rng(5)
  for k,(count,wd) in enumerate(((26000,1.1),(15000,1.0),(6500,.9))):
   g=np.zeros((H,w));m=count;x=r.integers(0,w,m);y=r.integers(0,H-9,m);l_=r.integers(4,9,m);v=r.uniform(.75,1.2,m);sl=r.normal(0,.35,m)
   for i in range(9):on=l_>i;np.maximum.at(g,(y[on]+i,(x[on]+sl[on]*i).astype(int)%w),v[on]*(1-.05*i))
   a=ndi.gaussian_filter(g,(0,.55*wd));a/=np.percentile(a[a>0],82);yy=slice(k*H,(k+1)*H);tone=np.array((.021,.014,.0105))*(1+.5*k);c[yy,:,:3]=srgb(tone*(.55+.75*noise2(H,w,3,.8,k)[...,None]*1.4));c[yy,:,3]=np.clip(a,0,1)
 elif kind=='pocket':
  t=.5+.25*np.sin(np.arange(w)*1.1)+.25*np.sin(np.arange(h)*1.1)[:,None];c[...,:3]=srgb((.075+.018*t+.022*noise2(h,w,5,5,1))[...,None]*np.ones(3));c[...,3]=1
  for y in(.06,.36,.40,.965):c[int(y*h):int(y*h)+2,:,:3]*=.62
  for x in(.10,.90):c[:,int(x*w):int(x*w)+2,:3]*=.62
  yy,xx=np.mgrid[:h,:w]
  for x in(.28,.72):m=(xx-x*w)**2+(yy-.31*h)**2<30;c[m,:3]=srgb(np.array((.05,.045,.035)))*1
 else:c[...,:3]=.5+.03*noise2(h,w,2,2,2)[...,None];c[...,3]=1
 return c,n
SRC={}
def source(k):
 if k not in SRC:
  if k.startswith('new:'):SRC[k]=draw(k[4:])
  else:
   c=np.asarray(Image.open(f'{ASSETS}/cast-{k}.webp').convert('RGBA'),float)/255;n=np.asarray(Image.open(f'{ASSETS}/cast-{k}-normal.webp').convert('RGB').resize(c.shape[1::-1],Image.BICUBIC),float)/255;SRC[k]=(c,n)
 return SRC[k]
def rects(uv,tri):
 """Boxes that hold the islands of a part, joined where they overlap."""
 _,i=np.unique(np.round(uv*8192).astype(int)@np.array((100000,1)),return_inverse=True);i=i.reshape(-1);t=i[tri];n=i.max()+1;_,l=connected_components(coo_matrix((np.ones(len(t)*2),(np.r_[t[:,0],t[:,1]],np.r_[t[:,1],t[:,2]])),shape=(n,n)),directed=False);L=l[i];used=np.unique(tri);ids=np.unique(L[used]);B=[[*uv[used][L[used]==q].min(0),*uv[used][L[used]==q].max(0)] for q in ids];M=[{q} for q in ids];go=True
 while go:
  go=False
  for a in range(len(B)):
   for b in range(a+1,len(B)):
    A,C=B[a],B[b];u=[min(A[0],C[0]),min(A[1],C[1]),max(A[2],C[2]),max(A[3],C[3])];ar=lambda r:(r[2]-r[0]+.003)*(r[3]-r[1]+.003)
    if ar(u)<=ar(A)+ar(C)+1e-9:B[a]=u;B.pop(b);M[a]|=M.pop(b);go=True;break
   if go:break
 of=np.full(L.max()+1,-1);[of.__setitem__(list(m),k) for k,m in enumerate(M)];return B,np.where(np.isin(np.arange(len(uv)),used),of[L],-1)
def pack(sizes,W):
 """Shelves, tallest first."""
 o=sorted(range(len(sizes)),key=lambda i:-sizes[i][1]);x=y=h=0;at={}
 for i in o:
  w_,h_=sizes[i]
  if x+w_>W:x=0;y+=h;h=0
  if y+h_>W or w_>W:return None
  at[i]=(x,y);x+=w_;h=max(h,h_)
 return at
def raster(size,P):
 pos=np.zeros((size,size,3));who=np.full((size,size),-1,int)
 for k,q in enumerate(P):
  uv=q.uv*size-.5
  for t in q.tri:
   a,b,c=uv[t];lo=np.floor(np.minimum(np.minimum(a,b),c)-1).astype(int).clip(0);hi=np.ceil(np.maximum(np.maximum(a,b),c)+1).astype(int).clip(None,size-1)
   if (hi<=lo).any():continue
   xx,yy=np.meshgrid(np.arange(lo[0],hi[0]+1),np.arange(lo[1],hi[1]+1));D=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1])
   if abs(D)<1e-9:continue
   u=((b[1]-c[1])*(xx-c[0])+(c[0]-b[0])*(yy-c[1]))/D;v=((c[1]-a[1])*(xx-c[0])+(a[0]-c[0])*(yy-c[1]))/D;w=1-u-v;m=(u>-.06)&(v>-.06)&(w>-.06)
   if m.any():pos[yy[m],xx[m]]=u[m][:,None]*q.p[t[0]]+v[m][:,None]*q.p[t[1]]+w[m][:,None]*q.p[t[2]];who[yy[m],xx[m]]=k
 return pos,who
PAINT={'trousers':(74,76,50),'pocket':(74,76,50),'jacket':(178,84,38),'inner':(20,21,23),'tee':(20,21,23),'puffer':(34,58,74),'raincoat':(196,160,46),'hood':(196,160,46),'boot':(88,60,38),'sneaker':(206,204,196)}
def build(name):
 L=[]
 for l in range(3):
  G=grown(name,l);h=G[0];G+=[cap(l,(.055,.09,.12)[l])]+([hair(h,2300,.0135,0)] if l==0 else [hair(h,420,.022,1)] if l==1 else [])+beard(h,l)+OUTFITS[name](l);L.append(G)
 # One picture for all three levels: every part keeps its own pixels, cut out and packed again.
 keys={};boxes=[]
 for l,G in enumerate(L):
  for q in G:
   k=(q.name,q.src);keys.setdefault(k,[]).append(q)
 jobs=[]
 for (nm,src),Q in keys.items():
  if src.startswith('new:'):R=[[0,0,1,1]];own=np.zeros(sum(len(q.uv) for q in Q),int)
  else:uv=np.concatenate([q.uv for q in Q]);o=np.cumsum([0]+[len(q.uv) for q in Q]);R,own=rects(uv,np.concatenate([q.tri+o[i] for i,q in enumerate(Q)]))
  H,W=source(src)[0].shape[:2]
  cut=np.cumsum([0]+[len(q.uv) for q in Q])
  for i,q in enumerate(Q):q.own=own[cut[i]:cut[i+1]]
  for k,r in enumerate(R):jobs.append((Q,src,r,W,H,k))
 f=1.0;pad=3
 while True:
  sizes=[(int(math.ceil((r[2]-r[0])*W*f*(1.0 if s[:4]=='new:' else 1)))+2*pad+1,int(math.ceil((r[3]-r[1])*H*f))+2*pad+1) for _,s,r,W,H,_k in jobs];at=pack(sizes,2048)
  if at:break
  f*=.965
 S=2048;col=np.zeros((S,S,4));nor=np.dstack([np.full((S,S),.5),np.full((S,S),.5),np.ones((S,S))])
 for i,(Q,src,r,W,H,box) in enumerate(jobs):
  c,n=source(src);x,y=at[i];w,h=sizes[i];X=(np.arange(w)-pad+.5)/f+r[0]*W-.5;Y=(np.arange(h)-pad+.5)/f+r[1]*H-.5;g=np.meshgrid(Y.clip(0,H-1),X.clip(0,W-1),indexing='ij')
  for a,out in((c,col),(n,nor)):
   if f<.8:a=ndi.gaussian_filter(a,(.35/f,.35/f,0))
   for ch in range(out.shape[2]):out[y:y+h,x:x+w,ch]=ndi.map_coordinates(a[...,ch],g,order=1)
  for q in Q:
   ok=q.own==box;q.new=getattr(q,'new',q.uv.copy());q.new[ok]=((q.uv[ok]-np.array(r[:2]))*np.array((W,H))*f+np.array((x+pad,y+pad)))/S
 for G in L:
  for q in G:q.uv=q.new
 # ---- paint, by place on the body
 pos,who=raster(S,L[0]);A=lin(col[...,:3]);names=[q.name for q in L[0]];on=lambda *k:np.isin(who,[i for i,n in enumerate(names) if n in k])
 for part,c in PAINT.items():
  m=on(part)
  if not m.any():continue
  l_=A[m]@LUM;t=np.median(l_);c=lin(np.array(c)/255.);k=np.minimum(l_/max(t,1e-3),2.4)
  if part in('tee','inner'):k=1+.0*k+.10*(noise2(S,S,1.2,1.2,11)[m]-.5)
  elif part in('trousers','raincoat','puffer'):k=1+(k-1)*(.42 if part=='trousers' and name!='arjun_tee' else .75 if part!='raincoat' else .10)
  else:k=1+(k-1)*.8
  if part=='trousers' and name=='arjun_tee':c=lin(np.array((52,70,98))/255.)
  if part=='boot':y=pos[...,1][m];sole=ss(.024,.020,y);k=k*(1-.12*noise2(S,S,4,4,5)[m]);A[m]=(c*k[:,None])*(1-sole[:,None])+np.array((.012,.012,.012))*sole[:,None];col[...,3][m]=.5;continue
  A[m]=c*k[:,None];col[...,3][m]=.5 if part in('boot','sneaker') else 1
 if name=='arjun_rain':m=on('raincoat','hood');nor[m]=nor[m]*.15+np.array((.5,.5,1))*.85
 if name=='arjun': # contrast yoke, dark side panels, zip and a small mountain on the chest
  m=on('jacket');p=pos;y=p[...,1];ny=J[IX['spine_03'],1];dark=lin(np.array((44,48,50))/255.);yoke=m&(y>ny+.055+.02*np.cos(p[...,0]*9));l_=(A@LUM)/max(np.median(A[m]@LUM),1e-3);A[yoke]=dark*np.minimum(l_[yoke],2.)[:,None]*1.0;col[...,3][yoke]=.5
  bx,by=p[...,0]-.085,y-(ny+.012);tri_=m&(p[...,2]<0)&(by>-.012)&(by<.012-np.abs(bx)*.95)&(np.abs(bx)<.025);A[tri_]=lin(np.array((226,214,188))/255.);tri_&=(by>.001-np.abs(bx-.004)*.2)&(np.abs(bx)<.009);A[tri_]=lin(np.array((246,246,242))/255.);col[...,3][m&(np.abs(bx)<.03)&(np.abs(by)<.02)&(p[...,2]<0)]=.5
 # Skin: his own tone, sun on nose and cheeks, pores, a shadow where he shaves and one old scar through the left brow.
 m=on('skin','arm');e=EYE_;x,y,z=pos[...,0],pos[...,1]-e[1],pos[...,2]-e[2];l_=A@LUM;sk=on('skin')
 face=sk&(y>-.16);tone=lin(np.array((158,107,77))/255.);k=l_/np.median(l_[sk]);k=1+(np.clip(k,.05,1.9)-1)*.92;warm=A/np.maximum(l_[...,None],1e-4);warm=warm/np.median(warm[sk],axis=0);newc=tone*k[...,None]*(warm*.8+.2)
 if on('arm').any():a=on('arm');q=1+.07*(noise2(S,S,9,9,21)-.5)+.05*(noise2(S,S,1.3,1.3,22)-.5);newc[a]=tone*q[a][:,None]*1.02;nor[a]=(.5,.5,1)
 sun=(np.exp(-((np.abs(x)-.046)/.018)**2-((y+.034)/.016)**2)*.8+np.exp(-(x/.012)**2-((y+.034)/.016)**2))*(z<.03)*face;newc*=1+sun[...,None]*np.array((.10,-.05,-.10))
 fine=noise2(S,S,.8,.8,31)-.5;blot=noise2(S,S,12,12,32)-.5;newc*=(1+.10*fine*m+.12*blot*m)[...,None]
 b=np.zeros((S,S));b[sk]=beard_mask(pos[sk]);stub=b*(.62+.6*(noise2(S,S,.75,.75,33)-.35));newc=newc*(1-(stub.clip(0,.88))[...,None])+np.array((.018,.012,.009))*stub.clip(0,.88)[...,None]
 arch=.0185+.0065*np.clip((np.abs(x)-.012)/.022,0,1)-.010*np.clip((np.abs(x)-.040)/.02,0,1);bw=np.exp(-((y-arch)/.0036)**2)*ss(.011,.017,np.abs(x))*ss(.060,.050,np.abs(x))*(z<.04)*face*(.45+.5*noise2(S,S,.7,1.4,41));newc=newc*(1-bw[...,None])+np.array((.018,.012,.009))*bw[...,None]
 pp=pos[sk];tmp=Piece('t',pp,pp,pp[:,:2],np.zeros((len(pp),4)),np.zeros((len(pp),4)),[],0,'');hs=np.zeros((S,S));hs[sk]=scalp(tmp)[0];hs=ndi.gaussian_filter(hs,5)*sk;newc=newc*(1-.9*hs[...,None])+np.array((.016,.011,.0085))*.9*hs[...,None]
 scar=(np.abs((x+.041)*.94+(y-.019)*.34)<.0011)&(np.abs(y-.019)<.009)&face&(z<.03);newc=np.where(ndi.gaussian_filter(scar.astype(float),1.0)[...,None]>.25,newc*.4+tone*1.45*.6,newc)
 lip=face&(A[...,0]>1.75*A[...,1]*np.median(A[sk][:,1]/A[sk][:,0]) if False else np.zeros_like(face));A[m]=newc[m];del lip
 br=on('brow');A[br]=np.minimum(A[br],1)*np.array((.42,.36,.32));cp=on('cap');A[cp]=np.array((.017,.0118,.009))*(.55+.9*np.clip((l_[cp]/max(np.median(l_[cp]),1e-3)),.2,2))[:,None];col[...,:3]=srgb(np.clip(A,0,1))
 cover=who>=0;idx=ndi.distance_transform_edt(~cover,return_distances=False,return_indices=True);d=ndi.distance_transform_edt(~cover);g=(~cover)&(d<6);col[g]=col[idx[0][g],idx[1][g]];nor[g]=nor[idx[0][g],idx[1][g]];void=(~cover)&(d>=6);col[void]=(.3,.22,.18,1)
 # The beard and the hairline thin out instead of ending at an edge.
 bd=on('beard');bm=beard_mask(pos[bd]);col[...,3][bd]*=ss(.22,.80,bm+.35*(noise2(S,S,1.6,1.6,51)[bd]-.5));cp=on('cap');hy=pos[cp];yy=hy[:,1]-e[1];zz=hy[:,2]-e[2];line=np.where(zz<.045,.066-.25*np.clip(np.abs(hy[:,0])-.045,0,1),.060-2.3*np.clip(zz-.045,0,.10));col[...,3][cp]=ss(-.010,.006,yy-np.maximum(line,-.06)+.012*(noise2(S,S,1.0,1.0,52)[cp]-.5))
 # Only hair may be cut out by alpha.
 hm=on('hair','beard','cap','brow');good=hm&(col[...,3]>=.5);i2=ndi.distance_transform_edt(~good,return_distances=False,return_indices=True);low=hm&(col[...,3]<.35);col[low,:3]=col[i2[0][low],i2[1][low],:3]
 tones=[]
 for sl in(1,2,3):m=np.isin(who,[i for i,q in enumerate(L[0]) if q.code//8==sl])&(col[...,3]>.9);tones.append(round(float(np.median(lin(col[...,:3])[m]@LUM)),4) if m.any() else 0)
 Image.fromarray((col*255).clip(0,255).astype(np.uint8),'RGBA').save(f'{ASSETS}/cast-{name}.webp',quality=88,alpha_quality=90,method=6,exact=True);Image.fromarray((nor*255).clip(0,255).astype(np.uint8)).resize((1024,1024),Image.LANCZOS).save(f'{ASSETS}/cast-{name}-normal.webp',quality=88,method=6)
 blob=bytearray();ent=dict(name=name,lods=[],joints=[[round(float(v),5) for v in j] for j in J],eye=[round(float(v),5) for v in EYE_],tones=tones)
 for G in L:
  V=[];I=[];o=0
  for q in G:
   a=np.zeros(len(q.p),VERT);a['p']=np.round(q.p*16000);a['k']=q.code;n=q.n/np.maximum(np.linalg.norm(q.n,axis=1,keepdims=True),1e-9);a['n'][:,:3]=np.round(n*127);a['uv']=np.clip(np.round(q.uv*65535),0,65535);a['j']=q.j;a['w']=q.w;V.append(a);I.append(q.tri+o);o+=len(a)
  V=np.concatenate(V);I=np.concatenate(I).reshape(-1);vb=V.tobytes();ib=I.astype('<u2').tobytes();assert len(V)<65536;ib+=b'\0'*(-len(ib)%4);ent['lods'].append(dict(v=[len(blob),len(V)],i=[len(blob)+len(vb),int(I.size),2]));blob+=vb+ib
 print('BUILT',name,'scale %.2f'%f,'tris',[e['i'][1]//3 for e in ent['lods']],'tones',tones,flush=True);return ent,bytes(blob)
def install(done):
 """The new figures go behind everything else, so nothing that was there moves."""
 info=castio.info();raw=bytearray(castio.blob());old=[c for c in info['cast'] if c['name'] in OUTFITS]
 if old:raw=raw[:min(l['v'][0] for c in old for l in c['lods'])]
 info['cast']=[c for c in info['cast'] if c['name'] not in OUTFITS]
 for e,b in done:
  for l in e['lods']:l['v'][0]+=len(raw);l['i'][0]+=len(raw)
  raw+=b;info['cast'].append(e)
 open(f'{ASSETS}/cast.bin','wb').write(raw);json.dump(info,open(f'{ASSETS}/cast.json','w'),separators=(',',':'));print('cast.bin',len(raw))
if __name__=='__main__':
 from concurrent.futures import ProcessPoolExecutor
 with ProcessPoolExecutor(4) as pool:done=list(pool.map(build,OUTFITS))
 install(done)
 # The editable source: the four figures side by side with their bones, for Blender and for a later move to another engine.
 import bpy
 bpy.ops.wm.read_factory_settings(use_empty=True);to=lambda v:(-v[0],v[2],v[1])
 for k,n in enumerate(OUTFITS):
  o,c,v,i=castio.scene(n);arm=bpy.data.armatures.new(n+'_rig');a=bpy.data.objects.new(n+'_rig',arm);bpy.context.collection.objects.link(a);bpy.context.view_layer.objects.active=a;bpy.ops.object.mode_set(mode='EDIT');E={}
  for b,j,q in zip(BONES,c['joints'],INFO['parents']):
   e=arm.edit_bones.new(b);e.head=to(j);kid=[x for x,y in enumerate(INFO['parents']) if y==IX[b]];e.tail=to(c['joints'][kid[0]]) if kid else tuple(np.array(to(j))+np.array((0,0,.03)));E[b]=e
   if (np.array(e.tail)-np.array(e.head)).__abs__().sum()<1e-4:e.tail=tuple(np.array(e.head)+np.array((0,0,.02)))
   if q>=0:e.parent=E[BONES[q]]
  bpy.ops.object.mode_set(mode='OBJECT')
  for b in BONES:o.vertex_groups.new(name=b)
  for q in range(4):
   for b in np.unique(v['j'][:,q]):
    m=(v['j'][:,q]==b)&(v['w'][:,q]>0)
    for w in np.unique(v['w'][m,q]):o.vertex_groups[BONES[b]].add(np.nonzero(m&(v['w'][:,q]==w))[0].tolist(),float(w)/255,'ADD')
  o.modifiers.new('rig','ARMATURE').object=a;o.parent=a;a.location.x=k*1.4
 out=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','blender');os.makedirs(out,exist_ok=True)
 for i in bpy.data.images:
  if i.filepath:i.pack()
 bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(os.path.join(out,'arjun.blend')),compress=True)
