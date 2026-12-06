'use client';
import { CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

const RH = 42;
const BOTTOM = 722;

const ORDERS = [
  [101, 1, '30.00'],
  [102, 3, '12.50'],
  [103, 1, '8.00'],
  [104, 2, '45.00'],
] as const;
const ADDR = [
  [1, 'Pune'],
  [2, 'London'],
  [3, 'Pune'],
  [4, 'Austin'],
] as const;
const RESULT = [
  [101, '30.00', 'Pune'],
  [103, '8.00', 'Pune'],
  [104, '45.00', 'London'],
  [102, '12.50', 'Pune'],
] as const;

const SEL = 'SELECT o.id, o.amount, a.city\nFROM orders AS o\n';
const Q_ON = `${SEL}JOIN addresses AS a\n  ON o.customer_id = a.customer_id;`;
const Q_USING = `${SEL}JOIN addresses AS a\n  USING (customer_id);`;
const Q_NATURAL = `${SEL}NATURAL JOIN addresses AS a;`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const code = c.pick<string>({ 0: Q_ON, 1: Q_USING, 2: Q_NATURAL, 5: Q_USING });
  const withId = s >= 3;
  const empty = s === 4;
  const rows = empty ? [] : RESULT;
  const sharedCols = s === 2 || withId;
  return (
    <>
      <SceneTitle sub="three ways to say what matches">ON, USING and NATURAL</SceneTitle>

      <CodeBlock x={40} y={130} w={580} lineH={38} lang="sql" code={code} highlight={c.pick<number[]>({ 0: [4], 1: [4], 2: [3], 5: [4] })} highlightTone={s === 4 ? 'danger' : s === 5 ? 'success' : 'accent'} />

      <Table x={40} y={420} columns={['id', 'customer_id', 'amount']} colW={[80, 160, 100]} rowH={RH} rows={ORDERS} label="orders (stored table)" highlightCols={sharedCols ? (withId ? { 0: 'danger', 1: 'accent' } : { 1: 'accent' }) : {}} />
      <Table key={withId ? 'with-id' : 'no-id'} x={640} y={180} columns={withId ? ['id', 'customer_id', 'city'] : ['customer_id', 'city']} colW={withId ? [60, 160, 110] : [160, 110]} rowH={RH} rows={withId ? ADDR.map((r) => [r[0], r[0], r[1]]) : ADDR} label="addresses (stored table)" highlightCols={sharedCols ? (withId ? { 0: 'danger', 1: 'accent' } : { 0: 'accent' }) : {}} />

      <Label x={400} y={440} anchor="start" size="sm" tone={withId ? 'danger' : 'accent'} wrap={220} show={s >= 2 && s <= 4}>
        {withId ? 'shared names: customer_id AND id' : 'shared name: customer_id'}
      </Label>

      <Table x={640} y={450} columns={['id', 'amount', 'city']} colW={[80, 100, 110]} rowH={RH} rows={rows} rowKeys={rows.map((r) => r[0])} label={empty ? 'result: 0 rows' : 'result (temporary)'} stagger={0.1} show={s !== 3} />
      <Label x={785} y={560} size="sm" tone="muted" wrap={300} show={s === 3}>
        result: ?
      </Label>

      <Label x={500} y={BOTTOM} size="sm" tone="muted" wrap={900} show={s === 0}>
        ON names both columns: works for any names, any condition
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="accent" wrap={900} show={s === 1}>
        USING: the column has the same name on both sides, written once
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="accent" wrap={900} show={s === 2}>
        NATURAL: no condition; matches on every shared column name
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="danger" wrap={900} show={s === 3}>
        months later: an id column is added to addresses
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="danger" wrap={900} show={s === 4}>
        now also needs o.id = a.id (101 vs 1): nothing matches, no error
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="success" wrap={900} show={s === 5}>
        ON and USING name their column: still 4 rows
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'ON, USING and NATURAL',
  steps: [
    { caption: '`addresses` holds each customer\'s delivery city. To list each order with its city, **ON** spells out the condition: `o.customer_id = a.customer_id`. Four rows.', duration: 8000 },
    { caption: 'Both tables call the column `customer_id`, so **USING (customer_id)** is a shortcut for the same equality. Same four rows; `SELECT *` would show the column once.', duration: 8500 },
    { caption: '**NATURAL JOIN** writes no condition at all. It matches on **every column name the two tables share**. Today that is only `customer_id`, so the result is the same.', duration: 8500 },
    { caption: 'Months later, someone adds an `id` column to `addresses`, a number for each address. Nobody touches the query. Now the tables share **two** names: `customer_id` and `id`.', duration: 8500 },
    {
      caption: 'The NATURAL JOIN silently also requires `o.id = a.id`: order 101 against address 1. Nothing matches, so it returns **0 rows**, and there is no error to warn anyone.',
      checkpoint: {
        prompt: 'addresses now has columns id, customer_id, city. What does the unchanged NATURAL JOIN return?',
        options: ['The same 4 rows', 'An error', '0 rows'],
        answer: 2,
        explanation: 'NATURAL JOIN matches on every shared name, now customer_id AND id. Order ids (101...) never equal address ids (1...), so no pair matches.',
      },
      duration: 9500,
    },
    { caption: '`ON` and `USING` name their columns, so they still return four rows. The interview line: **prefer ON** (or USING for same-named keys); avoid NATURAL, because its condition depends on column names you cannot see in the query.', duration: 10000 },
  ],
  Scene,
});
