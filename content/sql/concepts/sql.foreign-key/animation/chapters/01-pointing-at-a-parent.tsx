'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const CUST = [
  [1, 'Asha'],
  [2, 'Ben'],
  [3, 'Chen'],
  [4, 'Dana'],
] as const;
type Ord = readonly [number, number, string];
const ORD: Ord[] = [
  [101, 1, '30.00'],
  [102, 3, '12.50'],
  [103, 1, '8.00'],
  [104, 2, '45.00'],
];
const NEW: Ord = [105, 4, '19.99'];

const CX = 40;
const OX = 560;
const TY = 190;
const RH = 46;
const CW = [70, 110];
const OW = [80, 160, 110];
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;

const ATTEMPT: Record<number, { text: string; tone: Tone; err: string[] }> = {
  2: { text: 'INSERT INTO orders VALUES (105, 4, 19.99);', tone: 'success', err: [] },
  3: {
    text: 'INSERT INTO orders VALUES (106, 9, 5.00);',
    tone: 'danger',
    err: ['ERROR: insert or update on table "orders" violates', 'foreign key constraint "orders_customer_id_fkey"', 'DETAIL: Key (customer_id)=(9) is not present', 'in table "customers".'],
  },
  4: {
    text: 'DELETE FROM customers WHERE id = 3;',
    tone: 'danger',
    err: ['ERROR: update or delete on table "customers" violates', 'foreign key constraint "orders_customer_id_fkey"', 'DETAIL: Key (id)=(3) is still referenced from table "orders".'],
  },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const orders = s >= 2 ? [...ORD, NEW] : ORD;
  const att = ATTEMPT[s];
  const oHl: Record<number, Tone> = {};
  const cHl: Record<number, Tone> = {};
  if (s === 2) (oHl[4] = 'success'), (cHl[3] = 'success');
  if (s === 4) (oHl[1] = 'danger'), (cHl[2] = 'danger');
  if (s === 5) (oHl[0] = 'info'), (oHl[2] = 'info'), (cHl[0] = 'info');
  const showArrows = s <= 5;
  return (
    <>
      <SceneTitle sub="a column that must point at a row that exists">Foreign key</SceneTitle>

      <Table x={CX} y={TY} colW={CW} rowH={RH} columns={['id', 'name']} rows={CUST} rowKeys={CUST.map((r) => r[0])} highlightRows={cHl} highlightCols={s === 0 ? { 0: 'accent' } : {}} label="customers (parent)" />
      <Table x={OX} y={TY} colW={OW} rowH={RH} columns={['id', 'customer_id', 'amount']} rows={orders} rowKeys={orders.map((r) => r[0])} highlightRows={oHl} highlightCols={s === 0 || s === 1 ? { 1: 'accent' } : {}} label="orders (child)" />

      {orders.map((o, i) => (
        <Arrow key={o[0]} from={[OX - 6, rowY(i)]} to={[CX + 186, rowY(o[1] - 1)]} tone={oHl[i] ?? 'faint'} width="hair" show={showArrows} delay={s === 0 ? 0.3 + i * 0.15 : 0} />
      ))}

      {/* the declaration */}
      <CodeBlock x={40} y={470} w={920} lineH={40} lang="sql" title="inside CREATE TABLE orders" code="customer_id INTEGER REFERENCES customers (id)" highlight={[1]} show={s === 1} />
      <Label x={500} y={640} size="sm" tone="accent" wrap={880} show={s === 1}>
        every customer_id must match an existing customers.id: referential integrity
      </Label>

      {/* attempts */}
      <Box x={500} y={550} w={760} h={64} mono labelSize="sm" label={att?.text ?? ''} tone={att?.tone ?? 'ink'} fill="soft" show={att !== undefined} />
      {(att?.err ?? []).map((ln, i) => (
        <Label key={`${s}-${i}`} x={60} y={615 + i * 34} anchor="start" size="sm" mono tone="danger">
          {ln}
        </Label>
      ))}
      <Label x={500} y={640} size="sm" tone="success" show={s === 2}>
        customer 4 exists: the order is stored
      </Label>
      <Box x={CX + 110} y={TY + RH * 5 + 30} w={220} h={50} dashed fill="none" tone="danger" label="no customer 9" labelSize="sm" show={s === 3} />

      {/* step 5: PK vs FK */}
      <Label x={60} y={520} anchor="start" size="sm" tone="info" wrap={880} show={s === 5}>
        customer_id 1 appears twice: a foreign key may repeat (one customer, many orders)
      </Label>
      <Label x={60} y={590} anchor="start" size="sm" tone="muted" wrap={880} show={s === 5}>
        it may also be NULL, meaning &quot;no customer&quot;, unless declared NOT NULL
      </Label>
      <Label x={60} y={520} anchor="start" size="sm" weight={650} tone="accent" wrap={880} show={s === 6}>
        primary key: identifies rows in its own table, unique, never NULL
      </Label>
      <Label x={60} y={590} anchor="start" size="sm" weight={650} tone="info" wrap={880} show={s === 6}>
        foreign key: points at a key in another table, may repeat
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Every reference leads to a real row',
  steps: [
    { caption: 'Each order stores the **primary key** of the customer who placed it: `customer_id`. Order 102 says 3, so it belongs to Chen. `customers` is the **parent** table, `orders` the **child**.', duration: 9000 },
    { caption: '`REFERENCES customers (id)` makes `customer_id` a **foreign key**. The database now promises that every `customer_id` matches a real customer. That promise is called **referential integrity**.', duration: 9000 },
    { caption: 'A new order for customer 4 is checked against `customers`. Dana exists, so the order is stored.' },
    {
      caption: 'An order for customer **9** is checked too. There is no customer 9, so the row is **rejected**: it would be an orphan, a child pointing at nothing.',
      duration: 8500,
      checkpoint: {
        prompt: 'customer_id is a foreign key to customers(id). No customer 9 exists. What happens to INSERT INTO orders VALUES (106, 9, 5.00)?',
        options: ['It is stored; customer 9 can be added later', 'It is rejected with a foreign key error', 'Customer 9 is created automatically'],
        answer: 1,
        explanation: 'The foreign key requires a matching parent row at the moment of the insert. With no customer 9, the database rejects the order.',
      },
    },
    { caption: 'The parent is protected too. Deleting Chen is **blocked** while order 102 still points at him. The next lesson shows how to choose what happens instead.', duration: 8000 },
    { caption: 'Unlike a primary key, a foreign key\'s values **can repeat**: customer 1 has two orders. It can also be NULL, meaning "no customer", unless the column is declared `NOT NULL`.', duration: 8500 },
    { caption: 'Interview line: a **primary key** identifies rows in its own table; a **foreign key** must match a key in another table, so the database rejects orphans and blocks deleting a parent that is still referenced.', duration: 9000 },
  ],
  Scene,
});
