'use client';
import { Arrow, Box, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

const FLAT_COLS = ['order', 'name', 'city', 'amount'];
const flat = (asha: string, asha2: string) => [
  [101, 'Asha', asha, '30.00'],
  [102, 'Chen', 'Pune', '12.50'],
  [103, 'Asha', asha2, '8.00'],
  [104, 'Ben', 'London', '45.00'],
];

const RH = 54;
const TY = 230;
const CX = 40;
const CW = [70, 110, 140];
const OX = 540;
const OW = [100, 190, 130];
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const C_RIGHT = CX + CW.reduce((a, b) => a + b, 0);

// order row index -> customer row index
const LINKS = [
  { o: 0, c: 0, at: 3 },
  { o: 1, c: 2, at: 3 },
  { o: 2, c: 0, at: 3 },
  { o: 3, c: 1, at: 4 },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const flatOn = s <= 1;
  const split = s >= 2 && s <= 5;
  const city = s >= 5 ? 'Mumbai' : 'Pune';
  const custHl = c.pick<Record<number, Tone>>({ 0: {}, 4: { 1: 'accent' }, 5: { 0: 'success' }, 6: {} });
  const ordHl = c.pick<Record<number, Tone>>({ 0: {}, 4: { 3: 'accent' }, 5: { 0: 'success', 2: 'success' }, 6: {} });
  return (
    <>
      <SceneTitle sub="store each fact once, link rows by equal values">The relational model</SceneTitle>

      {/* steps 0-1: one big sheet that repeats customer details */}
      <Table x={210} y={TY} colW={[130, 140, 150, 160]} rowH={RH} columns={FLAT_COLS} rows={flat(s === 1 ? 'Mumbai' : 'Pune', 'Pune')} rowKeys={[101, 102, 103, 104]} label="orders, with customer details copied in" highlightRows={s === 0 ? { 0: 'warning', 2: 'warning' } : { 0: 'success', 2: 'danger' }} show={flatOn} />
      <Label x={500} y={560} size="sm" tone="warning" wrap={760} show={s === 0}>
        &quot;Asha, Pune&quot; is written twice
      </Label>
      <Label x={500} y={560} size="sm" weight={620} tone="danger" wrap={760} show={s === 1}>
        one row updated, one missed: is Asha in Pune or Mumbai?
      </Label>

      {/* steps 2-5: two tables linked by customer_id = id */}
      <Table x={CX} y={TY} colW={CW} rowH={RH} columns={['id', 'name', 'city']} rows={[[1, 'Asha', city], [2, 'Ben', 'London'], [3, 'Chen', 'Pune']]} rowKeys={[1, 2, 3]} label="customers" highlightRows={custHl} highlightCols={s === 2 ? { 0: 'info' } : {}} show={split} />
      <Table x={OX} y={TY} colW={OW} rowH={RH} columns={['id', 'customer_id', 'amount']} rows={[[101, 1, '30.00'], [102, 3, '12.50'], [103, 1, '8.00'], [104, 2, '45.00']]} rowKeys={[101, 102, 103, 104]} label="orders" highlightRows={ordHl} highlightCols={s === 2 ? { 1: 'info' } : {}} show={split} />
      {LINKS.map((l) => (
        <Arrow key={l.o} from={[OX - 6, rowY(l.o)]} to={[C_RIGHT + 6, rowY(l.c)]} tone={s === 4 && l.o === 3 ? 'accent' : s === 5 && l.c === 0 ? 'success' : 'muted'} width={s === 4 && l.o === 3 ? 'bold' : 'base'} show={split && s >= l.at} />
      ))}
      <Label x={500} y={560} size="sm" tone="info" wrap={880} show={s === 2}>
        each order keeps only customer_id: the id of the customer who placed it
      </Label>
      <Label x={500} y={560} size="sm" tone="muted" wrap={880} show={s === 3}>
        the link is just equal values: orders.customer_id = customers.id
      </Label>
      <Label x={500} y={560} size="sm" weight={620} tone="accent" wrap={880} show={s === 4}>
        customer_id 2 matches id 2: order 104 is Ben&apos;s
      </Label>
      <Label x={500} y={560} size="sm" weight={620} tone="success" wrap={880} show={s === 5}>
        one change, and both of Asha&apos;s orders see Mumbai
      </Label>

      {/* step 6: names */}
      <Box x={500} y={260} w={760} h={90} label="RDBMS" sub="relational database management system: PostgreSQL, MySQL, SQLite" tone="accent" fill="soft" show={s >= 6} />
      <Box x={500} y={400} w={760} h={90} label="SQL" sub="the language you use to talk to any of them" tone="info" fill="soft" show={s >= 6} delay={0.15} />
      <Label x={500} y={530} size="sm" tone="muted" wrap={820} show={s >= 6}>
        id is the primary key, customer_id a foreign key: both come in later lessons
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Tables linked by matching values',
  steps: [
    { caption: 'Here orders are kept in one big table, with the customer\'s name and city copied onto every order. Asha has two orders, so "Asha, Pune" is stored **twice**.' },
    { caption: 'Asha moves to Mumbai. Someone updates one row and misses the other. Now the data **contradicts itself**, and nothing warns you.', duration: 8000 },
    { caption: 'A **relational database** splits this into two tables: one for customers, one for orders. Each order keeps only `customer_id`, the `id` of the customer who placed it.' },
    { caption: 'Follow the values: orders 101 and 103 have `customer_id` 1, so they belong to customer 1, Asha. Order 102 belongs to customer 3, Chen. The link is nothing more than **equal values** in two columns.', duration: 9000 },
    {
      caption: 'Order 104 has `customer_id` 2, which matches the customer with `id` 2: Ben. That match is the **relationship** between the two tables.',
      checkpoint: {
        prompt: 'Order 104 has customer_id 2. Who placed it?',
        options: ['Asha', 'Ben', 'Chen', 'You cannot tell without more columns'],
        answer: 1,
        explanation: 'customer_id 2 matches the customers row whose id is 2, which is Ben.',
      },
    },
    { caption: 'Now Asha moves again. Her city lives in **one row**, so one change is enough, and both of her orders see Mumbai because they point to that same row.', duration: 8000 },
    { caption: 'A database built this way is managed by an **RDBMS**, a relational database management system, such as PostgreSQL or MySQL. **SQL** is the language you use to talk to it: SQL is the language, MySQL is a product.', duration: 9000 },
  ],
  Scene,
});
