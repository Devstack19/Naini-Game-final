"""Download the CC0 source assets listed below into raw/ (ignored by git).

  python tools/fetch.py            everything
  python tools/fetch.py textures   one group: textures, hdri, models, people

Poly Haven (CC0), MakeHuman system assets (CC0), Mesh2Motion animations (CC0).
MPFB is a GPL tool used only to build the people. None of its code ships with the game.
"""
import concurrent.futures as cf,hashlib,json,pathlib,sys,urllib.request
raw=pathlib.Path(__file__).resolve().parents[1]/'raw'
TEXTURES='asphalt_02 forest_leaves_02 withered_grass rock_face_03 rocky_trail stacked_stone_wall painted_plaster_wall worn_mossy_plasterwall concrete_wall_006 corrugated_iron_02 rusty_corrugated_iron castle_wall_slates pavement_02 weathered_brown_planks pine_bark snow_02 forrest_ground_01 bark_brown_02 aerial_grass_rock red_brick_03'.split()
HDRI='kloofendal_48d_partly_cloudy_puresky overcast_soil_puresky'.split()
MODELS='fir_tree_01 fir_sapling_medium island_tree_02 tree_small_02 shrub_02 shrub_03 shrub_04 fern_02 grass_medium_01 grass_medium_02 dandelion_01 nettle_plant boulder_01 rock_moss_set_01 rock_moss_set_02 rock_face_01 street_lamp_01 exterior_aircon_unit utility_box_01 covered_car small_lpg_tank painted_wooden_bench old_tyre modular_electricity_poles'.split()
ANIMS='idle-a idle-subtle idle-foldarms idle-talking idle-listening idle-talkingphone walk walk-relaxed walk-formal walk-female walk-happy walk-carry walk-backwards texting-walk jog sprint run-female strafe-left strafe-right turn-left-90 turn-right-90 jump-start jump-air jump-land jump-running freefall swim-fwd swim-idle driving mount-idle sitting-idle sitting-talking pistol-idle-aim pistol-shoot pistol-reload pistol-walk hit-chest hit-head laytoidle death-a tumbling open-door interact pick-up shiver punch-jab punch-cross fighting-idle rest-pose greeting'.split()
M2M='https://raw.githubusercontent.com/Mesh2Motion/mesh2motion-app/HEAD/'
def get(u):return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'asset-fetch/1.0'}),timeout=120)
def save(u,p,md5=None):
 if p.exists() and (not md5 or hashlib.md5(p.read_bytes()).hexdigest()==md5):return
 p.parent.mkdir(parents=True,exist_ok=True);t=p.with_suffix(p.suffix+'.part')
 for n in range(4):
  try:
   with get(u) as r,open(t,'wb') as f:
    while b:=r.read(1<<20):f.write(b)
   if md5 and hashlib.md5(t.read_bytes()).hexdigest()!=md5:raise OSError('checksum')
   t.replace(p);return
  except OSError as e:
   if n==3:print('FAILED',u,e,flush=True)
def files(a):return json.load(get('https://api.polyhaven.com/files/'+a))
jobs=[];want=sys.argv[1:] or ['textures','hdri','models','people']
if 'textures' in want:
 for a in TEXTURES:
  f=files(a)
  for k in ('Diffuse','nor_gl','Rough','AO','Displacement'):
   if k in f:j=f[k]['1k'].get('jpg') or f[k]['1k']['png'];jobs.append((j['url'],raw/'textures'/a/(k+pathlib.Path(j['url']).suffix),j['md5']))
   else:print(a,'has no',k)
if 'hdri' in want:
 for a in HDRI:j=files(a)['hdri']['2k']['hdr'];jobs.append((j['url'],raw/'hdri'/(a+'.hdr'),j['md5']))
if 'models' in want:
 for a in MODELS:
  g=files(a)['gltf']['1k']['gltf'];jobs.append((g['url'],raw/'models'/a/(a+'.gltf'),g['md5']))
  for k,i in g['include'].items():jobs.append((i['url'],raw/'models'/a/k,i['md5']))
if 'people' in want:
 jobs+=[('https://extensions.blender.org/download/sha256:c075b3e9b94b8e5556a5f03f4653602d02ea306de08126e8f55ed6dee28a2dad/add-on-mpfb-v2.0.18.zip',raw/'people/mpfb.zip',None),
  ('https://files.makehumancommunity.org/asset_packs/makehuman_system_assets/makehuman_system_assets_cc0.zip',raw/'people/system_assets.zip',None),(M2M+'LICENSE-CC0.MD',raw/'people/anims/LICENSE-CC0.md',None)]
 jobs+=[(M2M+f'static/assets/human/animations/{a}.glb',raw/'people/anims'/(a+'.glb'),None) for a in ANIMS]
with cf.ThreadPoolExecutor(6) as ex:list(ex.map(lambda j:save(*j),jobs))
print('done',len(jobs),'files')
