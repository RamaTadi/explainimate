'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

const Q_VIEW = 'CREATE VIEW big_orders AS\nSELECT id, amount\nFROM orders\nWHERE amount > 20;';
const CODE = [
  Q_VIEW,
  `${Q_VIEW}\nSELECT * FROM big_orders;`,
  "INSERT INTO orders VALUES\n  (105, 4, 60.00, '2026-03-01');\nSELECT * FROM big_orders;",
  'CREATE MATERIALIZED VIEW\n  big_orders_snap AS\nSELECT id, amount\nFROM orders\nWHERE amount > 20;',
  "INSERT INTO orders VALUES\n  (106, 3, 25.00, '2026-03-02');\nSELECT * FROM big_orders_snap;",
  'REFRESH MATERIALIZED VIEW\n  big_orders_snap;\nSELECT * FROM big_orders_snap;',
];
const ORDERS: [number, number, string][] = [
  [101, 1, '30.00'],
  [102, 3, '12.50'],
  [103, 1, '8.00'],
  [104, 2, '45.00'],
  [105, 4, '60.00'],
  [106, 3, '25.00'],
];
const BIG = (ids: number[]) => ORDERS.filter((r) => ids.includes(r[0])).map((r) => [r[0], r[2]] as const);
const COMPARE = [
  ['view', 'the query', 'always current', 'reruns query'],
  ['materialized', 'result rows', 'stale till REFRESH', 'fast'],
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const nOrders = s <= 1 ? 4 : s <= 3 ? 5 : 6;
  const orders = ORDERS.slice(0, nOrders);
  const mat = s >= 3;
  const hl = c.pick<number[]>({ 0: [1, 2, 3, 4], 1: [5], 2: [1, 2, 3], 3: [1, 2, 3, 4, 5], 4: [1, 2, 3], 5: [1, 2] });
  const viewRead = s === 1 || s === 2;
  const big = s === 1 ? [101, 104] : [101, 104, 105];
  const snapIds = s >= 5 ? [101, 104, 105, 106] : [101, 104, 105];
  const orderHl: Record<number, 'accent' | 'success' | 'warning'> = {};
  orders.forEach((r, i) => {
    if (s === 4 && r[0] === 106) orderHl[i] = 'warning';
    else if ((viewRead || s === 3 || s === 5) && Number(r[2]) > 20) orderHl[i] = s === 2 && r[0] === 105 ? 'success' : 'accent';
  });
  const snapHl: Record<number, 'success'> = s === 5 ? { 3: 'success' } : {};
  return (
    <>
      <SceneTitle sub="a saved query vs a saved result">Views and materialized views</SceneTitle>

      <CodeBlock x={40} y={150} w={540} lineH={40} lang="sql" code={CODE[Math.min(s, 5)]!} highlight={hl} show={s <= 5} />

      <Table x={610} y={180} colW={[80, 150, 120]} rowH={38} columns={['id', 'customer_id', 'amount']} rows={orders} rowKeys={orders.map((r) => r[0])} highlightRows={orderHl} label="orders (stored table)" show={s <= 5} />

      {/* the view / materialized view object */}
      <Box x={310} y={450} w={460} h={100} dashed={!mat} fill={mat ? 'soft' : 'none'} tone={mat ? 'info' : 'accent'} mono label={mat ? 'big_orders_snap' : 'big_orders (view)'} sub={mat ? 'materialized view: stores result rows' : 'stores the query only · 0 rows'} show={s <= 5} />
      <Arrow from={[540, 430]} to={[605, 330]} tone="accent" show={viewRead} />
      <Arrow from={[540, 470]} to={[605, 590]} tone="info" show={s === 3 || s === 5} />

      {/* result of reading the plain view */}
      <Table x={610} y={540} colW={[80, 120]} rowH={38} columns={['id', 'amount']} rows={BIG(big)} rowKeys={big} highlightRows={s === 2 ? { 2: 'success' } : {}} label="result (temporary)" show={viewRead} />
      <Label x={60} y={560} anchor="start" size="sm" tone="success" wrap={500} show={s === 2}>
        105 appears with no extra step: the view read orders as it is now
      </Label>

      {/* the snapshot */}
      <Table x={610} y={540} colW={[80, 120]} rowH={38} columns={['id', 'amount']} rows={BIG(snapIds)} rowKeys={snapIds} highlightRows={snapHl} label="big_orders_snap (stored)" show={mat && s <= 5} />
      <Label x={60} y={560} anchor="start" size="sm" tone="warning" weight={650} wrap={500} show={s === 4}>
        stale: 106 is in orders but not in the snapshot
      </Label>
      <Label x={60} y={560} anchor="start" size="sm" tone="success" wrap={500} show={s === 5}>
        REFRESH reran the query and replaced the stored rows
      </Label>

      {/* comparison */}
      <Table x={25} y={260} colW={[200, 230, 290, 230]} rowH={64} columns={['kind', 'stores', 'data is', 'reading it']} rows={COMPARE} rowKeys={['v', 'm']} label="what each one keeps" show={s === 6} />
      <Label x={500} y={540} size="sm" tone="muted" wrap={860} show={s === 6}>
        View: current but recomputed on every read. Materialized view: fast to read, as fresh as its last refresh.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A saved query vs a saved result',
  steps: [
    { caption: 'A **view** is a saved query with a name. `CREATE VIEW` stores only the query text: the view itself holds **no rows**.', duration: 7500 },
    { caption: 'Reading the view runs the saved query against `orders` right now. Rows over 20 pass, and the result looks just like a table.', duration: 7500 },
    {
      caption: 'A new order of 60.00 arrives. The next read of the view **includes it** automatically, because the view has no data of its own that could go out of date.',
      duration: 8500,
    },
    { caption: 'A **materialized view** runs the same query **once** and stores the result rows on disk, like a table. Reading it is fast: nothing is recomputed.', duration: 8000 },
    {
      caption: 'Another order, 25.00, arrives. The materialized view still returns the old three rows: it is a **snapshot**, and snapshots go **stale**.',
      duration: 8500,
      checkpoint: {
        prompt: 'Order 106 (amount 25.00) was just inserted. What does SELECT * FROM big_orders_snap return?',
        options: ['4 rows, including 106', '3 rows: 106 is missing', 'An error, the snapshot is out of date'],
        answer: 1,
        explanation: 'A materialized view stores the rows it computed when it was created or last refreshed. New rows in orders do not appear until it is refreshed.',
      },
    },
    { caption: '`REFRESH MATERIALIZED VIEW` reruns the query and replaces the stored rows. Teams usually refresh on a schedule, such as every hour.', duration: 7500 },
    {
      caption: 'Interview line: a view stores the **query**, so it is always current but pays for the query on every read. A materialized view stores the **result**, so reads are fast but stale until refreshed: good for heavy reports.',
      duration: 9500,
    },
  ],
  Scene,
});
