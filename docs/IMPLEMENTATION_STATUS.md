# Status, 26 December 2026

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
| Dialogue, shop, touch, mouse look, resume | Built | Not checked by eye |
| Missions after m04, boats, police | Not started | |
| Unreal rendering overhaul | Not started | |

## Known issues
- `game/Nainital.apk` and `game/NainiRun.apk` are still the original game.
- An APK built here has a new debug key, so Android will refuse it as an update to the original. Uninstalling the original first would erase its data.
- This computer has Android platform 36, so its APK targets API 36. The Gradle project asks for 37.
- The test bot still clips one planter.
