'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: info = products, accent = the order at work, success = a pair that is counted, danger = a repeated line and the wrong count.
const queryWith = (count: string) => `SELECT a.product AS p1, b.product AS p2,
  ${count} AS orders
FROM order_items a
JOIN order_items b
  ON a.order_id = b.order_id
 AND a.product < b.product
GROUP BY a.product, b.product
ORDER BY orders DESC, p1, p2;`;
const QUERY = queryWith('COUNT(*)');
const FIXED = queryWith('COUNT(DISTINCT a.order_id)');

const ITEMS = [
  [1, 'pen'],
  [1, 'pad'],
  [1, 'ink'],
  [2, 'pad'],
  [2, 'pen'],
  [3, 'ink'],
  [3, 'pen'],
] as const;
/** Products of each order, in alphabetical order. */
const BASKETS = [
  { id: 1, items: ['ink', 'pad', 'pen'] },
  { id: 2, items: ['pad', 'pen'] },
  { id: 3, items: ['ink', 'pen'] },
];
const NAMES = ['ink', 'pad', 'pen'];
/** Tally rows in the order they are found, with the count after steps 3 and 4. */
const TALLY = [
  { p1: 'ink', p2: 'pad', first: 1, last: 1 },
  { p1: 'ink', p2: 'pen', first: 1, last: 2 },
  { p1: 'pad', p2: 'pen', first: 1, last: 2 },
];
const SORTED = [TALLY[1]!, TALLY[2]!, TALLY[0]!];

const TX = 24;
const TY = 410;
const RH = 38;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const bY = (i: number) => 462 + i * 96;
const chipX = (n: number) => 366 + n * 88;
const PX = 676;
const PH = 50;
const pY = (i: number) => TY + PH * (i + 1) + PH / 2;
const CNT_X = PX + 180 + 14;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const trap = s === 6;
  const final = s === 7;
  const activeOrder = s === 2 || s === 3 ? [1] : s === 4 ? [2, 3] : trap ? [2] : [];
  const pairs = s >= 5 ? SORTED : TALLY;
  const showTally = s >= 3;
  /** Pair chips in flight: basket index, tally row, delay. */
  const flights = s === 3 ? [[0, 0, 0.4], [0, 1, 0.7], [0, 2, 1]] : s === 4 ? [[1, 2, 0.4], [2, 1, 0.9]] : trap ? [[1, 1, 0.8], [1, 1, 1.4]] : [];
  const tTint: Record<number, Tone> = trap ? { 1: 'danger' } : final ? { 0: 'success', 1: 'success', 2: 'success' } : s === 5 ? { 0: 'accent', 1: 'accent' } : {};

  return (
    <>
      <SceneTitle>{trap ? 'The trap: a product listed twice in one order' : 'Which products are bought together?'}</SceneTitle>
      <CodeBlock x={24} y={86} w={690} lineH={32} lang="sql" code={final ? FIXED : QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [3, 4, 5], 2: [6], 3: [2, 7], 5: [8], 6: [2], 7: [2] })} highlightTone={trap ? 'danger' : 'accent'} />

      <Table label="order_items" columns={['order_id', 'product']} rows={ITEMS} x={TX} y={TY} rowH={RH} colW={[116, 104]} highlightRows={Object.fromEntries(ITEMS.flatMap((r, i) => (activeOrder.includes(r[0]) ? [[i, 'accent' as Tone]] : [])))} dimRows={final ? [0, 1, 2, 3, 4, 5, 6] : []} />

      {BASKETS.map((b, i) => (
        <Box key={b.id} x={456} y={bY(i)} w={368} h={78} tone={activeOrder.includes(b.id) ? 'accent' : 'muted'} fill="surface" show={s >= 1 && !final} />
      ))}
      {BASKETS.map((b, i) => (
        <Label key={`o${b.id}`} x={300} y={bY(i)} size="sm" mono tone="muted" show={s >= 1 && !final}>
          {`#${b.id}`}
        </Label>
      ))}
      {BASKETS.flatMap((b, i) =>
        b.items.map((p, n) => (
          <Box key={`${b.id}${p}`} x={chipX(n)} y={bY(i)} w={76} h={46} label={p} mono labelSize="sm" tone="info" fill="soft" show={s >= 1 && !final} delay={s === 1 ? 1.4 + i * 0.4 + n * 0.1 : 0} />
        )),
      )}
      <Box x={chipX(2)} y={bY(1)} w={76} h={46} label="pen" mono labelSize="sm" tone="danger" fill="soft" show={trap} glow glowTone="danger" />
      {s === 1 &&
        BASKETS.flatMap((b, i) => b.items.map((p, n) => <Travel key={`i${b.id}${p}`} path={[[TX + 150, rowY(ITEMS.findIndex((r) => r[0] === b.id && r[1] === p))], [chipX(n), bY(i)]]} label={p} tone="info" delay={0.3 + i * 0.4 + n * 0.1} duration={1.1} absorb />))}

      {NAMES.flatMap((p1, r) =>
        NAMES.map((p2, k) => (
          <Box key={`g${p1}${p2}`} x={736 + k * 104} y={470 + r * 62} w={98} h={52} label={`${p1}-${p2}`} mono labelSize="xs" tone={p1 < p2 ? 'success' : 'faint'} fill={p1 < p2 ? 'soft' : 'surface'} show={s === 2} delay={0.3 + (r * 3 + k) * 0.08} />
        )),
      )}
      <Label x={690} y={410} anchor="start" size="sm" mono tone="muted" show={s === 2}>
        a-b, inside order 1
      </Label>

      <Table label={final ? 'result' : 'pairs'} columns={['p1', 'p2', 'orders']} rows={pairs.map((p) => [p.p1, p.p2, ''])} rowKeys={pairs.map((p) => p.p1 + p.p2)} x={PX} y={TY} rowH={PH} colW={[90, 90, 110]} highlightRows={tTint} show={showTally} delay={s === 3 ? 1.4 : 0} />
      {pairs.map((p, i) => {
        const value = trap && i === 1 ? 3 : s === 3 ? p.first : p.last;
        const changed = (s === 4 && p.last !== p.first) || (trap && i === 1);
        return (
          <Label key={`${p.p1}${p.p2}${value}${s >= 5}`} x={CNT_X} y={pY(i)} anchor="start" size="sm" mono weight={700} tone={trap && i === 1 ? 'danger' : changed ? 'success' : 'ink'} show={showTally} delay={s === 3 ? 1.7 + i * 0.3 : s === 4 && changed ? 1.6 + (i === 1 ? 0.5 : 0) : trap && i === 1 ? 2.6 : s === 5 ? 0.5 : 0}>
            {String(value)}
          </Label>
        );
      })}
      {flights.map(([b, row, delay], i) => {
        const p = pairs[row!]!;
        const path: Point[] = [[456, bY(b!)], [CNT_X + 8, pY(row!)]];
        return <Travel key={`${s}f${i}`} path={path} label={`${p.p1}-${p.p2}`} tone={trap ? 'danger' : 'success'} delay={delay} duration={1.1} absorb />;
      })}

      <Label key={`n${s}`} x={s === 0 ? 330 : c.during(1, 2) ? 736 : final ? 270 : PX} y={s === 0 ? 540 : c.during(1, 2) ? 200 : final ? 510 : 665} anchor="start" weight={650} tone={trap ? 'danger' : final ? 'success' : 'accent'} wrap={s === 0 ? 560 : s <= 2 ? 240 : final ? 370 : 310} delay={s === 4 ? 2.4 : trap ? 2.8 : 0.4}>
        {c.pick<string>({
          0: 'Which two products are most often in the same order?',
          1: 'Same order_id: these products can form pairs',
          2: 'Keep a pair only if a comes before b',
          3: 'Order 1 gives three pairs',
          4: 'Two pairs reach 2',
          5: 'Most common first',
          6: 'Order 2 is counted twice',
          7: 'COUNT(DISTINCT order_id) counts orders, not lines',
        })}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Count how often two products are bought together',
  steps: [
    { caption: 'Each row is one product in one order. For every **pair** of products, in how many orders are they together?' },
    { caption: 'A pair needs two rows of the same table, so we join the table **to itself**. `a.order_id = b.order_id` brings together products from the same order.', duration: 9500 },
    {
      caption: 'Order 1 has three products, so the join could make nine combinations. `a.product < b.product` compares in alphabetical order and keeps only **three**: no pen-pen, and no pen-ink beside ink-pen.',
      duration: 11500,
      checkpoint: {
        prompt: 'Order 1 contains ink, pad and pen. How many rows are left with `a.product < b.product`?',
        options: ['3', '6', '9'],
        answer: 0,
        explanation: 'ink-pad, ink-pen and pad-pen. Each pair is kept in one direction only.',
      },
    },
    { caption: '`GROUP BY` collects equal pairs, and `COUNT(*)` counts them. After order 1, each pair has 1.' },
    { caption: 'Order 2 adds one to pad-pen. Order 3 adds one to ink-pen.' },
    { caption: '`ORDER BY orders DESC` puts the most common pairs first. The names decide the order when counts are equal.' },
    { caption: 'Now suppose pen is on **two lines** of order 2. The pair pad-pen is then found twice in one order, and the count becomes 3 instead of 2.', duration: 9500 },
    { caption: '`COUNT(DISTINCT a.order_id)` counts each order once, so it is safer. Say it as: *I self-join on the order, keep a before b, and count distinct orders per pair*.', duration: 10000 },
  ],
  Scene,
});
