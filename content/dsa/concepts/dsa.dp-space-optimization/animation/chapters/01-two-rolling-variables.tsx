'use client';
import { Box, Cells, CodeBlock, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the new value being computed accent · the two values it reads (a, b) warning
 *   cells never read again faint · a wrong update danger · the answer success
 */

const N = 6;
const DP: number[] = [1, 1];
for (let i = 2; i <= N; i++) DP.push(DP[i - 1]! + DP[i - 2]!);

const CODE = `def climb(n):
    a, b = 1, 1
    for _ in range(2, n + 1):
        a, b = b, a + b
    return b`;

const CELL = 80;
const GAP = 30;
const X0 = 130;
const cx = (i: number) => X0 + i * (CELL + GAP) + CELL / 2; // 170 + 110 i
const CY = 310;
const PY = 450; // rolling variables row

// step -> k: a sits under cell k, b under cell k + 1
const K: Record<number, number> = { 0: 0, 2: 0, 3: 1, 4: 1, 5: 5, 6: 5, 7: 5 };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const k = c.pick(K);
  const showPair = s >= 2;
  const wrong = s === 4;

  const hl: Record<number, Tone> = {};
  const dim: number[] = [];
  if (s === 1) {
    hl[2] = 'warning';
    hl[3] = 'warning';
    hl[4] = 'accent';
    dim.push(0, 1);
  }
  if (s >= 2 && s <= 5) {
    hl[k] = 'warning';
    hl[k + 1] = 'warning';
    for (let i = 0; i < k; i++) dim.push(i);
  }
  if (s >= 6) for (let i = 0; i <= N; i++) dim.push(i);

  return (
    <>
      <SceneTitle sub="keep only what the next cell will read">Rolling variables</SceneTitle>

      <Label x={500} y={178} size="sm" tone="muted" show={s === 0}>the full table: n + 1 cells, O(n) space</Label>
      <Label x={500} y={178} size="sm" tone="faint" show={s === 1}>dp[4] reads only dp[3] and dp[2] · dp[0], dp[1] are never read again</Label>
      <Label x={500} y={178} size="sm" tone="danger" weight={620} show={wrong} wrap={860}>two lines: a = b makes a = 2, then b = a + b = 2 + 2 = 4 ✗ (should be 3)</Label>
      <Label x={500} y={178} size="sm" tone="muted" show={s === 5} delay={0.6}>(1, 1) → (1, 2) → (2, 3) → (3, 5) → (5, 8) → (8, 13)</Label>
      <Label x={500} y={178} size="sm" tone="success" weight={620} show={s === 6}>time O(n) · space O(n) → O(1) · grid DP: keep one previous row</Label>
      <Label x={500} y={178} size="sm" tone="success" weight={620} show={s === 7}>a, b = b, a + b</Label>

      <Cells values={DP} x={X0} y={CY} cell={CELL} gap={GAP} highlight={hl} dim={dim} label={s >= 6 ? 'the table is no longer needed' : 'dp[i] = ways to reach stair i'} />

      {/* rolling pair */}
      <Box x={cx(k)} y={PY} w={CELL + 10} h={70} tag="a" label={String(DP[k])} mono tone="warning" fill="soft" show={showPair && !wrong} />
      <Box x={cx(k + 1)} y={PY} w={CELL + 10} h={70} tag="b" label={String(DP[k + 1])} mono tone={s >= 5 ? 'success' : 'warning'} fill="soft" show={showPair && !wrong} glow={s === 5} glowTone="success" />

      {/* step 3: compute a + b and slide */}
      <Travel key={`sum${s}`} path={[[cx(0), PY], [cx(0), PY + 58], [cx(2), PY + 58], [cx(2), PY]]} label="1 + 1 = 2" tone="accent" duration={1.4} show={s === 3} absorb />

      {/* step 4: the wrong two-line update */}
      <Box x={cx(1)} y={PY} w={CELL + 10} h={70} tag="a = b" label="2" mono tone="danger" fill="soft" show={wrong} />
      <Box x={cx(2)} y={PY} w={CELL + 10} h={70} tag="b = a + b" label="4" mono tone="danger" fill="soft" show={wrong} delay={0.8} />

      <CodeBlock x={60} y={530} w={620} lineH={34} code={CODE} highlight={c.pick({ 0: [], 2: [2], 3: [4], 4: [4], 5: [3, 4, 5], 6: [], 7: [4] })} focus={s >= 2 && s <= 5} />
      <Label x={830} y={600} size="sm" mono tone="warning" show={s === 2}>{'a = dp[i-2]\nb = dp[i-1]'}</Label>
      <Label x={830} y={600} size="sm" tone="muted" show={s === 3} wrap={260}>right side first, using the old a and b</Label>
      <Label x={830} y={600} size="sm" tone="danger" show={wrong} wrap={260}>a was overwritten before b used it</Label>
      <Label x={830} y={600} size="sm" tone="success" show={s === 5}>return b → 13</Label>
    </>
  );
}

export default defineChapter({
  title: 'Two rolling variables',
  steps: [
    { caption: 'Climbing stairs filled as a table: one cell per stair, `dp[6] = 13`. That table costs O(n) memory. Do we need all of it?', duration: 8500 },
    { caption: 'Watch what one cell reads: `dp[4]` uses only `dp[3]` and `dp[2]`. Cells further back are **never read again**. Only a window of two cells matters.', duration: 10000 },
    { caption: 'So drop the table and keep two **rolling variables**: `a` holds `dp[i-2]`, `b` holds `dp[i-1]`. Both start at the base cases, 1 and 1.', duration: 9500 },
    { caption: 'Each step computes the new value `a + b = 2`, then slides the pair one place right: the old `b` becomes `a`, the new value becomes `b`. In Python that is one line: `a, b = b, a + b`.', duration: 11500 },
    {
      caption: 'Split into two lines, it breaks: `a = b` overwrites `a`, so `b = a + b` adds the new `a` to itself and gets 4 instead of 3. Update with the **old** values: tuple assignment, or a temporary variable.',
      duration: 12500,
      checkpoint: { prompt: 'Now a = 1, b = 2. If you write `a = b` and then `b = a + b` on separate lines, what does b become?', options: ['3', '4', '2'], answer: 1, explanation: 'After `a = b`, a is already 2, so `b = a + b` gives 2 + 2 = 4. The tuple form `a, b = b, a + b` computes the right side from the old values first and gives 3.' },
    },
    { caption: 'The pair slides to the end: (2, 3), (3, 5), (5, 8), (8, 13). When the loop stops, `b` holds `dp[6]` = **13**.', duration: 10000 },
    { caption: 'Same O(n) time, but O(1) space: two numbers instead of a table. It works whenever a cell reads a fixed number of recent cells; a grid DP that reads only the row above keeps **one row**. The catch: without the table you cannot trace back the choices.', duration: 13000 },
    { caption: 'Interview answer: each cell only reads the last two, so I keep two rolling variables and slide them with `a, b = b, a + b`. O(n) time, O(1) space; a grid DP keeps one row.', duration: 10000 },
  ],
  Scene,
});
