# 3D places and effects

Most pages open on a real place, drawn live behind the page: land, water, sky and light, never loose objects. The owner's quality bar is the Today sunrise, and the brief is "awe, but it must blend". Everything is hand-written WebGL2, loaded after the text, with no 3D library.

| Page | Place (`src/places/worlds/`) | What it says |
|---|---|---|
| Home | `home`: mountain lake at night | Nine subjects are nine constellations; each learned concept lights a star, counted exactly |
| Concepts | `orbit`: Earth from orbit | The whole field at once |
| Core CS | `core-cs`: circuit board and processor | Signals race into the CPU |
| Data Engineering | `data-engineering`: a data lake | Streams run down the mountains into it |
| System Design | `system-design`: night city | Requests travel between towers |
| AWS | `aws`: data centres above the clouds | Regions linked by light |
| Python | `python`: river valley | The river glows as far as you have learned |
| SQL | `sql`: terraced fields at sunrise | Rows and columns |
| ML | `ml`: glowing valley | Lights roll downhill, like gradient descent |
| GenAI | `genai`: aurora over a frozen lake | |
| DSA | `dsa`: a tree of light | Signals go from root to leaves |
| Quiz | `quiz`: moonlit water and lanterns | `tap` sends rings, a right `reveal` lets lanterns rise |
| Leaderboard | `leaderboard`: three summits | Beacons flare on `sweep` |
| Think | `think`: a forking forest path | More than one good way |
| Today | `dawn` in `src/scene/` (separate, older engine) | The sun climbs one step per finished card (`progress`) |

Coding sets (`sql-coding`, `python-coding`) use their language's place. Lessons, account and settings have none: there the content is the picture.

## Rules
- **Every page has its own place.** Two subjects never share one.
- **Blend, never compete.** The place shows in the opening view only. `<Vista>` holds the heading over it (always light text on a dark fade, in both themes) and `<Sheet>` is a solid sheet that slides up over it. Lists and questions sit on solid cards.
- **Light means progress.** Home is exact. Elsewhere `0.4 + 0.6 * share^0.7`, so day one is already beautiful (`PlaceCanvas.tsx`).
- **Slow.** Drift is about one gentle sway a minute. While a quiz question is open (`useSceneFocus`) it runs at a quarter speed and half the frames. Drawing stops when the sheet covers the place, after 90 s idle and in a hidden tab.
- **A quiz tap must not hint at the answer.** `tap` is identical for every option. Right and wrong only differ in `reveal`, after the confidence step.
- **Motion off** (the cube button, or the system's reduced-motion setting) shows one still picture and turns the effects off.
- Pixel ratio is at most 1.75 and steps down by itself on slow devices. No WebGL2 leaves a plain gradient.

## Changing or adding a place
A place is one file in `src/places/worlds/` exporting a `PlaceFactory` (`place.ts`): `light`, `shot()` (camera; `horizon` is where the horizon sits on the screen), `sky`, `solid`, and optionally `water`, `sheer`, `glow`, `vals()`, `event()`, `busy()`. Build layers with `build.ts`, share GLSL through `glsl.ts`; only `gpu.ts` and `engine.ts` talk to WebGL. Register it in `worlds/index.ts` and, for a tab, in `PlaceCanvas.tsx`. A new subject without a place falls back to `orbit`. React talks to places only through `emitScene()` in `src/scene/bus.ts`.

Check it at 390x844 and 1180x820: text readable, nothing important hidden under the heading or the sheet, and no hard edges where things meet water, cloud or mist.
