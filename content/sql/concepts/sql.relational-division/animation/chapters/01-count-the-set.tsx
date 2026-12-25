'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const PRODUCTS = ['Pen', 'Mug', 'Cap'];
const CUSTOMERS: { id: number; bought: string[] }[] = [
  { id: 1, bought: ['Pen', 'Mug', 'Cap'] },
  { id: 2, bought: ['Pen', 'Pen', 'Mug'] },
  { id: 3, bought: ['Cap'] },
];
const distinct = (xs: string[]) => [...new Set(xs)];

const Q_STAR = `SELECT customer_id
FROM purchases
GROUP BY customer_id
HAVING COUNT(*)
  = (SELECT COUNT(*) FROM products);`;
const Q_DISTINCT = `SELECT customer_id
FROM purchases
GROUP BY customer_id
HAVING COUNT(DISTINCT product)
  = (SELECT COUNT(*) FROM products);`;

const LANE_Y = [420, 505, 590];
const CHIP_X = (i: number) => 250 + i * 110;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const code = c.pick<string>({ 0: Q_STAR, 3: Q_DISTINCT });
  const highlight = c.pick<number[]>({ 0: [], 1: [3], 2: [4, 5], 3: [4], 4: [4, 5], 5: [], 6: [] });
  const useDistinct = c.at(3);
  const lanesShown = s <= 4 || s === 6;

  return (
    <>
      <SceneTitle sub="keep a customer only if their set of products is the whole set">Bought every product?</SceneTitle>

      <CodeBlock x={20} y={130} w={590} lineH={34} lang="sql" code={code} highlight={highlight} focus={highlight.length > 0} show={c.during(1, 5)} />

      <Label x={650} y={150} anchor="start" size="sm" tone="muted" mono show={s !== 7}>
        products (stored table)
      </Label>
      {PRODUCTS.map((p, i) => (
        <Box key={p} x={690 + i * 100} y={200} w={88} h={50} label={p} mono labelSize="sm" tone="ink" show={s !== 7} />
      ))}
      <Label x={690} y={265} anchor="start" size="sm" tone={c.during(2, 4) ? 'accent' : 'muted'} weight={650} show={s !== 7}>
        3 products in total
      </Label>

      <Label x={40} y={362} anchor="start" size="sm" tone="muted" mono show={lanesShown}>
        purchases, grouped by customer
      </Label>
      {CUSTOMERS.map((cu, ci) => {
        const y = LANE_Y[ci] ?? 0;
        const count = useDistinct ? distinct(cu.bought).length : cu.bought.length;
        const passes = count === 3;
        const verdictTone: Tone = passes ? (useDistinct || cu.id === 1 ? 'success' : 'warning') : 'danger';
        const missing = PRODUCTS.filter((p) => !cu.bought.includes(p));
        return (
          <g key={cu.id}>
            <Label x={40} y={y} anchor="start" size="sm" weight={650} show={lanesShown}>
              {`customer ${cu.id}`}
            </Label>
            {cu.bought.map((p, i) => {
              const repeat = cu.bought.indexOf(p) !== i;
              return (
                <Box
                  key={i}
                  x={CHIP_X(i)}
                  y={y}
                  w={96}
                  h={50}
                  label={p}
                  mono
                  labelSize="sm"
                  tone={useDistinct && repeat ? 'faint' : 'info'}
                  fill="soft"
                  dashed={useDistinct && repeat}
                  show={lanesShown}
                />
              );
            })}
            {missing.map((p, i) => (
              <Box key={`m-${p}`} x={CHIP_X(cu.bought.length + i)} y={y} w={96} h={50} label={p} mono labelSize="sm" tone="danger" fill="none" dashed show={c.at(4) && lanesShown} />
            ))}
            <Label x={655} y={y} anchor="start" size="sm" mono tone={c.during(2, 4) ? 'accent' : 'muted'} show={c.during(2, 4)}>
              {useDistinct ? `DISTINCT = ${count}` : `COUNT(*) = ${count}`}
            </Label>
            <Label x={890} y={y} anchor="start" size="sm" weight={700} tone={verdictTone} show={s === 2 || s === 4}>
              {passes ? 'keep' : 'drop'}
            </Label>
          </g>
        );
      })}

      <Label x={630} y={675} anchor="start" size="sm" tone="warning" weight={650} wrap={350} show={s === 2}>
        customer 2 passes, but never bought a Cap
      </Label>
      <Label x={630} y={675} anchor="start" size="sm" tone="ink" wrap={350} show={s === 3}>
        the repeated Pen no longer counts
      </Label>

      <Table columns={['customer_id']} rows={[[1]]} x={650} y={420} rowH={50} colW={[200]} label="result (temporary)" highlightRows={{ 0: 'success' }} show={s === 5} />
      <Label x={40} y={420} anchor="start" size="sm" tone="muted" wrap={560} show={s === 5}>
        check: customer 2, who should not qualify, is missing
      </Label>

      <Label x={630} y={675} anchor="start" size="sm" tone="ink" wrap={350} show={s === 6}>
        "bought all" = there is NO product they did NOT buy (two NOT EXISTS)
      </Label>

      <Label x={500} y={430} size="md" tone="accent" weight={650} wrap={860} show={s === 7}>
        GROUP BY the customer, then HAVING COUNT(DISTINCT product) = (SELECT COUNT(*) FROM products).
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Bought them all? Count the distinct products',
  steps: [
    { caption: 'The shop sells three products. Each customer\'s purchases are shown in a row; customer 2 bought Pen twice. Question: which customers bought **every** product? A question with "all" or "every" is called **relational division**.', duration: 9000 },
    { caption: '`GROUP BY customer_id` puts each customer\'s purchases in one group. Now compare each group with the full product list.' },
    {
      caption: 'First try: keep groups whose `COUNT(*)` equals the number of products, 3. Customer 1 passes, and so does **customer 2**: three rows, but only two different products.',
      duration: 8500,
      checkpoint: {
        prompt: 'With HAVING COUNT(*) = 3, which customers pass?',
        options: ['Only customer 1', 'Customers 1 and 2', 'All three'],
        answer: 1,
        explanation: 'COUNT(*) counts purchase rows. Customer 2 has 3 rows (Pen, Pen, Mug), so they pass even though they never bought a Cap.',
      },
    },
    { caption: '`COUNT(DISTINCT product)` counts **different** products, so the repeated Pen counts once. Customer 2 drops to 2.' },
    { caption: 'Now the test is honest: 3 different products out of 3 means all of them. Customer 1 is kept; customer 2 is missing Cap and customer 3 is missing Pen and Mug.', duration: 8000 },
    { caption: 'The result is customer 1. A quick check: pick a customer who should **not** qualify, like customer 2, and confirm they are not in the result.' },
    { caption: 'Another way to say it: a customer qualifies when there is **no product they did not buy**. Two nested `NOT EXISTS` checks express that and give the same answer, but the count is easier to read.', duration: 8500 },
    { caption: 'The interview line: group by the customer and keep those whose **COUNT(DISTINCT product)** equals the total number of products; DISTINCT stops repeat purchases from faking a full set.' },
  ],
  Scene,
});
