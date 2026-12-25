---
name: fix-animation
description: Given a Backward Propagation item ID (and optionally a chapter and a description of the problem), locate the lesson files and rebuild or fix the animation/chapter in house style, then validate. Use for requests like "Rebuild <id>, chapter <n>: <what is wrong>".
---

# Fix / rebuild an animation by ID

1. **Locate**: `ls -d content/*/concepts/<id>` → `animation/index.tsx` lists chapters in order; chapter *n* is `animation/chapters/0n-<slug>.tsx`.
2. **Understand**: read `item.json`, `explanation.md`, `recall.json`, `index.tsx` and the chapter. Note the lesson's `assumes` (version).
3. **Reproduce**: build and run (`npm run build && npx next start -p 3000`), open the item page, jump to the chapter (`C`), step (`→`) to the problem. For visual problems take Playwright screenshots of each step (pattern in `scripts/e2e/run.cjs`; `.player` element screenshots). For factual problems, verify against the primary source / by running code.
4. **Fix** in house style (`docs/ANIMATION_STYLE.md`, `.claude/skills/concept-animation/SKILL.md`):
   - facts → captions + visuals + `notes` citing version/source; also fix `explanation.md`/`recall.json` if they repeat the error;
   - layout → coordinates on the 1000×750 stage, `wrap` long labels, hide unneeded elements, `focus`/`Dim` for context;
   - pacing → split/merge steps, `duration` on the aha;
   - missing visual → extend or add a primitive in `src/lesson/primitives/` (+ export, + gallery demo, + style doc row).
   Keep slugs/file names stable unless restructuring; if chapters change, update `index.tsx` and renumber files.
5. Bump `contentVersion` in `item.json` for meaningful changes (new ID only if the meaning changed — see `docs/DATABASE.md`).
6. **Validate**: `npm run lint:content && npm run typecheck`; re-screenshot the fixed steps in dark, light and phone width.
7. Commit `Rebuild <id> chapter <n>: <summary>` and push (no PR unless asked). Report what was wrong and what changed.
