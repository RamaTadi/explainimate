'use client';
import { Arrow, Box, Cells, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the state being filled accent · the smaller states it reads warning
 *   base cases info · the answer success · stairs / houses muted
 */

const N = 5;
const WAYS: number[] = [1, 1];
for (let i = 2; i <= N; i++) WAYS.push(WAYS[i - 1]! + WAYS[i - 2]!);

const HOUSES = [2, 7, 9, 3, 1];
const ROB: number[] = [];
HOUSES.forEach((x, i) => ROB.push(Math.max(i >= 1 ? ROB[i - 1]! : 0, (i >= 2 ? ROB[i - 2]! : 0) + x)));

const CELL = 90;
const GAP = 50;
const X0 = 105;
const sx = (i: number) => X0 + i * (CELL + GAP) + CELL / 2; // 150 + 140 i
const CY = 580;
const FLOOR = 450;
const RISE = 46;
const stairTop = (i: number) => FLOOR - (i + 1) * RISE;

// step -> last index already shown in the dp row (before this step's new cells)
const SHOWN: Record<number, number> = { 0: -1, 1: -1, 2: -1, 3: -1, 4: 1, 5: 3, 6: 5, 7: 5, 8: 5 };
const NEW: Record<number, number[]> = { 3: [0, 1], 4: [2, 3], 5: [4, 5] };
const GAP_S = 1.7;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const stairs = s <= 5 || s === 8;
  const robber = s === 6;
  const shown = SHOWN[s] ?? 5;
  const fresh = NEW[s] ?? [];
  const values = WAYS.map((v, i) => (i <= shown ? v : null));
  const hl: Record<number, Tone> = {};
  if (s >= 4) {
    hl[0] = 'info';
    hl[1] = 'info';
  }
  if (s >= 7) hl[5] = 'success';

  return (
    <>
      <SceneTitle sub="say what dp[i] means, then how it is built">State and transition</SceneTitle>

      {/* the staircase */}
      {WAYS.map((_, i) => (
        <Box key={`st${i}`} x={sx(i)} y={FLOOR - ((i + 1) * RISE) / 2} w={136} h={(i + 1) * RISE} radius={4} label={`${i}`} labelSize="sm" tone={s === 2 && i === 4 ? 'accent' : s === 2 && (i === 3 || i === 2) ? 'warning' : 'muted'} fill="soft" show={stairs} />
      ))}
      <Label x={sx(0)} y={stairTop(0) - 24} size="xs" tone="faint" show={stairs && s <= 1}>bottom</Label>
      <Label x={sx(5)} y={stairTop(5) - 24} size="xs" tone="faint" show={s === 1}>top (n = 5)</Label>
      {/* step 0: one way to climb, shown as hops */}
      <Travel key={`hop${s}`} path={[[sx(0), stairTop(0) - 18], [sx(1), stairTop(1) - 18], [sx(3), stairTop(3) - 18], [sx(4), stairTop(4) - 18], [sx(5), stairTop(5) - 18]]} label="you" tone="accent" duration={3} show={s === 0} />
      <Label x={sx(1) + 40} y={170} size="sm" tone="muted" show={s === 0} anchor="start">one way: 1, 2, 1, 1. How many in total?</Label>

      {/* step 2: last move into stair 4 */}
      <Arrow from={[sx(3), stairTop(3) - 10]} to={[sx(4), stairTop(4) - 10]} bend={-0.4} tone="warning" show={s === 2} draw />
      <Arrow from={[sx(2), stairTop(2) - 10]} to={[sx(4), stairTop(4) - 10]} bend={-0.45} tone="warning" show={s === 2} draw delay={0.6} />
      <Label x={90} y={170} size="sm" tone="warning" anchor="start" show={s === 2}>last move: +1 from stair 3</Label>
      <Label x={90} y={210} size="sm" tone="warning" anchor="start" show={s === 2} delay={0.6}>or +2 from stair 2</Label>

      {/* dp row */}
      <Cells values={values} x={X0} y={CY} cell={CELL} gap={GAP} highlight={hl} label="dp[i] = number of ways to reach stair i" show={s >= 1 && !robber} />
      {fresh.map((i, k) => {
        const base = i < 2;
        const d = base ? k * 0.4 : k * GAP_S;
        return (
          <g key={`n${s}-${i}`}>
            {!base && <Travel key={`a${s}-${i}`} path={[[sx(i - 1), CY - 52], [sx(i - 1), 506], [sx(i), 506], [sx(i), CY - 52]]} label={String(WAYS[i - 1])} tone="warning" delay={d} duration={0.9} absorb />}
            {!base && <Travel key={`b${s}-${i}`} path={[[sx(i - 2), CY - 52], [sx(i - 2), 494], [sx(i), 494], [sx(i), CY - 52]]} label={String(WAYS[i - 2])} tone="warning" delay={d + 0.1} duration={1.2} absorb />}
            <Box x={sx(i)} y={CY} w={CELL} h={CELL} radius={8} label={String(WAYS[i])} mono tone={base ? 'info' : i === 5 ? 'success' : 'accent'} fill="soft" delay={base ? d : d + 1.3} glow={i === 5} glowTone="success" />
          </g>
        );
      })}

      <Label x={500} y={690} size="sm" mono tone="accent" show={s === 2}>dp[4] = dp[3] + dp[2]</Label>
      <Label x={500} y={690} size="sm" tone="info" show={s === 3}>dp[0] = 1 (stand still) · dp[1] = 1 (one 1-step)</Label>
      <Label x={500} y={690} size="sm" mono tone="accent" show={s === 4}>dp[2] = 1 + 1 = 2 · dp[3] = 2 + 1 = 3</Label>
      <Label x={500} y={690} size="sm" mono tone="success" show={s === 5} delay={GAP_S + 1.3}>dp[5] = dp[4] + dp[3] = 5 + 3 = 8</Label>

      {/* house robber: same recipe */}
      <Cells values={HOUSES} x={X0} y={300} cell={CELL} gap={GAP} label="money in each house · never rob two neighbours" show={robber} highlight={{ 0: 'success', 2: 'success', 4: 'success' }} />
      <Cells values={ROB} x={X0} y={CY} cell={CELL} gap={GAP} label="dp[i] = most money from houses 0..i" show={robber} highlight={{ 4: 'success' }} delay={0.6} stagger={0.35} />
      <Label x={500} y={440} size="sm" mono tone="accent" show={robber}>dp[i] = max(dp[i-1], dp[i-2] + money[i])</Label>
      <Label x={500} y={690} size="sm" tone="success" weight={620} show={robber} delay={2.4}>answer 12 = 2 + 9 + 1</Label>

      {/* recipe */}
      {['state: what dp[i] means', 'transition: built from the last choice', 'base cases: answers known without work', 'order: every input before its cell', 'answer: the cell that holds it, dp[n]'].map((t, i) => (
        <Label key={t} x={90} y={180 + i * 56} size="sm" anchor="start" tone={i < 2 ? 'accent' : 'ink'} show={s === 7} delay={i * 0.4}>{`${i + 1}. ${t}`}</Label>
      ))}
      <Label x={500} y={690} size="sm" tone="success" weight={620} show={s === 8}>state in words · transition from the last choice · O(n)</Label>
    </>
  );
}

export default defineChapter({
  title: 'State and transition',
  steps: [
    { caption: 'Climb 5 stairs, taking **1 or 2** stairs per move. How many different ways are there? Here is one: 1, 2, 1, 1. Listing them all gets out of hand fast.', duration: 9500 },
    { caption: 'Step one of every DP: define the **state** in plain words. Here `dp[i]` = "the number of ways to reach stair i". The answer we want is `dp[5]`.', duration: 9500 },
    { caption: 'Step two, the **transition**. Ask: what was my **last move** onto stair 4? Either a 1-step from stair 3 or a 2-step from stair 2. Those groups never overlap, so `dp[4] = dp[3] + dp[2]`.', duration: 12000 },
    { caption: '**Base cases** need no rule: `dp[0] = 1` (already at the bottom, one way: do nothing) and `dp[1] = 1` (a single 1-step).', duration: 9000 },
    { caption: 'Fill in order, small `i` first, so both inputs already exist: `dp[2] = 1 + 1 = 2`, `dp[3] = 2 + 1 = 3`.', duration: 9500 },
    {
      caption: '`dp[4] = 3 + 2 = 5`, and `dp[5] = 5 + 3 = **8**`. Eight ways to climb five stairs, found with four additions.',
      duration: 10500,
      checkpoint: { prompt: 'dp[3] = 3 and dp[4] = 5. How many ways are there to reach stair 5?', options: ['5', '8', '15'], answer: 1, explanation: 'The last move onto stair 5 came from stair 4 (5 ways) or stair 3 (3 ways): 5 + 3 = 8.' },
    },
    { caption: 'Same recipe, new problem: **house robber**. State: `dp[i]` = most money from houses 0..i. Last choice: skip house `i` (keep `dp[i-1]`) or rob it, which rules out its neighbour (`dp[i-2] + money[i]`). Answer: 12.', duration: 13000 },
    { caption: 'The recipe for any 1D DP: **state** in words, **transition** from the last choice, base cases, a fill order where inputs come first, and the answer cell.', duration: 10000 },
    { caption: 'Interview answer: I define the state in words, `dp[i]` = ways to reach stair i, then the transition from the last choice, `dp[i] = dp[i-1] + dp[i-2]`. Base cases, fill order, answer cell: O(n).', duration: 10500 },
  ],
  Scene,
});
