'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: accent = a new price, success = a match, muted = untouched, danger = data lost.
const QUERY = `UPDATE products AS p
SET price = u.new_price
FROM price_updates AS u
WHERE u.product_id = p.id;`;
const TRAP = `UPDATE products AS p
SET price = (SELECT u.new_price
             FROM price_updates AS u
             WHERE u.product_id = p.id);`;

const PRODUCTS = [
  [1, 'Mug', 10],
  [2, 'Lamp', 40],
  [3, 'Desk', 150],
  [4, 'Chair', 80],
  [5, 'Rug', 60],
] as const;
const UPDATES = [
  [2, 45],
  [4, 75],
  [9, 20],
] as const;
const NEW: Record<number, number> = { 1: 45, 3: 75 };
const TX = 40;
const TY = 370;
const RH = 52;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const UX = 600;
const PRICE_X = TX + 180;
const END = TX + 290;
const PAIRS: Point[][] = [
  [[UX + 200, rowY(0)], [PRICE_X + 40, rowY(1)]],
  [[UX + 200, rowY(1)], [PRICE_X + 40, rowY(3)]],
];
const NULLS: Point[][] = [0, 2, 4].map((r) => [[UX - 80, rowY(r)], [PRICE_X + 40, rowY(r)]]);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const trap = s === 4 || s === 5;
  const written = s === 2 || s === 3 || s >= 5;
  const tint: Record<number, Tone> = {};
  if (c.during(1, 3) || s === 6) tint[1] = tint[3] = 'success';
  if (s === 5) tint[0] = tint[2] = tint[4] = 'danger';
  const uTint: Record<number, Tone> = {};
  if (c.during(1, 2)) uTint[0] = uTint[1] = 'success';
  return (
    <>
      <SceneTitle>Copy new prices into products</SceneTitle>
      <CodeBlock x={40} y={95} w={620} lineH={42} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [3, 4], 2: [2], 3: [4], 6: [2, 4] })} show={!trap} />
      <CodeBlock x={40} y={95} w={720} lineH={42} lang="sql" code={TRAP} focus highlight={c.pick<number[]>({ 0: [1, 2, 3, 4], 5: [2, 3, 4] })} highlightTone="danger" show={trap} />

      <Table label="products p" columns={['id', 'name', 'price']} rows={PRODUCTS.map((p) => [p[0], p[1], ''])} x={TX} y={TY} rowH={RH} colW={[70, 110, 110]} highlightRows={tint} dimRows={s === 2 ? [0, 2, 4] : []} />
      <Table label="price_updates u" columns={['product_id', 'new_price']} rows={UPDATES} x={UX} y={TY} rowH={RH} colW={[160, 150]} highlightRows={uTint} dimRows={c.during(1, 3) ? [2] : []} />

      {PRODUCTS.map((p, i) => {
        const matched = i in NEW;
        const lost = s === 5 && !matched;
        const isNew = matched && written;
        return (
          <g key={p[0]}>
            <Label key={`old-${trap}`} x={PRICE_X + 14} y={rowY(i)} anchor="start" size="sm" mono show={!isNew && !lost} opacity={s === 2 && !matched ? 0.3 : 1}>
              {String(p[2])}
            </Label>
            <Label key={`new-${s}`} x={PRICE_X + 14} y={rowY(i)} anchor="start" size="sm" mono weight={700} tone="accent" show={isNew} delay={s === 2 ? 1.2 + (i === 3 ? 0.4 : 0) : s === 5 ? 1.1 : 0}>
              {String(NEW[i])}
            </Label>
            <Label x={PRICE_X + 14} y={rowY(i)} anchor="start" size="sm" mono weight={700} tone="danger" show={lost} delay={1.7 + i * 0.15}>
              NULL
            </Label>
          </g>
        );
      })}

      {[0, 1].map((k) => (
        <Arrow key={k} from={[UX, rowY(k)]} to={[END, rowY(k === 0 ? 1 : 3)]} tone="success" trim={[4, 6]} show={s === 1} delay={0.4 + k * 0.5} />
      ))}
      <Label x={UX} y={rowY(3) + 6} anchor="start" size="sm" weight={650} tone="muted" wrap={360} show={s === 1} delay={1.4}>
        Product 9 does not exist, so this row has no partner
      </Label>
      {(s === 2 || s === 5) && [0, 1].map((k) => <Travel key={k} path={PAIRS[k]!} label={String(UPDATES[k]![1])} tone="accent" delay={0.2 + (s === 2 ? k * 0.4 : 0)} duration={1} absorb />)}
      {s === 5 && NULLS.map((p, k) => <Travel key={`n${k}`} path={p} label="NULL" tone="danger" delay={0.9 + k * 0.3} duration={0.9} absorb />)}

      <Label x={UX} y={rowY(3) + 6} anchor="start" size="sm" tone="muted" wrap={360} show={s === 0}>
        Goal: new prices for Lamp and Chair. Everything else stays.
      </Label>
      <Label x={UX} y={rowY(3) + 6} anchor="start" size="sm" weight={650} tone="danger" wrap={360} show={s === 4}>
        This WHERE is inside the subquery. The UPDATE itself has none.
      </Label>
      <Box x={UX + 100} y={rowY(3) + 20} w={200} h={60} label="UPDATE 2" mono labelSize="sm" tone="success" fill="soft" show={s === 3 || s === 6} delay={0.3} />
      <Box x={UX + 100} y={rowY(3) + 20} w={200} h={60} label="UPDATE 5" mono labelSize="sm" tone="danger" fill="soft" show={s === 5} delay={2.4} />
    </>
  );
}

export default defineChapter({
  title: 'Match the rows, then write the new value',
  steps: [
    { caption: 'Five products, and a second table with new prices for a few of them. We want to copy those prices over and leave **all other products alone**.' },
    { caption: '`FROM` brings in the second table. `WHERE` pairs rows with the same id: Lamp with 45 and Chair with 75.', duration: 8000 },
    { caption: '`SET` now writes the partner\'s `new_price` into each matched product.' },
    { caption: 'Mug, Desk and Rug have no partner, so they were never touched. The database reports **`UPDATE 2`**: two rows changed.' },
    { caption: 'A common other version uses a subquery to look up the price. It looks the same, but the `UPDATE` itself has **no `WHERE`**, so it visits every product.', duration: 9000 },
    {
      caption: 'Lamp and Chair are fine, but for the other three the subquery finds nothing. That means **NULL**, and their real prices are overwritten.',
      duration: 10000,
      checkpoint: {
        prompt: 'The `UPDATE` visits all five products. What does it write for Mug, which has no row in `price_updates`?',
        options: ['It keeps 10', 'NULL', '0'],
        answer: 1,
        explanation: 'A subquery that finds no row returns NULL, and SET writes that NULL into the price.',
      },
    },
    { caption: 'So use `UPDATE … FROM` with a join condition. Say it as: *only rows with a partner in the other table are changed*.', duration: 7500 },
  ],
  Scene,
});
