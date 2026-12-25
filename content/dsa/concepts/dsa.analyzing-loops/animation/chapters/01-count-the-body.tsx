'use client';
import { Box, CodeBlock, Label, Place, SceneTitle, Sweep, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the run happening now (body executing)  accent
 *   runs already done                        success
 *   squares that never run (triangle)        faint, dashed
 *   loop 2 in the sequential case            info
 */

const N = 4;
const ONE = `for i in range(n):
    work()`;
const SEQ = `for i in range(n):
    work()
for j in range(n):
    work()`;
const NEST = `for i in range(n):
    for j in range(n):
        work()`;
const TRI = `for i in range(n):
    for j in range(i):
        work()`;

type Phase = { code: string; cells: [number, number][]; rows: number; total: number; formula: string; big: string; body: (k: number) => number; rowTone?: (r: number) => Tone; rowLabel?: (r: number) => string };

const all = (rows: number): [number, number][] => Array.from({ length: rows * N }, (_, k) => [Math.floor(k / N), k % N]);
const tri: [number, number][] = [];
for (let i = 0; i < N; i++) for (let j = 0; j < i; j++) tri.push([i, j]);

const PH: Record<string, Phase> = {
  one: { code: ONE, cells: all(1), rows: 1, total: 4, formula: 'n = 4', big: 'O(n)', body: () => 2, rowLabel: () => 'i' },
  seq: { code: SEQ, cells: all(2), rows: 2, total: 8, formula: 'n + n = 2n = 8', big: 'O(n)', body: (k) => (k < N ? 2 : 4), rowTone: (r) => (r === 0 ? 'success' : 'info'), rowLabel: (r) => (r === 0 ? 'loop 1' : 'loop 2') },
  nest: { code: NEST, cells: all(N), rows: N, total: 16, formula: 'n × n = 16', big: 'O(n²)', body: () => 3, rowLabel: (r) => `i = ${r}` },
  tri: { code: TRI, cells: tri, rows: N, total: 6, formula: '0+1+2+3 = 6 = n(n−1)/2', big: 'still O(n²)', body: () => 3, rowLabel: (r) => `i = ${r}` },
};

const GX = 640;
const GY = 220;
const STEP = 84;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const key = c.pick<keyof typeof PH>({ 0: 'one', 2: 'seq', 3: 'nest', 5: 'tri' });
  const ph = PH[key]!;
  const sweeping: Record<number, number[]> = { 1: [0, 4], 2: [0, 8], 4: [0, 16], 5: [0, 6] };
  const values = sweeping[s] ?? [s === 0 || s === 3 ? 0 : ph.total];
  const card = s >= 6;

  return (
    <>
      <SceneTitle sub="count how many times the innermost body runs">Reading loops</SceneTitle>

      <Place show={!card}>
        <Sweep key={key} values={values} duration={ph.total > 8 ? 5 : 3.2} delay={0.5} ease="linear">
          {(v) => {
            const k = Math.floor(v + 0.001);
            const running = values.length > 1 && k < ph.total;
            return (
              <>
                <CodeBlock code={ph.code} x={60} y={160} w={440} highlight={running || (k > 0 && values.length > 1) ? [ph.body(k)] : []} />

                {/* every possible (i, j) square, faint */}
                {Array.from({ length: ph.rows * N }, (_, q) => {
                  const r = Math.floor(q / N);
                  const col = q % N;
                  const order = ph.cells.findIndex(([a, b]) => a === r && b === col);
                  const used = order >= 0;
                  const done = used && order < k;
                  const now = used && order === k && running;
                  const tone: Tone = now ? 'accent' : done ? (ph.rowTone?.(r) ?? 'success') : 'faint';
                  return (
                    <Box key={`${r}-${col}`} x={GX + col * STEP} y={GY + r * STEP} w={70} h={70} radius={10} tone={tone} fill={done || now ? 'soft' : 'none'} dashed={!used} opacity={used ? 1 : 0.5} label={done ? '✓' : undefined} labelSize="sm" />
                  );
                })}
                {Array.from({ length: ph.rows }, (_, r) => (
                  <Label key={r} x={GX - 50} y={GY + r * STEP} anchor="end" size="xs" mono tone={ph.rowTone?.(r) ?? 'muted'}>
                    {ph.rowLabel?.(r) ?? ''}
                  </Label>
                ))}
                {Array.from({ length: N }, (_, col) => (
                  <Label key={`j${col}`} x={GX + col * STEP} y={GY - 58} size="xs" mono tone="faint" show={ph.rows === N}>
                    {`j=${col}`}
                  </Label>
                ))}

                <Label x={60} y={520} anchor="start" size="md" mono tone="accent">{`work() runs: ${k}`}</Label>
              </>
            );
          }}
        </Sweep>
        <Label key={`f-${key}`} x={60} y={590} anchor="start" size="sm" mono tone="muted" show={s >= 1 && s !== 3} delay={s === 0 || s === 3 ? 0 : 3.6}>
          {ph.formula}
        </Label>
        <Box key={`b-${key}`} x={200} y={670} w={280} h={70} label={ph.big} mono labelSize="md" tone={ph.big === 'O(n)' ? 'success' : 'danger'} fill="soft" glow={s === 4} glowTone="danger" show={s >= 1 && s !== 3} delay={s === 0 || s === 3 ? 0 : 4} />
      </Place>

      {/* rule card */}
      <Place show={card}>
        <Box x={500} y={420} w={820} h={400} tone="ink" fill="surface" />
        <Label x={130} y={280} anchor="start" size="md" weight={650} tone="accent">count runs of the innermost body</Label>
        <Label x={130} y={350} anchor="start" size="sm" tone="success">one after another adds: n + n = 2n → O(n)</Label>
        <Label x={130} y={410} anchor="start" size="sm" tone="danger">one inside another multiplies: n × n → O(n²)</Label>
        <Label x={130} y={470} anchor="start" size="sm" tone="muted">a fixed loop, like range(3): just a constant factor</Label>
        <Label x={130} y={540} anchor="start" size="sm" tone="muted" wrap={740}>
          count the real runs, not the for keywords: some nested loops are still O(n)
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Count how often the body runs',
  steps: [
    { caption: 'To read complexity off code, ask one question: **how many times does the innermost body run** as n grows? Here `work()` stands for any fixed amount of work. Take n = 4.', duration: 9000 },
    { caption: 'One loop runs the body once per item: 4 squares for n = 4, n in general. That is **O(n)**.', duration: 8000 },
    { caption: 'Two loops **one after the other**: the first runs n times, then the second runs n more. 4 + 4 = 8, which is 2n. Drop the constant: still **O(n)**. Sequential loops **add**.', duration: 10000 },
    { caption: 'Now put one loop **inside** the other. For each value of `i`, the inner loop runs through every `j`.', duration: 6500 },
    {
      caption: 'Each of the 4 outer turns runs the inner loop 4 times: a 4 × 4 grid, **16** runs. In general n × n, so **O(n²)**. Nested loops **multiply**.',
      duration: 11000,
      checkpoint: {
        prompt: 'With n = 4, how many times does work() run in the nested loops?',
        options: ['8', '16', '4'],
        answer: 1,
        explanation: 'For each of the 4 values of i, the inner loop runs 4 times: 4 × 4 = 16. Nested loops multiply.',
      },
    },
    { caption: 'One level deeper: if the inner loop only runs up to `i`, it runs 0, 1, 2, then 3 times. That is 6 runs, about half the grid: n(n − 1)/2. Halving is a constant factor, so it is **still O(n²)**.', duration: 11000 },
    { caption: 'The rule: sequential pieces add, nested pieces multiply, then keep the biggest term. And count real runs, not `for` keywords: a loop over a fixed range(3) is only a constant, and some nested loops are still O(n).', duration: 11000 },
    { caption: 'Interview answer: I count how many times the innermost body runs. Two loops in a row are n + n, so O(n). Nested loops are n × n, so O(n²), and an inner loop up to i is n(n − 1)/2, still O(n²).', duration: 10000 },
  ],
  Scene,
});
