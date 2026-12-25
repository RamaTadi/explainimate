'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const Q = {
  join: 'SELECT c.name, o.id, o.amount\nFROM customers AS c\nJOIN orders AS o\n  ON o.customer_id = c.id;',
  union: 'SELECT name, city\nFROM customers\nUNION ALL\nSELECT name, city\nFROM suppliers;',
  bad: 'SELECT name, city\nFROM customers\nUNION ALL\nSELECT *\nFROM orders;',
};

const CUSTOMERS = [
  [1, 'Asha', 'Pune'],
  [2, 'Ben', 'London'],
  [3, 'Chen', 'Pune'],
  [4, 'Dana', 'Austin'],
] as const;
const ORDERS = [
  [101, 1, '30.00'],
  [102, 3, '12.50'],
  [103, 1, '8.00'],
  [104, 2, '45.00'],
] as const;
const SUPPLIERS = [
  ['Kiran', 'Pune'],
  ['Lee', 'London'],
] as const;
const NAME: Record<number, string> = { 1: 'Asha', 2: 'Ben', 3: 'Chen' };

const TY = 400;
const RH = 42;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const qk = c.pick<keyof typeof Q>({ 0: 'join', 2: 'union', 3: 'bad' });
  const joinPhase = s <= 1;
  const unionPhase = s === 2 || s === 3;
  const summary = s === 4;

  const joined = ORDERS.map((o) => [NAME[o[1]]!, o[0], o[2]] as const);
  const stacked = [...CUSTOMERS.map((r) => [r[1], r[2]] as const), ...SUPPLIERS];
  const stackTint: Record<number, Tone> = {};
  stacked.forEach((_, i) => (stackTint[i] = i < 4 ? 'accent' : 'info'));

  return (
    <>
      <SceneTitle sub="JOIN adds columns; UNION adds rows">JOIN vs UNION</SceneTitle>
      <CodeBlock x={40} y={128} w={540} lineH={34} lang="sql" code={Q[qk]} highlight={c.pick<number[]>({ 0: [3, 4], 2: [3], 3: [4] })} highlightTone={s === 3 ? 'danger' : 'accent'} show={!summary} />

      {/* JOIN phase */}
      <Table x={40} y={TY} label="customers" columns={['id', 'name', 'city']} colW={[50, 90, 110]} rowH={RH} rows={CUSTOMERS} rowKeys={CUSTOMERS.map((r) => r[0])} highlightCols={{ 0: 'accent' }} show={joinPhase} />
      <Table x={320} y={TY} label="orders" columns={['id', 'customer_id', 'amount']} colW={[70, 150, 100]} rowH={RH} rows={ORDERS} rowKeys={ORDERS.map((r) => r[0])} highlightCols={{ 1: 'accent' }} show={joinPhase} />
      <Table
        x={680}
        y={TY}
        label="result: wider"
        columns={['name', 'o.id', 'amount']}
        colW={[90, 80, 110]}
        rowH={RH}
        rows={joined}
        rowKeys={joined.map((r) => r[1])}
        highlightCols={{ 0: 'accent', 1: 'info', 2: 'info' }}
        stagger={0.15}
        show={s === 1}
      />
      <Label x={680} y={TY + 250} anchor="start" size="sm" tone="muted" wrap={300} show={s === 1}>
        name from customers, the rest from orders
      </Label>

      {/* UNION phase */}
      <Table x={40} y={TY} label="customers" columns={['name', 'city']} colW={[100, 120]} rowH={RH} rows={CUSTOMERS.map((r) => [r[1], r[2]])} rowKeys={CUSTOMERS.map((r) => `c${r[0]}`)} highlightRows={{ 0: 'accent', 1: 'accent', 2: 'accent', 3: 'accent' }} show={s === 2} />
      <Table x={320} y={TY} label="suppliers" columns={['name', 'city']} colW={[100, 120]} rowH={RH} rows={SUPPLIERS} rowKeys={SUPPLIERS.map((r) => r[0])} highlightRows={{ 0: 'info', 1: 'info' }} show={s === 2} />
      <Table x={680} y={TY} label="result: taller" columns={['name', 'city']} colW={[110, 130]} rowH={RH} rows={stacked} rowKeys={stacked.map((r) => r[0])} highlightRows={stackTint} stagger={0.1} show={s === 2} />

      <Label x={40} y={TY + 20} anchor="start" size="sm" mono weight={650} tone="danger" wrap={900} show={s === 3}>
        ERROR: each UNION query must have the same number of columns
      </Label>
      <Label x={40} y={TY + 90} anchor="start" size="sm" tone="muted" wrap={900} show={s === 3}>
        2 columns on top, 4 columns from orders below: rows of different shapes cannot be stacked
      </Label>

      {/* summary */}
      <Box x={175} y={420} w={150} h={170} label="customers" labelSize="sm" tone="accent" fill="soft" show={summary} />
      <Box x={330} y={420} w={150} h={170} label="orders" labelSize="sm" tone="info" fill="soft" show={summary} delay={0.15} />
      <Arrow from={[100, 540]} to={[405, 540]} tone="muted" show={summary} label="wider" labelSize="sm" labelOffset={-22} />
      <Label x={255} y={620} size="sm" weight={650} tone="ink" wrap={500} show={summary}>
        JOIN: side by side, matched on a key
      </Label>

      <Box x={720} y={360} w={240} h={90} label="customers" labelSize="sm" tone="accent" fill="soft" show={summary} />
      <Box x={720} y={455} w={240} h={90} label="suppliers" labelSize="sm" tone="info" fill="soft" show={summary} delay={0.15} />
      <Arrow from={[870, 315]} to={[870, 500]} tone="muted" show={summary} label="taller" labelSize="sm" labelOffset={45} />
      <Label x={720} y={620} size="sm" weight={650} tone="ink" wrap={380} show={summary}>
        UNION: stacked, same columns
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Wider, or taller',
  steps: [
    { caption: 'Two ways to combine data. First, `JOIN`: each order should show its customer\'s name. The tables look different; what links them is a key, `orders.customer_id` matching `customers.id`.', duration: 9000 },
    { caption: 'The join pairs each order with its matching customer, and each result row holds columns from **both** tables. The result gets **wider**: more columns, one row per matching pair.', duration: 9000 },
    { caption: 'Now `UNION ALL`: one contact list of customers and suppliers, both as name and city. The second result is **appended under** the first: 4 + 2 = 6 rows, still 2 columns. The result gets **taller**, and nothing is matched.', duration: 10500 },
    {
      caption: 'Because rows are stacked, both sides must have the **same number of columns**. Two columns on top and all four columns of `orders` below cannot be stacked: PostgreSQL raises an error.',
      checkpoint: {
        prompt: 'SELECT name, city FROM customers UNION ALL SELECT * FROM orders; What happens?',
        options: ['It returns 8 rows', 'It joins each order to its customer', 'Error: the queries have different numbers of columns'],
        answer: 2,
        explanation: 'UNION stacks rows, so both queries must return the same number of compatible columns. orders has 4 columns, the first query 2.',
      },
      duration: 9500,
    },
    { caption: 'The interview line: a **JOIN** combines tables horizontally, matching rows on a key and adding columns; a **UNION** combines results vertically, appending rows with the same column layout.', duration: 9500 },
  ],
  Scene,
});
