# Batch authoring & fix-request templates

## 1. Batch file (commit under `docs/batches/` — not under `content/`, the validator treats every folder there as a domain or paste into a session)

```
# Batch: python-oop-1 (2026-12)
python | py.descriptors            | Descriptors and attribute lookup        | data vs non-data descriptors, lookup order, property/classmethod are descriptors (CPython 3.12)
python | py.mro-c3                 | Method resolution order (C3)           | linearization step by step on a diamond, super() follows the MRO
python | py.slots                  | __slots__                              | memory layout vs __dict__, inheritance caveats, weakref slot
…
```

## 2. Batch authoring prompt (paste into a session; it spawns one subagent per line)

> You are authoring Backward Propagation concepts. Read `CLAUDE.md`, `docs/CONTENT_GUIDE.md`, `docs/ANIMATION_STYLE.md` and `.claude/skills/concept-animation/SKILL.md` first.
>
> For **each line** of the batch below, start one subagent with this task:
> "Author concept `<id>` in domain `<domain>` titled `<Title>`. Brief: `<brief>`. Follow `.claude/skills/concept-animation/SKILL.md` exactly: scaffold with `npm run new:concept`, write explanation.md (150–400 words, for a new learner — follow the CONTENT_GUIDE section "Writing the explanation for a new learner"), recall.json and a long-form chaptered lesson (as long as the idea deserves — never shortened for brevity; typically 4–8 chapters, 6–10 steps each, ≥1 checkpoint per chapter). Use only `@/lesson` primitives and tokens. State the tool/version in `assumes`; put sources and uncertainties in step notes. Run `npm run lint:content` until it passes. Only touch `content/<domain>/concepts/<id>/` (and `content/ids.json`). Report: chapters, total minutes, facts you were unsure about."
>
> When all subagents finish: run `npm run content:build && npm run typecheck`, then start an **accuracy-review** subagent (fresh context) over the batch: verify every claim, number, code output, complexity and version note; fix errors, update `lastReviewedBy`. Then a **visual-QA** subagent: build, `next start`, screenshot every step of every chapter in dark, light and phone width with Playwright; fix overlaps, overflow, unlabeled visuals, pacing. Commit per concept, push. Do not open a PR.
>
> Batch:
> ```
> <paste batch lines>
> ```

## 3. Fix request template

```
Rebuild <id>, chapter <n> (<slug>): <what is wrong>.
Evidence: <screenshot / step number / wrong fact + correct source>.
Keep: <what must not change>.
```

Examples:
- `Rebuild py.gil, chapter 3 (switching): step 4 implies the check happens after every bytecode; it's only at eval-breaker points. Keep the timeline.`
- `Rebuild sql.b-tree-index, chapter 5: node split shows 3 keys moving up; only the median moves up. Add a checkpoint before the split.`

The session handling it follows `.claude/skills/fix-animation/SKILL.md`.
