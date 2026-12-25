'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

type Cust = readonly [number, string, string];
const BASE: Cust[] = [
  [1, 'Asha', 'Pune'],
  [2, 'Ben', 'London'],
  [3, 'Chen', 'Pune'],
  [4, 'Dana', 'Austin'],
];
const CHEN2: Cust = [5, 'Chen', 'Pune'];

const Q_CREATE = 'CREATE TABLE customers (\n  id   INTEGER PRIMARY KEY,\n  name VARCHAR(50),\n  city VARCHAR(50)\n);';

const TX = 640;
const TY = 180;
const RH = 46;

const ATTEMPT = c3([
  [1, "(5, 'Chen', 'Pune')", 'success', 'accepted: a new id'],
  [2, "(2, 'Eli', 'Delhi')", 'danger', 'rejected: id 2 already exists'],
  [3, "(NULL, 'Eli', 'Delhi')", 'danger', 'rejected: every row needs a key'],
]);
function c3(a: [number, string, Tone, string][]) {
  return Object.fromEntries(a.map(([k, v, t, n]) => [k, { v, t, n }])) as Record<number, { v: string; t: Tone; n: string }>;
}
const ERR: Record<number, string[]> = {
  2: ['ERROR: duplicate key value violates unique', 'constraint "customers_pkey"', 'DETAIL: Key (id)=(2) already exists.'],
  3: ['ERROR: null value in column "id" of relation', '"customers" violates not-null constraint'],
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const rows: Cust[] = s >= 1 ? [...BASE, CHEN2] : BASE;
  const hl: Record<number, Tone> = {};
  if (s === 1) (hl[2] = 'info'), (hl[4] = 'info');
  if (s === 5) hl[2] = 'accent';
  const att = ATTEMPT[s];
  const errLines = ERR[s] ?? [];
  return (
    <>
      <SceneTitle sub="unique, never NULL: one id, exactly one row">Primary key</SceneTitle>

      <CodeBlock x={40} y={150} w={560} lineH={40} lang="sql" code={Q_CREATE} highlight={s === 0 || s === 4 ? [2] : []} focus={s === 0} />
      <Table x={TX} y={TY} colW={[70, 110, 120]} rowH={RH} columns={['id', 'name', 'city']} rows={rows} rowKeys={rows.map((r) => r[0])} highlightRows={hl} highlightCols={s === 0 || s === 4 ? { 0: 'accent' } : {}} label="customers (stored table)" />

      {/* an attempted insert */}
      <Box x={330} y={450} w={590} h={70} mono labelSize="sm" label={att ? `INSERT ... VALUES ${att.v}` : ''} tone={att?.t ?? 'ink'} fill="soft" show={att !== undefined} />
      <Label x={330} y={515} size="sm" weight={650} tone={att?.t ?? 'ink'} show={att !== undefined} from="fade">
        {att?.n ?? ''}
      </Label>
      {errLines.map((ln, i) => (
        <Label key={`${s}-${i}`} x={40} y={580 + i * 36} anchor="start" size="sm" mono tone="danger" show>
          {ln}
        </Label>
      ))}
      <Label x={TX} y={TY + RH * 6 + 80} anchor="start" size="sm" tone="info" wrap={330} show={s === 1}>
        same name, same city, different people: the id tells them apart
      </Label>

      {/* step 4: the rules */}
      <Box x={180} y={500} w={280} h={100} label="UNIQUE" sub="no two rows share a key" tone="accent" fill="soft" show={s === 4} />
      <Box x={480} y={500} w={240} h={100} label="NOT NULL" sub="every row has a key" tone="accent" fill="soft" show={s === 4} delay={0.25} />
      <Label x={40} y={610} anchor="start" size="sm" tone="muted" wrap={560} show={s === 4}>
        one primary key per table; it may span several columns, e.g. (order_id, product_id)
      </Label>

      {/* step 5: what it is for */}
      <Label x={40} y={470} anchor="start" size="sm" mono tone="ink" show={s >= 5}>
        orders: id 102, customer_id = 3
      </Label>
      <Label x={40} y={520} anchor="start" size="sm" tone="accent" wrap={560} show={s >= 5}>
        → exactly one customer: Chen (id 3). A foreign key, next lesson.
      </Label>
      <Label x={40} y={650} anchor="start" size="sm" weight={650} tone="accent" wrap={920} show={s === 6}>
        A primary key identifies one row: unique, never NULL, one per table.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One id, exactly one row',
  steps: [
    { caption: 'A **primary key** is the column whose value identifies exactly one row. Here `CREATE TABLE` (which defines a table) declares `id` as the primary key of `customers`.', duration: 8000 },
    { caption: 'A second Chen from Pune signs up with id 5. That is fine: same name, same city, **different people**. Names can repeat; the id is what tells the rows apart.', duration: 8500 },
    {
      caption: 'Now an insert reuses id **2**, which Ben already has. The database checks the key on every change and **rejects** the row. Nothing is stored.',
      duration: 8500,
      checkpoint: {
        prompt: "id is the primary key and Ben already has id 2. What happens to INSERT ... VALUES (2, 'Eli', 'Delhi')?",
        options: ['Eli is stored as a second row with id 2', 'Eli replaces Ben', 'It is rejected with an error and nothing is stored'],
        answer: 2,
        explanation: 'A primary key must be unique. The database refuses the duplicate with "duplicate key value violates unique constraint" and leaves the table unchanged.',
      },
    },
    { caption: 'An insert with **no key** (NULL, meaning unknown) is rejected too. An unknown value cannot identify a row.', duration: 7000 },
    { caption: 'So a primary key is two rules that the database enforces, called **constraints**: **unique** and **not NULL**. A table has one primary key, which may be made of several columns together.', duration: 9000 },
    { caption: 'What it is for: other tables point at a row by its key. Order 102 stores `customer_id = 3`, which means exactly one customer, Chen. That pointer is a **foreign key**, the next lesson.', duration: 8500 },
    { caption: 'Interview line: a primary key is the column or columns that identify exactly one row. The database enforces that it is **unique and never NULL**, rejecting duplicates and missing keys, and a table has only one.', duration: 9000 },
  ],
  Scene,
});
