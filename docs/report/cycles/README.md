# Blender reference renders

These 14 pictures are **offline Cycles renders, not gameplay**. Each was made in Blender 5.3.1 at 1920 by 1080 with the AgX view transform, from the same rooms, furniture and materials the game loads. They show what the models look like with full light transport and serve as the target for the game's own light.

Pictures taken from the running game are one folder up.

To make them again, in `game/`: `node tools/bake.cjs <work> <rooms> --full`, then `python tools/blender/still.py <work> <out>`. The views are in `tools/blender/stills.json`.
