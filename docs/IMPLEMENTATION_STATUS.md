# Status, 27 December 2026

What is left of the upgrade brief, by requirement number: [TRACKER.md](TRACKER.md).

Test results, frame rates and pictures: [TEST_REPORT.md](TEST_REPORT.md).

| Feature | State | Evidence |
|---|---|---|
| Missions m01–m04, retry, rewards | Working | Bot completes all four |
| Fifteen further missions: First Light, The Last Connection, High Water, A Town in Pictures, The Midnight Exhibition | Working in simulation | Bot completes each one, starting it directly |
| Three playable people, each with own money, pockets, phone and progress | Working | `day` check, switched in a browser |
| Phone with ten apps, calls, messages, meetings, photos | Working | `day` and unit checks, seen in browser |
| Fuel, engine parts, bonnet, petrol pump | Working | Unit, `day` and `arcs lc1` checks, seen in browser |
| Willow Cafe and Hotel Mall Crescent with an upstairs room, furnished | Working | Bot uses both, seen in browser |
| Save version 4, backup, three slots | Working | Unit check, saved and reopened in a browser |
| Parcel and taxi jobs | Working in simulation | Unit test |
| Save and autosave | Working in simulation | Unit and story tests |
| Route guidance | Working | Unit test, map seen in browser |
| Day, night and seven weathers, wet ground, lying snow | Working | Simulation, all seen in browser |
| Expanded city | Working | See `CITY_COVERAGE.md` |
| Photoreal renderer with four quality levels | Working | Seen in browser. 54-step automatic session without errors |
| Animated characters, sprint, ragdoll, feet on stairs | Working | Simulation, seen in browser |
| Vehicle physics, crash damage, lean, falls, recovery from ledges | Working | Bot drives, seen in browser |
| Mouse, keyboard and touch | Working | Seen in browser and emulator |
| Gamepad | Built | Not tried with a real gamepad |
| Water erosion of the slopes | Working | Seen in browser, all checks repeated afterwards |
| Shipped `run.js` | Rebuilt | Runs in the Android emulator |
| Android APK | Builds, signature verifies | Installed and played briefly in the Android 17 emulator. No real phone |
| Twenty-one enterable shops and hotels, opening hours, purchases | Working | Bot enters, buys every item, leaves and finds them shut at night. Seen in browser |
| Goods, fittings and price boards for each trade in the eighteen shops | Working | Bot walks in and out of all, photographed |
| Shah Motor Works: service, single repairs, bodywork, on whatever is parked by the door | Working | Bot pays for each job in the `shops` check, seen in browser |
| Town bus: two lines, six stops, hourly timetable, delays and cancellations in bad weather, tickets, halts on the way, get off early or sleep to the end | Working | `journey bus` and unit checks, seen in browser |
| Tallital bus stand: ticket window, shelter, live departures board | Working | Bot walks in, buys, returns and uses a ticket. Seen in browser |
| Homes for Ayaan, Kabir and Meera: lock, sleep, change clothes, store things, cook, move furniture, visit each other | Working | `homes` check, seen in browser |
| Rowing boats at three stands, alone or with a boatman, wind, storms, half refund | Working | `journey boat`, seen in browser |
| Ropeway stations, Snow View terrace and telescopes, zoo with tickets, hours and feeding | Working | Bot rides both ways, walks the stair and the zoo path, and tests the gate, feeding and closing time. Seen in browser |
| Temple court, twelve market stalls with bargaining, Thandi Sadak | Working | Bot buys every item, bargains, rings the bells, walks the path and sits on a bench. Seen in browser |
| Dialogue and shop menu | Working | Seen in browser |
| Police response | Built earlier | Runs in the simulation check |
| Hospital, school, co-op, VR | Not started | |
| Unreal rendering overhaul | Set aside by the owner. The Three.js renderer was rebuilt instead | |

## Known issues
- `game/Nainital.apk` and `game/NainiRun.apk` are still the original game.
- An APK built here has a new debug key, so Android will refuse it as an update to the original. Uninstalling the original first would erase its data.
- The Android app used about 1.3 GB of memory in the emulator.
- Bots still bump a kerb or wall now and then on narrow hill roads.
- The bus has no conductor in sight, and it is only driven while the player is near a stop. Elsewhere the timetable is just the clock. Boat hire has no time limit.
- Outfits recolour the same clothes. In a home only the chair, side table, plant and lamp can be moved.
- A person who has just come into view can look black for a moment until their texture has loaded.
- A driver who runs into the lake road queue several times is arrested. The test bot does so in about one run of eight, before and after this milestone.
- The phone is a panel on the screen, not an object in the hand.
- The upgrade was tested without a graphics card, a phone or loudspeakers. Its frame rate and sound have not been checked.
