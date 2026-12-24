'use client';
import { Box, CodeBlock, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: ways without the new coin info · ways that use it accent · the new count and the answer success · the mistake danger
 */

const CODE = 'def count_ways(coins, amount):\n    ways = [1] + [0] * amount\n    for coin in coins:\n        for a in range(coin, amount + 1):\n            ways[a] += ways[a - coin]\n    return ways[amount]';
const ROWS = [
  [1, 0, 0, 0, 0],
  [1, 1, 1, 1, 1],
  [1, 1, 2, 2, 3],
  [1, 1, 2, 3, 4],
];
const COIN = [0, 1, 2, 3];
const AMOUNTS = [0, 1, 2, 3, 4];
const gx = (a: number) => 230 + a * 92;
const gy = (r: number) => 487 + r * 72;
const TX = 700;
/** Step → [row, amounts computed]. */
const FILL: Record<number, [number, number[]]> = { 2: [1, [1, 2, 3, 4]], 3: [2, [2]], 4: [2, [3]], 5: [2, [4]], 6: [3, [3, 4]] };
const SUM: Record<number, string> = { 3: '1 + 1 = 2', 4: '1 + 1 = 2', 5: '1 + 2 = 3' };
const COMBOS = ['1+1+1+1', '2+1+1', '2+2', '3+1'];

/** Step at which the cell (row, amount) appears. */
function born(r: number, a: number): number {
  if (r === 0) return 1;
  if (r === 1) return 2;
  if (r === 2) return a <= 2 ? 3 : a + 1;
  return 6;
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const trap = s === 8;
  const f = FILL[s];
  const row = f?.[0] ?? 0;
  const gap = s === 2 ? 0.6 : 1.5;
  const order = (r: number, a: number) => (f && f[0] === r ? f[1].indexOf(a) : -1);
  const tone = (r: number, a: number): Tone => {
    if (order(r, a) >= 0) return 'success';
    if (r === 3 && a === 4 && s >= 7 && !trap) return 'success';
    if (s === 1 && a === 0) return 'accent';
    return 'muted';
  };

  return (
    <>
      <SceneTitle sub="coins 1, 2 and 3, as many of each as you like: make 4">Count the ways to make an amount</SceneTitle>
      <CodeBlock x={40} y={125} w={700} lineH={38} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [2], 2: [3, 4, 5], 7: [6], 8: [3, 4], 9: [] })} highlightTone={trap ? 'danger' : 'accent'} />

      <Label x={45} y={433} anchor="start" size="sm" tone="muted" show={s >= 1}>amount</Label>
      {AMOUNTS.map((a) => <Label key={a} x={gx(a)} y={433} size="sm" mono tone={a === 4 ? 'ink' : 'muted'} show={s >= 1}>{String(a)}</Label>)}
      {COIN.map((n, r) => <Label key={n} x={45} y={gy(r)} anchor="start" size="sm" tone={f && r === row ? 'accent' : 'muted'} show={s >= [1, 2, 3, 6][r]!}>{r ? `+ coin ${n}` : 'no coins'}</Label>)}
      {ROWS.map((vals, r) => vals.map((v, a) => {
        const k = order(r, a);
        const t = tone(r, a);
        return <Box key={`${r}-${a}`} x={gx(a)} y={gy(r)} w={70} h={54} mono label={String(v)} tone={t} fill={t === 'muted' ? 'surface' : 'soft'} glow={s === 7 && r === 3 && a === 4} glowTone="success" show={s >= born(r, a)} delay={k >= 0 ? 1.3 + k * gap : 0} />;
      }))}

      {f?.[1].map((a, n) => (
        <Travel key={`up${s}-${a}`} path={[[gx(a), gy(row - 1)], [gx(a), gy(row) - 12]]} label={String(ROWS[row - 1]![a])} tone="info" delay={0.2 + n * gap} duration={0.55} absorb />
      ))}
      {f?.[1].map((a, n) => (
        <Travel key={`left${s}-${a}`} path={[[gx(a - COIN[row]!), gy(row)], [gx(a), gy(row)]]} label={`+${ROWS[row]![a - COIN[row]!]!}`} tone="accent" delay={0.75 + n * gap} duration={0.55} absorb />
      ))}

      <Label x={TX} y={gy(0) - 14} anchor="start" size="sm" tone="info" show={c.during(2, 6)}>from above:</Label>
      <Label x={TX} y={gy(0) + 18} anchor="start" size="sm" tone="info" show={c.during(2, 6)}>without the new coin</Label>
      <Label x={TX} y={gy(1) - 4} anchor="start" size="sm" tone="accent" show={c.during(2, 6)}>from the left:</Label>
      <Label x={TX} y={gy(1) + 28} anchor="start" size="sm" tone="accent" show={c.during(2, 6)}>with the new coin</Label>
      <Label key={`sum${s}`} x={TX} y={gy(2)} anchor="start" size="sm" mono weight={650} tone="success" show={s in SUM} delay={1.5}>{SUM[s] ?? ''}</Label>
      <Label x={TX} y={gy(3)} anchor="start" size="sm" mono weight={650} tone="success" show={s === 6} delay={3}>2+1=3, 3+1=4</Label>

      {COMBOS.map((t, k) => <Label key={t} x={TX} y={gy(k)} anchor="start" size="sm" mono tone="success" show={s === 7 || s >= 9} delay={s === 7 ? 0.5 + k * 0.3 : 0}>{t}</Label>)}
      <Label x={TX} y={gy(0)} anchor="start" size="sm" tone="danger" show={trap}>loops swapped:</Label>
      {['2+1+1', '1+2+1', '1+1+2'].map((t, k) => <Label key={t} x={TX} y={gy(0) + 50 + k * 40} anchor="start" size="sm" mono tone="danger" show={trap} delay={0.4 + k * 0.3}>{t}</Label>)}
      <Label x={TX} y={gy(3)} anchor="start" size="sm" tone="danger" weight={650} show={trap} delay={1.5}>7 instead of 4</Label>
    </>
  );
}

export default defineChapter({
  title: 'Count the ways to make an amount from coins',
  steps: [
    { caption: 'In how many ways can coins 1, 2 and 3 make **4**? Any number of each coin is allowed, and order doesn\'t matter: 2 + 1 and 1 + 2 are the same way.', duration: 9000 },
    { caption: '`ways[a]` counts the ways to make amount `a`. With no coins there is one way to make 0: **take nothing**. Every other amount has zero ways.', duration: 9000 },
    { caption: 'Allow coin 1. Each amount keeps its count from above and adds the count one place to its left. Using only 1s, there is **one way** to make each amount.', duration: 10500 },
    { caption: 'Now allow coin 2. Amount 2 keeps the **1** way without it. Then it adds the ways that use it: pay a 2, and the remaining 0 can be made in **1** way.', duration: 11000 },
    { caption: 'Amount 3: one way without a 2, plus the ways to make 3 - 2 = 1. That is again 1 + 1 = **2**.', duration: 8000 },
    {
      caption: 'Amount 4 adds `ways[2]`, which is already **2** because one of those ways uses a 2 itself. That is how a coin gets used twice: 1 + 2 = **3**.',
      duration: 11000,
      checkpoint: {
        prompt: 'Still coin 2, now amount 4. There is 1 way without a 2, and ways[2] is now 2. What does ways[4] become?',
        options: ['2', '3', '4'],
        answer: 1,
        explanation: 'ways[4] += ways[2] gives 1 + 2 = 3: 1+1+1+1, 2+1+1 and 2+2.',
      },
    },
    { caption: 'Coin 3 can only help amounts 3 and 4. Amount 3 becomes 2 + 1 = 3, and amount 4 becomes 3 + 1 = **4**.', duration: 9500 },
    { caption: 'The answer is **4**. These are the four combinations.', duration: 6500 },
    { caption: 'The trap: swap the two loops, amounts outside and coins inside. Then the same coins in a different **order** count again, and you get 7 instead of 4.', duration: 9500 },
    { caption: 'In the interview: **coins outside, amounts inside**, and `ways[a] += ways[a - coin]`. One small step per coin and amount: O(coins × amount) time, with a single list of counts.' },
  ],
  Scene,
});
