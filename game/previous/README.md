# Naini Run

An offline, single-player 3D Android prototype. The phone launcher icon is **Naini Run**. Open Play.ps1 in PowerShell to start the existing Medium Phone API 37.0 emulator and bring the game forward. The launcher installs NainiRun.apk if missing and only targets that emulator. It leaves any installed build in place.

## Play

- Tap **Car** or **Bike**, then hold **Go** to follow the lake road with steering assistance. The left stick also accelerates and steers with one pointer. Brake slows the vehicle, then reverses. Exit returns you to the street.
- Drag on the right to look around. Tap **View** for a first-person camera. Walk using the left stick.
- Tap the minimap or pause icon. **Start race** gives you 4 minutes 30 seconds to cross 12 gold gates. Your best time is stored on the device.
- **Targets** positions you near the first striped disc. Drag to aim and hold **Fire**. Five hits award a bonus. Pedestrians run from shots and move aside for approaching bikes and cars. The shooting challenge scores target discs only.
- **Free roam** gives you manual steering. **Town map** zooms out. Tap a point on that larger map to travel to a nearby mapped road or path. Use the map to get back if you leave the road. The map also lets you disable shadows and reflections.
- Keyboard controls when keyboard forwarding is enabled are WASD or arrows, E for the car or exit, B for bike, R for reload, space to fire, V for camera, T for U-turn, P for pause and G to restart the circuit.

## Build

Open this directory in Android Studio. The project ships with the bundled game in app/src/main/assets. The Gradle wrapper uses 9.3.1 with AGP 9.1.1. The app uses a hardware-accelerated offline WebView, Three.js and WebGL. It requires a WebGL-capable system WebView and OpenGL ES 3.0. No Internet permission is requested.

Edit src/main.js, src/lake.js, src/terrain.js or app/src/main/assets/index.html. Run the commands from this folder. The PowerShell build uses the local Android Studio JBR and Android SDK. It rebundles JS and signs NainiRun.apk with a local debug key. Gradle uses the same key when present.

    npm ci
    .\build.ps1
    .\gradlew.bat :app:assembleDebug

The Gradle output is app/build/outputs/apk/debug/app-debug.apk. These debug APKs are for local testing. Release signing and store publication are outside this build.

## Model and scope

Tallital-Daylight.blend and Tallital-Daylight.png are the enhanced Blender scene and its 4K still. The original Tallital.blend is preserved in the parent folder. The Android app uses a lighter station export plus runtime terrain, vehicles, characters, buildings and trees. The Blender file covers the Tallital frontage. The wider world is generated in the game.

The circuit follows a smoothed line of approximately 3.55 km. Roads are widened for gameplay, including the normally pedestrian Thandi Sadak. Upper and Lower Mall Road share a simplified driving corridor. Dimensions, buildings, trees, weather and pedestrians are approximated. There are no building interiors or exact architectural surveys. Outer roads have lighter scenery and simplified collision. Unmapped areas, steep slopes and road crossings can cause visual intersections or uneven ground. The in-game map is unsuitable for navigation.

Verified on Medium Phone API 37.0 x86_64 with host graphics. Tested walking, firing, alert responses, car and bike driving, the route, map and travel. A test lap on the bike completed 12 gates in 1 min 51 s. The SDK floor is 29 and the target is 37. Android 10–16, physical phones and low-end GPU performance remain unverified.

## Data and credits

- Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Derived map data are in src/geo.json, under the same licence. tools/map.py converts the two local OSM extracts to metre coordinates around the bus stand.
- Elevation from [AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) via the [Skadi N29E079 tile](https://s3.amazonaws.com/elevation-tiles-prod/skadi/N29/N29E079.hgt.gz). tools/dem.py produces src/elevation.json. Heights are simplified near the shoreline.
- [Poly Haven](https://polyhaven.com/license) CC0 textures and sky from [Asphalt 02](https://polyhaven.com/a/asphalt_02), [Plastered Stone Wall](https://polyhaven.com/a/plastered_stone_wall), [Forest Ground 04](https://polyhaven.com/a/forest_ground_04) and [Kloofendal partly cloudy sky](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky).
- [Three.js](https://threejs.org/) MIT licence included in the app assets. See the parent README for the station references. Additional reference imagery included [Mall Road](https://www.ndtv.com/travel/how-to-explore-nainital-in-a-budget-of-rs-20-000-10891226), [Thandi Sadak](https://www.nainitaltourism.com/thandi_sadak.html) and [the lake and temple](https://timesofindia.indiatimes.com/travel/destinations/nainitals-naini-lake-where-nature-meets-mythology/articleshow/104218043.cms).
