'use client';
import { Arrow, Box, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const WIDE = [
  [101, 1, 'Asha', 'Pune', 'pen, ink'],
  [102, 3, 'Chen', 'Pune', 'pad'],
  [103, 1, 'Asha', 'Pune', 'pen'],
];
const FIRST = [
  [101, 'pen', 1, 'Asha', 'Pune'],
  [101, 'ink', 1, 'Asha', 'Pune'],
  [102, 'pad', 3, 'Chen', 'Pune'],
  [103, 'pen', 1, 'Asha', 'Pune'],
];
const ORDERS_2NF = [
  [101, 1, 'Asha', 'Pune'],
  [102, 3, 'Chen', 'Pune'],
  [103, 1, 'Asha', 'Pune'],
];
const ITEMS = [
  [101, 'pen'],
  [101, 'ink'],
  [102, 'pad'],
  [103, 'pen'],
];
const ORDERS = [
  [101, 1],
  [102, 3],
  [103, 1],
];

const FORMS = [
  { id: '1NF', rule: 'one value per cell' },
  { id: '2NF', rule: 'depends on the whole key' },
  { id: '3NF', rule: 'nothing but the key' },
];
const formX = (i: number) => 200 + i * 300;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const stage = c.pick<number>({ 0: -1, 2: 0, 3: 1, 4: 2, 5: 3 });
  const final = s >= 4;
  const customers = [
    [1, 'Asha', s >= 5 ? 'Mumbai' : 'Pune'],
    [3, 'Chen', 'Pune'],
  ];

  const wideTint: Record<number, Tone> = s === 0 ? { 0: 'warning', 2: 'warning' } : {};

  return (
    <>
      <SceneTitle sub="split one wide table so every fact is stored once">Normalization</SceneTitle>

      {/* step 0-1: the wide table */}
      <Table
        x={40}
        y={220}
        label="orders_wide (stored table)"
        columns={['order_id', 'customer_id', 'name', 'city', 'items']}
        colW={[120, 150, 90, 90, 150]}
        rows={WIDE}
        rowKeys={[101, 102, 103]}
        highlightRows={wideTint}
        highlightCols={s === 0 ? { 4: 'danger' } : {}}
        show={s <= 1}
      />
      <Label x={40} y={460} anchor="start" size="sm" tone="warning" weight={620} wrap={900} show={s === 0}>
        Asha, Pune: written twice
      </Label>
      <Label x={40} y={510} anchor="start" size="sm" tone="danger" weight={620} wrap={900} show={s === 0}>
        a whole list in one cell
      </Label>

      {/* step 2: 1NF */}
      <Table
        x={40}
        y={220}
        label="orders_wide in 1NF"
        columns={['order_id', 'product', 'customer_id', 'name', 'city']}
        colW={[120, 110, 150, 90, 90]}
        rows={FIRST}
        rowKeys={['101pen', '101ink', '102pad', '103pen']}
        highlightCols={{ 0: 'accent', 1: 'accent' }}
        highlightRows={{ 0: 'warning', 1: 'warning', 3: 'warning' }}
        show={s === 2}
      />
      <Label x={640} y={290} anchor="start" size="sm" tone="accent" weight={620} wrap={330} show={s === 2}>
        key: order_id + product
      </Label>
      <Label x={640} y={350} anchor="start" size="sm" tone="warning" wrap={330} show={s === 2}>
        Asha, Pune now appears three times
      </Label>

      {/* step 3: 2NF */}
      <Table
        x={40}
        y={220}
        label="orders (stored table)"
        columns={['order_id', 'customer_id', 'name', 'city']}
        colW={[120, 150, 90, 90]}
        rows={ORDERS_2NF}
        rowKeys={[101, 102, 103]}
        highlightCols={{ 1: 'accent', 2: 'warning', 3: 'warning' }}
        show={s === 3}
      />
      <Label x={40} y={460} anchor="start" size="sm" tone="warning" wrap={480} show={s === 3}>
        name and city depend on customer_id, not on the key
      </Label>

      {/* steps 4-6: 3NF, three linked tables */}
      <Table
        x={40}
        y={220}
        label="customers"
        columns={['id', 'name', 'city']}
        colW={[60, 90, 120]}
        rows={customers}
        rowKeys={[1, 3]}
        highlightRows={s === 5 ? { 0: 'success' } : {}}
        highlightCols={s === 4 ? { 1: 'accent', 2: 'accent' } : {}}
        show={final}
      />
      <Table
        x={380}
        y={220}
        label="orders"
        columns={['id', 'customer_id']}
        colW={[80, 160]}
        rows={ORDERS}
        rowKeys={[101, 102, 103]}
        show={final}
        delay={0.15}
      />
      <Table
        x={s === 3 ? 560 : 680}
        y={220}
        label="order_items"
        columns={['order_id', 'product']}
        colW={[120, 120]}
        rows={ITEMS}
        rowKeys={['101pen', '101ink', '102pad', '103pen']}
        highlightCols={s === 3 ? { 0: 'accent' } : {}}
        show={s >= 3}
        delay={0.15}
      />
      <Arrow from={[375, 295]} to={[315, 295]} tone="info" show={s === 6} />
      <Arrow from={[675, 295]} to={[628, 295]} tone="info" show={s === 6} />
      <Label x={40} y={420} anchor="start" size="sm" tone="success" weight={620} wrap={330} show={s === 5}>
        Asha moves: 1 row changes
      </Label>
      <Label x={40} y={540} anchor="start" size="sm" tone="muted" wrap={900} show={s === 6}>
        each arrow is an id link: to read an order with its customer&apos;s city, a query must join the tables back together
      </Label>

      {/* the ladder of normal forms */}
      {FORMS.map((f, i) => (
        <g key={f.id}>
          <Box x={formX(i)} y={630} w={150} h={64} label={f.id} mono labelSize="sm" tone={i === stage ? 'accent' : i < stage ? 'success' : 'muted'} fill={i === stage ? 'soft' : 'surface'} glow={i === stage} show={c.during(1, 4)} delay={i * 0.1} />
          <Label x={formX(i)} y={690} size="xs" tone={i === stage ? 'accent' : 'muted'} show={c.during(1, 4)} delay={i * 0.1}>
            {f.rule}
          </Label>
        </g>
      ))}
      {[0, 1].map((i) => (
        <Arrow key={i} from={[formX(i) + 80, 630]} to={[formX(i + 1) - 80, 630]} tone="muted" show={c.during(1, 4)} />
      ))}
    </>
  );
}

export default defineChapter({
  title: 'One fact, stored once',
  steps: [
    { caption: 'One wide table holds orders, customers and products together. "Asha lives in Pune" is written **twice**, and the `items` cell holds a whole list.', duration: 7500 },
    { caption: '**Normalization** splits a table like this into smaller linked tables so that **every fact is stored once**. It goes in stages called **normal forms**; each one is a rule that removes one kind of repetition.', duration: 9000 },
    { caption: '**First normal form (1NF)**: one value per cell. The list becomes one row per product, so a row is now identified by `order_id` **plus** `product`. Asha\'s details repeat even more.', duration: 9000 },
    { caption: '**Second normal form (2NF)**: every column must depend on the **whole** key. Customer details depend only on `order_id`, half the key, so they move to an `orders` table. Products stay in `order_items`.', duration: 10000 },
    { caption: '**Third normal form (3NF)**: no column may depend on another non-key column. `name` and `city` depend on `customer_id`, so they move to `customers`. Three small tables, each fact once.', duration: 10000 },
    {
      caption: 'Asha moves to Mumbai: **one row** changes. A customer can now exist with no orders, and deleting an order no longer deletes the customer. The update, insert and delete **anomalies** are gone.',
      duration: 9500,
      checkpoint: {
        prompt: 'Asha moves to Mumbai. In the three normalized tables, how many rows must change?',
        options: ['1', '2', '3'],
        answer: 0,
        explanation: 'Her city is stored once, in her customers row. The wide table needed 2 changes and the 1NF table 3.',
      },
    },
    { caption: 'The cost: an order\'s customer city now lives two tables away, so reading it needs **joins**. Interview line: normalization stores each fact once to prevent anomalies; the price is more joins on reads.', duration: 10000 },
  ],
  Scene,
});
