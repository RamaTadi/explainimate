'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const FACT: [number, number] = [440, 280];
const DATE: [number, number] = [160, 280];
const CUST: [number, number] = [840, 280];
const PROD: [number, number] = [440, 460];
const CAT: [number, number] = [830, 460];
const DEPT: [number, number] = [830, 630];

const QUERY = `SELECT d.department, SUM(f.amount) AS revenue
FROM fact_sales AS f
JOIN dim_product AS p ON p.product_key = f.product_key
JOIN dim_category AS c ON c.category_key = p.category_key
JOIN dim_department AS d
  ON d.department_key = c.department_key
GROUP BY d.department;`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 1 || s === 3;
  const snow = s >= 1;
  const path = s === 3;
  const other: Tone = path ? 'faint' : 'info';
  const chain: Tone = path ? 'accent' : 'info';

  return (
    <>
      <SceneTitle sub="a star whose dimensions are normalized">Snowflake schema</SceneTitle>

      {/* the diagram */}
      <Arrow from={FACT} to={DATE} head="none" trim={[130, 120]} tone={other} show={diagram} />
      <Arrow from={FACT} to={CUST} head="none" trim={[130, 120]} tone={other} show={diagram} />
      <Arrow from={FACT} to={PROD} head="none" trim={[55, 45]} tone={chain} width={path ? 'bold' : 'base'} show={diagram} />
      <Arrow from={PROD} to={CAT} head="none" trim={[160, 150]} tone={chain} width={path ? 'bold' : 'base'} show={diagram && snow} delay={s === 1 ? 0.4 : 0} />
      <Arrow from={CAT} to={DEPT} head="none" trim={[45, 45]} tone={chain} width={path ? 'bold' : 'base'} show={diagram && snow} delay={s === 1 ? 0.7 : 0} />

      <Box x={FACT[0]} y={FACT[1]} w={260} h={110} mono labelSize="md" label="fact_sales" sub="keys · qty · amount" tone="accent" fill="soft" show={diagram} />
      <Box x={DATE[0]} y={DATE[1]} w={240} h={90} mono labelSize="sm" label="dim_date" sub="day, month, year" tone={other} fill="soft" show={diagram} />
      <Box x={CUST[0]} y={CUST[1]} w={240} h={90} mono labelSize="sm" label="dim_customer" sub="name, city" tone={other} fill="soft" show={diagram} />
      <Box x={PROD[0]} y={PROD[1]} w={320} h={90} mono labelSize="sm" label="dim_product" sub={snow ? 'name, category_key' : 'name, category, department'} tone={s === 0 ? 'warning' : chain} fill="soft" show={diagram} />
      <Box x={CAT[0]} y={CAT[1]} w={300} h={90} mono labelSize="sm" label="dim_category" sub="category, department_key" tone={chain} fill="soft" show={diagram && snow} delay={s === 1 ? 0.4 : 0} />
      <Box x={DEPT[0]} y={DEPT[1]} w={300} h={90} mono labelSize="sm" label="dim_department" sub="department" tone={chain} fill="soft" show={diagram && snow} delay={s === 1 ? 0.7 : 0} />

      <Label x={440} y={620} size="sm" tone="warning" wrap={700} show={s === 0} delay={0.3}>
        star: one wide product table, so "Drinks, Grocery" repeats on every drink
      </Label>
      <Label x={330} y={630} size="sm" tone="info" wrap={420} show={s === 1} delay={0.9}>
        category and department move into their own tables: the point branches
      </Label>
      <Label x={330} y={620} size="lg" weight={650} tone="accent" show={path} delay={0.3}>
        3 joins
      </Label>
      <Label x={330} y={670} size="sm" tone="muted" show={path} delay={0.4}>
        (the star needed 1)
      </Label>

      {/* step 2: the tables */}
      <Table x={60} y={190} label="dim_product" columns={['product_key', 'name', 'category_key']} colW={[170, 130, 190]} rowH={46} rows={[[10, 'Tea', 1], [13, 'Coffee', 1]]} highlightCols={{ 2: 'accent' }} show={s === 2} />
      <Table x={60} y={380} label="dim_category" columns={['category_key', 'category', 'department_key']} colW={[190, 140, 210]} rowH={46} rows={[[1, 'Drinks', 1]]} highlightCols={{ 0: 'accent', 2: 'info' }} highlightRows={{ 0: 'success' }} show={s === 2} delay={0.2} />
      <Table x={60} y={530} label="dim_department" columns={['department_key', 'department']} colW={[210, 170]} rowH={46} rows={[[1, 'Grocery']]} highlightCols={{ 0: 'info' }} highlightRows={{ 0: 'success' }} show={s === 2} delay={0.4} />
      <Label x={640} y={400} anchor="start" size="md" weight={650} tone="success" wrap={340} show={s === 2} delay={0.6}>
        "Drinks" stored once
      </Label>
      <Label x={640} y={550} anchor="start" size="md" weight={650} tone="success" wrap={380} show={s === 2} delay={0.7}>
        "Grocery" stored once
      </Label>
      <Label x={640} y={250} anchor="start" size="sm" tone="muted" wrap={340} show={s === 2} delay={0.5}>
        each table points at the next by a key
      </Label>

      {/* step 4: the query */}
      <CodeBlock x={40} y={140} w={920} lang="sql" code={QUERY} highlight={[3, 4, 5, 6]} show={s === 4} />
      <Table x={60} y={520} label="result (temporary)" columns={['department', 'revenue']} colW={[200, 160]} rowH={44} rows={[['Grocery', '36.00'], ['Home', '22.00'], ['Office', '37.50']]} show={s === 4} delay={0.3} />
      <Label x={480} y={560} anchor="start" size="sm" tone="muted" wrap={460} show={s === 4} delay={0.5}>
        same answer as the star, but three joins instead of one
      </Label>

      {/* step 5: comparison */}
      <Table
        x={60}
        y={180}
        columns={['', 'star', 'snowflake']}
        colW={[240, 320, 320]}
        rowH={62}
        rows={[
          ['dimensions', 'one wide table', 'chains of tables'],
          ['repeated text', 'yes', 'no'],
          ['joins', 'one per dim', 'several per dim'],
          ['queries', 'simple, faster', 'longer, slower'],
        ]}
        highlightCols={{ 1: 'success', 2: 'info' }}
        show={s === 5}
      />

      {/* step 6: choosing */}
      <Box x={500} y={290} w={820} h={120} tone="success" fill="soft" show={s >= 6}>
        <Label y={-22} size="md" weight={650} tone="success">default: star</Label>
        <Label y={20} size="sm" tone="muted">dimensions are small, so repeats are cheap; every report stays simple</Label>
      </Box>
      <Box x={500} y={460} w={820} h={120} tone="info" fill="soft" show={s >= 6} delay={0.2}>
        <Label y={-22} size="md" weight={650} tone="info">snowflake when it pays</Label>
        <Label y={20} size="sm" tone="muted">a very large dimension, or a hierarchy shared by many</Label>
      </Box>
    </>
  );
}

export default defineChapter({
  title: 'Normalizing the points of the star',
  steps: [
    { caption: 'Start from a star: the fact in the centre, each dimension one wide table. In `dim_product`, "Drinks" and "Grocery" repeat on every drink.', duration: 8000 },
    { caption: 'Now **normalize** the product dimension: move category and department into their own tables, linked by keys. The point of the star branches out. That is a **snowflake schema**.', duration: 9500 },
    { caption: 'Look inside. `dim_product` keeps a `category_key`; `dim_category` keeps a `department_key`. Each description is stored **once**, so renaming "Drinks" changes one row.', duration: 9500 },
    {
      caption: 'The cost: revenue by department must walk the chain: fact to product, product to category, category to department. **Three joins**, where the star needed one.',
      duration: 9000,
      checkpoint: {
        prompt: 'In this snowflake, how many joins does "revenue by department" need?',
        options: ['1', '2', '3'],
        answer: 2,
        explanation: 'Department is now two tables away from the product, which is one away from the fact: three hops.',
      },
    },
    { caption: 'The query gives the same answer as the star, with two extra joins to write, read and run.', duration: 7000 },
    { caption: 'Star vs snowflake: the star repeats text but keeps every question one hop away; the snowflake removes the repeats but adds hops and longer queries.', duration: 8500 },
    { caption: 'Most warehouses choose the **star**: dimensions are small, so repeats are cheap. Snowflake a dimension only when it is very large, or its hierarchy is shared by many.', duration: 9000 },
  ],
  Scene,
});
