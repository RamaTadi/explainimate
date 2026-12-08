'use client';
import { Arrow, Box, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const LINES: (string | number | null)[][] = [
  [20260105, 1, 10, '8.00'],
  [20260105, 1, 11, '22.00'],
  [20260107, 3, 12, '12.50'],
  [20260211, 1, 10, '8.00'],
  [20260214, 2, 12, '25.00'],
  [20260214, 2, 10, '20.00'],
];
const TOTAL_ROW = [20260105, null, null, '30.00'];
const DAILY = [
  [20260105, '30.00'],
  [20260107, '12.50'],
  [20260211, '8.00'],
  [20260214, '45.00'],
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lines = s >= 1 && s <= 5;
  const daily = s >= 2 && s <= 4;
  const mixed = s === 5;
  const rows = mixed ? [...LINES, TOTAL_ROW] : LINES;

  const lineCols: Record<number, Tone> = s === 3 ? { 1: 'success', 2: 'success' } : {};
  const lineRows: Record<number, Tone> = mixed ? { 6: 'danger' } : s === 2 ? { 0: 'accent', 1: 'accent' } : {};
  const dailyRows: Record<number, Tone> = s === 2 ? { 0: 'accent' } : {};

  return (
    <>
      <SceneTitle sub="decide what one row stands for, first">Grain of a fact table</SceneTitle>

      {/* step 0: definition */}
      <Box x={500} y={290} w={820} h={110} tone="accent" fill="soft" show={s === 0}>
        <Label y={-16} size="md" weight={650} tone="accent">grain = what exactly one row stands for</Label>
        <Label y={26} size="sm" tone="muted">stated in plain business words</Label>
      </Box>
      <Box x={290} y={480} w={380} h={90} mono labelSize="sm" label="one row per item sold" tone="info" fill="soft" show={s === 0} delay={0.3} />
      <Box x={710} y={480} w={380} h={90} mono labelSize="sm" label="one row per day" tone="info" fill="soft" show={s === 0} delay={0.45} />

      {/* item-level table */}
      <Table
        x={30}
        y={200}
        label={mixed ? 'fact_sales (one row per item?)' : 'fact_sales (one row per item sold)'}
        columns={['date_key', 'customer_key', 'product_key', 'amount']}
        colW={[130, 160, 150, 110]}
        rowH={44}
        rows={rows}
        rowKeys={rows.map((_, i) => i)}
        highlightRows={lineRows}
        highlightCols={lineCols}
        show={lines}
      />
      <Label x={305} y={530} size="sm" tone="muted" show={s >= 1 && s <= 4}>
        6 rows
      </Label>

      {/* daily table */}
      <Table x={720} y={200} label="daily_sales" columns={['date_key', 'amount']} colW={[130, 110]} rowH={44} rows={DAILY} highlightRows={dailyRows} show={daily} delay={0.2} />
      <Label x={840} y={442} size="sm" tone="muted" show={daily}>
        4 rows
      </Label>
      <Arrow from={[590, 260]} to={[710, 260]} tone="success" show={s === 2 || s === 4} delay={0.1} />
      <Label x={500} y={600} size="sm" tone="muted" wrap={880} show={s === 2}>
        GROUP BY date_key: smaller, but customer and product are gone
      </Label>

      {/* step 3: which can answer revenue per category? */}
      <Label x={305} y={600} size="md" weight={650} tone="success" show={s === 3} delay={0.2}>
        has product_key: can answer
      </Label>
      <Label x={840} y={500} size="md" weight={650} tone="danger" wrap={260} show={s === 3} delay={0.4}>
        no product_key: cannot answer
      </Label>

      {/* step 4: roll up, never down */}
      <Arrow from={[710, 380]} to={[590, 380]} tone="danger" dashed show={s === 4} delay={0.3} />
      <Label x={500} y={610} size="md" weight={650} tone="success" show={s === 4}>
        fine → coarse: always possible (GROUP BY)
      </Label>
      <Label x={500} y={670} size="md" weight={650} tone="danger" show={s === 4} delay={0.3}>
        coarse → fine: impossible, the detail is gone
      </Label>

      {/* step 5: mixed grain */}
      <Label x={600} y={300} anchor="start" size="sm" tone="danger" wrap={380} show={mixed} delay={0.3}>
        a daily-total row sneaks in
      </Label>
      <Box x={790} y={430} w={360} h={130} tone="danger" fill="soft" show={mixed} delay={0.5}>
        <Label y={-30} size="sm" mono>SUM(amount)</Label>
        <Label y={15} size="md" weight={650} tone="danger" mono>125.50</Label>
        <Label y={50} size="xs" tone="muted">true total: 95.50</Label>
      </Box>
      <Label x={500} y={630} size="sm" tone="muted" wrap={880} show={mixed} delay={0.6}>
        the 5 January sales are counted twice
      </Label>

      {/* step 6: summary */}
      <Box x={500} y={250} w={820} h={90} tone="accent" fill="soft" show={s >= 6}>
        <Label size="md" weight={650} tone="accent">1. declare the grain first, in one sentence</Label>
      </Box>
      <Box x={500} y={370} w={820} h={90} tone="success" fill="soft" show={s >= 6} delay={0.15}>
        <Label size="md" weight={650} tone="success">2. keep the finest practical grain</Label>
      </Box>
      <Box x={500} y={490} w={820} h={90} tone="danger" fill="soft" show={s >= 6} delay={0.3}>
        <Label size="md" weight={650} tone="danger">3. never mix grains in one table</Label>
      </Box>
    </>
  );
}

export default defineChapter({
  title: 'What one row means',
  steps: [
    { caption: 'Before designing a fact table, decide its **grain**: what exactly one row stands for, in plain business words. "One row per item sold" and "one row per day" are two different grains.', duration: 9500 },
    { caption: 'The shop\'s `fact_sales` has item grain: each row is one product on one order, with its date, customer, product and amount. Six rows.', duration: 8000 },
    { caption: 'Roll it up with `GROUP BY date_key` and you get a daily grain: the two items sold on 5 January become one row of 30.00. Four rows, far fewer over years, but customer and product are gone.', duration: 10000 },
    {
      caption: 'Revenue per product category needs `product_key`. Only the item-grain table still has it; the daily table cannot answer.',
      duration: 8000,
      checkpoint: {
        prompt: 'Which table can answer "revenue per product category"?',
        options: ['Only fact_sales (item grain)', 'Only daily_sales (day grain)', 'Both of them'],
        answer: 0,
        explanation: 'The daily table summed products away. Only the finer grain still knows which product each amount came from.',
      },
    },
    { caption: 'You can always roll a fine grain **up** to a coarse one. You can never split a daily total back **down** into its items. So warehouses keep the finest practical grain.', duration: 9000 },
    { caption: 'Now mix grains: someone adds a daily-total row to the item table. `SUM(amount)` returns 125.50 instead of 95.50, because 5 January is counted twice.', duration: 9000 },
    { caption: 'The rules: declare the grain first, keep the finest practical grain, and never mix grains in one fact table.', duration: 7000 },
  ],
  Scene,
});
