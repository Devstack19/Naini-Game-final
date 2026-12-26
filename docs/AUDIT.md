# Audit, 26 December 2026

State of the download before any change is commit `d1bf2e8`.

| Area | Finding |
|---|---|
| Engine | Three.js 0.160 with esbuild, in an Android WebView (`in.lakerun`). Working, so it was kept. |
| Map | OpenStreetMap roads and lake, Microsoft building footprints, SRTM elevation, about 4.2 x 4.0 km |
| Blender | `Tallital.blend` passed `verify.py`. A headless rebuild gave 423 objects and 709,667 polygons, matching the logged original. |
| Already present | Walking, swimming, cars and bikes, traffic, pedestrians, damage, pistol, minimap |
| Missing | Story, money, saves, time of day, weather, route guidance |

## Problems found
- The terrain clamp flattened about 36% of elevation samples. Fixed.
- About 35 buildings stood on drivable roads. They are now skipped, giving 3,468 buildings instead of 3,504. 21 of 27,499 road samples remain blocked, by the platform and planters.
- Roads were suspected to be disconnected. They are not: 51.7 km form one network.
- Vehicles and people used many separate meshes. They are now merged by finish.
- Real business names appear on the bus stand model. Still open, see `LICENSING.md`.
