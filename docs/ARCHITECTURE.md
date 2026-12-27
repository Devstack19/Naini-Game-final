# Architecture

| File in `game/src` | Responsibility |
|---|---|
| `main.js` | World, player, vehicles, traffic, damage, input, frame loop |
| `game.js` | Joins missions to the world: dialogue, shops, journal, guidance, autosave |
| `missions.js`, `missions.json` | Mission state machine with no rendering dependency, and its data |
| `grade.js` | Solves road heights with a maximum gradient, then cuts and fills the terrain |
| `landmarks.js` | Named sites, districts, ropeway, wildlife, signs |
| `routes.js` | Road graph and A* routing |
| `save.js` | Version 4 of `naini.save` in localStorage, with the three playable people, migration, a backup copy and three slots. Damaged copies are kept |
| `wallet.js` | Money in paise. Every payment has an id, so it happens once, and a line in the ledger |
| `motoring.js` | Fuel, engine parts, wear and one visit to a pump |
| `calls.js`, `phone.js` | The single phone line, and the phone's screens |
| `forecourt.js`, `interiors.js` | Petrol pump, and the furnished cafe, hotel and workshop |
| `goods.js` | Shelves, goods and fittings of the ordinary shops, by trade |
| `journeys.js` | Rules of the bus and the boat: bus lines, timetable, delays, fares, hours, rowing. No graphics, unit tested |
| `outings.js` | Bus stops, the bus stand and its tickets, piers, the boat, and the player as passenger or rower |
| `homes.js` | The three homes: rooms, door, outfits and furniture that can be moved |
| `shops.js` | Cuts each room into its building. A store with a `layout` is furnished by `interiors.js` |
| `sky.js` | Clock, sun and moon, weather, rain, lamps, headlights, grip |
| `terrain.js`, `lake.js` | Ground and water shape. `erosion.json` adds the ravines cut by `tools/erode.py` |
| `drive.js` | Vehicle physics: engine, brakes, tyre grip, weight shift, lean, crashes |
| `controls.js` | Mouse, gamepad, camera distance, graphics menu, sprint and handbrake |
| `weld.js` | Merges meshes that share a finish |

## Rendering, `game/src/gfx`

| File | Responsibility |
|---|---|
| `stage.js`, `quality.js` | Owns the renderer and picks one of four presets |
| `core.js` | Shader code shared by every surface: sun shadows, lamps, air, rain and snow |
| `atmosphere.js`, `weather.js` | Sky, clouds, image-based light, weather blending |
| `pipeline.js` | Ambient occlusion, bounced light, light shafts, anti-aliasing, motion blur, bloom, heat haze, exposure, ACES and grade |
| `views.js`, `water.js` | Mirror camera, live reflections for vehicles, roof map for rain, lake and ripples |
| `library.js`, `skins.js` | Scanned materials and the finish of ground, roads, houses, roofs, paint |
| `forest.js` | Trees at three distances, grass, ferns, rocks, wind |
| `people.js`, `rides.js`, `pistol.js` | Animated people with ragdoll, vehicles, sidearm |
| `particles.js`, `sound.js` | Rain, snow, smoke, sparks, tyre marks, sound |

These files are used only when WebGL 2 is present. Without it, and in the Node checks, `main.js` uses the older simple materials.

`tools/serve.cjs` bundles on each request, listens only on this computer and exposes `window.dev` for debugging. The shipped bundle has no `window.dev`.

`tools/check.cjs` runs `main.js` in Node with a stub renderer. It tests simulation and geometry, not appearance. `tools/browser.cjs` covers the front end in Chromium, and `tools/shots.cjs` photographs the views in `tools/views.json`. The bot's code is appended to `main.js` inside its own block, so its names cannot clash with the game's.
