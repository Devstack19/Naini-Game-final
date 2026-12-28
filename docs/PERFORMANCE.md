# Performance

## After the Blender models, 28 December 2026

**Frame rates have not been measured for this version.** The machine used has no graphics card, so Chromium drew with the processor, and the time it takes says nothing about a PC or a phone. What can be counted without a graphics card is the work each preset asks for. `node tools/cost.cjs` averages it over 42 frames, all passes included: shadows, reflections, probe and picture. Counted at commit `57f9cf7`; the houses a player builds came after it and are not in these views.

Thousands of triangles per frame, and draw calls:

| View | Low | Medium | High | Ultra | Cinematic |
|---|---|---|---|---|---|
| Naini Crest living room | 1,530 / 415 | 4,199 / 1,035 | 6,173 / 1,396 | 8,462 / 1,683 | 10,475 / 1,857 |
| Sweet shop | 1,357 / 450 | 3,811 / 1,063 | 6,142 / 1,389 | 9,170 / 1,651 | 11,205 / 1,807 |
| Hospital | 1,070 / 274 | 3,445 / 708 | 5,654 / 1,105 | 8,351 / 1,296 | 9,257 / 1,360 |
| Tallital street | 1,064 / 313 | 2,813 / 837 | 5,632 / 1,187 | 6,445 / 1,441 | 8,850 / 1,517 |
| Mallital market | 836 / 343 | 2,807 / 908 | 4,837 / 1,155 | 6,377 / 1,384 | 7,521 / 1,462 |
| View over the valley | 734 / 414 | 1,760 / 1,000 | 1,981 / 1,156 | 2,220 / 1,458 | 2,419 / 1,560 |

- Counted again on 28 December 2026 with the telephone, packs and four people, on Low, Medium and High: between 12% fewer and 11% more triangles than in the table, at most 82 more draw calls, no errors. Ultra and Cinematic were not counted again in full.
- JavaScript memory was 442 to 554 MB. Graphics memory cannot be read here.
- Textures loaded: Low 202, Medium 236, High 302, Ultra 325, Cinematic 333.
- Starting took 37 to 72 s with the processor drawing and other jobs running beside it. No failed downloads and no shader errors in any preset.
- Small goods are left out of the wide shadow maps, the reflections and the distance.
- The heaviest single frame, when several shadow maps are due at once, was 7.4 million triangles on High and 15.5 million on Cinematic. Cinematic is meant for pictures.

## Before the Blender models, on a graphics card

Measured on 27 December 2026 with the final code of the new renderer. RTX 5070 Laptop, private Chrome window, `requestAnimationFrame` over six seconds per place. Average frames per second, then the slowest 1%.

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

"Drawn at" is the internal size. Lower presets draw fewer pixels and scale up. Low sits at the display's 240 Hz limit.

The game also lowers its internal size by itself when frames take too long.

- Android 17 emulator, Low, 2400 × 1080: 50 to 60 frames per second, about 1.3 GB of memory. It uses this PC's graphics chip, so it does not predict a phone.
- JavaScript memory on the phone preset in Chrome was 544 MB. The game before the new renderer used 458 MB.
- No real phone was tested.

## Before the new renderer

Measured in the desktop app's browser pane, on the integrated AMD 740M: 23 to 38 frames per second in Tallital, 49 to 80 in eight outer places. A different chip and window, so not comparable with the table above.
