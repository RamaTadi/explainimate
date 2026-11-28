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
      recall.json                       # 2–4 active-recall prompts with model answers
      animation/index.tsx               # defineLesson({ id, title, assumes, chapters: [...] })
      animation/chapters/01-<slug>.tsx  # defineChapter({ title, steps, Scene }) — one file per chapter
  <domain>/questions/<item-id>.json     # conceptual question (or a thinking item in content/thinking)
```

**New domain** = new folder + `domain.json`. `section` is `domains` (feeds Concepts + Questions tabs), `dsa`, or `thinking`. `idPrefix` must be unique (`py`, `sql`, `ml`, `de`, `aws`, `sd`, `genai`, `cs`, `dsa`, `think`). Soft targets are guidance, never limits.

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

Question JSON: `prompt`, `answer` (markdown), `strongAnswerCovers[]` (≥2), `commonWrongAnswers[{answer, whyWrong}]` (≥1), `followUps[{q, a}]`, `relatedConcepts[]`. Thinking JSON (in `content/thinking/questions/`): `type` (`explain-simply` | `first-principles` | `estimation` | `case`), `prompt`, `modelAnswer`, `interviewerIsTesting`, `weakAnswers[]`, `followUps[]` (≥1). A thinking item that genuinely needs visuals is authored as a concept folder in `content/thinking/concepts/`.

## Validation (`npm run lint:content`)

Fails on: schema violations, duplicate IDs, ID/folder mismatch, wrong prefix, missing files, unknown prerequisites/related/replacedBy, merged without an active replacement, prerequisite cycles, removed registered IDs, lesson id mismatch, chapter count/file-name mismatch, chapters that fail to load or have no steps/Scene, **any step whose Scene throws when server-rendered**, checkpoint answer out of range, **hardcoded colors** in animation files, and `TODO(author)` placeholders. Warns when the actual narration length differs from `estimatedAnimationMinutes` by more than 2×.

## Quality bar for a concept

1. `explanation.md`: 150–400 words, exact, names the version/tool, ends with the one-sentence interview answer.
2. `recall.json`: 2–4 prompts mixing "explain", "predict the output", "fix it", "compare".
3. Lesson: as long as the idea deserves (typically 4–10 min; 20+ for deep internals), 4–8 chapters, ≥1 checkpoint per chapter, follows `docs/ANIMATION_STYLE.md`.

## Parallel authoring workflow

Every concept folder is independent, so many sessions/subagents can author concurrently without merge conflicts. The only shared file is `content/ids.json`; it is regenerated (sorted) by `content:build`, so on a merge conflict just re-run `npm run content:build` and commit.

1. **Plan a batch** (10–20 items) as a batch file, e.g. `content/_batches/2026-12-python-oop.md` — one line per item: `<domain> | <id> | <Title> | <one-line brief incl. version/tool>`.
2. **Author**: one subagent per item, each following `.claude/skills/concept-animation/SKILL.md` (prompt template: `docs/BATCH_PROMPT.md`). Each subagent scaffolds, writes, runs `npm run lint:content`, and commits only its own folder.
3. **Accuracy review pass** (separate agent, fresh context): checks every factual claim, number, version note, code sample output and complexity; records issues or fixes them; updates `lastReviewedBy`.
4. **Visual QA pass** (separate agent): renders each chapter (local `next start` + Playwright screenshots of every step, dark + light + phone width), checks overlap/overflow, token use, pacing, checkpoints, and reports or fixes.
5. Merge, `npm run content:build`, push. Vercel builds re-run all validation.

Fix requests use the template in `docs/BATCH_PROMPT.md` ("Rebuild <id>, chapter <n>: <what is wrong>").
