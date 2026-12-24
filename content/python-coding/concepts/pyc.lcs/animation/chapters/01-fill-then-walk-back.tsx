'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: cell being worked on accent · cells it reads info · matched letters success · substring trap danger
 */

const FILL = 'for i in range(1, len(a) + 1):\n    for j in range(1, len(b) + 1):\n        if a[i-1] == b[j-1]:\n            dp[i][j] = dp[i-1][j-1] + 1\n        else:\n            dp[i][j] = max(dp[i-1][j],\n                           dp[i][j-1])';
const WALK = 'i, j, out = len(a), len(b), ""\nwhile i and j:\n    if a[i-1] == b[j-1]:\n        out = a[i-1] + out\n        i, j = i - 1, j - 1\n    elif dp[i-1][j] >= dp[i][j-1]:\n        i -= 1\n    else:\n        j -= 1';
const S1 = 'STONE';
const S2 = 'ONSET';
const DP: number[][] = Array.from({ length: 6 }, () => Array<number>(6).fill(0));
for (let i = 1; i <= 5; i++)
  for (let j = 1; j <= 5; j++)
    DP[i]![j] = S1[i - 1] === S2[j - 1] ? DP[i - 1]![j - 1]! + 1 : Math.max(DP[i - 1]![j]!, DP[i]![j - 1]!);

const C = 45;
const GX = 712;
const GY = 200;
const cx = (j: number) => GX + j * C;
const cy = (i: number) => GY + i * C;
type RC = [number, number];
/** Path of the walk back, in order. */
const PATH: RC[] = [[5, 5], [5, 4], [4, 3], [4, 2], [3, 1], [2, 0]];
const MATCHES: RC[] = [[5, 4], [4, 2], [3, 1]];
const OY = 625;
const ox = (k: number) => 130 + k * 82;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  /** Rows filled (0 = only the zero edges). */
  const rows = c.pick({ 0: -1, 1: 0, 2: 1, 3: 2, 4: 5 });
  const walked = c.pick({ 0: 0, 5: 2, 6: 3, 7: 4, 8: 5, 9: 6 });
  const got = c.pick({ 0: 0, 6: 1, 7: 2, 8: 3 });
  const walking = s >= 5;
  const cur: RC | null = s === 2 ? [1, 3] : s === 3 ? [2, 4] : s === 4 ? [5, 5] : null;
  const reads: RC[] = s === 2 ? [[0, 2]] : s === 3 ? [[1, 4], [2, 3]] : [];
  const seen = PATH.slice(0, walked);
  const isIn = (l: RC[], i: number, j: number) => l.some(([r, k]) => r === i && k === j);
  const toneOf = (i: number, j: number): Tone | null => {
    if (cur && cur[0] === i && cur[1] === j) return 'accent';
    if (isIn(reads, i, j)) return 'info';
    if (walking && isIn(MATCHES.slice(0, got), i, j)) return 'success';
    if (walking && isIn(seen, i, j)) return 'accent';
    return null;
  };
  const m = MATCHES[got - 1];
  const collecting = c.during(6, 8) && m;
  const letters = 'ONE'.split('');

  return (
    <>
      <SceneTitle sub="letters in the same order, gaps allowed">Longest common subsequence</SceneTitle>
      <CodeBlock
        key={walking ? 'walk' : 'fill'}
        x={30}
        y={125}
        w={626}
        lineH={walking ? 31 : 36}
        title={walking ? '2. walk back' : '1. fill the table'}
        code={walking ? WALK : FILL}
        focus
        highlight={c.pick<number[]>({ 0: [], 1: [1, 2], 2: [3, 4], 3: [5, 6, 7], 4: [1, 2], 5: [1, 8, 9], 6: [3, 4, 5], 7: [3, 4, 5, 8, 9], 8: [3, 4, 5], 9: [], 10: [] })}
      />

      {S2.split('').map((ch, j) => (
        <Label key={`c${j}`} x={cx(j + 1)} y={GY - C + 4} size="sm" mono weight={700} tone={(cur && cur[1] === j + 1) || (walking && MATCHES.slice(0, got).some(([, k]) => k === j + 1)) ? (walking ? 'success' : 'accent') : 'muted'}>{ch}</Label>
      ))}
      {S1.split('').map((ch, i) => (
        <Label key={`r${i}`} x={GX - C + 4} y={cy(i + 1)} size="sm" mono weight={700} tone={(cur && cur[0] === i + 1) || (walking && MATCHES.slice(0, got).some(([k]) => k === i + 1)) ? (walking ? 'success' : 'accent') : 'muted'}>{ch}</Label>
      ))}
      {DP.map((row, i) => row.map((v, j) => {
        const t = toneOf(i, j);
        const newRow = (s === 2 && i === 1) || (s === 3 && i === 2) || (s === 4 && i >= 3);
        return (
          <g key={`${i}${j}`}>
            <Box x={cx(j)} y={cy(i)} w={C - 4} h={C - 4} radius={6} tone={t ?? 'faint'} fill={t ? 'soft' : 'surface'} strokeWidth={t ? 'base' : 'hair'} show={s >= 1} />
            <Label x={cx(j)} y={cy(i)} size="sm" mono tone={t ?? 'ink'} weight={t ? 700 : 500} show={i <= rows} delay={newRow ? 0.3 + j * 0.25 + (s === 4 ? (i - 3) * 1.4 : 0) : 0}>{String(v)}</Label>
          </g>
        );
      }))}
      {walking && seen.slice(1).map(([r, k], n) => {
        const [pr, pk] = PATH[n]!;
        const diag = pr !== r;
        return <Arrow key={`p${n}`} from={[cx(pk), cy(pr)]} to={[cx(k), cy(r)]} trim={diag ? [21, 21] : [16, 16]} tone={diag ? 'success' : 'accent'} width="bold" delay={n === seen.length - 2 ? 0.9 : 0.2} />;
      })}

      <Label key={`n${s}`} x={690} y={512} anchor="start" size="sm" tone={c.during(6, 8) ? 'success' : 'muted'} wrap={280} show={s >= 1 && s <= 8} delay={0.5}>
        {c.pick({ 1: 'edges: empty string, so 0', 2: 'S = S: diagonal 0, plus 1', 3: 'T and E differ: larger of 1 and 1', 4: 'corner = 3: the best length', 5: 'E and T differ: left 3 beats up 2', 6: 'E = E: collect E', 7: 'go left, then N = N: collect N', 8: 'O = O: collect O' })}
      </Label>

      <Label x={ox(0) - 36} y={OY - 62} anchor="start" size="sm" mono tone="muted" show={walking}>out</Label>
      {letters.map((ch, k) => {
        const n = 2 - k;
        return (
          <g key={ch}>
            <Box x={ox(k)} y={OY} w={72} h={72} dashed tone="faint" fill="none" show={walking && s <= 10} />
            <Box x={ox(k)} y={OY} w={72} h={72} label={ch} mono tone="success" fill="soft" show={got > n} delay={collecting && got === n + 1 ? 2 : 0} />
          </g>
        );
      })}
      {collecting && <Travel key={`t${s}`} path={[[GX - C, cy(m[0])], [ox(3 - got), OY]]} label={S1[m[0] - 1]} tone="success" delay={0.9} duration={1.1} absorb />}
      <Label x={420} y={OY - 18} anchor="start" size="sm" tone="success" weight={650} show={s >= 9}>subsequence: ONE, length 3</Label>
      <Label x={420} y={OY + 22} anchor="start" size="sm" tone="danger" show={s >= 9} delay={0.6}>substring, no gaps: only ON, length 2</Label>
      <Label x={94} y={705} anchor="start" size="sm" tone="muted" show={s >= 10}>table: O(m × n) · walk back: at most m + n steps</Label>
      <Label x={55} y={560} anchor="start" size="sm" tone="muted" wrap={560} show={s === 0}>a = STONE, b = ONSET. Which letters appear in both, in the same order?</Label>
    </>
  );
}

export default defineChapter({
  title: 'Find the longest common subsequence of two strings',
  steps: [
    { caption: 'A **subsequence** keeps letters in their order but may skip some. We want the longest one that STONE and ONSET share, as text.' },
    { caption: 'Build a table. A cell holds the best length for the **first letters** of each word up to that row and column. The edges are 0: an empty string shares nothing.', duration: 9000 },
    { caption: 'Row S. When the two letters are **equal**, take the diagonal cell and add 1. S meets S, so 0 + 1 = 1.', duration: 7500 },
    { caption: 'Row T. When the letters **differ**, take the larger of the cell above and the cell to the left. T against E: both are 1, so 1.', duration: 8500 },
    { caption: 'Fill the remaining rows by the same two rules. The bottom-right corner says **3**. But which three letters?', duration: 8500 },
    { caption: 'Walk back from the corner. E and T differ, so step to the larger neighbour: left has 3, above has 2. Go left.', duration: 8000 },
    {
      caption: 'E and E are **equal**, so E belongs to the answer. Collect it, then step diagonally.',
      duration: 7000,
      checkpoint: {
        prompt: 'The walk stands where row E meets column E. What happens?',
        options: ['Step left again', 'Collect E and step diagonally', 'Stop, the answer is found'],
        answer: 1,
        explanation: 'Equal letters got their value from the diagonal plus 1, so that letter is part of the answer.',
      },
    },
    { caption: 'N and S differ: step left. N and N are equal: put N **in front**, because we are walking backwards.', duration: 7500 },
    { caption: 'O and O are equal. Collect O, and the next diagonal step reaches the edge.', duration: 6500 },
    { caption: 'The answer is **ONE**. Do not confuse it with a **substring**, which allows no gaps: there the best is only ON.', duration: 8000 },
    { caption: 'In the interview: equal letters extend the **diagonal**, different letters take the **larger neighbour**, and the walk back recovers the letters. O(m × n) for lengths m and n.' },
  ],
  Scene,
});
