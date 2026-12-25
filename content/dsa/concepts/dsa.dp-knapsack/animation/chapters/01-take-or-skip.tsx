'use client';
import { Arrow, Box, Label, Matrix, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the cell being decided accent · "skip" source (cell above) info
 *   "take" source (above, capacity − w) warning · chosen items / answer success
 */

const NAMES = ['A', 'B', 'C', 'D'];
const W = [1, 3, 4, 5];
const V = [1, 4, 5, 7];
const CAP = 7;
const n = W.length;
const DP: number[][] = Array.from({ length: n + 1 }, () => Array(CAP + 1).fill(0));
for (let i = 1; i <= n; i++)
  for (let c = 0; c <= CAP; c++) {
    DP[i]![c] = DP[i - 1]![c]!;
    if (W[i - 1]! <= c) DP[i]![c] = Math.max(DP[i]![c]!, DP[i - 1]![c - W[i - 1]!]! + V[i - 1]!);
  }
// trace back
const TRACE: { r: number; c: number }[] = [];
const TAKEN: number[] = [];
{
  let c = CAP;
  for (let i = n; i >= 1; i--) {
    TRACE.push({ r: i, c });
    if (DP[i]![c] !== DP[i - 1]![c]) {
      TAKEN.push(i - 1);
      c -= W[i - 1]!;
    }
  }
  TRACE.push({ r: 0, c });
}

const MX = 360;
const MY = 250;
const CELL = 68;
const ctr = (r: number, c: number): [number, number] => [MX + c * CELL + CELL / 2, MY + r * CELL + CELL / 2];

// step -> rows filled (row 0 included)
const ROWS: Record<number, number> = { 0: 0, 1: 2, 3: 3, 4: 4, 5: 5 };
// step -> item being decided
const DECIDING: Record<number, number> = { 1: 0, 2: 1, 3: 1, 4: 2, 5: 3 };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const rows = c.pick(ROWS);
  const data = DP.map((row, r) => row.map((v) => (r < rows ? v : '·')));

  const hl: { r: number; c: number; tone: Tone }[] = [];
  if (s === 2) hl.push({ r: 1, c: 4, tone: 'info' }, { r: 1, c: 1, tone: 'warning' }, { r: 2, c: 4, tone: 'accent' });
  if (s === 3) hl.push({ r: 1, c: 4, tone: 'info' }, { r: 1, c: 1, tone: 'warning' }, { r: 2, c: 4, tone: 'accent' });
  if (s === 4) hl.push({ r: 2, c: 7, tone: 'info' }, { r: 2, c: 3, tone: 'warning' }, { r: 3, c: 7, tone: 'accent' });
  if (s === 5) hl.push({ r: 4, c: 7, tone: 'success' });
  if (s >= 6 && s <= 7) TRACE.forEach((t) => hl.push({ r: t.r, c: t.c, tone: 'success' }));

  const itemTone = (i: number): Tone => {
    if (s === 0 && (i === 3 || i === 0)) return 'warning';
    if (s >= 6 && s <= 7 && TAKEN.includes(i)) return 'success';
    if (DECIDING[s] === i) return 'accent';
    return 'ink';
  };

  return (
    <>
      <SceneTitle sub="each item: take it once, or leave it">0/1 knapsack</SceneTitle>

      {/* items */}
      <Label x={60} y={180} size="sm" tone="muted" anchor="start">items · bag holds 7</Label>
      {NAMES.map((nm, i) => (
        <Box key={nm} x={150} y={MY + (i + 1) * CELL + CELL / 2} w={190} h={56} label={`${nm}  w${W[i]}  $${V[i]}`} mono labelSize="sm" tone={itemTone(i)} fill="soft" />
      ))}

      {/* table */}
      <Label x={MX + (CAP + 1) * CELL / 2} y={MY - 62} size="sm" mono tone="muted" show={s >= 1}>dp[i][c] = best value</Label>
      {Array.from({ length: CAP + 1 }, (_, cc) => (
        <Label key={`c${cc}`} x={ctr(0, cc)[0]} y={MY - 20} size="xs" mono tone="faint" show={s >= 1}>{`c=${cc}`}</Label>
      ))}
      <Label x={MX - 14} y={ctr(0, 0)[1]} size="xs" tone="faint" anchor="end" show={s >= 1}>none</Label>
      <Matrix data={data} x={MX} y={MY} cell={CELL} brackets={false} highlight={hl} show={s >= 1} />

      {/* the two choices */}
      <Arrow from={ctr(1, 4)} to={ctr(2, 4)} trim={26} tone="info" show={s === 2 || s === 3} draw />
      <Arrow from={ctr(1, 1)} to={ctr(2, 4)} trim={26} tone="warning" show={s === 2 || s === 3} draw delay={0.4} />
      <Arrow from={ctr(2, 7)} to={ctr(3, 7)} trim={26} tone="info" show={s === 4} draw />
      <Arrow from={ctr(2, 3)} to={ctr(3, 7)} trim={26} tone="warning" show={s === 4} draw delay={0.4} />
      {TRACE.slice(0, -1).map((t, k) => {
        const nx = TRACE[k + 1]!;
        return <Arrow key={`t${k}`} from={ctr(t.r, t.c)} to={ctr(nx.r, nx.c)} trim={26} tone="success" show={s === 6} draw delay={k * 0.6} />;
      })}

      <Label x={500} y={640} size="sm" tone="warning" show={s === 0} wrap={880}>best value per weight first: D ($7) then A ($1) = $8. Is that the best?</Label>
      <Label x={500} y={640} size="sm" tone="muted" show={s === 1}>row 0: no items, so value 0 for every capacity</Label>
      <Label x={500} y={640} size="sm" mono tone="accent" show={s === 2}>skip: dp[i-1][c] · take: dp[i-1][c − w] + v</Label>
      <Label x={500} y={640} size="sm" mono tone="accent" show={s === 3}>B at c=4: skip 1 · take dp[1][1] + 4 = 5 → 5</Label>
      <Label x={500} y={640} size="sm" mono tone="accent" show={s === 4}>C at c=7: skip 5 · take dp[2][3] + 5 = 4 + 5 = 9 → 9</Label>
      <Label x={500} y={640} size="sm" tone="success" weight={620} show={s === 5}>answer dp[4][7] = 9 (greedy found 8)</Label>
      <Label x={500} y={640} size="sm" tone="success" weight={620} show={s === 6}>D skipped (same as above) · C taken → c = 3 · B taken → c = 0</Label>
      <Label x={500} y={640} size="sm" tone="muted" show={s === 7} wrap={880}>both choices read the row above, so each item is used at most once · O(n × capacity)</Label>
      <Label x={500} y={640} size="sm" tone="success" weight={620} show={s === 8}>max(skip, take) per cell · answer bottom-right · walk back for the items</Label>
    </>
  );
}

export default defineChapter({
  title: 'Take or skip',
  steps: [
    { caption: 'A bag holds weight **7**. Four items, each taken **once or not at all**. Grabbing the best value per weight first takes D then A for $8. Is that really the best?', duration: 10500 },
    { caption: 'Define the state: `dp[i][c]` = the best value using only the **first i items** with capacity `c`. With no items (row 0) every capacity is worth 0. Row A is easy: any capacity of 1 or more fits A, worth 1.', duration: 12500 },
    { caption: 'For item `i` there are two choices. **Skip** it: the best stays `dp[i-1][c]`, straight above. **Take** it: its value plus the best the earlier items can do in the space left, `dp[i-1][c − w] + v`.', duration: 12500 },
    { caption: 'Row B, capacity 4: skipping B keeps 1. Taking B (weight 3) leaves capacity 1, worth 1 from earlier items, so 1 + 4 = **5**. Keep the larger: 5.', duration: 11000 },
    {
      caption: 'Row C, capacity 7: skipping C keeps 5. Taking C (weight 4) leaves capacity 3, worth 4 (item B), so 4 + 5 = **9**. The take wins.',
      duration: 11500,
      checkpoint: { prompt: 'Row C, capacity 7. Skip gives 5. C weighs 4 and is worth 5, and the cell above at capacity 3 holds 4. What does dp[3][7] become?', options: ['5', '9', '10'], answer: 1, explanation: 'Take C: 5 + dp[2][3] = 5 + 4 = 9, which beats skipping (5).' },
    },
    { caption: 'Row D finishes the table. The bottom-right cell, `dp[4][7]`, is **9**: better than the greedy 8.', duration: 9000 },
    { caption: 'Which items? Walk back from the answer. Row D equals the cell above, so D was skipped. Row C differs, so C was taken: jump left by its weight to capacity 3. Row B differs too: taken. **B + C = 9**.', duration: 13000 },
    { caption: 'Why "at most once": both choices read the **row above**, the world before item `i` existed, so an item is never counted twice. The table has (n + 1) × (capacity + 1) cells, each O(1): **O(n × capacity)**.', duration: 12000 },
    { caption: 'Interview answer: `dp[i][c]` is the best value with the first i items and capacity c. For each item, skip it (`dp[i-1][c]`) or take it (`dp[i-1][c-w] + v`) and keep the max. O(n × capacity).', duration: 10500 },
  ],
  Scene,
});
