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

const ENTITIES = [
  { name: 'customers', x: 150, attrs: ['id  PK', 'name', 'city'] },
  { name: 'orders', x: 500, attrs: ['id  PK', 'amount', 'ordered_on'] },
  { name: 'products', x: 850, attrs: ['id  PK', 'name', 'price'] },
];
const EY = 400;
const EW = 220;
const EH = 230;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s >= 1 && s <= 3;
  const story = s <= 3;
  return (
    <>
      <SceneTitle sub="a picture of the design before any SQL">ER diagrams</SceneTitle>

      {/* the story */}
      <Label x={500} y={170} size="md" weight={600} show={story}>
        &quot;Customers place orders.&quot;
      </Label>
      <Label x={500} y={220} size="md" weight={600} show={story}>
        &quot;Each order contains one or more products.&quot;
      </Label>
      <Label x={500} y={330} size="sm" tone="accent" weight={620} show={s === 0}>
        nouns → entities: customer, order, product
      </Label>
      <Label x={500} y={390} size="sm" tone="info" weight={620} show={s === 0}>
        verbs → relationships: places, contains
      </Label>

      {/* entities with attributes */}
      {ENTITIES.map((e, i) => (
        <Box key={e.name} x={e.x} y={EY} w={EW} h={EH} tone={s === 1 ? 'accent' : 'ink'} fill="surface" show={diagram} delay={i * 0.15}>
          <Label y={-80} size="sm" mono weight={650} tone={s === 1 ? 'accent' : 'ink'}>
            {e.name}
          </Label>
          {e.attrs.map((a, j) => (
            <Label key={a} y={-20 + j * 44} size="sm" mono tone={j === 0 ? 'warning' : 'muted'} show={s >= 2}>
              {a}
            </Label>
          ))}
        </Box>
      ))}
      <Label x={500} y={570} size="sm" tone="accent" show={s === 1}>
        entity: a thing we store facts about
      </Label>
      <Label x={500} y={570} size="sm" tone="muted" show={s === 2}>
        attributes: the facts, with the key marked PK
      </Label>

      {/* relationships */}
      <Arrow from={[260, EY]} to={[390, EY]} head="none" tone="accent" show={s >= 3 && diagram} />
      <Mark x={260} y={EY} kind="one" dir={-1} tone="accent" show={s >= 3 && diagram} />
      <Mark x={390} y={EY} kind="many" dir={1} tone="accent" show={s >= 3 && diagram} />
      <Label x={325} y={EY - 40} size="xs" tone="accent" show={s >= 3 && diagram}>
        places
      </Label>
      <Arrow from={[610, EY]} to={[740, EY]} head="none" tone="info" show={s >= 3 && diagram} />
      <Mark x={610} y={EY} kind="many" dir={-1} tone="info" show={s >= 3 && diagram} />
      <Mark x={740} y={EY} kind="many" dir={1} tone="info" show={s >= 3 && diagram} />
      <Label x={675} y={EY - 40} size="xs" tone="info" show={s >= 3 && diagram}>
        contains
      </Label>
      <Label x={500} y={570} size="sm" tone="muted" wrap={900} show={s === 3}>
        one customer, many orders · many orders, many products
      </Label>

      {/* tables */}
      <Table x={40} y={190} label="customers" columns={['id', 'name', 'city']} colW={[70, 100, 100]} rowH={50} rows={[]} show={s >= 4} />
      <Table x={530} y={190} label="orders" columns={['id', 'customer_id', 'amount']} colW={[70, 170, 120]} rowH={50} rows={[]} highlightCols={{ 1: 'accent' }} show={s >= 4} delay={0.1} />
      <Table x={40} y={380} label="products" columns={['id', 'name', 'price']} colW={[70, 100, 100]} rowH={50} rows={[]} show={s >= 4} delay={0.2} />
      <Table x={530} y={380} label="order_items (junction table)" columns={['order_id', 'product_id']} colW={[150, 170]} rowH={50} rows={[]} highlightCols={{ 0: 'info', 1: 'info' }} show={s >= 4} delay={0.3} />
      <Label x={530} y={275} anchor="start" size="xs" tone="accent" show={s === 4}>
        1:N → foreign key on the many side
      </Label>
      <Label x={530} y={465} anchor="start" size="xs" tone="info" show={s === 4}>
        M:N → a table of key pairs
      </Label>
      <Label x={500} y={560} size="md" weight={650} tone="accent" show={s === 4}>
        3 entities → 4 tables
      </Label>

      <Label x={500} y={540} size="sm" wrap={900} show={s >= 5}>
        entity → table · attribute → column · key → primary key
      </Label>
      <Label x={500} y={600} size="sm" wrap={900} show={s >= 5}>
        one-to-many → foreign key · many-to-many → junction table
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'From a story to tables',
  steps: [
    { caption: 'An **ER diagram** (entity-relationship diagram) turns a description into a design. Start from the story: the nouns are things to store, the verbs are how they connect.', duration: 8000 },
    { caption: 'Each **entity**, a thing we store facts about, becomes a box: customers, orders, products.' },
    { caption: 'Inside each box go its **attributes**, the facts we keep. The attribute that identifies each row, its key, is marked **PK** for primary key.', duration: 7500 },
    { caption: '**Relationships** are lines with cardinality marks. A customer *places* many orders: a bar at customers, a crow\'s foot at orders. Orders and products are many-to-many: feet at both ends.', duration: 9500 },
    {
      caption: 'Now map it to tables. Each entity becomes a table. The one-to-many becomes `orders.customer_id`. The many-to-many needs a **junction table**, `order_items`. Three entities, **four tables**.',
      duration: 10000,
      checkpoint: {
        prompt: 'This diagram has 3 entities, one one-to-many and one many-to-many. How many tables does it become?',
        options: ['3', '4', '5'],
        answer: 1,
        explanation: 'One table per entity, plus a junction table for the many-to-many. The one-to-many is just a foreign key column, not a new table.',
      },
    },
    { caption: 'The mapping rules in one line: entities become tables, attributes become columns, one-to-many becomes a foreign key, and many-to-many becomes a junction table.', duration: 8000 },
  ],
  Scene,
});
