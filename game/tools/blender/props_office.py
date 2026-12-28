# Furniture of the public offices, the bank, the cyber cafe, the fire station, the gallery and the showroom.
import gzip
from shape import *
from props_home import TEAK,DARK,BRASS,IRON,CHROME,WHITE
from props_civic import castor
S={}
def prop(f):S[f.__name__]=f;return f
GREY='enamel:b9bfbd*/2.2';RUB='plastic:1f2224';BLK='plastic:24272a';SCREEN='glow:3d6f9a'
def rod(p,a,b,r,m,n=8):p.tube([a,b],r,m,n)
# ---- counters
@prop
def desk_public(p): # 1.2 m of a public counter: laminate front with a plinth and a groove, a ledge for writing on the visitor's side (+z)
 p.box(0,.055,-.02,1.2,.11,.52,BLK,r=.004);p.box(0,.56,.235,1.2,.90,.03,'pine:a98660*/1.4',r=.003)
 for x in(-.3,.3):p.box(x,.56,.253,.565,.84,.012,'pine:b8946b*/1.2',r=.004)
 p.box(0,.99,.252,1.2,.03,.014,'steel:c3c7c6',r=.002);p.box(0,1.075,.16,1.2,.035,.36,'granite:4a4c4e/.5',r=.008,seg=3);p.box(0,.755,-.14,1.2,.03,.50,'pine:a98660*',r=.004)
 for x in(-.585,.585):p.box(x,.43,-.08,.03,.64,.60,'pine:a98660*',r=.003)
 p.box(0,.92,-.0,1.2,.28,.02,'pine:a98660*',r=.003)
@prop
def screen_teller(p): # glass for one window of 1.2 m, standing on the counter top; a dip tray and a round speaking hole ring
 for x in(-.59,.59):p.box(x,.46,0,.022,.92,.05,'steel:c3c7c6',r=.004)
 p.box(0,.93,0,1.2,.035,.06,'steel:c3c7c6',r=.005);p.box(-.36,.51,0,.44,.80,.008,'glass:dfeeee',r=0);p.box(.36,.51,0,.44,.80,.008,'glass:dfeeee',r=0);p.box(0,.58,0,.28,.66,.008,'glass:dfeeee',r=0);p.box(0,.245,0,.30,.012,.02,'steel:c3c7c6',r=.003)
 p.tube([(cos(a)*.05,.52+sin(a)*.05,0) for a in[i*tau/20 for i in range(20)]],.007,CHROME,6,closed=True)
 def dip(a,b):x=(a-.5)*.27;z=(b-.5)*.30;return (x,.004-.022*sin(pi*a)**.6*sin(pi*b)**.6,z)
 p.sheet(dip,12,12,'steel:c9cdcc/.6',thick=.004)
@prop
def token_board(p): # hangs on a wall: NOW SERVING in red figures, back at z=0
 p.box(0,0,.03,.62,.26,.06,BLK,r=.008);p.box(0,0,.061,.58,.22,.004,'plastic:0f1012/.5',r=0)
 seg={'0':'abcdef','1':'bc','2':'abged','3':'abgcd','4':'fgbc','7':'abc','6':'afgedc','8':'abcdefg'}
 for i,ch in enumerate('047'):
  x=-.06+i*.115;w,h=.034,.07
  for k,(cx,cy,hor) in dict(a=(0,h,1),b=(w,h/2,0),c=(w,-h/2,0),d=(0,-h,1),e=(-w,-h/2,0),f=(-w,h/2,0),g=(0,0,1)).items():
   if k in seg[ch]:p.box(x+cx,cy,.065,.055 if hor else .011,.011 if hor else .055,.004,'glow:ff3a22',r=.001)
 for i in range(3):p.box(-.2,.045-i*.045,.065,.10-.02*i,.012,.003,'glow:ffb03a',r=0)
@prop
def queue_post(p): # weighted post with its belt drawn out to +x, 1.3 m
 p.lathe(0,0,0,[(0,0),(.17,0),(.17,.015),(.15,.03),(.03,.045),(0,.045)],'steel:4a4e50',28);p.cyl(0,.50,0,.022,.92,CHROME,n=16);p.cyl(0,.955,0,.032,.075,BLK,n=18)
 p.sheet(lambda a,b:(.03+a*1.27,.925+(b*.05)-.055*sin(pi*a),0),14,1,'twill:8a2f2c*',thick=.002)
@prop
def notice_stand(p): # an A3 sheet on a pole
 p.lathe(0,0,0,[(0,0),(.15,0),(.15,.012),(.02,.03),(0,.03)],'steel:4a4e50',24);p.cyl(0,.6,0,.012,1.15,CHROME,n=12)
 with p.at(0,1.25,.01,rx=-.35):p.box(0,0,0,.36,.48,.016,'steel:c3c7c6',r=.004);p.box(0,0,.009,.32,.44,.002,'paper:f2efe6',r=0);p.label(0,.03,.0112,.30,.34,6,layer='prints')
@prop
def panel_led(p): # flat lamp 0.6 m square, hangs from y=0
 p.box(0,-.012,0,.62,.024,.62,'enamel:eef0ee',r=.004);p.box(0,-.0255,0,.575,.003,.575,'glow:f4f6ff',r=0)
@prop
def almirah(p): # steel cupboard, 0.92 x 1.92 m; front +z
 p.box(0,1.0,0,.92,1.84,.46,GREY,r=.010,seg=3)
 for x in(-1,1):
  p.box(x*.226,1.0,.234,.44,1.76,.014,GREY,r=.006);p.box(x*.226,1.0,.2425,.36,1.62,.006,GREY,r=.003)
  for z in(-.18,.18):p.box(x*.40,.04,z,.05,.08,.05,'steel:555a5c',r=.003)
 rod(p,(.04,1.02,.245),(.04,1.02,.285),.008,CHROME);rod(p,(.04,1.10,.285),(.04,.94,.285),.010,CHROME,10);p.cyl(-.04,1.08,.247,.012,.012,BRASS,rx=pi/2,n=12);p.box(.24,1.62,.249,.14,.07,.004,'paper:e9e2cd',r=0)
@prop
def files_heap(p): # bundles of files tied in red tape
 y=0
 for i in range(7):
  h=.028+.02*p.rng.random();r=(p.rng.random()-.5)*.22;c=['c9a878','b98d6a','d3c19a','a97f62','8a9a88'][i%5];p.box(0,y+h/2,0,.34,h,.25,'paper:'+c,r=.003,ry=r);p.box(0,y+h/2,0,.33,h*.7,.254,'paper:f0ead8',r=0,ry=r);p.box(0,y+h/2,0,.014,h+.004,.262,'cotton:a8322c',r=0,ry=r);y+=h+.001
# ---- post office
@prop
def pigeonholes(p): # sorting rack 1.5 x 1.15 m on a table, letters in it; back at z=0
 for i in range(8):p.box(-.75+i*1.5/7,.62,.14,.014,1.16,.28,'pine:b8946b',r=.001)
 for j in range(7):p.box(0,.05+j*.19,.14,1.5,.012,.28,'pine:b8946b',r=.001)
 p.box(0,.62,.006,1.5,1.16,.01,'pine:8f6f4c',r=0);R=p.rng
 for i in range(7):
  for j in range(6):
   x=-.75+(i+.5)*1.5/7;y=.057+j*.19;p.box(x,y-.018+.004,.283,.09,.02,.003,'paper:f2eddc',r=0);n=int(R.random()*5.5);h=0
   for k in range(n):
    t=.005+.012*R.random();c=R.choice(['f3efe2','e7d3a6','d8b98a','cfe0ea','f0e2e0']);p.box(x+(R.random()-.5)*.02,y+h+t/2,.15+(R.random()-.5)*.03,.16-.03*R.random(),t,.22,'paper:'+c,r=0,ry=(R.random()-.5)*.1);h+=t
@prop
def post_box(p): # cast-iron pillar box, 1.35 m; the slot looks to +z
 RED='enamel:a3231d/2.4';p.lathe(0,0,0,[(0,0),(.235,0),(.235,.12),(.215,.14),(.205,.16),(.205,1.08),(.222,1.10),(.222,1.13)],RED,36);p.lathe(0,0,0,[(.225,0),(.240,0),(.240,.13),(.225,.135)],'enamel:1d1e20/2.4',36);p.lathe(0,1.13,0,[(.25,0),(.255,.015),(.25,.035),(.20,.075),(.10,.11),(.03,.12),(.02,.15),(0,.155)],RED,36)
 p.box(0,.97,.197,.20,.055,.03,'enamel:8c1c18/2.4',r=.008);p.box(0,.97,.2125,.165,.022,.004,'plastic:0c0c0c',r=0);p.box(0,.60,.188,.24,.44,.045,RED,r=.012,seg=3);p.cyl(.085,.60,.213,.010,.01,BRASS,rx=pi/2,n=12);p.box(0,.72,.2115,.15,.10,.003,'paper:f2efe6',r=0)
 for y in(.735,.715,.695):p.box(0,y,.2135,.11,.005,.0005,'plastic:333333',r=0)
@prop
def parcels(p): # brown boxes tied with string, one sewn in cloth
 R=p.rng
 def one(x,y,z,w,h,d,m,ry):
  with p.at(x,y+h/2,z,ry=ry):
   p.box(0,0,0,w,h,d,m,r=.006);p.box(0,0,0,w+.004,h+.004,.006,'cotton:d9c9a0',r=0);p.box(0,0,0,.006,h+.004,d+.004,'cotton:d9c9a0',r=0);p.box(w*.2,h/2+.001,d*.15,w*.42,.0015,d*.36,'paper:f4f0e4',r=0)
 one(0,0,0,.46,.30,.36,'paper:b58a5c',.05);one(.42,0,.06,.32,.20,.30,'paper:a97c50',-.12);one(.02,.30,-.01,.34,.22,.26,'cotton:e6dcc3',.2);one(.42,.20,.05,.24,.14,.2,'paper:c29a6a',.3);one(-.36,0,.10,.20,.16,.26,'cotton:dccfb2',.1);one(-.01,.52,0,.2,.1,.16,'paper:b58a5c',-.3)
@prop
def mail_sack(p): # canvas sack with a drawn neck
 def f(a,b):
  t=a*tau;q=b;r=(.23*(1-.10*abs(q-.35)*2) if q<.75 else .23*(1-(q-.75)/.25*.62))*(1+.05*sin(t*5+q*6)*(q>.5)+.03*sin(t*3+2));r*=min(1,(q*14)**.5+.02);return (cos(t)*r,.62*q,-sin(t)*r)
 p.sheet(f,30,22,'cotton:cdbb93',thick=.006);p.tube([(cos(a)*.115,.575,sin(a)*.115) for a in[i*tau/16 for i in range(16)]],.008,'cotton:7a5a3a',6,closed=True);p.box(0,.32,.215,.15,.09,.004,'paper:f0ead8',r=0,rx=-.05)
@prop
def scale_post(p): # letter scale with a pan and a dial
 p.box(0,.05,0,.26,.10,.24,'enamel:44595f/2.4',r=.018,seg=3);p.cyl(0,.12,0,.02,.06,CHROME);p.lathe(0,.15,0,[(0,0),(.13,0),(.135,.012),(.125,.012),(.12,.005),(0,.005)],CHROME,28)
 with p.at(0,.062,.121):p.cyl(0,0,0,.045,.006,'paper:f4f1e6',rx=pi/2,n=24);rod(p,(0,0,.005),(.022,.024,.005),.0015,'plastic:a8322c',4)
@prop
def stamps(p): # ink pad, two rubber stamps, a sheet of stamps, a wet sponge
 p.box(-.10,.008,.02,.12,.016,.08,BLK,r=.003);p.box(-.10,.0175,.02,.10,.003,.06,'cotton:3a2f6b',r=0)
 for x,z in((.02,-.02),(.08,.03)):p.box(x,.012,z,.05,.024,.022,'pine:a97c50',r=.003);p.lathe(x,.024,z,[(0,0),(.008,0),(.007,.03),(.014,.045),(.012,.065),(0,.07)],'teak:6b3f28',14)
 p.box(.02,.001,.10,.20,.001,.07,'paper:efe9d6',r=0)
 for i in range(8):
  for j in range(2):p.box(-.066+i*.0246,.0018,.083+j*.033,.020,.0006,.028,'paper:'+['c9604a','4f86a0','6a9a5a','c9a24a'][(i+j)%4],r=0)
 p.lathe(.18,0,.02,[(0,0),(.035,0),(.038,.018),(.030,.018),(.028,.010),(0,.010)],'glass:cfe6ea',18);p.cyl(.18,.016,.02,.026,.012,'cotton:d7b04a')
# ---- bank
@prop
def atm(p): # cash machine, 0.62 x 1.5 m, back at z=0
 B='enamel:24506e*/2.2';p.box(0,.40,.24,.60,.80,.46,'enamel:c9cecd/2.2',r=.012,seg=3);p.box(0,1.14,.19,.60,.70,.36,'enamel:c9cecd/2.2',r=.012,seg=3);p.box(0,1.46,.22,.62,.16,.42,B,r=.02,seg=3)
 with p.at(0,1.19,.372,rx=-.14):p.box(0,0,0,.40,.32,.02,BLK,r=.006);p.box(0,0,.0105,.35,.265,.002,'glow:2f6f9a',r=0);[p.box(0,.07-i*.05,.012,.26-.04*i,.014,.001,'glow:d8ecf5',r=0) for i in range(4)];[p.box(x*.225,.08-i*.053,.004,.03,.024,.02,'plastic:9aa2a4',r=.004) for x in(-1,1) for i in range(4)]
 with p.at(0,.865,.42,rx=.42):
  p.box(0,0,0,.52,.03,.24,'steel:b9bebd',r=.006)
  for i in range(4):
   for j in range(4):p.box(-.10+i*.042,.019,-.062+j*.040,.034,.010,.030,'steel:'+('d9dddc' if i<3 else ['b8453a','d6a93a','4f9a5a','8f9698'][j]),r=.003)
 p.box(.17,1.0,.375,.12,.018,.02,'plastic:101214',r=.003);p.box(.17,1.0,.387,.13,.035,.006,'glow:46c26a',r=.003);p.box(.17,.935,.375,.10,.01,.02,'plastic:101214',r=.002);p.box(0,.66,.472,.34,.05,.012,'steel:8f9698',r=.004);p.box(0,.66,.479,.28,.014,.003,'plastic:0a0a0a',r=0)
@prop
def safe_vault(p): # strongroom door in its frame, 1.24 x 2.1 m; back at z=0
 p.box(0,1.05,.04,1.24,2.1,.08,'steel:6d7476',r=.006);p.box(0,1.05,.11,1.04,1.90,.12,'steel:8f9799/1.2',r=.016,seg=3)
 for y in(.35,1.05,1.75):p.cyl(-.56,y,.13,.035,.22,'steel:70777a',n=20)
 p.lathe(.12,1.12,.17,[(0,0),(.055,0),(.05,.04),(.03,.06),(0,.06)],CHROME,24,rx=pi/2)
 for i in range(5):a=i*tau/5+.3;rod(p,(.12,1.12,.225),(.12+cos(a)*.19,1.12+sin(a)*.19,.235),.012,CHROME,10);p.ball(.12+cos(a)*.19,1.12+sin(a)*.19,.235,.02,.02,.02,BRASS,10,6)
 p.tube([(.12+cos(a)*.15,1.12+sin(a)*.15,.232) for a in[i*tau/28 for i in range(28)]],.010,CHROME,8,closed=True);p.lathe(.12,1.46,.17,[(0,0),(.05,0),(.045,.022),(0,.025)],BRASS,28,rx=pi/2);p.box(.12,.78,.172,.20,.06,.004,BRASS,r=.002)
 for y in(.2,.5,.8,1.3,1.6,1.9):p.cyl(.5,y,.12,.014,.02,CHROME,rx=pi/2,n=12)
@prop
def notes_counter(p): # machine that counts notes, a bundle in it
 p.box(0,.09,0,.28,.18,.24,'plastic:d3d7d4',r=.022,seg=3);p.box(0,.205,-.04,.24,.06,.12,'plastic:3a4146',r=.01);p.box(0,.235,-.02,.16,.07,.028,'paper:a8b88a',r=.002,rx=-.4);p.box(0,.11,.121,.10,.04,.003,'glow:4ad07a',r=0);p.box(0,.045,.13,.17,.02,.06,'plastic:3a4146',r=.004);p.box(0,.062,.13,.15,.014,.045,'paper:c6a9b8',r=.001)
# ---- police
@prop
def bars_cell(p): # 1 m of cell grille, 2.4 m high
 I='enamel:3b4a50/2.6'
 for i in range(8):p.cyl(-.4375+i*.125,1.2,0,.011,2.38,I,n=10)
 for y in(.06,.9,1.6,2.36):p.box(0,y,0,1.0,.05,.018,I,r=.003)
@prop
def rack_lathi(p): # bamboo staves, two cane shields and helmets on a wall board; back at z=0
 p.box(0,1.2,.012,1.5,1.5,.022,'pine:7b6040',r=.004)
 for y in(.75,1.55):p.box(-.38,y,.045,.60,.05,.05,'teak:5a3d2a',r=.006)
 for i in range(5):p.tube([(-.62+i*.12,.42,.075),(-.62+i*.12+.004,1.1,.077),(-.62+i*.12,1.86,.075)],lambda t:.014+.0015*(int(t*10)%2),'cane:c9a868',9)
 for i in range(3):
  x=.08+i*.27;p.lathe(x,1.62,.10,[(0,.10),(.05,.095),(.10,.06),(.125,0),(.150,-.02),(.145,-.028),(.12,-.012),(0,-.01)],'plastic:9a8458',24,sz=1.12);rod(p,(x,1.60,.02),(x,1.60,.08),.008,IRON)
 for x in(.16,.52):
  def sh(a,b,x=x):t=(a-.5)*1.5;return (x+sin(t)*.21,.52+b*.80,.045+(cos(t)-cos(.75))*.20)
  p.sheet(sh,12,2,'cane:b8935a',thick=.012);p.tube([sh(a/12,1) for a in range(13)],.008,'leather:4a3020',6);p.tube([sh(a/12,0) for a in range(13)],.008,'leather:4a3020',6)
@prop
def wireless_set(p): # base radio with a hand microphone
 p.box(0,.075,0,.34,.15,.26,'enamel:4a5250/2.6',r=.010,seg=3);p.box(-.06,.09,.131,.16,.05,.003,'glow:d88a2a',r=0)
 for x in(.07,.12):p.cyl(x,.10,.137,.016,.016,BLK,rx=pi/2,n=16)
 for i in range(5):p.box(-.12+i*.03,.035,.131,.018,.012,.006,BLK,r=.002)
 P=[(.15,.05,.13)]+[(.17+.02*sin(i*1.9),.04-.0*i,.16+i*.012) for i in range(8)]+[(.24,.02,.26)];p.tube(P,.004,BLK,6);p.box(.26,.022,.28,.055,.044,.085,BLK,r=.012,seg=3)
@prop
def pegs_caps(p): # a rail with khaki caps and a rain cape; back at z=0
 p.box(0,0,.012,1.2,.09,.024,'teak:5a3d2a',r=.005)
 for i in range(6):rod(p,(-.5+i*.2,0,.02),(-.5+i*.2,.015,.09),.007,BRASS)
 for i in(0,1,3):x=-.5+i*.2;p.lathe(x,.0,.10,[(0,.075),(.085,.07),(.115,.05),(.10,.02),(.088,.018),(.086,-.022),(.08,-.02),(0,-.015)],'twill:a08a58',22);p.lathe(x,.0,.10,[(.089,-.02),(.091,-.018),(.091,0),(.089,.002)],'leather:4a2f1c',22);p.ball(x,.02,.192,.012,.014,.006,BRASS,10,6)
 def cape(a,b):x=.42+(a-.5)*(.12+.30*min(1,b*2.4));return (x,-.01-.95*b,.055+.03*sin(a*17)*min(1,b*2)+.02)
 p.sheet(cape,24,16,'twill:4d5238',thick=.006)
# ---- cyber cafe
@prop
def station_pc(p): # a cubicle 1.1 m wide: desk, side panels, monitor, keyboard, mouse, headphones, tower below. The screen looks to +z
 L='pine:c2b49a*/1.2';p.box(0,.735,0,1.08,.03,.62,L,r=.006);p.box(0,.62,-.30,1.08,1.0,.018,'plastic:5d7a86*',r=.003)
 for x in(-.545,.545):p.box(x,.60,-.0,.022,1.18,.64,L,r=.004)
 p.lathe(-.02,.75,-.12,[(0,0),(.11,0),(.11,.008),(.025,.018),(.022,.12),(0,.12)],BLK,24);p.box(-.02,1.03,-.115,.53,.33,.022,BLK,r=.008,seg=3);p.box(-.02,1.036,-.1025,.50,.285,.002,'plastic:0c1116/.3',r=0)
 p.box(-.04,.761,.12,.42,.014,.13,'plastic:2b2e31',r=.004)
 for j in range(5):
  n=[14,14,13,12,8][j];w=.40/n
  for i in range(n):p.box(-.04-.20+(i+.5)*w,.771,.072+j*.0235,w*.84,.008,.0195,'plastic:'+('d8d9d4' if(i+j)%9 else 'b9bfc2'),r=.0015,seg=1)
 p.box(.29,.752,.14,.22,.003,.19,'twill:33424c',r=.001);p.pad(.29,.770,.14,.062,.036,.105,BLK,n=8,puff=.6);P=[(.29,.768,.09),(.27,.757,.03),(.20,.755,-.05),(.16,.755,-.2)];p.tube(P,.002,BLK,5)
 with p.at(.44,.93,-.20,rx=.1):p.tube([(cos(a)*.085,sin(a)*.10,0) for a in[pi*i/14 for i in range(15)]],.007,BLK,7);[p.ball(x*.085,-.02,0,.022,.045,.04,'leather:26282a',12,8) for x in(-1,1)];rod(p,(.10,.09,-.09),(0,.09,-.0),.006,CHROME)
 p.box(.36,.24,-.06,.19,.42,.42,'enamel:33383b/2.6',r=.008);p.box(.36,.36,.152,.15,.04,.004,'plastic:17191b',r=.002);p.cyl(.36,.28,.153,.012,.006,'glow:4ac2ff',rx=pi/2,n=12);[p.box(.36,.10+i*.018,.152,.12,.006,.003,'plastic:17191b',r=0) for i in range(5)]
 for x in(.03,.30):p.tube([(x,.72,-.24),(x+.03,.55,-.27),(x+.06,.34,-.27)],.004,BLK,5)
@prop
def printer_big(p): # office copier, 0.62 x 1.1 m, paper in the tray
 W='plastic:dcdfdb';p.box(0,.36,0,.60,.64,.58,W,r=.016,seg=3)
 for i in range(3):p.box(0,.16+i*.17,.293,.54,.15,.012,W,r=.006);p.box(0,.205+i*.17,.302,.16,.02,.008,'plastic:7d8588',r=.004)
 p.box(-.04,.80,-.04,.50,.24,.48,W,r=.014,seg=3);p.box(0,.735,.06,.52,.02,.44,'plastic:9aa1a3',r=.004);p.box(-.02,.75,.12,.21,.008,.30,'paper:fbfaf5',r=.001);p.box(0,.955,-.02,.60,.06,.54,W,r=.014,seg=3);p.box(0,1.01,-.04,.56,.05,.46,'plastic:4a5154',r=.016,seg=3)
 with p.at(.20,.985,.27,rx=.5):p.box(0,0,0,.18,.014,.11,BLK,r=.004);p.box(-.03,.0075,0,.09,.001,.07,'glow:4a90b8',r=0);p.box(.05,.009,.02,.022,.006,.022,'glow:46c26a',r=.003)
 for x in(-.24,.24):
  for z in(-.22,.22):castor(p,x,z,.022)
@prop
def scanner_flat(p):
 p.box(0,.035,0,.30,.06,.45,'plastic:d3d7d4',r=.010,seg=3);p.box(0,.0725,-.01,.285,.02,.42,'plastic:5a6265',r=.008,seg=3);[p.cyl(-.06+i*.04,.068,.212,.010,.006,'plastic:8f979a') for i in range(3)]
@prop
def ups_box(p):
 p.box(0,.12,0,.14,.24,.34,BLK,r=.008);p.box(0,.19,.171,.09,.03,.003,'glow:4ad07a',r=0);[p.box(0,.06+i*.014,.171,.09,.005,.002,'plastic:0a0a0a',r=0) for i in range(5)]
@prop
def reams(p): # paper in wrappers, one open
 for i in range(5):p.box((p.rng.random()-.5)*.02,.026+i*.053,0,.30,.05,.215,'paper:'+['3f6f9a','e9e9e2','3f6f9a','b8453a','e9e9e2'][i],r=.004,ry=(p.rng.random()-.5)*.1)
 p.box(.0,.275,0,.297,.02,.21,'paper:fcfbf6',r=.001)
@prop
def router(p): # on the wall, back at z=0
 p.box(0,0,.02,.24,.15,.035,'plastic:eceeec',r=.008,seg=3);[p.box(-.08+i*.03,.05,.0385,.010,.005,.002,'glow:'+('4ad07a' if i%3 else 'ffb03a'),r=0) for i in range(6)];[p.tube([(x,.07,.02),(x*1.25,.25,.025)],.006,'plastic:eceeec',7) for x in(-.09,.09)]
# ---- fire station
@prop
def engine_fire(p): # a hill-road fire tender, 6.3 m long, 2.1 m wide; it looks to +z
 R='enamel:b0201a/1.5';D='enamel:7f1512/1.6';G='plastic:14191c/.4';C='steel:c3c8c8'
 L=6.3
 # chassis, wings and cab
 p.box(0,.62,-.1,.9,.16,5.8,'steel:2c2f31',r=.01);p.box(0,1.02,2.42,2.06,.62,1.36,R,r=.10,seg=4)
 p.slab(0,1.80,0,[(1.70,-1.03),(2.86,-1.0),(3.10,-.96),(3.10,.96),(2.86,1.0),(1.70,1.03)][::1] and [(-1.03,1.74),(1.03,1.74),(1.0,2.92),(.92,3.06),(-.92,3.06),(-1.0,2.92)],.98,R,r=.07,seg=3)
 p.box(0,1.87,3.02,1.76,.62,.10,G,r=.03,seg=3);p.box(0,1.87,3.075,.035,.60,.012,RUB,r=0)
 for x in(-1,1):
  p.box(x*1.012,1.90,2.42,.04,.52,.84,G,r=.012);p.box(x*1.036,1.40,2.42,.012,.02,1.0,D,r=0);p.box(x*1.036,1.55,1.98,.012,.98,.012,D,r=0);p.box(x*1.036,1.55,2.88,.012,.98,.012,D,r=0);p.box(x*1.055,1.46,2.08,.02,.03,.14,CHROME,r=.006)
  p.tube([(x*1.02,2.02,2.95),(x*1.20,2.06,3.02),(x*1.22,1.9,3.03)],.012,BLK,7);p.box(x*1.23,1.80,3.03,.05,.30,.17,BLK,r=.02,seg=3)
  for z in(-1.75,2.2): # wheels with hubs
   p.lathe(x*.86,.46,z,[(.20,-.14),(.40,-.14),(.45,-.10),(.462,0),(.45,.10),(.40,.14),(.20,.14)],RUB,36,rz=pi/2);p.lathe(x*.90,.46,z,[(0,-.10*x),(.10,-.10*x),(.12,-.02*x),(.24,-.0*x),(.27,-.06*x),(.27,.04)] if x<0 else [(.27,-.04),(.27,.06),(.24,.0),(.12,.02),(.10,.10),(0,.10)],'enamel:c9cdcb/2',28,rz=-pi/2)
   p.tube([(x*1.0,.46+sin(a)*.54,z+cos(a)*.54) for a in[pi*i/16 for i in range(17)]],.035,'plastic:1c1f21',8)
  p.box(x*.80,1.12,3.115,.30,.18,.05,CHROME,r=.03,seg=3);p.ball(x*.80,1.12,3.135,.115,.07,.03,'glass:f4f6f6',18,8);p.ball(x*.80,1.12,3.125,.05,.05,.02,'glow:fff3d8',12,6);p.box(x*.80,.96,3.115,.22,.06,.03,'glow:d8842a',r=.008)
 p.box(0,.66,3.14,2.04,.24,.16,C,r=.04,seg=4)
 for i in range(6):p.box(0,.90+i*.045,3.11,1.10,.02,.03,'steel:2c2f31',r=.004)
 # body: lockers with roller doors, a pump panel, steps, a stripe
 p.box(0,1.62,-.72,2.06,1.52,4.60,R,r=.05,seg=3)
 for x in(-1,1):
  for i in range(4):
   z=1.05-i*1.12
   if i==2 and False:continue
   p.box(x*1.032,1.68,z,.012,1.12,1.0,'steel:70777a',r=.006)
   for k in range(14):p.box(x*1.040,1.16+k*.078,z,.012,.066,.94,C,r=.006,seg=1)
   p.box(x*1.05,1.13,z,.02,.03,.30,BLK,r=.004)
  p.box(x*1.036,1.00,-.72,.010,.12,4.58,'enamel:f0eee6/2',r=0);p.box(x*1.036,.92,-.72,.010,.03,4.58,'enamel:d9b93a/2',r=0);p.box(x*.92,.62,-.1,.26,.05,2.6,'steel:9aa1a3',r=.01)
 # roof: ladder on its rack, hose reel, the beacon bar
 p.box(0,2.40,-.72,1.9,.03,4.4,'steel:9aa1a3',r=.004)
 for x in(-.20,.20):rod(p,(x,2.60,-3.1),(x,2.60,2.6),.030,'steel:c9cdcc',10);rod(p,(x*1.0+.55,2.55,-2.9),(x*1.0+.55,2.55,1.4),.026,'pine:b98d5c',10)
 for i in range(17):rod(p,(-.20,2.60,-2.95+i*.34),(.20,2.60,-2.95+i*.34),.014,'steel:c9cdcc',8)
 for i in range(13):rod(p,(.35,2.55,-2.75+i*.34),(.75,2.55,-2.75+i*.34),.013,'pine:b98d5c',7)
 for z in(-2.4,.8):p.box(0,2.49,z,1.7,.05,.06,'steel:5a6062',r=.006)
 p.box(0,2.36,2.62,1.3,.07,.24,'steel:2c2f31',r=.01);[p.lathe(x,2.39,2.62,[(0,0),(.14,0),(.135,.10),(.10,.135),(0,.14)],'glass:3a6ad8',22) for x in(-.48,.48)];[p.cyl(x,2.45,2.62,.05,.09,'glow:2f5ad0') for x in(-.48,.48)]
 # back: pump gauges, couplings, a rolled hose
 p.box(0,1.45,-3.035,1.5,.90,.02,'steel:b5babb',r=.006)
 for i in range(3):p.cyl(-.40+i*.40,1.72,-3.05,.075,.025,CHROME,rx=pi/2,n=24);p.cyl(-.40+i*.40,1.72,-3.064,.062,.004,'paper:f4f1e6',rx=pi/2,n=24);rod(p,(-.40+i*.40,1.72,-3.068),(-.37+i*.40,1.76,-3.068),.003,'plastic:a8322c',4)
 for i in range(4):p.cyl(-.50+i*.333,1.28,-3.09,.055,.11,BRASS,rx=pi/2,n=20);p.cyl(-.50+i*.333,1.28,-3.15,.065,.03,'enamel:b0201a/2',rx=pi/2,n=20)
 for x in(-.86,.86):p.box(x,1.0,-3.04,.14,.10,.03,'glow:b8241c',r=.01);p.box(x,.88,-3.04,.14,.08,.03,'glow:d8842a',r=.01)
 p.box(0,.62,-3.05,1.9,.05,.34,'steel:9aa1a3',r=.01)
@prop
def rack_fire(p): # helmets over boots and coats on pegs, 1.8 m for four; back at z=0
 p.box(0,1.95,.17,1.8,.03,.34,'pine:7b6040',r=.004);p.box(0,1.62,.012,1.8,.10,.024,'pine:7b6040',r=.004)
 for i in range(4):
  x=-.675+i*.45;p.lathe(x,1.965,.18,[(0,.15),(.06,.145),(.11,.11),(.13,.04),(.13,.02),(.17,.0),(.17,-.004),(.125,.006),(0,.006)],'plastic:'+('c9a02a' if i else 'a8231c'),26,sz=1.18);p.box(x,2.10,.18,.012,.05,.24,'plastic:c9a02a',r=.004);rod(p,(x,1.62,.02),(x,1.64,.09),.008,CHROME)
  def coat(a,b,x=x):
   w=.19+.05*min(1,b*5)+.03*b;t=(a-.5)*2;return (x+t*w,1.62-.95*b-.07*abs(t)**1.6*(1-b),.10+.055*(1-t*t)**.5+.012*sin(a*21+x)*b)
  p.sheet(coat,20,14,'twill:2c3440',thick=.012)
  for y in(1.05,.80):p.sheet(lambda a,b,y=y,x=x:(coat(a,(1.62-y)/.95+b*.045,x)[0],coat(a,(1.62-y)/.95+b*.045,x)[1],coat(a,(1.62-y)/.95+b*.045,x)[2]+.004),20,1,'plastic:d6d24a',both=True)
  for e in(-1,1):p.lathe(x+e*.075,0,.17,[(0,0),(.05,0),(.05,.05),(.046,.10),(.050,.34),(.044,.34),(.04,.10),(0,.08)],'plastic:1d1f20',18);p.ball(x+e*.075,.045,.235,.05,.045,.085,'plastic:1d1f20',14,8)
@prop
def hose_rolls(p): # canvas hose rolled flat with brass couplings, on a two-tier rack 1.2 m wide
 for y in(.35,.95):
  for z in(-.14,.14):rod(p,(-.6,y,z),(.6,y,z),.014,'steel:5a6062')
 for x in(-.6,.6):
  for z in(-.14,.14):p.box(x,.65,z,.035,1.3,.035,'steel:5a6062',r=.003)
 for y in(.35,.95):
  for i in range(4):
   x=-.42+i*.28;P=[]
   for k in range(150):a=k*.22;r=.045+.0042*a;P.append((x,y+.185+sin(a)*r,cos(a)*r))
   V=[];F=[]
   for q in P:V+=[(x-.036,q[1],q[2]),(x+.036,q[1],q[2])]
   F=[[2*k,2*k+1,2*k+3,2*k+2] for k in range(149)];p.add(V,F,'cotton:'+['d2c7a8','b8453a','d2c7a8','c9bb96'][i]);p.add(V,[f[::-1] for f in F],'cotton:d2c7a8');p.cyl(x,P[-1][1]+.02,P[-1][2],.03,.09,BRASS,n=16,rz=pi/2)
@prop
def buckets_sand(p): # four red buckets of sand on a hook rail; back at z=0
 p.box(0,1.45,.02,1.5,.08,.04,'enamel:e9e7de/2.4',r=.004)
 for i in range(4):
  x=-.57+i*.38;rod(p,(x,1.45,.04),(x,1.42,.14),.008,IRON);p.lathe(x,1.02,.16,[(0,0),(.09,0),(.135,.25),(.140,.255),(.132,.255),(.128,.22)],'enamel:b0201a/2.4',24);p.lathe(x,1.02,.16,[(0,.225),(.128,.215)][::-1],'plain:c9ae7c',18);p.tube([(x+cos(a)*.135,1.27+sin(a)*.14,.16) for a in[pi*k/12 for k in range(13)]],.004,IRON,6)
# ---- tourism and gallery
@prop
def rack_leaflets(p): # wall rack with four rows of leaflets, 0.9 x 1.4 m; back at z=0
 p.box(0,1.15,.012,.92,1.42,.022,'pine:b8946b*',r=.004)
 for j in range(4):
  y=.55+j*.34;p.box(0,y,.055,.88,.02,.09,'pine:b8946b*',r=.003);p.box(0,y+.05,.10,.88,.05,.006,'glass:e8f0f0',r=0)
  for i in range(5):
   with p.at(-.35+i*.175,y+.125,.055,rx=-.16):p.box(0,0,0,.125,.22,.012+.01*p.rng.random(),'paper:f3efe2',r=.001);p.label(0,.03,.0118,.118,.14,(i*3+j*5)%12,layer='prints');p.box(0,-.075,.0115,.10,.016,.001,'paper:'+['7a2f4d','2f6a5a','2f4b66','a3501f','5a3d6b'][(i+j)%5],r=0)
def heights():
 q=np.frombuffer(gzip.open(os.path.join(GAME,'data','N29E079.hgt.gz')).read(),'>i2').reshape(3601,3601);la,lo=29.3865,79.4560;r,c=int((30-la)*3600),int((lo-79)*3600);return q[r-72:r+73,c-90:c+91].astype(float) # 4.4 km north to south, 4.9 km across
@prop
def relief_map(p): # the lake basin carved to scale (1:2900, heights doubled) on a dark table under glass; north is -z
 H=heights();H=(H+np.roll(H,1,0)+np.roll(H,1,1)+np.roll(H,(1,1),(0,1)))/4;lake=1937.;nx,nz=90,72;W,D=1.68,1.50
 def h(a,b):
  y=b*(H.shape[0]-1);x=a*(H.shape[1]-1);i,j=min(int(y),H.shape[0]-2),min(int(x),H.shape[1]-2);u,v=x-j,y-i;return (H[i,j]*(1-u)*(1-v)+H[i,j+1]*u*(1-v)+H[i+1,j]*(1-u)*v+H[i+1,j+1]*u*v)
 Z=np.array([[h(i/nx,j/nz) for j in range(nz+1)] for i in range(nx+1)])
 flat=lambda i,j:abs(Z[i,j]-lake)<9 and np.ptp(Z[max(0,i-1):i+2,max(0,j-1):j+2])<7
 F=np.array([[flat(i,j) for j in range(nz+1)] for i in range(nx+1)]);G=np.zeros_like(F);from_=[(i,j) for i in range(38,58) for j in range(24,56) if F[i,j]];seen=set();best=[]
 for q in from_:
  if q in seen:continue
  st=[q];seen.add(q);part=[]
  while st:
   a=st.pop();part.append(a)
   for d in((1,0),(-1,0),(0,1),(0,-1)):
    b=(a[0]+d[0],a[1]+d[1])
    if 0<=b[0]<=nx and 0<=b[1]<=nz and F[b] and b not in seen:seen.add(b);st.append(b)
  if len(part)>len(best):best=part
 for a in best:G[a]=True
 low=Z.min();Y=.84+(Z-low)*.00069
 def col(a,b):
  i,j=min(nx,int(round(a*nx))),min(nz,int(round(b*nz)))
  if G[i,j]:return 0x2f6f7f
  s=np.ptp(Z[max(0,i-1):i+2,max(0,j-1):j+2]);t=(Z[i,j]-low)/(np.ptp(Z));c=(.36,.44,.26) if s<34 else(.27,.37,.20) if s<62 else(.46,.42,.33);k=.82+.5*t;return (int(min(1,c[0]*k)*255)<<16)|(int(min(1,c[1]*k)*255)<<8)|int(min(1,c[2]*k)*255)
 V=[((i/nx-.5)*W,Y[i,j],(j/nz-.5)*D) for i in range(nx+1) for j in range(nz+1)];Q=nz+1;fs=[[i*Q+j,i*Q+j+1,(i+1)*Q+j+1,(i+1)*Q+j] for i in range(nx) for j in range(nz)];p.add(V,fs,'plain:ffffff/1.2',colors=[linear(col(f[0]//Q/nx,f[0]%Q/nz)) for f in fs])
 for e in(-1,1):
  x=0 if e<0 else nx;p.add([v for j in range(nz+1) for v in((e*W/2,.80,(j/nz-.5)*D),(e*W/2,Y[x,j],(j/nz-.5)*D))],[([2*j,2*j+1,2*j+3,2*j+2] if e<0 else[2*j,2*j+2,2*j+3,2*j+1])[::-1] for j in range(nz)],'teak:5a3d2a')
  z=0 if e<0 else nz;p.add([v for i in range(nx+1) for v in(((i/nx-.5)*W,.80,e*D/2),((i/nx-.5)*W,Y[i,z],e*D/2))],[([2*i,2*i+2,2*i+3,2*i+1] if e<0 else[2*i,2*i+1,2*i+3,2*i+2])[::-1] for i in range(nx)],'teak:5a3d2a')
 p.box(0,.77,0,W+.14,.06,D+.14,'teak:4b3020',r=.01,seg=3)
 for x in(-1,1):
  for z in(-1,1):p.box(x*(W/2-.02),.37,z*(D/2-.02),.09,.74,.09,'teak:4b3020',r=.01)
 for e in(-1,1):p.box(e*(W/2+.05),1.16,0,.006,.72,D+.10,'glass:e8f2f2',r=0);p.box(0,1.16,e*(D/2+.05),W+.10,.72,.006,'glass:e8f2f2',r=0)
 p.box(0,1.523,0,W+.12,.006,D+.12,'glass:e8f2f2',r=0);p.box(0,.86,D/2+.075,.34,.09,.006,BRASS,r=.002)
@prop
def telescope_brass(p):
 for i in range(3):a=i*tau/3+.5;p.tube([(0,1.06,0),(cos(a)*.42,0,sin(a)*.42)],.017,'teak:6b3f28',8);p.lathe(cos(a)*.42,0,sin(a)*.42,[(0,0),(.022,0),(.018,.04),(0,.04)],BRASS,12)
 p.cyl(0,1.10,0,.035,.10,BRASS,n=20)
 with p.at(0,1.24,0,rx=-.32):p.lathe(0,0,-.55,[(0,0),(.028,0),(.028,.12),(.034,.12),(.034,.30),(.042,.30),(.042,.55)],BRASS,24,rx=pi/2);p.lathe(0,0,0,[(.044,0),(.048,.02),(.048,.50),(.056,.50),(.056,.58),(.045,.58),(.045,.56),(0,.555)],'leather:5a2f22',24,rx=pi/2);p.lathe(0,0,0,[(.0565,.50),(.0565,.58),(.045,.581)],BRASS,24,rx=pi/2)
@prop
def case_show(p): # glass show case on a dark plinth, 0.9 m
 p.box(0,.42,0,.90,.84,.50,'walnut:4b3324/1.1',r=.006);p.box(0,.848,0,.92,.02,.52,'steel:26282b',r=.003);p.box(0,.862,0,.84,.012,.44,'cotton:5a2a30*',r=.002)
 for x in(-.44,.44):p.box(x,1.18,0,.006,.62,.48,'glass:e8f2f2',r=0)
 for z in(-.24,.24):p.box(0,1.18,z,.88,.62,.006,'glass:e8f2f2',r=0)
 p.box(0,1.50,0,.90,.02,.50,'steel:26282b',r=.003);p.box(0,1.487,0,.70,.006,.04,'glow:ffe6bc',r=0);p.box(0,.70,.252,.26,.08,.004,'paper:f3efe2',r=0)
@prop
def rope_brass(p): # brass post with a velvet rope hanging to the next, 1.4 m along x
 p.lathe(0,0,0,[(0,0),(.15,0),(.15,.012),(.04,.04),(.02,.06),(.018,.86),(.03,.88),(.018,.90),(.032,.94),(.02,.975),(0,.98)],BRASS,26);p.tube([(.02+1.36*i/18,.86-.20*sin(pi*i/18),0) for i in range(19)],.017,'boucle:7a1f2b',9)
@prop
def stones(p): # four rocks of the valley on little stands, 0.7 m
 for i,(c,m) in enumerate((('8a8f94','granite'),('b8a888','plain'),('6a7a6a','granite'),('9a7a6a','plain'))):
  x=-.27+i*.18;p.box(x,.012,0,.13,.024,.12,'walnut:4b3324',r=.003);R=random.Random(i+3);K=[(R.random(),R.random()) for _ in range(9)]
  def f(a,b,K=K,x=x):t=a*tau;q=b*pi;r=.055*(1+.22*sin(t*2+K[0][0]*6)*sin(q)+.14*sin(t*3+q*2+K[1][0]*6)*sin(q)+.10*sin(q*5+t));return (x+cos(t)*sin(q)*r,.022+.045-cos(q)*r*.85,-sin(t)*sin(q)*r)
  p.sheet(f,14,10,m+':'+c+'/1.6')
@prop
def camera_plate(p): # wooden plate camera with bellows on a tripod
 for i in range(3):a=i*tau/3+.5;p.tube([(0,1.05,0),(cos(a)*.36,0,sin(a)*.36)],.016,'teak:8a5a34',8)
 p.box(0,1.08,.03,.20,.03,.36,'teak:7a4a2a',r=.004);p.box(0,1.25,-.12,.28,.30,.05,'teak:7a4a2a',r=.005);p.box(0,1.22,.16,.18,.20,.03,'teak:7a4a2a',r=.004);n=9
 for i in range(n):t=i/n;w=.24-.09*t;p.box(0,1.245-.02*t,-.09+.235*t,w,w,.012,'leather:2a1c18',r=.003);p.box(0,1.245-.02*t,-.078+.235*t,w-.03,w-.03,.014,'leather:1d1412',r=0)
 p.lathe(0,1.22,.175,[(0,0),(.05,0),(.05,.02),(.036,.025),(.036,.07),(.042,.075),(.030,.075),(.028,.06),(0,.055)],BRASS,24,rx=pi/2)
# ---- showroom
@prop
def stand_price(p): # a slanted board beside a car
 p.lathe(0,0,0,[(0,0),(.17,0),(.17,.014),(.03,.04),(0,.04)],'steel:26282b',28);p.cyl(0,.52,0,.014,.98,CHROME,n=12)
 with p.at(0,1.08,.02,rx=-.5):p.box(0,0,0,.40,.28,.018,'steel:26282b',r=.004);p.box(0,0,.0095,.37,.25,.002,'paper:f6f3ea',r=0);p.box(-.02,.085,.011,.28,.035,.001,'plastic:8c2f2a',r=0);[p.box(-.06+.02*(i%2),.03-i*.035,.011,.20+.04*(i%2),.010,.001,'plastic:4a4e50',r=0) for i in range(4)]
@prop
def disc_floor(p): # polished display disc 4.6 m across, a thread of light under its rim
 p.lathe(0,0,0,[(2.30,.05),(2.30,.085),(2.285,.10),(0,.10)],'granite:3a3d40/.45',72);p.lathe(0,0,0,[(2.20,0),(2.20,.05),(2.30,.05)],'steel:26282b',72);p.lathe(0,.03,0,[(2.215,0),(2.215,.015)],'glow:ffe2b0',72)
@prop
def laptop(p): # an old grey laptop, open, 0.34 m wide. The screen looks to +z, tilted back a little
 G='plastic:8d9498/1.3';p.box(0,.012,.0,.34,.020,.235,G,r=.005,seg=3);p.box(0,.0225,-.022,.292,.002,.112,'plastic:1b1e20/1.4',r=0);p.box(0,.0226,.075,.095,.0015,.058,'plastic:747b80',r=.0008)
 for j in range(5):
  n=[14,14,13,12,7][j];w=.284/n
  for i in range(n):p.box(-.142+(i+.5)*w,.0246,-.068+j*.0222,w*.86,.004,.0186,'plastic:2b2f33/1.3',r=.0008,seg=1)
 for x in(-.11,.11):p.cyl(x,.024,-.117,.0055,.05,'plastic:5d6468',rz=pi/2,n=10)
 with p.at(0,.026,-.119,rx=-.30):
  p.box(0,.113,0,.34,.222,.009,G,r=.004,seg=3);p.box(0,.115,.0048,.326,.206,.001,BLK,r=0);p.box(0,.117,.0056,.306,.180,.0006,'plastic:0c1116/.3',r=0);p.cyl(0,.2135,.0056,.002,.001,'plastic:3a4a5a',rx=pi/2,n=8)
 p.box(-.13,.0226,.094,.028,.0006,.018,'paper:2f5f7a',r=0);p.tube([(.17,.012,-.09),(.21,.006,-.12),(.23,.004,-.22),(.17,.004,-.30)],.0022,BLK,5)
BY=dict(S)
