# Asset inventory

Written by `node tools/inventory.mjs` from the files themselves. Every piece below is original work, modelled by the Blender Python in `tools/blender/`, kept as an editable `.blend` and exported to the GLB the game loads. Sizes are width × height × depth in metres. "Used in" lists the source files that name the piece; a dash means it is built but not placed yet.

**403 models, 2,595,753 triangles.** Built but not placed: bed_double_b, bedside, curtain_drawn, table_desk, tray_steel, bench_steel, sack_jute, suitcase, blind_roller, bolster, panel_relief.

## Homes, hotel and shared furniture

Source `tools/blender/props_home.py` and `blender/props-home.blend`, runtime `props-home.glb` (2565 kB, 120 pieces, 181,678 triangles).

| Piece | Size (m) | Triangles | Used in |
|---|---|---|---|
| armchair | 0.89 × 0.89 × 0.90 | 2,948 | civic.js, goods.js, offices.js |
| basin | 0.52 × 0.98 × 0.46 | 1,388 | civic.js, homes.js, plots.js, site.js |
| batten | 1.20 × 0.06 × 0.05 | 372 | civic.js, goods.js, homes.js, interiors.js |
| bed_double | 1.89 × 1.11 × 2.07 | 9,984 | site.js |
| bed_double_b | 1.90 × 1.11 × 2.14 | 10,108 | – |
| bed_single | 1.29 × 1.11 × 2.11 | 8,696 | homes.js |
| bed_single_b | 1.20 × 1.11 × 2.12 | 9,272 | homes.js |
| bed_single_c | 1.20 × 1.11 × 2.11 | 9,260 | homes.js |
| bedside | 0.46 × 0.57 × 0.46 | 1,288 | – |
| board_veg | 0.28 × 0.06 × 0.20 | 1,192 | homes.js, residence.js |
| book_stack | 0.19 × 0.10 × 0.25 | 224 | civic.js, goods.js, interiors.js, offices.js |
| bookcase | 1.51 × 2.00 × 0.32 | 876 | interiors.js |
| books | 0.45 × 0.25 × 0.15 | 928 | civic.js, dealings.js, goods.js, homes.js, interiors.js |
| bucket | 0.40 × 0.37 × 0.33 | 892 | goods.js, homes.js, offices.js |
| bulkhead | 0.26 × 0.06 × 0.26 | 448 | homes.js |
| bun | 0.08 × 0.07 × 0.08 | 224 | bag.js, game.js, goods.js, interiors.js |
| cabinet_low | 1.42 × 0.65 × 0.48 | 1,764 | holding.js, homes.js, plots.js, site.js |
| cake | 0.06 × 0.07 × 0.11 | 340 | daily.js, interiors.js |
| cake_b | 0.07 × 0.06 × 0.11 | 564 | interiors.js |
| cakewhole | 0.30 × 0.12 × 0.30 | 1,616 | goods.js, interiors.js |
| camera | 0.14 × 0.10 × 0.12 | 660 | bag.js, encounters.js, game.js, homes.js, main.js, phone.js |
| canister | 0.13 × 0.21 × 0.13 | 496 | civic.js, homes.js, interiors.js, residence.js |
| case_glass | 1.10 × 0.40 × 0.46 | 584 | interiors.js |
| chair_cafe | 0.43 × 0.94 × 0.47 | 1,574 | interiors.js, offices.js |
| chair_wood | 0.47 × 0.94 × 0.47 | 1,840 | bag.js, civic.js, goods.js, homes.js, interiors.js, offices.js, site.js |
| clock | 0.30 × 0.30 × 0.04 | 880 | civic.js, goods.js, handset.js, interiors.js, main.js, offices.js, phone.js |
| clock_hour | 0.01 × 0.07 × 0.00 | 12 | main.js |
| clock_minute | 0.01 × 0.11 × 0.00 | 12 | main.js |
| coat | 0.57 × 0.83 × 0.11 | 1,536 | bag.js, homes.js, interiors.js |
| commode | 0.42 × 0.83 × 0.63 | 1,712 | homes.js, plots.js, site.js |
| cooker | 0.36 × 0.18 × 0.23 | 948 | goods.js, homes.js |
| cup | 0.15 × 0.07 × 0.15 | 964 | bag.js, goods.js, hands.js, interiors.js, offices.js, gfx/acts.js |
| curtain_bunch | 0.36 × 2.00 × 0.11 | 2,700 | homes.js |
| curtain_drawn | 1.02 × 2.05 × 0.09 | 3,756 | – |
| curtain_tied | 0.64 × 2.05 × 0.11 | 2,744 | homes.js, site.js |
| curtain_ward | 2.22 × 1.70 × 0.09 | 4,404 | civic.js |
| cushion | 0.43 × 0.18 × 0.43 | 684 | homes.js, interiors.js |
| cylinder_gas | 0.34 × 0.70 × 0.32 | 1,104 | homes.js, plots.js, site.js |
| desk_office | 1.40 × 0.75 × 0.68 | 1,620 | civic.js, offices.js |
| dishrack | 0.43 × 0.21 × 0.21 | 1,600 | homes.js, interiors.js |
| divan | 1.95 × 0.78 × 0.79 | 3,056 | holding.js, homes.js, plots.js, site.js |
| drawers_base | 0.55 × 0.80 × 0.58 | 536 | homes.js, interiors.js |
| espresso | 0.77 × 0.47 × 0.63 | 3,076 | interiors.js |
| fan | 1.18 × 0.38 × 1.03 | 1,160 | civic.js, goods.js, homes.js, offices.js |
| fan_blades | 1.18 × 0.03 × 1.03 | 456 | main.js |
| fan_head | 0.21 × 0.38 × 0.21 | 704 | main.js |
| finial | 0.05 × 0.05 × 0.10 | 304 | homes.js |
| fridge | 0.56 × 1.38 × 0.62 | 1,276 | goods.js |
| geyser | 0.33 × 0.67 × 0.34 | 416 | homes.js |
| glass_tea | 0.06 × 0.09 × 0.07 | 320 | interiors.js |
| grinder | 0.19 × 0.46 × 0.27 | 654 | interiors.js |
| guitar | 0.38 × 1.01 × 0.24 | 1,896 | homes.js |
| helmet | 0.27 × 0.26 × 0.32 | 694 | bag.js, daily.js, homes.js, kitbag.js, gfx/gear.js |
| hob | 0.62 × 0.11 × 0.39 | 2,848 | goods.js, homes.js |
| jar | 0.10 × 0.16 × 0.10 | 756 | civic.js, goods.js, homes.js, interiors.js, script.js |
| kadhai | 0.54 × 0.13 × 0.48 | 680 | goods.js, homes.js |
| kettle | 0.26 × 0.23 × 0.20 | 592 | goods.js, homes.js, interiors.js, residence.js |
| lamp_floor | 0.39 × 1.58 × 0.39 | 1,008 | goods.js, homes.js |
| lamp_table | 0.30 × 0.40 × 0.30 | 1,104 | goods.js, offices.js |
| loaf | 0.24 × 0.08 × 0.12 | 756 | bag.js, goods.js |
| menu | 0.12 × 0.16 × 0.11 | 90 | front.js, goods.js, interiors.js, main.js, pahad.js, studio.js |
| mirror | 0.44 × 0.59 × 0.02 | 444 | civic.js, goods.js, homes.js, site.js |
| money_plant | 0.22 × 0.47 × 0.22 | 1,672 | homes.js, interiors.js |
| newspaper | 0.31 × 0.01 × 0.40 | 134 | bag.js, civic.js, goods.js, homes.js, interiors.js, offices.js, site.js |
| pan_tea | 0.35 × 0.11 × 0.20 | 562 | goods.js, homes.js, residence.js |
| pendant | 0.34 × 0.72 × 0.34 | 900 | homes.js, interiors.js, site.js |
| picture | 0.85 × 0.65 × 0.03 | 764 | bag.js, desk.js, gram.js, interiors.js, pahad.js, studio.js |
| plant_palm | 1.04 × 0.97 × 1.10 | 5,072 | civic.js, interiors.js, offices.js |
| plant_rubber | 0.40 × 1.08 × 0.42 | 1,124 | civic.js, homes.js, interiors.js, offices.js, residence.js |
| plant_small | 0.44 × 0.21 × 0.43 | 1,032 | civic.js, offices.js |
| plate | 0.21 × 0.02 × 0.21 | 448 | goods.js, interiors.js, residence.js, gfx/acts.js |
| print_0 | 1.00 × 1.00 × 0.00 | 2 | homes.js, interiors.js |
| print_1 | 1.00 × 1.00 × 0.00 | 2 | homes.js, interiors.js |
| print_10 | 1.00 × 1.00 × 0.00 | 2 | homes.js, interiors.js |
| print_11 | 1.00 × 1.00 × 0.00 | 2 | homes.js, interiors.js |
| print_12 | 1.00 × 1.00 × 0.00 | 2 | homes.js, interiors.js |
| print_13 | 1.00 × 1.00 × 0.00 | 2 | homes.js, interiors.js |
| print_14 | 1.00 × 1.00 × 0.00 | 2 | homes.js, interiors.js |
| print_15 | 1.00 × 1.00 × 0.00 | 2 | homes.js, interiors.js |
| print_2 | 1.00 × 1.00 × 0.00 | 2 | homes.js, interiors.js |
| print_3 | 1.00 × 1.00 × 0.00 | 2 | bag.js, homes.js, interiors.js |
| print_4 | 1.00 × 1.00 × 0.00 | 2 | homes.js, interiors.js |
| print_5 | 1.00 × 1.00 × 0.00 | 2 | homes.js, interiors.js, offices.js |
| print_6 | 1.00 × 1.00 × 0.00 | 2 | homes.js, interiors.js |
| print_7 | 1.00 × 1.00 × 0.00 | 2 | bag.js, homes.js, interiors.js |
| print_8 | 1.00 × 1.00 × 0.00 | 2 | homes.js, interiors.js |
| print_9 | 1.00 × 1.00 × 0.00 | 2 | homes.js, interiors.js |
| radio | 0.33 × 0.36 × 0.11 | 532 | bag.js, commerce.js, homes.js, interiors.js, settings.js, site.js |
| rail_tools | 1.00 × 0.33 × 0.07 | 1,140 | homes.js |
| rod | 1.00 × 0.02 × 0.02 | 36 | civic.js, goods.js, homes.js, site.js |
| rug_a | 1.35 × 0.01 × 2.04 | 6,968 | goods.js, homes.js, site.js |
| rug_b | 1.35 × 0.01 × 2.04 | 6,968 | homes.js, offices.js, site.js |
| rug_c | 1.50 × 0.01 × 0.69 | 7,048 | homes.js |
| sandwich | 0.12 × 0.04 × 0.11 | 200 | bag.js, game.js, interiors.js, gfx/meal.js |
| sauce | 0.06 × 0.17 × 0.06 | 286 | goods.js |
| shower | 0.24 × 1.07 × 0.34 | 716 | daily.js, homes.js, main.js |
| sink | 0.50 × 0.25 × 0.42 | 1,032 | civic.js, homes.js, interiors.js |
| slippers | 0.25 × 0.05 × 0.29 | 648 | bag.js, homes.js, interiors.js |
| sofa_two | 1.61 × 0.89 × 0.90 | 4,104 | goods.js |
| speaker | 0.30 × 0.54 × 0.28 | 724 | calls.js, game.js, homes.js, phone.js |
| switches | 0.15 × 0.09 × 0.02 | 732 | civic.js, goods.js, homes.js, interiors.js, offices.js |
| table_desk | 1.20 × 0.75 × 0.57 | 1,256 | – |
| table_low | 0.52 × 0.41 × 0.92 | 1,054 | civic.js, goods.js, homes.js, offices.js, plots.js, site.js |
| table_round | 0.84 × 0.74 × 0.84 | 1,168 | homes.js, interiors.js, residence.js |
| thali | 0.28 × 0.02 × 0.28 | 432 | bag.js, goods.js, homes.js |
| toiletries | 0.23 × 0.17 × 0.07 | 524 | civic.js, homes.js, interiors.js, residence.js |
| toolbox | 0.47 × 0.29 × 0.22 | 492 | homes.js, interiors.js |
| towel | 0.62 × 0.59 × 0.08 | 2,172 | bag.js, homes.js |
| tripod | 0.55 × 1.24 × 0.56 | 1,364 | homes.js |
| trunk | 1.05 × 0.47 × 0.50 | 2,156 | goods.js, homes.js, site.js |
| tumbler | 0.07 × 0.10 × 0.07 | 264 | bag.js, civic.js, interiors.js, residence.js |
| tv_flat | 0.96 × 0.64 × 0.20 | 336 | homes.js |
| tv_old | 0.70 × 0.50 × 0.43 | 1,228 | homes.js |
| tyre | 0.65 × 0.18 × 0.65 | 1,936 | homes.js, interiors.js, offices.js |
| umbrella | 0.12 × 0.86 × 0.09 | 300 | bag.js, chatter.js, civic.js, interiors.js, kitbag.js, lore.js |
| unit_base | 0.55 × 0.81 × 0.58 | 648 | civic.js, holding.js, homes.js, interiors.js, plots.js, site.js |
| vase | 0.12 × 0.26 × 0.13 | 1,878 | civic.js, homes.js, interiors.js, residence.js |
| wardrobe | 1.27 × 2.27 × 0.63 | 3,688 | game.js, holding.js, homes.js, plots.js, site.js |
| wheel_steel | 0.65 × 0.18 × 0.65 | 2,680 | interiors.js |
| worktop | 1.00 × 0.04 × 0.62 | 188 | civic.js, homes.js, interiors.js |

## Shops and food

Source `tools/blender/props_shop.py` and `blender/props-shop.blend`, runtime `props-shop.glb` (3032 kB, 88 pieces, 182,136 triangles).

| Piece | Size (m) | Triangles | Used in |
|---|---|---|---|
| bags_paper | 0.21 × 0.03 × 0.28 | 264 | goods.js |
| ball_yarn | 0.11 × 0.11 × 0.11 | 1,632 | bag.js, goods.js |
| bananas | 0.19 × 0.32 × 0.20 | 1,584 | goods.js |
| basket | 0.51 × 0.17 × 0.50 | 1,236 | goods.js, script.js |
| battery | 0.25 × 0.21 × 0.18 | 890 | apps.js, bag.js, cell.js, dealings.js, game.js, handset.js, interiors.js, main.js, motoring.js |
| bell_brass | 0.07 × 0.10 × 0.07 | 544 | civic.js, goods.js, interiors.js, offices.js |
| boat_model | 0.20 × 0.20 × 0.06 | 1,072 | bag.js, goods.js, offices.js |
| bottle_oil | 0.08 × 0.26 × 0.08 | 356 | goods.js |
| bottle_squash | 0.07 × 0.27 × 0.08 | 356 | cinema.js, goods.js |
| bottle_syrup | 0.06 × 0.15 × 0.06 | 356 | civic.js, goods.js, interiors.js |
| bottle_water | 0.07 × 0.25 × 0.07 | 356 | cinema.js, goods.js, offices.js |
| bowl_gulab | 0.31 × 0.09 × 0.31 | 3,900 | goods.js |
| bowl_rasgulla | 0.31 × 0.09 × 0.31 | 3,612 | goods.js |
| box_walnut | 0.16 × 0.07 × 0.11 | 396 | bag.js, goods.js |
| candle_cone | 0.09 × 0.12 × 0.09 | 1,960 | bag.js, goods.js |
| candle_floats | 0.23 × 0.05 × 0.23 | 1,724 | bag.js, goods.js |
| candle_jar | 0.10 × 0.09 × 0.10 | 328 | bag.js, goods.js, homes.js |
| candle_pillar | 0.08 × 0.15 × 0.08 | 368 | goods.js |
| candle_swirl | 0.07 × 0.15 × 0.07 | 256 | bag.js, goods.js |
| candle_tapers | 0.11 × 0.25 × 0.02 | 346 | bag.js, goods.js |
| cap_wool | 0.20 × 0.21 × 0.20 | 840 | bag.js, goods.js |
| cauliflower | 0.15 × 0.15 × 0.15 | 1,380 | goods.js |
| compressor | 0.40 × 0.76 × 0.93 | 1,584 | interiors.js |
| computer | 0.50 × 0.41 × 0.34 | 3,488 | civic.js, goods.js, interiors.js, offices.js, residence.js |
| counter_stone | 1.00 × 0.03 × 0.68 | 188 | cinema.js, goods.js |
| counter_sweet | 1.20 × 1.33 × 0.66 | 1,376 | goods.js |
| counter_top | 1.00 × 0.04 × 0.66 | 188 | goods.js, interiors.js |
| counter_unit | 0.60 × 0.99 × 0.52 | 672 | cinema.js, goods.js, interiors.js, site.js |
| crate_apple | 0.50 × 0.19 × 0.36 | 6,800 | goods.js |
| crate_mango | 0.50 × 0.20 × 0.36 | 3,752 | goods.js |
| crate_orange | 0.50 × 0.19 × 0.36 | 7,112 | goods.js |
| crate_peach | 0.50 × 0.18 × 0.36 | 6,332 | goods.js |
| crate_plum | 0.50 × 0.16 × 0.36 | 8,186 | goods.js |
| crate_tomato | 0.50 × 0.18 × 0.36 | 6,800 | bag.js, goods.js |
| display_bench | 0.60 × 0.85 × 0.54 | 260 | goods.js |
| dolls | 0.17 × 0.10 × 0.07 | 1,188 | goods.js |
| drum_oil | 0.58 × 1.29 × 0.59 | 1,374 | interiors.js |
| globe_snow | 0.09 × 0.08 × 0.09 | 694 | bag.js, goods.js |
| jack_trolley | 0.26 × 0.78 × 0.94 | 1,000 | interiors.js, offices.js |
| jar_namkeen | 0.17 × 0.28 × 0.17 | 828 | goods.js |
| keyrings | 0.30 × 0.34 × 0.12 | 3,336 | bag.js, goods.js, offices.js |
| oil_can | 0.16 × 0.25 × 0.09 | 362 | interiors.js |
| pack_biscuit | 0.18 × 0.07 × 0.07 | 114 | goods.js, main.js, gfx/gear.js, gfx/meal.js |
| pack_incense | 0.09 × 0.24 × 0.03 | 144 | goods.js, main.js, gfx/gear.js |
| pack_medicine | 0.13 × 0.12 × 0.07 | 192 | bag.js, goods.js, interiors.js, main.js, gfx/gear.js |
| pack_soap | 0.10 × 0.12 × 0.07 | 144 | bag.js, goods.js, main.js, gfx/gear.js |
| pack_tea | 0.10 × 0.15 × 0.06 | 48 | goods.js, homes.js, main.js, gfx/gear.js |
| photo_0 | 0.17 × 0.17 × 0.10 | 554 | goods.js, homes.js |
| photo_1 | 0.17 × 0.17 × 0.10 | 554 | goods.js, homes.js |
| photo_10 | 0.17 × 0.17 × 0.10 | 554 | goods.js, homes.js |
| photo_11 | 0.17 × 0.17 × 0.10 | 554 | goods.js |
| photo_2 | 0.17 × 0.17 × 0.10 | 554 | bag.js, goods.js, offices.js |
| pouch_masala | 0.11 × 0.16 × 0.06 | 302 | bag.js, goods.js, homes.js |
| pouch_namkeen | 0.14 × 0.20 × 0.06 | 302 | goods.js |
| printer_bill | 0.14 × 0.22 × 0.18 | 348 | goods.js, interiors.js, offices.js |
| rack_bay | 1.00 × 2.16 × 0.36 | 784 | goods.js |
| sack_chilli | 0.46 × 0.67 × 0.46 | 2,546 | goods.js |
| sack_dal | 0.46 × 0.67 × 0.46 | 1,870 | goods.js |
| sack_rajma | 0.46 × 0.67 × 0.46 | 1,870 | bag.js, goods.js |
| sack_rice | 0.47 × 0.67 × 0.46 | 1,870 | goods.js |
| samosa | 0.07 × 0.05 × 0.07 | 114 | bag.js, game.js, goods.js, gfx/meal.js |
| scale | 0.30 × 0.11 × 0.32 | 864 | goods.js |
| shawl_fold | 0.30 × 0.03 × 0.31 | 520 | bag.js, goods.js, offices.js |
| shelf_bay | 1.00 × 2.33 × 0.44 | 2,176 | goods.js, site.js |
| sweater_fold | 0.32 × 0.08 × 0.26 | 676 | bag.js, goods.js |
| sweater_hang | 0.61 × 0.72 × 0.13 | 1,468 | goods.js |
| sweetbox | 0.22 × 0.06 × 0.16 | 104 | commerce.js, goods.js |
| sweetbox_b | 0.22 × 0.05 × 0.16 | 92 | goods.js |
| sweetbox_stack | 0.23 × 0.29 × 0.16 | 484 | goods.js |
| till | 0.38 × 0.30 × 0.37 | 2,780 | cinema.js, dealings.js, goods.js, interiors.js, offices.js |
| tin_ghee | 0.12 × 0.17 × 0.12 | 396 | goods.js, homes.js |
| tongs | 0.04 × 0.01 × 0.23 | 280 | goods.js |
| tools_wall | 1.24 × 0.72 × 0.05 | 5,044 | interiors.js |
| tray_bal | 0.34 × 0.06 × 0.30 | 22,068 | goods.js |
| tray_barfi | 0.34 × 0.05 × 0.30 | 10,044 | goods.js |
| tray_bun | 0.40 × 0.07 × 0.30 | 1,932 | goods.js |
| tray_choco | 0.34 × 0.05 × 0.30 | 7,356 | goods.js |
| tray_jalebi | 0.34 × 0.05 × 0.30 | 4,420 | goods.js |
| tray_kachori | 0.38 × 0.06 × 0.32 | 3,308 | goods.js |
| tray_katli | 0.34 × 0.03 × 0.30 | 2,832 | goods.js |
| tray_laddu | 0.34 × 0.15 × 0.30 | 5,956 | goods.js |
| tray_pastry | 0.40 × 0.09 × 0.30 | 3,500 | goods.js |
| tray_peda | 0.34 × 0.04 × 0.30 | 6,360 | goods.js |
| tray_samosa | 0.38 × 0.13 × 0.32 | 2,226 | goods.js |
| tray_singori | 0.34 × 0.04 × 0.30 | 3,084 | goods.js |
| tray_steel | 0.34 × 0.03 × 0.30 | 60 | – |
| vase_paint | 0.09 × 0.15 × 0.09 | 624 | bag.js, goods.js |
| vice | 0.20 × 0.16 × 0.29 | 788 | interiors.js |

## Hospital, school, cinema and offices

Source `tools/blender/props_civic.py` and `blender/props-civic.blend`, runtime `props-civic.glb` (944 kB, 40 pieces, 65,088 triangles).

| Piece | Size (m) | Triangles | Used in |
|---|---|---|---|
| bag_duffel | 0.60 × 0.37 × 0.34 | 1,216 | bag.js, homes.js |
| bed_hospital | 0.97 × 1.06 × 2.03 | 7,250 | civic.js |
| bell_school | 0.39 × 0.38 × 0.10 | 640 | civic.js, offices.js |
| bench_steel | 1.80 × 0.86 × 0.59 | 530 | – |
| bench_wait | 1.76 × 0.84 × 0.53 | 3,568 | cinema.js, civic.js, offices.js, site.js |
| bin_pedal | 0.30 × 0.48 × 0.33 | 444 | civic.js |
| blackboard | 3.53 × 1.36 × 0.12 | 4,100 | civic.js |
| burner | 0.21 × 0.13 × 0.09 | 412 | civic.js |
| cabinet_glass | 1.16 × 2.09 × 0.47 | 2,132 | civic.js |
| cabinet_med | 0.82 × 2.02 × 0.42 | 5,392 | civic.js |
| chair_doctor | 0.63 × 1.05 × 0.59 | 2,256 | civic.js, offices.js |
| cooler_water | 0.44 × 1.32 × 0.40 | 1,468 | civic.js, offices.js |
| couch_exam | 0.62 × 0.81 × 2.27 | 2,508 | civic.js |
| counter_ward | 1.20 × 1.11 × 0.73 | 1,140 | civic.js |
| desk_school | 1.24 × 0.71 × 0.92 | 1,660 | civic.js |
| desk_teacher | 1.20 × 0.74 × 0.62 | 1,424 | civic.js, offices.js |
| drip_stand | 0.51 × 1.95 × 0.51 | 1,438 | civic.js |
| extinguisher | 0.18 × 0.53 × 0.17 | 638 | civic.js, offices.js |
| files_box | 0.49 × 0.30 × 0.25 | 680 | bag.js, civic.js, offices.js |
| flasks | 0.41 × 0.14 × 0.13 | 1,288 | civic.js |
| globe_school | 0.28 × 0.40 × 0.26 | 1,618 | civic.js, offices.js |
| lab_bench | 1.15 × 0.97 × 0.80 | 1,732 | civic.js |
| locker_bed | 0.46 × 0.80 × 0.47 | 1,176 | civic.js |
| microscope | 0.12 × 0.35 × 0.17 | 1,052 | civic.js, offices.js |
| monitor_ward | 0.34 × 0.26 × 0.26 | 1,074 | civic.js |
| phone_desk | 0.18 × 0.10 × 0.20 | 904 | civic.js, main.js, offices.js, gfx/people.js |
| rack_tubes | 0.24 × 0.11 × 0.05 | 1,128 | civic.js |
| sack_jute | 0.46 × 0.67 × 0.46 | 448 | – |
| sanitizer | 0.07 × 0.19 × 0.08 | 230 | civic.js |
| satchel_a | 0.32 × 0.39 × 0.22 | 1,192 | civic.js |
| satchel_b | 0.32 × 0.39 × 0.22 | 1,192 | civic.js, homes.js |
| satchel_c | 0.32 × 0.39 × 0.22 | 1,192 | civic.js |
| satchel_d | 0.32 × 0.39 × 0.22 | 1,192 | civic.js |
| seat_cinema | 0.60 × 1.05 × 0.60 | 1,584 | cinema.js |
| stool_lab | 0.32 × 0.60 × 0.32 | 592 | civic.js |
| suitcase | 0.42 × 0.84 × 0.24 | 1,096 | – |
| trolley_ward | 0.71 × 0.99 × 0.48 | 2,270 | civic.js |
| trophy | 0.19 × 0.29 × 0.12 | 600 | civic.js, offices.js |
| trophy_b | 0.19 × 0.22 × 0.12 | 600 | bag.js, civic.js, offices.js |
| wheelchair | 0.66 × 1.00 × 0.93 | 4,032 | civic.js |

## Naini Crest residence and Hotel Mall Crescent

Source `tools/blender/props_lux.py` and `blender/props-lux.blend`, runtime `props-lux.glb` (3103 kB, 71 pieces, 249,182 triangles).

| Piece | Size (m) | Triangles | Used in |
|---|---|---|---|
| ac_ceiling | 1.20 × 0.02 × 0.34 | 660 | residence.js |
| ac_split | 0.96 × 0.30 × 0.21 | 528 | interiors.js, offices.js, residence.js |
| art_aipan | 0.99 × 1.42 × 0.05 | 1,064 | interiors.js, residence.js |
| art_ridges | 0.99 × 1.42 × 0.05 | 1,064 | interiors.js, residence.js |
| bed_lux | 2.26 × 1.18 × 2.35 | 29,312 | interiors.js, residence.js |
| bench_bed | 1.53 × 0.46 × 0.51 | 5,712 | offices.js, residence.js |
| blind_roller | 1.00 × 0.79 × 0.06 | 248 | – |
| bolster | 0.64 × 0.20 × 0.20 | 384 | – |
| book_lux | 0.31 × 0.09 × 0.24 | 528 | bag.js, interiors.js, residence.js |
| chair_boucle | 0.93 × 0.75 × 0.90 | 2,504 | interiors.js, residence.js |
| chair_dining | 0.55 × 0.79 × 0.57 | 4,244 | residence.js |
| chair_wing | 0.83 × 1.16 × 0.90 | 21,920 | interiors.js, residence.js |
| commode_lux | 0.50 × 1.24 × 0.59 | 908 | interiors.js, residence.js |
| console_tv | 2.80 × 0.23 × 0.40 | 740 | interiors.js, residence.js |
| cove_blob | 6.00 × 0.16 × 5.00 | 2,020 | residence.js |
| cove_oval | 3.60 × 0.16 × 3.60 | 1,684 | interiors.js, residence.js |
| cove_rect | 4.40 × 0.16 × 4.20 | 1,096 | residence.js |
| curtain_lux | 1.02 × 2.57 × 0.10 | 3,316 | residence.js |
| curtain_sheer | 1.02 × 2.55 × 0.06 | 1,760 | residence.js |
| cushion_a | 0.49 × 0.17 × 0.47 | 924 | interiors.js, residence.js |
| cushion_b | 0.44 × 0.16 × 0.42 | 484 | interiors.js, residence.js |
| door_lux | 0.92 × 2.15 × 0.10 | 3,836 | residence.js |
| door_lux_wide | 1.00 × 2.15 × 0.11 | 284 | residence.js |
| downlight | 0.10 × 0.01 × 0.10 | 328 | interiors.js, offices.js, residence.js |
| dresser_lux | 1.30 × 1.73 × 0.44 | 1,316 | residence.js |
| fan_lux_blades | 1.15 × 0.04 × 1.09 | 768 | main.js |
| fan_lux_head | 0.18 × 0.33 × 0.18 | 652 | main.js |
| fridge_lux | 0.92 × 1.84 × 0.76 | 736 | residence.js |
| hob_lux | 0.76 × 0.05 × 0.50 | 2,332 | residence.js |
| hood_lux | 0.90 × 0.07 × 0.42 | 408 | residence.js |
| kitchen_base | 0.60 × 0.85 × 0.58 | 264 | residence.js |
| kitchen_door | 0.60 × 0.85 × 0.58 | 144 | residence.js |
| kitchen_glass | 0.60 × 0.90 × 0.36 | 2,512 | residence.js |
| kitchen_tall | 0.60 × 2.48 × 0.62 | 228 | residence.js |
| kitchen_wall | 0.60 × 0.91 × 0.34 | 132 | residence.js |
| lamp_line | 1.57 × 1.01 × 0.15 | 2,972 | residence.js |
| lamp_table_lux | 0.26 × 0.42 × 0.26 | 744 | interiors.js, residence.js |
| light_picture | 0.50 × 0.02 × 0.07 | 228 | interiors.js, offices.js, residence.js |
| light_wall | 0.05 × 0.62 × 0.07 | 764 | interiors.js, residence.js |
| mirror_lux | 0.81 × 0.91 × 0.03 | 468 | interiors.js, residence.js |
| night_lux | 0.58 × 0.47 × 0.44 | 524 | interiors.js, residence.js |
| panel_linen | 1.00 × 2.62 × 0.06 | 1,668 | interiors.js, residence.js |
| panel_onyx | 1.00 × 2.50 × 0.08 | 576 | interiors.js, residence.js |
| panel_relief | 1.22 × 1.92 × 0.06 | 552 | – |
| panel_walnut | 1.00 × 2.62 × 0.04 | 2,172 | interiors.js, residence.js |
| pendant_three | 0.45 × 1.36 × 0.35 | 2,148 | residence.js |
| plant_olive | 0.83 × 1.80 × 0.91 | 6,536 | interiors.js, offices.js, residence.js |
| pot_herbs | 0.34 × 0.15 × 0.35 | 1,104 | residence.js |
| pouf | 0.62 × 0.43 × 0.62 | 2,160 | residence.js |
| rug_maze | 3.60 × 0.01 × 2.60 | 92 | interiors.js, residence.js |
| rug_plain | 3.00 × 0.01 × 2.20 | 212 | interiors.js, residence.js |
| screen_grid | 1.80 × 2.55 × 0.24 | 4,140 | residence.js |
| sculpture_ring | 0.41 × 0.45 × 0.16 | 1,936 | offices.js, residence.js |
| shelf_lux | 0.95 × 2.40 × 0.32 | 4,512 | residence.js |
| shower_lux | 0.97 × 2.19 × 0.98 | 1,408 | interiors.js, residence.js |
| sink_lux | 0.70 × 0.40 × 0.48 | 386 | residence.js |
| sofa_low | 3.06 × 0.89 × 1.04 | 27,648 | offices.js, residence.js |
| sofa_lux | 2.72 × 0.86 × 1.04 | 25,608 | interiors.js, residence.js |
| swing_lux | 1.95 × 2.35 × 0.90 | 35,708 | main.js |
| table_dining | 2.30 × 0.76 × 1.05 | 1,320 | residence.js |
| table_marble | 1.53 × 0.41 × 0.83 | 2,116 | interiors.js, residence.js |
| throw_sofa | 0.64 × 0.46 × 0.75 | 3,344 | residence.js |
| top_stone | 1.00 × 0.03 × 0.64 | 108 | residence.js |
| towels_rail | 0.60 × 0.55 × 0.09 | 1,800 | interiors.js, residence.js |
| tray_brass | 0.36 × 0.13 × 0.36 | 1,052 | interiors.js, residence.js |
| tv_lux | 1.66 × 0.95 × 0.04 | 240 | interiors.js, residence.js |
| vanity_lux | 1.20 × 0.67 × 0.50 | 1,680 | interiors.js, residence.js |
| vase_pampas | 0.31 × 1.19 × 0.39 | 1,336 | interiors.js, residence.js |
| wall_petals | 1.00 × 1.07 × 0.06 | 6,944 | residence.js |
| wall_tv | 3.34 × 2.61 × 0.08 | 2,208 | residence.js |
| wardrobe_lux | 1.80 × 2.55 × 0.63 | 7,728 | interiors.js, residence.js |

## House fronts, shore, market and boats

Source `tools/blender/props_town.py` and `blender/props-town.blend`, runtime `props-town.glb` (3545 kB, 68 pieces, 197,980 triangles).

| Piece | Size (m) | Triangles | Used in |
|---|---|---|---|
| ac_unit | 0.90 × 1.47 × 0.40 | 1,124 | gfx/facades.js |
| awning | 2.60 × 0.86 × 1.50 | 944 | gfx/facades.js |
| balcony_iron | 2.70 × 1.34 × 0.96 | 1,072 | gfx/facades.js |
| balcony_iron_far | 2.70 × 1.13 × 0.96 | 168 | gfx/facades.js |
| balcony_wood | 2.95 × 2.88 × 1.13 | 2,688 | gfx/facades.js |
| balcony_wood_far | 2.95 × 2.71 × 1.13 | 192 | gfx/facades.js |
| bench_park | 1.80 × 0.91 × 0.60 | 1,036 | estate.js, lakefront.js, landmarks.js |
| bench_park_far | 1.80 × 0.88 × 0.54 | 72 | estate.js, lakefront.js, landmarks.js |
| bin_street | 0.58 × 0.90 × 0.45 | 366 | lakefront.js |
| boat_row | 1.65 × 1.04 × 4.33 | 8,008 | main.js, outings.js |
| boat_row_far | 1.65 × 0.97 × 4.29 | 512 | main.js, outings.js |
| dish_tv | 0.60 × 0.72 × 0.64 | 360 | gfx/facades.js |
| door_steel | 1.80 × 2.80 × 0.75 | 472 | gfx/facades.js |
| door_wood | 1.90 × 2.86 × 0.77 | 1,124 | gfx/facades.js |
| front_cloth | 2.60 × 2.40 × 0.51 | 7,752 | gfx/facades.js |
| front_fruit | 2.60 × 2.42 × 0.88 | 8,688 | gfx/facades.js |
| front_kirana | 2.60 × 2.40 × 0.56 | 5,696 | gfx/facades.js |
| front_shut | 2.60 × 2.40 × 0.25 | 3,674 | gfx/facades.js |
| front_sweet | 2.60 × 2.40 × 0.60 | 9,016 | gfx/facades.js |
| lamp_lake | 0.66 × 4.57 × 0.45 | 1,104 | lakefront.js, main.js |
| lamp_lake_far | 0.39 × 4.57 × 0.45 | 66 | lakefront.js, main.js |
| laundry | 2.40 × 0.97 × 0.08 | 1,572 | gfx/facades.js |
| oar | 2.88 × 0.17 × 0.08 | 416 | outings.js |
| pier_post | 0.23 × 3.09 × 0.24 | 488 | outings.js |
| pier_post_far | 0.16 × 3.10 × 0.18 | 24 | outings.js |
| pipe_rain | 0.13 × 3.14 × 0.17 | 208 | gfx/facades.js |
| pots_row | 2.07 × 0.48 × 0.47 | 3,240 | gfx/facades.js |
| rail_lake | 3.09 × 1.27 × 0.17 | 1,004 | main.js |
| rail_lake_far | 3.04 × 1.20 × 0.09 | 96 | main.js |
| stall_base | 3.50 × 2.50 × 2.60 | 5,400 | lakefront.js |
| stall_copper | 2.80 × 1.42 × 1.73 | 4,038 | lakefront.js |
| stall_corn | 2.67 × 0.27 × 0.62 | 17,128 | lakefront.js |
| stall_flowers | 2.90 × 1.20 × 1.41 | 11,014 | lakefront.js |
| stall_momos | 2.63 × 0.64 × 0.56 | 4,708 | lakefront.js |
| stall_offerings | 1.86 × 0.86 × 0.78 | 4,506 | lakefront.js |
| stall_shawls | 2.90 × 1.27 × 1.77 | 10,856 | lakefront.js |
| stall_shoes | 2.80 × 1.15 × 1.83 | 15,222 | lakefront.js |
| stall_spices | 2.80 × 1.30 × 1.99 | 8,786 | lakefront.js |
| stall_tea | 2.80 × 0.69 × 1.79 | 4,722 | lakefront.js |
| stall_tickets | 2.20 × 1.09 × 1.76 | 664 | lakefront.js |
| stall_toys | 2.81 × 1.28 × 1.89 | 9,324 | lakefront.js |
| stall_trinkets | 2.80 × 1.14 × 1.86 | 12,212 | lakefront.js |
| stall_wool | 2.93 × 1.09 × 1.84 | 12,944 | lakefront.js |
| tank_black | 1.40 × 1.94 × 1.15 | 1,706 | main.js |
| win_ans | 1.76 × 1.80 × 0.56 | 384 | main.js, gfx/facades.js |
| win_ans_far | 1.76 × 1.82 × 0.56 | 108 | main.js, gfx/facades.js |
| win_ant | 1.76 × 2.50 × 0.56 | 384 | main.js, gfx/facades.js |
| win_ant_far | 1.76 × 2.52 × 0.56 | 108 | main.js, gfx/facades.js |
| win_aws | 2.16 × 1.80 × 0.56 | 420 | main.js, gfx/facades.js |
| win_aws_far | 2.16 × 1.82 × 0.56 | 108 | main.js, gfx/facades.js |
| win_awt | 2.16 × 2.50 × 0.56 | 420 | main.js, gfx/facades.js |
| win_awt_far | 2.16 × 2.52 × 0.56 | 108 | main.js, gfx/facades.js |
| win_bns | 2.78 × 1.88 × 0.21 | 1,176 | main.js, gfx/facades.js |
| win_bns_far | 2.79 × 1.74 × 0.18 | 72 | main.js, gfx/facades.js |
| win_bnt | 2.78 × 2.59 × 0.21 | 1,368 | main.js, gfx/facades.js |
| win_bnt_far | 2.79 × 2.44 × 0.18 | 72 | main.js, gfx/facades.js |
| win_bws | 2.81 × 1.88 × 0.21 | 1,176 | main.js, gfx/facades.js |
| win_bws_far | 2.82 × 1.74 × 0.18 | 72 | main.js, gfx/facades.js |
| win_bwt | 2.81 × 2.59 × 0.21 | 1,368 | main.js, gfx/facades.js |
| win_bwt_far | 2.82 × 2.43 × 0.18 | 72 | main.js, gfx/facades.js |
| win_cns | 1.58 × 1.72 × 0.56 | 1,412 | main.js, gfx/facades.js |
| win_cns_far | 1.58 × 1.68 × 0.57 | 108 | main.js, gfx/facades.js |
| win_cnt | 1.58 × 2.42 × 0.56 | 1,412 | main.js, gfx/facades.js |
| win_cnt_far | 1.58 × 2.38 × 0.57 | 108 | main.js, gfx/facades.js |
| win_cws | 1.98 × 1.72 × 0.56 | 1,448 | main.js, gfx/facades.js |
| win_cws_far | 1.98 × 1.68 × 0.57 | 108 | main.js, gfx/facades.js |
| win_cwt | 1.98 × 2.42 × 0.56 | 1,448 | main.js, gfx/facades.js |
| win_cwt_far | 1.98 × 2.38 × 0.57 | 108 | main.js, gfx/facades.js |

## Vehicles

Source `tools/blender/vehicles.py`, three levels of detail each.

| Vehicle | Runtime file | kB | Parts | Triangles, all levels |
|---|---|---|---|---|
| bike | ride-bike.glb | 277 | 18 | 38,758 |
| bus | ride-bus.glb | 938 | 24 | 155,108 |
| cruiser | ride-cruiser.glb | 312 | 18 | 45,898 |
| erick | ride-erick.glb | 307 | 21 | 43,825 |
| himadri | ride-himadri.glb | 972 | 36 | 157,554 |
| kingfisher | ride-kingfisher.glb | 929 | 36 | 150,007 |
| naina | ride-naina.glb | 960 | 36 | 155,293 |
| pickup | ride-pickup.glb | 355 | 24 | 67,386 |
| police | ride-police.glb | 1007 | 36 | 162,416 |
| racer | ride-racer.glb | 294 | 21 | 46,952 |
| ridge | ride-ridge.glb | 1006 | 36 | 162,074 |
| scooter | ride-scooter.glb | 256 | 18 | 37,685 |
| sedan | ride-sedan.glb | 914 | 36 | 147,216 |
| suv | ride-suv.glb | 968 | 36 | 155,929 |
| taxi | ride-taxi.glb | 921 | 36 | 147,512 |
| trail | ride-trail.glb | 330 | 21 | 46,076 |

## Materials

32 surfaces painted by `tools/kittextures.py` into `kit-color.jpg` and `kit-normal.jpg` (colour, bump, roughness): plain, cotton, twill, wool, leather, teak, pine, steel, enamel, marble, granite, cane, plastic, fried, sugar, milk, clay, rug, paper, tile, labels, prints, boucle, linen, botticino, calacatta, walnut, stucco, onyx, maze, relief, art.

## Baked room light

39 rooms lit in Blender Cycles by `tools/blender/bake.py`: bank, books, cafe, candles, capitol, chemist, club, crest, cyber, fire, gallery, home_arjun, home_ayaan, home_kabir, home_meera, hospital, hotel, kirana, m_bakery, m_books, m_cafe, m_candles, m_gifts, m_hotel, m_wool, motors, police, post, school, service, sweets, t_bakery, t_chemist, t_dhaba, t_fruit, t_garage, t_kirana, visitors, wool.
