'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const FACT: [number, number] = [500, 430];
const DIMS = [
  { id: 'date', name: 'dim_date', sub: 'day, month, year', at: [180, 245] as [number, number] },
  { id: 'customer', name: 'dim_customer', sub: 'name, city, country', at: [820, 245] as [number, number] },
  { id: 'product', name: 'dim_product', sub: 'name, category, dept', at: [180, 615] as [number, number] },
  { id: 'channel', name: 'dim_channel', sub: 'website, phone app', at: [820, 615] as [number, number] },
];

const QUERY = `SELECT p.department, SUM(f.amount) AS revenue
FROM fact_sales AS f
JOIN dim_product AS p ON p.product_key = f.product_key
GROUP BY p.department;`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const star = s <= 1 || s === 3 || s === 5;
  const lit: string[] = s === 3 ? ['product'] : s === 5 ? ['date', 'customer'] : [];
  const toneOf = (id: string): Tone => (lit.length === 0 ? 'info' : lit.includes(id) ? 'accent' : 'faint');

  return (
    <>
      <SceneTitle sub="one fact in the centre, dimensions one hop away">Star schema</SceneTitle>

      {/* the star */}
      {DIMS.map((d, i) => (
        <Arrow key={`l-${d.id}`} from={FACT} to={d.at} head="none" trim={[175, 100]} tone={toneOf(d.id)} width={lit.includes(d.id) ? 'bold' : 'base'} show={star && s >= 1} delay={s === 1 ? 0.2 + i * 0.12 : 0} />
      ))}
      {DIMS.map((d, i) => (
        <Box key={d.id} x={d.at[0]} y={d.at[1]} w={280} h={100} mono labelSize="sm" label={d.name} sub={d.sub} tone={s === 0 ? 'ink' : toneOf(d.id)} fill="soft" show={star} delay={s === 0 ? 0.2 + i * 0.1 : 0} />
      ))}
      <Box x={FACT[0]} y={FACT[1]} w={280} h={170} tone="accent" fill="soft" glow={s === 1} show={star}>
        <Label y={-45} size="md" weight={650} mono tone="accent">fact_sales</Label>
        <Label y={0} size="xs" tone="muted">one row per item sold</Label>
        <Label y={35} size="xs" mono>keys · qty · amount</Label>
      </Box>
      <Label x={500} y={720} size="sm" tone="muted" show={s === 1} delay={0.7}>
        every dimension joins straight to the fact
      </Label>
      <Label x={420} y={580} size="md" weight={650} tone="accent" show={s === 3} delay={0.3}>
        1 join
      </Label>
      <Label x={500} y={720} size="sm" tone="accent" show={s === 5} delay={0.3}>
        month and city: 2 joins, each one hop
      </Label>

      {/* step 2: a dimension is wide and denormalized */}
      <Table
        x={100}
        y={220}
        label="dim_product (one wide table)"
        columns={['product_key', 'name', 'category', 'department']}
        colW={[170, 160, 150, 180]}
        rowH={56}
        rows={[
          [10, 'Tea', 'Drinks', 'Grocery'],
          [11, 'Mug', 'Kitchen', 'Home'],
          [12, 'Notebook', 'Paper', 'Office'],
          [13, 'Coffee', 'Drinks', 'Grocery'],
        ]}
        highlightRows={{ 0: 'warning', 3: 'warning' }}
        show={s === 2}
      />
      <Label x={500} y={540} size="md" weight={650} tone="warning" show={s === 2} delay={0.3}>
        "Drinks, Grocery" repeats: denormalized on purpose
      </Label>
      <Label x={500} y={600} size="sm" tone="muted" wrap={820} show={s === 2} delay={0.4}>
        no separate category or department tables, so no extra joins. Dimensions are small, so the repeats are cheap.
      </Label>

      {/* step 4: the query */}
      <CodeBlock x={60} y={150} w={880} lang="sql" code={QUERY} highlight={[3]} show={s === 4} />
      <Table x={60} y={440} label="result (temporary)" columns={['department', 'revenue']} colW={[200, 160]} rowH={50} rows={[['Grocery', '36.00'], ['Home', '22.00'], ['Office', '37.50']]} show={s === 4} delay={0.3} />
      <Label x={480} y={480} anchor="start" size="sm" tone="muted" wrap={460} show={s === 4} delay={0.5}>
        the fact, plus one join per dimension you need
      </Label>

      {/* step 6: trade-off */}
      <Box x={500} y={280} w={820} h={130} tone="success" fill="soft" show={s >= 6}>
        <Label y={-30} size="md" weight={650} tone="success">gains: simple and fast</Label>
        <Label y={15} size="sm" tone="muted">same query pattern every time; few joins,</Label>
        <Label y={45} size="sm" tone="muted">each from the big fact to a small dimension</Label>
      </Box>
      <Box x={500} y={460} w={820} h={130} tone="warning" fill="soft" show={s >= 6} delay={0.2}>
        <Label y={-30} size="md" weight={650} tone="warning">costs: repeated text in dimensions</Label>
        <Label y={15} size="sm" tone="muted">renaming a category updates many rows;</Label>
        <Label y={45} size="sm" tone="muted">fine for small tables loaded by a pipeline</Label>
      </Box>
    </>
  );
}

export default defineChapter({
  title: 'One hop from the centre',
  steps: [
    { caption: 'A warehouse has one fact table and several dimension tables. A **star schema** is the simplest way to connect them.', duration: 6500 },
    { caption: 'Put the fact table in the **centre**. Join each dimension **directly** to it by its key. Drawn out, it looks like a star.', duration: 7500 },
    { caption: 'Each dimension is **one wide table**. `dim_product` keeps name, category and department together, so "Drinks, Grocery" repeats. That repetition is **denormalized** on purpose: no extra tables to join.', duration: 10000 },
    {
      caption: 'Revenue by department: department lives in `dim_product`, which is joined straight to the fact. **One join.**',
      duration: 7000,
      checkpoint: {
        prompt: 'In this star, how many joins does "revenue by department" need?',
        options: ['1: fact_sales to dim_product', '2: product, then a department table', '3 or more'],
        answer: 0,
        explanation: 'Department is stored inline in dim_product, and every dimension is one hop from the fact.',
      },
    },
    { caption: 'The query is the fact plus one `JOIN`, grouped by a dimension column. Every analytics query in a star follows this same pattern.', duration: 8000 },
    { caption: 'Revenue by month and city? Join `dim_date` and `dim_customer`, each straight to the fact. Never a chain of tables.', duration: 7500 },
    { caption: 'The trade-off: simple, fast queries in exchange for some repeated text in small dimension tables. For a warehouse loaded by a pipeline, that is a good deal.', duration: 8500 },
  ],
  Scene,
});
