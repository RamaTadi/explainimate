'use client';
import { CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const CUSTOMERS = [
  ['1', 'Asha', 'Pune'],
  ['2', 'Ben', 'London'],
];
const ORDERS = [
  ['101', '1', '30.00'],
  ['103', '1', '8.00'],
  ['104', '2', '45.00'],
];

const DOC_ASHA = '{\n  "id": 1,\n  "name": "Asha",\n  "city": "Pune",\n  "orders": [\n    { "id": 101, "amount": 30.00 },\n    { "id": 103, "amount": 8.00 }\n  ]\n}';
const DOC_BEN = '{ "id": 2, "name": "Ben",\n  "city": "London",\n  "orders": [\n    { "id": 104, "amount": 45.00 }\n  ] }';
const DOC_TIER = '{ "id": 2, "name": "Ben",\n  "city": "London",\n  "tier": "gold",\n  "orders": [\n    { "id": 104, "amount": 45.00 }\n  ] }';

const JOIN_Q = 'SELECT c.name, o.id, o.amount\nFROM customers AS c\nJOIN orders AS o\n  ON o.customer_id = c.id\nWHERE c.id = 1;';
const OVER_Q = 'SELECT *\nFROM orders\nWHERE amount > 20;';

const LX = 40;
const RX = 505;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const docs = s >= 2 && s <= 5;

  const custHl: Record<number, Tone> = s === 1 ? { 0: 'accent' } : {};
  const ordHl: Record<number, Tone> = s === 1 ? { 0: 'accent', 1: 'accent' } : s === 4 ? { 0: 'success', 2: 'success' } : {};

  return (
    <>
      <SceneTitle sub="the same customer, stored two ways">SQL vs NoSQL</SceneTitle>

      {/* left: relational */}
      <Label x={LX} y={168} anchor="start" size="sm" weight={650} tone="accent" show={s <= 5}>
        relational (SQL): tables, joined
      </Label>
      <Table label="customers" columns={['id', 'name', 'city']} colW={[60, 110, 130]} rowH={42} x={LX} y={220} rows={CUSTOMERS} rowKeys={['c1', 'c2']} highlightRows={custHl} show={s <= 5} />
      <Table label="orders" columns={['id', 'customer_id', 'amount']} colW={[80, 170, 110]} rowH={42} x={LX} y={380} rows={ORDERS} rowKeys={['o101', 'o103', 'o104']} highlightRows={ordHl} show={s <= 5} />
      <Label x={430} y={440} anchor="start" size="sm" tone="muted" wrap={400} show={s === 0}>
        orders.customer_id points at customers.id
      </Label>
      <CodeBlock x={LX} y={565} w={450} lineH={26} size="xs" lang="sql" code={s === 4 ? OVER_Q : JOIN_Q} show={s === 1 || s === 4} />
      <Label x={LX} y={590} anchor="start" size="sm" tone="warning" mono show={s === 5}>
        ALTER TABLE customers
      </Label>
      <Label x={LX} y={622} anchor="start" size="sm" tone="warning" mono show={s === 5}>
        ADD COLUMN tier TEXT;
      </Label>
      <Label x={LX} y={665} anchor="start" size="xs" tone="muted" wrap={440} show={s === 5}>
        a new field: change the schema first
      </Label>

      {/* right: documents */}
      <Label x={RX} y={168} anchor="start" size="sm" weight={650} tone="info" show={docs}>
        document (NoSQL): one nested item
      </Label>
      <CodeBlock x={RX} y={195} w={475} lineH={26} size="xs" lineNumbers={false} lang="js" code={DOC_ASHA} show={docs} highlight={s === 3 ? [1, 2, 3, 4, 5, 6, 7, 8, 9] : s === 4 ? [6, 7] : []} highlightTone={s === 4 ? 'warning' : 'accent'} />
      <CodeBlock x={RX} y={470} w={475} lineH={26} size="xs" lineNumbers={false} lang="js" code={s === 5 ? DOC_TIER : DOC_BEN} show={docs} highlight={s === 4 ? [4] : s === 5 ? [3] : []} highlightTone={s === 4 ? 'warning' : 'success'} />
      <Label x={RX} y={692} anchor="start" size="sm" tone="success" wrap={470} show={s === 3}>
        get customer 1 by key: one read, no join
      </Label>
      <Label x={RX} y={692} anchor="start" size="sm" tone="warning" wrap={470} show={s === 4}>
        orders over 20: open every document, look inside
      </Label>
      <Label x={RX} y={700} anchor="start" size="sm" tone="success" wrap={470} show={s === 5}>
        documents can differ: no schema change
      </Label>

      {/* summary */}
      <Table
        show={s === 6}
        label="when each fits"
        columns={['', 'relational (SQL)', 'document (NoSQL)']}
        colW={[160, 380, 380]}
        rowH={64}
        x={40}
        y={210}
        rows={[
          ['shape', 'fixed tables, joined', 'nested, flexible'],
          ['easy', 'any question, integrity', 'one item by its key'],
          ['hard', 'scaling out (sharding)', 'cross-item questions'],
          ['pick when', 'related data, unknown Qs', 'known key lookups'],
        ]}
        highlightRows={{ 3: 'accent' }}
      />
      <Label x={40} y={580} anchor="start" size="sm" tone="accent" wrap={920} show={s === 6}>
        choose by access pattern; many systems use both
      </Label>
      <Label x={40} y={630} anchor="start" size="sm" tone="muted" wrap={920} show={s === 6}>
        PostgreSQL can also store JSON documents in a column
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Joined rows vs one nested document',
  steps: [
    { caption: 'In a **relational** (SQL) database, customers and orders are separate tables. Each order row holds `customer_id`, pointing at its customer. Every fact is stored **once**.', duration: 8500 },
    { caption: 'To see Asha with her orders, a `JOIN` combines the two tables at query time: Asha\'s row plus orders 101 and 103.', duration: 8000 },
    { caption: '"NoSQL" ("not only SQL") names databases that do not use joined tables. The most common kind, a **document store**, keeps everything about one customer in **one nested document**, orders included.', duration: 9500 },
    { caption: 'Reading customer 1 is a **single fetch by key**: the whole document comes back, orders and all, with no join. Documents spread naturally across servers by that key.', duration: 8500 },
    {
      caption: 'Now ask across customers: **all orders over 20**. SQL answers with one `WHERE amount > 20` on `orders`. The document store must look inside **every** customer\'s document, unless you build extra indexes or copies for this question.',
      checkpoint: {
        prompt: 'Which model answers "all orders over 20, from any customer" most directly?',
        options: ['The document store: the orders are already inside each customer', 'The relational database: orders is one table you can filter', 'Both need a full rebuild of the data'],
        answer: 1,
        explanation: 'In SQL, orders is one table, so a WHERE filter (or an index) answers it. Documents group data by customer, so a question across customers must open every document.',
      },
      duration: 11000,
    },
    { caption: 'Shape changes: Ben gets a loyalty `tier`. A document can simply have the new field. The table needs `ALTER TABLE` first, but then every row follows the same, checked shape.', duration: 9000 },
    { caption: 'Interview answer: SQL gives any question and strong integrity; documents give one-fetch reads by key, flexible shape and easy scale-out. **Choose by access pattern**, and remember many systems use both.', duration: 10000 },
  ],
  Scene,
});
