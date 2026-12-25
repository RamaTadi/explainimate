'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: accent = a product being ticked off, info = the size of the product list, success = complete, danger = not on the list / incomplete.
const QUERY = `SELECT p.customer
FROM purchases AS p
JOIN products AS pr ON pr.product = p.product
GROUP BY p.customer
HAVING COUNT(DISTINCT p.product) =
  (SELECT COUNT(*) FROM products);`;

const PRODUCTS = ['Pen', 'Book', 'Lamp'] as const;
const PURCHASES = [
  ['Ana', 'Pen'],
  ['Ana', 'Book'],
  ['Ana', 'Lamp'],
  ['Ben', 'Pen'],
  ['Ben', 'Book'],
  ['Ben', 'Mug'],
  ['Cara', 'Pen'],
  ['Cara', 'Pen'],
] as const;
const PEOPLE = ['Ana', 'Ben', 'Cara'] as const;
const DISTINCT = [3, 2, 1] as const;

const TY = 340;
const RH = 43;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const GX = 370;
const GY = 370;
const GH = 62;
const GW = [120, 90, 90, 90, 170];
const cell = (person: string, product: string): Point => [GX + 120 + PRODUCTS.indexOf(product as 'Pen') * 90 + 42, GY + GH * (PEOPLE.indexOf(person as 'Ana') + 1) + GH / 2];
const COUNT_X = GX + 390 + 14;

const ON_LIST = PURCHASES.map((p, i) => ({ who: p[0], what: p[1], i })).filter((p) => p.what !== 'Mug');
const TICKS = ON_LIST.map((p) => ({ ...p, path: [[190, rowY(p.i)], cell(p.who, p.what)] as Point[] }));
const FROM_LIST: Point[] = [[865, 290], [960, 330], [960, 660], [700, 660]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;

  const tint: Record<number, Tone> = {};
  PURCHASES.forEach((p, i) => {
    if (s === 1) tint[i] = p[1] === 'Mug' ? 'danger' : 'success';
    if (s === 2 && p[0] === 'Ana') tint[i] = 'accent';
    if (s === 3 && p[0] !== 'Ana' && p[1] !== 'Mug') tint[i] = 'accent';
    if (s === 7 && p[0] === 'Ben') tint[i] = 'danger';
  });
  const gridTint: Record<number, Tone> = c.at(6) && s !== 7 ? { 0: 'success', 1: 'danger', 2: 'danger' } : s === 7 ? { 1: 'danger' } : {};

  return (
    <>
      <SceneTitle>Who bought every product?</SceneTitle>
      <CodeBlock x={40} y={86} w={720} lineH={31} lang="sql" code={QUERY} focus highlightTone={s === 7 ? 'danger' : 'accent'} highlight={c.pick<number[]>({ 0: [], 1: [3], 2: [4], 4: [5], 5: [6], 6: [5, 6], 7: [3], 8: [1] })} />
      <Table label="products" columns={['product']} rows={PRODUCTS.map((p) => [p])} x={800} y={125} rowH={42} colW={[130]} highlightRows={s === 5 ? { 0: 'info', 1: 'info', 2: 'info' } : {}} />

      <Table
        label="purchases p"
        columns={['customer', 'product']}
        rows={PURCHASES}
        x={40}
        y={TY}
        rowH={RH}
        colW={[120, 110]}
        highlightRows={tint}
        dimRows={c.at(2) && s !== 7 ? [5] : s === 7 ? [0, 1, 2, 6, 7] : []}
      />

      <Label x={GX} y={450} anchor="start" weight={650} tone="accent" wrap={560} show={s === 0}>
        Goal: customers who bought a Pen, a Book and a Lamp
      </Label>
      <Label x={GX} y={rowY(5)} anchor="start" size="sm" weight={650} tone="danger" wrap={540} show={s === 1} delay={0.6}>
        Mug is no longer in products: no match, so this row is dropped
      </Label>

      <Table
        label="one row per customer"
        columns={['customer', ...PRODUCTS, 'different']}
        rows={PEOPLE.map((p) => [p, '', '', '', ''])}
        x={GX}
        y={GY}
        rowH={GH}
        colW={GW}
        highlightRows={gridTint}
        show={c.at(2)}
      />
      {TICKS.filter((t) => t.i !== 7).map((t) => (
        <Box
          key={t.i}
          x={t.path[1]![0]}
          y={t.path[1]![1]}
          w={62}
          h={38}
          label="yes"
          labelSize="sm"
          tone="accent"
          fill="soft"
          show={t.who === 'Ana' ? c.at(2) : c.at(3)}
          delay={s === 2 && t.who === 'Ana' ? 1.2 + t.i * 0.4 : s === 3 ? 1.1 + (t.i - 3) * 0.4 : 0}
        />
      ))}
      {s === 2 && TICKS.filter((t) => t.who === 'Ana').map((t) => <Travel key={t.i} path={t.path} label={t.what} tone="accent" delay={0.3 + t.i * 0.4} duration={1} absorb />)}
      {s === 3 && TICKS.filter((t) => t.who !== 'Ana').map((t) => <Travel key={t.i} path={t.path} label={t.what} tone="accent" delay={0.2 + (t.i - 3) * 0.4} duration={1} absorb />)}

      {DISTINCT.map((n, i) => (
        <Label key={i} x={COUNT_X} y={GY + GH * (i + 1.5)} anchor="start" mono weight={700} tone={s === 7 ? 'ink' : c.at(6) ? (n === 3 ? 'success' : 'danger') : 'accent'} show={c.at(4) && !(s === 7 && i === 1)} delay={s === 4 ? 0.4 + i * 0.4 : 0}>
          {c.at(6) && s !== 7 ? (n === 3 ? '3 = 3' : `${n} < 3`) : String(n)}
        </Label>
      ))}
      {s === 5 && <Travel path={FROM_LIST} label="3" tone="info" delay={0.4} duration={1.6} />}
      <Label x={GX} y={660} anchor="start" size="sm" weight={650} tone="info" show={s === 5}>
        Products on the list:
      </Label>

      <Label key="trap-n" x={COUNT_X} y={GY + GH * 2.5} anchor="start" mono weight={700} tone="danger" show={s === 7} delay={1}>
        3 ?!
      </Label>
      <Label x={GX} y={665} anchor="start" size="sm" weight={650} tone="danger" wrap={580} show={s === 7} delay={1.2}>
        Without the JOIN, Mug counts too: Ben would pass without a Lamp
      </Label>
      <Label x={GX} y={665} anchor="start" weight={650} tone="success" show={s === 8} delay={0.4}>
        Result: Ana
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Find customers who bought every product',
  steps: [
    { caption: 'The shop sells three products. We want the customers who bought **all** of them, however often they bought each one.' },
    { caption: 'The `JOIN` looks up each purchase in `products`. Ben\'s Mug is an old product that is no longer on the list, so that row finds no match and drops out.' },
    { caption: '`GROUP BY` gathers the rows of each customer. Ana\'s three purchases tick off Pen, Book and Lamp.' },
    { caption: 'Ben ticks off Pen and Book. Cara bought a Pen **twice**, but it is still only one product.' },
    {
      caption: '`COUNT(DISTINCT p.product)` counts the **different** products of each customer: 3, 2 and 1.',
      checkpoint: {
        prompt: 'Cara has two rows, both for a Pen. What is `COUNT(DISTINCT p.product)` for Cara?',
        options: ['1', '2', '3'],
        answer: 0,
        explanation: 'DISTINCT counts each product once, so two Pens count as one.',
      },
    },
    { caption: 'The small query in brackets counts the product list: **3**. That is the number a customer must reach.' },
    { caption: '`HAVING` filters whole groups. Ana has 3 of 3 and stays. Ben and Cara are missing something, so they go.' },
    { caption: 'Why the join? Without it, the old Mug would count as Ben\'s third product, and Ben would pass without ever buying a Lamp.', duration: 10500 },
    { caption: 'Only Ana bought everything. Say it as: *count each customer\'s different products and compare with the size of the product list*.', duration: 8000 },
  ],
  Scene,
});
