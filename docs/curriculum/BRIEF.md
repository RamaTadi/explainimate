# Curriculum redesign — brief for domain agents

## Why this exists (owner feedback, 2026-12)
The owner reviewed the app and found: (1) each "concept" is a 5–10 minute video with 6–7 hidden chapters, reachable only through a hamburger menu — new users don't realise they exist; (2) only ~20 concepts exist in Python and ~60–70 were planned per domain, because many ideas were bundled into one big lesson; (3) the sample interview questions assume 3–5 years of Python experience — far too hard. The app's real audience is a **complete beginner / fresher** who must be able to start at zero and climb to interview-ready, while still covering what mid-level interviews ask.

## New content model (what you are designing for)
- **One concept = ONE idea.** Each has a ~400-word plain-language explanation and ONE short animation (~1–2 minutes, a handful of steps, no chapters). If an idea needs chapters, it is really several concepts: split it.
- Concepts are ordered into a **learning path** (basics → intermediate → advanced) with explicit prerequisites. Beginner-first: assume only listed prerequisites. No trivia (no version numbers, no C-struct internals, no rarely used APIs).
- Each concept has 1–3 **interview questions** (separate items), graded Fresher / Mid / Senior. **Fresher questions must dominate the Basic and Intermediate levels** — the classic "what is the difference between X and Y" questions a fresher is genuinely asked. Senior-only trade-off questions belong only to Advanced concepts.
- Do NOT bloat: this is a curated list, not a syllabus dump. Target roughly **80–140 concepts per domain** (fewer if the domain is naturally small; say so). Every concept must pass: "Would a fresher or a 2–8 yr engineer plausibly be asked about this, or must they understand it to understand something that is asked?" If not, cut it.
- Animation-worthy test: only mark `anim: yes` if there is state changing over time or geometry easier to see than read. Pure definitions / comparison tables → `anim: no` (explanation + questions only). Be honest; probably 40–60% need animation.

## Inputs you may read (read-only)
- `docs/CONCEPT_PRIORITIES.md` and `docs/research/<your domain>.md` — prior research (it was senior-skewed; use it as raw material, but re-level for beginners).
- `content/<your domain>/` — what already exists (existing concept IDs are permanent: you may map them to the new split list but must not drop or rename them; say which new atomic concepts replace/overlap each old bundled one, and mark old ones "keep as-is" / "split into …").
- `CLAUDE.md` for ID conventions (`<prefix>.<slug>`, questions `<prefix>.q.<slug>`).
- Use your own broad knowledge of real interview questions. Web access is unreliable; don't depend on it.

## Output
Write ONE markdown file at the path given in your task. Structure exactly:

1. `## Audience & scope` — 3–6 lines: who this domain serves, what's deliberately excluded.
2. `## Learning path` — modules in order (e.g. "M1 Variables & types"), each a one-line goal.
3. `## Concepts` — a table per module with columns:
   `id | title | level (B/I/A) | prereqs (ids) | anim (yes/no) | fresher-question seeds (1–3 short question strings, tag F/M/S) | maps to existing (id or —)`
   Order rows in learning order. Level B = day-one beginner, I = needed for a typical 1–4 yr interview, A = senior/deep.
4. `## Cut list` — notable things you considered and excluded, with a one-line reason (so the reviewer can overrule).
5. `## Counts` — total concepts; counts by level B/I/A; number with anim yes.
6. `## Questions-only items` — fresher "difference between X and Y"/definition questions that deserve a standalone question item but no concept (id slug + question).

Be concrete and specific. Do not write lesson content. Do not edit any file other than your output file. Keep the file under ~600 lines.

---
## OWNER OVERRIDES (2026-12-03) — these supersede anything above
1. **No concept ceiling.** The 80–140 target (and the 120/130 review caps) is void. It only existed because ultra-difficult items were being weighed against a budget; the lists now include basics too. Include every concept that passes the test "would a fresher or 2–8 yr engineer plausibly be asked about it, or must they understand it to understand something asked?". Still no trivia and no padding, but never cut or merge something merely to save count.
2. **100% of concepts have an animation.** Every concept = short text explanation + one 1–2 min animation. `anim` is always `yes`. Learners learn visually AND textually. If an idea seems static (a definition, a comparison), design the animation anyway (e.g. animate the two things side by side being used, a worked example, a before/after) — note the visual idea in the row. Pure Q&A items with no teachable mechanism stay question-only items, but anything a reviewer demoted/merged ONLY to meet a cap or the 60% animation target must be restored as a concept.
3. Advanced (A) tiers must be filled out properly again: ML, GenAI and DSA were cut to ~1–2 A concepts for the cap; restore the senior-valued items from the drafts and cut lists.
4. **No fixed animation duration.** Length follows complexity: a simple concept gets a short animation (e.g. 30–60 s), a complex one a longer one (several minutes if the mechanism needs it). Each row's `animation idea` should end with an estimated size tag: `[S]` ≈ under 1 min, `[M]` ≈ 1–3 min, `[L]` ≈ 3+ min. Still one idea per concept: if a concept needs `[L]` because it bundles several ideas, split it instead; use `[L]` only when ONE mechanism genuinely needs time to unfold.
