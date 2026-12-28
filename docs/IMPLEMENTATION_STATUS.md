# Status, 28 December 2026

What is left of the briefs, by requirement number: [TRACKER.md](TRACKER.md). Test results and pictures: [TEST_REPORT.md](TEST_REPORT.md). Every model: [ASSET_INVENTORY.md](ASSET_INVENTORY.md).

"Bot" is the automatic player of `tools/check.cjs`. It walks, drives, talks and pays through the same code as a person, but without a picture. "Seen" means photographed in Chromium on a machine without a graphics card.

| Feature | State | Evidence |
|---|---|---|
| **Opening** | | |
| The owner's opening film `intro.mp4`, full screen with its own sound and shape, once each time the game is opened. The town is built behind it. Space, Enter, a tap or a pad button skips it. A browser that refuses sound shows it silently with "Turn sound on", one that refuses to play waits for a touch, a missing or unreadable film goes straight to the title | Working in Chrome 159. Not run on a phone | `intro.cjs`, 16 checks, seen |
| Animated title, main menu with story, open world, characters, settings, saved games and credits | Working | `browser.cjs`, seen |
| **Look** | | |
| 397 furniture, shop, office, street and personal models made in Blender, 1.88 million triangles, with editable `.blend` files | Working | `assets.mjs`, inventory, seen |
| Every enterable room furnished with them: 35 shops, offices and hotels, 4 homes | Working | Bots use all of them, seen |
| Room light worked out by Blender Cycles for every room, day and lamps apart, on Low as well | Working | The game compares each picture with the room's layout and says so when it is out of date |
| Naini Crest, a 208 m² furnished lakeside residence with swing, dining kitchen, library, dressing room and bath, let by the night | Working | `shops` check, seen |
| Modelled windows, sills, shopfronts, awnings, tanks and street furniture near the player | Working | Seen |
| Volumetric clouds, sun, moon and stars, seven weathers, wet ground, lying snow | Working | Every weather at every hour in `story`, seen |
| Six new vehicles: Ridge 4x4, Naina hatchback, Himadri seven-seater, Kingfisher GT, Garuda racer, Deodar cruiser, sold at Lakeview Motors in a studio with paint, finish and tint, and driving about in the town | Working | `trade`, `shops`, seen |
| Nine vehicles rebuilt in Blender: dashboards, seats, belts, pedals, recessed lamps, engine bay, three levels of detail each | Working | Seen in Blender and in the game |
| Lake with waves, reflections and shallows, modelled rowing boats | Working | `journey boat`, seen |
| Dust in sunbeams, steam from hot drinks, wet footprints indoors, curtains that stir, running wall clocks, televisions with programmes | Working | Seen in part. Movement was not watched on a real screen |
| Five graphics levels: Low, Medium, High, Ultra, Cinematic | Working | Speed not measured since the new models went in |
| **Play** | | |
| Opening missions m01 to m04 and fifteen further ones | Working | Bot completes each |
| Four playable people, each with own money, pack, phone, home, body and progress | Working | `day`, `homes`, `person`. Details: [LIFE.md](LIFE.md) |
| One unbroken day: flat, wardrobe, bed, tea, bonnet, wet drive, sweets, boat, hotel, home, sleep, save | Working | `tour` |
| Naini Phone: chat, payments, maps with turn by turn, picture pages, camera, calls and more, with battery and signal | Working | `life`, `person`, seen |
| Backpack with weight and room, ring of things to hand, eating bite by bite, health, strength and injuries, exercise ground | Working | `life`, seen |
| Keys and locks, washing, shopping by the basket, food to take away, wet and muddy clothes, plans with friends, personal wishes | Working | `life`, `shops` |
| One 44-step day for Arjun, from an older save to a reload | Working | `person` |
| Shop stock, gifts, bank, hired and owned vehicles, driving tests, companions, running a cafe | Working | `trade` |
| Hospital with lift and ward, 108 ambulance, school, cinema, weekly events, chance meetings, daily routines of named people | Working | `civic` |
| Police post, post office, bank, visitor centre, service centre, cyber cafe, fire station, gallery, vehicle showroom | Working | `shops`. The computers of the cyber cafe run Pahad Desk, `desk` |
| Bus with timetable and stand, boats, ropeway, zoo, golf, temple, market, Thandi Sadak | Working | `journey`, `hill`, `estate`, `lakefront` |
| Ground that changes: soaked slopes, slides, settling roads, tremors, repair crews and diversions | Working | `earth`, `earth-test.mjs`. An invented model. It says nothing about real slopes or real safety |
| Land and houses: four plots to buy or lease, a plan editor with 3D picture, firms, lorries and a visible building site, then a house to walk through, live in, let or run as a homestay, change and take down | Working | `build`, unit checks, seen |
| Errands across the town: a jacket fitted at the tailor's glass, an umbrella that folds at the door, short clips, a poster that sells, guests and parcels that follow a shut road | Working | `threads`, `build`, seen in part |
| Tourism, driving and creator modes, film camera, key remapping, reading aids | Working | `modes` |
| Two-player co-op through a server on your own network | Working in simulation | `coop-test.mjs`, `together`. Not tried with two real browsers |
| VR view | Built | Never tried on a headset |
| Saves: version 8, migration from 1 to 7, backup copy, three slots, pictures kept beside the save | Working | Unit check, `browser.cjs`, `relaunch.cjs` |
| PC and Android from one bundle | Builds | See the test report for what was run |

Newest: hints at the right moment, shopkeepers who talk about what you did (save format 10), layouts for small phone screens, and hill roads without folds. What is and is not done of the plan: end of `ROADMAP.md`.

## Known issues
- **Speed is unknown.** This work was done without a graphics card, a phone or loudspeakers. The frame rates in `PERFORMANCE.md` are from before the new models.
- `game/Nainital.apk` and `game/NainiRun.apk` are still the original game. An APK built here has its own debug key, so Android refuses it over the original. Do not remove the original to get round that: its saved game would go with it.
- Outfits recolour the same clothes. Only the sleeves of the fitted jacket change their cut.
- The bus has no conductor in sight and is only driven while the player is near a stop.
- Bots still bump a kerb or wall now and then on narrow hill roads, and 35 known map faults are listed in `map-audit.json`.
- The phone is a panel on the screen, not an object in the hand.
- Twelve finished models have no place in the game yet. They are named in the inventory.
- Unreal Engine is set aside until the owner is back at their desktop. The `.blend` files are kept for it.
