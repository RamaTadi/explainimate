'use client';
import { Arrow, Box, Brace, Cells, Label, SceneTitle, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the update being applied accent · +v marks success · -v marks danger
 *   the difference array d info · the final values (running total) warning
 */

const N = 6;
const UPDATES: [number, number, number][] = [
  [1, 3, 2],
  [2, 5, 3],
  [0, 1, 1],
];

function diffAfter(k: number) {
  const d = Array(N + 1).fill(0) as number[];
  for (const [l, r, v] of UPDATES.slice(0, k)) {
    d[l] = d[l]! + v;
    d[r + 1] = d[r + 1]! - v;
  }
  return d;
}
const FINAL = diffAfter(3).slice(0, N).reduce<number[]>((acc, x) => [...acc, (acc[acc.length - 1] ?? 0) + x], []); // [1, 3, 5, 5, 3, 3]

const CELL = 80;
const GAP = 16;
const X = 164;
const DY = 400;
const FY = 600;
const cx = (i: number) => cellX(X, i, CELL, GAP);
const UX = (k: number) => 240 + k * 260;
const UY = 200;

// step -> number of updates applied to d
const APPLIED: Record<number, number> = { 0: 0, 1: 1, 2: 2, 3: 3 };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const k = c.pick(APPLIED);
  const d = diffAfter(k);
  const curU = s >= 1 && s <= 3 ? s - 1 : -1;
  const dHl: Record<number, Tone> = {};
  if (s === 5) {
    dHl[1] = 'success';
    dHl[4] = 'danger';
  }
  if (curU >= 0) {
    const [l, r] = UPDATES[curU]!;
    dHl[l] = 'success';
    dHl[r + 1] = 'danger';
  }
  const showFinal = s >= 4;
  const fHl: Record<number, Tone> = {};
  if (s === 4) FINAL.forEach((_, i) => (fHl[i] = 'warning'));
  if (s === 5) [1, 2, 3].forEach((i) => (fHl[i] = 'success'));
  // naive picture on step 0: looping over the first range
  const naive = s === 0;

  return (
    <>
      <SceneTitle sub="add v to a whole range with two writes">Difference array</SceneTitle>

      {UPDATES.map(([l, r, v], i) => (
        <Box key={`u${i}`} x={UX(i)} y={UY} w={230} h={64} mono label={`+${v} to [${l}..${r}]`} labelSize="sm" tone={i === curU ? 'accent' : i < k ? 'muted' : 'ink'} fill={i === curU ? 'soft' : 'surface'} />
      ))}
      <Label x={110} y={UY - 52} size="xs" tone="faint" anchor="start">range updates</Label>

      {/* arrows from the current update to its two marks */}
      {curU >= 0 && (
        <>
          <Arrow key={`p${curU}`} from={[UX(curU) - 40, UY + 34]} to={[cx(UPDATES[curU]![0]), DY - 46]} tone="success" draw />
          <Arrow key={`m${curU}`} from={[UX(curU) + 40, UY + 34]} to={[cx(UPDATES[curU]![1] + 1), DY - 46]} tone="danger" draw delay={0.4} />
        </>
      )}

      <Cells values={d} x={X} y={DY} cell={CELL} gap={GAP} highlight={dHl} show={!naive} />
      <Label x={X - 18} y={DY} size="sm" mono tone="info" anchor="end" show={!naive}>d</Label>
      <Label x={cx(N)} y={DY + 88} size="xs" tone="faint" show={s >= 1 && s <= 3}>extra slot</Label>

      {/* naive: loop over every item of the range */}
      <Cells values={[0, 2, 2, 2, 0, 0]} x={X} y={DY} cell={CELL} gap={GAP} highlight={{ 1: 'accent', 2: 'accent', 3: 'accent' }} show={naive} />
      <Label x={500} y={DY + 90} size="sm" tone="muted" show={naive}>looping: one write per item in the range, O(n) per update</Label>

      <Cells values={FINAL} x={X} y={FY} cell={CELL} gap={GAP} highlight={fHl} stagger={0.3} show={showFinal} />
      <Label x={X - 18} y={FY} size="sm" mono tone="warning" anchor="end" show={showFinal}>final</Label>
      {FINAL.map((_, i) => (
        <Arrow key={`f${i}`} from={[cx(i), DY + 80]} to={[cx(i), FY - 46]} tone="faint" show={s === 4} delay={0.3 * i} draw />
      ))}
      <Brace x1={cx(1) - 40} x2={cx(3) + 40} y={FY + 64} label="+2 starts at 1, cancelled at 4" tone="success" show={s === 5} />
      <Label x={500} y={FY + 100} size="sm" tone="success" weight={620} show={s === 6}>each update O(1) + one O(n) pass = O(n + q)</Label>
    </>
  );
}

export default defineChapter({
  title: 'Mark the edges, sum at the end',
  steps: [
    { caption: 'Six items, all 0, and a list of updates like "add 2 to every item from index 1 to 3". Looping over each range costs one write per item: O(n) per update, O(n · q) for q updates.', duration: 10500 },
    { caption: 'Instead keep a **difference array** `d` with one extra slot. For "+2 to [1..3]" write only the edges: **+2 at index 1**, where the range starts, and **−2 at index 4**, just after it ends.', duration: 11000 },
    { caption: '"+3 to [2..5]": +3 at index 2 and −3 at index 6. The range runs to the last item, so its −3 lands in the extra slot.', duration: 9000 },
    { caption: '"+1 to [0..1]": +1 at index 0 and −1 at index 2, which already holds 3, so it becomes 2. Every update cost **two writes**, however long its range.', duration: 10000 },
    {
      caption: 'Now take a **running total** of `d`, left to right: 1, 3, 5, 5, 3, 3. That running total is the prefix sum, and it is the final array.',
      duration: 10500,
      checkpoint: { prompt: 'd = [1, 2, 2, 0, −2, 0, −3]. What is the final value at index 2, the running total of d[0..2]?', options: ['2', '5', '3'], answer: 1, explanation: '1 + 2 + 2 = 5. Check: index 2 is inside "+2 to [1..3]" and "+3 to [2..5]", and outside "+1 to [0..1]": 2 + 3 = 5.' },
    },
    { caption: 'Why it works: the +2 at index 1 raises every running total from there on. The −2 at index 4 takes it away again, so only items 1 to 3 keep the +2. Updates simply add up.', duration: 10500 },
    { caption: 'Cost: each update is O(1) and the final pass is O(n), so **O(n + q)** in total. A prefix sum makes range **reads** fast; a difference array makes range **writes** fast. They are opposites.', duration: 10500 },
    { caption: 'Interview answer: for each range update add v at l and subtract v at r + 1, O(1). One prefix-sum pass at the end restores the values: q updates on n items cost O(n + q).', duration: 9500 },
  ],
  Scene,
});
