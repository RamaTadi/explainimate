'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const A = "SELECT id\nFROM customers\nWHERE city = 'Pune'";
const B = 'SELECT customer_id\nFROM orders\nWHERE amount > 20';
const Q = {
  two: `${A};\n\n${B};`,
  intersect: `${A}\nINTERSECT\n${B};`,
  except: `${A}\nEXCEPT\n${B};`,
  swapped: `${B}\nEXCEPT\n${A};`,
};

// Venn layout
const CY = 590;
const R = 130;
const AXc = 360;
const BXc = 540;

type Op = 'none' | 'intersect' | 'aMinusB' | 'bMinusA';

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const qk = c.pick<keyof typeof Q>({ 0: 'two', 1: 'intersect', 2: 'except', 3: 'swapped', 4: 'intersect' });
  const op = c.pick<Op>({ 0: 'none', 1: 'intersect', 2: 'aMinusB', 3: 'bMinusA', 4: 'none' });
  const kept: Record<Op, number[]> = { none: [], intersect: [1], aMinusB: [3], bMinusA: [2] };
  const num = (v: number): Tone => (op === 'none' ? 'ink' : kept[op].includes(v) ? 'success' : 'faint');
  const result = kept[op];

  return (
    <>
      <SceneTitle sub="keep the overlap, or what is left of one side">INTERSECT and EXCEPT</SceneTitle>
      <CodeBlock x={40} y={128} w={540} lineH={33} lang="sql" code={Q[qk]} highlight={c.pick<number[]>({ 0: [], 1: [4], 4: [] })} />

      {/* Venn circles */}
      <Box x={AXc} y={CY} w={R * 2} h={R * 2} radius={R} fill="none" tone={op === 'aMinusB' || op === 'intersect' ? 'accent' : 'muted'} strokeWidth={op === 'aMinusB' ? 'bold' : 'base'} />
      <Box x={BXc} y={CY} w={R * 2} h={R * 2} radius={R} fill="none" tone={op === 'bMinusA' || op === 'intersect' ? 'info' : 'muted'} strokeWidth={op === 'bMinusA' ? 'bold' : 'base'} />
      <Label x={AXc - 60} y={CY - R - 22} size="sm" weight={650} tone="accent">
        A: in Pune
      </Label>
      <Label x={BXc + 60} y={CY - R - 22} size="sm" weight={650} tone="info">
        B: order over 20
      </Label>
      <Label x={AXc - 65} y={CY} size="lg" mono weight={700} tone={num(3)}>
        3
      </Label>
      <Label x={(AXc + BXc) / 2} y={CY} size="lg" mono weight={700} tone={num(1)}>
        1
      </Label>
      <Label x={BXc + 65} y={CY} size="lg" mono weight={700} tone={num(2)}>
        2
      </Label>

      <Table key={op} x={720} y={480} label="result (temporary)" columns={['id']} colW={[160]} rows={result.map((v) => [v])} rowKeys={result.map(String)} highlightRows={{ 0: 'success' }} show={op !== 'none'} />
      <Label x={820} y={620} size="sm" tone="muted" wrap={240} show={op === 'intersect'}>
        in both
      </Label>
      <Label x={820} y={620} size="sm" tone="muted" wrap={240} show={op === 'aMinusB'}>
        in Pune, no order over 20
      </Label>
      <Label x={820} y={620} size="sm" tone="muted" wrap={240} show={op === 'bMinusA'}>
        big order, not in Pune
      </Label>

      <Label x={790} y={230} size="sm" tone="accent" weight={650} wrap={360} show={s === 4}>
        like UNION: whole rows compared, duplicates removed, same columns
      </Label>
      <Label x={790} y={330} size="sm" tone="muted" wrap={360} show={s === 4}>
        a JOIN adds columns; these only choose rows
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The overlap, and the leftovers',
  steps: [
    { caption: 'The same two results as before: A, customers in Pune (1 and 3), and B, customers with an order over 20 (1 and 2). Picture them as two overlapping circles.', duration: 8000 },
    { caption: '**`INTERSECT`** keeps the rows found in **both** results: the overlap. Only customer 1 is in both.' },
    { caption: '**`A EXCEPT B`** keeps the rows of A that are **not** in B. Customer 3 lives in Pune but never placed an order over 20, so the result is 3.', duration: 8000 },
    {
      caption: 'Swap the sides: `B EXCEPT A` keeps B\'s rows that are not in A, which is **2**. So for `EXCEPT`, **order matters**; `INTERSECT` and `UNION` give the same rows either way.',
      checkpoint: {
        prompt: 'A is {1, 3} and B is {1, 2}. What does B EXCEPT A return?',
        options: ['3', '2', '1'],
        answer: 1,
        explanation: 'B EXCEPT A keeps the rows of B that are not in A. Of 1 and 2, only 2 is missing from A.',
      },
      duration: 9500,
    },
    { caption: 'They follow the UNION rules: whole rows are compared, duplicates are removed, and both queries need the same number of columns. Unlike a JOIN, they never add columns; they only choose which rows survive.', duration: 10000 },
    { caption: 'The interview line: **INTERSECT** returns rows found in both results; **A EXCEPT B** returns rows of A not found in B, so its order matters. Both compare whole rows and remove duplicates, like UNION.', duration: 9500 },
  ],
  Scene,
});
