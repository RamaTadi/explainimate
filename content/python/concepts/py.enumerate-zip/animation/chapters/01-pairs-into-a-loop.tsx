'use client';
import { Arrow, Box, Cells, Label, SceneTitle, cellX, defineChapter, useLessonClock } from '@/lesson';

const NAMES = ['"Ada"', '"Bo"', '"Cy"'];
const SCORES = [90, 75];
const X = 90;
const CELL = 120;
const GAP = 14;
const cx = (i: number) => cellX(X, i, CELL, GAP);

function Scene() {
  const c = useLessonClock();
  const enumMode = c.during(1, 3);
  const zipMode = c.during(4, 6);
  const start = c.at(3) ? 1 : 0;
  const pairs: string[] = enumMode ? NAMES.map((n, i) => `(${i + start}, ${n})`) : zipMode ? SCORES.map((s, i) => `(${NAMES[i]}, ${s})`) : [];
  const dropped = c.during(6, 6);
  return (
    <>
      <SceneTitle sub="get the position, or walk lists side by side">enumerate and zip</SceneTitle>

      <Label x={500} y={160} size="sm" mono tone={c.during(0, 0) ? 'danger' : 'muted'} show={c.during(0, 0)}>
        {'for i in range(len(names)):  name = names[i]'}
      </Label>
      <Label x={500} y={160} size="sm" mono tone="accent" show={c.during(1, 2)}>
        {'for i, name in enumerate(names):'}
      </Label>
      <Label x={500} y={160} size="sm" mono tone="accent" show={c.during(3, 3)}>
        {'for i, name in enumerate(names, start=1):'}
      </Label>
      <Label x={500} y={160} size="sm" mono tone="accent" show={c.during(4, 6)}>
        {'for name, score in zip(names, scores):'}
      </Label>

      <Cells values={NAMES} x={X} y={300} cell={CELL} gap={GAP} indices={false} label={enumMode ? undefined : 'names'} highlight={dropped ? { 2: 'danger' } : {}} show={c.at(0) && !c.at(8)} />
      {NAMES.map((_, i) => (
        <Box key={`t${i}`} x={cx(i)} y={225} w={56} h={40} mono labelSize="sm" label={String(i + start)} tone="accent" fill="solid" show={enumMode} />
      ))}
      <Cells values={SCORES} x={X} y={480} cell={CELL} gap={GAP} indices={false} label="scores" show={zipMode} />

      {pairs.map((p, i) => (
        <Box key={`p${i}`} x={760} y={250 + i * 95} w={300} h={70} mono labelSize="sm" label={p} tone={c.during(2, 2) && i === 0 ? 'accent' : 'success'} fill="soft" glow={c.during(2, 2) && i === 0} />
      ))}
      <Arrow from={[480, 300]} to={[600, 300]} trim={0} tone="faint" show={pairs.length > 0} />
      <Label x={760} y={190} size="xs" tone="faint" show={pairs.length > 0}>
        pairs, one per lap
      </Label>

      <Box x={650} y={560} w={160} h={60} mono labelSize="sm" label="i = 0" tone="accent" show={c.during(2, 2)} />
      <Box x={860} y={560} w={220} h={60} mono labelSize="sm" label={'name = "Ada"'} tone="accent" show={c.during(2, 2)} />
      <Label x={760} y={630} size="sm" tone="muted" show={c.during(2, 2)}>
        the loop header splits each pair
      </Label>

      <Label x={500} y={600} size="sm" weight={620} tone="danger" wrap={860} show={dropped}>
        zip stops at the shortest list: "Cy" is silently dropped
      </Label>
      <Label x={500} y={650} size="sm" mono tone="muted" wrap={900} show={c.during(7, 7)}>
        {'zip(names, scores, strict=True)  →  ValueError'}
      </Label>
      <Label x={500} y={600} size="sm" tone="success" wrap={900} show={c.during(7, 7)}>
        when lengths must match, make the mismatch fail loudly
      </Label>
      <Label x={500} y={400} size="md" weight={620} tone="success" wrap={860} show={c.at(8)}>
        enumerate → (position, item). zip → items side by side, stops at the shortest.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Pairs into a loop',
  steps: [
    { caption: 'You need each name **and** its position. The clumsy way loops over `range(len(names))` and then looks up `names[i]`: longer, and every `names[i]` is a chance to use the wrong index.' },
    { caption: '**`enumerate`** tags each item with its position and hands the loop a **pair**: `(0, "Ada")`, then `(1, "Bo")`, then `(2, "Cy")`.' },
    { caption: 'The loop header `for i, name in ...` splits each pair into two names. On the first lap `i` is 0 and `name` is `"Ada"`. No indexing by hand.' },
    { caption: 'Counting starts at 0. For a numbered list shown to people, `enumerate(names, start=1)` starts at 1 instead.' },
    { caption: '**`zip`** walks two lists side by side, like the teeth of a zipper: first name with first score, second with second. Each lap gets a pair such as `("Ada", 90)`.' },
    {
      caption: 'But `scores` has only two items and `names` has three.',
      checkpoint: {
        prompt: 'zip(names, scores) with 3 names and 2 scores: what happens to "Cy"?',
        options: ['It is paired with None', 'It is silently left out', 'zip raises an error'],
        answer: 1,
        explanation: 'zip stops as soon as the shortest input runs out. "Cy" has no partner, so it is dropped without any error or warning.',
      },
    },
    { caption: '`zip` **stops at the shortest** input, so `"Cy"` is silently dropped: no error, no warning. If two lists were meant to line up and one lost an item, data quietly disappears.', duration: 7500 },
    { caption: 'When the lengths must match, say so: `zip(names, scores, strict=True)` raises a `ValueError` if one runs out early, so the mistake fails loudly instead of losing data.' },
    { caption: '`enumerate` gives (position, item) pairs; `zip` pairs items by position and stops at the shortest. Both hand out pairs one at a time; wrap them in `list(...)` to see them all.' },
  ],
  Scene,
});
