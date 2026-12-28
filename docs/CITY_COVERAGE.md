# City coverage tracker

Updated 27 December 2026. World frame: about 7.0 x 8.6 km, metres around 29.37986° N, 79.46407° E.

**Tested** means an automated check covers it. **Implemented** means it is in the game and has not had its own test. Nothing is marked **Completed**: no area has final art or a phone test. "Seen" means viewed in the browser on this computer.

Drives were checked leg by leg between neighbouring places. Some outer legs ran shortly before the last cosmetic edits and were not repeated.

## Places you listed

| Place | State | Position | Evidence and gaps |
|---|---|---|---|
| Tallital, bus stand | Tested | Mapped | Story bot plays here. Eight enterable places, bus stand, boat stand, stepped footway above the stand, drains, trade signs, seen |
| Mallital, The Flats | Tested | Mapped | Story bot drives here. Seventeen enterable places in and around it, seen |
| Upper and Lower Mall Road | Tested | Mapped | Driven, seen. Ten enterable places, drains, trade signs |
| Naini Lake and shoreline | Tested | Mapped | Shoreline check |
| Thandi Sadak | Tested | Mapped | Walked end to end by the bot, 1,002 m, seen. 24 benches, two shelters, two stalls, bollards that stop cars |
| Bara Bazaar | Tested | Mapped | Driven, seen. Stepped lanes, drains, trade signs, enterable shops |
| Bhotia Market | Tested | **Approximate** | Not in OpenStreetMap. Eight stalls that sell and bargain, seen |
| Naina Devi Temple surroundings | Tested | Mapped | Original shrine model kept. Court, gate, bells, priest, flower stall and evening aarti added, seen. Shrine is not enterable |
| Snow View | Tested | Mapped | Driven, seen. Terrace with five stalls, two telescopes, and a stair from the ropeway walked by the bot |
| Ropeway | Tested | Mapped line | Both stations climbed and ridden both ways, 08:00 to 18:00, seen. Station design and tower heights are invented |
| Naina Peak | Tested | Mapped | Road drive to 350 m away, then trail. Seen |
| Tiffin Top | Implemented | Mapped | Trail only, as in reality. Seen |
| Eco Cave Gardens | Tested | Mapped | Driven. A bot walks through six caves with invented shapes |
| Nainital Zoo, Zoo Road | Tested | Mapped site | Driven, seen. Gate, ticket window, stepped path and nine enclosures with 26 moving animals, 10:00 to 17:00. Layout and species are invented. 187 m of access road is inferred |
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
| Buildings | Tested | 6,116 from real footprints. Heights and fronts estimated. 38 of them, 0.6%, can be entered |
| Forest | Implemented | Mapped woodland, several kinds of tree near the player and pictures of them further off |
| Street lights, poles, wires | Implemented | |
| Signs | Implemented | Places, schools and districts |
| Outer traffic, including a bus | Tested | Up to 5 vehicles near the player |
| Wildlife | Implemented | Langurs, kites, zoo animals |
| Map and guidance | Tested | Covers the full world |
| Stairs and covered drains | Tested in Mallital, Tallital and the Mall Road | 29 footway segments, none blocked. Drains are visual. Other districts not started |
| Road markings beyond Mall Road | Not started | |
| Shop hours | Tested | Every enterable shop and office opens and shuts by the clock, hotels stay open. Other shopfronts are modelled fronts with nothing behind the door |
| Market stalls | Tested | 21 traders with opening hours: 8 at Bhotia Market, 2 at the temple, 2 on Thandi Sadak, 2 at the ropeway, 5 at Snow View, 2 at the zoo |
| Daily routines for residents | Tested for named people | `days` in `src/missions.json` says where each is by the hour. Unnamed passers-by only walk |
| Interiors | Tested | 38 enterable places, listed below. Each has its own plan or its own stock, furnished with Blender models and lit by a picture worked out in Blender Cycles |
| Petrol pump | Tested | Pahaad Fuels on the Tallital road. The place and the brand are invented |
| Levels of detail for buildings | Implemented | Modelled windows, sills and shopfronts near the player, drawn fronts further off, trees and furniture thinned with distance |
| Unreal features: Lumen, Nanite, virtual shadow maps, World Partition, Niagara, PCG | Not started | Unavailable in this engine |

## Enterable places

Every one is used by a bot in `node tools/check.cjs shops`, `homes`, `civic` or `trade`, and was photographed. All names are invented unless the place is a public one.

| Where | Places |
|---|---|
| Mallital, Bara Bazaar and The Flats (17) | Boat House Club, Malli Model School, Capitol Cinema, Bisht Sweets, Deepak Candles, Kumaon Woollens, Lakeside Books, Hotel Deodar, Flats Medical Store, Pant General Store, Steps Cafe, police post, post office, bank, citizen service centre, visitor centre, Pahad Desk cyber cafe |
| Upper and Lower Mall (10) | Naini Crest residence, Willow Cafe, Hotel Mall Crescent, Crescent Book Depot, Mall Shawl House, Lake Curios, Mall Bakers, Naini Candle House, Lake Heritage Gallery, fire station |
| Tallital (8) | Talli Community Hospital, Stairway Bakery, Stand Dhaba, Bhowali Fruit Mart, Tallital Medicos, Station Provision Store, Shah Motor Works, Lakeview Motors |
| Homes (3) | Ayaan by the Mall, Kabir and Meera in Tallital |

## Left out or inferred
- Slopes away from roads, houses and the lake were reshaped by up to 9 m with a simulated water erosion (`game/tools/erode.py`). It also smooths repeated rows in the elevation extract. The ravines are plausible, not surveyed.
- Every shop name, keeper, price and trade sign is invented. The buildings are mapped footprints, but what they really house is not known here.
- The temple court layout, aarti time (18:00 to 19:00) and priest are representative, not a survey. So are the Thandi Sadak benches, shelters and bollards.
- One mapped house beside the lower ropeway station, near (-856, -1430), was left out because the cabins would pass through it. Other houses under the line were lowered.
- The mapped cable ends were moved about 8 m in Mallital and 4 m at Snow View so the platforms clear the lane, the road and houses.
- The snow peaks are drawn from an invented outline, placed north to north-east where they are seen in reality. They show only from high ground in clear daylight.
- Zoo and ropeway hours, prices and rules are invented. A zoo ticket lasts until closing and is not kept in the save.
- Stairs are drawn on every mapped footway in Mallital and in Tallital above the stand. The source data has no footway joining the Upper and Lower Mall, so none was added. Which of them are stepped in reality is not in the source data.
- Six short connectors, 2 to 187 m, join gaps in the source roads. They are listed under `joins` in `src/city.json`.
- About 4.5 km of road in the north-east and west was left out because it only connects outside the map.
- Roads were moved from raw elevation to reach a drivable grade: 1.6 m at the median, 24 m at the 99th percentile. Heights are not survey accurate.
- Two planters at Tallital were moved because they stood on the mapped road.

## Next district
Raj Bhavan and the golf course: gate, gardens and golf links, with the schools on the ridge. Then correct positions for the High Court, Hanuman Garhi and Bhotia Market from someone who knows them.
