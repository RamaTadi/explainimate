'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const Q = {
  semi: 'SELECT c.name\nFROM customers AS c\nWHERE EXISTS (SELECT 1\n              FROM orders AS o\n              WHERE o.customer_id = c.id);',
  anti: 'SELECT c.name\nFROM customers AS c\nWHERE NOT EXISTS (SELECT 1\n                  FROM orders AS o\n                  WHERE o.customer_id = c.id);',
  left: 'SELECT c.name, o.id\nFROM customers AS c\nLEFT JOIN orders AS o\n  ON o.customer_id = c.id;',
  leftNull: 'SELECT c.name, o.id\nFROM customers AS c\nLEFT JOIN orders AS o\n  ON o.customer_id = c.id\nWHERE o.id IS NULL;',
};

const CUSTOMERS = [
  [1, 'Asha'],
  [2, 'Ben'],
  [3, 'Chen'],
  [4, 'Dana'],
] as const;
const ORDERS = [
  [101, 1, '30.00'],
  [102, 3, '12.50'],
  [103, 1, '8.00'],
  [104, 2, '45.00'],
] as const;
const JOINED: (readonly [string, number | null])[] = [
  ['Asha', 101],
  ['Chen', 102],
  ['Asha', 103],
  ['Ben', 104],
  ['Dana', null],
];

const TY = 420;
const CX = 40;
const OX = 250;
const RX = 690;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const qk = c.pick<keyof typeof Q>({ 0: 'semi', 2: 'anti', 3: 'left', 4: 'leftNull' });
  const summary = s === 5;
  const joinPhase = s === 3 || s === 4;

  const custTint: Record<number, Tone> = {};
  if (s === 1) [0, 1, 2].forEach((i) => (custTint[i] = 'success'));
  if (s === 2) custTint[3] = 'success';
  const custDim = s === 1 ? [3] : s === 2 ? [0, 1, 2] : [];

  const joined = s === 4 ? JOINED.filter((r) => r[1] === null) : JOINED;
  const names = c.pick<string[]>({ 0: [], 1: ['Asha', 'Ben', 'Chen'], 2: ['Dana'] });

  return (
    <>
      <SceneTitle sub="keep rows that have a match, or rows that have none">Semi-join and anti-join</SceneTitle>
      <CodeBlock x={40} y={128} w={920} lineH={38} lang="sql" code={Q[qk]} highlight={c.pick<number[]>({ 0: [3, 4, 5], 3: [3, 4], 4: [5] })} focus={s <= 4} show={!summary} />

      <Table x={CX} y={TY} label="customers" columns={['id', 'name']} colW={[60, 110]} rows={CUSTOMERS} rowKeys={CUSTOMERS.map((r) => r[0])} highlightRows={custTint} dimRows={custDim} show={!summary} />
      <Table x={OX} y={TY} label="orders (stored table)" columns={['id', 'customer_id', 'amount']} colW={[80, 170, 110]} rows={ORDERS} rowKeys={ORDERS.map((r) => r[0])} highlightRows={s === 1 ? { 0: 'accent', 2: 'accent' } : {}} show={!summary && !joinPhase} />
      <Label x={OX} y={TY + 290} anchor="start" size="sm" tone="accent" wrap={400} show={s === 1}>
        Asha has 2 orders, but appears once
      </Label>

      <Table key={qk} x={RX} y={TY} label="result (temporary)" columns={['name']} colW={[200]} rows={names.map((n) => [n])} rowKeys={names} stagger={0.15} show={s === 1 || s === 2} />

      {/* LEFT JOIN route */}
      <Table
        x={OX + 140}
        y={TY}
        label={s === 4 ? 'result (temporary)' : 'after LEFT JOIN'}
        columns={['name', 'o.id']}
        colW={[120, 120]}
        rows={joined}
        rowKeys={joined.map((r) => `${r[0]}-${r[1]}`)}
        highlightRows={s === 4 ? { 0: 'success' } : { 4: 'warning' }}
        show={joinPhase}
      />
      <Label x={OX + 400} y={TY + 275} anchor="start" size="sm" tone="warning" wrap={320} show={s === 3}>
        Dana has no partner: her order columns are NULL
      </Label>
      <Label x={OX + 400} y={TY + 75} anchor="start" size="sm" tone="success" wrap={300} show={s === 4}>
        every real order has an id, so NULL means &quot;no match&quot;
      </Label>

      {/* summary */}
      <Box x={270} y={430} w={420} h={260} label="semi-join" sub="keep a row if a match exists" tone="success" fill="soft" show={summary} />
      <Label x={270} y={515} size="sm" mono tone="success" show={summary}>
        {'EXISTS\nIN'}
      </Label>
      <Box x={730} y={430} w={420} h={260} label="anti-join" sub="keep a row if no match exists" tone="accent" fill="soft" show={summary} delay={0.2} />
      <Label x={730} y={515} size="sm" mono tone="accent" show={summary} delay={0.2}>
        {'NOT EXISTS\nLEFT JOIN ... IS NULL'}
      </Label>
      <Label x={500} y={630} size="sm" tone="muted" wrap={860} show={summary}>
        both return only the left table&apos;s rows, each at most once
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Keep rows with a match, or without one',
  steps: [
    { caption: 'Two everyday questions: which customers **have** ordered, and which have **never** ordered? Both keep or drop customers depending on whether a matching order exists.', duration: 8000 },
    { caption: 'A **semi-join** keeps each left row that has **at least one** match. `EXISTS` finds an order for Asha, Ben and Chen. Asha has two orders but appears **once**, and only customer columns come back.', duration: 10000 },
    { caption: 'An **anti-join** keeps each left row that has **no** match. `NOT EXISTS` finds no order for Dana, so she is the only one kept.', duration: 7500 },
    { caption: 'The other classic anti-join uses `LEFT JOIN`. It keeps every customer: one row per order, and for Dana, who has none, one row whose order columns are all **NULL**.', duration: 9000 },
    {
      caption: 'Now `WHERE o.id IS NULL` keeps only the rows with no partner. Every real order has an id, so a NULL id can only mean "no match". Only **Dana** is left.',
      checkpoint: {
        prompt: 'After the LEFT JOIN, which rows does WHERE o.id IS NULL keep?',
        options: ['All five rows', 'Only Dana\'s row', 'No rows'],
        answer: 1,
        explanation: 'Only Dana had no matching order, so only her row has NULL in o.id.',
      },
      duration: 9000,
    },
    { caption: 'The interview line: a **semi-join** returns left rows with at least one match, each once (`EXISTS`); an **anti-join** returns left rows with no match (`NOT EXISTS`, or `LEFT JOIN ... WHERE right.id IS NULL`).', duration: 10000, notes: 'NOT IN (subquery) also expresses an anti-join but returns no rows if the subquery yields a NULL; see sql.exists-vs-in.' },
  ],
  Scene,
});
