'use client';
import { Box, Cells, CodeBlock, Label, Pointer, SceneTitle, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: character being read accent · its count info · the answer success · wrong early guess danger
 */

const CODE = 'def first_unique(s):\n    counts = Counter(s)\n    for i, ch in enumerate(s):\n        if counts[ch] == 1:\n            return i\n    return -1';
const S = ['c', 'o', 'c', 'o', 'n', 'u', 't'];
const LETTERS = ['c', 'o', 'n', 'u', 't'];
const X = 130;
const Y = 500;
const TX = 720;
const ty = (r: number) => 180 + r * 48;
/** Letters read in each counting step (indexes into S). */
const READ: Record<number, number[]> = { 1: [0, 1], 2: [2, 3], 3: [4, 5, 6] };
const COUNTS: Record<number, number[]> = { 0: [0, 0, 0, 0, 0], 1: [1, 1, 0, 0, 0], 2: [2, 2, 0, 0, 0], 3: [2, 2, 1, 1, 1] };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const read = READ[s] ?? [];
  const counts = c.pick(COUNTS);
  const last = read[read.length - 1] ?? -1;
  const i = c.pick<number>({ 0: -1, 4: 0, 5: 3, 6: 4, 7: 0, 8: 4 });
  const looking = s >= 4 ? LETTERS.indexOf(S[i] ?? '') : -1;
  const tone: Tone = s === 7 ? 'danger' : s === 6 || s === 8 ? 'success' : 'accent';
  const hl: Record<number, Tone> = Object.fromEntries(s >= 4 ? [[i, tone]] : read.map((k) => [k, 'accent' as Tone]));
  const dim = s <= 3 && s >= 1 ? S.map((_, k) => k).filter((k) => k <= last && !read.includes(k)) : c.during(4, 6) ? S.map((_, k) => k).filter((k) => k < i) : [];

  return (
    <>
      <SceneTitle sub={'s = "coconut"'}>First character that appears once</SceneTitle>
      <CodeBlock x={40} y={125} w={520} lineH={36} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [2], 4: [3, 4], 6: [3, 4, 5], 7: [2], 8: [] })} />

      <Label x={TX - 60} y={140} anchor="start" size="sm" mono tone="muted">counts</Label>
      {LETTERS.map((l, r) => (
        <Box key={`h${l}`} x={TX + 50} y={ty(r)} w={220} h={44} tone={tone} fill="soft" show={looking === r && s !== 7} delay={0.3} />
      ))}
      {LETTERS.map((l, r) => {
        const n = counts[r] ?? 0;
        const order = read.findIndex((k) => S[k] === l);
        const d = order >= 0 ? 1.3 + order * 0.6 : 0;
        return (
          <g key={l}>
            <Label x={TX - 30} y={ty(r)} anchor="start" size="sm" mono show={n > 0} delay={n === 1 ? d : 0}>{l}</Label>
            {n > 0 && <Label key={`${l}${n}`} x={TX + 110} y={ty(r)} anchor="start" size="sm" mono weight={650} tone={n === 1 && s >= 4 ? 'success' : 'info'} delay={d}>{String(n)}</Label>}
          </g>
        );
      })}

      <Cells values={S} x={X} y={Y} highlight={hl} dim={dim} />
      <Label x={X - 25} y={Y} anchor="end" size="sm" mono tone="muted">s</Label>
      {read.map((k, j) => (
        <Travel key={`r${s}${k}`} path={[[cellX(X, k), Y], [TX + 116, ty(LETTERS.indexOf(S[k] ?? ''))]]} label={S[k]} tone="accent" delay={0.4 + j * 0.6} duration={1} absorb />
      ))}
      <Pointer label="i" x={cellX(X, Math.max(i, 0))} y={Y + 78} length={26} tone={tone} show={c.during(4, 6) || s === 8} />

      <Label key={`n${s}`} x={X} y={690} anchor="start" size="sm" tone={s >= 6 ? tone : 'muted'} wrap={780} show={s >= 4} delay={0.6}>
        {s === 4 ? 'c has count 2: move on' : s === 5 ? 'o, c and o all have count 2: move on' : s === 6 ? 'n has count 1: return 4' : s === 7 ? 'at index 0, c has been seen once, but another c is still to come' : 'two passes: O(n)'}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'First character that appears only once',
  steps: [
    { caption: 'In "coconut", which character is the **first** that appears only once? Return its index, or -1 if every character repeats.' },
    { caption: 'First pass: count. `Counter` makes a dictionary from each character to how often it appears. c and o are read once each.', duration: 7000 },
    { caption: 'c again and o again. Both counts go up to 2.', duration: 5000 },
    { caption: 'n, u and t appear once each. The counting is finished.', duration: 5500 },
    { caption: 'Second pass: walk the string again from the left. Index 0 is c. Its count is 2, so it is not the answer.', duration: 6500 },
    { caption: 'Indexes 1, 2 and 3 are o, c and o. All of them have count 2.', duration: 5500 },
    {
      caption: 'Index 4 is n, with count **1**. Return 4 and stop. u and t are unique too, but they come later.',
      checkpoint: {
        prompt: 'n, u and t all have count 1. What does the function return?',
        options: ['4, 5 and 6', '4', '6'],
        answer: 1,
        explanation: 'The scan goes left to right and returns at the first count of 1, which is n at index 4.',
      },
    },
    { caption: 'Why not decide during the first pass? At index 0, c looks unique. The second c only turns up at index 2. You must read the **whole** string before you can trust a count.' },
    { caption: 'In the interview: one pass to count, one pass to find the first count of 1. Two passes are still **O(n)**, and the memory is one counter per different character.' },
  ],
  Scene,
});
