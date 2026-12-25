'use client';
import { Box, Cells, Label, SceneTitle, cellX, defineChapter, useLessonClock } from '@/lesson';

const S = ['p', 'y', 't', 'h', 'o', 'n'];
const X = 230;
const CELL = 80;
const GAP = 10;
const cx = (i: number) => cellX(X, i, CELL, GAP);
// x of the gap before index i (the "fence post" view of slicing)
const gapX = (i: number) => X + i * (CELL + GAP) - GAP / 2;

interface Frame {
  expr: string;
  picked: number[];
  out: string;
  window?: [number, number];
}

const FRAMES: Record<number, Frame> = {
  0: { expr: '', picked: [], out: '' },
  1: { expr: 's[0:3]', picked: [0, 1, 2], out: '"pyt"', window: [0, 3] },
  3: { expr: 's[2:5]', picked: [2, 3, 4], out: '"tho"', window: [2, 5] },
  4: { expr: 's[2:]', picked: [2, 3, 4, 5], out: '"thon"', window: [2, 6] },
  5: { expr: 's[-3:]', picked: [3, 4, 5], out: '"hon"', window: [3, 6] },
  6: { expr: 's[::2]', picked: [0, 2, 4], out: '"pto"' },
  7: { expr: 's[::-1]', picked: [], out: '?' },
  8: { expr: 's[::-1]', picked: [5, 4, 3, 2, 1, 0], out: '"nohtyp"' },
  9: { expr: 's[1:100]', picked: [1, 2, 3, 4, 5], out: '"ython"', window: [1, 6] },
  10: { expr: '', picked: [], out: '' },
};

function Scene() {
  const c = useLessonClock();
  const f = c.pick(FRAMES);
  const hl: Record<number, 'accent'> = {};
  for (const i of f.picked) hl[i] = 'accent';
  const reversed = c.during(8, 8);
  const outCells = f.picked.map((i) => S[i] ?? "");
  const outKeys = f.picked.map((i) => `o${i}`);
  return (
    <>
      <SceneTitle sub="s[start : stop : step] → a new sequence">Slicing</SceneTitle>
      <Label x={500} y={170} size="md" mono show={c.at(1)}>
        s = "python"
      </Label>
      <Cells values={S} x={X} y={280} cell={CELL} gap={GAP} highlight={hl} dim={f.picked.length ? S.map((_, i) => i).filter((i) => !f.picked.includes(i)) : []} show={c.at(1)} />

      {/* fence posts: indexes live on the gaps between characters */}
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <Box key={i} x={gapX(i)} y={280} w={4} h={110} radius={1} tone="info" fill="solid" show={c.during(2, 2)} />
      ))}
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <Label key={`g${i}`} x={gapX(i)} y={210} size="xs" mono tone="info" show={c.during(2, 2)}>
          {String(i)}
        </Label>
      ))}
      <Box
        x={f.window ? (gapX(f.window[0]) + gapX(f.window[1])) / 2 : 500}
        y={280}
        w={f.window ? gapX(f.window[1]) - gapX(f.window[0]) + 8 : 0}
        h={104}
        tone="accent"
        fill="none"
        dashed
        show={!!f.window && !c.during(6, 8)}
      />

      <Label x={500} y={420} size="lg" mono tone="accent" weight={620} show={!!f.expr}>
        {f.expr}
      </Label>
      <Cells values={outCells} keys={outKeys} x={500 - (outCells.length * (60 + 8)) / 2} y={510} cell={60} gap={8} indices={false} highlight={reversed ? { 0: 'success' } : {}} show={!!f.expr} />
      <Label x={500} y={580} size="md" mono tone="success" show={!!f.expr}>
        {`→ ${f.out}`}
      </Label>

      <Label x={500} y={640} size="sm" tone="muted" wrap={860} show={c.during(1, 1)}>
        indexes 0, 1, 2: the stop index 3 is NOT included
      </Label>
      <Label x={500} y={640} size="sm" tone="info" wrap={860} show={c.during(2, 2)}>
        think of indexes on the gaps: take everything between gap 0 and gap 3
      </Label>
      <Label x={500} y={640} size="sm" tone="muted" wrap={860} show={c.during(4, 5)}>
        a missing number means “from the edge”
      </Label>
      <Label x={500} y={640} size="sm" tone="muted" wrap={860} show={c.during(6, 6)}>
        the third number is the step: every 2nd item
      </Label>
      <Label x={500} y={640} size="sm" tone="success" wrap={860} show={c.during(8, 8)}>
        step -1 walks backwards from the end: a reversed copy
      </Label>
      <Label x={500} y={640} size="sm" tone="muted" wrap={860} show={c.during(9, 9)}>
        past the end? A slice just stops at the edge (s[10] would be an IndexError)
      </Label>
      <Label x={500} y={420} size="md" tone="success" weight={620} wrap={860} show={c.at(10)}>
        start is included, stop is not. Missing = edge. Step -1 reverses. Always a new copy.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'start, stop and step',
  steps: [
    { caption: 'An index picks **one** character. **Slicing** picks a whole range of them and gives you back a new sequence. The pattern is `s[start:stop:step]`.' },
    { caption: '`s[0:3]` starts at index 0 and stops **before** index 3: `"pyt"`. The stop index is never included, so the slice has `3 - 0 = 3` characters.' },
    { caption: 'A trick to remember it: imagine the indexes sit on the **gaps between** characters. `s[0:3]` takes everything between gap 0 and gap 3.', duration: 6500 },
    { caption: '`s[2:5]` takes indexes 2, 3 and 4: `"tho"`.' },
    { caption: 'Leave out a number and it means "from the edge". `s[2:]` runs from index 2 **to the end**: `"thon"`. `s[:2]` would be the first two, `"py"`.' },
    { caption: 'Negative indexes count from the end, so `s[-3:]` is "the last three": `"hon"`.' },
    { caption: 'A third number is the **step**. `s[::2]` takes the whole string but only every 2nd character: indexes 0, 2, 4 give `"pto"`.' },
    { caption: 'What if the step is negative? Try `s[::-1]`.' },
    { caption: 'Step `-1` walks **backwards** from the end to the start, so `s[::-1]` is `"nohtyp"`: the standard way to reverse a string.', duration: 6000,
      checkpoint: {
        prompt: 'What is `"python"[::-1]`?',
        options: ['"p"', '"nohtyp"', 'An error'],
        answer: 1,
        explanation: 'A step of -1 walks backwards, starting from the last character because start and stop are left out. The result is the whole string reversed.',
      },
    },
    { caption: 'Slices are forgiving. `s[10]` would be an IndexError, but `s[1:100]` just stops at the end: `"ython"`. An empty range gives `""`, not an error.' },
    { caption: 'Slicing never changes the original; it always builds a **new** sequence. The same syntax works on lists, so `nums[:]` makes a full copy of a list.' },
  ],
  Scene,
});
