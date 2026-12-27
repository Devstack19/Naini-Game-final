# Missions

| Id | Title | Needs | Money | Unlocks |
|---|---|---|---|---|
| m01 | The Last Bus Up | none | ₹1,000 | Rest at the lodge |
| m02 | Borrowed Wheels | m01 | ₹300 | Parcel jobs |
| m03 | Chai Before Work | m02 | ₹250 | Tea stall |
| m04 | First Fare | m03 | ₹600 | Taxi jobs |

## Later missions

Each belongs to one playable person. The last three need all of them.

| Id | Title | Played as | Needs | Money |
|---|---|---|---|---|
| fl1 | First Light | Ayaan | m04 | ₹450 |
| fl2 | Borrowed Chairs | Ayaan | fl1 | ₹600 |
| fl3 | Full House | Ayaan | fl2 | ₹900 |
| lc1 | Wet Plugs | Kabir | none | ₹500 |
| lc2 | The Last Bus Down | Kabir | lc1 | ₹700 |
| lc3 | Signal Lost | Kabir | lc2 | ₹850 |
| hw1 | High Water Marks | Meera | none | ₹550 |
| hw2 | The Ropes at the Wall | Meera | hw1 | ₹600 |
| hw3 | What the Lake Remembers | Meera | hw2 | ₹500 |
| tp1 | Faces of the Stand | Meera | none | ₹400 |
| tp2 | Contact Sheet | Meera | tp1 | ₹500 |
| tp3 | Prints Before Rain | Meera | tp2 | ₹700 |
| mx1 | The Midnight Exhibition: Pictures | Meera | hw3, tp3 | ₹600 |
| mx2 | The Midnight Exhibition: Light | Kabir | mx1, lc3 | ₹700 |
| mx3 | The Midnight Exhibition: Doors | Ayaan | mx2, fl3 | ₹1,500 |

Objective types in use: `use`, `talk`, `enter`, `exit`, `goto`, `course`, `buy`, `call`, `photo`, `fuel`, `inspect`, `mend`. Parcel and taxi jobs are generated from ten stops.

To add a mission, append it to `game/src/missions.json` with an id, `requires`, `giver`, `reward` and `objectives`. Mark safe retry points with `"checkpoint": true`. Then run the unit, story and `arcs <id>` checks, which confirm that destinations can be reached and missions can be finished.
