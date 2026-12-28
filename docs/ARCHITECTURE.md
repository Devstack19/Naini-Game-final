# Architecture

| File in `game/src` | Responsibility |
|---|---|
| `main.js` | World, player, vehicles, traffic, damage, input, frame loop |
| `game.js` | Joins missions to the world: dialogue, shops, journal, guidance, autosave |
| `missions.js`, `missions.json` | Mission state machine with no rendering dependency, and its data |
| `grade.js` | Solves road heights with a maximum gradient, then cuts and fills the terrain |
| `landmarks.js` | Named sites, districts, ropeway, wildlife, signs |
| `routes.js` | Road graph and A* routing |
| `save.js`, `album.js` | Version 8 of `naini.save` in localStorage, with the four playable people, pictures in IndexedDB, migration, a backup copy and three slots. Damaged copies are kept |
| `wallet.js` | Money in paise. Every payment has an id, so it happens once, and a line in the ledger |
| `motoring.js` | Fuel, engine parts, wear and one visit to a pump |
| `calls.js`, `phone.js`, `apps.js`, `cell.js`, `handset.js` | The single phone line, the phone's screens and apps, and its battery and signal |
| `bag.js`, `kitbag.js`, `body.js`, `person.js`, `daily.js`, `goals.js`, `gym.js` | The pack, the body and everyday life. See `LIFE.md` |
| `forecourt.js`, `interiors.js` | Petrol pump, and the furnished cafe, hotel and workshop |
| `goods.js` | Shelves, goods and fittings of the ordinary shops, by trade |
| `journeys.js` | Rules of the bus and the boat: bus lines, timetable, delays, fares, hours, rowing. No graphics, unit tested |
| `outings.js` | Bus stops, the bus stand and its tickets, piers, the boat, and the player as passenger or rower |
| `homes.js` | The three homes: rooms, door, outfits and furniture that can be moved |
| `shops.js` | Cuts each room into its building. A store with a `layout` is furnished by `interiors.js` |
| `offices.js`, `counters.js` | Rooms of the nine public offices, and what each counter does |
| `residence.js` | Naini Crest, the furnished residence |
| `civic.js`, `lift.js`, `rescue.js` | Hospital, school, lift rules, ambulance |
| `cinema.js`, `calendar.js`, `events.js`, `encounters.js`, `townlife.js` | Cinema, the week's events, chance meetings, what people say and charge |
| `commerce.js`, `dealings.js`, `shift.js`, `company.js` | Trade, bank, hiring, owning, cafe work, companions |
| `earth.js`, `ground.js` | Rules of the changing ground, and how it is seen, felt and repaired |
| `plots.js`, `house.js` | Rules of a building plot: plans and their faults, prices, stages, deliveries, wear, and the boards a house is made of. No graphics, unit tested |
| `holding.js`, `site.js` | Who owns what, contracts, guests and bills, and how plots, sites and houses stand in the town |
| `planner.js`, `machines.js` | The drawing board, and the small machines on a site |
| `sessions.js`, `film.js`, `radio.js`, `settings.js`, `atlas.js` | Modes, camera moves, radio, keys and reading aids, map search |
| `coop.js`, `vr.js` | Playing together through `tools/coop.cjs`, and the headset view |
| `sky.js` | Clock, sun and moon, weather, rain, lamps, headlights, grip |
| `terrain.js`, `lake.js` | Ground and water shape. `erosion.json` adds the ravines cut by `tools/erode.py` |
| Map drawing (`sheet`, `drawMini`, `drawMap` in `main.js`) | One hill map with tinted relief, height lines and roads by class, cut from the elevation and street data. The round small map turns with the view, the big one adds names, and both darken at night. Colours and fonts (Khand and Mukta, OFL) are set at the end of the style in `index.html` |
| `wear.js` | Potholes, repairs, cracks, iron covers and speed breakers: one list that shapes the ground under the wheels and is drawn by `wornSkin` in `gfx/skins.js` |
| `drive.js` | Vehicle physics: engine, brakes, tyre grip, weight shift, lean, crashes |
| `controls.js` | Mouse, gamepad, camera distance, graphics menu, sprint and handbrake |
| `weld.js` | Merges meshes that share a finish |

## Rendering, `game/src/gfx`

| File | Responsibility |
|---|---|
| `stage.js`, `quality.js` | Owns the renderer and picks one of five presets |
| `core.js` | Shader code shared by every surface: sun shadows, lamps, air, rain and snow |
| `atmosphere.js`, `weather.js` | Sky, clouds, image-based light, weather blending |
| `pipeline.js` | Ambient occlusion, bounced light, light shafts, anti-aliasing, motion blur, bloom, heat haze, exposure, ACES and grade |
| `views.js`, `water.js` | Mirror camera, live reflections for vehicles, roof map for rain, lake and ripples |
| `library.js`, `skins.js` | Scanned materials and the finish of ground, roads, houses, roofs, paint |
| `forest.js` | Trees at three distances, grass, ferns, rocks, wind |
| `props.js` | Modelled furniture and fittings. A room is joined into one mesh, and one for glass, when somebody comes near |
| `roomlight.js` | Room light baked by Cycles: a picture for floors and walls, a grid for everything else, daylight and lamps apart |
| `facades.js` | Windows, shopfronts and street furniture, instanced, at three distances |
| `telly.js` | Television programmes |
| `people.js`, `rides.js`, `pistol.js` | Animated people with ragdoll, vehicles, sidearm |
| `particles.js`, `sound.js` | Rain, snow, smoke, sparks, tyre marks, sound |

These files are used only when WebGL 2 is present. Without it, and in the Node checks, `main.js` uses the older simple materials.

`tools/serve.cjs` bundles on each request, listens only on this computer and exposes `window.dev` for debugging. The shipped bundle has no `window.dev`.

`tools/check.cjs` runs `main.js` in Node with a stub renderer. It tests simulation and geometry, not appearance. `tools/browser.cjs` covers the front end in Chromium, and `tools/shots.cjs` photographs the views in `tools/views.json`, or the before-and-after set in `tools/evidence.json`. The bot's code is appended to `main.js` inside its own block, so its names cannot clash with the game's.
