# Furniture and fittings of the lakeside residence and the better hotel rooms: warm stone, walnut, brass, linen and looped wool.
# The rooms in the owner's reference pictures set the standard of finish. Every piece here is drawn anew.
from shape import *
from props_home import knob,leaf,pillowcase,quilt,mattress,solids
S={}
def prop(f):S[f.__name__]=f;return f
def lit(f):S[f.__name__]=(lambda p:(setattr(p,'lit',True),f(p)));return f
WAL='walnut:6e4a32';WALD='walnut:4b3324';BRASS='steel:c79a4e/.8';BLK='enamel:16171a/3';BLKM='steel:26282b/1.2';LIN='linen:cfc3b0*';BOU='boucle:e2d9ca*';WHITE='enamel:efece6/2.5';LED='glow:ffd49a/2';TAUPE='enamel:a3978a/3.2';STONE='botticino:d8c6ae/1.6';CAL='calacatta:efece8/1.3'
def rounded(w,d,r,n=6):return [(cx+cos(a)*r,cz+sin(a)*r) for cx,cz,a0 in((w/2-r,d/2-r,0),(-w/2+r,d/2-r,pi/2),(-w/2+r,-d/2+r,pi),(w/2-r,-d/2+r,pi*1.5)) for a in[a0+i*pi/2/n for i in range(n+1)]]
def blob(R,k,n=64,sx=1,sz=1,ph=0):return [((R*(1+k*(.55*cos(2*a+ph)+.35*cos(3*a+ph*1.7+.6))))*cos(a)*sx,(R*(1+k*(.55*cos(2*a+ph)+.35*cos(3*a+ph*1.7+.6))))*sin(a)*sz) for a in[tau*i/n for i in range(n)]]
# A soft block: a box whose faces swell a little, with piping along the seams.
def soft(p,x,y,z,w,h,d,m,r=.05,swell=.02,pipe=None,ry=0,rx=0,rz=0,sag=0,n=9):
 V=[];F=[];key={}
 def at(a,b,c): # a point of the cube -1..1, rounded off and puffed out
  q=[a*w/2,b*h/2,c*d/2];i=[max(-(s/2-r),min(s/2-r,v)) for v,s in zip(q,(w,h,d))];e=[u-v for u,v in zip(q,i)];l=hyp(*e) or 1;k=[u+v/l*r if l>1e-9 and any(e) else o for u,v,o in zip(i,e,q)]
  g=(1-a*a)*(1-c*c) if abs(b)>.999 else (1-b*b)*(1-c*c) if abs(a)>.999 else (1-a*a)*(1-b*b);s=swell*g;D=[a if abs(a)>.999 else 0,b if abs(b)>.999 else 0,c if abs(c)>.999 else 0];k=[u+v*s for u,v in zip(k,D)]
  if sag and b>0:k[1]-=sag*(1-(k[0]/(w/2))**2)*(1-(k[2]/(d/2))**2)
  return tuple(k)
 ts=[-1,*[-1+2*(r*(.35+.65*i)/w if False else 0) for i in()],*[(-1+2*i/n) for i in range(1,n)],1]
 def grid_(f,W,H):
  # Lines close to the edges carry the rounding.
  def line(L):e=min(.9,r/L*2);return [-1,-1+e*.12,-1+e*.4,-1+e]+[(-1+e)+(2-2*e)*i/n for i in range(1,n)]+[1-e,1-e*.4,1-e*.12,1]
  A,B=line(W),line(H);I=[]
  for a in A:
   row=[]
   for b in B:
    v=f(a,b);k=tuple(round(c,5) for c in v)
    if k not in key:key[k]=len(V);V.append(at(*v))
    row.append(key[k])
   I.append(row)
  for i in range(len(A)-1):
   for j in range(len(B)-1):F.append([I[i][j],I[i][j+1],I[i+1][j+1],I[i+1][j]])
 grid_(lambda a,b:(a,1,b),w,d);grid_(lambda a,b:(b,-1,a),d,w);grid_(lambda a,b:(b,a,1)[:] if False else (b,a,1),h,w);grid_(lambda a,b:(a,b,-1),w,h);grid_(lambda a,b:(1,b,a)[:] if False else (1,a,b),h,d);grid_(lambda a,b:(-1,b,a),d,h)
 bm=bmesh.new();q=[bm.verts.new(v) for v in V]
 for f in F:
  if len(set(f))>=3:
   try:bm.faces.new([q[i] for i in dict.fromkeys(f)])
   except ValueError:pass
 bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.verts.index_update();F=[[v.index for v in f.verts] for f in bm.faces];V=[v.co[:] for v in bm.verts];bm.free()
 with p.at(x,y,z,ry,rx,rz):
  p.add(V,F,m)
  if pipe:
   c=r*.29
   for s in(1,-1):p.tube([(a,s*(h/2-c)-(sag*0),b) for a,b in rounded(w-c*2,d-c*2,r)],.0042,pipe,5,closed=True)
def feet(p,xs,zs,h=.06,m=BLKM):
 for x in xs:
  for z in zs:p.box(x,h/2,z,.05,h,.05,m,r=.005)
@prop
def sofa_lux(p): # 2.7 m, two deep cushions between square arms. The sitter looks to +z.
 W=2.7;D=1.02;soft(p,0,.185,0,W-.02,.23,D-.02,LIN,.03,.004);feet(p,(-1.2,0,1.2),(-.38,.38))
 for e in(-1,1):
  soft(p,e*(W/2-.15),.335,.0,.30,.55,D,LIN,.045,.010,pipe='linen:b8ab97*');soft(p,e*.525,.375,.09,1.045,.19,.80,LIN,.05,.022,pipe='linen:b8ab97*',sag=.012);soft(p,e*.525,.62,-.27,1.03,.42,.20,LIN,.07,.035,rx=-.16,pipe='linen:b8ab97*')
 soft(p,0,.44,-.43,W-.60,.56,.15,LIN,.04,.004)
@prop
def sofa_low(p): # the longer, softer one in pale looped wool, with a chaise at its right end
 soft(p,0,.20,0,2.9,.26,1.0,BOU,.06,.006);feet(p,(-1.3,0,1.3),(-.36,.36),.07,WAL)
 for i in(-1,0,1):soft(p,i*.86,.40,.08,.85,.20,.82,BOU,.075,.03,sag=.014);soft(p,i*.86,.64,-.30,.84,.42,.24,BOU,.10,.045,rx=-.18)
 for e in(-1,1):soft(p,e*1.40,.40,.0,.22,.42,.98,BOU,.10,.02)
 soft(p,0,.46,-.45,2.7,.52,.13,BOU,.055,.004)
@prop
def cushion_a(p):p.pad(0,.0,0,.48,.17,.46,'linen:8b8177*',n=11,puff=.45,pinch=.07,pipe=(.004,'linen:8b8177*'))
@prop
def cushion_b(p): # woven checks
 p.pad(0,0,0,.44,.16,.42,'cotton:e6e0d4',n=11,puff=.45,pinch=.07);V=len(p.V);F=p.F;d=mat_of('cotton:e6e0d4')
 for i,f in enumerate(F):
  c=[sum(p.V[v][k] for v in f)/len(f) for k in(0,2)];a=(int((c[0]+9)*36)%2)^(int((c[1]+9)*36)%2);p.C[i]=linear(0x26272a if a else 0xe6e0d4)
@prop
def bolster(p):p.lathe(0,.0,0,[(0,-.31),(.07,-.31),(.092,-.29),(.098,-.25),(.098,.25),(.092,.29),(.07,.31),(0,.31)],LIN,24,rz=pi/2);[p.lathe(e*.312,0,0,[(0,-.006),(.018,-.005),(.018,.005),(0,.006)],LIN,12,rz=pi/2) for e in(-1,1)]
def thrown(p,m,w,d,at,cols,seed,ry=0,frames=46,stiff=2,tuck=0):
 V,F=grid(w,d,26,30,0,.02,random.Random(seed));V=[(x*cos(ry)+z*sin(ry)+at[0],y+at[1]+.02*sin(x*9+seed),-x*sin(ry)+z*cos(ry)+at[2]) for x,y,z in V];V=drape(V,F,cols,frames=frames,stiff=stiff,mass=.3,pins=[i for i in range(len(V)) if i%31<tuck] or None);cloth(p,V,F,m,thick=.010)
@prop
def throw_sofa(p): # a knitted throw tucked behind the seat cushion of sofa_lux and hanging over its front edge
 thrown(p,'boucle:8f9299*',.62,1.10,(0,.485,.36),[block(0,.365,.09,1.6,.22,.82,.05),block(0,.185,0,1.6,.23,1.02,.03)],5,0,tuck=3)
@prop
def chair_boucle(p): # a round tub chair on a hidden swivel; the sitter looks to +z
 p.cyl(0,.03,0,.24,.05,BLKM,n=28);p.lathe(0,.05,0,[(0,0),(.36,0),(.41,.05),(.42,.16),(.38,.24),(0,.25)],BOU,36);p.lathe(0,.29,.05,[(0,0),(.30,0),(.345,.045),(.34,.11),(.27,.150),(0,.158)],BOU,34)
 P=[(sin(a)*.36,.43+.13*(-cos(a)*.5+.5)**1.2,-cos(a)*-.36*-1) for a in[pi*.30+i*(tau-pi*.60)/26 for i in range(27)]];P=[(x,y,z) for x,y,z in P];p.tube(P,lambda t:.118-.030*abs(2*t-1)**3,BOU,14);p.tube([(x*1.02,y-.15,z*1.02) for x,y,z in P],lambda t:.105-.02*abs(2*t-1)**3,BOU,12)
 p.pad(.02,.60,-.17,.40,.15,.34,'linen:cdbfa8',n=9,rx=-1.05,puff=.45)
@prop
def chair_wing(p): # high back, upholstered in one sweep; the sitter looks to +z
 p.cyl(0,.03,0,.23,.05,BLKM,n=28);p.cyl(0,.12,0,.035,.16,BLKM,n=12);soft(p,0,.33,.04,.66,.24,.74,LIN,.08,.02);soft(p,0,.45,.07,.50,.13,.62,LIN,.055,.02,sag=.01);soft(p,0,.78,-.32,.62,.74,.20,LIN,.085,.02,rx=-.17)
 for e in(-1,1):soft(p,e*.33,.47,.0,.15,.34,.72,LIN,.07,.012,rx=-.04);soft(p,e*.30,.86,-.24,.12,.48,.26,LIN,.055,.01,rx=-.16)
 soft(p,0,1.0,-.245,.42,.20,.10,LIN,.045,.02,rx=-.17)
@prop
def pouf(p):
 p.lathe(0,0,0,[(0,0),(.27,0),(.30,.02),(.305,.36),(.29,.40),(.22,.425),(0,.43)],'twill:1d1e22*',40);r=p.rng
 for i in range(110):
  a=r.random()*tau;y=.04+r.random()*.33;s=.012+r.random()*.022;top=i%4==0;c=['e9e3d6','c97f5a','8f9a8a','d8b98a'][i%4]
  if top:R=r.random()**.5*.25;p.slab(sin(a)*R,.428-(R/.30)**2*.006,cos(a)*R,[(s*(.7+.5*r.random())*cos(k*tau/5+a),s*(.7+.5*r.random())*sin(k*tau/5+a)) for k in range(5)],.004,'twill:'+c,r=0)
  else:p.slab(sin(a)*.306,y,cos(a)*.306,[(s*(.7+.5*r.random())*cos(k*tau/5+a),s*(.7+.5*r.random())*sin(k*tau/5+a)) for k in range(5)],.004,'twill:'+c,r=0,ry=a,rx=pi/2)
@lit
def table_marble(p): # a pebble of marble on two leaning blades and a drum
 p.slab(0,.385,0,blob(.56,.16,72,1.25,.80),.045,CAL,r=.016,seg=4);p.slab(.36,.18,.05,rounded(.055,.42,.02),.36,CAL,r=.006,rz=-.10);p.slab(-.30,.18,-.12,rounded(.40,.055,.02),.36,CAL,r=.006,rx=.08);p.cyl(-.16,.18,.18,.12,.36,BLK,n=30,r=.006)
@lit
def rug_maze(p): # 3.6 x 2.6 m, cut in squares, 14 mm of pile
 p.slab(0,.007,0,rounded(3.6,2.6,.02,2),.014,'maze:7c6650',r=.005)
@lit
def rug_plain(p):
 p.slab(0,.006,0,rounded(3.0,2.2,.02,2),.012,'rug:b9aa94*',r=.005)
 for e in(-1,1):p.slab(0,.0075,e*.98,rounded(2.9,.05,.01,1),.012,'rug:7d6c58',r=.002)
def chain(p,a,b,m,L=.045,r=.0035):
 a,b=Vector(a),Vector(b);d=b-a;n=max(1,int(d.length/(L*.74)));u=d.normalized();s=u.orthogonal().normalized();t=u.cross(s)
 for i in range(n):
  c=a+d*((i+.5)/n);q=s if i%2 else t;p.tube([c+u*(cos(k*tau/12)*L/2)+q*(sin(k*tau/12)*L*.30) for k in range(12)],r,m,5,closed=True)
@prop
def swing_lux(p): # hangs from y=0 at the ceiling, seat .44 above a floor 2.62 m below; the sitters look to +z. It swings about its top.
 Y=-2.62;W=1.95
 for x in(-1,1):
  p.box(x*.86,-.012,0,.16,.024,.10,BLKM,r=.005);p.tube([(x*.86-.03,-.02,0),(x*.86-.03,-.055,0),(x*.86,-.075,0),(x*.86+.03,-.055,0),(x*.86+.03,-.02,0)],.007,BLKM,7)
  for z in(-1,1):chain(p,(x*.86,-.075,0),(x*.90,Y+.52,z*.37),'steel:3a3c40/1.2');p.tube([(x*.90,Y+.54,z*.37),(x*.90,Y+.30,z*.37)],.011,BRASS,9);p.box(x*.90,Y+.29,z*.37,.06,.035,.06,BRASS,r=.005);p.box(x*.90,Y+.52,z*.37,.03,.03,.03,BRASS,r=.006)
 p.box(0,Y+.335,0,W,.055,.86,WAL,r=.014,seg=3);p.box(0,Y+.30,0,W-.2,.03,.7,WALD,r=.006);soft(p,0,Y+.43,.03,W-.14,.13,.76,LIN,.045,.014,pipe='linen:b8ab97*',sag=.008)
 # A back of woven cane in a bent walnut frame, and low cane ends.
 fr=[(-W/2+.04,Y+.36,-.40),(-W/2+.04,Y+.74,-.44),(-W/2+.10,Y+.82,-.45),(W/2-.10,Y+.82,-.45),(W/2-.04,Y+.74,-.44),(W/2-.04,Y+.36,-.40)];p.tube(fr,.021,WAL,10);p.tube([(-W/2+.05,Y+.45,-.41),(W/2-.05,Y+.45,-.41)],.014,WAL,8);p.box(0,Y+.63,-.434,W-.12,.34,.008,'cane:d9bd8c',r=0,rx=-.09)
 for x in(-.33,.33):p.tube([(x,Y+.36,-.40),(x,Y+.81,-.45)],.013,WAL,8)
 for e in(-1,1):
  p.tube([(e*(W/2-.04),Y+.74,-.44),(e*(W/2-.03),Y+.66,-.1),(e*(W/2-.03),Y+.60,.30),(e*(W/2-.03),Y+.36,.36)],.019,WAL,9);V=[(e*(W/2-.035),Y+.38,-.38),(e*(W/2-.035),Y+.38,.33),(e*(W/2-.03),Y+.59,.29),(e*(W/2-.035),Y+.72,-.41)];p.add([*V,*[(x-e*.008,y,z) for x,y,z in V]],[[0,1,2,3],[7,6,5,4]] if e<0 else [[3,2,1,0],[4,5,6,7]],'cane:d9bd8c',smooth=False)
  p.lathe(e*.78,Y+.585,.02,[(0,-.30),(.07,-.30),(.09,-.28),(.095,-.24),(.095,.24),(.09,.28),(.07,.30),(0,.30)],LIN,22,rx=pi/2)
 p.pad(-.38,Y+.66,-.26,.46,.15,.44,'linen:a89a86',n=9,rx=-1.15,puff=.45);p.pad(.05,Y+.64,-.25,.40,.14,.38,'wool:7a8088',n=9,rx=-1.1,ry=.1,puff=.45)
@lit
def console_tv(p): # floating ledge 2.8 m: black marble on walnut drawers with a strip of light beneath. Back at z=0.
 p.box(0,.40,.20,2.8,.04,.40,'calacatta:26262a/1.2',r=.006,seg=3);p.box(0,.29,.19,2.72,.18,.36,WAL,r=.004)
 for i in range(4):p.box(-1.02+i*.68,.29,.374,.672,.165,.016,WAL if i%3 else BLK,r=.003)
 p.box(0,.196,.12,2.6,.008,.025,LED,r=0)
@prop
def tv_lux(p): # 1.66 m wide, back at z=0
 p.box(0,0,.03,1.66,.95,.028,'plastic:0b0c0e/.3',r=.005);p.box(0,0,.0445,1.645,.935,.002,'enamel:050607/.6',r=0);p.box(0,-.05,.012,.6,.4,.02,BLKM,r=.004);p.box(0,-.465,.046,.10,.006,.002,'steel:8a8f92',r=0)
@lit
def wall_tv(p): # 3.4 x 2.62 m: book-matched marble between walnut fins, light behind the edges. Back at z=0.
 for i in range(2):p.box((i-.5)*1.10,1.33,.045,1.096,2.55,.03,CAL,r=.003)
 p.box(0,1.33,.05,.006,2.55,.034,BRASS,r=0)
 for e in(-1,1):
  p.box(e*1.13,1.33,.022,.018,2.55,.012,LED,r=0);p.box(e*1.42,1.31,.03,.50,2.60,.05,WAL,r=.004)
  for i in range(8):p.box(e*(1.20+i*.063),1.31,.068,.030,2.60,.03,WAL,r=.005)
 p.box(0,2.615,.022,2.2,.012,.012,LED,r=0)
@prop
def shelf_lux(p): # .95 x 2.4 m, dark frame, walnut back, a strip of light under every board. Back at z=0.
 p.box(0,1.2,.012,.93,2.36,.02,WALD,r=.002)
 for e in(-1,1):p.box(e*.463,1.2,.16,.022,2.4,.32,BLKM,r=.003)
 for i in range(6):
  y=.06+i*.462;p.box(0,y,.16,.905,.026,.31,WAL,r=.003)
  if i:p.box(0,y-.018,.035,.86,.008,.014,LED,r=0)
 r=p.rng
 def book(x,y,h,w,c,rz=0):p.box(x,y+h/2,.17,w,h,.19,'paper:'+c,r=.002,seg=1,rz=rz)
 for i in range(1,5):
  y=.073+i*.462;x=-.40
  if i%2:
   for k in range(7):w=.022+r.random()*.022;book(x+w/2,y,.21+r.random()*.09,w,r.choice(['1f2226','e6dfd2','8b7a66','3b3f45','c9bba4','6b5a4a']));x+=w+.002
   p.lathe(.24,y,.17,[(0,0),(.055,0),(.09,.06),(.075,.14),(.03,.18),(.035,.21),(.028,.21),(.022,.17),(0,.16)],['clay:2a2b2e','clay:d9cfc0'][i//2%2],26)
  else:
   for k in range(3):p.box(-.22,y+.016+k*.032,.17,.28-.02*k,.03,.2,'paper:'+['2b2e33','d8cdbb','7a6550'][k],r=.002,seg=1)
   p.ball(-.22,y+.135,.17,.04,.04,.04,BRASS,18,10);p.tube([(.2+.10*sin(a),y+.125-.10*cos(a),.17+.02*sin(a*2)) for a in[tau*k/28 for k in range(28)]],.013,'enamel:17181a/2',9,closed=True);p.box(.2,y+.012,.17,.13,.024,.09,STONE,r=.003)
@prop
def screen_grid(p): # a divider 1.8 x 2.55 m of walnut boxes, seen from both sides
 for i in range(7):p.box(-.885+i*.295,1.275,0,.016 if i%6 else .03,2.55,.24,WAL,r=.003)
 for j in range(9):p.box(0,.015+j*.315,0,1.78,.016,.24,WAL,r=.003)
 r=p.rng
 for i in range(6):
  for j in range(8):
   if r.random()<.34:p.box(-.7375+i*.295,.1725+j*.315,-.11,.28,.30,.008,r.choice(['enamel:cdbfa9/3',WALD,'steel:c79a4e/1.6']),r=0)
   elif r.random()<.3:p.lathe(-.7375+i*.295,.024+j*.315,0,[(0,0),(.05,0),(.065,.05),(.05,.12),(.022,.15),(.026,.17),(.02,.17),(0,.13)],r.choice(['clay:e0d6c6','clay:33343a','enamel:4a6a60']),20)
def cove(p,W,D,outline,drop=.16,band=.10,H=0):
 # A lowered ceiling plate with a shaped opening. Two lips step up into it and hide a strip of light each. y=0 is the ceiling above.
 n=len(outline);cx=sum(a for a,b in outline)/n;cz=sum(b for a,b in outline)/n
 def ring(k):
  out=[]
  for i in range(n):
   a=Vector(outline[i-1]);b=Vector(outline[(i+1)%n]);t=(b-a).normalized();nn=Vector((t.y,-t.x));c=Vector(outline[i]);nn=nn if nn.dot(c-Vector((cx,cz)))>0 else -nn;out.append(c+nn*k)
  return out
 # the plate, joined from the opening out to the straight edges
 V=[];F=[];M=4
 def edge(c):
  a=Vector(c)-Vector((cx,cz));k=min((W/2-(0 if a.x>0 else 0)-abs(cx)*0)/max(abs(a.x),1e-6)*1.0,(D/2)/max(abs(a.y),1e-6));q=Vector((cx,cz))+a*k;return Vector((max(-W/2,min(W/2,q.x)),max(-D/2,min(D/2,q.y))))
 inner=ring(0)
 for i in range(n):
  o=edge(inner[i])
  for j in range(M+1):q=inner[i].lerp(o,j/M);V.append((q.x,-drop,q.y))
 for i in range(n):
  j=(i+1)%n
  for k in range(M):F.append([i*(M+1)+k,i*(M+1)+k+1,j*(M+1)+k+1,j*(M+1)+k])
 corners=[(sx*W/2,sz*D/2) for sx,sz in((1,1),(-1,1),(-1,-1),(1,-1))]
 for c in corners: # square off the corners
  i=min(range(n),key=lambda i:-(1 if True else 0)*0+0 if False else abs(math.atan2(V[i*(M+1)+M][2]-0,V[i*(M+1)+M][0]-0)-math.atan2(c[1],c[0])) if True else 0);best=None
  for i in range(n):
   a=V[i*(M+1)+M];b=V[(i+1)%n*(M+1)+M]
   if (abs(abs(a[0])-W/2)<1e-4)!=(abs(abs(b[0])-W/2)<1e-4) and a[0]*c[0]>0 and a[2]*c[1]>0:best=i
  if best is not None:V.append((c[0],-drop,c[1]));F.append([best*(M+1)+M,len(V)-1,(best+1)%n*(M+1)+M])
 def down(V,F):
  o=[]
  for f in F:
   a,b,c=[Vector(V[i]) for i in f[:3]];o.append(f if (b-a).cross(c-a).y<0 else f[::-1])
  return o
 m='plain:ece3d6/1.7';p.add(V,down(V,F),m,smooth=False)
 def strip(a,ya,b,yb,m,inward=True):
  V=[(q.x,ya,q.y) for q in a]+[(q.x,yb,q.y) for q in b];F=[]
  for i in range(n):
   j=(i+1)%n;f=[i,j,n+j,n+i];P=[Vector(V[k]) for k in f[:3]];N=(P[1]-P[0]).cross(P[2]-P[0]);c=Vector((cx,0,cz))-P[0];want=N.x*c.x+N.z*c.z if abs(ya-yb)>1e-5 else -N.y;F.append(f if want>0 else f[::-1])
  p.add(V,F,m)
 r0=ring(0);r1=ring(-band*1.9);r2=ring(-band*2.0);back=ring(.10)
 strip(r0,-drop,r0,-drop+.035,m) # the lip
 up=lambda a,ya,b,yb,m:p.add([(q.x,ya,q.y) for q in a]+[(q.x,yb,q.y) for q in b],[[i,n+i,n+(i+1)%n,(i+1)%n] for i in range(n)],m)
 strip(back,-drop+.035,back,-.004,m);led=ring(.055);led2=ring(.075)
 V=[(q.x,-drop+.048,q.y) for q in led]+[(q.x,-drop+.048,q.y) for q in led2];F=[[i,(i+1)%n,n+(i+1)%n,n+i] for i in range(n)];F=[f if (Vector(V[f[1]])-Vector(V[f[0]])).cross(Vector(V[f[2]])-Vector(V[f[0]])).y>0 else f[::-1] for f in F];p.add(V,F,LED)
 # the raised middle: a floating island below the ceiling with its own light
 isle=ring(-.42);isle0=ring(-.36);top=ring(-.30);V=[(q.x,-.075,q.y) for q in isle]+[(cx,-.075,cz)];p.add(V,down(V,[[i,(i+1)%n,n] for i in range(n)]),m,smooth=False);strip2=[(q.x,-.075,q.y) for q in isle]
 V=strip2+[(q.x,-.045,q.y) for q in isle];F=[]
 for i in range(n):
  j=(i+1)%n;f=[i,j,n+j,n+i];P=[Vector(V[k]) for k in f[:3]];N=(P[1]-P[0]).cross(P[2]-P[0]);c=P[0]-Vector((cx,0,cz));F.append(f if N.x*c.x+N.z*c.z>0 else f[::-1])
 p.add(V,F,m);l1=ring(-.50);l2=ring(-.48);V=[(q.x,-.040,q.y) for q in l1]+[(q.x,-.040,q.y) for q in l2];F=[[i,(i+1)%n,n+(i+1)%n,n+i] for i in range(n)];F=[f if (Vector(V[f[1]])-Vector(V[f[0]])).cross(Vector(V[f[2]])-Vector(V[f[0]])).y>0 else f[::-1] for f in F];p.add(V,F,LED)
 # the ceiling seen between lip and island
 V=[(q.x,-.004,q.y) for q in back]+[(q.x,-.004,q.y) for q in ring(-.62)];F=[[i,(i+1)%n,n+(i+1)%n,n+i] for i in range(n)];p.add(V,down(V,F),m)
@lit
def cove_blob(p):cove(p,6.0,5.0,blob(1.75,.17,96,1.22,.98,.5))
@lit
def cove_oval(p):cove(p,3.6,3.6,blob(1.2,.12,80,1.08,1.05,1.4))
@lit
def cove_rect(p):cove(p,4.4,4.2,rounded(3.2,3.0,.85,12))
@prop
def downlight(p):p.lathe(0,-.004,0,[(.052,0),(.052,-.004),(.040,-.004),(.036,.010),(0,.010)][::-1],BLKM,24);p.cyl(0,.002,0,.034,.003,'glow:ffe2b8',n=20)
@prop
def fan_lux_head(p):
 p.lathe(0,0,0,[(0,0),(.055,0),(.05,-.05),(.012,-.06),(.012,-.20),(0,-.20)][::-1],WHITE,24);p.lathe(0,-.32,0,[(0,0),(.05,.0),(.085,.02),(.09,.07),(.07,.11),(.03,.13),(0,.13)],WHITE,30);p.cyl(0,-.323,0,.04,.01,BLK,n=20)
@prop
def fan_lux_blades(p): # turns about y; hung .26 below the ceiling
 for k in range(3):
  with p.at(0,0,0,ry=k*tau/3+.4):p.sheet(lambda a,b:(.07+a*.58,(b-.5)*-.034*(1-.4*a)+.006*sin(a*pi),(b-.5)*(.13-.05*a)+.02*a*a),12,4,WHITE,thick=.008)
@prop
def ac_split(p): # back at z=0
 p.box(0,0,.10,.96,.30,.20,'plastic:f2f0ea',r=.035,seg=4);p.box(0,-.122,.15,.86,.035,.09,'plastic:1c1e20',r=.004,rx=.35);p.box(0,-.118,.185,.88,.008,.07,'plastic:f2f0ea',r=.003,rx=.7);p.box(.34,.02,.2005,.06,.012,.002,'glow:7fd0a0',r=0)
@prop
def ac_ceiling(p):p.box(0,-.006,0,1.2,.012,.34,'plastic:efece4',r=.005);p.box(0,-.0125,0,1.02,.004,.18,'plastic:23252a',r=0);[p.box(0,-.016,-.07+i*.035,1.0,.006,.018,'plastic:d8d4ca',r=.001,rx=.5) for i in range(5)]
@lit
def table_dining(p): # 2.3 x 1.05 m: warm marble on two fluted drums
 p.slab(0,.74,0,rounded(2.3,1.05,.10),.035,'calacatta:e9d9c4/1.1',r=.010,seg=3);p.box(0,.7585,0,2.2,.0012,.012,BRASS,r=0)
 for e in(-1,1):p.lathe(e*.62,.0,0,[(0,0),(.26,0),(.255,.70),(.27,.722),(0,.722)],'enamel:5a1f22/2.4',72,wave=lambda a:.045*abs(sin(a*12))-.02)
@prop
def chair_dining(p): # curved burgundy frame, looped wool seat; the sitter looks to +z
 M='enamel:5a1f22/2.2'
 for e in(-1,1):
  p.box(e*.235,.31,.17,.055,.62,.085,M,r=.012,seg=3);p.box(e*.235,.31,-.19,.055,.62,.085,M,r=.012,seg=3);p.box(e*.235,.635,-.02,.055,.06,.46,M,r=.014,seg=3)
 p.tube([(-.235,.64,-.17),(-.225,.70,-.235),(-.12,.735,-.275),(0,.745,-.285),(.12,.735,-.275),(.225,.70,-.235),(.235,.64,-.17)],.042,M,10);p.box(0,.37,0,.44,.05,.40,M,r=.010);soft(p,0,.44,.01,.42,.10,.43,BOU,.04,.022)
 p.sheet(lambda a,b:(sin((a-.5)*2.0)*.255,.50+b*.17,.03-cos((a-.5)*2.0)*.27),10,3,BOU,thick=.035)
@prop
def lamp_line(p): # over the dining table: a black rail on two rods, brass discs and white globes. y=0 is the ceiling.
 for x in(-.30,.30):p.cyl(x,-.01,0,.05,.02,BLKM,n=22);p.cyl(x,-.42,0,.006,.82,BLKM,n=8)
 p.cyl(0,-.84,0,.011,1.5,BLKM,n=10,rz=pi/2)
 for x,r in((-.72,.075),(.05,.055),(.70,.075)):p.ball(x,-.84+(.06 if r<.07 else 0),0,r,r,r,'glow:fff0d8',22,12)
 for x,r,z in((-.18,.15,.03),(-.40,.10,-.03),(.36,.13,.03)):p.cyl(x,-.86,z,r,.008,BRASS,n=40,rx=pi/2)
@prop
def pendant_three(p): # three black bells at different heights
 for x,z,h in((-.14,.02,.95),(.03,-.10,.72),(.13,.07,1.12)):p.cyl(x,-h/2,z,.0035,h,BLKM,n=6);p.lathe(x,-h-.24,z,[(.085,0),(.088,.01),(.078,.11),(.045,.16),(.018,.20),(.018,.25),(0,.25)],BLKM,28);p.lathe(x,-h-.236,z,[(.0,.10),(.072,.09),(.083,.004)],BRASS,28);p.ball(x,-h-.17,z,.026,.03,.026,'glow:ffd9a0',14,8)
 p.cyl(0,-.01,0,.16,.02,BLKM,n=30)
@prop
def light_wall(p): # an upright tube of light on brass; back at z=0
 p.box(0,0,.012,.055,.62,.022,BRASS,r=.004);p.cyl(0,.09,.05,.020,.24,'glow:ffe3b6',n=16);p.cyl(0,-.17,.05,.020,.20,'glow:ffe3b6',n=16);p.cyl(0,-.045,.05,.026,.04,BRASS,n=18);[p.cyl(0,y,.05,.023,.02,BRASS,n=16) for y in(.215,-.275)]
@prop
def light_picture(p):p.box(0,0,.05,.5,.02,.03,BRASS,r=.006);p.box(0,0,.02,.03,.02,.05,BRASS,r=.004);p.box(0,-.011,.05,.46,.003,.016,'glow:ffe3b6',r=0)
def painting(cell):
 def f(p): # .9 x 1.35 m canvas in a walnut and brass frame; back at z=0
  for e in(-1,1):p.box(e*.475,0,.025,.035,1.42,.05,WALD,r=.005);p.box(0,e*.695,.025,.985,.035,.05,WALD,r=.005);p.box(e*.452,0,.03,.008,1.36,.03,BRASS,r=.001);p.box(0,e*.677,.03,.91,.008,.03,BRASS,r=.001)
  V=[];U=[];n=10
  for i in range(n+1):
   for j in range(n+1):a=i/n;b=j/n;V.append(((a-.5)*.9,(b-.5)*1.35,.03));U.append(((a*.996+.002+cell)/2,b*.996+.002))
  p.add(V,[[i*(n+1)+j,(i+1)*(n+1)+j,(i+1)*(n+1)+j+1,i*(n+1)+j+1] for i in range(n) for j in range(n)],'art:ffffff/1.6',uv=U)
 return f
S['art_aipan']=painting(0);S['art_ridges']=painting(1)
@prop
def wall_petals(p): # wire flowers on the wall, back at z=0
 r=p.rng
 for x,y,R in((-.18,.30,.24),(.20,.36,.17),(.36,.08,.13),(-.02,-.06,.20),(-.36,-.04,.13),(.20,-.28,.17),(-.24,-.36,.14)):
  n=40;ph=r.random()*6;rim=[(x+cos(a)*R*(1+.07*sin(a*5+ph)),y+sin(a)*R*(1+.07*sin(a*5+ph)),.05+.018*sin(a*4+ph)) for a in[tau*i/n for i in range(n)]];p.tube(rim,.0045,'steel:3a2c22/1.6',5,closed=True)
  for i in range(0,n,1):a=rim[i];p.tube([(x+(a[0]-x)*.12,y+(a[1]-y)*.12,.022),(x+(a[0]-x)*.6,y+(a[1]-y)*.6,.026),a],.0018,'steel:3a2c22/1.6',3,cap=False)
  p.cyl(x,y,.02,R*.13,.02,'steel:3a2c22/1.6',n=14,rx=pi/2)
@prop
def vase_pampas(p):
 p.lathe(0,0,0,[(0,0),(.07,0),(.115,.07),(.12,.15),(.08,.24),(.035,.29),(.042,.32),(.034,.32),(.026,.28),(0,.26)],'clay:d8cbb8',34);r=p.rng
 for i in range(9):
  a=r.random()*tau;t=.06+r.random()*.16;h=.55+r.random()*.35;q=[(sin(a)*t*s*s,.30+h*s,cos(a)*t*s*s) for s in[k/7 for k in range(8)]];p.tube(q[:5],.0022,'plain:b79c6c',4)
  for k in range(26):
   s=.52+k/26*.48;c=(sin(a)*t*s*s,.30+h*s,cos(a)*t*s*s);b=r.random()*tau;L=.05*(1-abs(s-.72)*1.4);p.add([c,(c[0]+sin(b)*L+.004,c[1]+L*.7,c[2]+cos(b)*L),(c[0]+sin(b)*L-.004,c[1]+L*.7,c[2]+cos(b)*L+.004),(c[0]+.003,c[1]+.012,c[2])],[[0,1,2],[2,1,0],[0,3,1]],'boucle:d9c4a0')
@prop
def tray_brass(p):
 p.lathe(0,0,0,[(0,0),(.17,0),(.18,.004),(.182,.026),(.176,.026),(.172,.008),(0,.006)],BRASS,40)
 for x,z,h in((-.05,.02,.11),(.03,.06,.075)):p.cyl(x,.006+h/2,z,.032,h,'milk:f2ead8',n=22,r=.006);p.cyl(x,.012+h,z,.0015,.014,'plain:2a2420',n=5)
 p.lathe(.06,.006,-.06,[(0,0),(.03,0),(.042,.03),(.026,.07),(.012,.09),(.014,.105),(0,.10)],BLK,22)
@prop
def sculpture_ring(p):
 p.box(0,.03,0,.24,.06,.12,CAL,r=.005);p.tube([(sin(a)*.17*(1+.10*sin(a*2)),.25-cos(a)*.17,.05*sin(a*2+.6)) for a in[tau*i/48 for i in range(48)]],.030,BLK,14,closed=True);p.ball(.03,.27,0,.05,.05,.05,BRASS,22,12)
@prop
def book_lux(p):
 for i,(c,w,d) in enumerate((('26282c',.30,.23),('e4dbcb',.27,.21),('a04a35',.24,.18))):
  y=i*.03;p.box(.01*i,y+.014,0,w,.026,d,'paper:f0e9da',r=.001,seg=1);[p.box(.01*i,y+q,0,w+.008,.003,d+.008,'paper:'+c,r=.001,seg=1) for q in(.002,.0275)];p.box(.01*i-w/2-.003,y+.0145,0,.004,.028,d+.008,'paper:'+c,r=.001,seg=1)
# ---- bedroom
@prop
def bed_lux(p): # 1.95 m wide, channelled headboard, duvet that has settled, four pillows, a runner. The head is at -z.
 W,L=1.9,2.12;soft(p,0,.20,-.03,W-.05,.26,L-.08,'linen:6f655b*',.05,.006);feet(p,(-.8,.8),(-.9,.9),.07,BLKM)
 for i in range(9):soft(p,(i-4)*.232,.70,-L/2-.02,.230,.92,.13,'linen:b9ab98*',.055,.018,n=5)
 mattress(p,W-.02,L,.32,.20);p.box(0,.425,.01,W-.09,.195,L-.10,'cotton:f4f0e8',r=.05,seg=4)
 for x,z,w,d,m,r_,rx in((-.46,-.80,.80,.46,'cotton:f6f3ec',.03,.38),(.47,-.80,.80,.46,'cotton:f6f3ec',-.04,.38),(-.43,-.60,.70,.42,'linen:8b8075',.07,.55),(.45,-.60,.70,.42,'linen:8b8075',-.05,.55)):p.pad(x,.655,z,w,.19,d,m,n=13,puff=.5,pinch=.05,ry=r_,rx=rx,flat=.3,dent=(0,.03,.022,.16),pipe=(.0035,m))
 p.pad(.02,.70,-.40,.50,.17,.32,'boucle:d8c8ae',n=10,puff=.45,rx=.62)
 quilt(p,W,L,'cotton:ece6da','',6,drop=.30,foot=.24,start=.62,over=[block(0,.4275,.005,W-.01,.225,L-.07,.055),block(0,.21,0,W,.20,L-.02,.01,1)]) # a little larger than the mattress, which must not come through
 V,F=grid(W+.72,.62,34,14,.66,.012,random.Random(3));V=[(x,y+.02+.012*sin(x*9),z+.56) for x,y,z in V];V=drape(V,F,[block(0,.430,.01,W+.045,.266,L-.02,.07),block(0,.21,0,W+.10,.24,L,.03,1)],frames=46,stiff=6,mass=.4);cloth(p,V,F,'boucle:6a625a*',thick=.012)
@prop
def bench_bed(p): # a long soft bench for the foot of the bed, dark hoops at both ends
 soft(p,0,.27,0,1.45,.36,.46,BOU,.17,.012);[soft(p,e*.70,.27,0,.12,.40,.50,'leather:3a3029',.055,.004,n=5) for e in(-1,1)];p.box(0,.045,0,1.3,.06,.3,BLKM,r=.006)
@prop
def night_lux(p):
 p.box(0,.30,0,.56,.30,.42,WHITE,r=.012,seg=3);p.box(0,.462,0,.58,.024,.44,CAL,r=.006,seg=2);p.box(0,.30,.212,.54,.13,.012,WHITE,r=.004);p.box(0,.375,.217,.54,.006,.010,BRASS,r=0);p.box(0,.075,0,.40,.15,.28,WALD,r=.004)
@prop
def lamp_table_lux(p):p.lathe(0,0,0,[(0,0),(.06,0),(.065,.01),(.02,.03),(.045,.10),(.05,.16),(.015,.21),(.012,.27),(0,.27)],CAL,28);p.lathe(0,.25,0,[(.105,0),(.13,.0),(.11,.17),(.108,.17),(.126,.002)][1:],'linen:efe2c8',36);p.lathe(0,.252,0,[(.0,.10),(.03,.10),(.034,.05),(0,.03)][::-1],'glow:ffdca8',16);p.lathe(0,.25,0,[(.127,.002),(.107,.168)],'glow:c79a62',36)
@lit
def panel_linen(p): # 1 x 2.62 m of padded cloth in a brass line, to be set side by side; back at z=0
 soft(p,0,1.31,.03,.975,2.60,.05,'linen:cbbca4*',.018,.004,n=5);[p.box(e*.494,1.31,.036,.008,2.62,.058,BRASS,r=.001) for e in(-1,1)]
@prop
def panel_walnut(p): # 1 x 2.62 m of fluted walnut; back at z=0
 p.box(0,1.31,.012,1,2.62,.022,WALD,r=0)
 for i in range(20):p.box(-.475+i*.05,1.31,.032,.034,2.62,.026,WAL,r=.008,seg=2)
@lit
def panel_relief(p): # 1.2 x 1.9 m of pressed leaves in plaster with light behind it; back at z=0
 p.box(0,0,.018,1.12,1.82,.012,LED,r=0);p.box(0,0,.045,1.2,1.9,.03,'relief:ddd0bc/1.6',r=.006);[p.box(e*.606,0,.05,.012,1.92,.05,BRASS,r=.002) for e in(-1,1)];[p.box(0,e*.956,.05,1.224,.012,.05,BRASS,r=.002) for e in(-1,1)]
@prop
def panel_onyx(p): # .9 x 2.4 m, lit from within; back at z=0
 p.box(0,1.25,.03,.90,2.40,.03,'glow:d9ab62/1.25',r=.002);S_=p.S
 for e in(-1,1):p.box(e*.475,1.25,.04,.05,2.5,.08,WAL,r=.005);p.box(0,1.25+e*1.225,.04,.9,.05,.08,WAL,r=.005)
 for y in(.65,1.25,1.85):p.box(0,y,.047,.9,.006,.004,WALD,r=0)
@prop
def wardrobe_lux(p): # 1.8 x 2.55 m, bronze glass doors with clothes behind them; back at z=-.3
 p.box(0,1.275,-.28,1.8,2.55,.03,WALD,r=0);[p.box(e*.888,1.275,0,.024,2.55,.60,TAUPE,r=.003) for e in(-1,0,1)];p.box(0,2.54,0,1.8,.02,.60,TAUPE,r=0);p.box(0,.04,0,1.8,.08,.56,BLKM,r=0)
 for e in(-1,1):
  p.box(e*.444,2.10,0,.86,.02,.54,WAL,r=.002);p.box(e*.444,.45,0,.86,.02,.54,WAL,r=.002);p.cyl(e*.444,2.0,0,.012,.86,BRASS,n=12,rz=pi/2);p.box(e*.444,2.085,.20,.80,.008,.014,LED,r=0)
  for i in range(9):c=['2f3a48','8a7a66','e6dfd2','5a2f33','3f4a40','b9a88c','1f2226','7a8894','a86a48'][(i*4+(e>0)*3)%9];p.box(e*.444-.36+i*.09,1.42,0,.05,1.08-.25*((i*7)%3==0),.44,'wool:'+c,r=.022,seg=3,taper=1.1)
  for i in range(3):p.box(e*.444-.27+i*.27,.53,.0,.23,.14,.32,['cotton:d9cdb8','cotton:8b8f94','linen:a89a86'][i],r=.03,seg=3)
 for i in range(4):
  x=-.665+i*.4435;[p.box(x+e*.212,1.31,.302,.018,2.44,.022,BLKM,r=.002) for e in(-1,1)];[p.box(x,1.31+e*1.21,.302,.44,.018,.022,BLKM,r=.002) for e in(-1,1)];p.box(x,1.31,.302,.41,2.40,.004,'glass:8a6238/1.45',r=0);p.box(x+(.175 if i%2==0 else -.175),1.2,.32,.014,.26,.02,BRASS,r=.004)
@prop
def dresser_lux(p): # floating dressing table with an arched, lit mirror; back at z=0
 p.box(0,.74,.22,1.3,.05,.44,'calacatta:26262a/1.2',r=.008,seg=3);p.box(0,.655,.20,1.24,.12,.38,WAL,r=.005);[p.box(e*.31,.655,.395,.60,.105,.014,WAL,r=.003) for e in(-1,1)]
 A=[(-.36,0)]+[(-.36+0*i,1.0) for i in range(1)]+[(-cos(a)*.36,1.0+sin(a)*.36) for a in[pi*i/18 for i in range(1,18)]]+[(.36,1.0),(.36,0)];p.slab(0,.92,.018,[(x*1.07,-(y-.02)*1.045) for x,y in A],.012,LED,r=0,rx=pi/2);p.slab(0,.92,.032,[(x*1.02,-y*1.015) for x,y in A],.014,BRASS,r=.002,rx=pi/2);p.slab(0,.92,.0405,[(x*.985,-(y+.008)*.992) for x,y in A],.004,'steel:e9edee/.16',r=0,rx=pi/2)
 p.lathe(-.48,.765,.2,[(0,0),(.025,0),(.03,.05),(.01,.08),(.012,.10),(0,.10)],'enamel:c98a9a',18);p.cyl(-.40,.80,.24,.022,.07,BRASS,n=18);p.lathe(.46,.765,.18,[(0,0),(.05,0),(.065,.05),(.05,.10),(.02,.12),(0,.12)],'clay:d8cbb8',24)
@prop
def mirror_lux(p): # five-sided mirror in a band of light; back at z=0
 A=[(cos(a+.35)*.46*(1+.10*sin(a*2)),sin(a+.35)*.52*(1+.06*cos(a*3))) for a in[tau*i/5 for i in range(5)]]
 def rnd(A,r,n=5):
  o=[];N=len(A)
  for i in range(N):
   a,b,c=Vector(A[i-1]),Vector(A[i]),Vector(A[(i+1)%N]);u=(a-b).normalized()*r;v=(c-b).normalized()*r
   for k in range(n+1):t=k/n;o.append(tuple((b+u)*(1-t)**2+b*2*t*(1-t)+(b+v)*t*t))
  return o
 B=rnd(A,.16);p.slab(0,0,.02,[(x*1.05,-y*1.05) for x,y in B],.016,LED,r=0,rx=pi/2);p.slab(0,0,.034,[(x*1.0,-y) for x,y in B],.018,WALD,r=.002,rx=pi/2);p.slab(0,0,.0445,[(x*.965,-y*.965) for x,y in B],.004,'steel:e9edee/.16',r=0,rx=pi/2)
@prop
def door_lux(p): # .92 x 2.15 m leaf with a woven lattice; back at z=0
 p.box(0,1.075,.022,.92,2.15,.04,'enamel:b9a994/3.4',r=.003);p.box(0,1.25,.043,.46,1.5,.006,'plain:8a7a66',r=0)
 for i in range(8):p.box(-.20+i*.057,1.25,.05,.020,1.5,.014,'enamel:b9a994/3.4',r=.003)
 for j in range(25):p.box(0,.53+j*.06,.054,.46,.020,.012,'enamel:b9a994/3.4',r=.003)
 p.box(.38,1.02,.048,.05,.24,.012,BLKM,r=.004);p.tube([(.38,1.05,.05),(.38,1.05,.09),(.27,1.05,.09)],.009,BLKM,8)
@prop
def door_lux_wide(p):p.box(0,1.075,.03,1.0,2.15,.05,WAL,r=.004);[p.box(-.40+i*.10,1.075,.057,.006,2.13,.004,WALD,r=0) for i in range(9)];p.tube([(.40,.75,.06),(.40,.75,.10),(.40,1.45,.10),(.40,1.45,.06)],.012,BRASS,9)
# ---- windows and curtains, 1 m of each, 2.6 m tall, hung from y=0
def folds(p,m,n,amp,thick,H=2.55,gather=1):
 p.sheet(lambda a,b:((a-.5)*gather+.010*sin(b*5+a*9)*b,-b*H,amp*sin(a*n*tau+.5*sin(b*3+a*4)*b)*(.75+.35*b)),n*8,10,m,thick=thick)
@prop
def curtain_lux(p):folds(p,'linen:a8967f*',9,.045,.006);p.box(0,.005,0,1,.02,.05,BLKM,r=.002)
@prop
def curtain_sheer(p):folds(p,'glass:f7f1e6/1.62',11,.026,0)
@prop
def blind_roller(p):p.cyl(0,-.03,0,.03,1.0,'plastic:d9d2c6',n=16,rz=pi/2);p.box(0,-.40,.028,.98,.74,.002,'linen:d9ccb6',r=0);p.box(0,-.775,.028,.98,.022,.012,'plastic:d9d2c6',r=.004)
# ---- kitchen: handleless, 0.6 m wide units; back at z=-.3
@prop
def kitchen_base(p):p.box(0,.475,-.01,.598,.75,.56,TAUPE,r=0);p.box(0,.045,-.05,.6,.09,.48,BLKM,r=0);[p.box(0,y,.281,.592,h,.020,TAUPE,r=.003) for y,h in((.70,.225),(.455,.225),(.215,.225))] if False else (p.box(0,.655,.281,.592,.29,.020,TAUPE,r=.003),p.box(0,.305,.281,.592,.38,.020,TAUPE,r=.003));p.box(0,.502,.276,.598,.018,.016,BLKM,r=0);p.box(0,.822,.276,.598,.03,.016,BLKM,r=0)
@prop
def kitchen_door(p):p.box(0,.475,-.01,.598,.75,.56,TAUPE,r=0);p.box(0,.045,-.05,.6,.09,.48,BLKM,r=0);p.box(0,.455,.281,.592,.70,.020,TAUPE,r=.003);p.box(0,.822,.276,.598,.03,.016,BLKM,r=0)
@prop
def kitchen_wall(p): # y=0 is its underside; back at z=0
 p.box(0,.45,.17,.598,.90,.32,TAUPE,r=0);p.box(0,.45,.341,.592,.896,.020,TAUPE,r=.003);p.box(0,-.004,.06,.56,.006,.018,LED,r=0)
@prop
def kitchen_glass(p): # fluted glass front with light inside; y=0 is its underside, back at z=0
 p.box(0,.45,.01,.598,.90,.02,WALD,r=0);[p.box(e*.294,.45,.17,.012,.90,.33,BLKM,r=0) for e in(-1,1)]
 for y in(.006,.30,.60,.894):p.box(0,y,.17,.58,.012,.32,BLKM,r=0)
 for y in(.286,.586,.88):p.box(0,y,.04,.54,.006,.014,LED,r=0)
 r=p.rng
 for y in(.012,.306,.606):
  for i in range(4):R=.035+r.random()*.02;p.lathe(-.20+i*.135,y,.16,[(0,0),(R*.6,0),(R,.03),(R,.12),(R*.95,.12),(R*.9,.03),(0,.012)],r.choice(['enamel:e8e2d6','enamel:c8d0cc','clay:b08a68']),18)
 p.sheet(lambda a,b:((a-.5)*.58,b*.9,.345+.0035*sin(a*46*tau/2)),92,1,'glass:cfd2ce/1.12');[p.box(e*.29,.45,.345,.014,.90,.022,BLKM,r=0) for e in(-1,1)];[p.box(0,.45+e*.443,.345,.58,.014,.022,BLKM,r=0) for e in(-1,1)]
@prop
def kitchen_tall(p):p.box(0,1.24,0,.598,2.48,.60,TAUPE,r=0);[p.box(0,y,.306,.592,h,.020,TAUPE,r=.003) for y,h in((.62,1.10),(1.80,1.22))]
@prop
def fridge_lux(p):
 p.box(0,.93,-.02,.92,1.82,.66,'steel:5a5d61/1.5',r=.008);[p.box(e*.231,.95,.33,.455,1.74,.05,'steel:a4a8ab/1.3',r=.012,seg=3) for e in(-1,1)];[p.tube([(e*.03,.60,.355),(e*.03,.60,.40),(e*.03,1.30,.40),(e*.03,1.30,.355)],.010,'steel:d4d8da',8) for e in(-1,1)];p.box(-.24,1.22,.357,.20,.30,.008,'plastic:14161a/.6',r=.006);p.box(-.24,1.31,.362,.09,.03,.001,'glow:9fd4e8',r=0);p.box(0,.03,0,.88,.06,.6,BLKM,r=0)
@prop
def hob_lux(p): # .76 m black glass, four burners with cast grates
 p.box(0,.006,0,.76,.012,.50,'enamel:0d0e10/.7',r=.004)
 for x,z,R in((-.24,-.11,.055),(-.24,.13,.042),(.10,.0,.075),(.29,-.11,.042)):
  p.lathe(x,.012,z,[(0,0),(R,0),(R,.010),(R*.7,.014),(R*.7,.022),(0,.024)],BLKM,26);p.lathe(x,.013,z,[(R*1.02,0),(R*1.18,0),(R*1.18,.004),(R*1.02,.004)],BRASS,26)
  for k in range(4):a=k*pi/2+pi/4;p.tube([(x+cos(a)*R*.45,.043,z+sin(a)*R*.45),(x+cos(a)*(R+.055),.043,z+sin(a)*(R+.055)),(x+cos(a)*(R+.06),.012,z+sin(a)*(R+.06))],.0055,'steel:1c1d20/2',6)
 for i in range(4):p.lathe(.06+i*.075,.012,.205,[(0,0),(.018,0),(.016,.022),(0,.024)],BLKM,16)
@prop
def hood_lux(p):p.box(0,.03,.22,.90,.06,.42,BLK,r=.006);p.box(0,-.002,.22,.84,.006,.36,'steel:6a6e72/1.4',r=0);[p.cyl(e*.3,-.006,.30,.028,.004,'glow:ffe6c2',n=18) for e in(-1,1)]
@prop
def sink_lux(p):
 p.box(0,.002,0,.70,.005,.42,'steel:3a3d40/1.3',r=.002);p.box(0,.0045,0,.64,.002,.36,'steel:23262a/1.2',r=0);p.lathe(0,-.0,-.24,[(0,0),(.026,0),(.026,.03),(.013,.035),(.013,.05)],BLKM,18);p.tube([(0,.04,-.24),(0,.30,-.24),(0,.37,-.21),(0,.385,-.14),(0,.36,-.08),(0,.27,-.06)],.012,BLKM,10);p.tube([(.0,.06,-.24),(.07,.08,-.24)],.006,BLKM,7)
@lit
def top_stone(p):p.box(0,0,0,1,.03,.64,STONE,r=.005,seg=2) # 1 m to stretch along x
# ---- bathroom
@prop
def vanity_lux(p): # 1.2 m floating vanity with a stone bowl; back at z=0
 p.box(0,.80,.26,1.2,.05,.50,CAL,r=.006,seg=3);p.box(0,.62,.25,1.16,.30,.46,WAL,r=.004);p.box(0,.62,.485,1.15,.004,.012,WALD,r=0);p.box(0,.462,.15,1.05,.006,.02,LED,r=0)
 p.lathe(0,.825,.27,[(0,.0),(.13,0),(.19,.05),(.205,.12),(.198,.125),(.18,.055),(.12,.018),(0,.014)],'botticino:efe6d8',44);p.cyl(0,.841,.27,.02,.004,BRASS,n=16);p.tube([(0,.825,.07),(0,1.08,.07),(0,1.12,.10),(0,1.12,.20),(0,1.09,.21)],.012,BRASS,10);p.tube([(.10,.825,.07),(.10,.88,.07),(.14,.89,.07)],.008,BRASS,8)
 for i in range(3):p.box(-.42,.835+i*.035,.25,.20,.034,.30,['cotton:e9e0d0','cotton:cdbfa8','cotton:e9e0d0'][i],r=.015,seg=3)
@prop
def shower_lux(p): # .95 m: fluted glass on brass, a rain head on the wall behind; back wall at z=-.5
 p.sheet(lambda a,b:((a-.5)*.95,.05+b*2.0,.48+.004*sin(a*70*tau/2)),140,1,'glass:cfdad8/1.1');p.box(0,2.06,.48,.97,.025,.03,BRASS,r=.003);p.box(0,.035,.48,.97,.03,.03,BRASS,r=.003);[p.box(e*.478,1.04,.48,.014,2.0,.03,BRASS,r=.002) for e in(-1,1)]
 p.tube([(0,1.0,-.47),(0,2.12,-.47),(0,2.18,-.42),(0,2.18,-.12)],.011,BRASS,9);p.cyl(0,2.16,-.12,.125,.012,BRASS,n=40);p.cyl(0,1.1,-.45,.045,.03,BRASS,n=22,rx=pi/2);p.tube([(0,1.1,-.43),(.06,1.1,-.42)],.008,BRASS,7);p.box(0,.004,0,.12,.006,.12,'steel:8a8e90/1.3',r=.002)
@prop
def commode_lux(p): # wall hung; back at z=0
 p.box(0,.62,.05,.5,1.24,.10,STONE,r=.004);p.box(0,1.02,.103,.24,.15,.008,BLKM,r=.004);p.lathe(0,.18,.34,[(0,0),(.10,0),(.15,.08),(.175,.19),(.18,.215),(0,.215)],'enamel:f7f6f2/1.2',36,sz=1.32);p.box(0,.30,.16,.33,.19,.14,'enamel:f7f6f2/1.2',r=.03,seg=3);p.lathe(0,.396,.34,[(0,0),(.182,0),(.186,.008),(.182,.022),(0,.028)],'plastic:f7f6f2/.6',36,sz=1.32)
@prop
def towels_rail(p): # back at z=0
 [p.tube([(e*.28,0,0),(e*.28,0,.07)],.008,BRASS,8) for e in(-1,1)];p.cyl(0,0,.07,.009,.60,BRASS,n=12,rz=pi/2)
 for x,w,c in((-.10,.26,'e9e0d0'),(.15,.20,'9a8b78')):p.sheet(lambda a,b,x=x,w=w:(x+(a-.5)*w,(.012-abs(b-.45)*(1.1 if b<.45 else 1.0))*1.0 if abs(b-.45)>.02 else .013,.07+(.016 if b>.45 else -.016)*min(1,abs(b-.45)*30)+.003*sin(a*14)),8,22,'cotton:'+c,thick=.006)
@prop
def plant_olive(p): # a slim tree in a stone pot, 1.9 m
 p.lathe(0,0,0,[(0,0),(.17,0),(.21,.05),(.22,.34),(.20,.36),(.19,.33),(0,.32)],'clay:cdbfa9',36);r=p.rng;p.tube([(0,.32,0),(.02,.7,.01),(-.02,1.05,.02),(.02,1.35,0)],lambda t:.020-.009*t,'clay:6b5a48',8);p.ball(0,.325,0,.185,.02,.185,'clay:3a2f26',20,6)
 for i in range(17):
  a=i*2.4;y=.80+i*.045;L=.24+.20*r.random();q=[(sin(a)*L*t+.01,y+.32*t-.10*t*t,cos(a)*L*t) for t in[k/5 for k in range(6)]];p.tube(q,.0045,'clay:6b5a48',4)
  for t in range(1,20):
   u=t/19;j=min(4,int(u*5));f=u*5-j;c=Vector(q[j]).lerp(Vector(q[j+1]),f);leaf(p,c.x,c.y,c.z,.075+.03*r.random(),.021,a+(-1)**t*(.5+.9*r.random()),.35+1.1*r.random(),'leather:%s/1.3'%r.choice(['66794c','7a8f5e','54693f','8b9c6e']),.5,2)
@prop
def pot_herbs(p):p.lathe(0,0,0,[(0,0),(.05,0),(.065,.09),(.058,.09),(.05,.07),(0,.07)],'enamel:e8e2d6/2',24);r=p.rng;[leaf(p,sin(a)*.02,.075,cos(a)*.02,.05+h,.026,a,.15+.7*r.random(),'plain:%s'%r.choice(['5f8a3f','76a04c','4d7536']),.9,3) for a,h in[(r.random()*tau,.03+r.random()*.10) for _ in range(38)]]
