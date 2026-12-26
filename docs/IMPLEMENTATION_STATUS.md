# Status, 27 December 2026

| Feature | State | Evidence |
|---|---|---|
| Missions m01–m04, retry, rewards | Working | Bot completes all four |
| Parcel and taxi jobs | Working in simulation | Unit test |
| Save and autosave | Working in simulation | Unit and story tests |
| Route guidance | Working | Unit test, map seen in browser |
| Day, night and five weathers | Working | Simulation, plus four conditions seen in browser |
| Expanded city | Working | See `CITY_COVERAGE.md` |
| Shipped `run.js` | Rebuilt | Loads in browser without console errors |
| Android APK | Builds, signature verifies | Never installed or run |
| Eight enterable shops, opening hours, purchases | Working | Bot enters, buys every item, leaves and finds them shut at night. Seen in browser |
| Dialogue and shop menu | Working | Seen in browser |
| Touch, mouse look, resume | Built | Not checked by eye |
| Missions after m04, boats, police | Not started | |
| Unreal rendering overhaul | Set aside by the owner | |

## Known issues
- `game/Nainital.apk` and `game/NainiRun.apk` are still the original game.
- An APK built here has a new debug key, so Android will refuse it as an update to the original. Uninstalling the original first would erase its data.
- This computer has Android platform 36, so its APK targets API 36. The Gradle project asks for 37.
- The test bot still clips one planter.
- In Mallital the new detail draws about 15 to 40% more triangles than before. Frame rate was compared only while another program held the CPU near 100%, so no reliable figure exists.
