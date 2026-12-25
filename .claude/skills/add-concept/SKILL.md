---
name: add-concept
description: Scaffold a new Backward Propagation concept folder (or question / thinking item, or a new domain) with a permanent ID and validate it. Use when the user asks to add a concept, question, thinking item or domain.
---

# Add a concept / question / domain

## Concept
1. Choose the domain folder (`ls content`) and its `idPrefix` (`content/<domain>/domain.json`).
2. Choose a **permanent** ID: `<prefix>.<kebab-slug>` (e.g. `py.descriptors`). Check it was never used: `grep '"<id>"' content/ids.json` must find nothing. IDs are never reused, even for deleted ideas.
3. Scaffold:
   ```bash
   npm run new:concept -- <domain> <id> "<Title>"
   ```
   This creates `item.json`, `explanation.md`, `recall.json`, `animation/index.tsx`, `animation/chapters/01-intro.tsx`, all containing `TODO(author)` markers (the validator rejects them, so drafts can't ship).
4. Author it with the `concept-animation` skill.
5. `npm run content:build` (registers the ID in `content/ids.json`), `npm run lint:content`, `npm run typecheck`. Commit the folder and `content/ids.json` together.

## Question (domain questions)
Create `content/<domain>/questions/<prefix>.q.<slug>.json` following an existing file (e.g. `content/python/questions/py.q.is-vs-equals.json`): `prompt`, markdown `answer`, `strongAnswerCovers` (≥2), `commonWrongAnswers` (≥1), `followUps`, `relatedConcepts`.

## Thinking item
Create `content/thinking/questions/think.<slug>.json` with `type` ∈ `explain-simply | first-principles | estimation | case`, `prompt`, `modelAnswer`, `interviewerIsTesting`, `weakAnswers`, `followUps` (see existing files).

## New domain
Create `content/<domain-id>/domain.json` with a unique `idPrefix`, `order`, `section` (`domains` | `dsa` | `thinking`), `softTarget`, `description`, 1–4 char `icon`. No code changes needed; it appears in the app after `content:build`.

## Retiring or merging (never delete)
Set `"status": "deprecated"`, or `"status": "merged", "replacedBy": "<active id>"`. See `docs/DATABASE.md` for what happens to user progress.
