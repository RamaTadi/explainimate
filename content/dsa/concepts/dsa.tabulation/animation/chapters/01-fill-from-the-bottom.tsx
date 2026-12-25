'use client';
import { Arrow, Box, Cells, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   base cases info · the cell being filled accent · values read from earlier cells warning
 *   a cell that is not ready yet danger · filled cells ink
 */

const N = 7;
const FIB: number[] = [0, 1];
for (let i = 2; i <= N; i++) FIB.push(FIB[i - 1]! + FIB[i - 2]!);

const CODE = `def fib(n):
    if n < 2:
        return n
    dp = [0] * (n + 1)
    dp[1] = 1
    for i in range(2, n + 1):
        dp[i] = dp[i-1] + dp[i-2]
    return dp[n]`;

const CX0 = 110;
const CELL = 80;
const GAP = 20;
const CY = 560;
const cx = (i: number) => CX0 + i * (CELL + GAP) + CELL / 2;

// step -> highest index already filled before this step's new cells; and the new cells
const FILLED: Record<number, number> = { 0: -1, 1: -1, 2: 1, 3: 2, 4: 3, 5: 1, 6: 7, 7: 7, 8: 7 };
const NEW: Record<number, number[]> = { 1: [0, 1], 2: [2], 3: [3], 4: [4, 5, 6, 7] };

const RECIPE = ['the cache becomes an array dp', 'write the base cases into it', 'loop so every cell comes after its inputs', 'replace each recursive call with a lookup'];

const STEP_GAP = 1.6; // seconds between cells filled in one step

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const filled = FILLED[s] ?? 7;
  const fresh = NEW[s] ?? [];
  const values = FIB.map((v, i) => (i <= filled ? v : null));
  const hl: Record<number, Tone> = {};
  if (s >= 2) {
    hl[0] = 'info';
    hl[1] = 'info';
  }
  if (s === 5) {
    hl[5] = 'danger';
    hl[6] = 'danger';
  }
  const showCode = s <= 5 || s === 8;

  return (
    <>
      <SceneTitle sub="smallest cases first, then build upward">Tabulation</SceneTitle>

      <CodeBlock x={60} y={130} w={600} lineH={36} code={CODE} show={showCode} highlight={c.pick({ 0: [], 1: [4, 5], 2: [6, 7], 4: [6, 7, 8], 5: [6], 8: [] })} focus={s >= 1 && s < 8} />

      {/* hook: direction of the two styles */}
      <Arrow from={[cx(7), 640]} to={[cx(4), 640]} tone="muted" label="memoization: start at n, recurse down" labelSize="xs" show={s === 0} labelOffset={26} />
      <Arrow from={[cx(0), 640]} to={[cx(3), 640]} tone="accent" label="tabulation: start at 0, loop up" labelSize="xs" show={s === 0} labelOffset={-26} />

      <Cells values={values} x={CX0} y={CY} cell={CELL} gap={GAP} highlight={hl} label="dp[i] = fib(i)" />

      {/* new values: travel from the two inputs, then land in the cell */}
      {fresh.map((i, k) => {
        const d = k * STEP_GAP;
        const base = i < 2;
        return (
          <g key={`f${s}-${i}`}>
            {!base && <Travel key={`a${s}-${i}`} path={[[cx(i - 1), CY - 45], [cx(i - 1), 470], [cx(i), 470], [cx(i), CY - 45]]} label={String(FIB[i - 1])} tone="warning" delay={d} duration={0.9} absorb />}
            {!base && <Travel key={`b${s}-${i}`} path={[[cx(i - 2), CY - 45], [cx(i - 2), 482], [cx(i), 482], [cx(i), CY - 45]]} label={String(FIB[i - 2])} tone="warning" delay={d + 0.1} duration={1.1} absorb />}
            <Box x={cx(i)} y={CY} w={CELL} h={CELL} radius={8} label={String(FIB[i])} mono tone={base ? 'info' : 'accent'} fill="soft" delay={base ? d * 0.3 : d + 1.2} glow={!base && i === 7} />
          </g>
        );
      })}

      <Label x={500} y={665} size="sm" mono tone="accent" show={s === 2}>dp[2] = dp[1] + dp[0] = 1 + 0 = 1</Label>
      <Label x={500} y={665} size="sm" mono tone="accent" show={s === 3}>dp[3] = dp[2] + dp[1] = 1 + 1 = 2</Label>
      <Label x={500} y={665} size="sm" mono tone="accent" show={s === 4} delay={STEP_GAP * 3 + 1.2}>dp[7] = dp[6] + dp[5] = 8 + 5 = 13</Label>
      <Box x={cx(7)} y={CY} w={CELL} h={CELL} radius={8} label="0" mono tone="danger" fill="soft" show={s === 5} delay={0.8} />
      <Label x={500} y={665} size="sm" tone="danger" weight={620} show={s === 5}>looping 7 → 2: dp[7] reads dp[6] and dp[5] before they exist</Label>
      <Label x={500} y={665} size="sm" tone="success" weight={620} show={s === 6}>each cell computed once, by a loop: O(n) time, O(n) table</Label>

      <Table
        x={70}
        y={140}
        colW={[200, 330, 330]}
        rowH={48}
        columns={['', 'memoization', 'tabulation']}
        rows={[
          ['direction', 'top-down, from n', 'bottom-up, from 0'],
          ['machinery', 'recursion + cache', 'a loop + array'],
          ['computes', 'only cells it reaches', 'every cell'],
          ['call stack', 'grows with n', 'not used'],
        ]}
        highlightCols={{ 2: 'accent' }}
        show={s === 6}
      />
      {RECIPE.map((r, i) => (
        <Label key={r} x={90} y={180 + i * 62} size="sm" anchor="start" tone={i === 3 ? 'accent' : 'ink'} show={s === 7} delay={i * 0.5}>{`${i + 1}. ${r}`}</Label>
      ))}
      <Label x={500} y={672} size="sm" tone="success" weight={620} show={s === 8}>base cases first · inputs before each cell · a loop, not recursion</Label>
    </>
  );
}

export default defineChapter({
  title: 'Fill from the bottom',
  steps: [
    { caption: 'Memoization answers `fib(7)` **top-down**: it starts at 7, recurses down to the smallest cases and caches answers on the way back. **Tabulation** goes the other way: start at the smallest case and build up with a plain loop.', duration: 11000 },
    { caption: 'Make a **table**: an array `dp` with one cell per subproblem, where `dp[i]` means `fib(i)`. First write the **base cases**, the answers known without any work: `dp[0] = 0`, `dp[1] = 1`.', duration: 10000 },
    { caption: 'Now loop upward. For `i = 2`, read the two cells to its left, both already filled, and add them: `dp[2] = 1 + 0 = 1`. No function calls, just two lookups.', duration: 9500 },
    { caption: '`i = 3`: `dp[3] = dp[2] + dp[1] = 2`. Every cell is computed from earlier cells, so whatever it needs is already in the table.', duration: 8500 },
    { caption: 'The loop keeps going: 3, 5, 8, and finally `dp[7] = 8 + 5 = 13`. Each cell is filled **once**, with one addition.', duration: 11000 },
    {
      caption: 'Run the loop from 7 down to 2 instead, and `dp[7]` reads `dp[6]` and `dp[5]` while they still hold 0: the answer comes out wrong. **The fill order must put every cell after its inputs.**',
      duration: 12000,
      checkpoint: { prompt: 'Suppose the loop ran from i = 7 down to 2. What would dp[7] be computed from?', options: ['The correct values 8 and 5', 'Cells that are not filled yet (still 0), so a wrong answer', 'It would recurse to fill them first'], answer: 1, explanation: 'There is no recursion in tabulation. dp[6] and dp[5] are only filled later in that order, so dp[7] reads zeros. Fill so that every cell comes after the cells it reads.' },
    },
    { caption: 'Side by side: both store each answer once, so both are O(n) here. Tabulation trades recursion for a loop, so there is no call stack to overflow, but it fills **every** cell, even ones a memoized version might never reach.', duration: 12000 },
    { caption: 'Turning memoization into a table: the cache becomes an array, write the base cases, loop in an order where inputs come first, and replace each recursive call with a lookup.', duration: 10500 },
    { caption: 'Interview answer: tabulation fills a DP table bottom-up. Base cases first, then a loop in an order where every cell\'s inputs are already computed. Same answers as memoization, without recursion.', duration: 10000 },
  ],
  Scene,
});
