'use client';
import { Arrow, Box, CodeBlock, Label, NetNode, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

const ORDERS = [
  [101, 1, '30.00', '2026-01-05'],
  [102, 3, '12.50', '2026-01-07'],
  [103, 1, '8.00', '2026-02-11'],
  [104, 2, '45.00', '2026-02-14'],
  [105, 4, '20.00', '2026-02-15'],
];

const OLTP_SQL = `INSERT INTO orders (id, customer_id, amount, ordered_on)
VALUES (105, 4, 20.00, '2026-02-15');
SELECT * FROM orders WHERE id = 105;`;

const OLAP_SQL = `SELECT SUM(amount) AS revenue
FROM orders;`;

const BURST = ['INSERT order 106', 'SELECT order 42', 'UPDATE stock 7', 'INSERT order 107', 'SELECT order 105'];

const BLANK = [
  ['', '', '', ''],
  ['', '', '', ''],
  ['', '', '', ''],
  ['', '', '', ''],
  ['', '', '', ''],
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const oltp = s === 1 || s === 2;
  const olap = s === 3;

  return (
    <>
      <SceneTitle sub="running the business vs studying it">OLTP vs OLAP</SceneTitle>

      {/* step 0: the two jobs */}
      <Box x={270} y={380} w={420} h={300} tone="info" fill="soft" show={s === 0}>
        <Label y={-100} size="lg" weight={650} tone="info">OLTP</Label>
        <Label y={-55} size="sm" tone="muted">online transaction processing</Label>
        <Label y={10} size="sm">runs the business:</Label>
        <Label y={45} size="sm">checkouts, sign-ups,</Label>
        <Label y={80} size="sm">stock updates</Label>
      </Box>
      <Box x={730} y={380} w={420} h={300} tone="accent" fill="soft" show={s === 0} delay={0.2}>
        <Label y={-100} size="lg" weight={650} tone="accent">OLAP</Label>
        <Label y={-55} size="sm" tone="muted">online analytical processing</Label>
        <Label y={10} size="sm">studies the business:</Label>
        <Label y={45} size="sm">sales per month,</Label>
        <Label y={80} size="sm">best customers</Label>
      </Box>

      {/* steps 1-3: the same table, used two ways */}
      <CodeBlock x={60} y={140} w={880} lang="sql" code={OLTP_SQL} highlight={c.pick({ 1: [1, 2], 2: [3] })} focus show={oltp} />
      <CodeBlock x={60} y={140} w={880} lang="sql" code={OLAP_SQL} highlight={[1]} show={olap} />
      <Table
        x={60}
        y={350}
        label="orders (stored table)"
        columns={['id', 'customer_id', 'amount', 'ordered_on']}
        colW={[80, 180, 130, 190]}
        rowH={48}
        rows={ORDERS}
        rowKeys={ORDERS.map((r) => r[0]!)}
        highlightRows={oltp ? { 4: 'info' } : {}}
        highlightCols={olap ? { 2: 'accent' } : {}}
        show={s >= 1 && s <= 3}
      />
      <Label x={350} y={680} size="sm" tone="faint" show={s >= 1 && s <= 3}>
        … plus years of older orders
      </Label>

      <Label x={680} y={380} anchor="start" size="md" weight={650} tone="info" show={s === 1}>
        1 row
      </Label>
      <Label x={680} y={425} anchor="start" size="sm" tone="muted" wrap={300} show={s === 1}>
        but every column of it
      </Label>
      {BURST.map((q, i) => (
        <Box key={q} x={815} y={380 + i * 56} w={280} h={44} mono labelSize="xs" label={q} tone="info" fill="soft" show={s === 2} delay={i * 0.15} />
      ))}
      <Label x={815} y={680} size="sm" tone="info" wrap={300} show={s === 2} delay={0.8}>
        thousands per second
      </Label>

      <Label x={680} y={380} anchor="start" size="md" weight={650} tone="accent" show={olap}>
        every row
      </Label>
      <Label x={680} y={425} anchor="start" size="sm" tone="muted" wrap={280} show={olap}>
        but only one column
      </Label>
      <Table x={700} y={500} label="result (temporary)" columns={['revenue']} colW={[180]} rowH={48} rows={[['115.50']]} highlightRows={{ 0: 'accent' }} show={olap} delay={0.4} />

      {/* step 4: the two shapes */}
      <Table x={60} y={230} label="OLTP touches" columns={['id', 'cust', 'amount', 'date']} colW={100} rowH={52} rows={BLANK} highlightRows={{ 2: 'info' }} show={s === 4} />
      <Table x={540} y={230} label="OLAP touches" columns={['id', 'cust', 'amount', 'date']} colW={100} rowH={52} rows={BLANK} highlightCols={{ 2: 'accent' }} show={s === 4} delay={0.2} />
      <Label x={260} y={580} size="md" weight={650} tone="info" show={s === 4}>
        a few whole rows
      </Label>
      <Label x={740} y={580} size="md" weight={650} tone="accent" show={s === 4} delay={0.2}>
        a few columns, all rows
      </Label>
      <Label x={500} y={660} size="sm" tone="muted" wrap={860} show={s === 4} delay={0.4}>
        different shapes need different designs
      </Label>

      {/* step 5: both jobs on one database */}
      <NetNode kind="user" x={150} y={330} label="shoppers" tone="info" show={s === 5} />
      <NetNode kind="db" x={500} y={330} label="checkout database" tone={s === 5 ? 'danger' : 'ink'} show={s === 5} />
      <NetNode kind="user" x={850} y={330} label="month-end report" tone="accent" show={s === 5} />
      <Arrow from={[150, 330]} to={[500, 330]} trim={[70, 80]} tone="info" label="tiny writes" show={s === 5} />
      <Arrow from={[850, 330]} to={[500, 330]} trim={[70, 80]} tone="accent" width="bold" label="huge scan" show={s === 5} delay={0.3} />
      <Label x={500} y={540} size="md" weight={650} tone="danger" show={s === 5} delay={0.6}>
        checkouts slow down
      </Label>
      <Label x={500} y={600} size="sm" tone="muted" wrap={820} show={s === 5} delay={0.6}>
        both jobs compete for the same disk and processor
      </Label>

      {/* step 6: keep them apart */}
      <NetNode kind="user" x={120} y={260} label="shoppers" tone="info" show={s === 6} />
      <NetNode kind="db" x={400} y={260} label="OLTP database" sub="normalized" tone="info" show={s === 6} />
      <NetNode kind="db" x={400} y={560} label="data warehouse" sub="read-optimized" tone="accent" show={s === 6} delay={0.3} />
      <NetNode kind="user" x={760} y={560} label="analysts" tone="accent" show={s === 6} delay={0.3} />
      <Arrow from={[120, 260]} to={[400, 260]} trim={[60, 70]} tone="info" show={s === 6} />
      <Arrow from={[400, 260]} to={[400, 560]} trim={[130, 70]} tone="success" dashed label="copy on a schedule" labelOffset={130} show={s === 6} delay={0.5} />
      <Arrow from={[760, 560]} to={[400, 560]} trim={[60, 70]} tone="accent" show={s === 6} delay={0.6} />

      {/* step 7: summary */}
      <Table
        x={60}
        y={180}
        columns={['', 'OLTP', 'OLAP']}
        colW={[220, 330, 330]}
        rowH={60}
        rows={[
          ['query', 'change one order', 'sum all orders'],
          ['rows read', 'a few', 'millions'],
          ['writes', 'constant, tiny', 'batch loads'],
          ['data', 'current state', 'history'],
          ['schema', 'normalized', 'denormalized'],
        ]}
        highlightCols={{ 1: 'info', 2: 'accent' }}
        show={s >= 7}
      />
      <Label x={500} y={600} size="sm" tone="muted" wrap={860} show={s >= 7} delay={0.4}>
        OLTP: many small transactions, safe writes. OLAP: few big read-only scans of history, in a separate store.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Two jobs, two shapes',
  steps: [
    { caption: 'A database can do two very different jobs. **OLTP**, online transaction processing, *runs* the business. **OLAP**, online analytical processing, *studies* it.', duration: 8500 },
    { caption: 'OLTP first. Dana checks out: the app inserts her order, then reads it back. Each query touches **one row**, but every column of that row.', duration: 8000 },
    { caption: 'Now multiply. Thousands of shoppers do this at the same time, so each tiny query must finish in milliseconds, and the data must stay correct while many writes overlap.', duration: 8500 },
    { caption: 'OLAP next. At month end an analyst asks: how much did we sell? `SUM(amount)` reads the `amount` of **every** order, years of history, and ignores the other columns. It changes nothing.', duration: 9500 },
    { caption: 'Compare the shapes. OLTP touches a few **whole rows**; OLAP touches a few **columns across all rows**. Different shapes need different designs.', duration: 8000 },
    {
      caption: 'Run the month-end report on the checkout database at noon, and the huge scan **competes** with checkouts for the same disk and processor. Shoppers wait.',
      duration: 8500,
      checkpoint: {
        prompt: 'The month-end report runs on the checkout database at noon. What happens to checkouts?',
        options: ['Nothing: a read-only report cannot affect writes', 'They slow down: the big scan competes for the same resources'],
        answer: 1,
        explanation: 'Reads and writes share the same disk, memory and processor, so a scan of millions of rows takes capacity away from tiny checkout queries.',
      },
    },
    { caption: 'So keep them apart. The OLTP database stays **normalized** for fast, safe writes. A copy of the data moves on a schedule into a separate, read-optimized analytical database: a **data warehouse**.', duration: 9500 },
    { caption: 'The interview answer: OLTP serves many small concurrent transactions on current data; OLAP runs few large read-only scans over history, in a separate, often denormalized store.', duration: 8500 },
  ],
  Scene,
});
