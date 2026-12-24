'use client';
import { Box, Cells, CodeBlock, Label, Pointer, SceneTitle, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: letter at i accent · the current run info · written pieces success · the Counter mistake danger
 */

const CODE = 'def compress(s):\n    out, count = [], 1\n    for i in range(1, len(s) + 1):\n        if i < len(s) and s[i] == s[i-1]:\n            count += 1\n        else:\n            out.append(s[i-1] + str(count))\n            count = 1\n    return "".join(out)';
const S = 'aaabbaa'.split('');
const X = 60;
const CELL = 68;
const SY = 515;
const OY = 675;
const OUT = ['a3', 'b2', 'a2'];
const ox = (k: number) => 175 + k * 130;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const running = c.during(1, 7);
  const i = s;
  /** The run that ends just before i, as [start, end). */
  const run = c.pick<[number, number]>({ 0: [0, 0], 1: [0, 2], 2: [0, 3], 3: [0, 3], 4: [3, 5], 5: [3, 5], 6: [5, 7], 7: [5, 7], 8: [0, 0] });
  const wrote = c.pick({ 0: 0, 3: 1, 5: 2, 7: 3 });
  const writing = s === 3 || s === 5 || s === 7;
  const count = c.pick({ 0: 1, 1: 2, 2: 3, 3: 1, 4: 2, 5: 1, 6: 2, 7: 1 });
  const trap = s === 9;
  const hl: Record<number, Tone> = {};
  if (running) {
    for (let k = run[0]; k < run[1]; k++) hl[k] = 'info';
    if (writing && i < 7) hl[i] = 'accent';
  }
  if (trap) S.forEach((ch, k) => { hl[k] = ch === 'a' ? 'danger' : 'warning'; });

  return (
    <>
      <SceneTitle sub="letter + how often it repeats in a row">Compress a string</SceneTitle>
      <CodeBlock x={40} y={125} w={690} lineH={32} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [3, 4, 5], 3: [6, 7, 8], 4: [4, 5], 5: [6, 7, 8], 6: [4, 5], 7: [3, 6, 7, 8], 8: [9], 9: [] })} />

      <Label x={850} y={210} size="sm" mono tone="muted" show={running}>count</Label>
      <Box x={850} y={275} w={110} h={80} tone="info" fill="soft" show={running} />
      <Label key={`c${s}`} x={850} y={275} size="lg" mono weight={700} show={running} delay={writing ? 2.1 : 0.7}>{String(count)}</Label>
      <Label key={`q${s}`} x={850} y={350} size="sm" mono weight={650} tone={writing ? 'success' : 'info'} show={running} delay={0.3}>{s === 7 ? 'no letter left' : writing ? `${S[i]} ≠ ${S[i - 1]}` : `${S[i]} = ${S[i - 1]}`}</Label>

      <Cells values={S} x={X} y={SY} cell={CELL} label="s" indices={false} highlight={hl} />
      <Pointer x={cellX(X, i, CELL)} y={SY + 38} length={30} label={`i = ${i}`} show={running} />
      <Box x={cellX(X, 7, CELL)} y={SY} w={CELL} h={CELL} dashed tone="faint" fill="none" show={s === 7} />

      <Label x={X} y={OY} anchor="start" size="sm" mono tone="muted" show={s >= 1 && !trap}>out</Label>
      {OUT.map((o, k) => (
        <g key={k}>
          <Box x={ox(k)} y={OY} w={110} h={64} dashed tone="faint" fill="none" show={running} />
          <Box x={ox(k)} y={OY} w={s >= 8 ? 130 : 110} h={64} radius={s >= 8 ? 0 : 10} tone="success" fill="soft" label={o} mono show={k < wrote && !trap} delay={writing && k === wrote - 1 ? 1.7 : 0} />
        </g>
      ))}
      {writing && <Travel key={`t${s}`} path={[[(cellX(X, run[0], CELL) + cellX(X, run[1] - 1, CELL)) / 2, SY], [ox(wrote - 1), OY]]} label={OUT[wrote - 1]} tone="success" delay={0.7} duration={1} absorb />}
      <Label x={590} y={OY} anchor="start" size="md" mono weight={700} tone="success" show={s === 8 || s === 10} delay={s === 8 ? 0.6 : 0}>{'"a3b2a2"'}</Label>
      <Label x={590} y={OY + 42} anchor="start" size="sm" tone="success" show={s === 10}>one pass: O(n)</Label>

      <Label x={X} y={630} anchor="start" size="md" mono weight={700} tone="danger" show={trap} delay={0.6}>{'Counter(s): a → 5, b → 2'}</Label>
      <Label x={X} y={685} anchor="start" size="sm" wrap={850} show={trap} delay={1.2}>The two groups of a are mixed together, and the order is lost.</Label>
      <Label x={X} y={640} anchor="start" size="sm" tone="muted" show={s === 0}>three a, two b, two a: a3 b2 a2</Label>
    </>
  );
}

export default defineChapter({
  title: 'Compress a string by counting repeats',
  steps: [
    { caption: 'Replace every **run**, a stretch of the same letter, with the letter and its length. `aaabbaa` should become `a3b2a2`.' },
    { caption: 'Start with a count of 1 and compare each letter with the **one before**. At i = 1 both are a, so the count is 2.', duration: 7000 },
    { caption: 'Another a. The count is 3.', duration: 4000 },
    { caption: 'At i = 3 comes a b. The run of a has **ended**: write `a3` and set the count back to 1.', duration: 7500 },
    { caption: 'b equals b, so the count is 2.', duration: 4000 },
    { caption: 'An a again. Write `b2` and start a new count for this **new run** of a.', duration: 6500 },
    { caption: 'a equals a: 2. That was the last letter, but this run is not written yet.', duration: 5500 },
    {
      caption: 'That is why the loop runs **one step past the end**. There is no letter at i = 7, so the `else` part writes the last run, `a2`.',
      duration: 8500,
      checkpoint: {
        prompt: 'A run is written when a different letter follows. What would happen if the loop stopped at the last letter?',
        options: ['The last run a2 would be missing', 'Nothing, the result is the same', 'The program would crash'],
        answer: 0,
        explanation: 'No different letter follows the last run, so nothing would trigger the append.',
      },
    },
    { caption: '`"".join(out)` glues the pieces together: **a3b2a2**.', duration: 5000 },
    { caption: 'A trap: `Counter` counts letters in the **whole** string. It finds five a’s and can’t tell the two runs apart.', duration: 7500 },
    { caption: 'In the interview: compare with the previous letter, write when the run ends, and don’t forget the **last run**. One pass, O(n).' },
  ],
  Scene,
});
