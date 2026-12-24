'use client';
import { Box, Cells, CodeBlock, Label, SceneTitle, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: the character being read accent · its earlier copy info · the window and the best length success · the mistake danger
 */

const CODE = 'def longest_unique(s):\n    last = {}\n    left = best = 0\n    for right, ch in enumerate(s):\n        if ch in last and last[ch] >= left:\n            left = last[ch] + 1\n        last[ch] = right\n        best = max(best, right - left + 1)\n    return best';
const S = 'noonday'.split('');
const X = 190;
const Y = 535;
const LY = 692;
const KEYS = ['n', 'o', 'd', 'a', 'y'];
const lx = (k: number) => 226 + k * 125;
/** Step → window [left, right]. */
const WIN: Record<number, [number, number]> = { 0: [0, 0], 1: [0, 1], 2: [2, 2], 3: [2, 3], 4: [2, 4], 5: [2, 6], 7: [1, 3], 8: [2, 6] };
/** last[ch] writes: [key, index stored, step, second it lands]. */
const WRITES: [number, number, number, number][] = [[0, 0, 1, 1.2], [1, 1, 1, 1.6], [1, 2, 2, 2.9], [0, 3, 3, 2.4], [2, 4, 4, 1.4], [3, 5, 5, 1.4], [4, 6, 5, 1.8]];
/** Values shown in the left / best boxes: [value, step, delay]. */
const LEFT: [number, number, number][] = [[0, 1, 0], [2, 2, 1.8]];
const BEST: [number, number, number][] = [[2, 1, 2], [3, 4, 2], [5, 5, 2.4]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const trap = s === 7;
  const reading = c.during(1, 5);
  const end = s === 6 || s >= 8;
  const [l, r] = c.pick(WIN);
  const old = s === 2 ? 1 : s === 3 ? 0 : -1;
  const hl: Record<number, Tone> = {};
  if (reading) hl[r] = 'accent';
  if (s === 5) hl[5] = 'accent';
  if (s === 1) hl[0] = 'accent';
  if (old >= 0) hl[old] = 'info';
  if (end) for (let i = 2; i <= 6; i++) hl[i] = 'success';
  if (trap) {
    hl[1] = 'danger';
    hl[2] = 'danger';
  }
  const vars = !trap && s >= 1;

  return (
    <>
      <SceneTitle sub="the longest run of neighbours with no repeated character">Longest run without a repeat</SceneTitle>
      <CodeBlock x={40} y={125} w={730} lineH={31} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [7, 8], 2: [5, 6, 7], 3: [5, 7], 4: [7, 8], 6: [9], 7: [5], 8: [] })} highlightTone={trap ? 'danger' : 'accent'} />

      <Box x={870} y={215} w={90} h={66} mono tag="left" dashed tone="faint" show={vars} />
      {LEFT.map(([v, at, d]) => <Box key={v} x={870} y={215} w={90} h={66} mono label={String(v)} show={vars && s >= at} delay={s === at ? d : 0} />)}
      <Box x={870} y={350} w={90} h={66} mono tag="best" dashed tone="faint" show={vars} />
      {BEST.map(([v, at, d]) => <Box key={v} x={870} y={350} w={90} h={66} mono label={String(v)} tone="success" show={vars && s >= at} delay={s === at ? d : 0} />)}

      <Label x={60} y={Y} anchor="start" size="sm" mono tone="muted">s</Label>
      <Cells values={S} x={X} y={Y} highlight={hl} />
      <Box x={(cellX(X, l) + cellX(X, r)) / 2} y={Y} w={(r - l) * 78 + 88} h={90} radius={14} fill="none" strokeWidth="bold" tone={trap ? 'danger' : 'success'} show={s >= 1} delay={s === 2 ? 1.8 : trap ? 0.8 : reading ? 0.6 : 0} />

      <Label x={60} y={LY} anchor="start" size="sm" mono tone="muted" show={vars}>last</Label>
      {WRITES.map(([k, v, at, d]) => {
        const asked = (s === 2 && k === 1 && v === 1) || (s === 3 && k === 0 && v === 0);
        return <Box key={`${k}-${v}`} x={lx(k)} y={LY} w={104} h={52} mono labelSize="sm" label={`${KEYS[k]}: ${v}`} tone={asked ? 'info' : 'muted'} show={vars && s >= at} delay={s === at ? d : 0} />;
      })}
      {reading && WRITES.filter((w) => w[2] === s).map(([k, v, , d]) => (
        <Travel key={`${s}-${v}`} path={[[cellX(X, v), Y], [lx(k), LY]]} label={`${KEYS[k]}: ${v}`} tone="accent" delay={d - 0.8} duration={0.8} absorb />
      ))}

      <Label x={X} y={634} anchor="start" size="sm" tone="info" weight={600} show={s === 2} delay={0.9}>earlier o at 1 is inside the window: left = 2</Label>
      <Label x={X} y={634} anchor="start" size="sm" tone="success" weight={600} show={s === 3} delay={0.9}>earlier n at 0 is before the window: ignore it</Label>
      <Label x={X} y={650} anchor="start" size="sm" tone="danger" weight={600} show={trap} delay={1}>left goes back to 1: two o&apos;s in the window</Label>
      <Label x={X} y={694} anchor="start" size="sm" tone="danger" show={trap} delay={1.5}>the final answer becomes 6 instead of 5</Label>
    </>
  );
}

export default defineChapter({
  title: 'Find the longest substring without repeating characters',
  steps: [
    { caption: 'A **substring** is a run of neighbouring characters. What is the longest one in `noonday` with no character twice?' },
    { caption: 'Grow a **window**, the stretch we are looking at, and note in `last` where each character was last seen. `n` and `o` are different: length 2.', duration: 9000 },
    { caption: 'Another `o`. `last` says the earlier one is at index 1, inside the window. So `left` **jumps** just past it, to 2. The window is now one letter.', duration: 10000 },
    {
      caption: '`n` was seen before too, at index 0. But the window starts at 2, so that old `n` is **already outside**. `left` stays, and the window grows to `on`.',
      duration: 10000,
      checkpoint: {
        prompt: 'The window starts at index 2. Now comes an "n", last seen at index 0. What happens to left?',
        options: ['It moves back to 1', 'It stays at 2', 'It jumps to 3'],
        answer: 1,
        explanation: 'last["n"] is 0, which is smaller than left, so the old n is not in the window.',
      },
    },
    { caption: '`d` is new. The window `ond` has length 3, a new best.', duration: 6500 },
    { caption: '`a` and `y` are new too. The window reaches `onday`, and its length is `6 - 2 + 1 = 5`.', duration: 7500 },
    { caption: 'The string is finished. The answer is **5**.', duration: 4500 },
    { caption: 'The trap: leave out `last[ch] >= left`. Then the second `n` would pull `left` **back** to 1, and the window would hold two `o`s.', duration: 9000 },
    { caption: 'In the interview: remember where each character was last seen, and jump `left` past a repeat **only if it is inside the window**. Each character is read once, so it is O(n).' },
  ],
  Scene,
});
