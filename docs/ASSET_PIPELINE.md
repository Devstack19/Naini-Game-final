# Asset pipeline

Everything below starts from `game/`. Downloads go to `game/raw/`, which Git ignores.

| Step | Command | Result |
|---|---|---|
| Download CC0 sources | `python tools/fetch.py` | `raw/` |
| Materials | `python tools/textures.py` | `library-*.jpg`, `src/library.json` |
| Trees and plants | `blender -b --factory-startup -P tools/blender/foliage.py -- trees`, then `-- plants`, then `python tools/foliage.py` | `trees-*`, `cards-*`, `plant-*`, `prop-*` |
| People | `node tools/unpack.mjs`, then `BLENDER_USER_RESOURCES=raw/blender blender -b -P tools/blender/people.py`, which needs the MPFB add-on installed there, then `python tools/people.py` | `cast*` |
| Vehicles | `blender -b --factory-startup -P tools/blender/vehicles.py` | `ride-*.glb` |
| Erosion | `python tools/erode.py` | `erosion.webp`, `src/erosion.json` |
| Bus stand | `tools/upgrade.py` on a copy of `Tallital.blend`. It writes into the game's assets, so review it first. | `stand.glb` |

`node tools/assets.mjs` checks GLB structure, bounds, embedded images, hashes, sources and licences against `assets.json`. After an intended change, run it with `--write`, then complete any `UNRECORDED` fields.

`stand.glb` is 166,689 triangles, 37 meshes, 56 materials and 22 textures. It has no levels of detail. Trees, people and vehicles have three.

The older `asphalt-*`, `plaster-*`, `forest-*`, `oak.png` and `clouds.jpg` load only on devices without WebGL 2.
