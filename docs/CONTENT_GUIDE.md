# Content guide

All learning content is files under `content/`. The database never stores content — only progress keyed by item ID.

## Layout

```
content/
  ids.json                              # ledger of every ID ever published (append-only; maintained by content:build)
  <domain>/domain.json                  # id, title, idPrefix, order, section, softTarget, description, icon
  <domain>/concepts/<item-id>/
      item.json                         # metadata (schema below)
      explanation.md                    # concise, exact text shown above the lesson
      recall.json                       # exactly ONE active-recall prompt with a model answer
      animation/index.tsx               # defineLesson({ id, title, assumes, chapters: [...] })
      animation/chapters/01-<slug>.tsx  # defineChapter({ title, steps, Scene }) — one file per chapter
  <domain>/questions/<item-id>.json     # conceptual question (or a thinking item in content/thinking)
```

**New domain** = new folder + `domain.json`. `section` is `domains` (feeds the Concepts tab, and the Questions tab when `softTarget.questions` > 0) or `thinking`. DSA is a normal `domains` domain; its items keep review section `dsa` internally. `idPrefix` must be unique (`py`, `sql`, `ml`, `de`, `aws`, `sd`, `genai`, `cs`, `dsa`, `think`). Soft targets are guidance, never limits.

## IDs and lifecycle

- Format: lowercase kebab segments joined by dots, starting with the domain prefix: `py.gil`, `sql.b-tree-index`, `py.q.list-vs-tuple`, `think.train-without-loss`. Folder/file name = ID.
- **Permanent.** Never rename, reuse or delete an ID — users' review history points at it. `content/ids.json` enforces this: removing a registered ID fails the build.
- `status`: `active` (scheduled), `deprecated` (kept, page shows a notice, never scheduled), `merged` (+ `replacedBy: <active id>` — users' memory state is carried to the replacement).
- `contentVersion`: bump on every rewrite. If the **meaning** changes substantially (it would no longer test the same knowledge), create a **new ID** and deprecate the old one.
- `lastReviewedBy`: who last checked accuracy, e.g. `"claude-accuracy-pass 2026-11-28"`.

## item.json (concept)

```json
{
  "id": "py.gil", "title": "The Global Interpreter Lock (GIL)", "status": "active",
  "contentVersion": 1, "difficulty": 3, "tags": ["concurrency"], "prerequisites": [],
  "summary": "One or two exact sentences (inline `code`/**bold** allowed).",
  "estimatedAnimationMinutes": 8, "lastReviewedBy": "…",
  "kind": "concept"            // DSA only: "pattern" | "problem"
}
```

Prerequisites must exist and be acyclic; the queue won't introduce an item before its prerequisites have been seen.

## Questions and thinking items

Question JSON: `prompt`, `answer` (markdown), `strongAnswerCovers[]` (≥2), `commonWrongAnswers[{answer, whyWrong}]` (≥1), `followUps[{q, a}]`, `relatedConcepts[]`. Thinking JSON (in `content/thinking/questions/`): `type` (`explain-simply` | `first-principles` | `estimation` | `case` | `experience`), `prompt`, `modelAnswer`, `interviewerIsTesting`, `weakAnswers[]`, `followUps[]` (≥1). A thinking item that genuinely needs visuals is authored as a concept folder in `content/thinking/concepts/`.

## Validation (`npm run lint:content`)

Fails on: schema violations, duplicate IDs, ID/folder mismatch, wrong prefix, missing files, unknown prerequisites/related/replacedBy, merged without an active replacement, prerequisite cycles, removed registered IDs, lesson id mismatch, chapter count/file-name mismatch, chapters that fail to load or have no steps/Scene, **any step whose Scene throws when server-rendered**, checkpoint answer out of range, **hardcoded colors** in animation files, and `TODO(author)` placeholders. Warns when the actual narration length differs from `estimatedAnimationMinutes` by more than 2×.

## Quality bar for a concept

1. `explanation.md`: 150–400 words (350–400 is fine for richer concepts; hard max 400), exact, names the version/tool, ends with the one-sentence interview answer. Written for a new learner: see [Writing the explanation](#writing-the-explanation-for-a-new-learner).
2. `recall.json`: exactly ONE prompt (the question that best checks the core idea) with a model answer.
3. Lesson: as long as the idea deserves (typically 4–10 min; 20+ for deep internals), 4–8 chapters, ≥1 checkpoint per chapter, follows `docs/ANIMATION_STYLE.md`.

## Writing the explanation for a new learner

The explanation is the first thing a learner reads, often inside a Today session on a phone, right before the lesson. Its job is to give a **first-timer a correct mental model in about 90 seconds**. Depth lives in the lesson, the recall prompts and the question items, not here. Clear beats complete; exact beats hedged.

**Shape** (in this order, skip a part only if it truly doesn't apply):
1. **What it is, in one plain sentence.** No jargon a beginner wouldn't know. "A default argument is created once, when the function is defined — not each time you call it."
2. **Why you should care** (one sentence): the bug, cost or interview moment it explains.
3. **The smallest example**, with its output shown in comments. One example; two only for a before/after fix.
4. **Why it happens** — the mechanism in 2–4 short sentences. This is the part the lesson animates; name the moving parts the lesson will show.
5. **The fix or the rule of thumb**, if there is one.
6. **The interview sentence** as a blockquote (what to say out loud, ≤ 40 words).

**Plain-language rules**
- Define every technical term the first time you use it, in a few words. A term you don't define must be the subject of a listed prerequisite.
- Short sentences (aim ≤ 20 words), short paragraphs (≤ 3 sentences). Active voice. One idea per paragraph.
- Concrete before abstract: show the example, then name the rule.
- At most ~3 bold phrases — the ones a learner should remember. No nested parentheses, no wall of inline code.
- An analogy is welcome if it is short and **accurate**; drop it if it needs caveats.
- Don't mention versions. Teach how it works today.

**Leave out entirely — anywhere in the concept** (explanation, captions, on-screen labels, recall, notes): version numbers and "since 3.x" history, PEP numbers, implementation names (C fields, "CPython" as jargon), byte counts and benchmark numbers, linter codes, rare edge cases, "also note that…" asides. The owner's rule is **core essence only, no trivia**. If a fact doesn't change how a beginner reasons about the code, delete it.

**Assume a beginner.** The reader knows only the listed prerequisites. Spell out every abbreviation and define every technical word the first time it appears. Never say "CPython" — say "Python" (only distinguish implementations when the concept itself is about that difference, and then explain it).

**Self-check before committing**
- Read it as someone who knows only the prerequisites. Could they explain it back after one read?
- Can you delete a sentence without losing the mental model? Then delete it.
- Is anything vague ("various", "certain cases", "under the hood")? Replace it with the specific thing.
- Word count 150–400 (`wc -w explanation.md`).

**Before / after** (same facts, new-learner version):

> *Too dense:* "`def` is an executable statement that evaluates default expressions at definition time, binding the resulting objects in `__defaults__`/`__kwdefaults__`; mutation of a mutable default therefore persists across invocations (B006/W0102)."
>
> *Better:* "Python creates a default value **once**, when it runs the `def` line — not on every call. Every call that skips the argument gets that same object. So if the default is a list and the function appends to it, the next call sees the old items."

## Parallel authoring workflow

Every concept folder is independent, so many sessions/subagents can author concurrently without merge conflicts. The only shared file is `content/ids.json`; it is regenerated (sorted) by `content:build`, so on a merge conflict just re-run `npm run content:build` and commit.

1. **Plan a batch** (10–20 items) as a batch file, e.g. `content/_batches/2026-12-python-oop.md` — one line per item: `<domain> | <id> | <Title> | <one-line brief incl. version/tool>`.
2. **Author**: one subagent per item, each following `.claude/skills/concept-animation/SKILL.md` (prompt template: `docs/BATCH_PROMPT.md`). Each subagent scaffolds, writes, runs `npm run lint:content`, and commits only its own folder.
3. **Accuracy review pass** (separate agent, fresh context): checks every factual claim, number, version note, code sample output and complexity; records issues or fixes them; updates `lastReviewedBy`.
4. **Visual QA pass** (separate agent): renders each chapter (local `next start` + Playwright screenshots of every step, dark + light + phone width), checks overlap/overflow, token use, pacing, checkpoints, and reports or fixes.
5. Merge, `npm run content:build`, push. Vercel builds re-run all validation.

Fix requests use the template in `docs/BATCH_PROMPT.md` ("Rebuild <id>, chapter <n>: <what is wrong>").
