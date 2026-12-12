'use client';
import { Box, Cells, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the amount being filled accent · coins and the cells they read from warning
 *   base case info · greedy's wrong answer danger · the best answer success
 */

const COINS = [1, 3, 4];
const AMOUNT = 6;
const DP: number[] = [0];
for (let a = 1; a <= AMOUNT; a++) DP.push(Math.min(...COINS.filter((c) => c <= a).map((c) => DP[a - c]! + 1)));
const WAYS: number[] = [1, ...Array(AMOUNT).fill(0)];
for (const coin of COINS) for (let a = coin; a <= AMOUNT; a++) WAYS[a] = WAYS[a]! + WAYS[a - coin]!;

const CELL = 90;
const GAP = 30;
const X0 = 95;
const cx = (i: number) => X0 + i * (CELL + GAP) + CELL / 2; // 140 + 120 i
const CY = 420;

// step -> amounts already shown (before this step's new ones), and new ones
const SHOWN: Record<number, number> = { 0: -1, 1: 0, 2: 0, 3: 0, 4: 3, 5: 5, 6: 6, 7: 6, 8: 6 };
const NEW: Record<number, number[]> = { 3: [1, 2, 3], 4: [4, 5], 5: [6] };
const STEP_GAP = 1.5;

/** Candidate lines "last coin c: dp[a-c] + 1" for one amount. */
function candidates(a: number) {
  return COINS.filter((c) => c <= a).map((c) => ({ c, v: DP[a - c]! + 1 }));
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const shown = SHOWN[s] ?? 6;
  const fresh = NEW[s] ?? [];
  const values = DP.map((v, i) => (i <= shown ? v : null));
  const hl: Record<number, Tone> = {};
  if (s >= 1) hl[0] = 'info';
  if (s >= 5 && s <= 6) hl[6] = 'success';
  if (s === 6) {
    hl[3] = 'warning';
  }

  return (
    <>
      <SceneTitle sub="fewest coins, each coin usable again and again">Coin change</SceneTitle>

      {/* coins */}
      {COINS.map((coin, k) => (
        <Box key={coin} x={170 + k * 110} y={190} w={80} h={80} radius={40} label={String(coin)} mono tone="warning" fill="soft" />
      ))}
      <Label x={520} y={190} size="sm" tone="muted" anchor="start">coins · make amount 6</Label>

      {/* greedy */}
      <Label x={500} y={290} size="sm" tone="danger" show={s === 0} delay={0.3}>greedy, biggest first: 4 + 1 + 1 = 3 coins</Label>
      <Label x={500} y={290} size="sm" tone="success" weight={620} show={s === 0} delay={1.6}>but 3 + 3 = 2 coins</Label>

      <Cells values={values} x={X0} y={CY} cell={CELL} gap={GAP} highlight={hl} label="dp[a] = fewest coins to make amount a" show={s >= 1 && s !== 7} />

      {/* new cells: one token per coin from dp[a - c] */}
      {fresh.map((a, k) => {
        const d = k * STEP_GAP;
        return (
          <g key={`f${s}-${a}`}>
            {candidates(a).map((cand, j) => (
              <Travel key={`t${s}-${a}-${cand.c}`} path={[[cx(a - cand.c), CY - 50], [cx(a - cand.c), 340 - j * 14], [cx(a), 340 - j * 14], [cx(a), CY - 50]]} label={`+${cand.c}`} tone="warning" delay={d + j * 0.15} duration={0.9} absorb />
            ))}
            <Box x={cx(a)} y={CY} w={CELL} h={CELL} radius={8} label={String(DP[a])} mono tone={a === 6 ? 'success' : 'accent'} fill="soft" delay={d + 1.1} glow={a === 6} glowTone="success" />
          </g>
        );
      })}

      <Label x={500} y={560} size="sm" mono tone="accent" show={s === 2}>dp[a] = min(dp[a − c] + 1) over coins c ≤ a</Label>
      <Label x={500} y={600} size="sm" tone="muted" show={s === 2}>the last coin was c; the rest makes a − c as cheaply as possible</Label>
      <Label x={500} y={560} size="sm" mono tone="accent" show={s === 3} delay={STEP_GAP * 2 + 1.1}>dp[3] = min(dp[2] + 1, dp[0] + 1) = min(3, 1) = 1</Label>
      <Label x={500} y={560} size="sm" mono tone="accent" show={s === 4}>dp[4] = min(dp[3]+1, dp[1]+1, dp[0]+1) = 1</Label>
      <Label x={500} y={600} size="sm" mono tone="accent" show={s === 4} delay={STEP_GAP + 1.1}>dp[5] = min(dp[4]+1, dp[2]+1, dp[1]+1) = 2</Label>
      {candidates(6).map((cand, j) => (
        <Label key={`c6-${cand.c}`} x={500} y={545 + j * 40} size="sm" mono tone={cand.v === DP[6] ? 'success' : 'muted'} show={s === 5} delay={1.2 + j * 0.3}>{`last coin ${cand.c}: dp[${6 - cand.c}] + 1 = ${cand.v}`}</Label>
      ))}
      <Label x={500} y={560} size="sm" tone="warning" show={s === 6} wrap={860}>same table: dp[6] reads dp[3], which already used a 3</Label>
      <Label x={500} y={610} size="sm" tone="muted" show={s === 6} wrap={860}>knapsack reads the row above instead: each item once</Label>

      <Cells values={WAYS} x={X0} y={CY} cell={CELL} gap={GAP} label="ways[a] = number of coin combinations" show={s === 7} highlight={{ 0: 'info', 6: 'success' }} stagger={0.2} />
      <Label x={500} y={560} size="sm" mono tone="accent" show={s === 7}>for each coin: for each amount: ways[a] += ways[a − c]</Label>
      <Label x={500} y={610} size="sm" tone="success" show={s === 7}>6 = 1×6 · 3+1+1+1 · 3+3 · 4+1+1 → 4 ways</Label>
      <Label x={500} y={580} size="sm" tone="success" weight={620} show={s === 8}>min over the last coin · fill amounts from 0 up · O(amount × coins)</Label>
    </>
  );
}

export default defineChapter({
  title: 'Which coin was last?',
  steps: [
    { caption: 'Coins 1, 3 and 4, each usable **any number of times**. Make 6 with as few coins as possible. Greedy, biggest coin first, gives 4 + 1 + 1: three coins. But 3 + 3 needs only two.', duration: 11000 },
    { caption: 'State: `dp[a]` = the fewest coins that make amount `a`. One cell per amount from 0 to 6. The base case: `dp[0] = 0`, no coins make nothing.', duration: 9500 },
    { caption: 'Transition: ask which coin was **last**. If it was coin `c`, the rest makes `a − c` as cheaply as possible, plus one coin. Try every coin and keep the smallest.', duration: 11000 },
    { caption: 'Fill from 1 upward. `dp[1] = 1`, `dp[2] = 2` (only the 1-coin fits). At 3, the 3-coin can be last: `dp[0] + 1 = 1` beats `dp[2] + 1 = 3`.', duration: 12000 },
    { caption: '`dp[4] = 1` (a single 4-coin). `dp[5] = 2`: last coin 4 on top of `dp[1]`, or last coin 1 on top of `dp[4]`.', duration: 10500 },
    {
      caption: 'Amount 6: last coin 1 gives `dp[5] + 1 = 3`, last coin 3 gives `dp[3] + 1 = **2**`, last coin 4 gives `dp[2] + 1 = 3`. The answer is **2** coins: 3 + 3, better than greedy.',
      duration: 13000,
      checkpoint: { prompt: 'dp[5] = 2, dp[3] = 1, dp[2] = 2. With coins 1, 3, 4, what is dp[6]?', options: ['3 (greedy 4 + 1 + 1)', '2', '1'], answer: 1, explanation: 'Try each coin as the last one: dp[5] + 1 = 3, dp[3] + 1 = 2, dp[2] + 1 = 3. The minimum is 2 (coins 3 + 3).' },
    },
    { caption: 'Why may a coin repeat? `dp[6]` reads `dp[3]` from the **same table**, and `dp[3]` already used a 3. In 0/1 knapsack you read the row above instead, which is what stops reuse there.', duration: 12000 },
    { caption: 'Counting **ways** uses the same table with addition: `ways[0] = 1`, and for each coin, `ways[a] += ways[a − c]`. Coins in the outer loop count each combination once: **4** ways to make 6.', duration: 12500 },
    { caption: 'Interview answer: `dp[a]` is the fewest coins for amount a. The last coin was some c, so `dp[a] = min(dp[a − c] + 1)` over coins, filled from 0 up. Greedy can fail. O(amount × coins).', duration: 10500 },
  ],
  Scene,
});
