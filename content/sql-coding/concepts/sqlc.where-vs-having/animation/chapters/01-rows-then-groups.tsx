'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: info = an order from 2025, danger = removed, accent = a group's count, success = kept.
const QUERY = `SELECT customer, COUNT(*) AS orders_2025
FROM orders
WHERE order_date >= '2025-01-01'
  AND order_date < '2026-01-01'
GROUP BY customer
HAVING COUNT(*) > 5
ORDER BY customer;`;
const WRONG = `SELECT customer, COUNT(*) AS orders_2025
FROM orders
WHERE COUNT(*) > 5
GROUP BY customer;`;

const PEOPLE = ['Ana', 'Ben', 'Cara'] as const;
/** The stored orders in a mixed order: customer and year of the order date. */
const PILE = (
  [
    ['Ben', 2024],
    ['Ana', 2025],
    ['Cara', 2025],
    ['Ben', 2025],
    ['Ana', 2025],
    ['Ben', 2024],
    ['Ana', 2025],
    ['Ben', 2025],
    ['Ben', 2025],
    ['Ana', 2025],
    ['Cara', 2025],
    ['Ana', 2025],
    ['Ben', 2025],
    ['Ana', 2025],
    ['Ben', 2025],
  ] as const
).map(([who, year], i) => ({ id: i, who, year }));
const LANE_Y = [400, 500, 600] as const;
const CHIPS = PILE.map((o) => {
  const nth = PILE.filter((p) => p.who === o.who && p.year === 2025 && p.id < o.id).length;
  const pile: Point = [90 + (o.id % 8) * 116, 420 + Math.floor(o.id / 8) * 100];
  const lane: Point = [185 + nth * 88, LANE_Y[PEOPLE.indexOf(o.who)]!];
  return { ...o, pile, lane };
});
const COUNTS = [6, 5, 2] as const;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const grouped = c.at(3);
  const gone = (who: string) => c.at(5) && s !== 6 && who !== 'Ana';

  return (
    <>
      <SceneTitle>WHERE filters rows, HAVING filters groups</SceneTitle>
      <CodeBlock x={40} y={86} w={640} lineH={31} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [3, 4], 3: [5], 4: [1], 5: [6], 7: [] })} show={s !== 6} />
      <CodeBlock x={40} y={86} w={640} lineH={31} lang="sql" code={WRONG} focus highlight={[3]} highlightTone="danger" show={s === 6} />

      <Label x={40} y={362} anchor="start" size="sm" mono tone="muted" show={s <= 2}>
        orders (one box = one order)
      </Label>
      {CHIPS.map((o) => {
        const tone: Tone = o.year === 2024 && c.at(1) ? 'danger' : c.at(1) ? 'info' : 'ink';
        const p = grouped ? o.lane : o.pile;
        return (
          <Box
            key={o.id}
            x={p[0]}
            y={p[1]}
            w={78}
            h={66}
            label={o.who}
            sub={String(o.year)}
            labelSize="sm"
            tone={tone}
            fill={c.at(1) ? 'soft' : 'surface'}
            show={o.year === 2025 || s <= 1}
            opacity={gone(o.who) ? 0.25 : 1}
            delay={s === 3 ? 0.2 + o.id * 0.06 : 0}
          />
        );
      })}

      <Label x={40} y={610} anchor="start" weight={650} tone="accent" wrap={900} show={s === 0}>
        Goal: customers with more than 5 orders in 2025
      </Label>
      <Label x={40} y={610} anchor="start" weight={650} tone="danger" wrap={900} show={s === 1} delay={0.5}>
        Two of Ben's orders are from 2024: not in the year
      </Label>
      <Label x={40} y={610} anchor="start" weight={650} tone="info" wrap={900} show={s === 2}>
        13 orders left, still single rows
      </Label>

      {PEOPLE.map((p, i) => (
        <Label key={p} x={40} y={LANE_Y[i]!} anchor="start" weight={700} show={grouped} opacity={gone(p) ? 0.35 : 1}>
          {p}
        </Label>
      ))}
      {COUNTS.map((n, i) => (
        <Box key={i} x={750} y={LANE_Y[i]!} w={70} h={60} label={String(n)} mono tone={c.at(5) && s !== 6 ? (n > 5 ? 'success' : 'danger') : 'accent'} fill="soft" tag={i === 0 ? 'COUNT(*)' : undefined} show={c.at(4)} delay={s === 4 ? 0.4 + i * 0.5 : 0} opacity={gone(PEOPLE[i]!) ? 0.5 : 1} />
      ))}
      {COUNTS.map((n, i) => (
        <Label key={`v${i}`} x={805} y={LANE_Y[i]!} anchor="start" size="sm" weight={650} tone={n > 5 ? 'success' : 'danger'} show={s === 5} delay={0.5 + i * 0.5}>
          {n > 5 ? '> 5: stays' : 'not > 5: out'}
        </Label>
      ))}

      <Label x={40} y={270} anchor="start" size="sm" weight={650} tone="danger" wrap={800} show={s === 6} delay={0.6}>
        ERROR: aggregate functions are not allowed in WHERE
      </Label>
      <Table label="result" columns={['customer', 'orders_2025']} rows={[['Ana', 6]]} x={700} y={150} rowH={50} colW={[125, 155]} highlightRows={{ 0: 'success' }} show={s === 7} delay={0.5} />
    </>
  );
}

export default defineChapter({
  title: 'Find customers with more than 5 orders in a year',
  steps: [
    { caption: 'Fifteen orders from three customers. Who placed **more than 5 orders in 2025**? There are two conditions here: one about a date, one about a count.' },
    { caption: 'The date belongs to a **single row**, so it goes in `WHERE`. Each order is checked by itself. Two of Ben\'s orders are from 2024.' },
    { caption: 'Those two rows are removed. Nothing has been counted yet: we still have single rows.' },
    { caption: '`GROUP BY customer` gathers the remaining rows into one group per customer.' },
    { caption: 'Now a count exists. `COUNT(*)` gives 6 for Ana, 5 for Ben and 2 for Cara.' },
    {
      caption: '`HAVING` checks each **whole group**. Ana stays. Ben has exactly 5, which is not more than 5, so Ben\'s group is dropped. Cara\'s goes too.',
      duration: 10000,
      checkpoint: {
        prompt: 'Ben has 5 orders in 2025 and 2 in 2024. Does Ben pass `HAVING COUNT(*) > 5`?',
        options: ['Yes, 7 is more than 5', 'No, only 5 rows are left to count'],
        answer: 1,
        explanation: 'WHERE removed the 2024 rows before the groups were made, so the count is 5.',
      },
    },
    { caption: 'Can the count go in `WHERE`? No. `WHERE` runs **before** the groups are made, so there is no count to test yet, and the database reports an error.', duration: 9500 },
    { caption: 'Only Ana is left, with 6 orders. Say it as: *WHERE filters rows before grouping, HAVING filters groups after counting*.', duration: 8000 },
  ],
  Scene,
});
