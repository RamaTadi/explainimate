'use client';
import { Arrow, Box, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const ROWS = [
  [101, 7, 1, 'Pen'],
  [101, 9, 2, 'Notebook'],
  [102, 7, 1, 'Pen'],
] as const;

const TX = 60;
const TY = 190;
const RH = 54;
const W = [140, 160, 130, 190];
const colC = (i: number) => TX + W.slice(0, i).reduce((a, b) => a + b, 0) + W[i]! / 2;
const BOTTOM = TY + RH * 4;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const bigOn = s <= 3;
  const cols: Record<number, Tone> = s === 0 ? { 0: 'accent', 1: 'accent' } : s === 1 ? { 0: 'accent', 1: 'accent', 2: 'success' } : s === 2 ? { 1: 'accent', 3: 'warning' } : s === 3 ? { 3: 'danger' } : {};
  return (
    <>
      <SceneTitle sub="every non-key column depends on the whole key">Second normal form (2NF)</SceneTitle>

      <Table x={TX} y={TY} label="order_items (stored table)" columns={['order_id', 'product_id', 'quantity', 'product_name']} colW={W} rowH={RH} rows={ROWS} highlightCols={cols} highlightRows={s === 3 ? { 0: 'danger', 2: 'danger' } : {}} show={bigOn} />
      <Box x={845} y={TY + 40} w={290} h={90} tone="accent" fill="soft" show={s <= 2}>
        <Label y={-16} size="sm" weight={650} tone="accent">
          composite key
        </Label>
        <Label y={18} size="xs" mono>
          (order_id, product_id)
        </Label>
      </Box>

      {/* step 1: quantity needs both parts */}
      <Arrow from={[colC(0), BOTTOM + 8]} to={[colC(2) - 10, BOTTOM + 8]} bend={0.25} tone="success" show={s === 1} />
      <Arrow from={[colC(1), BOTTOM + 8]} to={[colC(2) + 10, BOTTOM + 8]} bend={0.3} tone="success" show={s === 1} delay={0.15} />
      <Label x={60} y={560} anchor="start" size="sm" weight={620} tone="success" wrap={880} show={s === 1}>
        quantity needs both: how many of product 7 in order 101
      </Label>
      <Label x={60} y={610} anchor="start" size="sm" tone="muted" wrap={880} show={s === 1}>
        it depends on the whole key
      </Label>

      {/* step 2: product_name needs only product_id */}
      <Arrow from={[colC(1), BOTTOM + 8]} to={[colC(3), BOTTOM + 8]} bend={0.25} tone="warning" show={s === 2} />
      <Label x={60} y={560} anchor="start" size="sm" weight={620} tone="warning" wrap={880} show={s === 2}>
        product_name needs only product_id: product 7 is always Pen
      </Label>
      <Label x={60} y={610} anchor="start" size="sm" tone="muted" wrap={880} show={s === 2}>
        it depends on part of the key: a partial dependency
      </Label>

      {/* step 3: the repetition */}
      <Label x={60} y={480} anchor="start" size="md" weight={650} tone="danger" show={s === 3}>
        &quot;product 7 is Pen&quot; is stored on every order line
      </Label>
      <Label x={60} y={540} anchor="start" size="sm" tone="muted" wrap={880} show={s === 3}>
        rename it and many rows change; miss one and they disagree
      </Label>
      <Label x={60} y={590} anchor="start" size="sm" tone="muted" wrap={880} show={s === 3}>
        a product nobody ordered has nowhere to keep its name
      </Label>

      {/* step 4-5: split */}
      <Table
        x={40}
        y={210}
        label="order_items"
        columns={['order_id', 'product_id', 'quantity']}
        colW={[140, 160, 130]}
        rowH={RH}
        rows={ROWS.map((r) => [r[0], r[1], r[2]])}
        highlightCols={{ 1: 'accent' }}
        show={s >= 4}
      />
      <Table
        x={560}
        y={210}
        label="products"
        columns={['product_id', 'product_name']}
        colW={[160, 200]}
        rowH={RH}
        rows={[
          [7, 'Pen'],
          [9, 'Notebook'],
        ]}
        highlightRows={{ 0: 'success' }}
        highlightCols={{ 0: 'accent' }}
        show={s >= 4}
        delay={0.2}
      />
      <Label x={560} y={410} anchor="start" size="sm" weight={620} tone="success" wrap={400} show={s === 4}>
        Pen is stored once
      </Label>
      <Label x={40} y={500} anchor="start" size="sm" tone="muted" wrap={900} show={s === 4}>
        order lines refer to the product by product_id
      </Label>

      <Label x={40} y={500} anchor="start" size="sm" weight={650} tone="accent" wrap={900} show={s >= 5}>
        2NF = 1NF + every non-key column depends on the whole key
      </Label>
      <Label x={40} y={555} anchor="start" size="sm" tone="muted" wrap={900} show={s >= 5}>
        only composite keys can have partial dependencies
      </Label>
      <Label x={40} y={605} anchor="start" size="sm" tone="muted" wrap={900} show={s >= 5}>
        a 1NF table with a one-column key is already in 2NF
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Depend on the whole key',
  steps: [
    { caption: 'Order lines are keyed by two columns, `(order_id, product_id)`: a composite key. **Second normal form (2NF)** asks that every other column depend on the **whole** key.', duration: 8000 },
    { caption: 'Column B **depends on** A when knowing A tells you exactly one B. To know the quantity you need **both** the order and the product. So quantity depends on the whole key.', duration: 9000 },
    {
      caption: 'product_name needs only product_id: product 7 is a Pen in every order. It depends on **part** of the key, a **partial dependency**, and that breaks 2NF.',
      duration: 9000,
      checkpoint: {
        prompt: 'The key is (order_id, product_id). Which column depends on only part of it?',
        options: ['quantity', 'product_name'],
        answer: 1,
        explanation: 'A product\'s name is the same in every order, so product_id alone determines it. Quantity needs both the order and the product.',
      },
    },
    { caption: 'A partial dependency repeats data. "Product 7 is Pen" is stored on every line that contains it. Renaming it means updating many rows, and a product nobody has ordered has nowhere to store its name.', duration: 9500 },
    { caption: 'The fix: move product_name, with the part of the key it depends on, into its own `products` table. The name is stored once, and order lines refer to it by product_id.', duration: 8500 },
    { caption: 'In one line: **2NF** is 1NF plus no partial dependencies. Only composite keys can have them, so a 1NF table with a one-column key is already in 2NF.', duration: 8000 },
  ],
  Scene,
});
