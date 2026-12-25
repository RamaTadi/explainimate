'use client';
import { Brace, Cells, Label, Matrix, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the range being solved accent · left half info · right half warning
 *   base cases (single piles) faint · the best split / answer success
 */

const PILES = [3, 1, 4, 2];
const n = PILES.length;
const PRE = [0];
PILES.forEach((x) => PRE.push(PRE[PRE.length - 1]! + x));
const total = (i: number, j: number) => PRE[j + 1]! - PRE[i]!;
const DP: number[][] = Array.from({ length: n }, () => Array(n).fill(0));
const SPLITS: Record<string, { k: number; v: number }[]> = {};
for (let len = 2; len <= n; len++)
  for (let i = 0; i + len - 1 < n; i++) {
    const j = i + len - 1;
    const opts = [];
    for (let k = i; k < j; k++) opts.push({ k, v: DP[i]![k]! + DP[k + 1]![j]! });
    SPLITS[`${i},${j}`] = opts;
    DP[i]![j] = Math.min(...opts.map((o) => o.v)) + total(i, j);
  }

const CELL = 80;
const PGAP = 22;
const PX0 = 60;
const pcx = (i: number) => PX0 + i * (CELL + PGAP) + CELL / 2;
const PY = 220;
const MX = 560;
const MY = 270;
const MC = 92;

// step -> longest range length filled in the table
const LEN: Record<number, number> = { 0: 0, 1: 1, 2: 2, 3: 3, 4: 3, 5: 4 };
// step -> range in focus [i, j]
const FOCUS: Record<number, [number, number]> = { 3: [0, 2], 5: [0, 3] };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const len = c.pick(LEN);
  const focus = FOCUS[s];
  const data = DP.map((row, i) => row.map((v, j) => (j < i ? '' : j - i + 1 <= len ? v : '·')));

  const hl: { r: number; c: number; tone: Tone }[] = [];
  if (s === 1) for (let i = 0; i < n; i++) hl.push({ r: i, c: i, tone: 'info' });
  if (s === 2) for (let i = 0; i + 1 < n; i++) hl.push({ r: i, c: i + 1, tone: 'accent' });
  if (focus) {
    const [fi, fj] = focus;
    const best = SPLITS[`${fi},${fj}`]!.reduce((a, b) => (b.v < a.v ? b : a));
    hl.push({ r: fi, c: best.k, tone: 'info' }, { r: best.k + 1, c: fj, tone: 'warning' }, { r: fi, c: fj, tone: s === 5 ? 'success' : 'accent' });
  }
  if (s === 4) for (let d = 0; d < n; d++) for (let i = 0; i + d < n; i++) if (d === 2) hl.push({ r: i, c: i + d, tone: 'accent' });
  if (s >= 6) hl.push({ r: 0, c: n - 1, tone: 'success' });

  const pileHl: Record<number, Tone> = {};
  if (focus) for (let k = focus[0]; k <= focus[1]; k++) pileHl[k] = 'accent';
  if (s === 0) {
    pileHl[0] = 'info';
    pileHl[1] = 'info';
    pileHl[2] = 'warning';
    pileHl[3] = 'warning';
  }

  const best3 = SPLITS['0,3']!;

  return (
    <>
      <SceneTitle sub="best answer for each range, from every split point">Interval DP</SceneTitle>

      <Cells values={PILES} x={PX0} y={PY} cell={CELL} gap={PGAP} highlight={pileHl} label="piles" />

      {/* step 0: two orders */}
      <Label x={60} y={340} size="sm" mono tone="success" anchor="start" show={s === 0} delay={0.3}>(3+1) (4+2) (4+6): 4 + 6 + 10 = 20</Label>
      <Label x={60} y={385} size="sm" mono tone="danger" anchor="start" show={s === 0} delay={1}>(1+4) (3+5) (8+2): 5 + 8 + 10 = 23</Label>

      {/* step 1: the last merge splits the range */}
      <Brace x1={pcx(0) - 40} x2={pcx(1) + 40} y={PY + 70} label="i..k" tone="info" show={s === 1} />
      <Brace x1={pcx(2) - 40} x2={pcx(3) + 40} y={PY + 70} label="k+1..j" tone="warning" show={s === 1} />
      <Label x={60} y={420} size="sm" tone="muted" anchor="start" show={s === 1} wrap={420}>the last merge joins a pile built from i..k with one built from k+1..j</Label>

      {/* table */}
      {PILES.map((_, j) => (
        <Label key={`cj${j}`} x={MX + j * MC + MC / 2} y={MY - 24} size="xs" mono tone="faint" show={s >= 1}>{`j=${j}`}</Label>
      ))}
      {PILES.map((_, i) => (
        <Label key={`ri${i}`} x={MX - 30} y={MY + i * MC + MC / 2} size="xs" mono tone="faint" show={s >= 1}>{`i=${i}`}</Label>
      ))}
      <Label x={MX + 2 * MC} y={MY + 4 * MC + 34} size="sm" mono tone="muted" show={s >= 1}>dp[i][j]: cheapest merge of i..j</Label>
      <Matrix data={data} x={MX} y={MY} cell={MC} brackets={false} highlight={hl} show={s >= 1} />

      {/* split candidates */}
      <Label x={60} y={360} size="sm" mono tone="accent" anchor="start" show={s === 2}>{'one split each:\n3+1 = 4 · 1+4 = 5 · 4+2 = 6'}</Label>
      {s === 3 &&
        SPLITS['0,2']!.map((o, k) => (
          <Label key={`s3-${k}`} x={60} y={340 + k * 44} size="sm" mono anchor="start" tone={o.v === 4 ? 'success' : 'muted'} delay={k * 0.4}>{`split after ${o.k}: ${DP[0]![o.k]} + ${DP[o.k + 1]![2]} = ${o.v}`}</Label>
        ))}
      <Label x={60} y={440} size="sm" mono tone="accent" anchor="start" show={s === 3} delay={1}>{`best 4 + total ${total(0, 2)} = ${DP[0]![2]}`}</Label>
      <Label x={60} y={400} size="sm" tone="accent" anchor="start" show={s === 4} wrap={440}>fill by length: every split makes two shorter ranges, already in the table</Label>
      {s === 5 &&
        best3.map((o, k) => (
          <Label key={`s5-${k}`} x={60} y={330 + k * 44} size="sm" mono anchor="start" tone={o.v === 10 ? 'success' : 'muted'} delay={k * 0.4}>{`split after ${o.k}: ${DP[0]![o.k]} + ${DP[o.k + 1]![3]} = ${o.v}`}</Label>
        ))}
      <Label x={60} y={470} size="sm" mono tone="success" anchor="start" show={s === 5} delay={1.4}>{`best 10 + total ${total(0, 3)} = ${DP[0]![3]}`}</Label>
      <Label x={60} y={400} size="sm" tone="muted" anchor="start" show={s === 6} wrap={440}>about n²/2 ranges × up to n splits = O(n³) · matrix chain and burst balloons share this shape</Label>
      <Label x={60} y={400} size="sm" tone="success" weight={620} anchor="start" show={s === 7} wrap={440}>range state · try every split · fill short to long</Label>
    </>
  );
}

export default defineChapter({
  title: 'Try every split',
  steps: [
    { caption: 'Piles of stones: 3, 1, 4, 2. Merge two **neighbouring** piles at a time; each merge costs the size of the new pile. The order matters: one order costs 20, another 23. What is the cheapest?', duration: 11500 },
    { caption: 'Think about the **last** merge of a range. It joins a pile built from `i..k` with a pile built from `k+1..j`, for some **split point** `k`. So the state is a range: `dp[i][j]` = cheapest cost to merge piles i..j. A single pile costs 0.', duration: 13000 },
    { caption: 'Ranges of length 2 have only one split: merge the two piles. `dp` = their total: 4, 5 and 6.', duration: 9000 },
    { caption: 'Range 0..2 (3, 1, 4): split after pile 0 costs 0 + 5, after pile 1 costs 4 + 0. Take the cheaper, 4, then add the last merge, which always costs the whole range\'s total, 8: **12**.', duration: 13000 },
    { caption: 'The **fill order** is by length, not row by row: every split creates two shorter ranges, so they are already in the table. The table fills diagonal by diagonal toward the top-right corner.', duration: 11000 },
    {
      caption: 'The whole row, 0..3: splits give 0 + 12, **4 + 6** and 12 + 0. The best is 10: merge (3, 1) and (4, 2) separately, then join them. Plus the total 10: **20**.',
      duration: 13000,
      checkpoint: { prompt: 'For range 0..3: dp[0][0] + dp[1][3] = 0 + 12, dp[0][1] + dp[2][3] = 4 + 6, dp[0][2] + dp[3][3] = 12 + 0. The total of all piles is 10. What is dp[0][3]?', options: ['20', '22', '10'], answer: 0, explanation: 'The cheapest split costs 4 + 6 = 10, and the last merge costs the total, 10: 10 + 10 = 20.' },
    },
    { caption: 'About n²/2 ranges, each trying up to n splits: **O(n³)** time, O(n²) space. Matrix-chain multiplication and "burst balloons" use the same shape with a different cost for the last step.', duration: 11500 },
    { caption: 'Interview answer: in interval DP, `dp[i][j]` is the best answer for range i..j. Try every split `k` for the last step, combine `dp[i][k]` and `dp[k+1][j]`, and fill ranges by increasing length. O(n³).', duration: 11000 },
  ],
  Scene,
});
