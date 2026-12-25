'use client';
import { Arrow, Label, Matrix, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the cell being filled accent · cells it reads (diagonal / above / left) warning
 *   empty-prefix base row and column info · matched letters and the traced path success
 */

const A = 'ACE'; // rows
const B = 'ABCDE'; // columns
const M = A.length;
const N = B.length;
const L: number[][] = Array.from({ length: M + 1 }, () => Array(N + 1).fill(0));
for (let i = 1; i <= M; i++)
  for (let j = 1; j <= N; j++) L[i]![j] = A[i - 1] === B[j - 1] ? L[i - 1]![j - 1]! + 1 : Math.max(L[i - 1]![j]!, L[i]![j - 1]!);
const E: number[][] = Array.from({ length: M + 1 }, (_, i) => Array.from({ length: N + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
for (let i = 1; i <= M; i++)
  for (let j = 1; j <= N; j++) E[i]![j] = A[i - 1] === B[j - 1] ? E[i - 1]![j - 1]! : 1 + Math.min(E[i - 1]![j]!, E[i]![j - 1]!, E[i - 1]![j - 1]!);

// traceback for LCS
const PATH: [number, number][] = [];
const MATCHES: [number, number][] = [];
{
  let i = M;
  let j = N;
  PATH.push([i, j]);
  while (i > 0 && j > 0) {
    if (A[i - 1] === B[j - 1]) {
      MATCHES.push([i, j]);
      i--;
      j--;
    } else if (L[i - 1]![j]! >= L[i]![j - 1]!) i--;
    else j--;
    PATH.push([i, j]);
  }
}

const CELL = 84;
const MX = 330;
const MY = 250;
const ctr = (r: number, c: number): [number, number] => [MX + c * CELL + CELL / 2, MY + r * CELL + CELL / 2];

// step -> rows of the LCS table filled (row 0 always once shown)
const ROWS: Record<number, number> = { 0: 0, 1: 1, 2: 1, 3: 2, 4: 3, 5: 4 };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const rows = c.pick(ROWS);
  const edit = s === 7;
  const lcsData = L.map((row, r) => row.map((v, cc) => (r < rows || cc === 0 ? v : r === 1 && s === 2 && cc === 1 ? v : '·')));
  const data = edit ? E : lcsData;

  const hl: { r: number; c: number; tone: Tone }[] = [];
  if (s === 1) {
    for (let j = 0; j <= N; j++) hl.push({ r: 0, c: j, tone: 'info' });
    for (let i = 1; i <= M; i++) hl.push({ r: i, c: 0, tone: 'info' });
  }
  if (s === 2) hl.push({ r: 0, c: 0, tone: 'warning' }, { r: 1, c: 1, tone: 'accent' });
  if (s === 3) hl.push({ r: 0, c: 2, tone: 'warning' }, { r: 1, c: 1, tone: 'warning' }, { r: 1, c: 2, tone: 'accent' });
  if (s === 4) hl.push({ r: 1, c: 2, tone: 'warning' }, { r: 2, c: 3, tone: 'accent' });
  if (s === 5) hl.push({ r: 2, c: 4, tone: 'warning' }, { r: 3, c: 5, tone: 'accent' });
  if (s === 6) PATH.forEach(([r, cc]) => hl.push({ r, c: cc, tone: MATCHES.some(([a, b]) => a === r && b === cc) ? 'success' : 'warning' }));
  if (edit) hl.push({ r: M, c: N, tone: 'success' });

  const rowTone = (i: number): Tone => (s === 6 && MATCHES.some(([r]) => r === i + 1) ? 'success' : (s === 2 && i === 0) || (s === 3 && i === 0) || (s === 4 && i === 1) || (s === 5 && i === 2) ? 'accent' : 'muted');
  const colTone = (j: number): Tone => (s === 6 && MATCHES.some(([, cc]) => cc === j + 1) ? 'success' : (s === 2 && j === 0) || (s === 3 && j === 1) || (s === 4 && j === 2) || (s === 5 && j === 4) ? 'accent' : 'muted');

  return (
    <>
      <SceneTitle sub="dp[i][j]: first i letters of one, first j of the other">Two-sequence DP</SceneTitle>

      <Label x={MX + ((N + 1) * CELL) / 2} y={MY - 75} size="sm" mono tone="muted">{edit ? 'dp[i][j] = fewest edits a[:i] → b[:j]' : 'dp[i][j] = LCS of a[:i] and b[:j]'}</Label>
      {B.split('').map((ch, j) => (
        <Label key={`b${j}`} x={ctr(0, j + 1)[0]} y={MY - 28} size="md" mono weight={650} tone={colTone(j)}>{ch}</Label>
      ))}
      {A.split('').map((ch, i) => (
        <Label key={`a${i}`} x={MX - 30} y={ctr(i + 1, 0)[1]} size="md" mono weight={650} tone={rowTone(i)}>{ch}</Label>
      ))}
      <Label x={ctr(0, 0)[0]} y={MY - 28} size="xs" tone="faint">""</Label>
      <Label x={MX - 30} y={ctr(0, 0)[1]} size="xs" tone="faint">""</Label>
      <Matrix data={data} x={MX} y={MY} cell={CELL} brackets={false} highlight={hl} show={s >= 1} />

      {/* reads */}
      <Arrow from={ctr(0, 0)} to={ctr(1, 1)} trim={30} tone="warning" show={s === 2} draw />
      <Arrow from={ctr(0, 2)} to={ctr(1, 2)} trim={30} tone="warning" show={s === 3} draw />
      <Arrow from={ctr(1, 1)} to={ctr(1, 2)} trim={30} tone="warning" show={s === 3} draw delay={0.3} />
      <Arrow from={ctr(1, 2)} to={ctr(2, 3)} trim={30} tone="warning" show={s === 4} draw />
      <Arrow from={ctr(2, 4)} to={ctr(3, 5)} trim={30} tone="warning" show={s === 5} draw />
      {PATH.slice(0, -1).map(([r, cc], k) => {
        const [nr, nc] = PATH[k + 1]!;
        return <Arrow key={`p${k}`} from={ctr(r, cc)} to={ctr(nr, nc)} trim={30} tone="success" show={s === 6} draw delay={k * 0.4} />;
      })}

      <Label x={500} y={650} size="sm" tone="success" show={s === 0} wrap={880}>A, C, E appear in this order in both strings: a common subsequence of length 3</Label>
      <Label x={500} y={650} size="sm" tone="info" show={s === 1}>row 0 and column 0: an empty prefix shares nothing → 0</Label>
      <Label x={500} y={650} size="sm" mono tone="accent" show={s === 2}>A = A → diagonal + 1 = 1</Label>
      <Label x={500} y={650} size="sm" mono tone="accent" show={s === 3}>A ≠ B → max(above 0, left 1) = 1</Label>
      <Label x={500} y={650} size="sm" mono tone="accent" show={s === 4}>C = C → diagonal 1 + 1 = 2</Label>
      <Label x={500} y={650} size="sm" mono tone="accent" show={s === 5}>E = E → diagonal 2 + 1 = 3</Label>
      <Label x={500} y={650} size="sm" tone="success" weight={620} show={s === 6}>walk back: diagonal on a match, else toward the larger · E, C, A → ACE</Label>
      <Label x={500} y={650} size="sm" mono tone="accent" show={edit} wrap={900}>match: diagonal · else 1 + min(above: delete, left: insert, diagonal: replace)</Label>
      <Label x={500} y={650} size="sm" tone="success" weight={620} show={s === 8}>match: diagonal + 1 · mismatch: max(above, left) · O(m × n)</Label>
    </>
  );
}

export default defineChapter({
  title: 'A grid of prefixes',
  steps: [
    { caption: 'Two strings, `"ACE"` and `"ABCDE"`. Their **longest common subsequence** (LCS) is the longest set of letters that appear in the same order in both, gaps allowed. Here it is `ACE`. How does DP find it?', duration: 11500 },
    { caption: 'Build a grid. `dp[i][j]` = the LCS length of the **first i letters** of one string and the **first j letters** of the other. Row 0 and column 0 stand for an empty prefix, which shares nothing: 0.', duration: 12000 },
    { caption: 'Each cell only compares the **last letters** of its two prefixes. "A" and "A" are equal, so that letter can end the common subsequence: take the **diagonal** (both prefixes without it) and add 1.', duration: 12000 },
    { caption: '"A" and "AB" end in different letters, so at least one of them is not used. Drop either one and keep the better: the max of the cell **above** and the cell to the **left**. Row A fills with 1s.', duration: 12000 },
    { caption: 'Row C, row by row like any grid DP. At "AC" vs "ABC" the last letters match: diagonal 1 + 1 = **2**. Mismatches copy the larger neighbour.', duration: 11000 },
    {
      caption: 'Row E. At the corner, "ACE" vs "ABCDE": E matches E, so diagonal 2 + 1 = **3**. The LCS length is 3.',
      duration: 10500,
      checkpoint: { prompt: 'The corner compares "ACE" with "ABCDE". The last letters match, and the diagonal cell holds 2. What goes in the corner?', options: ['2', '3', '5'], answer: 1, explanation: 'A match takes the diagonal and adds 1: 2 + 1 = 3.' },
    },
    { caption: 'To get the letters, walk back from the corner: on a match step diagonally and collect the letter, otherwise step toward the larger neighbour. You collect E, C, A: reversed, **ACE**.', duration: 11500 },
    { caption: '**Edit distance** fills the same grid: `dp[i][j]` = fewest inserts, deletes or replacements turning one prefix into the other. Row 0 and column 0 count letters. Match: diagonal. Otherwise 1 + the min of above, left and diagonal. "ACE" → "ABCDE" takes 2 inserts.', duration: 14000 },
    { caption: 'Interview answer: `dp[i][j]` is the answer for the first i letters of one string and the first j of the other. LCS: match → diagonal + 1, mismatch → max(above, left). O(m × n) time.', duration: 10500 },
  ],
  Scene,
});
