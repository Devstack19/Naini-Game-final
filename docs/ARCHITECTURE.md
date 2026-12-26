# Architecture

| File in `game/src` | Responsibility |
|---|---|
| `main.js` | World, player, vehicles, traffic, damage, input, frame loop |
| `game.js` | Joins missions to the world: dialogue, shops, journal, guidance, autosave |
| `missions.js`, `missions.json` | Mission state machine with no rendering dependency, and its data |
| `grade.js` | Solves road heights with a maximum gradient, then cuts and fills the terrain |
| `landmarks.js` | Named sites, districts, ropeway, wildlife, signs |
| `routes.js` | Road graph and A* routing |
| `save.js` | Versioned `naini.save` in localStorage. Damaged and previous copies are kept. |
| `sky.js` | Clock, sun and moon, weather, rain, lamps, headlights, grip |
| `terrain.js`, `lake.js` | Ground and water |
| `weld.js` | Merges meshes that share a finish |

`tools/serve.cjs` bundles on each request, listens only on this computer and exposes `window.dev` for debugging. The shipped bundle has no `window.dev`.

`tools/check.cjs` runs `main.js` in Node with a stub renderer. It tests simulation and geometry, not appearance.
