# Nainital, open world

A game set in Nainital, Uttarakhand, for PC browsers and Android. Three.js, offline, single player with an optional second player on your own network.

- **Play on a PC:** double-click `game/Play Nainital.cmd`, or run `node tools/serve.cjs 5178` in `game/` and open http://localhost:5178
- **Build for Android:** `./build.sh` or `.\build.ps1` in `game/`
- Controls, build and credits: [game/README.md](game/README.md)
- What works and what does not: [docs/IMPLEMENTATION_STATUS.md](docs/IMPLEMENTATION_STATUS.md), [docs/TRACKER.md](docs/TRACKER.md)
- Tests and pictures: [docs/TEST_REPORT.md](docs/TEST_REPORT.md)
- Editable Blender models of the game: `game/blender/*.blend`, made by the scripts in `game/tools/blender/`. How: [docs/ASSET_PIPELINE.md](docs/ASSET_PIPELINE.md)

The entry point of the code is `game/src/main.js`. The rest of this page describes the older Blender study of the Tallital stand.

## Tallital  /  Nainital Road

Open **Tallital.blend** in Blender 5.3. This self-contained street study uses metres. The three timeline positions switch cameras. Press the right arrow to move to the next shot, Numpad 0 to leave or return to camera view, and F12 for a 4K Cycles render. The solid viewport uses material colours. Use Rendered mode to see the printed signs, glazing and light.

| Frame | View | Render |
| --- | --- | --- |
| 1 | The stand and church from across the road | Tallital.png |
| 2 | Departures beside the chai shop | Departure.png |
| 3 | Elevated view of the forecourt | Square.png |

### Scope

The model centres on the Nainital Road stand near 29.37986° N, 79.46407° E. It covers the street-facing architecture, three hill buses and the forecourt. The scene uses inferred proportions in a local coordinate system. The surrounding hills, adjoining shops, road markings, planting, travellers, luggage and vehicles are artistic staging. The backdrop is designed for the three cameras. Interiors, the reverse sides of the buildings and the wider lakefront are outside the study.

### Reference notes

- [Google Maps gallery and map](https://www.google.com/maps/search/Tallital+Roadways+Bus+Stand+Nainital) for the active stand, church, ATM and junction. The gallery included photographs from 2019 and 2022.
- [Uttarakhand urban observatory, Map 20](https://uaoa.gov.in/sites/default/files/2025-09/Nainital.pdf#page=94) distinguishes the two Tallital sites.
- [Roadways stand photograph](https://yappe.in/uttarakhand/nainital/roadways-bus-stand/1086060) and [Bishop Shaw Inter College photograph](https://yappe.in/uttarakhand/nainital/bishop-shaw-inter-college/430069) informed the stone facade, arches, spire and platform.
- [Hindustan, January 2025](https://www.livehindustan.com/uttarakhand/haldwani/story-nainital-voting-process-leads-to-empty-buses-and-taxis-201737616063701.html) for bus fronts and route lettering. [District administration aerial comparison](https://pbs.twimg.com/media/GweKGaKXsAAXHpr.jpg) for the junction improvements.
- [Hindustan, late 2026](https://www.livehindustan.com/uttarakhand/nainital/story-nainital-kemu-bus-parking-dispute-roadways-staff-accused-of-restricting-routes-201795953439790.html) provides recent context on bus parking. A complete December 2026 visual survey was unavailable.

The photos served as visual references only. The geometry, procedural materials and sign artwork were built for this scene.

### Source

The source folder contains the scene generator, lighting and camera setup, lettering and verification scripts. The packed scene opens without running any script. To regenerate in a separate folder, copy source into it, then run Blender in background mode with the arguments below from that folder. Rebuilding replaces the generated files in the target folder.

    blender -b --factory-startup --python-exit-code 1 -P source/build.py -- save final 0 1 2
    blender --factory-startup -b Tallital.blend --python-exit-code 1 -P source/verify.py

The original renders used an RTX 5070 Laptop GPU with OptiX. On another computer select a supported Cycles device or use CPU.
