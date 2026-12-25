---
name: concept-animation
description: House-style recipe for authoring a Backward Propagation concept's long-form chaptered visual lesson (explanation, recall prompts and animation chapters) with a quality checklist. Use whenever writing or substantially rewriting a lesson under content/<domain>/concepts/<id>/.
---

# Authoring a concept lesson (house style)

> **Content model update (2026-12, project decision):** one concept = ONE idea = ~400-word explanation + ONE animation in a **single chapter** (`chapters/01-<slug>.tsx`), no chapters list. Length follows complexity: a simple idea gets a short animation (~30–60 s), a complex one longer. `recall.json` has **exactly one** prompt. At most one predict-then-reveal checkpoint. The full curriculum (ids, prerequisites, animation ideas with [S]/[M]/[L] size tags) is in `docs/curriculum/<domain>.final.md` — take id, title, prereqs, level and the animation idea from the row. Where the older text below says 4–8 chapters / 2–4 recall prompts, this note wins.

Read first: `docs/ANIMATION_STYLE.md`, `docs/CONTENT_GUIDE.md`, an existing flagship (e.g. `content/python/concepts/py.gil/`), and `/dev/gallery` source (`src/app/dev/gallery/Gallery.tsx`) for primitive usage.

## 1. Research and outline (before any code)
- **Audience: a beginner** who knows only the prerequisites. Teach the core essence only — no version numbers, history, implementation names, byte counts or edge-case lists (project rule, see CLAUDE.md). Define every term and abbreviation on first use.
- Write down the 5–10 facts the lesson depends on; verify each (run code locally where possible: `python3 -c …`). Never guess silently.
- Outline 4–8 chapters following the arc: **hook** (surprise/question) → **mechanism** (internals, zoomed in) → **consequence** → **fix / trade-offs** → **interview one-liner**. Length = what the idea deserves (deep internals may need 15–25 minutes). Never cut depth to save tokens.
- For each chapter list 6–10 steps: caption (narration) + what changes on screen. Pick the checkpoint: the step right before the "aha".

## 2. Files
- `item.json`: summary (1–2 exact sentences), difficulty, tags, prerequisites, `estimatedAnimationMinutes` (match the real narration time), `lastReviewedBy`.
- `explanation.md`: 150–400 words (max 400) written for a **new learner** — plain sentence first, smallest example with output, mechanism in 2–4 short sentences, fix, interview sentence as a blockquote. Define every term; no trivia/lint codes/edge cases (those go in step `notes` or questions). Follow `docs/CONTENT_GUIDE.md` → *Writing the explanation for a new learner*, including its self-check.
- `recall.json`: 2–4 prompts — explain / predict output / fix / compare — with complete model answers.
- `animation/index.tsx`: `defineLesson({ id, title, assumes, chapters: [{ slug, title, load: () => import('./chapters/NN-slug') }] })`.
- `animation/chapters/NN-<slug>.tsx`: `'use client'`, a `Scene` using `useLessonClock()`, and `export default defineChapter({ title, steps, Scene })`.

## 3. Scene technique
- `const c = useLessonClock()`; drive everything from the step: `show={c.at(3)}`, `c.during(2, 4)`, `c.pick({ 0: [1], 3: [4, 5] })` for keyframes.
- Compose primitives only (`Box`, `Arrow`, `CodeBlock`, `Memory`, `Cells`, `Tree`, `Timeline`, `NetNode`, …). Colors via tones/`ink()`/`wash()` — never literals.
- Stage is 1000×750; `SceneTitle` occupies the top ~120u. Keep text ≥ `sm` except tags; wrap long labels (`wrap={…}`); hide what the step doesn't need; use `focus` on `CodeBlock` and `<Dim>` for context.
- Keyed data (ids/keys) so things move instead of popping. Give the aha step a longer `duration` and a `glow`.
- Steps whose visuals don't change still deserve a caption that moves the idea forward; if two steps say the same thing, merge them.

## 4. Captions
- Each caption 1–3 sentences, present tense, concrete. `code`, **bold** for the key term, *accent* sparingly.
- The caption explains what the learner is seeing *right now*. Captions are the voice-over and must stand alone for accessibility.

## 5. Verify (all must pass)
```bash
npm run content:build   # registers the id; renders every step server-side
npm run lint:content
npm run typecheck
```
Then view it: `npm run build && npx next start`, open the concept page; step through every chapter (`C` for the chapter list) in **dark and light** and at **phone width**. Screenshot with Playwright if you can't eyeball it (see `scripts/e2e/run.cjs`).

## Checklist
- [ ] Beginner can follow it: every term defined, abbreviations spelled out, no trivia (versions, internals names, numbers, edge-case lists)
- [ ] `assumes` is plain ("Python 3"); facts verified
- [ ] 4–8 chapters, hook → mechanism → consequence → fix → one-liner
- [ ] ≥1 predict-then-reveal checkpoint per chapter, right before an aha
- [ ] Every visual labeled; one accent at a time; no clutter; nothing overlaps or overflows
- [ ] Role → tone table declared; each role keeps one tone; non-focus dimmed; no label crossing a lane/box border
- [ ] Motion on paths between actors (`Travel`, `Meter`, `Swimlane`, `glow`); the effect lands on arrival, not at step start
- [ ] Only primitives + tokens; no literal colors; new visuals added as documented primitives
- [ ] Code shown actually runs and prints what the lesson says
- [ ] `estimatedAnimationMinutes` matches real narration length
- [ ] Recall prompts test understanding, not trivia; model answers complete
- [ ] Lint, typecheck pass; checked dark + light + phone
