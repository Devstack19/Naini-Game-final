# Missions

| Id | Title | Needs | Money | Unlocks |
|---|---|---|---|---|
| m01 | The Last Bus Up | none | ₹1,000 | Rest at the lodge |
| m02 | Borrowed Wheels | m01 | ₹300 | Parcel jobs |
| m03 | Chai Before Work | m02 | ₹250 | Tea stall |
| m04 | First Fare | m03 | ₹600 | Taxi jobs |

Objective types in use: `use`, `talk`, `enter`, `exit`, `goto`, `course`, `buy`. Parcel and taxi jobs are generated from ten stops.

To add a mission, append it to `game/src/missions.json` with an id, `requires`, `giver`, `reward` and `objectives`. Mark safe retry points with `"checkpoint": true`. Then run the unit and story checks, which confirm that destinations can be reached and missions can be finished.
