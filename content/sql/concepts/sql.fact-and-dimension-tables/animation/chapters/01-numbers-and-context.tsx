'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const FACT = [
  [20260105, 1, 10, 2, '8.00'],
  [20260105, 1, 11, 1, '22.00'],
  [20260107, 3, 12, 1, '12.50'],
  [20260211, 1, 10, 2, '8.00'],
];

const QUERY = `SELECT p.category, SUM(f.amount) AS revenue
FROM fact_sales AS f
JOIN dim_product AS p ON p.product_key = f.product_key
GROUP BY p.category;`;

// fact table geometry (for arrows)
const FX = 190;
const FY = 450;
const FW = [130, 160, 150, 70, 110];
const colMid = (i: number) => FX + FW.slice(0, i).reduce((a, b) => a + b, 0) + FW[i]! / 2;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const model = s >= 1 && s <= 5;
  const dims = s >= 3 && s <= 5;
  const factCols: Record<number, Tone> = s === 1 ? { 3: 'accent', 4: 'accent' } : s === 2 ? { 0: 'info', 1: 'info', 2: 'info' } : {};

  return (
    <>
      <SceneTitle sub="the numbers, and what they describe">Fact vs dimension tables</SceneTitle>

      {/* step 0: the two kinds of words in a question */}
      <Label x={500} y={300} size="lg" weight={600} show={s === 0}>
        revenue per product category per month?
      </Label>
      <Box x={290} y={470} w={360} h={140} tone="accent" fill="soft" show={s === 0} delay={0.3}>
        <Label y={-30} size="md" weight={650} tone="accent">revenue</Label>
        <Label y={20} size="sm" tone="muted">a number to add up</Label>
      </Box>
      <Box x={710} y={470} w={360} h={140} tone="info" fill="soft" show={s === 0} delay={0.5}>
        <Label y={-30} size="md" weight={650} tone="info">category, month</Label>
        <Label y={20} size="sm" tone="muted">descriptions to group by</Label>
      </Box>

      {/* steps 1-5: the fact table */}
      <Table
        x={FX}
        y={FY}
        columns={['date_key', 'customer_key', 'product_key', 'qty', 'amount']}
        colW={FW}
        rowH={46}
        rows={FACT}
        highlightCols={factCols}
        show={model}
      />
      <Label x={176} y={FY + 23} anchor="end" size="sm" mono tone="muted" show={model}>
        fact_sales
      </Label>
      <Label x={500} y={712} size="sm" tone="faint" show={model}>
        … grows with every sale: millions of rows
      </Label>
      <Label x={500} y={200} size="md" weight={650} tone="accent" show={s === 1}>
        measures: the numbers you add up
      </Label>
      <Label x={500} y={260} size="sm" tone="muted" wrap={820} show={s === 1}>
        quantity sold and amount paid, for each event
      </Label>
      <Label x={500} y={200} size="md" weight={650} tone="info" show={s === 2}>
        foreign keys: which date, customer, product
      </Label>
      <Label x={500} y={260} size="sm" tone="muted" wrap={820} show={s === 2}>
        bare numbers, each pointing at a row in another table
      </Label>

      {/* steps 3-5: dimensions around it */}
      <Table x={30} y={190} label="dim_date" columns={['date_key', 'month']} colW={[130, 110]} rowH={40} rows={[[20260105, '2026-01'], [20260107, '2026-01'], [20260211, '2026-02']]} show={dims} />
      <Table x={290} y={190} label="dim_customer" columns={['customer_key', 'city']} colW={[160, 110]} rowH={40} rows={[[1, 'Pune'], [2, 'London'], [3, 'Pune']]} show={dims} delay={0.15} />
      <Table
        x={575}
        y={190}
        label="dim_product"
        columns={['product_key', 'name', 'category']}
        colW={[150, 140, 120]}
        rowH={40}
        rows={[[10, 'Tea', 'Drinks'], [11, 'Mug', 'Kitchen'], [12, 'Notebook', 'Paper']]}
        highlightCols={s === 5 ? { 2: 'success' } : {}}
        show={dims}
        delay={0.3}
      />
      <Arrow from={[colMid(0), FY]} to={[150, 352]} trim={[4, 4]} tone="info" show={dims} delay={0.4} />
      <Arrow from={[colMid(1), FY]} to={[425, 352]} trim={[4, 4]} tone="info" show={dims} delay={0.5} />
      <Arrow from={[colMid(2), FY]} to={[715, 352]} trim={[4, 4]} tone="info" show={dims} delay={0.6} />
      <Label x={905} y={510} size="sm" tone="ink" wrap={170} show={s === 4}>
        fact: long, narrow, keeps growing
      </Label>
      <Label x={905} y={630} size="sm" tone="muted" wrap={170} show={s === 4} delay={0.2}>
        dims: short, descriptive
      </Label>

      {/* step 6: the query */}
      <CodeBlock x={60} y={150} w={880} lang="sql" code={QUERY} highlight={c.pick({ 6: [1, 4] })} show={s === 6} />
      <Table x={60} y={440} label="result (temporary)" columns={['category', 'revenue']} colW={[180, 160]} rowH={50} rows={[['Drinks', '36.00'], ['Kitchen', '22.00'], ['Paper', '37.50']]} show={s === 6} delay={0.3} />
      <Label x={460} y={470} anchor="start" size="sm" tone="info" wrap={480} show={s === 6} delay={0.5}>
        group by a dimension column
      </Label>
      <Label x={460} y={530} anchor="start" size="sm" tone="accent" wrap={480} show={s === 6} delay={0.6}>
        add up a fact measure
      </Label>

      {/* step 7: rule of thumb */}
      <Box x={500} y={290} w={800} h={110} tone="accent" fill="soft" show={s >= 7}>
        <Label y={-18} size="md" weight={650} tone="accent">you add it up → fact measure</Label>
        <Label y={24} size="sm" tone="muted">amount, quantity</Label>
      </Box>
      <Box x={500} y={450} w={800} h={110} tone="info" fill="soft" show={s >= 7} delay={0.2}>
        <Label y={-18} size="md" weight={650} tone="info">you filter or group by it → dimension</Label>
        <Label y={24} size="sm" tone="muted">city, category, month</Label>
      </Box>
      <Label x={500} y={590} size="sm" tone="muted" wrap={860} show={s >= 7} delay={0.4}>
        facts: events with numbers and keys. dimensions: the who, what, when, where.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Numbers and their context',
  steps: [
    { caption: 'Look at a typical analytics question. **Revenue** is a number to add up. **Category** and **month** are descriptions to group by. A warehouse stores these two kinds of data in two kinds of table.', duration: 10000 },
    { caption: 'The **fact table** records business events, here one row per item sold. `qty` and `amount` are its **measures**: the numbers you sum or average.', duration: 8500 },
    { caption: 'The other columns are **foreign keys**: bare numbers saying which date, which customer and which product the event belongs to.', duration: 7500 },
    { caption: 'Each key points at a row in a **dimension table**: `dim_date`, `dim_customer`, `dim_product`. Dimensions hold the descriptive context: who, what, when, where.', duration: 9000 },
    { caption: 'Notice the shapes. The fact table is long and narrow and grows with every sale. Dimensions are short, full of descriptive text, and change rarely.', duration: 8000 },
    {
      caption: 'A product\'s **category** describes the product, so it lives in `dim_product`. Store it once there, not on millions of fact rows.',
      duration: 8000,
      checkpoint: {
        prompt: 'You want to report revenue by product category. Where does the `category` column belong?',
        options: ['In the fact table, next to amount', 'In the product dimension'],
        answer: 1,
        explanation: 'Category describes a product and you group by it, so it is a dimension attribute. The fact row only stores product_key.',
      },
    },
    { caption: 'A query joins the fact to the dimension it needs, **groups by** a dimension column and **adds up** a fact measure: revenue per category.', duration: 8500 },
    { caption: 'Rule of thumb: if you add it up, it is a fact measure. If you filter or group by it, it is a dimension attribute.', duration: 7500 },
  ],
  Scene,
});
