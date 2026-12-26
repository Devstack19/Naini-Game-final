import xml.etree.ElementTree as ET,json,math,pathlib
base=pathlib.Path(__file__).resolve().parents[1]
root=ET.parse(base/'data/lake.osm')
pos={i.get('id'):[round((float(i.get('lon'))-79.46407)*97040,2),round((29.37986-float(i.get('lat')))*110850,2)] for i in root.findall('node')}
def tags(i):return {t.get('k'):t.get('v') for t in i.findall('tag')}
ways=[]
for w in root.findall('way'):
 p=[pos[i.get('ref')] for i in w.findall('nd')]
 t=tags(w);name=t.get('name','')
 if name in ['Naini Lake','Mall Road','Thandi Sadak','Upper Mall Road','Lower Mall Road'] or ('highway' in t and min(math.hypot(*a) for a in p)<117):
  print(len(ways),name,t.get('highway'),len(p),p[0],p[-1],int(sum(math.dist(a,b) for a,b in zip(p,p[1:]))))
 ways.append([p,t])
for i in root.findall('node'):
 name=tags(i).get('name','')
 if any(k in name for k in ['Pashan','Naina Devi','Boat House','Bhotia','Flats','Library','Capitol','Gurdwara','Gurudwara','Band Stand','Stadium']):print(name,pos[i.get('id')])
for j,(p,t) in enumerate(ways):
 if 'highway' in t and (min(math.dist(a,[-977,-1006]) for a in p)<150 or min(math.dist(a,[-378,-191]) for a in p)<110 or min(math.dist(a,[-937,-1336]) for a in p)<120):print(j,t.get('name','-'),t['highway'],p[0],p[-1])
print(ways[6][0][::5]);print(ways[23][0][:11]);print(sum(1 for p,t in ways if 'building' in t))
def path(i):return ways[i][0]
# Local metre coordinates, x east, z south. Connect the OSM ways around the water.
sections=[path(3),path(59),path(100)[:8]+[[-964,-1046],[-970,-1026]],path(11),path(90)[::-1],path(84)[::-1]]
outline=[p for section in sections for p in section]
def dedupe(line):
 result=[]
 for p in line:
  if not result or math.dist(p,result[-1])>3:result.append(p)
 return result
data=dict(credit='© OpenStreetMap contributors • ODbL 1.0',lake=path(6),ring=dedupe(outline),upper=path(58)[::-1],west=path(7),town=path(57),station=path(23)[:7],roads=[dedupe(p) for p,t in ways if 'highway' in t and all(-1540<x<375 and -1850<y<460 for x,y in p) and len(p)>3],buildings=[p for p,t in ways if 'building' in t and len(p)>3])
(base/'src').mkdir(exist_ok=True)
(base/'src/geo.json').write_text(json.dumps(data,ensure_ascii=True))
# Complete mapped town street layer, with paths separated from vehicle routes.
r=ET.parse(base/'data/town.osm')
xy={i.get('id'):[round((float(i.get('lon'))-79.46407)*97040,2),round((29.37986-float(i.get('lat')))*110850,2)] for i in r.findall('node')}
data.update(roads=[],paths=[],blocks=[],names=[])
for w in r.findall('way'):
 t=tags(w);path=[xy[n.get('ref')] for n in w.findall('nd')]
 if len(path)<2:continue
 if 'building' in t:data['blocks'].append(path)
 if 'highway' not in t:continue
 path=[pt for pt in path if -2520<pt[0]<1670 and -2800<pt[1]<1220]
 if len(path)<2:continue
 if t.get('name'):data['names'].append([t.get('name'),path[len(path)//2]])
 if t.get('name') in ('Mall Road','Thandi Sadak','Upper Mall Road','Lower Mall Road') and len(path)>18:continue
 if path==data['west'] or path==sections[2] or path[0]==sections[2][0] or path[0]==sections[5][-1]:continue
 data['paths' if t['highway'] in ('footway','steps','pedestrian','path','bridleway') else 'roads'].append(path)
print('streets/paths/blocks',len(data['roads']),len(data['paths']),len(data['blocks']))
print(data['names'][:24])
(base/'src/geo.json').write_text(json.dumps(data,ensure_ascii=True))
