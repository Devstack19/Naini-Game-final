# What comes next, and how

In the order it will be built. Ideas come from what works in other open-world games; names, art, characters, maps and screens stay our own.

## 1. Opening and main menu

| What | How |
|---|---|
| Animated title | The name is written letter by letter over the lake. The two dots of "Nainital" fall into the water as drops and spread as rings. It plays once, and any key or tap skips it |
| Loading screen | The same drawing with real progress and one useful tip, instead of a plain word |
| "Press any key" | After the title the camera glides over the real town, live, behind the menu |
| Main menu | Continue, Story mode, Open world, Characters, More ways to play, Settings, Credits. Moves in and out, works with mouse, touch, keyboard and gamepad |
| Story and open world | Each opens its own page that says what it is, who you play and what is saved, and asks before an old save is replaced |
| Settings before playing | Graphics, sound, controls, language of captions and accessibility, the same settings as in the pause menu |
| Pause menu | The same look and movement as the main menu, with settings on their own page instead of one long list |

## 2. Characters and customising

| What | How |
|---|---|
| Character page | The four people as turning 3D figures with age, work, home, strengths and their part in the story |
| Clothes | Change outfit and colour, seen at once on the figure |
| Hair | Hair colour first. More cuts next: each is a new Blender model for each person |
| Accessories | Watch, sunglasses, cap and gloves that the person owns go on and off on the page |
| Body | Build changes slowly from training that is already in the game |
| Saving | The look is kept with each person and shows in the town and on the phone. Co-op partners do not see it yet |
| Later | A barber and a tailor in the town who do the same for rupees, beard styles, tattoos |

## 3. Vehicles

| What | How |
|---|---|
| Garage | Paint, wheels, seat covers and stickers, seen on the turning vehicle |
| Driving feel | Steering that eases back, weight in corners, a camera that leans and widens with speed, clearer brake and skid sound |
| Traffic | More kinds of cars, scooters that filter past, buses that hold up a line, overtaking where the road is wide |

## 4. The first ten minutes

| What | How |
|---|---|
| A strong start | Drive, meet one person, one surprise, all within a few minutes |
| Teaching | One hint at the moment it is needed. The phone, bank and pack are introduced one at a time |
| A reason to return | Each session ends with one open question and one small goal |

## 5. A town that remembers

| What | How |
|---|---|
| Memory | Shopkeepers and neighbours mention what you did: helped, crashed, paid late, won |
| Side stories | One short story for each street, funny or moving, with a choice that changes something |
| Main people | Five to eight people with their own voice, habits and long stories |
| Discovery | Things seen from a hill that are worth walking to, without a marker |

## 6. Sound

| What | How |
|---|---|
| Places | Temple bells, rain on tin, oars, market calls, wind on the ridges |
| Music | One theme for the menu, quiet pieces for dawn, rain and night, all original |
| Voices | Short spoken lines in Hindi and Kumaoni. This needs people who agree to be recorded |

## 7. Faces and movement

| What | How |
|---|---|
| Faces | Blinks, eyes that follow, small expressions while talking |
| Movement | Smoother starts, stops and turns, better hands on doors, wheels and handlebars |
| Known flaws | The gap at Ayaan's armpit, the mark on the neck, the bare forehead inside the helmet, the palm in push-ups |

## 8. Phones

| What | How |
|---|---|
| Speed | Measure on real phones, then set the graphics level from that. This needs a phone |
| Size | The app is 98 MB. Smaller textures and compressed models will bring it down |
| Touch | Buttons that can be moved and resized |

## Left out on purpose

A bigger map, a change of engine, and more large systems. The game has enough of them; what is there should feel better first.

## Where this list stands, 28 December 2026

Built and in the game:

- Opening film, animated title, menu with story, open world, characters, settings and more
- Character page: clothes, colours, hair colour, cap, gloves, watch, sunglasses
- New phone, pack and buttons, with sizes of their own for a small phone screen
- Six new vehicles, a showroom with a turntable, and paint, finish, window tint, tyres, brakes and engine work on a vehicle of one's own
- Warmer light, a fixed set of building colours, warm windows at night
- Hill roads that no longer fold where they cross lake level. `node tools/check.cjs world` measures every carriageway for it
- One hint at the moment it is needed (`src/hints.js`), and one open task named on coming back
- Shopkeepers who bring up a crash, a fine, a finished job, a new vehicle or a stranger helped (`src/gossip.js`)

Not built yet: seat covers, stickers and other wheels, scooters that filter past a line, a short story for each street, new long stories for main people, recorded voices, looks shown to a co-op partner. Roads missing from the map data have not been surveyed.
