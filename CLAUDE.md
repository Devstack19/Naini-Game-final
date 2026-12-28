# Nainital open-world game (Three.js + Android WebView)

The playable game is in `game/`. The Blender study of Tallital is `Tallital.blend`. Current state: `docs/IMPLEMENTATION_STATUS.md`. City progress: `docs/CITY_COVERAGE.md`. The upgrade brief by requirement number, and what to do next: `docs/TRACKER.md`.

## Commands (run in `game/`)
- `npm ci`, then `node tools/serve.cjs 5178` and open http://localhost:5178
- `python tools/world.py` rebuilds the map data in `src/` from `data/`
- `node tools/check.cjs world` checks every road and place, `node tools/check.cjs audit` compares map faults with `docs/map-audit.json` (`--write` after an intended change), `node tools/check.cjs drive zoo raj:sherwood` has a bot drive those legs
- `node tools/check.cjs` simulation checks, `node tools/check.cjs story` bot plays the opening missions, `node tools/check.cjs arcs [ids]` the later ones, `node tools/check.cjs day` one connected day across all systems, `node tools/check.cjs shops` bot uses every enterable shop (`shops 1/3` runs a third, for running side by side), `node tools/check.cjs lakefront` bot uses the temple, market stalls and Thandi Sadak, `node tools/check.cjs journey [bus|boat]` bot rides the bus and rows a boat, `node tools/check.cjs homes` bot lives a day in each of the three homes, `node tools/check.cjs desk` bot uses the cyber cafe's computers, `lore` clubs, postcards and mysteries, `register` the list of every street, room and building (`--write` after an intended change), `threads` the tailor, the poster that sells and a shut road that delays guest and post, `node tools/check.cjs civic` bot uses the hospital, school, cinema, ambulance and events (`PART=school,events` runs some), `node tools/check.cjs hill` bot uses the ropeway, Snow View and the zoo, `node tools/check.cjs trade` shops, bank, hire and the cafe, `modes` the other ways to play, `earth` slides and repairs, `build` buys land, draws, builds, lets and takes down a house, `together` co-op, `tour` one unbroken day from bed to bed, `node tools/coop-test.mjs`, `node tools/earth-test.mjs`, `node --test tools/unit.mjs`, `node tools/assets.mjs`
- `.\build.ps1 -Out build\Nainital-story.apk` rebuilds `run.js` and builds a debug APK. `./build.sh` does the same on Linux and macOS
- `node tools/browser.cjs` tries phone, switching, slots and reload in Chromium, `node tools/shots.cjs` photographs the views in `tools/views.json`, or with `--views tools/evidence.json` the before-and-after set
- `node tools/cost.cjs` counts triangles, draw calls, errors and memory in every preset, `python3 tools/pairs.py <before> <after> ../docs/report` lays pictures side by side
- Furniture, vehicles (`vehicles.py`, `cabins.py`, then `packrides.mjs`), room light and reference pictures: `docs/ASSET_PIPELINE.md`

## Rules
- Never overwrite a `.blend` without a backup. No force push, history rewriting, `reset --hard` or `clean -fdx`.
- Ask before changing engine, adding paid dependencies, using assets with unclear rights, or publishing anything.
- `app/src/main/assets/run.js` is generated from `src/`. Do not edit it by hand.
- Missions, characters, shops and job stops are data in `src/missions.json`. Enterable shops are under `stores`; `at` is the midpoint of a straight edge of a mapped building, and `src/shops.js` cuts the room. `src/goods.js` stocks it by `kind`, or `src/interiors.js` furnishes it by `layout`. Homes are under `homes`, one for each playable person, furnished by `src/homes.js`. Bus stops, `lines` and the `stand` are under `bus`, boat stands and prices under `lake`, both run by `src/outings.js`. Open-air traders are under `stalls`, built by `src/lakefront.js`. The ropeway, Snow View and the zoo are in `src/hill.js`; `deck()` in `src/main.js` registers raised floors you can walk on.
- The hospital, school and lift are in `src/civic.js`, the cinema in `src/cinema.js`, the week's events in `src/calendar.js` and `src/events.js`, chance meetings in `src/encounters.js`, what they say and charge in `src/townlife.js`. The nine public offices are furnished in `src/offices.js` and served in `src/counters.js`. `days` in `src/missions.json` says where a townsperson is by the hour.
- Building plots are under `plots` in `src/missions.json`: `at` lies on the road's edge, `a` turns the plot, `edge` is its boundary with v away from the road. The rules are in `src/plots.js`, which has no graphics.
- Changing the save format needs a version bump and migration in `src/save.js`.
- Models are in `tools/blender/props_*.py`, never in the GLB. A changed room layout needs its light baked again (`tools/bake.cjs`, `tools/blender/bake.py`).
- After an intended asset change, run `node tools/assets.mjs --write` and fill in source and licence.
- Report only builds, tests and frame rates that were actually run.
