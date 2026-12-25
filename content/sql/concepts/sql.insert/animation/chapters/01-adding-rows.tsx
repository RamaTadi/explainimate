'use client';
import { Arrow, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

type Cust = readonly [number, string, string | null];
const BASE: Cust[] = [
  [1, 'Asha', 'Pune'],
  [2, 'Ben', 'London'],
  [3, 'Chen', 'Pune'],
  [4, 'Dana', 'Austin'],
];
const ELI: Cust = [5, 'Eli', 'Delhi'];
const FAY: Cust = [6, 'Fay', null];
const MULTI: Cust[] = [
  [7, 'Gus', 'Oslo'],
  [8, 'Hana', 'Tokyo'],
];
const ORDERS = [
  [101, 1, '30.00', '2026-01-05'],
  [102, 3, '12.50', '2026-01-07'],
  [103, 1, '8.00', '2026-02-11'],
  [104, 2, '45.00', '2026-02-14'],
];

const Q_ONE = "INSERT INTO customers\n  (id, name, city)\nVALUES (5, 'Eli', 'Delhi');";
const Q_FAY = "INSERT INTO customers\n  (id, name)\nVALUES (6, 'Fay');";
const Q_MULTI = "INSERT INTO customers\n  (id, name, city)\nVALUES (7, 'Gus', 'Oslo'),\n       (8, 'Hana', 'Tokyo');";
const Q_BAD = "INSERT INTO customers\n  (id, name)\nVALUES (9, 'Ivy', 'Rome');";
const Q_COPY = "INSERT INTO archived_orders (id, amount, ordered_on)\nSELECT id, amount, ordered_on\nFROM orders\nWHERE ordered_on < '2026-02-01';";

const TX = 600;
const TY = 170;
const RH = 46;
const OCOL = [64, 140, 100, 160];
const ACOL = [64, 100, 160];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const custStep = s <= 4;
  const rows: Cust[] = [...BASE, ...(s >= 1 ? [ELI] : []), ...(s >= 2 ? [FAY] : []), ...(s >= 3 ? MULTI : [])];
  const hl: Record<number, Tone> = {};
  if (s === 1) hl[4] = 'success';
  if (s === 2) hl[5] = 'warning';
  if (s === 3) (hl[6] = 'success'), (hl[7] = 'success');
  const code = c.pick<string>({ 0: Q_ONE, 2: Q_FAY, 3: Q_MULTI, 4: Q_BAD, 5: Q_COPY });
  const codeHl = c.pick<number[]>({ 0: [2, 3], 1: [], 2: [2], 3: [3, 4], 4: [2, 3], 5: [2, 3, 4], 6: [] });
  const copied = s >= 5 ? ORDERS.slice(0, 2).map((r) => [r[0]!, r[2]!, r[3]!]) : [];
  return (
    <>
      <SceneTitle sub="name the table, list the columns, give the values">INSERT</SceneTitle>

      {/* steps 0-4: customers */}
      <CodeBlock x={40} y={150} w={520} lang="sql" code={code} highlight={codeHl} highlightTone={s === 4 ? 'danger' : 'accent'} title="query" show={custStep} />
      <Table x={TX} y={TY} colW={[70, 110, 130]} rowH={RH} columns={['id', 'name', 'city']} rows={rows} rowKeys={rows.map((r) => r[0])} highlightRows={hl} highlightCols={s === 2 ? { 2: 'warning' } : {}} label="customers (stored table)" show={custStep} />
      <Label x={300} y={400} size="sm" tone="muted" wrap={480} show={s === 0}>
        values line up with the columns by position: 5 → id, &apos;Eli&apos; → name, &apos;Delhi&apos; → city
      </Label>
      <Label x={300} y={400} size="sm" tone="success" wrap={480} show={s === 1}>
        a new row is stored; the other rows are not touched
      </Label>
      <Label x={300} y={400} size="sm" tone="warning" wrap={480} show={s === 2}>
        city was not listed, so it gets its default: NULL
      </Label>
      <Label x={300} y={430} size="sm" tone="success" wrap={480} show={s === 3}>
        one statement, two rows: all are stored, or none
      </Label>
      <Label x={40} y={620} anchor="start" size="sm" mono tone="danger" wrap={920} show={s === 4}>
        ERROR: INSERT has more expressions than target columns
      </Label>
      <Label x={300} y={400} size="sm" tone="danger" wrap={480} show={s === 4}>
        2 columns listed, 3 values given: rejected, nothing is stored
      </Label>

      {/* steps 5-6: INSERT ... SELECT */}
      <CodeBlock x={40} y={150} w={920} lineH={40} lang="sql" code={Q_COPY} highlight={codeHl} title="query" show={s >= 5} />
      <Table x={40} y={440} colW={OCOL} rowH={RH} columns={['id', 'customer_id', 'amount', 'ordered_on']} rows={ORDERS} rowKeys={ORDERS.map((r) => r[0] as number)} highlightRows={{ 0: 'accent', 1: 'accent' }} dimRows={[2, 3]} label="orders (stored table)" show={s >= 5} />
      <Arrow from={[514, 525]} to={[570, 525]} tone="accent" show={s >= 5} delay={0.4} />
      <Table x={596} y={440} colW={ACOL} rowH={RH} columns={['id', 'amount', 'ordered_on']} rows={copied} rowKeys={copied.map((r) => r[0] as number)} highlightRows={{ 0: 'success', 1: 'success' }} label="archived_orders (stored)" stagger={0.2} delay={0.6} show={s >= 5} />
      <Label x={500} y={712} size="sm" tone="success" wrap={900} show={s === 5}>
        every row the SELECT returns is inserted: 101 and 102
      </Label>
      <Label x={500} y={712} size="sm" tone="accent" weight={650} wrap={900} show={s === 6}>
        one row · many rows · copy rows with SELECT
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Adding rows to a table',
  steps: [
    { caption: '**`INSERT`** adds a new row. It names the table, lists the columns being filled, and `VALUES` gives one value per column, **in the same order**.', duration: 8000 },
    { caption: 'The database checks each value against its column\'s data type, then stores the row. `customers` now has 5 rows; the other rows are not touched.' },
    {
      caption: 'This insert lists only `id` and `name`. A column left out gets its **default value**, and unless the table sets another default, that is **NULL**: unknown.',
      duration: 8000,
      checkpoint: {
        prompt: 'The column list leaves out city. What is stored in Fay\'s city?',
        options: ["An empty string ''", 'NULL', 'An error: city is required', "'Pune', copied from another row"],
        answer: 1,
        explanation: 'An omitted column gets its default value. No default was defined for city, so the default is NULL.',
      },
    },
    { caption: 'To add **several rows** in one statement, write several value groups after `VALUES`, separated by commas. It is one statement, so either every row is stored or none is.' },
    { caption: 'The values must match the column list. Two columns are listed but three values are given, so PostgreSQL rejects the statement and stores **nothing**. Always write the column list so this stays easy to check.', duration: 8500 },
    { caption: '**`INSERT ... SELECT`** replaces `VALUES` with a query. Every row the query returns is inserted, so this copies the January orders into `archived_orders`. The query\'s columns line up with the listed columns by position.', duration: 9000 },
    { caption: 'The interview line: `INSERT INTO table (columns) VALUES (...)` adds rows, matching values to columns by position; left-out columns get their default. Several value groups add many rows; `INSERT ... SELECT` copies a query\'s rows.', duration: 9000 },
  ],
  Scene,
});
