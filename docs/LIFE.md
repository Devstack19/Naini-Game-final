# Player life: four people, a telephone, a pack and a body

What the fifth brief asked for, what is in the game, and what is not. "Checked" names the part of `tools/check.cjs` (or the script) that plays it. Everything is inside the game: no real money, messages, accounts or people.

## Controls

| Key | What it does |
|---|---|
| Hold Left Alt | The ring of four people. Point or press 1 to 4 and let go. The view lifts off, crosses the town and comes down |
| P | Telephone out of the pocket, and back |
| B | Pack off the shoulders, open, and on again |
| Hold Tab | Things to hand: weapons, torch, tools, first aid, food. Let go to take one out |
| G, X | The quick thing, and put away |
| I | The person: body, money, wishes, what is done today |
| L | On foot, the door or vehicle in front of you. At the wheel, the lamps |
| Comma, full stop | Indicators |

All keys can be changed in Settings. On a touch screen the same things have buttons at the top right.

## What is there

| Section | In the game | Checked |
|---|---|---|
| 1 Naini Phone | A Blender model for each person, with lenses, ports, buttons, case, scratches and a lit screen. It is taken from the pocket, held in closed fingers, read, tapped with the thumb and put away. It works standing, walking, sitting and in a call. It sits in a holder on the dashboard, and lies on a charger by the bed | `life` part `phone`, seen |
| 2 Naini OS | Lock screen, home, search, notices, open apps, quick switches, wallpaper, colour and case (the case changes the model) | `life` |
| 3 NainiChat | Written, spoken and picture messages, groups, receipts, replies that depend on the person and the hour, plans to meet | `life` parts `phone`, `plans` |
| 4 NainiPay | Pay by code, name or request, split a bill, receipts, limits, a wallet, a cash machine. A payment without a line waits and goes once | `life`, `person` |
| 5 NainiMaps | Search, saved places, a route by road or on foot, turn by turn, also on the dashboard phone. Closed roads are avoided | `life`, `person` |
| 6 NainiGram | Pictures, reels, stories, comments, followers. The town answers by who they are and what is in the picture | `life`, `person` |
| 7 Battery and line | Drains by use, charges at home, in a vehicle, hotel, cafe or from a power bank. Signal weakens behind ridges and indoors | `life` |
| 8 Arjun Rawat | 31, mountain guide. Own figure, four outfits, flat on Zoo Road, motorcycle and jeep, skills and friends | `homes`, `person` |
| 9 Changing person | Each keeps place, money, pack, clothes, vehicles, telephone and people | `day`, `person`, `browser.cjs` |
| 10 Movement | Gait by load, tiredness, cold and injury, small habits, a look both ways at a kerb | `life` part `self`, seen in part |
| 11 Eating and drinking | Bite by bite, with the right grip for a samosa, spoon, bowl, cup, bottle or cob. Food can be wrapped to take away | `life`, `shops`, seen |
| 12 Pack | Four sizes, weight and room, sorting, splitting, marking, putting down, sharing, a store at home and in vehicles | `life` part `pack` |
| 13 Things to hand | A ring with a turning model of each. Reloading, wear, and shaky aim when frightened or hurt | `life` part `kit` |
| 14 Body | Health, stamina, strength, fitness, food, water, rest, warmth, calm, injuries by limb. Training is slow and limited each day. An exercise ground on the Flats has pull-ups, push-ups and squats | `life` parts `self`, `gym` |
| 15 Screen | Map, health and stamina, money, hour and weather. Dials in a vehicle and in a boat. The rest shows only when needed | Seen, desktop and touch |
| 16 The person's page | Everything above in one place, with three wishes for each person | `life` part `goals`, seen |
| 17 Everyday things | Keys and locks, basin and shower, basket, bills and returns, wet and muddy clothes, helmet on the saddle, birthdays | `life` part `daily` |
| 19 Saving | Version 8 reads versions 1 to 7. Pictures are kept beside the save under a name made from their content, with a limit and a clean-up | Unit checks, `relaunch.cjs` |
| 20 The 44 steps | Arjun's day in the order of the brief, from a save written by the older game to a reload of the new one | `person` |

![The telephone, the rings and the pack in the game](report/life.jpg)

![Meera, Kabir and Arjun eating, in a helmet and brushing teeth](report/life-people.jpg)

Both are taken from the running game: the first in the town, the second in the plain space where the game draws its own portraits.

## Not done, or not known

- Shoes are not taken off at the door. Nobody lies on a bed with the telephone.
- Taking a video or a call in a vehicle uses the same movement as on foot.
- The hem of the hair shows under a cap, a lock of Meera's hair shows inside the helmet, and pack straps curve out at their lower ends.
- The pack stays on during exercise. The left palm bends oddly in a push-up.
- Sounds were never heard by a person. Nothing here was tried with a gamepad, on a phone, or on a graphics card. Touch was only looked at in a desktop browser.
- The 44 steps are played without a picture. Closing the program for good is tested apart, in Chromium, with `relaunch.cjs`.

## Files

`src/phone.js`, `apps.js`, `cell.js`, `handset.js`, `chatter.js`, `gram.js` (telephone), `bag.js`, `kitbag.js` (pack), `body.js`, `person.js`, `goals.js`, `daily.js`, `gym.js`, `album.js`, `wheel.js`, `hud.js`, and `gfx/acts.js`, `gfx/meal.js`, `gfx/gear.js`, `gfx/habits.js` (movement). Models: `tools/blender/props_life.py`, `arjun.py`.
