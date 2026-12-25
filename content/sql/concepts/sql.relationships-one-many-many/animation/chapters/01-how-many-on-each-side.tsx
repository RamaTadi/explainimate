'use client';
import { Arrow, Box, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

type End = 'one' | 'many';

/** Crow's-foot end mark at (x, y); `dir` = 1 when the line arrives from the left, -1 from the right. */
function Mark({ x, y, kind, dir, tone, show }: { x: number; y: number; kind: End; dir: 1 | -1; tone: Tone; show: boolean }) {
  if (kind === 'many') {
    const bx = x - dir * 26;
    return (
      <>
        <Arrow from={[bx, y]} to={[x, y - 16]} head="none" tone={tone} show={show} />
        <Arrow from={[bx, y]} to={[x, y + 16]} head="none" tone={tone} show={show} />
      </>
    );
  }
  return (
    <>
      <Arrow from={[x - dir * 12, y - 16]} to={[x - dir * 12, y + 16]} head="none" tone={tone} show={show} />
      <Arrow from={[x - dir * 22, y - 16]} to={[x - dir * 22, y + 16]} head="none" tone={tone} show={show} />
    </>
  );
}

/** Two entity boxes joined by a crow's-foot line. */
function Rel({ y, left, right, l, r, x1 = 190, x2 = 810, w = 250, tone = 'accent', show }: { y: number; left: string; right: string; l: End; r: End; x1?: number; x2?: number; w?: number; tone?: Tone; show: boolean }) {
  const a = x1 + w / 2;
  const b = x2 - w / 2;
  return (
    <>
      <Box x={x1} y={y} w={w} h={70} label={left} mono labelSize="sm" show={show} />
      <Box x={x2} y={y} w={w} h={70} label={right} mono labelSize="sm" show={show} />
      <Arrow from={[a, y]} to={[b, y]} head="none" tone={tone} show={show} />
      <Mark x={a} y={y} kind={l} dir={-1} tone={tone} show={show} />
      <Mark x={b} y={y} kind={r} dir={1} tone={tone} show={show} />
      <Label x={a + 30} y={y - 30} anchor="start" size="xs" tone="muted" show={show}>
        {l === 'one' ? '1' : 'N'}
      </Label>
      <Label x={b - 30} y={y - 30} anchor="end" size="xs" tone="muted" show={show}>
        {r === 'one' ? '1' : l === 'many' ? 'M' : 'N'}
      </Label>
    </>
  );
}

const RH = 50;
const rowY = (ty: number, i: number) => ty + RH * (i + 1) + RH / 2;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const TY = 400;
  return (
    <>
      <SceneTitle sub="how many rows on each side of a link">Relationships</SceneTitle>

      {/* step 0: the notation */}
      <Rel y={240} left="customers" right="orders" l="one" r="many" show={s === 0} />
      <Label x={190} y={360} size="sm" tone="muted" show={s === 0}>bar = one</Label>
      <Label x={810} y={360} size="sm" tone="muted" show={s === 0}>crow&apos;s foot = many</Label>
      <Label x={500} y={480} size="sm" wrap={860} show={s === 0}>
        cardinality: how many rows on each side of the link
      </Label>
      <Label x={500} y={550} size="sm" tone="muted" wrap={860} show={s === 0}>
        one-to-one (1:1) · one-to-many (1:N) · many-to-many (M:N)
      </Label>

      {/* step 1: one-to-many */}
      <Rel y={230} left="customers" right="orders" l="one" r="many" show={s === 1} />
      <Table x={100} y={TY} label="customers" columns={['id', 'name']} colW={[60, 110]} rowH={RH} rows={[[1, 'Asha'], [2, 'Ben']]} highlightRows={{ 0: 'accent' }} show={s === 1} />
      <Table x={560} y={TY} label="orders" columns={['id', 'customer_id']} colW={[90, 170]} rowH={RH} rows={[[101, 1], [103, 1], [104, 2]]} highlightCols={{ 1: 'accent' }} show={s === 1} />
      <Arrow from={[560, rowY(TY, 0)]} to={[280, rowY(TY, 0)]} tone="accent" show={s === 1} delay={0.3} />
      <Arrow from={[560, rowY(TY, 1)]} to={[280, rowY(TY, 0) + 8]} tone="accent" show={s === 1} delay={0.4} />
      <Arrow from={[560, rowY(TY, 2)]} to={[280, rowY(TY, 1)]} tone="muted" show={s === 1} delay={0.5} />
      <Label x={560} y={TY + RH * 4 + 40} anchor="start" size="sm" weight={620} tone="accent" wrap={420} show={s === 1}>
        foreign key on the many side
      </Label>

      {/* step 2: one-to-one */}
      <Rel y={230} left="customers" right="loyalty_cards" l="one" r="one" tone="info" show={s === 2} />
      <Table x={100} y={TY} label="customers" columns={['id', 'name']} colW={[60, 110]} rowH={RH} rows={[[1, 'Asha'], [2, 'Ben']]} show={s === 2} />
      <Table x={560} y={TY} label="loyalty_cards" columns={['card_no', 'customer_id']} colW={[120, 170]} rowH={RH} rows={[['C-17', 1], ['C-22', 2]]} highlightCols={{ 1: 'info' }} show={s === 2} />
      <Arrow from={[560, rowY(TY, 0)]} to={[280, rowY(TY, 0)]} tone="info" show={s === 2} delay={0.3} />
      <Arrow from={[560, rowY(TY, 1)]} to={[280, rowY(TY, 1)]} tone="info" show={s === 2} delay={0.4} />
      <Label x={560} y={TY + RH * 3 + 40} anchor="start" size="sm" weight={620} tone="info" wrap={420} show={s === 2}>
        foreign key + UNIQUE
      </Label>

      {/* step 3: many-to-many, the problem */}
      <Rel y={230} left="orders" right="products" l="many" r="many" tone="warning" show={s === 3} />
      <Label x={100} y={380} anchor="start" size="sm" show={s === 3}>order 101 has Pen and Notebook</Label>
      <Label x={100} y={430} anchor="start" size="sm" show={s === 3}>Pen is in orders 101 and 102</Label>
      <Label x={100} y={520} anchor="start" size="sm" weight={620} tone="warning" wrap={800} show={s === 3}>
        a cell holds one value: orders.product_id fits one product,
      </Label>
      <Label x={100} y={560} anchor="start" size="sm" weight={620} tone="warning" wrap={800} show={s === 3}>
        products.order_id fits one order
      </Label>

      {/* step 4: the junction table */}
      <Rel y={230} left="orders" right="order_items" l="one" r="many" x1={150} x2={500} w={220} show={s === 4} />
      <Arrow from={[610, 230]} to={[740, 230]} head="none" tone="accent" show={s === 4} />
      <Mark x={610} y={230} kind="many" dir={-1} tone="accent" show={s === 4} />
      <Mark x={740} y={230} kind="one" dir={1} tone="accent" show={s === 4} />
      <Box x={850} y={230} w={220} h={70} label="products" mono labelSize="sm" show={s === 4} />
      <Table x={330} y={TY} label="order_items (junction table)" columns={['order_id', 'product_id']} colW={[150, 170]} rowH={RH} rows={[[101, 7], [101, 9], [102, 7]]} highlightCols={{ 0: 'accent', 1: 'accent' }} show={s === 4} />
      <Label x={500} y={TY + RH * 4 + 50} size="sm" tone="muted" wrap={880} show={s === 4}>
        one row per pair · PRIMARY KEY (order_id, product_id)
      </Label>

      {/* step 5: summary */}
      <Rel y={210} left="customers" right="loyalty_cards" l="one" r="one" tone="info" show={s >= 5} />
      <Rel y={370} left="customers" right="orders" l="one" r="many" show={s >= 5} />
      <Rel y={530} left="orders" right="products" l="many" r="many" tone="warning" show={s >= 5} />
      <Label x={500} y={270} size="xs" tone="muted" show={s >= 5}>1:1 · foreign key + UNIQUE</Label>
      <Label x={500} y={430} size="xs" tone="muted" show={s >= 5}>1:N · foreign key on the many side</Label>
      <Label x={500} y={590} size="xs" tone="muted" show={s >= 5}>M:N · junction table of key pairs</Label>
    </>
  );
}

export default defineChapter({
  title: 'How many on each side?',
  steps: [
    { caption: 'A **relationship** links rows of two tables. Its **cardinality** says how many on each side. Diagrams mark it with **crow\'s feet**: a bar means one, a three-pronged foot means many.', duration: 8500 },
    { caption: '**One-to-many**: one customer places many orders, each order has one customer. Store a **foreign key**, a column holding the other table\'s key, on the many side: `orders.customer_id`.', duration: 9000 },
    { caption: '**One-to-one**: each customer has at most one loyalty card. It is a foreign key with a limit: make `customer_id` **UNIQUE**, so no customer appears on two cards.', duration: 8500 },
    { caption: '**Many-to-many**: an order has many products, and a product is in many orders. A cell holds one value, so a single foreign key column on either side cannot record all the links. Where do they go?', duration: 9500 },
    {
      caption: 'Into a **junction table**: `order_items` holds one row per (order, product) pair. It splits the many-to-many into **two one-to-many** links, and it is a natural place for facts like quantity.',
      duration: 10000,
      checkpoint: {
        prompt: 'Orders and products are many-to-many. Where do you store which products are in which order?',
        options: ['A product_id column in orders', 'An order_id column in products', 'A separate table of (order_id, product_id) pairs'],
        answer: 2,
        explanation: 'Each column holds one value per row, so neither side can list many partners. A junction table stores one row per pair.',
      },
    },
    { caption: 'In one line: **1:N** puts the foreign key on the many side, **1:1** adds UNIQUE to it, and **M:N** needs a junction table of key pairs.', duration: 8000 },
  ],
  Scene,
});
