'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const CUSTOMERS = [
  [1, 'Asha', 'Pune'],
  [2, 'Ben', 'London'],
  [3, 'Chen', 'Pune'],
  [4, 'Dana', 'Austin'],
];
const ORDERS = [
  [101, 1, '30.00'],
  [102, 3, '12.50'],
  [103, 1, '8.00'],
  [104, 2, '45.00'],
];
const CUST_ROW: Record<number, number> = { 1: 0, 2: 1, 3: 2, 4: 3 };

const Q = {
  join: 'SELECT o.id, o.amount, c.name, c.city\nFROM orders AS o\nJOIN customers AS c\n  ON c.id = o.customer_id;',
  wide: 'SELECT id, amount, customer_name, city\nFROM orders_wide;',
  update: "UPDATE orders_wide\nSET city = 'Mumbai'\nWHERE customer_name = 'Asha';",
  missed: "UPDATE orders_wide\nSET city = 'Mumbai'\nWHERE id = 101;",
};

const rowMid = (y: number, i: number) => y + 50 * (i + 1) + 25;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const code = c.pick<string>({ 0: Q.join, 1: Q.wide, 2: Q.update, 3: Q.missed });
  const city = (id: number, base: string) => {
    if (base !== 'Pune' || (id !== 101 && id !== 103)) return base;
    if (s === 2) return 'Mumbai';
    if (s === 3 && id === 101) return 'Mumbai';
    return base;
  };
  const wide = ORDERS.map((o) => {
    const cu = CUSTOMERS[CUST_ROW[o[1] as number]!]!;
    return [o[0]!, o[2]!, cu[1]!, city(o[0] as number, cu[2] as string)];
  });
  const wideTint: Record<number, Tone> = {};
  if (s === 2) [0, 2].forEach((i) => (wideTint[i] = 'warning'));
  if (s === 3) {
    wideTint[0] = 'danger';
    wideTint[2] = 'danger';
  }

  return (
    <>
      <SceneTitle sub="copy data on purpose so reads skip the join">Denormalization</SceneTitle>

      <CodeBlock x={40} y={140} w={640} lineH={38} lang="sql" code={code} highlight={s === 0 ? [3, 4] : s === 1 ? [2] : s === 3 ? [3] : [2]} highlightTone={s === 3 ? 'danger' : 'accent'} show={s <= 3} />

      {/* step 0: normalized read needs a join */}
      <Table x={700} y={190} label="customers" columns={['id', 'name', 'city']} colW={[60, 90, 120]} rows={CUSTOMERS} rowKeys={[1, 2, 3, 4]} show={s === 0} />
      <Table x={40} y={380} label="orders (stored table)" columns={['id', 'customer_id', 'amount']} colW={[80, 160, 110]} rows={ORDERS} rowKeys={[101, 102, 103, 104]} highlightCols={{ 1: 'accent' }} show={s === 0} />
      {ORDERS.map((o, i) => (
        <Arrow key={o[0]} from={[396, rowMid(380, i)]} to={[692, rowMid(190, CUST_ROW[o[1] as number]!)]} tone="accent" show={s === 0} delay={0.3 + i * 0.15} />
      ))}
      <Label x={700} y={500} anchor="start" size="sm" tone="muted" wrap={260} show={s === 0}>
        every read repeats this matching work
      </Label>

      {/* steps 1-3: the denormalized table */}
      <Table
        x={40}
        y={350}
        label="orders_wide (stored table)"
        columns={['id', 'amount', 'customer_name', 'city']}
        colW={[80, 110, 190, 120]}
        rows={wide}
        rowKeys={[101, 102, 103, 104]}
        highlightRows={wideTint}
        highlightCols={s === 1 ? { 2: 'info', 3: 'info' } : {}}
        show={c.during(1, 3)}
      />
      <Label x={600} y={420} anchor="start" size="sm" tone="success" weight={620} wrap={360} show={s === 1}>
        one table, no join: a simpler, faster read
      </Label>
      <Label x={600} y={520} anchor="start" size="sm" tone="info" wrap={360} show={s === 1}>
        name and city are copies of customers data
      </Label>
      <Label x={600} y={420} anchor="start" size="sm" tone="warning" weight={620} wrap={360} show={s === 2}>
        UPDATE 2: every copy must change
      </Label>
      <Label x={600} y={520} anchor="start" size="sm" tone="muted" wrap={360} show={s === 2}>
        normalized design: 1 row in customers
      </Label>
      <Label x={600} y={420} anchor="start" size="sm" tone="danger" weight={620} wrap={360} show={s === 3}>
        one copy missed: Asha lives in Mumbai and in Pune
      </Label>

      {/* step 4: the safe pattern */}
      <Box x={230} y={260} w={390} h={110} label="orders + customers" sub="normalized: source of truth" mono labelSize="sm" tone="success" fill="soft" show={s === 4} />
      <Arrow from={[428, 260]} to={[572, 260]} tone="accent" label="refresh" show={s === 4} delay={0.3} />
      <Box x={770} y={260} w={390} h={110} label="orders_wide" sub="denormalized copy for reads" mono labelSize="sm" tone="info" fill="soft" show={s === 4} delay={0.5} />
      <Label x={40} y={400} anchor="start" size="sm" tone="ink" weight={620} show={s === 4} delay={0.6}>
        Right when data is read far more than it changes:
      </Label>
      {['reporting and analytics tables, rebuilt on a schedule', 'a stored total, such as an order count per customer', 'values that never change once written, such as an old invoice'].map((t, i) => (
        <Label key={t} x={60} y={460 + i * 55} anchor="start" size="sm" tone="muted" wrap={900} show={s === 4} delay={0.7 + i * 0.15}>
          {`• ${t}`}
        </Label>
      ))}

      {/* step 5: the trade-off */}
      <Box x={270} y={380} w={420} h={260} tone="muted" fill="surface" show={s === 5} />
      <Box x={730} y={380} w={420} h={260} tone="info" fill="surface" show={s === 5} delay={0.2} />
      <Label x={270} y={290} size="md" weight={650} show={s === 5}>
        normalized
      </Label>
      <Label x={730} y={290} size="md" weight={650} tone="info" show={s === 5} delay={0.2}>
        denormalized
      </Label>
      {[
        ['each fact stored once', 'reads need joins', 'a change touches 1 row'],
        ['facts copied on purpose', 'reads skip the join', 'a change touches every copy'],
      ].map((col, ci) =>
        col.map((t, i) => (
          <Label key={t} x={ci === 0 ? 270 : 730} y={350 + i * 55} size="sm" tone={i === 1 ? (ci === 0 ? 'warning' : 'success') : i === 2 ? (ci === 0 ? 'success' : 'warning') : 'muted'} show={s === 5} delay={0.3 + i * 0.15 + ci * 0.1}>
            {t}
          </Label>
        )),
      )}
    </>
  );
}

export default defineChapter({
  title: 'Copies for faster reads',
  steps: [
    { caption: 'A dashboard shows every order with its customer\'s city, thousands of times a minute. Normalized, the city lives only in `customers`, so every read must **join**: match each order to its customer row.', duration: 9500 },
    { caption: '**Denormalization** copies `customer_name` and `city` onto each order row on purpose. Now the read is **one table, no join**: simpler, and usually faster.', duration: 8500 },
    {
      caption: 'The price: "Asha lives in Pune" is now stored **once per order**. When she moves, the update must change **2 rows**, not 1. More orders means more copies to change.',
      duration: 9000,
      checkpoint: {
        prompt: 'Asha moves to Mumbai. How many rows of orders_wide must change?',
        options: ['1', '2', '4'],
        answer: 1,
        explanation: 'Asha has two orders, 101 and 103, and each row holds its own copy of her city.',
      },
    },
    { caption: 'Miss one copy and the table **contradicts itself**: order 101 says Mumbai, order 103 still says Pune. This is the update anomaly that normalization exists to prevent.', duration: 8500 },
    { caption: 'So denormalize only when data is **read far more often than it changes** and the join is measurably too slow. Keep the normalized tables as the **source of truth** and refresh the copy from them.', duration: 10000 },
    { caption: 'Interview line: denormalization adds **deliberate copies** so frequent reads avoid joins. It trades faster reads for slower writes, extra space and the risk of copies disagreeing.', duration: 8500 },
  ],
  Scene,
});
