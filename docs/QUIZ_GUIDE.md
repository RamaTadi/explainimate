# Quiz (MCQ) authoring guide

The Quiz section tests understanding of the concepts a learner has studied. Questions live next to the lessons:

`content/<domain>/quiz/<conceptId>.json`  (one file per concept, 3 or 4 questions)

```json
{
  "conceptId": "py.abstract-classes",
  "questions": [
    {
      "id": "py.abstract-classes.mcq1",
      "kind": "apply",
      "difficulty": 2,
      "stem": "A class `Shape(ABC)` has an abstract method `area`. `Blob(Shape)` forgets to define `area`. When does Python complain?",
      "options": ["When `Blob()` is created", "When `Blob` is defined", "When `area` is first called", "Never"],
      "answer": 0,
      "explanation": "Why the answer is right, 2-4 sentences, explaining the MECHANISM (not just restating the answer).",
      "wrongNotes": ["", "Defining the class is allowed ...", "...", "..."],
      "takeaway": "One memorable sentence (rule, contrast or analogy) the learner can recall next time."
    }
  ]
}
```

## Rules
- Count: **3 questions per concept; 4 if the concept's 0-based position in its domain work list is even.** IDs are `<conceptId>.mcq1`, `.mcq2`, ... (permanent once pushed).
- Exactly **4 options**, exactly one correct, `answer` = 0-based index of the correct option. **Spread the correct index evenly** (0..3) across a file; do not always use 0. The app shuffles options at runtime, so never write "all of the above", "none of the above", "both A and B" or refer to options by letter or position.
- `wrongNotes`: array of exactly 4 strings, aligned with `options`. The entry at `answer` is `""`. Every other entry is ONE sentence that names the misconception that makes that option tempting and says why it is wrong (this is what repairs the learner's mental model).
- `explanation`: 2-4 sentences. Explain WHY the right option is right (the mechanism), in beginner-friendly words, defining any term the way the lesson does. Optionally contrast with the most tempting wrong option.
- `takeaway`: one sentence, <= 25 words, concrete and memorable.
- `kind`: `recall` (what/which), `apply` (use it in a small scenario), `predict` (what does this code/system do), `compare` (X vs Y / pick the right tool), `debug` (what is wrong / why). Across a concept, use at least two different kinds and make at least one question `apply`, `predict`, `compare` or `debug` (not pure recall).
- `difficulty`: 1 (core idea), 2 (needs the mechanism), 3 (subtle/edge-but-core). Mix them: roughly one 1, one or two 2, one 3.
- Test UNDERSTANDING, not trivia: no version numbers, no memorised constants, no obscure API names. Plausible distractors built from real misconceptions, similar length and style as the right answer (the right answer must not be the longest by habit).
- Stems are self-contained (the learner sees one question at a time, no concept page). Use short code in backticks where it helps (<= 6 lines; use `\n` in JSON strings). Keep each question answerable in under 45 seconds.
- Base questions ONLY on what the concept's `explanation.md`, `item.json` summary and `recall.json` teach. Be technically accurate.
- Distractors must be clearly wrong to someone who understood the lesson, but not silly.
- Beginner-first tone, same rules as lessons (see CLAUDE.md).

## Validate
`node scripts/quiz/validate.mjs [domain ...]` — checks schema, counts and answer spread. It must pass for every file you write.
