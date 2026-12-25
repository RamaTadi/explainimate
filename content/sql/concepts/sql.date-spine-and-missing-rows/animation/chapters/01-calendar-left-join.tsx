'use client';
import { Arrow, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const DAYS = ['2026-01-05', '2026-01-06', '2026-01-07', '2026-01-08'];
const ORDER: Record<string, [number, string]> = { '2026-01-05': [101, '30.00'], '2026-01-07': [102, '12.50'] };

const Q_GROUP = `SELECT ordered_on, SUM(amount)
FROM orders
WHERE ordered_on BETWEEN
  '2026-01-05' AND '2026-01-08'
GROUP BY ordered_on;`;
const Q_DAYS = `WITH days AS (
  SELECT generate_series(
    DATE '2026-01-05',
    DATE '2026-01-08',
    INTERVAL '1 day')::date AS day)`;
const Q_JOIN = `SELECT d.day, o.id, o.amount
FROM days AS d
LEFT JOIN orders AS o
  ON o.ordered_on = d.day;`;
const Q_SUM = `SELECT d.day,
  COALESCE(SUM(o.amount), 0) AS sales,
  COUNT(o.id) AS orders
FROM days AS d
LEFT JOIN orders AS o
  ON o.ordered_on = d.day
GROUP BY d.day;`;
const Q_COUNT = `SELECT d.day,
  COUNT(*),
  COUNT(o.id)
FROM days AS d
LEFT JOIN orders AS o
  ON o.ordered_on = d.day
GROUP BY d.day;`;

const LX = 20;
const LY = 450;
const RH = 44;
const OX = 640;
const OY = 160;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const code = c.pick<string>({ 0: Q_GROUP, 2: Q_DAYS, 3: Q_JOIN, 4: Q_SUM, 5: Q_COUNT, 6: Q_SUM });
  const highlight = c.pick<number[]>({ 0: [], 1: [5], 2: [2, 3, 4, 5], 3: [3, 4], 4: [2, 3], 5: [2, 3], 6: [], 7: [] });

  let columns: string[] = ['ordered_on', 'sum'];
  let keys: string[] = ['2026-01-05', '2026-01-07'];
  let rows: (string | number | null)[][] = [
    ['2026-01-05', '30.00'],
    ['2026-01-07', '12.50'],
  ];
  let label = 'result (temporary)';
  let colW: number[] = [180, 110];
  const tint: Record<number, Tone> = {};
  const cols: Record<number, Tone> = {};
  if (c.at(2)) {
    keys = DAYS;
    if (s === 2) {
      columns = ['day'];
      rows = DAYS.map((d) => [d]);
      label = 'days (generated, not stored)';
      colW = [180];
      DAYS.forEach((_, i) => (tint[i] = 'accent'));
    } else if (s === 3) {
      columns = ['day', 'o.id', 'o.amount'];
      rows = DAYS.map((d) => [d, ORDER[d]?.[0] ?? null, ORDER[d]?.[1] ?? null]);
      label = 'after the LEFT JOIN';
      colW = [180, 100, 130];
      DAYS.forEach((d, i) => (tint[i] = ORDER[d] ? 'success' : 'warning'));
    } else if (s === 5) {
      columns = ['day', 'COUNT(*)', 'COUNT(o.id)'];
      rows = DAYS.map((d) => [d, 1, ORDER[d] ? 1 : 0]);
      label = 'result (temporary)';
      colW = [180, 130, 150];
      cols[1] = 'danger';
      cols[2] = 'success';
    } else {
      columns = ['day', 'sales', 'orders'];
      rows = DAYS.map((d) => [d, ORDER[d]?.[1] ?? '0', ORDER[d] ? 1 : 0]);
      label = 'result (temporary)';
      colW = [180, 110, 110];
      DAYS.forEach((d, i) => (tint[i] = ORDER[d] ? 'success' : 'accent'));
    }
  }
  const leftShown = c.during(1, 6);

  return (
    <>
      <SceneTitle sub="generate every day, then LEFT JOIN the sales to it">Show 0 for empty days</SceneTitle>

      <CodeBlock x={20} y={130} w={600} lineH={34} lang="sql" code={code} highlight={highlight} focus={highlight.length > 0} show={c.during(1, 6)} />

      <Table
        columns={['id', 'amount', 'ordered_on']}
        rows={[
          [101, '30.00', '2026-01-05'],
          [102, '12.50', '2026-01-07'],
        ]}
        x={OX}
        y={OY}
        rowH={RH}
        colW={[70, 100, 170]}
        label="orders (stored table)"
        highlightRows={s === 3 ? { 0: 'success', 1: 'success' } : {}}
        show={s <= 6}
      />
      <Label x={OX} y={OY + RH * 3 + 40} anchor="start" size="sm" tone="muted" wrap={340} show={s === 0}>
        goal: sales for every day from 5 to 8 January
      </Label>

      <Table columns={columns} rows={rows} rowKeys={keys} x={LX} y={LY} rowH={RH} colW={colW} label={label} highlightRows={tint} highlightCols={cols} show={leftShown} />

      <Label x={OX} y={LY + 30} anchor="start" size="sm" tone="danger" weight={650} wrap={340} show={s === 1}>
        6 and 8 January have no order rows, so GROUP BY makes no group for them
      </Label>
      <Label x={OX} y={LY + 30} anchor="start" size="sm" tone="accent" weight={650} wrap={340} show={s === 2}>
        one row per day, whether or not anything was sold
      </Label>
      {[0, 1].map((i) => (
        <Arrow key={i} from={[OX - 4, OY + RH * (i + 1) + RH / 2]} to={[LX + 416, LY + RH * (i * 2 + 1) + RH / 2]} tone="success" bend={0.15} show={s === 3} delay={0.2 + i * 0.2} />
      ))}
      <Label x={OX + 40} y={LY + 150} anchor="start" size="sm" tone="warning" weight={650} wrap={300} show={s === 3}>
        no match: the day is kept, order columns are NULL
      </Label>
      <Label x={OX - 80} y={LY + 90} anchor="start" size="sm" tone="accent" weight={650} wrap={420} show={s === 4}>
        SUM of only NULLs is NULL; COALESCE turns it into 0
      </Label>
      <Label x={OX - 80} y={LY + 90} anchor="start" size="sm" tone="danger" weight={650} wrap={420} show={s === 5}>
        COUNT(*) counts the empty day's joined row: 1. COUNT(o.id) skips NULL: 0.
      </Label>
      <Label x={OX - 80} y={LY + 90} anchor="start" size="sm" tone="danger" weight={650} wrap={420} show={s === 6}>
        WHERE o.status = 'paid' would throw away the NULL rows: empty days vanish again. Put it in ON.
      </Label>

      <Label x={500} y={430} size="md" tone="accent" weight={650} wrap={860} show={s === 7}>
        Generate every day, LEFT JOIN the facts to it, then COALESCE(SUM(...), 0) and COUNT(column).
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A calendar on the left, sales on the right',
  steps: [
    { caption: 'The shop had orders on 5 and 7 January only. The report must show **every day from 5 to 8 January**, with 0 on days without sales.' },
    { caption: '`GROUP BY ordered_on` builds groups only from rows that exist. 6 and 8 January have no orders, so they get no group and **silently vanish** from the report.', duration: 7500 },
    { caption: 'Fix: first build a **date spine**, a list of every day. `generate_series` returns one row per day from start to end. The CTE names this list `days`.', duration: 7500 },
    { caption: '`LEFT JOIN` the orders onto the calendar. The calendar is on the left, so **every day is kept**. Days with orders get their order; 6 and 8 January get NULL order columns.', duration: 8500 },
    {
      caption: 'Group by day and add up. `COALESCE(SUM(o.amount), 0)` turns the empty days\' NULL into **0**. Four days in, four rows out.',
      duration: 7500,
      checkpoint: {
        prompt: 'After the LEFT JOIN and GROUP BY, what does the 6 January row show for sales?',
        options: ['The row is missing', 'NULL', '0'],
        answer: 2,
        explanation: 'The calendar keeps the day. SUM over only NULLs is NULL, and COALESCE replaces it with 0.',
      },
    },
    { caption: 'Trap one: `COUNT(*)` counts rows, and an empty day still has its one joined row, so it shows **1**. `COUNT(o.id)` skips NULLs and correctly shows 0.', duration: 8000 },
    { caption: 'Trap two: a filter on orders in `WHERE` deletes the NULL rows, and the empty days disappear again. Filters on the right-hand table go in the `ON` clause.', duration: 8000 },
    { caption: 'The interview line: GROUP BY cannot invent rows. Put a **complete list on the left** (every day, every product) and LEFT JOIN the facts to it, then turn NULLs into zeros.' },
  ],
  Scene,
});
