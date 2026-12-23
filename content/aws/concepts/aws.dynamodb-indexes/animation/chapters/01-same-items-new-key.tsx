'use client';
import { Box, Label, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the table and its items ink · the GSI info · the LSI success
 *   a new write in flight warning · the question being answered accent · lag / extra cost danger
 * Orders, products and totals are illustrative.
 */

type Order = { id: string; cust: string; date: string; prod: string; total: number };
const BASE: Order[] = [
  { id: 'a', cust: 'c19', date: '10-02', prod: 'p3', total: 70 },
  { id: 'b', cust: 'c19', date: '12-11', prod: 'p9', total: 22 },
  { id: 'c', cust: 'c42', date: '11-20', prod: 'p3', total: 45 },
  { id: 'd', cust: 'c42', date: '12-03', prod: 'p9', total: 12 },
  { id: 'e', cust: 'c42', date: '12-15', prod: 'p5', total: 30 },
  { id: 'f', cust: 'c7', date: '12-05', prod: 'p9', total: 99 },
];
const NEW: Order = { id: 'g', cust: 'c7', date: '12-20', prod: 'p9', total: 15 };

const L = { x: 40, w: 440 };
const R = { x: 520, w: 440 };
const TOP = 300;
const rowY = (k: number) => TOP + 112 + k * 48;
const lcx = L.x + L.w / 2;
const rcx = R.x + R.w / 2;

const byTable = (a: Order, b: Order) => (a.cust + a.date < b.cust + b.date ? -1 : 1);
const byProduct = (a: Order, b: Order) => (a.prod + a.date < b.prod + b.date ? -1 : 1);
const byTotal = (a: Order, b: Order) => (a.cust === b.cust ? a.total - b.total : a.cust < b.cust ? -1 : 1);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const body = s <= 5;
  const items = s >= 3 ? [...BASE, NEW] : BASE;
  const left = [...items].sort(byTable);
  const gsiOn = s >= 1 && s <= 4;
  const lsiOn = s === 5;
  const right = [...items].sort(lsiOn ? byTotal : byProduct);

  const leftTone = (o: Order): Tone => (s === 0 && o.prod === 'p9' ? 'accent' : s === 3 && o.id === 'g' ? 'warning' : 'ink');
  const rightTone = (o: Order): Tone => {
    if (lsiOn) return o.cust === 'c42' ? 'success' : 'ink';
    if (s === 2 && o.prod === 'p9') return 'accent';
    if (s === 3 && o.id === 'g') return 'warning';
    return 'info';
  };

  return (
    <>
      <SceneTitle sub="a copy of the table under a different key">Secondary indexes</SceneTitle>

      <Label x={500} y={225} size="sm" tone={s === 0 || s === 2 ? 'accent' : s === 3 ? 'warning' : s === 5 ? 'success' : 'muted'} wrap={880} show={body}>
        {[
          'orders with product p9? The table key is customer, so: Scan',
          'add a GSI keyed by product_id: DynamoDB copies every item into it',
          'Query the GSI: product_id = p9, one neat slice',
          'new order: written to the table, copied to the GSI a moment later',
          'each write also writes every index: extra write units and storage',
          'LSI: same partition key customer_id, new sort key total',
        ][s] ?? ''}
      </Label>

      <Swimlane x={L.x} y={TOP} w={L.w} h={440} title="table" sub="key: customer_id + order_date" tone="ink" show={body} dim={s === 2} />
      <Swimlane x={R.x} y={TOP} w={R.w} h={440} title={lsiOn ? 'LSI' : 'GSI: by-product'} sub={lsiOn ? 'key: customer_id + total' : 'key: product_id + order_date'} tone={lsiOn ? 'success' : 'info'} active={s === 2 || lsiOn} show={gsiOn || lsiOn} />

      {left.map((o, k) => (
        <Box key={`l${o.id}`} x={lcx} y={rowY(k)} w={380} h={40} label={`${o.cust} · ${o.date} · ${o.prod}`} mono labelSize="xs" tone={leftTone(o)} fill={leftTone(o) === 'ink' ? 'surface' : 'soft'} show={body} delay={s === 3 && o.id === 'g' ? 1 : 0} />
      ))}

      {/* copy items into the index */}
      {s === 1 &&
        BASE.map((o, i) => (
          <Travel key={`cp${o.id}`} path={[[lcx + 190, rowY(left.indexOf(o))], [rcx - 190, rowY(right.indexOf(o))]]} label={o.prod} size="xs" tone="info" delay={0.3 + i * 0.35} duration={1.1} absorb />
        ))}
      {s === 3 && [
        <Travel key="w3" path={[[lcx, 250], [lcx, rowY(left.indexOf(NEW))]]} label="put c7 12-20 p9" size="xs" tone="warning" delay={0.2} duration={0.9} absorb />,
        <Travel key="c3" path={[[lcx + 190, rowY(left.indexOf(NEW))], [rcx - 190, rowY(right.indexOf(NEW))]]} label="copy" size="xs" tone="warning" delay={2.4} duration={1.3} absorb />,
      ]}
      <Label x={500} y={270} size="xs" tone="danger" show={s === 3} delay={1.4}>
        for a moment the GSI does not have it yet
      </Label>

      {right.map((o, k) => (
        <Box
          key={`r${o.id}`}
          x={rcx}
          y={rowY(k)}
          w={380}
          h={40}
          label={lsiOn ? `${o.cust} · total ${o.total} · ${o.date}` : `${o.prod} · ${o.date} · ${o.cust}`}
          mono
          labelSize="xs"
          tone={rightTone(o)}
          fill={rightTone(o) === 'ink' ? 'surface' : 'soft'}
          glow={(s === 2 && o.prod === 'p9') || (lsiOn && o.cust === 'c42')}
          glowTone={lsiOn ? 'success' : 'accent'}
          show={gsiOn || lsiOn}
          delay={s === 1 ? 1.2 + BASE.indexOf(o) * 0.35 : s === 3 && o.id === 'g' ? 3.6 : 0}
        />
      ))}

      {s === 4 && [
        <Travel key="w4" path={[[lcx, 260], [lcx, TOP + 10]]} label="1 write" size="xs" tone="warning" delay={0.2} duration={0.8} absorb />,
        <Travel key="w4b" path={[[lcx + 40, 260], [rcx, 260], [rcx, TOP + 10]]} label="+1 index write" size="xs" tone="danger" delay={1.2} duration={1.4} absorb />,
      ]}

      {/* step 6: GSI vs LSI */}
      <Label x={270} y={200} size="md" tone="info" show={s === 6}>
        GSI
      </Label>
      <Label x={730} y={200} size="md" tone="success" show={s === 6}>
        LSI
      </Label>
      {['any partition key', 'add or remove any time', 'eventually consistent reads', 'own write cost per index'].map((t, i) => (
        <Box key={`g${i}`} x={270} y={280 + i * 92} w={420} h={70} label={t} labelSize="sm" tone="info" fill="soft" show={s === 6} delay={i * 0.3} />
      ))}
      {['same partition key', 'only at table creation', 'strongly consistent reads ok', 'a second sort order'].map((t, i) => (
        <Box key={`s${i}`} x={730} y={280 + i * 92} w={420} h={70} label={t} labelSize="sm" tone="success" fill="soft" show={s === 6} delay={1.2 + i * 0.3} />
      ))}

      <Label x={500} y={420} size="md" wrap={820} show={s === 7} delay={0.2}>
        An index is a self-updating copy under a new key, so another question becomes a Query. GSI: any key, any time, eventually consistent. LSI: same partition key, new sort key, set at creation.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The same items, a new key',
  steps: [
    { caption: 'An `orders` table keyed by `customer_id` and `order_date`. The app now asks "which orders contain product p9?". The key does not mention products, so the only way is a **Scan** of every item.', duration: 12500 },
    { caption: 'Add a **global secondary index (GSI)** keyed by `product_id`. DynamoDB copies every item into it, arranged under the new key, and keeps the copy up to date for you.', duration: 12000 },
    { caption: 'Now "orders for p9" is a **Query** on the index: one partition key value, one neat slice of three items. No Scan.', duration: 10000 },
    {
      caption: 'A new order is written to the table. The index is updated **asynchronously**: the copy arrives a moment later. So GSI reads are **eventually consistent**, and a fresh write may briefly be missing.',
      duration: 14000,
      checkpoint: {
        prompt: 'The app writes a new p9 order and immediately queries the GSI for p9. Is the new order guaranteed to be in the result?',
        options: ['Yes, the index is updated in the same write', 'No, the GSI is updated a moment later, so it may be missing'],
        answer: 1,
        explanation: 'A GSI is copied asynchronously after the table write. Reads from it are eventually consistent.',
      },
    },
    { caption: 'Indexes are not free. Every table write that touches indexed attributes also writes each index, costing extra write units and storage. The **projection** chooses which attributes are copied: keys only, a few, or all.', duration: 13000 },
    { caption: 'A **local secondary index (LSI)** keeps the same partition key and changes only the sort key, here `total`, so c42\'s orders can be listed by price. It must be created with the table and allows strongly consistent reads.', duration: 13500 },
    { caption: 'Side by side: a GSI re-keys the data any way you like and can be added later; an LSI is a second sort order inside the same partition key, fixed at creation.', duration: 11000 },
    { caption: 'The interview answer: a secondary index is an automatically maintained copy under a different key, so another access pattern becomes a Query. Add a GSI for each frequent question the table key cannot answer; remember it is eventually consistent and costs writes.', duration: 13000 },
  ],
  Scene,
});
