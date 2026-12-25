'use client';
import { CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: accent = the product being looked up, warning = a match in another store, success = kept, danger = dropped / the mistake.
const QUERY = `SELECT a.name, a.price
FROM products a
WHERE a.store = 'A'
  AND NOT EXISTS (
    SELECT 1 FROM products o
    WHERE o.store IN ('B', 'C')
      AND o.name = a.name
      AND o.price = a.price)
ORDER BY a.name;`;

const A = [['Kettle', 30], ['Lamp', 45], ['Mug', 8], ['Rug', 60]] as const;
const OTHERS = [['B', 'Kettle', 30], ['B', 'Lamp', 40], ['C', 'Mug', 8]] as const;
const VERDICT = ['found at B: drop', 'price differs: keep', 'found at C: drop', 'not found: keep'];
const KEPT = [false, true, false, true];
/** Row of the other stores each lookup ends at (the Rug scans past all of them). */
const STOP = [0, 1, 2, 2];
/** Step in which each product is looked up. */
const AT = [1, 3, 2, 4];

const TY = 420;
const RH = 46;
const OX = 640;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const PATHS: Point[][] = A.map((_, i) => {
  const enter: Point = [OX - 60, rowY(0)];
  return i === 0 ? [[230, rowY(0)], enter] : [[230, rowY(i)], enter, [OX - 60, rowY(STOP[i]!)]];
});

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const result = s === 7;
  const rows = result ? A.filter((_, i) => KEPT[i]) : A;
  const tint: Record<number, Tone> = {};
  if (result) [0, 1].forEach((i) => (tint[i] = 'success'));
  else if (s === 5) KEPT.forEach((k, i) => (tint[i] = k ? 'success' : 'danger'));
  else if (s === 6) tint[1] = 'danger';
  else if (AT.includes(s)) tint[AT.indexOf(s)] = 'accent';
  const note = c.pick<string>({
    0: 'Goal: sold at A, but not at B or C with the same name and price',
    1: 'Kettle 30 = Kettle 30: a match exists',
    2: 'Mug 8 = Mug 8: a match exists',
    3: 'Same name, but 45 is not 40: no match',
    4: 'No row fits: no match',
    5: 'NOT EXISTS keeps the products without a match',
    6: 'Name only: the Lamp at B would match, and the Lamp is lost',
    7: 'Only store A sells these at these prices',
  });

  return (
    <>
      <SceneTitle>Sold only at store A</SceneTitle>
      <CodeBlock x={40} y={86} w={720} lineH={28} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [5, 6, 7, 8], 3: [7, 8], 4: [5, 6, 7, 8], 5: [4], 6: [8], 7: [1, 9] })} highlightTone={s === 6 ? 'danger' : 'accent'} />

      <Table label={result ? 'result' : 'store A'} columns={['name', 'price']} rows={rows} rowKeys={rows.map((r) => r[0])} x={40} y={TY} rowH={RH} colW={[120, 80]} highlightRows={tint} />
      {A.map((p, i) => {
        const wrong = s === 6 && i === 1;
        return (
          <Label key={`${p[0]}${wrong ? 'x' : ''}`} x={262} y={rowY(i)} anchor="start" size="sm" weight={650} tone={KEPT[i] && !wrong ? 'success' : 'danger'} show={s >= AT[i]! && s <= 6} delay={s === AT[i] ? 1.8 : wrong ? 0.5 : 0}>
            {wrong ? 'name found: drop?' : VERDICT[i]!}
          </Label>
        );
      })}

      <Table label="stores B and C" columns={['store', 'name', 'price']} rows={OTHERS} x={OX} y={TY} rowH={RH} colW={[90, 120, 90]} dimRows={result ? [0, 1, 2] : []} />
      {[0, 1, 2].map((r) => {
        const step = [1, 3, 2][r]!;
        return (
          <Label key={r} x={OX + 316} y={rowY(r)} size="md" weight={800} tone={r === 1 && s === 3 ? 'muted' : s === 6 ? 'danger' : 'warning'} show={s === step || (s === 6 && r === 1)} delay={1.6}>
            {r === 1 && s === 3 ? '≠' : '='}
          </Label>
        );
      })}
      {A.map((p, i) => (s === AT[i] ? <Travel key={p[0]} path={PATHS[i]!} label={`${p[0]} ${p[1]}`} tone="accent" delay={0.3} duration={1.3} absorb /> : null))}

      <Label key={s} x={40} y={700} anchor="start" size="sm" weight={650} tone={s === 6 ? 'danger' : s === 5 || s === 7 ? 'success' : 'accent'} wrap={920} delay={AT.includes(s) ? 1.7 : 0.4}>
        {note}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Find products sold only at one store, matching name and price',
  steps: [
    { caption: 'Store A sells four products. Which of them are **not** sold at store B or C? The same product means the same name **and** the same price.' },
    { caption: 'For each product of store A, the inner query searches the other stores. The Kettle at 30 is found at store B, so a match **exists**.', duration: 8000 },
    { caption: 'The Mug at 8 is found at store C. One match in any of the other stores is enough.' },
    {
      caption: 'The Lamp is also sold at B, but for 40 instead of 45. The name fits and the price does not, so this is **not** a match.',
      duration: 9000,
      checkpoint: {
        prompt: 'Store A sells the Lamp for 45, store B for 40. Is the Lamp exclusive to store A under our rule?',
        options: ['Yes, the price is different', 'No, B also sells a Lamp'],
        answer: 0,
        explanation: 'Our rule compares name and price together. No other store has a row with Lamp and 45.',
      },
    },
    { caption: 'The Rug is compared with every row and nothing fits. The inner query returns no row at all.' },
    { caption: '`NOT EXISTS` is true when the inner query found nothing. So the Lamp and the Rug stay, and the Kettle and the Mug go.' },
    { caption: 'The common mistake is to compare only the name. Then the Lamp at B counts as a match, and the Lamp wrongly drops out of the answer.', duration: 8500 },
    { caption: 'The result: Lamp 45 and Rug 60. Say it as: *keep a product of A when no other store has the same name and price*.' },
  ],
  Scene,
});
