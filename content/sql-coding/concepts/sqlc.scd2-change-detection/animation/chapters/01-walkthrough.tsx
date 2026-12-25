'use client';
import { CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: accent = the previous price, success = a start or change (kept), danger = wrong, info = the date we ask about.
const QUERY = `WITH flagged AS (
  SELECT *, LAG(price) OVER (
    PARTITION BY listing_id ORDER BY snap_date) AS prev
  FROM snapshots
)
SELECT listing_id, price, snap_date AS valid_from
FROM flagged
WHERE price IS DISTINCT FROM prev
ORDER BY listing_id, valid_from;`;
const GROUPED = `SELECT listing_id, price,
  MIN(snap_date) AS valid_from
FROM snapshots
GROUP BY listing_id, price;`;
const AS_OF = `SELECT price
FROM price_history
WHERE listing_id = 7
  AND valid_from <= '2026-03-04'
ORDER BY valid_from DESC
LIMIT 1;`;

type Snap = readonly [listing: number, date: string, price: number, prev: string];
const SNAPS: Snap[] = [
  [7, '2026-03-01', 100, 'NULL'],
  [7, '2026-03-02', 100, '100'],
  [7, '2026-03-03', 120, '100'],
  [7, '2026-03-04', 120, '120'],
  [7, '2026-03-05', 100, '120'],
  [8, '2026-03-01', 80, 'NULL'],
  [8, '2026-03-02', 80, '80'],
];
const KEPT = [0, 2, 4, 5];
const SAME = [1, 3, 6];
const HISTORY = KEPT.map((i) => [SNAPS[i]![0], SNAPS[i]![2], SNAPS[i]![1]] as const);

const TX = 40;
const TY = 412;
const RH = 41;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const PRICE_X = TX + 305;
const PREV_X = TX + 390;
const HX = 580;
const DROPS: Record<number, Point[]> = Object.fromEntries([1, 2, 3, 4, 6].map((i) => [i, [[PRICE_X + 36, rowY(i - 1)], [PREV_X + 36, rowY(i)]] as Point[]]));
const TO_HISTORY: Point[][] = KEPT.map((i, k) => [[TX + 475, rowY(i)], [HX + 150, rowY(k)]]);
const DROP_ROWS = [1, 2, 3, 4, 6];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const tint: Record<number, Tone> = {};
  if (s === 1) SNAPS.forEach((r, i) => (tint[i] = r[0] === 7 ? 'info' : 'warning'));
  if (s >= 4 && s <= 5) KEPT.forEach((i) => (tint[i] = 'success'));
  if (s === 6) [0, 1, 4].forEach((i) => (tint[i] = 'danger'));

  const histTint: Record<number, Tone> = {};
  if (s === 5) KEPT.forEach((_, k) => (histTint[k] = 'success'));
  if (s === 7) [0, 1].forEach((k) => (histTint[k] = 'info'));
  if (s === 8) histTint[1] = 'success';

  return (
    <>
      <SceneTitle>From daily snapshots to a price history</SceneTitle>
      <CodeBlock x={40} y={86} w={870} lineH={28} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [3], 2: [2, 3], 3: [8], 5: [6, 7] })} show={s <= 5} />
      <CodeBlock x={40} y={86} w={600} lineH={36} lang="sql" code={GROUPED} focus highlight={[4]} highlightTone="danger" show={s === 6} title="tempting, but wrong" />
      <CodeBlock x={40} y={86} w={600} lineH={36} lang="sql" code={AS_OF} focus highlight={s === 7 ? [3, 4] : [5, 6]} show={s >= 7} />

      <Table
        label="snapshots"
        columns={c.during(1, 5) ? ['listing_id', 'snap_date', 'price', 'prev'] : ['listing_id', 'snap_date', 'price']}
        rows={SNAPS.map((r) => (c.during(1, 5) ? [r[0], r[1], r[2], ''] : [r[0], r[1], r[2]]))}
        x={TX}
        y={TY}
        rowH={RH}
        colW={c.during(1, 5) ? [140, 165, 85, 85] : [140, 165, 85]}
        highlightRows={tint}
        dimRows={c.during(3, 5) ? SAME : s >= 7 ? [0, 1, 2, 3, 4, 5, 6] : []}
      />
      {SNAPS.map((r, i) => (
        <Label key={`${r[0]}${r[1]}`} x={PREV_X + 14} y={rowY(i)} anchor="start" size="sm" mono weight={700} tone={r[3] === 'NULL' ? 'muted' : 'accent'} show={c.during(r[3] === 'NULL' ? 1 : 2, 5)} delay={s === 1 ? 0.6 : s === 2 ? 1.1 + DROP_ROWS.indexOf(i) * 0.5 : 0} opacity={c.during(3, 5) && SAME.includes(i) ? 0.3 : 1}>
          {r[3]}
        </Label>
      ))}
      {s === 2 && DROP_ROWS.map((i, k) => <Travel key={i} path={DROPS[i]!} label={SNAPS[i]![3]} tone="accent" delay={0.2 + k * 0.5} duration={0.8} absorb />)}

      <Label key={`n${s}`} x={HX} y={rowY(2)} anchor="start" size="sm" weight={650} tone={s === 6 ? 'danger' : s === 4 ? 'success' : 'accent'} wrap={390} show={s <= 4}>
        {c.pick<string>({
          0: 'Goal: one row each time a price starts or changes, not one row per day',
          1: 'The first day of each listing has no day before it, so prev is NULL',
          2: 'prev = the price one day earlier, same listing',
          3: 'Same price as the day before: nothing new',
          4: 'Two real changes, 100 to 120 and back to 100, plus the first day of each listing',
        })}
      </Label>

      <Table label="price_history" columns={['listing_id', 'price', 'valid_from']} rows={HISTORY} x={HX} y={TY} rowH={RH} colW={[140, 85, 165]} highlightRows={histTint} dimRows={s === 7 ? [2, 3] : s === 8 ? [0, 2, 3] : []} show={s === 5 || s >= 7} delay={s === 5 ? 1.4 : 0} />
      {s === 5 && KEPT.map((i, k) => <Travel key={i} path={TO_HISTORY[k]!} label={String(SNAPS[i]![2])} tone="success" delay={0.2 + k * 0.15} duration={1.1} absorb />)}

      <Table label="GROUP BY price" columns={['listing_id', 'price', 'valid_from']} rows={[[7, 100, '2026-03-01'], [7, 120, '2026-03-03'], [8, 80, '2026-03-01']]} x={HX} y={TY} rowH={RH} colW={[140, 85, 165]} highlightRows={{ 0: 'danger' }} show={s === 6} delay={0.3} />
      <Label x={HX} y={rowY(4)} anchor="start" size="sm" weight={650} tone="danger" wrap={390} show={s === 6} delay={0.7}>
        The return to 100 on March 5 is lost
      </Label>
      <Label x={HX} y={rowY(5)} anchor="start" size="sm" weight={650} tone="info" wrap={390} show={s === 7}>
        Two versions had started by March 4
      </Label>
      <Label x={HX} y={rowY(5)} anchor="start" weight={650} tone="success" wrap={390} show={s === 8} delay={0.3}>
        Price on March 4: 120
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Find price changes between daily snapshots, and the price on a past date',
  steps: [
    { caption: 'A **snapshot** is a copy of the data taken once a day. Two listings, seven rows, and most rows repeat the day before. We want only the days when a price **started or changed**.', duration: 9500 },
    { caption: 'Split the rows by listing and sort them by date. The first day of a listing has nothing before it, so its previous price is **NULL**, meaning "no value".' },
    { caption: '`LAG(price)` hands each price down to the next day of the **same listing**. Now yesterday’s and today’s price sit side by side.' },
    { caption: 'Where both prices are equal, nothing changed. Those rows fade out.' },
    {
      caption: '`IS DISTINCT FROM` means "is different", and it also works with NULL. So the changes stay, and so does the first day of each listing.',
      duration: 9000,
      checkpoint: {
        prompt: 'The first row has price 100 and prev NULL. Would `price <> prev` keep it?',
        options: ['Yes', 'No'],
        answer: 1,
        explanation: 'Comparing with NULL using <> is never true, so the starting price would be lost. IS DISTINCT FROM treats NULL as a different value.',
      },
    },
    { caption: 'The four kept rows form a short **price history**. `valid_from` is the day each price began. It holds until the next row of the same listing.' },
    { caption: 'Grouping by price looks simpler, but it is wrong. Listing 7 cost 100 **twice**, in two separate periods, and the group melts them into one.', duration: 8500 },
    { caption: 'Now ask: what did listing 7 cost on March 4? Take the versions that had **already started** by that date. There are two.' },
    { caption: 'The latest of them was in force: **120**. Say it as: *lag to find changes, then for a past date take the last version that had started*.', duration: 8500 },
  ],
  Scene,
});
