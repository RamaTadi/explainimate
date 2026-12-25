'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const BASE = [
  [101, 1, '30.00', '2026-01-05'],
  [102, 3, '12.50', '2026-01-07'],
] as const;
const R105 = [105, 2, '20.00', '2026-03-01'] as const;
const R106 = [106, 2, null, null] as const;

const CODE: Record<number, string> = {
  0: 'CREATE TABLE orders (\n  id INTEGER PRIMARY KEY,\n  customer_id INTEGER NOT NULL,\n  amount NUMERIC(10,2)\n    CHECK (amount > 0),\n  ordered_on DATE\n    DEFAULT CURRENT_DATE\n);',
  1: 'INSERT INTO orders\n  (id, customer_id, amount)\nVALUES (105, NULL, 20.00);',
  2: 'INSERT INTO orders\n  (id, customer_id, amount)\nVALUES (105, 2, -5.00);',
  3: 'INSERT INTO orders\n  (id, customer_id, amount)\nVALUES (105, 2, 20.00);',
  4: 'INSERT INTO orders\nVALUES (106, 2, NULL, NULL);',
};

const ERR: Record<number, string> = {
  1: 'ERROR: null value in column "customer_id" of relation "orders" violates not-null constraint',
  2: 'ERROR: new row for relation "orders" violates check constraint "orders_amount_check"',
};

const GUARDS = [
  { name: 'NOT NULL', sub: 'customer_id must have a value' },
  { name: 'CHECK', sub: 'amount > 0 must not be false' },
  { name: 'DEFAULT', sub: 'used if ordered_on is left out' },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const mid = s >= 1 && s <= 4;
  const rows = s === 3 ? [...BASE, R105] : s === 4 ? [...BASE, R105, R106] : BASE;
  const guardTone = (i: number): Tone => {
    if (s === 0 || s === 5) return 'accent';
    if (s === 1) return i === 0 ? 'danger' : 'faint';
    if (s === 2) return i === 0 ? 'success' : i === 1 ? 'danger' : 'faint';
    if (s === 3) return i === 2 ? 'accent' : 'success';
    return i === 0 ? 'success' : i === 1 ? 'warning' : 'faint';
  };
  const hl: Record<number, Tone> = s === 3 ? { 2: 'success' } : s === 4 ? { 3: 'warning' } : {};
  return (
    <>
      <SceneTitle sub="rules the database checks on every insert">NOT NULL, CHECK, DEFAULT</SceneTitle>

      <CodeBlock x={30} y={140} w={540} lineH={s === 0 ? 38 : 40} lang="sql" code={CODE[Math.min(s, 4)]!} highlight={s === 0 ? [3, 5, 7] : [3]} show={s <= 4} />

      {/* the three guards */}
      {GUARDS.map((g, i) => (
        <Box key={g.name} x={790} y={200 + i * 110} w={380} h={90} tone={guardTone(i)} fill="soft" glow={(s === 3 && i === 2) || s === 5} delay={i * 0.15}>
          <Label y={-14} size="sm" mono weight={650} tone={guardTone(i)}>
            {g.name}
          </Label>
          <Label y={20} size="xs" tone="muted">
            {g.sub}
          </Label>
        </Box>
      ))}

      {/* incoming row, error */}
      <Label x={300} y={350} size="sm" mono tone="danger" wrap={540} show={s === 1 || s === 2}>
        {ERR[s] ?? ''}
      </Label>
      <Label x={300} y={440} size="sm" tone="muted" show={s === 1 || s === 2}>
        rejected: no row is stored
      </Label>
      <Label x={300} y={350} size="sm" weight={620} tone="success" wrap={540} show={s === 3}>
        accepted: ordered_on filled with today
      </Label>
      <Label x={40} y={320} anchor="start" size="sm" weight={620} tone="warning" show={s === 4}>
        CHECK passes:
      </Label>
      <Label x={40} y={352} anchor="start" size="sm" tone="muted" show={s === 4}>
        NULL &gt; 0 is unknown, not false
      </Label>
      <Label x={40} y={410} anchor="start" size="sm" weight={620} tone="warning" show={s === 4}>
        DEFAULT not used:
      </Label>
      <Label x={40} y={442} anchor="start" size="sm" tone="muted" show={s === 4}>
        NULL was written on purpose
      </Label>

      <Table
        x={40}
        y={510}
        label="orders (stored table)"
        columns={['id', 'customer_id', 'amount', 'ordered_on']}
        colW={[70, 150, 110, 160]}
        rowH={44}
        rows={rows}
        rowKeys={rows.map((r) => r[0])}
        highlightRows={hl}
        show={s <= 4 && s !== 0}
      />
      <Label x={560} y={510 + 44 * 3 + 22} anchor="start" size="xs" tone="faint" show={s === 3}>
        today (example date)
      </Label>

      {/* summary */}
      <Label x={60} y={210} anchor="start" size="md" weight={650} tone="accent" show={s >= 5}>
        Two guards and a filler
      </Label>
      <Label x={60} y={290} anchor="start" size="sm" wrap={560} show={s >= 5}>
        NOT NULL rejects a missing value
      </Label>
      <Label x={60} y={350} anchor="start" size="sm" wrap={560} show={s >= 5}>
        CHECK rejects a row whose test is false
      </Label>
      <Label x={60} y={410} anchor="start" size="sm" wrap={560} show={s >= 5}>
        DEFAULT fills a column you leave out
      </Label>
      <Label x={500} y={560} size="sm" tone="muted" wrap={940} show={s >= 5}>
        a CHECK lets NULL through: pair it with NOT NULL when a value is required
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Three guards on every insert',
  steps: [
    { caption: 'This table has three column rules. `NOT NULL` on customer_id, `CHECK (amount > 0)` on amount, and `DEFAULT CURRENT_DATE` on ordered_on. Every insert passes them on its way in.', duration: 8500 },
    { caption: 'An order with no customer: customer_id is NULL. **NOT NULL** stops it, the statement fails with an error and no row is stored.', duration: 7500 },
    { caption: 'An amount of -5. `-5 > 0` is false, so **CHECK** rejects the row. The test is written once, in the table, and every insert must pass it.', duration: 7500 },
    {
      caption: 'This insert leaves `ordered_on` out of its column list. **DEFAULT** fills it in with `CURRENT_DATE`, today\'s date, and the row is stored.',
      duration: 8000,
      checkpoint: {
        prompt: 'The insert does not mention ordered_on, which has DEFAULT CURRENT_DATE. What is stored there?',
        options: ['NULL', 'today\'s date', 'an error'],
        answer: 1,
        explanation: 'A DEFAULT supplies the value whenever an insert leaves the column out, so ordered_on gets today\'s date.',
      },
    },
    { caption: 'Two traps. A NULL amount **passes** the CHECK, because `NULL > 0` is unknown and CHECK only rejects false. And DEFAULT only fills a column you leave out; an explicit NULL stays NULL.', duration: 9500 },
    { caption: 'In one line: **NOT NULL** rejects missing values, **CHECK** rejects rows whose test is false, **DEFAULT** fills an omitted column. The rules live in the database, so every app obeys them.', duration: 8500 },
  ],
  Scene,
});
