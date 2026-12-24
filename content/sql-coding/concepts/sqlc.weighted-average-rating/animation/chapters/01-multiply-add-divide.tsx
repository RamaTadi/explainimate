'use client';
import { CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: Mug = info, Lamp = warning, accent = the weight (factor), success = final answer, danger = wrong answer.
const QUERY = `SELECT r.product,
  ROUND(1.0 * SUM(r.rating * w.factor)
        / SUM(w.factor), 1) AS weighted_avg
FROM ratings r
JOIN weights w ON w.size = r.size
GROUP BY r.product
ORDER BY r.product;`;

type R = readonly [product: 'Mug' | 'Lamp', size: string, rating: number, factor: number];
const STORED: R[] = [
  ['Mug', 'S', 5, 1],
  ['Lamp', 'L', 5, 3],
  ['Mug', 'M', 4, 2],
  ['Lamp', 'S', 1, 1],
  ['Mug', 'L', 2, 3],
  ['Lamp', 'M', 5, 2],
];
const GROUPED = [3, 5, 1, 0, 2, 4].map((i) => STORED[i]!);
const TONE: Record<string, Tone> = { Mug: 'info', Lamp: 'warning' };
const WEIGHTS = [
  ['S', 1],
  ['M', 2],
  ['L', 3],
] as const;

const TX = 40;
const TY = 395;
const RH = 45;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const FX = TX + 270;
const PX = TX + 370;
const WX = 740;
const TO_FACTOR: Point[][] = GROUPED.map((r, i) => [[WX + 130, rowY(WEIGHTS.findIndex((w) => w[0] === r[1]))], [FX + 40, rowY(i)]]);
const SUMX = 610;
const BLOCK_Y = [rowY(1), rowY(4)];
const TO_SUM: Point[][] = GROUPED.map((_, i) => [[PX + 50, rowY(i)], [SUMX + 40, BLOCK_Y[i < 3 ? 0 : 1]! - 22]]);
const BLOCKS = [
  { name: 'Lamp', sum: '1 + 10 + 15 = 26', factors: '1 + 2 + 3 = 6', div: '26 / 6 = 4.33', out: '4.3', int: '26 / 6 = 4' },
  { name: 'Mug', sum: '5 + 8 + 6 = 19', factors: '1 + 2 + 3 = 6', div: '19 / 6 = 3.17', out: '3.2', int: '19 / 6 = 3' },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const rows = c.at(1) ? GROUPED : STORED;
  const tint: Record<number, Tone> = {};
  if (c.at(1)) rows.forEach((r, i) => (tint[i] = TONE[r[0]]!));
  const cols = ['product', 'size', 'rating'];
  const widths = [100, 75, 95];
  if (c.at(2)) {
    cols.push('factor');
    widths.push(100);
  }
  if (c.at(3)) {
    cols.push('rating × factor');
    widths.push(190);
  }
  return (
    <>
      <SceneTitle>Ratings that do not all count the same</SceneTitle>
      <CodeBlock x={40} y={88} w={690} lineH={33} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 2: [5], 3: [2], 4: [2, 3, 6], 5: [2, 3], 6: [2], 7: [1, 2, 3] })} />

      <Table label={c.at(2) ? 'ratings joined with weights' : 'ratings'} columns={cols} rows={rows.map((r) => cols.map((_, i) => (i < 3 ? r[i as 0 | 1 | 2] : '')))} rowKeys={rows.map((r) => r[0] + r[1])} x={TX} y={TY} rowH={RH} colW={widths} highlightRows={tint} />
      <Table label="weights" columns={['size', 'factor']} rows={WEIGHTS} x={WX} y={TY} rowH={RH} colW={[80, 100]} show={s === 0 || s === 2} />
      <Label x={WX} y={rowY(4)} anchor="start" size="sm" tone="muted" wrap={240} show={s === 0}>
        A rating for a large size counts three times
      </Label>

      {GROUPED.map((r, i) => (
        <Label key={`f${i}`} x={FX + 14} y={rowY(i)} anchor="start" size="sm" mono weight={700} tone="accent" show={c.at(2)} delay={s === 2 ? 1 + i * 0.25 : 0}>
          {String(r[3])}
        </Label>
      ))}
      {s === 2 && GROUPED.map((r, i) => <Travel key={i} path={TO_FACTOR[i]!} label={`× ${r[3]}`} tone="accent" delay={0.1 + i * 0.25} duration={0.9} absorb />)}
      {GROUPED.map((r, i) => (
        <Label key={`p${i}`} x={PX + 14} y={rowY(i)} anchor="start" size="sm" mono weight={700} show={c.at(3)} delay={s === 3 ? 0.3 + i * 0.3 : 0}>
          {`${r[2]} × ${r[3]} = ${r[2] * r[3]}`}
        </Label>
      ))}

      {BLOCKS.map((b, k) => (
        <g key={b.name}>
          <Label x={440} y={BLOCK_Y[k]!} anchor="start" weight={650} tone={TONE[b.name]} show={s === 1} delay={0.7}>
            {`${b.name}: AVG(rating) = 3.67`}
          </Label>
          <Label x={SUMX} y={BLOCK_Y[k]! - 44} anchor="start" size="sm" weight={700} tone={TONE[b.name]} show={c.at(4)}>
            {b.name}
          </Label>
          <Label x={SUMX} y={BLOCK_Y[k]! - 12} anchor="start" size="sm" mono show={c.during(4, 5)} delay={s === 4 ? 1.2 : 0}>
            {b.sum}
          </Label>
          <Label x={SUMX} y={BLOCK_Y[k]! + 20} anchor="start" size="sm" mono tone="accent" show={c.during(4, 5)} delay={s === 4 ? 2 : 0}>
            {`factors: ${b.factors}`}
          </Label>
          <Label x={SUMX} y={BLOCK_Y[k]! + 52} anchor="start" size="sm" mono weight={700} show={s === 5} delay={0.5 + k * 0.5}>
            {`${b.div} → ${b.out}`}
          </Label>
          <Label x={SUMX} y={BLOCK_Y[k]! - 4} anchor="start" size="sm" mono weight={700} tone="danger" show={s === 6} delay={0.4 + k * 0.4}>
            {`${b.int}: decimals lost`}
          </Label>
          <Label x={SUMX} y={BLOCK_Y[k]! + 6} anchor="start" size="xl" weight={700} tone="success" show={s === 7} delay={0.2 + k * 0.3}>
            {b.out}
          </Label>
          <Label x={SUMX + 110} y={BLOCK_Y[k]! + 6} anchor="start" size="sm" tone="muted" show={s === 7} delay={0.6 + k * 0.3}>
            plain average: 3.7
          </Label>
        </g>
      ))}
      {s === 4 && GROUPED.map((r, i) => <Travel key={i} path={TO_SUM[i]!} label={String(r[2] * r[3])} tone={TONE[r[0]]!} delay={0.1 + (i % 3) * 0.15} duration={0.9} absorb />)}
    </>
  );
}

export default defineChapter({
  title: 'Multiply, add up, divide by the weights',
  steps: [
    { caption: 'Two products with three ratings each. The `weights` table says how much a rating counts: size S once, M twice, L **three times**.', duration: 8000 },
    { caption: 'First look at the plain average. Both products get 3.67, so they look equally good. But it treats every size the same.' },
    { caption: '`JOIN` finds the factor for the size of each rating.' },
    { caption: 'Multiply each rating by its factor. A 5 for size L counts three times, so it adds 15.' },
    { caption: '`GROUP BY product` adds up both numbers per product: the multiplied ratings, and the **factors**.', duration: 8000 },
    {
      caption: 'Divide the first sum by the **sum of the factors**, then round to one decimal. The factors say how many ratings we counted.',
      duration: 9000,
      checkpoint: {
        prompt: 'Mug has a weighted sum of 19 from 3 ratings with factors 1, 2 and 3. What do we divide 19 by?',
        options: ['3, the number of ratings', '6, the sum of the factors'],
        answer: 1,
        explanation: 'With weights, the ratings count as 1 + 2 + 3 = 6 ratings. Dividing by 3 gives 6.3, which is impossible on a 1 to 5 scale.',
      },
    },
    { caption: 'Why `1.0 *`? All these numbers are whole numbers, and PostgreSQL then drops the decimals. Multiplying by 1.0 makes it a decimal division.', duration: 9000 },
    { caption: 'Lamp wins 4.3 to 3.2, because Mug is rated low on its large size. Say it as: *sum of value times weight, divided by the sum of the weights*.', duration: 9000 },
  ],
  Scene,
});
