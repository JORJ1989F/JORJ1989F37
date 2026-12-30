# JORJ1989F37: SimPack

**SimPack** is thirteen realistic simulators in one app. Each one happens at its own hour of the night. Pick an hour and go in.

| Hour | Sim | What you do |
| --- | --- | --- |
| 8:00 pm | Snowed-In Cabin | Split wood, feed the stove, cook supper, and watch the blizzard bury the windows. |
| 9:10 pm | Home Aquarium | Build a planted tank, keep the water safe, and raise fish that behave like real ones. |
| 9:30 pm | Ice Fishing Shack | Drill the hole, feed the tiny stove, and listen to the lake groan under the northern lights. |
| 10:30 pm | Night Rideshare | Pick up strangers in the rain, read their mood in the mirror, and guard your star rating. |
| 11:40 pm | Campfire | Gather wood, strike a spark, and keep one fire alive in a dark forest until morning. |
| 12:45 am | Late Night Delivery | Grab the food while it is hot, find the right door, and earn the tip. |
| 2:15 am | Deep Fog | Drive home on a back road when you can only see ten feet ahead. |
| 3:05 am | Snowblind | Drive through a whiteout when the road, the sky and the ditch are all the same white. |
| 4:00 am | Street Sweeper | Clean the empty downtown streets before the city wakes up. |
| 4:45 am | Garbage Truck | Work the arm, crush the load, and clear the whole route before sunrise. |
| 5:52 am | Fishing at Dawn | Mist, still water and one rod. Read the lake and land the big one. |
| 6:30 am | Camper Van in the Rain | Parked on an ocean cliff. Make coffee, fix the drips, and watch the storm roll in. |
| 12:20 pm | Drowned Town | Dive the streets of a town that has been under a lake for seventy years. |

- Full controller support in every menu and every sim, plus keyboard and mouse, and touch
- Draws at up to 3840 x 2160, and keeps itself smooth by itself
- Volumetric fog and light, mirror reflections, photo-scanned materials, sound made live
- Save states in every sim, and save codes that move to another device

Part of [J@ck's Projects](https://jorj1989f.github.io/JORJ1989F10/).

## Turn the site on

1. Open **Settings**, then **Pages** in this repository.
2. Under **Branch**, choose **main** and **/ (root)**, then **Save**.
3. After a few minutes it is at https://jorj1989f.github.io/JORJ1989F37/games/simpack/

Everything it needs is in its folder. Browsers block this kind of page when it is opened straight from a disk, so run a small server in this folder first, such as `python3 -m http.server`, and open http://localhost:8000/games/simpack/

## What is inside

| Folder | What it holds |
| --- | --- |
| `games/simpack/core/` | The shared engine: picture, sound, controls, menus, saves |
| `games/simpack/games/` | One folder for each sim |
| `games/simpack/assets/` | Materials, night skies, models and the typeface |
| `games/simpack/vendor/` | three.js and ez-tree (both MIT) |
| `games/simpack/art/` | Cover, banner and pictures for the library |
| `games/shared/` | The play box and the F10 options menu |

## Credits

Materials and sky photos: Poly Haven and ambientCG (CC0). Lantern and barramundi: Microsoft, Khronos samples (CC0). Concept car: from a public domain model by Unity Fan, Khronos samples (CC BY 4.0). Snapper and gull: Babylon.js assets (CC BY 4.0). Trees: ez-tree by Daniel Greenheck (MIT). 3D: three.js (MIT). Typeface: Archivo (OFL).

Produced by Jack Orville Rose Jr 2026
