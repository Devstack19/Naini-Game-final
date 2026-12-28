# Test report, 28 December 2026

## Opening film

`CHROME=<google-chrome> node tools/intro.cjs`, Google Chrome 159, no graphics card, no loudspeakers. The sound track was playing and not muted; nobody listened to it.

| Case | Result |
|---|---|
| Plays from first to last picture (13.01 s) with sound, 1920 x 1080 kept in shape, no game page or video controls on the screen, the town loading behind | Pass |
| Fades through black to the loading line, then the title, then the menu, no errors | Pass |
| The game starting its page over (saved slot, quality) does not play it again | Pass |
| Space, Enter, a click, a tap on a 915 x 412 touch screen | Pass |
| Sound refused, playing refused, film missing | Pass |
| The page held up for nine seconds at the end of the film: the fade still runs on time | Pass |
| Android | Built only. Not run on a phone |

## Roads, phone-size screens, hints and town talk

- Every carriageway wider than 2.5 m sampled each 4 m, 22,754 points: 7 folds before, on two roads, the deepest about 5 m; none after. Kept as part of the world check, which fails on the old code
- Pictures at 915x412 with touch: walking, driving, pack, showroom. The dial had covered the car and small text was about 8 pixels high; both changed
- All 39 furnished rooms compared with their stored light: the residence `crest` and the hotel `m_hotel` had been showing plain light since an earlier change. Both baked again and match
- Unit tests: 66 pass, with town talk, hints and the move to save format 10 among them
- Not tried: a real phone, a graphics card, a game controller

## Player life: fourth person, telephone, pack and body

Same machine: **no graphics card, phone, gamepad or loudspeakers**.

| Check | What it does | Result |
|---|---|---|
| Full run at `cd0d0b0`, separate checkout | The same 43 checks with the new roads | 43 of 43 pass |
| Full run at `7d0c7b4`, separate checkout | The same 43 checks on the last commit of this batch | 43 of 43 pass |
| Full run at `919cfd9`, separate checkout | 43 checks: everything in the table below, with `person`, `life`, `browser.cjs` and `relaunch.cjs` | 43 of 43 pass |
| `person` (new) | The 44 steps of the brief in one go: loads a save written by the older game, changes to Arjun, dresses, chats, plans, locks up, rides 1.8 km, buys samosas by NainiPay, meets Meera, eats, takes a selfie, posts it, changes what is in hand, stores the torch, changes person and back, charges, sleeps, saves, loads | Pass, 759 s played |
| `life` (new) | Ring of people, telephone, water, pack, things to hand, body, dials, keys and washing, exercise, wishes, plans | Pass |
| `relaunch.cjs` (new) | Closes Chromium for good and opens the game on the same profile. Person, money, pack, clothes, vehicles and two pictures are the same | Pass |
| `browser.cjs` | Real keys and taps: telephone, payments, change to Kabir, a save slot, a reload, typing at the computer | Pass |
| `endure.cjs 30` at `7d0c7b4` | 112 rounds of eight places in 30 minutes of real time. Memory stayed at 484 MB, no errors | Pass |
| `endure.cjs 10` (new) | 35 rounds of eight places in 10 minutes of real time, in every weather, with the telephone opened at each stop. Memory went from 455 MB to 483 MB and stayed there, no errors | Pass |
| Unit tests | 57 | 57 of 57 pass |
| Android | Debug APK built and signed here, 93 MB. Not installed on a device | Builds |

The 30 minute session the brief asked for was run in small pictures, on Low, without a graphics card.

Found and fixed on the way:
- Large panels whose corners sit under metal caps were drawn nearly black: trunks, bookcases, wardrobes, beds, shopfronts. The model builder now measures a little way into the panel.
- The signs on the ring of things could hardly be seen.
- The telephone could be used while swimming.
- Food from a counter could only be eaten on the spot. It can now be wrapped and put in the pack.
- The bed rail came through the hanging side of the quilt.
- Dark stains lay on beds and other surfaces in lit rooms, where the light was read from a point inside the furniture. It is now read a little way out from the surface.

![In the game](report/life.jpg)

## Blender overhaul, houses, computers and joined stories

Same machine as below: **no graphics card, phone, gamepad or loudspeakers**. Pictures were taken in Chromium with software rendering.

| Check | What it does | Result |
|---|---|---|
| Full run at `a76c780` | 37 checks: assets, units, `sim`, `world`, `audit`, `desk`, `day`, `build`, `story` with three seeds, `hill`, `trade`, `lakefront`, `estate`, `journey`, `shops` in four parts, `earth`, `homes`, `modes`, `civic`, `together`, `tour`, `drive`, all fifteen `arcs`, co-op and ground tests, `browser.cjs` | 37 of 37 pass |
| `threads` (new) | Orders a jacket, tries it on, leaves half way, reloads, has it sewn, meets the customer under the poster, films a clip, gives a page away, shuts a road and sees the parcel held once | Pass |
| `lore` (new) | Reads boards, joins clubs, finds eight postcards, plays three mysteries with a reload, checks the talk camera | Pass |
| `register` (new) | Writes and compares the register of the town | Pass |
| `build`, part `late` (new) | A guest writes when the road shuts and again when it opens | Pass |
| Unit tests | 45 | 45 of 45 pass |
| `cost.cjs` | Counts triangles, draw calls, errors and memory in five presets, see PERFORMANCE.md. Not frame rates | No errors |

Found and fixed on the way:
- **Vehicles in commit `6d9df7f` were broken**: distant detail levels were missing and shared wheels crashed. Fixed in `45a8a41`.
- Rooms of player-built houses were black by day, and the outer walls showed a gap between storeys.
- A building job waited for ever for material, furniture could shut a room, a save made upstairs woke on the ground floor, and taking a house down crashed.
- A traffic officer and a bus could block each other for good.
- Road bends, wet grass, distant puddles, lamps too strong at night, wrong posters on walls, window panes that were solid, holes in the pickup's windscreen and in one roof.
- The Files window and typing on Pahad Desk lost their place.

Seen and left: small black triangles at the cabin's roof corners.

## Fourth milestone: town life

All 37 automatic checks passed, some after the repairs listed here. Same machine: **no graphics card, phone, gamepad or loudspeakers**.

| Check | What it does | Result |
|---|---|---|
| `civic` (new) | A bot is treated at the hospital, rides the lift to the ward, visits a patient, takes the stairs in a power cut, collapses and wakes there, answers the class, buys a ticket and watches the film, rings 108, meets all five strangers, uses the fair, concert, exhibition and clean-up, walks six caves | Pass |
| Unit tests | New: lift, ward beds, week and places, chance meetings, save version 5 | 23 of 23 pass |
| The rest | As in the third milestone | All pass |

Found and fixed on the way:
- The first site for the school put its floor 4 m above the door. The second lay inside a neighbour. It now stands level beside The Flats.
- A car stopped close behind a parked one could never move over and blocked the lane for minutes. It was in the game before. `journey bus` with seed 1 showed it.
- After sitting in a row of seats the player stood up inside the seat and was stuck.
- Lamps on moving scenes turned black at night.

## Third milestone: homes, bus stand and timetable

**36 of 36 automatic checks passed**, and so did the browser run. The game code tested is commit `6336795`, in a fresh checkout with a fresh `npm ci`. Same machine as below: **no graphics card, phone, gamepad or loudspeakers**.

| Check | What it does | Result |
|---|---|---|
| `homes` | As Ayaan, Kabir and Meera in turn: the locked door holds, the key opens it, every spot can be walked to, tea and a meal, a change of clothes, things put in the trunk and taken out, the chair carried and set down, a night's sleep, a save that resumes in the room. Then a friend's door by day, in the evening and at night | Pass |
| `journey bus` | Rewritten for the timetable: every stop shows its next bus, the bus comes by itself close to its hour and leaves without a player who does not board, halts, early stop, sleep to the end, ticket bought, returned and used, refund after a crash, none at night or in snow | Pass |
| `day` | As below, and new: after an arrest the car is towed off the road and the second try finds a car close by. Without the fix this fails | Pass |
| Unit tests | New or rewritten: both bus lines, the timetable, old saves gain a home | 19 of 19 pass |
| The rest | `story` three seeds, fifteen `arcs`, `shops` in four parts, `journey boat`, `sim`, `lakefront`, `hill`, `estate` twice, `world`, `drive`, `audit`, `assets.mjs` | All pass |
| `browser.cjs` | As below | Pass |
| Android build | Builds and signs. The APK holds the committed `run.js`, started in Chromium at phone size with touch | Pass, no errors |

| | |
|---|---|
| ![Kabir's living room](report/home.jpg) | ![Tallital bus stand](report/bus-stand.jpg) |
| ![Departures](report/departures.jpg) | |

Found and fixed on the way:
- A waiting bus took the E key from Dev standing beside it, so his mission could not be started until the bus had gone.
- After an arrest the car stayed in the lane and jammed the lake road, and a second try could begin with only a wrecked car in reach. This was in the game before.
- The first place for the shelter blocked the way to Meera's tea stall. It was moved.
- The people waiting in the shelter stopped the browser version from starting. Only the browser views showed it.

One change to the test bot: when a mission fails it now takes the retry the game offers, at most twice, and prints it. In this run `lc3` and `mx2` each failed once, by arrest, and passed on the second try. Before this, one seed in eight ended there, in this version and in the last.

Not tested: the same things as below.

## Second milestone: goods, workshop, bus and boats

**35 of 35 automatic checks passed**, and so did the browser run. The game code tested is commit `1c1e839`, in a fresh checkout with a fresh `npm ci`. Same machine as below: **no graphics card, phone, gamepad or loudspeakers**.

| Check | What it does | Result |
|---|---|---|
| `journey bus` | Reads every stop, waits, is refused without the fare, pays once, rides to Lake View bend, looks out and from outside, gets off early, sleeps to Sukha Tal, gets the fare back after a crash, walks away from a wait | Pass |
| `journey boat` | Walks out on three piers with dry feet, is refused at night, in a storm and without money, rows, turns, drifts, runs into the bank in six directions, crosses to another stand, gets half the hire back for a storm, goes out with the boatman | Pass |
| `shops` in four parts | All twenty-one enterable places, and each kind of paid work in the workshop | 4 of 4 pass |
| `story` three seeds, `arcs` fifteen missions, `day` | As below | 19 of 19 pass |
| `sim`, `lakefront`, `hill`, `estate` twice, `world`, `drive`, `audit`, `assets.mjs` | As below | 9 of 9 pass |
| Unit tests | Two new: bus routes obey the one-way Mall, a boat never leaves the water | 17 of 17 pass |
| `browser.cjs` | As below | Pass |
| Android build | Builds and signs. The APK holds the committed `run.js`, which started in Chromium at phone size with touch, without errors | Pass |

| | |
|---|---|
| ![Bus at Tallital](report/bus-stop.jpg) | ![From the window seat](report/bus-window.jpg) |
| ![Rowing](report/boat.jpg) | ![Workshop](report/workshop.jpg) |
| ![Sweet shop](report/shop-sweets.jpg) | ![Candle shop](report/shop-candles.jpg) |

Found and fixed on the way: a rowing boat could wedge itself against the bank, bus windows mirrored the bright sky on the inside, two shop walkways were blocked by the new fittings.

One change to the test bot: after a failed job is retried it now gets back into the car, as a player would. Before, it stood beside it until the check timed out.

Not tested: the same things as below. The bus and boats were not tried by touch on a phone.

## The living-world upgrade

**33 of 33 automatic checks passed**, and so did both browser runs. The game code tested is commit `eeef1e4`, in a fresh checkout with a fresh `npm ci`.

This was a Linux server with four processor cores and **no graphics card, phone, gamepad or loudspeakers**. Pictures come from Chromium drawing in software. So the frame rates further down are from before the upgrade, and nothing here says how fast the upgraded game runs on your PC or phone.

| Check | What it does | Result |
|---|---|---|
| `day` | One connected afternoon: phone Kabir and agree to meet, look under the bonnet, buy 5 litres for ₹500, drive through rain, have coffee together, play as Meera, come back, save | Pass |
| `story`, three seeds | The four opening missions, shops, saves, every weather at every hour | 3 of 3 pass |
| `arcs` | A bot plays each of the fifteen new missions, starting each one directly | 15 of 15 pass |
| `shops` in four parts | All twenty enterable places | 4 of 4 pass |
| `sim`, `lakefront`, `hill`, `estate` twice, `world`, `drive` | The earlier checks | 7 of 7 pass |
| `audit` | 35 known map faults, none new | Pass |
| Unit tests | Money, fuel, calls, saves, migration, missions, routes | 15 of 15 pass |
| `assets.mjs` | Source, licence and fingerprint of all 77 files | Pass |
| `browser.cjs` | Phone, change of character, save slot, reload and resume in Chromium | Pass |
| Android build | `build.sh` builds and signs. The APK holds the committed `run.js`. Its bundle was started in Chromium at phone size with touch, without errors | Pass |

| | |
|---|---|
| ![Cafe](report/cafe.jpg) | ![Cafe from the street](report/cafe-front.jpg) |
| ![Hotel room](report/hotel-room.jpg) | ![Under the bonnet](report/bonnet.jpg) |
| ![Petrol pump at night](report/pump-night.jpg) | ![Phone](report/phone.jpg) |

### Found by these tests and fixed

- A constable stood in the middle of a lane and never moved, so traffic queued behind him for minutes. This was in the game before the upgrade.
- Rings of three or more cars waiting for each other never came apart.
- The player had no horn, so people in the road could not be moved. H, a touch button and a left stick click now sound it.
- Friends agreed to meet too soon to be reached by road.
- The hotel reception could not be reached behind the furniture.
- The asset list no longer matched the shipped files.

### Not tested

- The APK on any phone or emulator.
- Frame rate, memory, heat and a long session.
- How the new sounds sound.
- The new missions played one after another in a single save.

## The earlier renderer work

The rest of this report was written before the upgrade, on another PC.

**Result: every automatic check passes, and the game runs on this PC and in the Android emulator.** It looks much closer to the real Nainital than before. It is not equal to a big studio's AAA game. The gaps are listed under [What is not perfect](#what-is-not-perfect).

![The valley from above the Mall](report/valley.jpg)

## Results

| Test | What it does | Result |
|---|---|---|
| Basics | Walking, swimming, two vehicles, crashes, gunshots, falls and getting up | Pass |
| Story | A bot plays all four missions, retries, shops, saves, and goes through every weather at every hour | Pass |
| Shops | The bot enters all twenty, buys every item, leaves, and finds them shut at night | Pass |
| Lakefront | Temple, bargaining at the stalls, Thandi Sadak, golf booking, bollards | Pass, and 6 of 6 repeats |
| Hill | Ropeway both ways, Snow View telescope, zoo | Pass |
| Raj Bhavan | Gate, gardens and a full round of golf | Pass, 8 of 8 runs |
| World | Every road and place can be reached | Pass |
| Driving | The bot drives to the zoo and to Sherwood | Pass, 8 of 8 runs, with 0 to 3 bumps per drive |
| Unit tests | Routes, missions, saves, code rules | 8 of 8 pass |
| Files | Source, licence and fingerprint of all 56 asset files | Pass |
| Long session on this PC | 54 automatic scenes in nine places, six weathers and all hours: walk, sprint, jump, ride, crash, brake, swim. Once on Ultra, once on the phone setting | Pass, no errors |
| Android app | Installed and started in the Android 17 emulator, started the story, walked and sprinted by touch | Pass |

## Frame rate on this PC

RTX 5070 Laptop, private Chrome window, final code. Average, then the slowest 1%.

| Quality | Window | Drawn at | Lake, sunny | Market, day | Bus stand, storm at night | Driving in rain |
|---|---|---|---|---|---|---|
| Ultra | 1920 × 1080 | 1920 × 1080 | 83 / 49 | 97 / 60 | 117 / 79 | 101 / 60 |
| Ultra | 2560 × 1600 | 2560 × 1600 | 73 / 48 | 71 / 48 | 69 / 48 | 80 / 59 |
| High | 1920 × 1080 | 1920 × 1080 | 135 / 80 | 152 / 80 | 159 / 118 | 126 / 79 |
| High | 2560 × 1600 | 2117 × 1323 | 133 / 80 | 143 / 80 | 127 / 80 | 124 / 79 |
| Medium | 1920 × 1080 | 1738 × 978 | 192 / 119 | 178 / 118 | 190 / 119 | 170 / 118 |
| Medium | 2560 × 1600 | 1649 × 1031 | 202 / 119 | 186 / 119 | 203 / 119 | 181 / 119 |
| Low | 1920 × 1080 | 1333 × 750 | 240 / 222 | 240 / 222 | 240 / 227 | 238 / 217 |
| Low | 2560 × 1600 | 1265 × 791 | 240 / 227 | 240 / 222 | 240 / 227 | 240 / 222 |

The game picks Ultra on this PC. If it feels slow at full screen on the 2560 × 1600 display, choose High or Medium in the pause menu.

In the Android emulator it showed 50 to 60 frames per second on Low. **The emulator uses this PC's graphics chip, so that says nothing about a real phone.**

During one emulator run the app closed. The log shows why: Google Play updated Android's WebView at that moment, which stops every app that uses it. The game had not crashed.

## Problems found by testing, now fixed

- A car that slid off a retaining wall got stuck for good. It now returns to the road after two seconds of trying.
- A taxi you leaned on froze and blocked the Raj Bhavan gate. The driver now recovers and backs off.
- Feet sank into the road in some places by the lake and into footpath slabs. Feet now stand on the ground and on each stair.
- Clicking to capture the mouse could cover the game with an error message.
- The telescope view did not return fully to normal.
- The golf arrow could point at the wrong spot. This also happened at random before this work.
- A warning was printed on every frame, which would slow phones.
- Sunny skies had white specks where clouds should be.
- If Android stops the game page, for example to free memory, the app now restarts by itself and offers Continue. Before, it would have closed.

The lakefront check already failed before this work because the test looked for the wrong label. The test was corrected.

## What you asked for

| Asked for | State |
|---|---|
| Real map, real building footprints | 6,116 mapped buildings, mapped roads and lake, real elevation data |
| Buildings stepped on the hill | Yes, on stone plinths and retaining walls |
| Hydraulic erosion | Yes. 1.9 million simulated rain drops cut the slopes. Changes stay away from roads and houses |
| Scanned PBR materials, normal and roughness maps, parallax depth, surface wear | Yes |
| Forest and foliage, leaf translucency, wind | Yes, about 154,000 trees |
| Soft sun shadows in cascades, ambient occlusion, subsurface light on skin and leaves, Fresnel | Yes |
| Global illumination | Screen-space bounce and sky light. It is not ray traced |
| HDRI lighting | Yes, taken from the game's own changing sky instead of a fixed photo |
| Planar and live reflections, clear coat with metal flakes | Yes, on the lake, wet roads and vehicles |
| Volumetric fog, god rays, aerial perspective | Yes |
| Motion blur per object, HDR bloom, heat haze, ACES, sRGB grade | Yes |
| Sunny, cloudy, fog, thunderstorm, rain, snow, day and night | Yes, and the weather changes by itself |
| Rain, snow, smoke and spark particles, water ripples | Yes. Particle motion runs on the graphics chip |
| Collisions, braking, bike lean, crash damage, ragdoll | Yes |
| Animations | Walk, jog, sprint, jump, swim, fall, get up, ride, drive, aim, talk, golf swing. Feet follow the ground |
| Detailed characters and a new car | Ten characters, two cars, taxi, bus, scooter and motorcycle |
| Desktop and mobile | Mouse, keyboard, gamepad and touch, with four quality levels |

| | |
|---|---|
| ![Night](report/night.jpg) | ![Rain on the Mall Road](report/rain.jpg) |
| ![Snow](report/snow.jpg) | ![Fog](report/fog.jpg) |
| ![Sunset](report/sunset.jpg) | ![Storm at the bus stand](report/storm.jpg) |
| ![Scooter](report/scooter.jpg) | ![Sprint](report/sprint.jpg) |
| ![Fall after a crash](report/ragdoll.jpg) | ![Feet on each stair](report/stairs.jpg) |
| ![Slopes cut by water](report/erosion.jpg) | ![Android app](report/android.jpg) |

## What is not perfect

- **Not a copy of each real building.** Positions and outlines are real. Heights, colours, windows, roofs and shop names are estimated, because no free source has them.
- **Not studio AAA.** Faces are simple with no lip movement, goods in shops are plain boxes, and houses close up repeat the same kinds of windows.
- **Memory.** The Android app used about 1.3 GB in the emulator. Phones with little memory may close it.
- **Loading** took 25 to 40 seconds in the emulator.
- Bots still bump a kerb or wall now and then on the narrow hill roads.

## Not tested

- A real phone: speed, heat, battery and touch feel.
- A real gamepad, and mouse capture in an ordinary browser window.
- Any PC other than this one, and browsers other than Chrome.
- Lightning bolts, heat haze and water foam were not checked by eye at close range.

## Run it again

In `game/`: `node tools/check.cjs`, then the same with `story`, `shops`, `lakefront`, `hill`, `estate`, `world` and `drive zoo raj:sherwood`. Then `node --test tools/unit.mjs` and `node tools/assets.mjs`.
