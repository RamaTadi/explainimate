# 3D backgrounds and effects

One WebGL2 canvas sits behind every page (`src/scene/SceneCanvas.tsx`, mounted in `src/app/layout.tsx`). It is hand-written on purpose: about 11 KB gzipped, loaded after the text, with no 3D library to download.

| Page | Scene | What it says |
|---|---|---|
| Home | `constellation` | Scattered facts settle into connected knowledge; one pulse of light travels it |
| Today | `dawn` | The sun climbs one step per finished card (`progress`), never per grade |
| Concepts | `plates` | A fan of plates; pointing at a domain card brings a plate forward (`plate`) |
| Quiz | `pins` | A bed of pins that the answer presses into (`tap`, then `reveal`) |
| Leaderboard | `medals` | Turned-metal medals; the light sweeps on load and on a period change (`sweep`) |
| Think | `routes` | A bead slows at each junction and chooses a route |

## Rules
- **Blend, never compete.** The scene is bright only inside the page's `<SceneSlot>`; elsewhere it fades to a faint floor. Text on the background must keep 4.5:1 contrast (3:1 for large text) in both themes.
- **Loud on arrival, quiet at work.** 2 s entrance, slower drift after 8 s, stopped after 60 s idle, when scrolled away, and while a card or question is open (`useSceneFocus`). Lesson and item pages get a dim still picture: the lesson animation is the star there.
- **A quiz tap must not hint at the answer.** `tap` is identical for every option. Right and wrong only differ in `reveal`, after the confidence step. Wrong gets a soft dip, no shake or red flash.
- **One accent.** Orange appears only as light. Colours come from `src/styles/tokens.css`; both themes must look designed.
- **Motion off** (the cube button in the top bar, or the system's reduced-motion setting) shows one composed still picture and turns the effects off.
- Phones: no blur over the canvas, pixel ratio at most 1.5, 30 fps drift. Quality steps down by itself on slow devices. No WebGL2 means a plain background.

## Changing or adding a scene
A scene is one file in `src/scene/scenes/` returning `shot()` (camera and light), `draw()` and optionally `event()`/`busy()` (see `kit.ts`). Register it in `engine.ts` and map its route in `SceneCanvas.tsx`. Meshes come from `geometry.ts`; only `gl.ts` talks to WebGL. React talks to scenes only through `emitScene()` in `bus.ts`.
