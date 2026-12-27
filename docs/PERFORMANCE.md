# Performance

## After the Blender models, 27 December 2026

**Frame rates have not been measured for this version.** The machine used has no graphics card, so Chromium drew with the processor, and the time it takes says nothing about a PC or a phone. What can be counted without a graphics card is the work each preset asks for. `node tools/cost.cjs` averages it over 42 frames, all passes included: shadows, reflections, probe and picture.

Thousands of triangles per frame, and draw calls:

| View | Low | Medium | High | Ultra | Cinematic |
|---|---|---|---|---|---|
| Naini Crest living room | 1,499 / 432 | 3,914 / 1,027 | 6,139 / 1,402 | 7,869 / 1,715 | 9,455 / 1,829 |
| Sweet shop | 1,353 / 435 | 3,813 / 1,098 | 6,272 / 1,332 | 8,336 / 1,581 | 11,264 / 1,776 |
| Hospital | 1,097 / 281 | 3,424 / 720 | 5,910 / 1,114 | 8,479 / 1,300 | 9,112 / 1,338 |
| Tallital street | 989 / 313 | 2,901 / 834 | 4,460 / 1,156 | 6,518 / 1,478 | 7,912 / 1,550 |
| Mallital market | 838 / 349 | 3,037 / 955 | 4,630 / 1,128 | 6,621 / 1,408 | 7,852 / 1,459 |
| View over the valley | 727 / 415 | 1,738 / 999 | 1,966 / 1,147 | 2,199 / 1,448 | 2,420 / 1,556 |

- JavaScript memory was 415 to 532 MB. Graphics memory cannot be read here.
- Textures loaded: Low 202, Medium 236, High 306, Ultra 326, Cinematic 335.
- Starting took 54 to 95 s with the processor drawing and other jobs running beside it. No failed downloads and no shader errors in any preset.
- Small goods are left out of the wide shadow maps, the reflections and the distance.
- The heaviest single frame, when several shadow maps are due at once, was 7.3 million triangles on High and 16.1 million on Cinematic. Cinematic is meant for pictures.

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
