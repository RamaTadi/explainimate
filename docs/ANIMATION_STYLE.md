# Animation style — the house style for every lesson

Think **3Blue1Brown meets a polished product**: long-form, calm, exact, beautiful. One house style for 3,000+ lessons.

## Format
- A lesson is a **chaptered visual lesson**, not a GIF. Length is whatever the concept deserves — 3 minutes for a gotcha, 20+ for engine internals. **Never shorten for token economy.**
- 4–8 chapters, each 6–10 steps. Each step = one caption (the narration) + one visual state.
- Arc per lesson: hook (a surprise or a question) → mechanism (zoom into internals) → consequence → fix / trade-offs → the one-sentence interview answer.
- At least one **predict-then-reveal checkpoint** per chapter, placed right before the "aha" step.

## Visual language
- Near-black canvas (light theme: warm off-white), primary strokes and text in `ink`, secondary in `muted`, labels in `faint`.
- **One accent** (`accent`) = "what is changing / look here". If everything is accented, nothing is.
- **Role colours (project decision 2026-12-10, applies to concepts authored from now on; the pilot is `sql.sharding-intro` and `sql.replication-basics`).** Declare a role → tone table at the top of each chapter (e.g. app = ink, primary = orange, replica = blue, shard = green, data in flight = yellow, problems = red) and keep every role on its own tone for the whole lesson. Colour says *who*; brightness says *where to look*, so dim everything the current step doesn't explain. Tones only, never literal colours.
- **Lanes and side-by-side comparison are welcome** (`Swimlane`): show parallel actors or alternatives at once instead of splitting them over steps. The 8-element cap may be exceeded when the comparison is the point, but keep body text >= `sm` and never let a label cross a lane or box border.
- Semantic tones sparingly: `success` (correct / fix), `danger` (bug / freed / wrong), `warning`, `info` (a second actor, e.g. thread B).
- Generous whitespace, one idea per scene, ≤ ~8 visible elements. Remove what the current step doesn't need (`show={…}`), dim what is context (`<Dim>` / `focus`).
- Always **label** what the learner sees (`SceneTitle`, `Label`, `tag`, `Callout`).
- Stage: 1000 × 750 user units, `SceneTitle` at top-left. Body text ≥ `sm` (24u) so it stays legible at phone width; `xs` only for tags and annotations.

## Motion principles
- Transitions come from tokens (`useT`): ease-out for entrances/moves, in-out for camera moves; everything scales with player speed and collapses to instant under reduced motion.
- Cause, then effect: show the trigger (highlighted code line, packet leaving) before the result.
- **Put motion on the paths between actors** (project decision 2026-12-10, from now on): items travel (`Travel`) along arrows or routes between nodes and lanes; use `Meter` for relative speed or progress, and `glow` for the key moment. The effect (a value flips, a result appears, a lane lights up) happens where the item arrives, after it arrives, never at the start of the step. Prefer continuous motion over a static state per step.
- Known limits of the pilot primitives: `Camera` zoom lands off-target in lane-filled scenes (use it only with empty space); reduced-motion has not been tested on `Travel`/`Meter`.
- Stagger to guide attention (`delay`), never to decorate.
- Reveal complexity in layers: overview → `Camera` zoom into internals → back out.
- Slow down at the moment of insight: give the aha step a longer `duration` and a `glow`.
- Use keyed collections (`Cells keys`, `Tree` ids, `Memory` object ids) so movement is continuous, not a cut.

## Audience: beginner-first, no trivia
- Write for someone meeting the idea for the first time; assume only the lesson's prerequisites. Define every term and abbreviation on first use, on screen or in the caption.
- Core essence only. No version numbers, PEPs, history, C-level names, byte counts, benchmark figures or edge-case catalogues — not in captions, labels or notes. Length comes from explaining the one core idea patiently from several angles.
- Start every lesson from the simplest concrete example; go deeper only one level at a time.

## Accuracy
- Real values, real data structures, real algorithm steps, correct complexities, correct behavior of current Python. `assumes` is a plain phrase such as "Python 3".
- Illustrative numbers must be labeled as such. Use step `notes` only for genuine accuracy caveats — never for trivia.
- Code shown must run and print what the lesson claims.

## Tokens only (enforced)
Colors: `ink(tone)`, `wash(tone)`, `CANVAS`, `SURFACE`, `var(--c-*)`. Typography: `fontSize('sm')`, `FS`. Strokes: `STROKE`. Hex, `rgb()`, `hsl()` or named colors in `content/**/animation` fail `npm run lint:content`. Both themes then work automatically.

## Primitive library (`@/lesson`)
| Primitive | Use |
|---|---|
| `Stage`, `Camera`, `SceneTitle`, `Label`, `Place`, `Dim`, `Highlight` | canvas, pan/zoom, text, placement/entrance, focus |
| `Box`, `Arrow`, `Pointer`, `Callout`, `Brace` | nodes, references, named pointers (`i`, `head`), explanations |
| `Cells` (+`cellX`), `LinkedList`, `Queue`, `Table`, `Matrix` (tensor via `depth`) | data structures |
| `Memory` (frames + heap objects + refcounts) | names/objects/references diagrams |
| `Tree` (binary / B-tree via `keys`), `Graph`, `Pipeline` | trees, graphs, DAGs |
| `NetNode`, `Packet`, `Flow` | system design, networks, cloud |
| `CodeBlock` (+`codeLineY`) | code with line highlight, focus, cursor, reveal |
| `Counter`, `BarChart`, `LineChart`, `Timeline` | numbers, charts, lanes over time |
| `Split` | before/after comparison |

See every primitive in both themes at **/dev/gallery**. If a concept needs something new, add a typed, token-driven primitive in `src/lesson/primitives/`, export it from `src/lesson/index.ts`, add a gallery demo, and document it here.

## Minimal example

```tsx
'use client';
import { Box, CodeBlock, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

function Scene() {
  const c = useLessonClock();
  return (
    <>
      <SceneTitle sub="a default is created once">def runs once</SceneTitle>
      <CodeBlock x={60} y={140} w={600} code={'def f(x=[]):\n    x.append(1)'} highlight={c.pick({ 0: [1], 2: [2] })} focus />
      <Box x={800} y={400} w={200} h={80} label="[]" mono show={c.at(1)} tone={c.at(2) ? 'accent' : 'ink'} glow={c.at(2)} />
    </>
  );
}

export default defineChapter({
  title: 'def runs once',
  steps: [
    { caption: '`def` executes once, at import time.' },
    { caption: 'Its default `[]` is evaluated **then** and stored on the function.' },
    { caption: 'Every call mutates that same list.', checkpoint: { prompt: 'Second call prints?', options: ['[1]', '[1, 1]'], answer: 1, explanation: 'Same list.' } },
  ],
  Scene,
});
```
