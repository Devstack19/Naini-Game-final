# Performance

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
