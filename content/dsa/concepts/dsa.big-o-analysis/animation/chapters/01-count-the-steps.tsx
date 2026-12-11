'use client';
import { Arrow, Box, Cells, CodeBlock, Dim, Label, LineChart, Place, SceneTitle, Sweep, Table, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the step being counted / the step counter  accent
 *   formula n + 2                              info
 *   formula 3n + 5 and 100n                    warning
 *   n squared                                  danger
 *   the Big-O result                           success
 */

const CODE = `def total(nums):
    s = 0
    for x in nums:
        s += x
    return s`;
const NUMS = [4, 7, 1, 3];
const CX = 60;
const CY = 470;

// Step 1: a counter sweeps 0 → 6. Step k (1-based): 1 = `s = 0`, 2..5 = one add per item, 6 = return.
function lineFor(k: number) {
  if (k <= 1) return 2;
  if (k <= 5) return 4;
  return 5;
}

const linePts = (f: (n: number) => number) => Array.from({ length: 11 }, (_, n) => [n, f(n)] as const);
const SQ = Array.from({ length: 21 }, (_, i) => [i * 10, (i * 10) ** 2] as const);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const early = s <= 4;

  return (
    <>
      <SceneTitle sub="how does the work grow as the input grows?">Big-O: count the steps</SceneTitle>

      {/* the function and its input */}
      <Dim when={s >= 2 && s <= 4} to={0.45}>
        <Sweep values={s === 1 ? [0, 6] : [s >= 2 ? 6 : 0]} duration={4.5} delay={0.4} ease="linear">
          {(v) => {
            const k = Math.floor(v + 0.001);
            const item = k >= 2 && k <= 5 ? k - 2 : -1;
            const lit: Record<number, 'accent' | 'success'> = {};
            for (let i = 0; i < NUMS.length; i++) if (k >= i + 2) lit[i] = i === item ? 'accent' : 'success';
            return (
              <Place show={early}>
                <CodeBlock code={CODE} x={60} y={140} w={440} highlight={s >= 1 && k >= 1 ? [lineFor(k)] : []} />
                <Cells values={NUMS} x={CX} y={CY} label="nums  (n = 4)" highlight={s >= 1 ? lit : {}} />
                <Label x={CX} y={590} anchor="start" size="md" mono tone="accent" show={s >= 1}>{`steps = ${k}`}</Label>
                <Label x={CX} y={650} anchor="start" size="sm" mono tone="muted" show={s >= 1 && k >= 6}>
                  1 + n + 1 = n + 2
                </Label>
              </Place>
            );
          }}
        </Sweep>
      </Dim>

      {/* chart: step count against n */}
      <LineChart
        x={600}
        y={190}
        w={300}
        h={260}
        xDomain={[0, 10]}
        yDomain={[0, 40]}
        xLabel="n (input size)"
        yLabel="steps"
        show={c.during(2, 4)}
        series={[
          { id: 'a', points: linePts((n) => n + 2), tone: 'info', label: 'n + 2' },
          ...(s >= 3 ? [{ id: 'b', points: linePts((n) => 3 * n + 5), tone: 'warning' as const, label: '3n + 5' }] : []),
        ]}
      />
      <Table
        x={600}
        y={520}
        colW={[110, 110, 120]}
        rowH={42}
        show={c.during(2, 4)}
        columns={s >= 3 ? ['n', 'n + 2', '3n + 5'] : ['n', 'n + 2']}
        rows={[
          [4, 6, ...(s >= 3 ? [17] : [])],
          [1000, '1,002', ...(s >= 3 ? ['3,005'] : [])],
          ...(s >= 4 ? [[2000, '2,002', '6,005']] : []),
        ]}
        highlightRows={s >= 4 ? { 2: 'accent' } : {}}
      />
      <Label x={770} y={720} size="sm" tone="accent" weight={620} show={s === 4} delay={0.6}>
        both roughly double
      </Label>

      {/* step 5: drop the constants */}
      <Place show={s === 5}>
        <Label x={180} y={260} anchor="start" size="xl" mono tone="info">n</Label>
        <Label x={222} y={260} anchor="start" size="xl" mono tone="faint" delay={0.9}>+ 2</Label>
        <Label x={130} y={420} anchor="start" size="xl" mono tone="faint" delay={0.9}>3</Label>
        <Label x={160} y={420} anchor="start" size="xl" mono tone="warning">n</Label>
        <Label x={202} y={420} anchor="start" size="xl" mono tone="faint" delay={0.9}>+ 5</Label>
        <Arrow from={[400, 260]} to={[600, 340]} tone="success" show delay={1.6} />
        <Arrow from={[400, 420]} to={[600, 350]} tone="success" show delay={1.6} />
        <Box x={740} y={345} w={220} h={100} label="O(n)" mono labelSize="xl" tone="success" fill="soft" glow delay={2} />
        <Label x={500} y={560} size="sm" tone="muted" wrap={760} delay={2.4}>
          drop constant factors and smaller terms: both grow in a straight line
        </Label>
      </Place>

      {/* step 6: why constants don't matter */}
      <Place show={s === 6}>
        <LineChart
          x={160}
          y={190}
          w={600}
          h={380}
          xDomain={[0, 200]}
          yDomain={[0, 40000]}
          xLabel="n"
          yLabel="steps"
          series={[
            { id: 'lin', points: [[0, 0], [200, 20000]], tone: 'warning', label: '100n' },
            { id: 'sq', points: SQ, tone: 'danger', label: 'n²' },
          ]}
        />
        <Box x={460} y={475} w={22} h={22} radius={11} tone="accent" fill="solid" glow delay={1.6} />
        <Label x={460} y={430} size="sm" mono tone="accent" delay={1.6}>tie at n = 100</Label>
        <Label x={300} y={640} size="sm" tone="muted" delay={2.2}>n² cheaper here</Label>
        <Label x={640} y={640} size="sm" tone="danger" weight={620} delay={2.6}>n² loses forever after</Label>
      </Place>

      {/* step 7-8: definition card */}
      <Place show={s >= 7}>
        <Box x={500} y={410} w={820} h={380} tone="ink" fill="surface" />
        <Label x={130} y={280} anchor="start" size="md" weight={650} tone="success">O(f(n)) = an upper bound on growth</Label>
        <Label x={130} y={350} anchor="start" size="sm" tone="ink">1. count the steps as a formula in n</Label>
        <Label x={130} y={405} anchor="start" size="sm" tone="ink">2. keep the fastest-growing term</Label>
        <Label x={130} y={460} anchor="start" size="sm" tone="ink">3. drop constant factors</Label>
        <Label x={130} y={530} anchor="start" size="sm" mono tone="warning">3n + 5  →  O(n)</Label>
        <Label x={130} y={580} anchor="start" size="sm" mono tone="danger">{'n² + 100n  →  O(n²)'}</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Count the steps, keep the shape',
  steps: [
    { caption: '**Big-O** answers one question: as the input grows, how fast does the work grow? Here `total` adds up a list of `n` numbers. We measure work by counting **steps**: small actions such as one addition.', duration: 9000 },
    { caption: 'Run it on 4 numbers: one step for `s = 0`, one addition per item, one step for `return`. That is **1 + n + 1 = n + 2** steps, so 6 here.', duration: 9500 },
    { caption: 'Plot the count against `n`. It is a straight line: 4 items cost 6 steps, 1,000 items cost 1,002. The formula, not one timing, describes the function.', duration: 8500 },
    { caption: 'Another version does 3 steps per item plus 5 setup steps: **3n + 5**. Its line is steeper, but it is still a straight line.', duration: 7500 },
    {
      caption: 'Double the input from 1,000 to 2,000. Both counts roughly **double**: 1,002 becomes 2,002 and 3,005 becomes 6,005. Same growth shape.',
      duration: 8500,
      checkpoint: {
        prompt: 'n goes from 1,000 to 2,000. What happens to n + 2 and to 3n + 5?',
        options: ['Both roughly double', 'n + 2 doubles, 3n + 5 triples', 'Both grow by about 1,000'],
        answer: 0,
        explanation: 'Both are straight lines through (almost) zero, so doubling n doubles the count. The 3 changes the slope, not the shape.',
      },
    },
    { caption: 'Big-O keeps only that shape. Drop **constant factors** (the 3) and **smaller terms** (the + 2, + 5). Both functions are **O(n)**, read "order n": linear time.', duration: 9000 },
    { caption: 'Why ignore constants? Compare 100n steps with n² steps. For small n, n² is cheaper. They tie at **n = 100**, and after that n² pulls away forever. A constant only moves the crossing point; the faster-growing shape always wins.', duration: 11000 },
    { caption: 'So **O(f(n))** is an upper bound on growth: for large n, the step count stays below some constant times f(n). In practice: count, keep the fastest-growing term, drop constants.', duration: 9000 },
    { caption: 'Interview answer: Big-O describes how an algorithm\'s step count grows with input size n. Count the steps, keep the fastest-growing term and drop constants, so 3n + 5 is O(n), because for large n the growth shape decides.', duration: 10000 },
  ],
  Scene,
});
