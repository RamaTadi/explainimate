# 3D landscapes and effects

Every page has a compact header on the page's own colour, with a pale 3D landscape faintly behind it, and content right below. One hand-written WebGL2 engine (`src/scene/`) draws all of them, loaded after the text, with no 3D library.

Review verdicts set the bar. The Today sunrise blends in perfectly. Rejected: grey objects lying around that feel decorative only, and dark full-screen landscapes that force scrolling past an entire screen.

| Page | Scene (`src/scene/scenes/`) | What it says |
|---|---|---|
| Today | `dawn` | The sun climbs one step per finished card (`progress`) |
| Home | `home`: a four-layer neural network | A pale pulse runs forward, a brighter one runs back, and each round the links grow a little stronger (repetition). The nine nodes of the last layer are the nine subjects and light with progress |
| Concepts | `concepts`: the curve of a planet | Subjects linked by signals |
| Quiz | `quiz`: paper lanterns on water | `tap` sends one ring, a right `reveal` lets lanterns rise |
| Leaderboard | `leaderboard`: three summits in mist | Beacons flare on `sweep` |
| Think | `think`: a forking path | More than one good way |
| Python | `python`: a river winding like a snake | Lit as far as you have learned |
| SQL | `sql`: terraced rows | A scan passes over the rows |
| ML | `ml`: a contour bowl | Balls roll to the lowest point, like gradient descent |
| GenAI | `genai`: a sea of tokens | The next token is written by light |
| DSA | `dsa`: a binary tree | A light walks from the root to a leaf |
| Core CS | `core-cs`: circuit board and processor | Signals race into the CPU |
| Data Engineering | `data-engineering`: a data lake | Streams carry packets into it |
| System Design | `system-design`: a city of servers | Requests spread from a gateway |
| AWS | `aws`: server islands above clouds | Regions linked by signals |

`route.ts` maps pages to scenes. Lesson, question and coding pages use their subject's scene (still on lessons, where the lesson's own animation is the star). Account and settings have none.

## Rules
- **Content first.** Use `<PageHeader>`. Its height comes from its text; never add empty height for the picture. The first useful thing starts within about 270 px of the top on a tablet (Home and Quiz a little lower, because their buttons are in the header).
- **Blend.** Colours come from the page's tokens. Land melts into the page colour, one light per scene (`LIGHT` in `scenes/index.ts`), subject on the right, calm behind the title. Text must stay readable in both themes, and the light theme is the primary one.
- **Every subject has its own landscape and light colour.**
- **Feedback happens on the thing touched.** Quiz options press, rise or sink, answers unfold, the podium rises, cards tilt (`motion.css`, `OptionButton`, `PressTilt`). A quiz tap is identical for every option, so it never hints at the answer.
- **Quiet at work.** Motion slows after 8 s, stops while a question is open (`useSceneFocus`), when scrolled away, idle or hidden. The picture fades out while scrolling.
- **Motion off** (the cube button or the system's reduced-motion setting) shows one still picture and turns the effects off.

## Changing or adding a scene
A scene is one file returning `shot()` (camera, light), `draw()` and optionally `event()`/`busy()` (`kit.ts`). Start from `dawn.ts`; `land.ts` has the shared camera, land colour and lines. Register it in `scenes/index.ts` and, for a subject, in `route.ts`. A subject without a scene falls back to `concepts`. React talks to scenes only through `emitScene()` in `bus.ts`. Look at it at 820x1180 and 390x844 in both themes, next to Today.
