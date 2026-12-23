# Rebuilding an animation by ID

Every lesson is addressable by its permanent ID alone:

```
content/<domain>/concepts/<id>/animation/
  index.tsx                  # chapter list (slug, title, lazy load)
  chapters/NN-<slug>.tsx     # one file per chapter: steps + Scene
```

Find the domain from the ID prefix (`py.` → `python`, `sql.` → `sql`, …) or search: `ls content/*/concepts/<id>`.

## Workflow
1. Read `item.json`, `explanation.md`, `recall.json`, `animation/index.tsx` and the target chapter(s).
2. Reproduce: `npm run dev`, open `/concepts/<domain>/<id>` (or `/think/<id>`; DSA is `/concepts/dsa/<id>`), press `C` to jump to the chapter, step with `→`. For a batch, screenshot every step with Playwright (see `scripts/e2e/run.cjs` for patterns).
3. Fix following `docs/ANIMATION_STYLE.md` and `.claude/skills/fix-animation/SKILL.md`:
   - wrong facts → fix captions/visuals, add `notes` with the source/version;
   - layout → adjust coordinates (stage 1000×750), wrap long labels (`wrap`), hide what the step doesn't need;
   - pacing → split dense steps, add `duration` to the aha step;
   - missing visual → extend a primitive, not a one-off.
4. Keep chapter **slugs and file names** stable unless restructuring; if you add/remove chapters, update `index.tsx` and renumber files (`01-…`, `02-…`) — the validator checks both.
5. Bump `contentVersion` in `item.json` for any meaningful rewrite. If the concept's meaning changes, create a new ID instead (see `docs/DATABASE.md`).
6. `npm run lint:content && npm run typecheck`, check both themes and phone width, commit (`Rebuild <id> chapter <n>: <what>`), push.

Learners' lesson positions are clamped automatically if a chapter gets fewer steps, so restructuring never breaks resume.
