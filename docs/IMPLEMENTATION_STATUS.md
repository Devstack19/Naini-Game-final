# Status, 27 December 2026

Test results, frame rates and pictures: [TEST_REPORT.md](TEST_REPORT.md).

| Feature | State | Evidence |
|---|---|---|
| Missions m01–m04, retry, rewards | Working | Bot completes all four |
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
| Twenty enterable shops and hotels, opening hours, purchases | Working | Bot enters, buys every item, leaves and finds them shut at night. Seen in browser |
| Ropeway stations, Snow View terrace and telescopes, zoo with tickets, hours and feeding | Working | Bot rides both ways, walks the stair and the zoo path, and tests the gate, feeding and closing time. Seen in browser |
| Temple court, twelve market stalls with bargaining, Thandi Sadak | Working | Bot buys every item, bargains, rings the bells, walks the path and sits on a bench. Seen in browser |
| Dialogue and shop menu | Working | Seen in browser |
| Missions after m04, boats, police | Not started | |
| Unreal rendering overhaul | Set aside by the owner. The Three.js renderer was rebuilt instead | |

## Known issues
- `game/Nainital.apk` and `game/NainiRun.apk` are still the original game.
- An APK built here has a new debug key, so Android will refuse it as an update to the original. Uninstalling the original first would erase its data.
- The Android app used about 1.3 GB of memory in the emulator.
- Bots still bump a kerb or wall now and then on narrow hill roads.
- Goods inside shops are plain boxes.
