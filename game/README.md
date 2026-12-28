# Nainital · open world for PC and Android

**On a PC**, double-click `Play Nainital.cmd`, or run `node tools/serve.cjs 5178` here and open http://localhost:5178 in Chrome or Edge. Keep the black window open while you play.

**On Android**, run `.\build.ps1 -Out build\Nainital-upgrade-debug.apk` (on Linux or macOS `./build.sh`) and install that file. It has its own debug key, so Android refuses it over the original game. Do not remove the original to get round that: its saved game would go with it. What was tested, and how fast it runs, is in [the test report](../docs/TEST_REPORT.md).

`.\Play.ps1` starts the Medium Phone API 37.0 virtual phone if needed, installs `Nainital.apk` (still the original game) and brings it forward. Installing an update will interrupt the current play session. The package name stays `in.lakerun` for upgrade compatibility. The earlier race version is preserved in `previous`.

The game starts at Tallital. It is an offline single-player prototype. Movement, traffic and damage are simulated locally. The source now has a four-mission opening story, fifteen further missions for three playable people, a phone, parcel and taxi jobs, money, autosave, day and night, and weather. The committed `Nainital.apk` predates these. See [the status page](../docs/IMPLEMENTATION_STATUS.md).

## Controls

| Control | Action |
|---|---|
| Left stick | Walk or swim in the direction of the camera. Pull further to run. |
| Drag outside either stick | Look around, including up and down. |
| Right stick with a bullet | Press to shoot. Hold and drag to fire while changing aim. The pistol icon reloads. |
| Jump | Jump on foot. Walk into the lake to swim, then swim toward shore to leave. Shore railings block vehicles. |
| Car or bike icon | Enter the nearest available vehicle. Yellow dots mark vehicles on the map. Slow down and tap the exit icon to get out. |
| Driving | Steer left and right using the left stick. Push the right stick up for acceleration or down for reverse. The left stick also supports one-thumb driving. Release to brake. |
| Minimap | Open the map, drag it, use + and − to zoom, or use ◎ to center on the player. Tap within the playable area to travel or set a straight-line waypoint. |
| Sprint | Tap the double arrow and push the left stick. It lasts until you let go of the stick or run out of breath. |
| Phone | P or the phone button. NainiChat, NainiPay, NainiMaps, NainiGram, calls, camera and more. |
| Change person | Hold Left Alt, press 1 to 4 for Ayaan, Meera, Kabir or Arjun, let go. |
| Pack, things to hand, person | B, hold Tab, I. G uses the quick thing and X puts it away. |
| Bonnet | Stand at the nose of a parked vehicle and press E. |
| Bus | Buses keep a timetable from 6 to 20. Press E at a stop, marked B on the map, to see the times or wait for the next one. Board when the bus is in and pay, or buy a ticket at the window in Tallital. V switches between the window seat and outside. E speaks to the conductor. |
| Home | Marked H on the map. E unlocks your own door. Use the bed, wardrobe, trunk and stove, or pick up a chair, table, plant or lamp and put it down elsewhere. Knock at a friend’s door in the evening. |
| Boat | Press E at the end of a pier. Forward rows, left and right turn, back slows, Shift pulls hard. E ties up at any of the three stands. |
| Workshop | Park by the door of Shah Motor Works in Tallital and speak to the mechanic. |
| Fuel | Stop beside a pump at Pahaad Fuels on the Tallital road and talk to Govind. |
| Pause | Review controls, reset to Tallital or change graphics. Auto picks Low, Medium, High or Ultra from the device. Cinematic is there for pictures and needs a strong graphics card. Switching reloads the game. |
| Keyboard | WASD moves and drives, Shift sprints, Space jumps or pulls the handbrake, E enters, exits or uses, F shoots, R reloads, V changes the camera distance, M opens the map, J the journal, H sounds the horn, C captures or frees the mouse and Escape pauses. |
| Mouse | Click to capture it. Move to look, left button fires, right button aims, wheel changes the distance. |
| Gamepad | Left stick moves or steers, right stick looks. On foot: A jumps, X uses or reloads, Y enters a vehicle, LB, RB or a left stick click sprints, LT aims, RT fires. Driving: RT and LT are gas and brake, A is the handbrake, Y gets out, a left stick click sounds the horn. Back opens the map, Start pauses, a right stick click changes the camera distance. |

## Coverage and limits

The play area now spans about 7.0 by 8.6 km and has 6,117 buildings and 113 km of drivable road. [The coverage tracker](../docs/CITY_COVERAGE.md) lists every district. The original town area described next is roughly 4.2 by 4.0 km in local coordinates centered at 29.37986° N, 79.46407° E. The map follows the mapped lake polygon and 124 road and path sections, including separate Upper and Lower Mall Road and Thandi Sadak. The town layer contains 111 named entries, some duplicates. Labels are filtered by zoom and space. Of 3,586 extracted footprints, 3,468 become building meshes. The generator excludes water, obvious conflicts with streets, and locations that have special models. Some corners are inset for street clearance.

The map is an interpretation. Imagery dates vary, and the date of a data release does not establish the date of every building. The road widths, hill elevations near the water, storefronts, signs, floors, colors, roofs, vegetation, traffic, people and detailed landmark geometry are estimated. The active bus frontage reuses the earlier Blender model, repositioned near the mapped New Bus Station. The separate renovated lakeside block, road islands, zebra crossings, the Flats, Boat House Club, Capitol Cinema and Naina Devi courtyard use new geometry. Thandi Sadak is a walking path, with relaxed vehicle access in the game. Missing buildings, uneven surfaces, simplified structures, occasional clipping and incomplete side streets remain possible. Twenty shops and hotels can be entered. The other buildings are shells. Do not use the map for real-world navigation.

Vehicle contact uses multiple collision probes and bends mesh vertices on impact. The driving model is simplified. Pedestrians react to gunfire and nearby vehicles. Hits cause short red particle bursts and sufficient damage triggers a temporary 15-joint fall. Player health drops in crashes and traffic hits. Pedestrians do not shoot back. Reset restores the starting vehicles.

## Build and checks

Open this folder in Android Studio. The project uses a hardware-accelerated offline WebView with Three.js, WebGL and OpenGL ES 3.0. No internet permission is requested. Android 10 is the minimum (API 29) and Android 17 the target (API 37). The build was exercised on the local Android 17 x86_64 virtual phone with host graphics. Other Android versions, physical phones and sustained thermal performance remain untested.

- `npm ci` restores JavaScript dependencies when needed. Run `.\build.ps1` after editing JavaScript to regenerate the bundled assets and debug-signed APK using the local SDK. Add `-Out build\Nainital-story.apk` to keep the existing APK. Then `.\gradlew.bat :app:assembleDebug` builds through Gradle. Use a private release key before any public distribution.
- `node tools/check.cjs` runs fixed-step checks without WebGL. They cover finite geometry, spawn, shoreline, both vehicle types, health loss, mesh damage, swimming, hit particles and ragdoll recovery. Emulator screenshots are in `checks`.
- `node tools/serve.cjs 5178` plays the current source at http://localhost:5178. `node tools/check.cjs story` has a bot play the opening missions, `arcs` the later ones, `day` one connected day across all systems, `node tools/browser.cjs` tries the front end in Chromium, `node --test tools/unit.mjs` checks routes, missions and saves, and `node tools/assets.mjs` checks the assets.
- `python tools/map.py`, `python tools/city.py` and `python tools/dem.py` rebuild the local map data from the source extracts in `data`. The Microsoft downloads are named `naini.gz` and `west.gz` and correspond to India quadkeys 123130201 and 123130200.
- `Nainital.blend` is a packed static scene. The Blender export groups geometry by material and approximates the custom real-time shaders. Character animation, controls and live water reflections run in the game. Use `node tools/check.cjs export` then `blender --background --factory-startup --python-exit-code 1 --python tools/town_blend.py` to regenerate it. `blender --background Nainital.blend --python-exit-code 1 --python tools/proof.py` checks the packed scene and renders the basin preview. The earlier station-only files are preserved.

## References and credits

- [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) © under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Derived street and water data are in `src/geo.json` and `src/city.json` under the same terms.
- [Microsoft Global ML Building Footprints](https://github.com/microsoft/GlobalMLBuildingFootprints), India data release listed 23 February 2026, local extract `src/buildings.json`. [CDLA Permissive 2.0](https://cdla.dev/permissive-2-0/) is included in the app assets.
- The renovated stand and junction were interpreted from [Amar Ujala’s January 2026 report](https://www.amarujala.com/video/uttarakhand/nainital/video-the-beautified-tallital-bus-stand-is-neglected-and-its-condition-has-worsened-due-to-illegal-parking-2026-01-11), [Pioneer Edge](https://pioneeredge.in/nainital-bus-stand-lies-unused-despite-crores-spent/) and the [Tallital 2023–2025 aerial comparison](https://pbs.twimg.com/media/GweKGaKXsAAXHpr.jpg).
- Additional visual references include [Boat House Club](https://www.boathouseclub.in/slider.html), [the Flats](https://www.euttaranchal.com/tourism/the-flatts.php) and [Naina Devi Temple](https://avianexperiences.com/attractions/naina-devi-temple). The mobile control layout was informed by [Feral Interactive’s control design diary](https://www.feralinteractive.com/en/games/laracroftguardianoflightmobile/android-ios/dev-diary/). Reference images are not embedded in the game.
- Elevation from [AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) via the [Skadi N29E079 tile](https://s3.amazonaws.com/elevation-tiles-prod/skadi/N29/N29E079.hgt.gz). tools/dem.py produces src/elevation.json. Heights are simplified near the shoreline.
- [Poly Haven](https://polyhaven.com/license) CC0 textures and sky from [Asphalt 02](https://polyhaven.com/a/asphalt_02), [Plastered Stone Wall](https://polyhaven.com/a/plastered_stone_wall), [Forest Ground 04](https://polyhaven.com/a/forest_ground_04) and [Kloofendal partly cloudy sky](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky).
- People are built with [MPFB 2](https://extensions.blender.org/add-ons/mpfb/) from the CC0 MakeHuman system assets. Their moves are CC0 animations from [Mesh2Motion](https://github.com/Mesh2Motion/mesh2motion-app). Twenty more CC0 material sets, trees, plants and rocks come from [Poly Haven](https://polyhaven.com/license). `assets.json` names the source of every file.
- [Three.js](https://threejs.org/) MIT licence included in the app assets. See the parent README for the station references. Additional reference imagery included [Mall Road](https://www.ndtv.com/travel/how-to-explore-nainital-in-a-budget-of-rs-20-000-10891226), [Thandi Sadak](https://www.nainitaltourism.com/thandi_sadak.html) and [the lake and temple](https://timesofindia.indiatimes.com/travel/destinations/nainitals-naini-lake-where-nature-meets-mythology/articleshow/104218043.cms).


