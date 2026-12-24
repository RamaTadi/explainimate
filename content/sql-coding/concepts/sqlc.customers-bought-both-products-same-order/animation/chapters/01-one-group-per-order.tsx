'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: info = product A, warning = product B, accent = the count, success = kept, danger = dropped / wrong.
const QUERY = `SELECT DISTINCT customer
FROM order_items
WHERE product IN ('A', 'B')
GROUP BY customer, order_id
HAVING COUNT(DISTINCT product) = 2;`;
const WRONG = `SELECT customer
FROM order_items
WHERE product IN ('A', 'B')
GROUP BY customer
HAVING COUNT(DISTINCT product) = 2;`;

type Item = readonly [order: number, customer: string, product: string];
const ITEMS: Item[] = [
  [1, 'Ana', 'A'],
  [2, 'Ben', 'A'],
  [1, 'Ana', 'B'],
  [3, 'Ben', 'B'],
  [4, 'Cara', 'A'],
  [4, 'Cara', 'A'],
  [4, 'Cara', 'C'],
];
const TX = 40;
const TY = 350;
const RH = 43;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;

const ORDERS = [
  { id: 1, who: 'Ana', x: 590, y: 425, n: 2 },
  { id: 4, who: 'Cara', x: 840, y: 425, n: 1 },
  { id: 2, who: 'Ben', x: 590, y: 610, n: 1 },
  { id: 3, who: 'Ben', x: 840, y: 610, n: 1 },
] as const;
const CHIPS = [
  [0, 1, 0],
  [1, 2, 0],
  [2, 1, 1],
  [3, 3, 0],
  [4, 4, 0],
  [5, 4, 1],
] as const;
const PATHS: Point[][] = CHIPS.map(([r, order, slot]) => {
  const o = ORDERS.find((q) => q.id === order)!;
  return [
    [TX + 330, rowY(r)],
    [o.x - 62 + slot * 72, o.y - 14],
  ];
});

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const wrong = s === 5;
  const tint: Record<number, Tone> = {};
  if (s === 1) ITEMS.forEach((r, i) => (tint[i] = r[2] === 'C' ? 'danger' : r[2] === 'A' ? 'info' : 'warning'));

  return (
    <>
      <SceneTitle>A and B in the same order</SceneTitle>
      <CodeBlock x={40} y={95} w={620} lineH={34} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [3], 2: [4], 3: [5], 6: [1] })} show={!wrong} />
      <CodeBlock x={40} y={95} w={620} lineH={34} lang="sql" code={WRONG} focus highlight={[4]} highlightTone="danger" show={wrong} />

      <Table label="order_items" columns={['order_id', 'customer', 'product']} rows={ITEMS} x={TX} y={TY} rowH={RH} colW={[125, 125, 115]} highlightRows={tint} dimRows={s >= 2 ? [0, 1, 2, 3, 4, 5, 6] : []} />
      <Label x={450} y={rowY(2)} anchor="start" size="sm" weight={650} wrap={500} show={s === 0}>
        Goal: customers with one order that contains both A and B
      </Label>
      <Label x={430} y={rowY(6)} anchor="start" size="sm" weight={650} tone="danger" show={s === 1} delay={0.5}>
        Product C does not matter: dropped
      </Label>

      {ORDERS.map((o) => {
        const win = o.id === 1;
        const tone: Tone = wrong ? (o.who === 'Ben' ? 'danger' : 'muted') : s >= 4 ? (win ? 'success' : 'danger') : 'muted';
        const dim = (wrong && o.who !== 'Ben') || (s === 4 && !win) || (s === 6 && !win);
        return <Box key={o.id} x={o.x} y={o.y} w={230} h={122} tone={tone} show={c.at(2)} opacity={dim ? 0.4 : 1} glow={s === 6 && win} />;
      })}
      {ORDERS.map((o) => (
        <Label key={o.id} x={o.x - 112} y={o.y - 80} anchor="start" size="xs" mono tone="muted" show={c.at(2)}>
          {`${o.who}, order ${o.id}`}
        </Label>
      ))}
      <Box x={715} y={606} w={510} h={196} fill="none" tone="danger" strokeWidth="bold" show={wrong} delay={0.4} />
      {CHIPS.map(([r], i) => (
        <Travel key={r} path={PATHS[i]!} label={ITEMS[r]![2]} tone={ITEMS[r]![2] === 'A' ? 'info' : 'warning'} delay={0.3 + i * 0.22} duration={1} show={c.at(2)} />
      ))}
      {ORDERS.map((o, i) => (
        <Label key={o.id} x={o.x} y={o.y + 36} size="sm" weight={700} tone={s >= 4 ? (o.id === 1 ? 'success' : 'danger') : 'accent'} show={c.at(3) && !(wrong && o.who === 'Ben')} delay={s === 3 ? 0.3 + i * 0.35 : 0} opacity={wrong ? 0.4 : 1}>
          {`${o.n} different`}
        </Label>
      ))}
      <Label x={715} y={726} size="sm" weight={700} tone="danger" show={wrong} delay={1}>
        2 different: Ben gets in
      </Label>
      <Label x={715} y={722} weight={700} tone="success" show={s === 6} delay={0.3}>
        Result: Ana
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One group per order',
  steps: [
    { caption: 'Each row is one item of an order. We want customers who bought product **A and product B together**, in a single order.' },
    { caption: '`WHERE` keeps only the two products we care about. The C row goes away.' },
    { caption: '`GROUP BY customer, order_id` makes one group per **order**. Ben has two orders, so Ben has two groups.', duration: 8000 },
    {
      caption: '`COUNT(DISTINCT product)` counts different products in each group. Cara\'s order holds A twice, which is still **one** product.',
      duration: 8500,
      checkpoint: {
        prompt: "Cara's order 4 contains A and A. What is `COUNT(DISTINCT product)` for that group?",
        options: ['1', '2'],
        answer: 0,
        explanation: 'DISTINCT counts different values only. A plain COUNT(*) would say 2 and wrongly let Cara in.',
      },
    },
    { caption: '`HAVING ... = 2` keeps groups that contain both products. Only order 1, by Ana, passes.' },
    { caption: 'The classic mistake is to group by customer only. Then Ben\'s two orders melt into one group, A and B are both there, and Ben is **wrongly** returned.', duration: 10000 },
    { caption: '`DISTINCT` in the first line lists a customer once, even with several such orders. Say it as: *group by order, then require both products in the group*.', duration: 9000 },
  ],
  Scene,
});
