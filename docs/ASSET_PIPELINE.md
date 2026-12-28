# Asset pipeline

Everything below starts from `game/`. Downloads go to `game/raw/`, which Git ignores.

| Step | Command | Result |
|---|---|---|
| Download CC0 sources | `python tools/fetch.py` | `raw/` |
| Materials | `python tools/textures.py` | `library-*.jpg`, `src/library.json` |
| Trees and plants | `blender -b --factory-startup -P tools/blender/foliage.py -- trees`, then `-- plants`, then `python tools/foliage.py` | `trees-*`, `cards-*`, `plant-*`, `prop-*` |
| People | `node tools/unpack.mjs`, then `BLENDER_USER_RESOURCES=raw/blender blender -b -P tools/blender/people.py`, which needs the MPFB add-on installed there, then `python tools/people.py` | `cast*` |
| Arjun's four outfits | `python tools/blender/arjun.py`, which starts from other figures in `cast.bin` through `tools/blender/castio.py` and can be run again safely | `cast.bin`, `cast.json`, `cast-arjun*`, `blender/arjun.blend` |
| Ayaan's three outfits | `python tools/blender/ayaan.py`: his body is a field of muscles turned into a mesh, his clothes lie over that field, his hair grows in guided locks. Head, hands and shoes start from the cast. Needs scipy, scikit-image and xatlas; can be run again safely, one figure at a time if named | `cast.bin`, `cast.json`, `cast-hero*`, `blender/ayaan.blend` |
| Vehicles | `python tools/blender/vehicles.py -- taxi suv` (no name builds all of them), then `node tools/packrides.mjs`. Cabins are in `cabins.py`. `--preview <dir> --views 0,3` renders pictures, on the processor if there is no graphics card | `ride-*.glb`, `blender/ride-*.blend` |
| Surfaces of furniture | `python tools/kittextures.py` | `kit-color.jpg`, `kit-normal.jpg`, `src/kit.json` |
| Furniture, shop, office and street models | `python tools/blender/props.py <set> <part>/<parts> <work>` for each part, then `node tools/pack.mjs <set> <work>` for the GLB and `props.py <set> join <work>` for the `.blend`. Sets: home, shop, civic, lux, office, town | `props-<set>.glb`, `blender/props-<set>.blend` |
| Pictures of single models | `python tools/blender/preview.py blender/props-lux.blend out.png sofa_lux bed_lux` | |
| Room light | `node tools/bake.cjs <work> [rooms]`, then `python tools/blender/bake.py <work> [rooms]`. `node tools/bake.cjs --check` names rooms whose light no longer fits | `light-*`, `src/lights.json` |
| Reference pictures of rooms | `node tools/bake.cjs <work> <rooms> --full`, then `python tools/blender/still.py <work> <out>`. Views in `tools/blender/stills.json` | `docs/report/cycles/` |
| List of all models | `node tools/inventory.mjs` | `docs/ASSET_INVENTORY.md` |
| Erosion | `python tools/erode.py` | `erosion.webp`, `src/erosion.json` |
| Bus stand | `tools/upgrade.py` on a copy of `Tallital.blend`. It writes into the game's assets, so review it first. | `stand.glb` |

A single model can be built again on its own: `props.py <set> 1/1 <other work dir> <name>`, then copy its `.glb` and `.blend` into the work folder as the next part number and pack again. The later part wins.

`python` in the furniture and vehicle steps needs the `bpy` package 5.3. The same scripts run inside Blender 5.3.

**Bake a room again after moving a wall, a floor or furniture in it.** The game compares the layout with the picture. If they differ it lights the room plainly and writes "light of ... is out of date" to the console.

`node tools/assets.mjs` checks GLB structure, bounds, embedded images, hashes, sources and licences against `assets.json`. After an intended change, run it with `--write`, then complete any `UNRECORDED` fields.

`stand.glb` is 166,689 triangles, 37 meshes, 56 materials and 22 textures. It has no levels of detail. Trees, people and vehicles have three.

The older `asphalt-*`, `plaster-*`, `forest-*`, `oak.png` and `clouds.jpg` load only on devices without WebGL 2.
