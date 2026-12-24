'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: the order (outer level) info · its items (inner level) accent · finished rows success · the order that disappears danger · the stand-in item warning
 */

const CODE = 'def flatten_orders(orders):\n    rows = []\n    for order in orders:\n        oid = order["id"]\n        who = order["customer"]["name"]\n        for item in order["items"]:\n            row = (oid, who, item["product"], item["qty"])\n            rows.append(row)\n    return rows';
const ORDERS: { id: string; items: string[] }[] = [
  { id: '501 Mia', items: ['lamp 1', 'desk 2'] },
  { id: '502 Omar', items: ['sofa 1'] },
  { id: '503 Zoe', items: [] },
];
const ROWS: (string | number)[][] = [
  [501, 'Mia', 'lamp', 1],
  [501, 'Mia', 'desk', 2],
  [502, 'Omar', 'sofa', 1],
  [503, 'Zoe', 'None', 'None'],
];
const OX = 262;
const HX = 118;
const IX = [262, 390];
const OY = (o: number) => 508 + o * 76;
const TX = 530;
const TY = 474;
const RH = 44;
const rowY = (r: number) => TY + RH * (r + 1) + RH / 2;
/** Step → [order, item, row] being built. */
const BUILD: Record<number, [number, number, number]> = { 2: [0, 0, 0], 3: [0, 1, 1], 4: [1, 0, 2], 7: [2, 0, 3] };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const b = BUILD[s];
  const lost = s === 5;
  const fix = s === 7;
  const cur = c.pick({ 0: -1, 1: 0, 4: 1, 5: 2, 6: -1, 7: 2, 8: -1 });
  const n = c.pick({ 0: 0, 2: 1, 3: 2, 4: 3, 7: 4, 8: 3 });
  const rowHl: Record<number, Tone> = b ? { [b[2]]: fix ? 'warning' : 'success' } : s === 6 || s >= 8 ? { 0: 'success', 1: 'success', 2: 'success' } : {};

  return (
    <>
      <SceneTitle sub="one flat row for every item inside every order">Flatten nested orders</SceneTitle>
      <CodeBlock x={40} y={125} w={905} lineH={31} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [3, 4, 5], 2: [6, 7, 8], 5: [6], 6: [9], 7: [6], 8: [] })} highlightTone={lost ? 'danger' : fix ? 'warning' : 'accent'} />

      {ORDERS.map((o, k) => (
        <g key={o.id}>
          <Box x={OX} y={OY(k)} w={436} h={66} radius={14} tone={cur === k ? (lost ? 'danger' : 'info') : 'muted'} fill={cur === k ? 'soft' : 'surface'} />
          <Label x={HX} y={OY(k)} size="sm" mono weight={600} tone={cur === k && !lost ? 'info' : 'ink'}>{o.id}</Label>
          {o.items.map((it, j) => {
            const on = !!b && b[0] === k && b[1] === j;
            return <Box key={it} x={IX[j]!} y={OY(k)} w={116} h={46} mono labelSize="sm" label={it} tone={on ? 'accent' : 'muted'} fill={on ? 'soft' : 'surface'} />;
          })}
        </g>
      ))}
      <Label x={IX[0]!} y={OY(2)} size="sm" mono tone={lost ? 'danger' : 'muted'} show={!fix}>[ ]</Label>
      <Box x={IX[0]!} y={OY(2)} w={116} h={46} mono dashed labelSize="sm" label="EMPTY" tone="warning" show={fix} />

      <Table columns={['id', 'name', 'product', 'qty']} colW={[90, 105, 125, 100]} rowH={RH} x={TX} y={TY} rows={ROWS.slice(0, n)} show={s >= 1} stagger={0} delay={b ? 1.5 : 0} highlightRows={rowHl} />
      {b && <Travel key={`o${s}`} path={[[HX, OY(b[0])], [TX + 95, rowY(b[2])]]} label={ORDERS[b[0]]!.id} tone="info" delay={0.4} duration={1.1} absorb />}
      {b && <Travel key={`i${s}`} path={[[IX[b[1]]!, OY(b[0])], [TX + 290, rowY(b[2])]]} label={fix ? 'EMPTY' : ORDERS[b[0]]!.items[b[1]]!} tone={fix ? 'warning' : 'accent'} delay={0.4} duration={1.1} absorb />}

      <Label x={45} y={725} anchor="start" size="sm" tone="danger" weight={600} show={lost} delay={0.6}>no items, so no row: 503 is gone</Label>
      <Label x={45} y={725} anchor="start" size="sm" tone="success" weight={600} show={s === 6}>3 items in, 3 rows out</Label>
      <Label x={45} y={725} anchor="start" size="sm" mono tone="warning" weight={600} show={fix} delay={0.6}>{'for item in order["items"] or [EMPTY]:'}</Label>
      <Label x={45} y={725} anchor="start" size="sm" tone="success" weight={600} show={s >= 8}>one loop per level of nesting</Label>
    </>
  );
}

export default defineChapter({
  title: 'Flatten nested order JSON into one row per item',
  steps: [
    { caption: 'Three orders arrive as **nested** data: inside each order sits a **list** of items. A table needs flat rows, one per item.' },
    { caption: 'The outer loop takes order 501. The id and the customer name belong to the whole order, so read them **once**, here.', duration: 7500 },
    { caption: 'The inner loop visits the items of this order. Join the order fields with the first item, `lamp`: that is one flat row.', duration: 8000 },
    { caption: 'Same order, next item. The id and name are **repeated** on the new row, so the table still knows which order `desk` belongs to.', duration: 8000 },
    { caption: 'Order 502 has one item, so it gives one row.', duration: 5500 },
    {
      caption: 'Order 503 has an **empty** list. The inner loop runs zero times, no row is added, and the order silently disappears.',
      duration: 8000,
      checkpoint: {
        prompt: 'Order 503 has an empty list of items. How many rows does it add?',
        options: ['One row with empty cells', 'Zero rows', 'It raises an error'],
        answer: 1,
        explanation: 'Rows are built inside the inner loop, and that loop has nothing to visit.',
      },
    },
    { caption: 'The function returns **three rows**: two for order 501 and one for order 502.', duration: 6000 },
    { caption: 'If empty orders must stay, change line 6. An empty list counts as false, so `or` picks a stand-in item, `EMPTY`, whose fields are `None`. Order 503 now keeps one row.', duration: 11000 },
    { caption: 'In the interview: outer loop over orders, inner loop over items, and the **order fields copied onto every item row**. Then ask what should happen to orders without items.' },
  ],
  Scene,
});
