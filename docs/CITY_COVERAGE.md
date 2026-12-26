# City coverage tracker

Updated 27 December 2026. World frame: about 7.0 x 8.6 km, metres around 29.37986° N, 79.46407° E.

**Tested** means an automated check covers it. **Implemented** means it is in the game and has not had its own test. Nothing is marked **Completed**: no area has final art or a phone test. "Seen" means viewed in the browser on this computer.

Drives were checked leg by leg between neighbouring places. Some outer legs ran shortly before the last cosmetic edits and were not repeated.

## Places you listed

| Place | State | Position | Evidence and gaps |
|---|---|---|---|
| Tallital, bus stand | Tested | Mapped | Story bot plays here |
| Mallital, The Flats | Tested | Mapped | Story bot drives here. Five enterable shops and a hotel lobby nearby, seen |
| Upper and Lower Mall Road | Tested | Mapped | Driven |
| Naini Lake and shoreline | Tested | Mapped | Shoreline check |
| Thandi Sadak | Implemented | Mapped | Walking path |
| Bara Bazaar | Tested | Mapped | Driven, seen. Stepped lanes, drains, trade signs, two enterable shops |
| Bhotia Market | Implemented | **Approximate** | Not in OpenStreetMap |
| Naina Devi Temple surroundings | Implemented | Mapped | Original model kept |
| Snow View | Tested | Mapped | Driven, seen |
| Ropeway | Tested | Mapped | Rideable, seen. Tower heights estimated |
| Naina Peak | Tested | Mapped | Road drive to 350 m away, then trail. Seen |
| Tiffin Top | Implemented | Mapped | Trail only, as in reality. Seen |
| Eco Cave Gardens | Tested | Mapped | Driven. Caves are not enterable |
| Nainital Zoo, Zoo Road | Tested | Mapped | Driven, seen. 187 m of access road is inferred |
| Raj Bhavan, golf course | Tested | Mapped outline | Driven, seen |
| High Court | Tested | **Approximate** | Driven. Not in OpenStreetMap, stands on a guessed building |
| Hanuman Garhi | Tested | **Approximate** | Driven, seen. Not in OpenStreetMap |
| Pangot Road | Implemented | Mapped | Ends at a checkpost. Pangot village is outside the map |
| Land's End, Botanic Garden | Tested | Mapped | Driven |
| Sherwood, St Joseph's | Tested | Mapped outline | Driven |
| Khurpatal, Sariyatal | Tested | Mapped | Driven |
| ARIES | Implemented | Mapped | Route exists, not driven end to end |
| Kailakhan, Pines, Bhumiadhar, Durgapur, Takula, Jeolikote, Gethia | Tested | Mapped | Driven. Roads, houses and signs only |

## Systems

| System | State | Notes |
|---|---|---|
| Data pipeline | Tested | `python tools/world.py` rebuilds all map data |
| Road network | Tested | 113 km drivable, one connected network. 26 of 83,564 samples blocked |
| Graded roads, retaining walls, parapets | Tested | 0.3% of length is steeper than 30%, 12.5% steeper than 15% |
| Terrain | Tested | 30 m elevation data, reshaped beside roads |
| Buildings | Tested | 6,117 from real footprints. Heights and facades estimated |
| Forest | Implemented | Mapped woodland, one tree image |
| Street lights, poles, wires | Implemented | |
| Signs | Implemented | Places, schools and districts |
| Outer traffic, including a bus | Tested | Up to 5 vehicles near the player |
| Wildlife | Implemented | Langurs, kites, zoo animals |
| Map and guidance | Tested | Covers the full world |
| Stairs and covered drains | Tested in Mallital only | 20 footway segments, none blocked. Drains are visual. Other districts not started |
| Road markings beyond Mall Road | Not started | |
| Shop hours | Tested | Eight shops open and shut by the clock. Other shopfronts are facades |
| Daily routines for residents | Not started | |
| Hotel and shop interiors | Tested | Eight single rooms, all in Mallital and Bara Bazaar. No upper floors or hotel bedrooms |
| Levels of detail for buildings | Not started | Distance hiding only |
| Unreal features: Lumen, Nanite, virtual shadow maps, World Partition, Niagara, PCG | Not started | Unavailable in this engine |

## Left out or inferred
- Every shop name, keeper, price and trade sign in Mallital is invented. The buildings are mapped footprints, but what they really house is not known here.
- Stairs are drawn on every mapped footway in Mallital. Which of them are stepped in reality is not in the source data.
- Six short connectors, 2 to 187 m, join gaps in the source roads. They are listed under `joins` in `src/city.json`.
- About 4.5 km of road in the north-east and west was left out because it only connects outside the map.
- Roads were moved from raw elevation to reach a drivable grade: 1.6 m at the median, 24 m at the 99th percentile. Heights are not survey accurate.
- Two planters at Tallital were moved because they stood on the mapped road.

## Next district
Tallital and the Mall Road: covered drains, stairs up to the Upper Mall and enterable shops, using the same tools. Then correct positions for the High Court, Hanuman Garhi and Bhotia Market from someone who knows them.
