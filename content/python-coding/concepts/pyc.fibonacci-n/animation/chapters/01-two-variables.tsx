'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: a accent · b info · the list being built success · the mistake danger
 */

const CODE = 'def first_fibonacci(n):\n    out = []\n    a, b = 0, 1\n    for _ in range(n):\n        out.append(a)\n        a, b = b, a + b\n    return out';
const FIB = [0, 1, 1, 2, 3, 5, 8, 13, 21];
const X = 60;
const OY = 600;
const AX = 650;
const BX = 860;
const VY = 230;

type Next = readonly (readonly [string | number, number])[];

/** A variable's box. The old value stays until each new one [value, delay] lands on top of it. */
function Slot({ id, x, y, w = 72, base, next = [], tone = 'accent', tag, show = true }: { id: string; x: number; y: number; w?: number; base: string | number; next?: Next; tone?: Tone; tag?: string; show?: boolean }) {
  return (
    <>
      <Box x={x} y={y} w={w} h={72} mono label={String(base)} tag={tag} tone="muted" show={show} />
      {next.map(([v, d], k) => (
        <Box key={`${id}-${k}`} x={x} y={y} w={w} h={72} mono label={String(v)} tone={tone} delay={d} show={show} />
      ))}
    </>
  );
}

/** One loop turn: append at t, then the pair moves at t + 1.6. */
const TURN = 3;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const single = c.during(2, 5);
  const fast = s === 6;
  /** loop turns that play during this step */
  const turns = single ? [s - 2] : fast ? [4, 5, 6] : [];
  const first = turns[0] ?? c.pick({ 0: 0, 7: 7 });
  const f = (k: number) => FIB[k] ?? 0;
  const len = fast ? 2.2 : TURN;
  const pairAt = fast ? 1.9 : 2.7;
  const trap = s === 8;

  return (
    <>
      <SceneTitle sub="each number is the sum of the two before it">First 7 Fibonacci numbers</SceneTitle>
      <CodeBlock x={40} y={125} w={490} lineH={38} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [2, 3], 2: [4, 5, 6], 7: [7], 8: [6], 9: [] })} highlightTone={trap ? 'danger' : 'accent'} />

      <Slot id={`a${s}`} x={AX} y={VY} w={120} base={f(first)} next={turns.map((k, t) => [f(k + 1), t * len + pairAt] as const)} tag="a" show={c.during(1, 6)} />
      <Slot id={`b${s}`} x={BX} y={VY} w={120} base={f(first + 1)} next={turns.map((k, t) => [f(k + 2), t * len + pairAt] as const)} tone="info" tag="b" show={c.during(1, 6)} />
      <Label key={`sum${s}`} x={(AX + BX) / 2} y={335} size="sm" mono tone="info" show={single} delay={1.6}>{`new b = ${f(first)} + ${f(first + 1)} = ${f(first + 2)}`}</Label>
      <Label key={`mv${s}`} x={(AX + BX) / 2} y={380} size="sm" mono tone="accent" show={single} delay={1.6}>{`new a = ${f(first + 1)}`}</Label>

      <Label x={X} y={OY - 60} anchor="start" size="sm" mono tone="muted" show={!trap}>out</Label>
      {FIB.slice(0, 7).map((v, k) => {
        const t = turns.indexOf(k);
        return <Box key={k} x={cellX(X, k)} y={OY} w={72} h={72} mono label={String(v)} tone={s >= 7 ? 'success' : t >= 0 ? 'accent' : 'muted'} show={!trap && (s === 0 || s >= 7 || k < first + turns.length)} delay={t >= 0 ? t * len + 1.1 : 0} />;
      })}
      <Label x={640} y={OY} anchor="start" size="sm" mono tone="muted" show={s === 0}>3 + 5 = 8</Label>
      <Arrow from={[cellX(X, 4), OY + 42]} to={[cellX(X, 6), OY + 42]} bend={0.25} tone="muted" show={s === 0} />
      <Arrow from={[cellX(X, 5), OY + 42]} to={[cellX(X, 6), OY + 42]} bend={0.25} tone="muted" show={s === 0} />
      <Label x={640} y={OY} anchor="start" size="sm" tone="success" wrap={320} show={s === 7}>7 loop turns, 7 numbers</Label>

      {turns.map((k, t) => (
        <Travel key={`o${s}${k}`} path={[[AX, VY], [cellX(X, k), OY]]} label={String(f(k))} tone="accent" delay={t * len + 0.3} duration={0.8} absorb />
      ))}
      {turns.map((k, t) => (
        <Travel key={`m${s}${k}`} path={[[BX, VY], [AX, VY]]} label={String(f(k + 1))} tone="info" delay={t * len + pairAt - 0.7} duration={0.7} absorb />
      ))}

      {trap && ([['a, b = b, a + b', [0, 1, 1, 2, 3, 5, 8], 'success', 480], ['a = b, then b = a + b', [0, 1, 2, 4, 8, 16, 32], 'danger', 620]] as [string, number[], Tone, number][]).map(([title, vals, tone, y], r) => (
        <g key={title}>
          <Label x={X} y={y} anchor="start" size="sm" mono tone={tone} delay={r * 0.8}>{title}</Label>
          {vals.map((v, k) => <Box key={k} x={cellX(X, k)} y={y + 58} w={72} h={64} mono label={String(v)} tone={tone} delay={r * 0.8 + 0.2} />)}
        </g>
      ))}
      <Label x={580} y={200} anchor="start" size="sm" tone="danger" wrap={380} show={trap} delay={0.8}>On two lines, a has already changed when b is computed</Label>

      <Label x={580} y={200} anchor="start" size="sm" tone="success" wrap={380} show={s >= 9}>this loop: one addition per number, O(n)</Label>
      <Label x={580} y={310} anchor="start" size="sm" tone="danger" wrap={380} show={s >= 9} delay={0.4}>plain recursion repeats the same work and slows down very quickly</Label>
    </>
  );
}

export default defineChapter({
  title: 'Two variables that move along the sequence',
  steps: [
    { caption: 'The **Fibonacci sequence** starts with 0 and 1. Every later number is the sum of the two before it, so 3 + 5 gives 8. Return the first 7.' },
    { caption: 'To make the next number we only need the last two. So keep two variables: `a` is the number to write now, `b` is the one after it.' },
    { caption: 'Turn 1: write `a`, which is 0. Then both move one place on: `a` takes the old `b`, and `b` becomes 0 + 1 = 1.', duration: 8500 },
    { caption: 'Turn 2: write 1. Then `a` is 1 and `b` is 1 + 1 = 2.', duration: 6500 },
    {
      caption: 'Turn 3: write 1. Then `a` becomes 2 and `b` becomes 1 + 2 = **3**.',
      duration: 6500,
      checkpoint: {
        prompt: 'a is 1 and b is 2. After `a, b = b, a + b`, what are they?',
        options: ['a = 2, b = 3', 'a = 2, b = 4', 'a = 3, b = 2'],
        answer: 0,
        explanation: 'Python works out the whole right side first, with the old values: b is 2 and a + b is 3.',
      },
    },
    { caption: 'Turn 4: write 2. Then `a` is 3 and `b` is 2 + 3 = 5.', duration: 6000 },
    { caption: 'The last three turns work the same way and write 3, 5 and 8.', duration: 8500 },
    { caption: 'The loop ran 7 times, so there are 7 numbers: **[0, 1, 1, 2, 3, 5, 8]**.', duration: 5500 },
    { caption: 'A trap: splitting line 6 into `a = b` and `b = a + b`. The second line then uses the **new** `a`, so `b` just doubles. On one line, both old values are read first.', duration: 11000 },
    { caption: 'In the interview: two variables and one loop, **O(n)** time for n numbers. If asked for recursion, say that it needs a memory of earlier results to be fast.' },
  ],
  Scene,
});
