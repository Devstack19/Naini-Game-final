# Asset pipeline

1. Work on a copy of the Blender source.
2. `tools/upgrade.py` exports `stand.glb` from the Tallital scene. It writes into the game's assets, so review it before running.
3. `node tools/assets.mjs` checks GLB structure, bounds, embedded images, hashes, sources and licences against `assets.json`.
4. After an intended change, run it with `--write`, then complete any `UNRECORDED` fields.

`stand.glb` is 166,689 triangles, 37 meshes, 56 materials and 22 textures. It has no levels of detail.

Not automated: a single command that exports every asset from Blender, and level-of-detail generation.
