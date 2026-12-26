"""Build the offline town layer in east/south metres. Source details in README."""
import gzip, json, math, pathlib, xml.etree.ElementTree as ET, sys
base=pathlib.Path(__file__).resolve().parents[1]
source=ET.parse(base/'data/town.osm')
def meters(x,y):return [round((float(x)-79.46407)*97040,2),round((29.37986-float(y))*110850,2)]
xy={i.get('id'):meters(i.get('lon'),i.get('lat')) for i in source.findall('node')}
def inmap(p):return -2600<p[0]<1630 and -2770<p[1]<1240
def mean(ps):return [round(sum(col)/len(ps),1) for col in zip(*ps)]
def tags(i):return {t.get('k'):t.get('v') for t in i.findall('tag')}
roads=[];places=[];sports=[];osm=[]
for i in source.getroot():
 if i.tag not in ('way','node'):continue
 t=tags(i);name=t.get('name','')
 ps=[xy[i.get('id')]] if i.tag=='node' else [xy[n.get('ref')] for n in i.findall('nd')]
 if not ps:continue
 point=mean(ps)
 if name and not 'highway' in t and inmap(point) and not ('House' in name and 'Club' not in name):
  places.append([name.replace('Talllital','Tallital'),*point])
 if i.tag!='way':continue
 if 'building' in t and inmap(point):osm.append(ps[:-1])
 if name in ['Nainital Stadium','Ramlila Ground','Sukha Tal']:sports.append([name,ps])
 if 'highway' not in t:continue
 kind=t['highway']
 w=1.5 if kind in ('pedestrian','steps','footway','path','bridleway','cycleway','track') or name=='Thandi Sadak' else 2.2 if kind in ('service','living_street','residential') else 3.1
 if name=='Mall Road' or name.startswith('Nainital -'):w=4.4
 line=[]
 for p in ps+[None]:
  if p and inmap(p):
   if not line or math.dist(p,line[-1])>.1:line.append(p)
  else:
   if len(line)>1:roads.append([w,name,line])
   line=[]
out=dict(roads=roads,places=places,sports=sports)
(base/'src/city.json').write_text(json.dumps(out,separators=(',',':')))
print(len(roads),len(places),[p for p in places if p[0] in ['New Bus Station','Tallital','Mallital','Naina Devi Temple','Nainital Stadium','Boat House Club','Gurudwara Sahib','Snow View','Bada Bazar','Raj Bhavan','Capitol Cinema','Sukha Tal']])
for w,n,p in roads:
 if min(math.hypot(*q) for q in p)<100 or n in ('Upper Mall Road','Lower Mall Road','Thandi Sadak'):print(n,w,len(p),p[:4],p[-1])
if 'roads' in sys.argv:sys.exit()
foot=[];seen=set()
for file in ['naini','west']:
 with gzip.open(base/('data/'+file+'.gz')) as raw:
  for line in raw:
   if b'29.3' not in line and b'29.40' not in line:continue
   f=json.loads(line);g=f['geometry']
   if g['type']!='Polygon':continue
   pts=g['coordinates'][0][:-1]
   if len(pts)<3 or not inmap(meters(*pts[0])):continue
   if 0<=f['properties'].get('confidence',-1)<.62:continue
   p=[meters(*pt) for pt in pts];c=mean(p)
   if tuple(c) in seen:continue
   area=abs(sum(a[0]*b[1]-a[1]*b[0] for a,b in zip(p,p[1:]+p[:1])))*.5
   if area<12:continue
   seen.add(tuple(c))
   foot.append([round(v,1) for pt in p for v in pt])
print(len(foot),'footprints')
(base/'src/buildings.json').write_text(json.dumps(foot,separators=(',',':')))
