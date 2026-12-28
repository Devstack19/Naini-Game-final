# Upgrade tracker

Every requirement of the "NAINI-GAME master upgrade" brief, by its own number. A later session can carry on from here.

**The brief is not finished.** The first connected route works from start to finish. Most of the city-wide work remains.

| Mark | Meaning |
|---|---|
| **Verified** | An automatic check or a browser view shows the described part working |
| **Unverified** | Written and in the game, no test or view of it yet |
| **Partial** | Some of it works. The note says what is missing |
| **Earlier** | Was in the game before this upgrade and still passes its checks |
| **Missing** | Not started |
| **Blocked** | Needs something this machine does not have |

## Where to continue

1. **Construction and renovation** (BUILD-01 to 09). Working, `check.cjs build`. What is missing for each id is in `docs/expansion.json`.
2. **Computers of the cyber cafe** (DESK-01 to 15). Working, `check.cjs desk`. What is still missing for each id is in `docs/expansion.json`. The text of DESK-15 was cut off in the owner's message.
3. **Stories that join them** (WORLD-01 to 05). Working, `check.cjs threads`. The record is `docs/expansion.json`.
4. **Brief 5** (fourth character, Naini Phone, backpack, body and HUD). Working, `check.cjs life` and `check.cjs person`. What is missing is at the end of `docs/LIFE.md`.
5. **23.01 to 23.04, 24.11** Frame times, memory and a 30 minute session on a real PC and a real phone. Needs the owner's machine.
6. **Unreal Engine**: set aside until the owner is back at their desktop. The `.blend` files are in `game/blender/`.

Resume with: read this file, `git log`, then `node tools/check.cjs tour` in `game/`.

## 01 to 03, experience, baseline and method

| Id | State | Note |
|---|---|---|
| 01.03 Awning visual test | Partial | Awning drips, dusty shop glass, warm cafe, muffled street, a bus with a passenger who gets down, darker tyre tracks and a wet floor inside the door are in. Seen in still pictures only |
| 01.04 Systems test | Verified | `check.cjs day` plays it in one run: call, date, bonnet, fuel, wet drive, cafe, friend, other character, save |
| 01.01, 01.02, 01.05, 01.06 | Partial | Original story, names and interface. Local recognisability was not judged by anyone who knows the town |
| 01.07 Keep what exists | Verified | Old checks pass, version 2 saves migrate, PC path and APK build kept |
| 02.01 to 02.05 Checkout, docs, boot path | Verified | Base is `7650d75` |
| 02.06 to 02.10 Machine, baseline, cameras | Partial | Fixed cameras are in `tools/views.json`. This machine has no graphics card, so no useful frame time baseline |
| 03.01, 03.02, 03.04 to 03.06 | Verified | This file, small steps with a check each |
| 03.03 Tallital to Mall Road route | Partial | Cafe, pump, service garage, hotel with upstairs room and detailed car are in. Not judged as one continuous walk |

## 04 State and saving

| Id | State | Note |
|---|---|---|
| 04.01 Stable ids | Partial | People, vehicles, stores, calls, dates and payments have ids. Rooms, doors and seats do not |
| 04.02 One clock, fixed step | Earlier | Not tried at 30 and 120 frames a second |
| 04.03 Shared interaction | Partial | One target finder and one key, not yet a common interface for each object |
| 04.04 Payments happen once | Verified | `wallet.js`: every change has an id and a ledger line |
| 04.05 Saves | Verified | Version 7, migration from 1 to 6, backup, three slots, warning for newer files. Unit and browser checks |
| 04.06 Streaming | Earlier | Distance hiding only |
| 04.07 Simulation levels | Partial | Older crowd and traffic rules |

## 05 and 06 City and landmarks

| Id | State | Note |
|---|---|---|
| 05.01, 05.03, 05.04 | Earlier | See `CITY_COVERAGE.md` |
| 05.02 Register | Verified | `docs/register/*.csv`: 154 streets, 34 landmarks, 38 rooms, 6,116 buildings, each with an id, position, source and how sure it is. Written from the running game by `check.cjs register` |
| 05.05 to 05.09 | Partial | Earlier stairs, signs, poles and planting. Hindi signs not reviewed by a speaker |
| 05.10 Map audit | Verified | `check.cjs audit` lists 35 faults with ids and coordinates in `map-audit.json`, and fails if any kind grows. Six of the nine blocked roads are the barriers at the map edge. Floating props and drawn-only doors are not checked |
| 06.01 Bus stand | Partial | Ticket window, waiting shelter with seats and luggage, live departures board, buses by the clock. An open shelter, not a closed building, and only one bus at a time |
| 06.02 Mall Road | Partial | One cafe and one hotel are the same place outside and inside |
| 06.03 to 06.05, 06.09 | Earlier | Markets, temple, Snow View, Thandi Sadak |
| 06.06, 06.07 | Partial | Zoo, golf and Raj Bhavan grounds from before. Six Eco Cave passages can be walked through. The caves are plain boulders, no lights or musical fountain |
| 06.08, 06.10 | Partial | Boat hire, Capitol Cinema with foyer, hall and an original one-minute film, Boat House Club lounge, fair, concert, football and exhibition on The Flats |

## 07 Interiors

| Id | State | Note |
|---|---|---|
| 07.01 Inventory | Verified | 38 enterable places among 6,116 mapped buildings, each with modelled furniture and goods of its trade |
| 07.03 Glass and doors match | Partial | True for the cafe and hotel |
| 07.05 Furniture | Verified | 396 Blender models, 383 of them placed. List in `ASSET_INVENTORY.md` |
| 07.06 Hotel | Partial | Reception with service bell and rate board, register, stair, rooms with bathroom, and the Naini Crest residence by the night. No room service |
| 07.07 Cafe | Verified | Tables, menu, friends, and a rush worked by hand: ask, make, carry. `check.cjs trade` |
| 07.04, 07.12, 07.14 | Partial | Rooms open and draw only near the player, bots enter and leave all of them |
| 07.09 Shop goods | Partial | Racks, distinct goods, price board, till and scales by trade. No bags or picking goods up |
| 07.11 Bus station and garage | Partial | Service bay, tool board, tyres, compressor and a paid service. The bus counter and waiting shelter are at Tallital |
| 07.02, 07.08 Homes | Verified | A flat each: living room, kitchen, bathroom, bedroom, own things on the walls, a door that locks, movable furniture that is saved. `check.cjs homes` lives a day in all three. Not for rent or sale |
| 07.10 Hospital and school | Partial | Reception, doctor, ward, stairs and lift. Hall, class and laboratory. One of each, no operating room or library |
| 07.13 Lifts | Verified | Hospital lift: queued calls, doors that mind people, power cut to the floor below. Unit test and `check.cjs civic`. No other building has one |

## 08 to 11 Assets, light, weather, lake

| Id | State | Note |
|---|---|---|
| 08.06 Manifest | Verified | All 196 files have source, licence and fingerprint. The manifest was out of date before |
| 08.01 to 08.05, 08.07 | Partial | Materials scanned (CC0) or made in code. Furniture carries its own occlusion, rooms their baked light. No detail levels for furniture: a room is drawn only when somebody is near |
| 09.01 to 09.09 | Partial | Room light baked by Cycles, volumetric clouds, five presets. No graphics timings since |
| 09.10 Compare views | Partial | Stills compared, no moving footage |
| 10.01 to 10.04, 10.06, 10.07 | Earlier | Seven weathers, wet ground, snow, thunder. Awning drips are new |
| 10.05 Wipers | Partial | Blades sweep in rain. No drops or swept mask on the glass |
| 10.08 Weather and people | Partial | Earlier crowd and grip rules |
| 10.09 Weather panel | Verified | In the pause menu and the creator mode, `check.cjs modes` |
| 11.01, 11.04, 11.05 | Earlier | Lake, swimming, forest |
| 11.02, 11.03 Boats | Partial | Hire, rowing, wind, storm closure, refund, docking at three stands, a companion may come along. No time limit |

## 12 and 13 Vehicles

| Id | State | Note |
|---|---|---|
| 12.04, 12.05 Bonnet and engine | Verified | Opens at the nose on foot, strut, parts, readings. Seen on the taxi and the SUV |
| 12.01 to 12.03, 12.08, 12.10 | Partial | Nine vehicles rebuilt in Blender with full cabins, recessed lamps and real window openings. Passengers sit in the bus. No boot, and nobody is seen climbing aboard |
| 12.09 Motorcycle | Done, seen | Engine with fins, spoked wheels, levers, rubber and chrome of its own |
| 12.06 | Verified | Electric car with battery, regeneration and its own parts, hired and driven in `check.cjs trade` |
| 13.04 Fuel use | Verified | Speed, load and slope burn fuel. Empty means no drive |
| 13.05 Pump | Verified | Pay for a volume, an amount or a full tank. One payment, one receipt. No flap or side rule |
| 13.06 Damage and repair | Partial | Oil, coolant, battery, belt, washer and tyres per vehicle, with a price for each, at the bonnet or at Shah Motor Works. No towing |
| 13.01 to 13.03 | Earlier | Drive model unchanged |
| 13.07, 13.08 Ownership, driving tests | Verified | Hire, buy, insure, exchange. Three tests with a licence. `check.cjs trade` and `modes` |

## 14 and 15 People

| Id | State | Note |
|---|---|---|
| 14.01 to 14.05 Three leads | Verified | Meera, Kabir and Ayaan. Own money, pockets, phone, photos, place and progress |
| 14.06 to 14.08 Switching | Partial | Works from the phone, refused in unsafe moments, others stay in the world, go home at night and back to work at 7. No portraits |
| 14.09 Wardrobe | Partial | Three outfits each at home, kept in the save. They recolour the clothes, the cut stays the same |
| 15.02, 15.05, 15.12 Health and help | Verified | One 108 call sends one ambulance by road, a medic walks to the person, and the same person lies in the ward until the next day, through a save. The player at zero health wakes in the ward with one bill that never exceeds the purse. Nobody is seen carried on a stretcher |
| 15.09, 15.10 Friends | Verified | Trust, meetings kept or missed, gifts people like or not |
| 15.01, 15.03, 15.04, 15.06, 15.07 | Earlier | Crowd, ragdoll, animation |
| 15.08 Kumaoni speech | Missing | Needs a speaker to write and check it |
| 15.11 Companions | Verified | Walk along, take the free seat, wait, go home |

## 16 and 17 Phone and money

| Id | State | Note |
|---|---|---|
| 16.03 Apps | Partial | Ten that work: Calls, Messages, People, Diary, Camera, Photos, Wallet, Vehicles, Map, Weather. No music, jobs, hotel or garage booking |
| 16.04 Nothing leaves the game | Verified | No network code, no real call or contact access |
| 16.05, 16.06 Calls | Partial | One call at a time, missed and answered, people answer from where they are. No voicemail or speaker |
| 16.07 Interruptions | Partial | Unit check covers the call states. Save during a call not played |
| 16.08, 16.09 Messages, camera | Partial | Threads, unread, photos with place and time. No replies, zoom or exposure |
| 16.01, 16.02 Phone in the hand | Partial | Held before the chest with the live screen on it, or at the ear in a call. Taking it from the pocket is not animated |
| 17.08 | Partial | No tuning of vehicles |
| 17.01 Rupees and ledger | Verified | Whole paise, Indian digit grouping, separate per person |
| 17.02 Payments | Partial | Fuel, goods, tickets, jobs, repairs, cafe |
| 17.04 Jobs | Partial | Earlier taxi and parcels |
| 17.03, 17.05 to 17.07 | Verified | Stock that runs out and is delivered, bank, hire, a cafe run as a business. `check.cjs trade` |

## 18 and 19 Town and story

| Id | State | Note |
|---|---|---|
| 18.02, 18.03 | Partial | Left-hand traffic, lanes and queues from before. Endless jams fixed, player horn added. No signals or parking search |
| 18.01 Daily life | Partial | Dev, Imran, Nandini, Priya and Leela move between places by the clock and walk there when seen. The street crowd thickens by the hour and place, but has no homes |
| 18.06 Encounters | Verified | Five chance meetings, two a day, not again within a week, with word coming back later. All played by `check.cjs civic` |
| 18.04 Bus travel | Verified | Two lines, six stops, a timetable with late and cancelled buses, tickets, halts, window seat, early stop, breakdown refund. The bus is only driven when the player is near a stop. The conductor stands by the door and walks the aisle |
| 18.05 Events | Verified | Fair, concert, exhibition, clean-up and football by weekday and hour, closed in rain, listed in the phone. Bot uses each |
| 19.01 m01 to m04 | Verified | Bot plays all four |
| 19.02 to 19.05 Four arcs | Partial | Twelve missions, all played by the bot. Few choices with later effect, and tests skip straight to each mission's start |
| 19.11 The Midnight Exhibition | Partial | Three missions, all played. No budget split or repeat visits |
| 19.06 Paths and recovery | Partial | Retry points in all |
| 19.09 Police | Earlier | |
| 19.07, 19.08 | Earlier | Golf and the action controls only |
| 19.10, 19.12, 19.13 | Verified | Talks are framed line by line and can be skipped. Three notice boards, three clubs with weekly tasks, eight hidden postcards and three small mysteries, played by `check.cjs lore` |

## 20 to 23 Interface, sound, modes, speed

| Id | State | Note |
|---|---|---|
| 20.03, 20.04 Start and resume | Partial | Opening shot over the lake, continue, free roam, slots |
| 20.05 HUD | Partial | Full, minimal and hidden |
| 20.08, 20.09 Input and text | Partial | Keys can be changed, large text, reading aids, gamepad and touch. No real gamepad tried |
| 20.01, 20.02, 20.06, 20.07, 20.10, 20.11 | Partial | Map search and opening shot are in. No wardrobe screen |
| 21.02 Doorway sound | Unverified | The street is filtered indoors. Nobody has listened to it |
| 21.01, 21.03 | Earlier | |
| 21.04 to 21.06 | Partial | Three radio stations with music played by rules. Few loose props |
| 22.01 to 22.09 Modes, co-op, VR | Partial | Tourism, driving, creator, real life. Co-op passes `coop-test.mjs` and `check.cjs together`, not tried with two real browsers. VR is written and never tried: no headset |
| 23.01 to 23.04 Speed and memory | Blocked | No graphics card and no phone here |
| 23.05, 23.06 | Earlier | |
| 23.07 | Partial | The APK's bundle was started in a desktop browser at phone size with touch. Reload checked. Losing the graphics context, Back key and calls in the background not tried |
| 23.08 APK holds the new bundle | Verified | `assets/run.js` in the APK is the committed file, byte for byte |
| 23.09 Safe install | Partial | Separate output file, old APKs untouched. Not installed on a device |

## 24 Acceptance routes

| Route | State |
|---|---|
| D and the connected day (calls, meeting) | Partial, `check.cjs day` |
| F character chain | Partial, two of the three swaps |
| I old saves and suites | Partial, all suites pass and an old save migrates in a unit test. No Android restart |
| H lake and hills | Partial, boat, bus, ropeway, telescope, zoo and golf each have a bot check, not joined in one trip |
| G city coverage | Partial, table in `CITY_COVERAGE.md` |
| A, B, C, E, H | Not run as written. `check.cjs tour` joins home, car, rain, shop, boat, hotel and sleep in one day |
| J endurance, K co-op and VR | J not run. K: co-op rules by test, VR not run |
