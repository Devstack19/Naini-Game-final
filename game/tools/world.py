"""Build every offline map layer for the whole city: roads, places, woods, tarns,
footprints and elevation. Metres east and south of 29.37986 N, 79.46407 E.

  python tools/world.py          rebuild src/*.json from data/
  python tools/world.py fetch    refresh data/nainital.osm from OpenStreetMap first

data/town.osm is the original extract. Its ways and coordinates win, so existing
streets, missions and saves stay put. data/nainital.osm adds everything around it.
"""
import gzip,json,math,pathlib,struct,sys,urllib.parse,urllib.request,xml.etree.ElementTree as ET
base=pathlib.Path(__file__).resolve().parents[1]
X0,Z0,NX,NZ,STEP=-4050,-4260,241,297,30
LEFT,RIGHT,TOP,BOTTOM=-3930,3030,-4140,4490
if 'fetch' in sys.argv:
 box='29.352,79.415,29.425,79.500'
 q=f'[out:xml][timeout:60][bbox:{box}];(way[highway];way[building][name];way[natural];way[landuse];way[leisure];way[waterway];way[aerialway];way[tourism];way[amenity];way[barrier];node[name];node[natural=peak];relation[natural];relation[landuse];relation[leisure];);(._;>;);out body;'
 r=urllib.request.Request('https://overpass-api.de/api/interpreter',urllib.parse.urlencode({'data':q}).encode(),{'User-Agent':'city-map-builder/1.0'})
 text=urllib.request.urlopen(r,timeout=90).read()
 assert b'</osm>' in text and b'<remark>' not in text,'incomplete extract, kept the old file'
 (base/'data/nainital.osm').write_bytes(text)
def meters(x,y):return [round((float(x)-79.46407)*97040,2),round((29.37986-float(y))*110850,2)]
def inmap(p):return LEFT<p[0]<RIGHT and TOP<p[1]<BOTTOM
def mean(ps):return [round(sum(c)/len(ps),1) for c in zip(*ps)]
def tags(i):return {t.get('k'):t.get('v') for t in i.findall('tag')}
old=ET.parse(base/'data/town.osm').getroot();new=ET.parse(base/'data/nainital.osm').getroot()
xy={}
for root in (old,new):
 for n in root.iter('node'):xy.setdefault(n.get('id'),meters(n.get('lon'),n.get('lat')))
refs=lambda w:[n.get('ref') for n in w.findall('nd')]
taken={r for w in old.iter('way') if 'highway' in tags(w) for r in refs(w)}
oldids={w.get('id') for w in old.iter('way')}
ways=[(w,0) for w in old.iter('way')]
for w in new.iter('way'):
 if w.get('id') in oldids:continue
 r=refs(w)
 if 'highway' in tags(w) and sum(k in taken for k in r)>=.8*len(r):continue # split or renumbered copy of a known street
 ways.append((w,1))
roads=[];places=[];sports=[];woods=[];tarns=[];cable=[];golf=None
def place(name,point):
 if inmap(point) and not ('House' in name and 'Club' not in name) and not any(n==name and math.dist(p,point)<150 for n,*p in places):places.append([name,*point])
for root in (old,new):
 for n in root.iter('node'):
  t=tags(n)
  if t.get('name') and 'highway' not in t:place(t['name'].replace('Talllital','Tallital'),xy[n.get('id')])
for w,fresh in ways:
 t=tags(w);ps=[xy[r] for r in refs(w) if r in xy];name=t.get('name','')
 if len(ps)<2:continue
 if name and 'highway' not in t:place(name.replace('Talllital','Tallital'),mean(ps))
 if name in ('Nainital Stadium','Ramlila Ground','Sukha Tal') and name not in [s[0] for s in sports]:sports.append([name,ps])
 closed=ps[0]==ps[-1] and len(ps)>3
 if closed and any(inmap(p) for p in ps):
  if t.get('natural')=='wood' or t.get('landuse')=='forest':woods.append([[round(a) for a in p] for p in ps[:-1]])
  if name in ('Kurpa Tal','Sariyatal') and name not in [k[0] for k in tarns]:tarns.append([name,ps[:-1]])
  if t.get('leisure')=='golf_course':golf=ps[:-1]
 if t.get('aerialway')=='cable_car':cable=ps
 if 'highway' not in t:continue
 kind=t['highway']
 width=1.5 if kind in ('pedestrian','steps','footway','path','bridleway','cycleway','track') or name=='Thandi Sadak' else 2.2 if kind in ('service','living_street','residential') else 3.1
 if name=='Mall Road' or name.startswith('Nainital -'):width=4.4
 line=[]
 for p in ps+[None]:
  if p and inmap(p):
   if not line or math.dist(p,line[-1])>.1:line.append(p)
  else:
   if len(line)>1:roads.append([width,name,line])
   line=[]
# One connected drivable network. Short gaps in the source get a straight connector, recorded in
# `joins` because it is inferred. Stubs that only connect beyond the map edge are left out.
def parts():
 adj={}
 for k,(w,n,l) in enumerate(roads):
  if w<2:continue
  for a,b in zip(l,l[1:]):
   for u,v in ((a,b),(b,a)):adj.setdefault(tuple(u),[]).append((tuple(v),math.dist(a,b)))
 seen=set();out=[]
 for s in adj:
  if s in seen:continue
  q=[s];seen.add(s);c=[]
  while q:
   k=q.pop();c.append(k)
   for v,_ in adj[k]:
    if v not in seen:seen.add(v);q.append(v)
  out.append((sum(d for k in c for _,d in adj[k])/2,c))
 return sorted(out,key=lambda t:-t[0])
joins=[];dropped=[]
while True:
 (_,main),*rest=parts()
 if not rest:break
 best=min((math.dist(a,b),a,b,k) for k,(_,c) in enumerate(rest) for a in c for b in main)
 if best[0]>200:
  for size,c in rest:
   c=set(c);dropped.append([round(size),*map(round,next(iter(c)))])
   roads[:]=[r for r in roads if not(r[0]>=2 and tuple(r[2][0]) in c)]
  break
 roads.append([2.2,'',[list(best[1]),list(best[2])]]);joins.append([round(best[0],1),list(best[1]),list(best[2])])
print('joined',joins);print('left out, metres and position',dropped)
write=lambda f,d:(base/'src'/f).write_text(json.dumps(d,separators=(',',':')))
write('city.json',dict(roads=roads,places=places,sports=sports,woods=woods,tarns=tarns,cable=cable,golf=golf,joins=joins))
length=lambda l:sum(math.dist(a,b) for a,b in zip(l,l[1:]))
print(len(roads),'ways,',round(sum(length(l) for w,n,l in roads if w>=2)/1000,1),'km drivable,',round(sum(length(l) for w,n,l in roads if w<2)/1000,1),'km of paths,',len(places),'places,',len(woods),'woods,',len(tarns),'tarns')

foot=json.loads((base/'src/buildings.json').read_text());before=len(foot)
if before<4000: # first run: keep the original footprints first and in order
 (base/'data/buildings-town.json').write_text(json.dumps(foot,separators=(',',':')))
foot=json.loads((base/'data/buildings-town.json').read_text());first=len(foot)
def centre(f):return (round(sum(f[::2])/(len(f)//2)),round(sum(f[1::2])/(len(f)//2)))
seen={(a+i,b+j) for a,b in map(centre,foot) for i in (-1,0,1) for j in (-1,0,1)}
for file in ('naini','west'):
 with gzip.open(base/('data/'+file+'.gz')) as raw:
  for line in raw:
   if b'29.3' not in line and b'29.4' not in line:continue
   f=json.loads(line);g=f['geometry']
   if g['type']!='Polygon':continue
   pts=[meters(*p) for p in g['coordinates'][0][:-1]]
   if len(pts)<3 or not inmap(pts[0]) or 0<=f['properties'].get('confidence',-1)<.62:continue
   if -2600<pts[0][0]<1630 and -2770<pts[0][1]<1240:continue # already covered by the first extract
   area=abs(sum(a[0]*b[1]-a[1]*b[0] for a,b in zip(pts,pts[1:]+pts[:1])))*.5
   flat=[round(v,1) for p in pts for v in p];c=centre(flat)
   if area<12 or c in seen:continue
   seen.add(c);foot.append(flat)
write('buildings.json',foot);print(first,'original footprints +',len(foot)-first,'new')

data=gzip.open(base/'data/N29E079.hgt.gz','rb').read()
def alt(x,z):
 r=round((30-29.37986+z/110850)*3600);c=round((79.46407-79+x/97040)*3600)
 return struct.unpack_from('>h',data,2*(r*3601+c))[0]-1946
grid=[[alt(X0+STEP*i,Z0+STEP*j) for i in range(NX)] for j in range(NZ)]
flat=[v for r in grid for v in r];assert min(flat)>-1946,'void in elevation tile'
write('elevation.json',grid);print('elevation',NX,'x',NZ,'from',min(flat)+1946,'to',max(flat)+1946,'m')
