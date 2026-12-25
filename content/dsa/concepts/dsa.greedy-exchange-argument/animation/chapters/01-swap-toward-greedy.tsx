'use client';
import { Box, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the pool of meetings faint · greedy's schedule G success
 *   the optimal schedule O info · the meeting being swapped accent
 */

type Iv = readonly [number, number];
const POOL: { id: string; iv: Iv; lane: number }[] = [
  { id: 'a', iv: [0, 3], lane: 0 },
  { id: 'c', iv: [4, 7], lane: 0 },
  { id: 'e', iv: [8, 10], lane: 0 },
  { id: 'b', iv: [1, 2], lane: 1 },
  { id: 'd', iv: [3, 5], lane: 1 },
  { id: 'f', iv: [6, 9], lane: 1 },
];
// greedy: earliest end first, take if it starts at or after the last end
const G: Iv[] = (() => {
  const out: Iv[] = [];
  let last = -Infinity;
  for (const { iv } of [...POOL].sort((x, y) => x.iv[1] - y.iv[1])) {
    if (iv[0] >= last) {
      out.push(iv);
      last = iv[1];
    }
  }
  return out;
})();
const O0: Iv[] = [
  [0, 3],
  [4, 7],
  [8, 10],
];
// after k swaps, the first k meetings of O are greedy's
const oAfter = (k: number): Iv[] => O0.map((iv, i) => (i < k ? G[i]! : iv));

const TX = (t: number) => 170 + t * 74;
const Y_POOL = [178, 222];
const Y_G = 330;
const Y_O = 430;
const AXIS_Y = 490;

const SWAPS: Record<number, number> = { 0: 0, 2: 1, 3: 2, 4: 3 };
const NOTE: Record<number, string> = {
  2: '[1,2] ends at 2 ≤ 3, so O\'s next meeting (starts at 4) still fits',
  3: '[3,5] starts at 3 ≥ 2 and ends at 5 ≤ 7, so [8,10] still fits',
  4: '[6,9] starts at 6 ≥ 5 and ends at 9 ≤ 10: O is now exactly G',
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const k = c.pick(SWAPS);
  const O = oAfter(k);
  const swapped = s >= 2 && s <= 4 ? k - 1 : -1;
  const same = k === 3;

  const bar = (key: string, iv: Iv, y: number, tone: Tone, opts: { glow?: boolean; h?: number } = {}) => (
    <Box key={key} x={(TX(iv[0]) + TX(iv[1])) / 2} y={y} w={TX(iv[1]) - TX(iv[0])} h={opts.h ?? 42} label={`[${iv[0]},${iv[1]}]`} labelSize="xs" mono tone={tone} fill={tone === 'faint' ? 'surface' : 'soft'} radius={8} glow={opts.glow} glowTone={tone} />
  );

  return (
    <>
      <SceneTitle sub="turn any best answer into greedy's, never making it worse">The exchange argument</SceneTitle>

      <Label x={30} y={200} anchor="start" size="sm" tone="muted">meetings</Label>
      {POOL.map((m) => bar(`p${m.id}`, m.iv, Y_POOL[m.lane]!, 'faint', { h: 36 }))}

      <Label x={30} y={Y_G} anchor="start" size="sm" tone="success" show={s >= 1}>greedy G</Label>
      {s >= 1 && G.map((iv, i) => bar(`g${i}`, iv, Y_G, 'success', { glow: same && s === 4 }))}

      <Label x={30} y={Y_O} anchor="start" size="sm" tone="info" show={s >= 1}>optimal O</Label>
      {s >= 1 && O.map((iv, i) => bar(`o${i}`, iv, Y_O, i === swapped ? 'accent' : i < k ? 'success' : 'info', { glow: i === swapped }))}
      <Label x={945} y={Y_G} size="sm" tone="success" weight={650} show={s >= 1}>3</Label>
      <Label x={945} y={Y_O} size="sm" tone="info" weight={650} show={s >= 1}>3</Label>
      <Label x={945} y={285} size="xs" tone="faint" show={s >= 1}>count</Label>

      <line x1={TX(0)} x2={TX(10)} y1={AXIS_Y} y2={AXIS_Y} style={{ stroke: 'var(--c-line)', strokeWidth: 2 }} />
      {Array.from({ length: 11 }, (_, t) => (
        <Label key={`t${t}`} x={TX(t)} y={AXIS_Y + 22} size="xs" mono tone="faint">{String(t)}</Label>
      ))}

      {NOTE[s] && (
        <Label key={`n${s}`} x={500} y={575} size="sm" tone="accent" weight={600} wrap={900}>{NOTE[s]!}</Label>
      )}
      <Label x={500} y={575} size="sm" tone="info" wrap={900} show={s === 5}>an extra meeting in O would start after 9, and greedy would have taken it</Label>
      <Label x={500} y={625} size="md" tone="success" weight={650} show={s === 5}>so greedy's count = the best count</Label>

      {s === 6 &&
        ['1. take any optimal answer O', '2. find the first place O differs from greedy', '3. swap in greedy’s choice: still valid, no worse', '4. repeat until O is greedy’s answer'].map((t, i) => (
          <Label key={`r${i}`} x={200} y={565 + i * 38} anchor="start" size="sm" tone={i === 2 ? 'accent' : 'ink'} delay={0.3 * i}>{t}</Label>
        ))}
      <Box x={500} y={712} w={940} h={52} label="swap greedy's choice into any best answer without making it worse" labelSize="sm" tone="success" fill="soft" show={s >= 7} glow glowTone="success" />
    </>
  );
}

export default defineChapter({
  title: 'Swap the best answer toward greedy',
  steps: [
    { caption: 'Earliest-finish-first gives a schedule, but how do we **know** no schedule holds more meetings? The **exchange argument**: take any best schedule and turn it into greedy\'s, one swap at a time, without ever making it worse.', duration: 12500 },
    { caption: 'Greedy G picks `[1,2]`, `[3,5]`, `[6,9]`. Suppose O = `[0,3]`, `[4,7]`, `[8,10]` is an **optimal** schedule (as many meetings as possible). Both have 3, but they differ everywhere.', duration: 11500 },
    { caption: 'First difference: O starts with `[0,3]`, greedy with `[1,2]`, the meeting that ends **earliest of all**. Swap it in. It ends no later, so it cannot clash with anything after it. O is still valid and still has 3.', duration: 12500 },
    {
      caption: 'Second difference: swap `[4,7]` for greedy\'s `[3,5]`. It starts after `[1,2]` ends, and it ends at 5, before `[8,10]` starts. Still valid, still 3.',
      duration: 11000,
      checkpoint: { prompt: 'O is now [1,2], [4,7], [8,10]. Can greedy\'s [3,5] replace [4,7] without a clash?', options: ['Yes, it ends no later than [4,7]', 'No, it starts too early'], answer: 0, explanation: '[3,5] starts at 3, after [1,2] ends at 2, and ends at 5, no later than 7, so [8,10] still fits after it.' },
    },
    { caption: 'Third difference: `[8,10]` becomes `[6,9]` by the same reasoning. Now O is **exactly** greedy\'s schedule, and it never lost a meeting.', duration: 9500 },
    { caption: 'Could O have had a 4th meeting? It would start after O\'s third meeting ends, so after 9. Greedy would have seen that free meeting and taken it. So greedy\'s count equals the best possible.', duration: 11500 },
    { caption: 'The recipe for any greedy proof: take any optimal answer, find its first difference from greedy, swap in greedy\'s choice and show it stays **valid and no worse**, then repeat. The key fact here: greedy\'s pick ends no later, so it leaves at least as much room.', duration: 13500 },
    { caption: 'Interview line: I prove it with an exchange argument. Take any optimal solution, replace its first difference with the greedy choice, and show it stays valid and no worse. Repeating turns it into the greedy solution, so greedy is optimal.', duration: 12000 },
  ],
  Scene,
});
