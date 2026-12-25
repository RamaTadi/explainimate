'use client';
import { Box, Cells, CodeBlock, Dim, Label, Meter, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   items and coins ink · the greedy pick accent
 *   a choice that works out success · a choice that does not fit / loses danger
 *   the better answer greedy missed info
 */

const CODE = `prices.sort()
total = count = 0
for p in prices:
    if total + p > budget:
        break
    total += p
    count += 1`;

const RAW = [6, 2, 5, 1, 3];
const SORTED = [...RAW].sort((a, b) => a - b); // [1, 2, 3, 5, 6]
const BUDGET = 10;
// how many of the cheapest items the greedy scan buys, computed like the code
const BOUGHT = (() => {
  let total = 0;
  let n = 0;
  for (const p of SORTED) {
    if (total + p > BUDGET) break;
    total += p;
    n += 1;
  }
  return n;
})();
const spentAfter = (k: number) => SORTED.slice(0, k).reduce((a, b) => a + b, 0);

const GREEDY = [4, 1, 1];
const BEST = [3, 3];

function Coin({ x, y, v, tone, delay }: { x: number; y: number; v: number; tone: Tone; delay: number }) {
  return <Box x={x} y={y} w={62} h={62} radius={31} label={String(v)} mono labelSize="md" tone={tone} fill="soft" from="up" delay={delay} />;
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const sorted = s >= 1;
  const values = sorted ? SORTED : RAW;
  const taken = s >= 2 ? BOUGHT : 0;
  const hl: Record<number, Tone> = {};
  for (let i = 0; i < taken; i++) hl[i] = 'success';
  if (s >= 3) hl[BOUGHT] = 'danger';
  const spent = spentAfter(taken);

  return (
    <>
      <SceneTitle sub="take the choice that looks best right now, never go back">Greedy</SceneTitle>

      <Dim when={s >= 4}>
        <CodeBlock x={10} y={135} w={450} lineH={30} code={CODE} highlight={c.pick<number[]>({ 0: [], 1: [1], 2: [6, 7], 3: [4, 5] })} focus={s >= 1 && s <= 3} />
        <Cells x={490} y={195} cell={64} values={values} keys={values.map((v) => `p${v}`)} highlight={hl} label={sorted ? 'prices, cheapest first' : 'prices'} />
        <Meter x={490} y={308} w={440} h={18} value={spent / BUDGET} tone="success" label="spent" valueLabel={`${spent} / ${BUDGET}`} />
        <Label x={490} y={360} anchor="start" size="sm" tone="ink" show={s >= 2}>{`items bought: ${taken}`}</Label>
        <Label x={490} y={402} anchor="start" size="sm" tone="danger" weight={600} show={s === 3}>{`${spent} + ${SORTED[BOUGHT]} = ${spent + SORTED[BOUGHT]!} > ${BUDGET} → stop`}</Label>
        <Label x={490} y={402} anchor="start" size="sm" tone="success" weight={600} show={s >= 4}>greedy is right here</Label>
      </Dim>

      <line x1={30} x2={970} y1={432} y2={432} style={{ stroke: 'var(--c-line)', strokeWidth: 1 }} />
      <Label x={40} y={470} anchor="start" size="md" tone="ink" weight={620} show={s >= 4}>Fewest coins to make 6, coins 1, 3, 4</Label>

      <Label x={40} y={550} anchor="start" size="sm" tone="muted" show={s >= 4}>greedy: largest coin that fits</Label>
      {s >= 4 && GREEDY.map((v, i) => <Coin key={`g${i}`} x={430 + i * 80} y={550} v={v} tone="accent" delay={0.5 + i * 0.6} />)}
      <Label x={700} y={550} anchor="start" size="md" tone="danger" weight={650} show={s >= 4} delay={2.2}>3 coins</Label>

      <Label x={40} y={640} anchor="start" size="sm" tone="muted" show={s >= 5}>best</Label>
      {s >= 5 && BEST.map((v, i) => <Coin key={`b${i}`} x={430 + i * 80} y={640} v={v} tone="info" delay={0.4 + i * 0.5} />)}
      <Label x={700} y={640} anchor="start" size="md" tone="info" weight={650} show={s >= 5} delay={1.4}>2 coins</Label>
      <Label x={500} y={712} size="sm" tone="muted" show={s === 6}>taking 4 leaves 2 (two more coins); taking 3 leaves 3 (one more coin)</Label>

      <Box x={500} y={712} w={940} h={52} label="greedy is fast, but trust it only when the best-now choice is provably safe" labelSize="sm" tone="success" fill="soft" show={s >= 7} glow glowTone="success" />
    </>
  );
}

export default defineChapter({
  title: 'Take the best now, never look back',
  steps: [
    { caption: 'A **greedy** algorithm builds its answer one step at a time, always taking the choice that looks best **right now**, and never going back. First problem: with 10 to spend, buy as many items as possible.', duration: 11000 },
    { caption: 'The greedy rule: the cheapest item left is the best buy now. Sorting the prices puts the cheapest first, so one left-to-right scan applies the rule.', duration: 9000 },
    { caption: 'Buy 1, then 2, then 3. Each is the cheapest item left, and the total is 6 out of 10.', duration: 8000 },
    { caption: 'Next is 5, but 6 + 5 = 11 is over budget: stop with **3 items**. It is the best possible: the 4 cheapest items cost 11, and any other 4 items cost at least that much, so no 4 items fit.', duration: 12500 },
    { caption: 'Second problem: make 6 with the **fewest coins**, using coins 1, 3 and 4. Greedy rule: take the largest coin that fits. 4 fits, leaving 2. Then 1, then 1: **3 coins**.', duration: 11000 },
    {
      caption: 'But **3 + 3 = 6** uses only **2 coins**. The greedy answer is wrong.',
      duration: 8500,
      checkpoint: { prompt: 'Greedy made 6 as 4 + 1 + 1, three coins. Is three the fewest possible with coins 1, 3, 4?', options: ['Yes, greedy took the biggest coins', 'No, two coins can make 6'], answer: 1, explanation: '3 + 3 = 6 with two coins. Taking the 4 first looked best but left 2, which needs two more coins.' },
    },
    { caption: 'Taking 4 looked best, but it left a 2 that costs two more coins, and greedy never undoes a choice. **Dynamic programming** (DP: building the answer from saved answers to smaller amounts) or backtracking compares the options instead of committing to one.', duration: 13000 },
    { caption: 'Interview line: greedy takes the locally best choice and never reconsiders. It is fast, often sort plus scan, but correct only when you can show the local choice is always safe; otherwise find a counterexample and use DP.', duration: 12000 },
  ],
  Scene,
});
