# Puts pictures of an older and the present build side by side: python tools/pairs.py <before dir> <after dir> <out dir> [--new a,b,c]
# Both folders come from tools/shots.cjs with tools/evidence.json. Views named after --new had no room to photograph before.
import sys,os,json
from PIL import Image,ImageDraw,ImageFont
a=sys.argv[1:];new=[]
if '--new' in a:i=a.index('--new');new=a[i+1].split(',');del a[i:i+2]
before,after,out=a;here=os.path.dirname(os.path.abspath(__file__));ids=[v['id'] for v in json.load(open(here+'/evidence.json'))];os.makedirs(out,exist_ok=True)
W,H,G,T=960,540,10,34;font=ImageFont.truetype(here+'/fonts/lat700.ttf',20)
SHEETS={'homes':['living','bedroom'],'residence':['living-luxury','bedroom-luxury','kitchen','bathroom','balcony','dining'],'details':['bedsheet','pillow','sofa','armchair'],'shops':['sweet-shop','sweet-counter','hotel-lobby','hotel-bedroom'],'public':['hospital','school','government-office','police-station','bus-station'],'vehicles':['vehicle','vehicle-interior','vehicle-engine','motorcycle','boat'],'places':['naini-lake','mall-road','tallital','mallital','bazaar-front'],'hills':['mountains','aerial','forest'],'sky':['sunrise','sunset','rain','fog','snow','night']}
left=set(ids)-{i for v in SHEETS.values() for i in v}
if left:sys.exit('views on no sheet: '+' '.join(sorted(left)))
def pic(d,i):
 p=f'{d}/{i}.png';return Image.open(p).convert('RGB').resize((W,H),Image.LANCZOS) if os.path.exists(p) and not(d==before and i in new) else None
SAY={'balcony':'swing at the lake windows','motorcycle':'scooter'}
for name,L in SHEETS.items():
 if all(i in new for i in L): # nothing to set beside them: two present views in a row
  R=(len(L)+1)//2;im=Image.new('RGB',(2*W+3*G,R*(H+T+G)+G),'#16242c');d=ImageDraw.Draw(im)
  for n,i in enumerate(L):
   x,y=G+n%2*(W+G),G+n//2*(H+T+G);p=pic(after,i)
   if not p:sys.exit('missing '+i)
   d.text((x+4,y+5),SAY.get(i,i.replace('-',' '))+', new room',font=font,fill='#f4efe5');im.paste(p,(x,y+T))
  im.save(f'{out}/compare-{name}.jpg',quality=84,optimize=True,progressive=True);print(name,im.size);continue
 im=Image.new('RGB',(2*W+3*G,len(L)*(H+T+G)+G),'#16242c');d=ImageDraw.Draw(im)
 for r,i in enumerate(L):
  y=G+r*(H+T+G)
  for c,(k,s) in enumerate(((before,'before'),(after,'now'))):
   x=G+c*(W+G);p=pic(k,i);label=SAY.get(i,i.replace('-',' '))+', '+s;d.text((x+4,y+5),label if p else i.replace('-',' ')+': no such room before',font=font,fill='#f4efe5')
   if p:im.paste(p,(x,y+T))
   else:d.rectangle((x,y+T,x+W,y+T+H),fill='#22333e')
   if not p and c:sys.exit('missing '+i)
 im.save(f'{out}/compare-{name}.jpg',quality=84,optimize=True,progressive=True);print(name,im.size,os.path.getsize(f'{out}/compare-{name}.jpg')//1024,'kB')
