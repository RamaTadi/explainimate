'use client';
import { CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

type Row = { m: string; rev: number; prev: number | null; ly: number | null; pct: string | null };
const ROWS: Row[] = [
  { m: '2025-01', rev: 100, prev: null, ly: null, pct: null },
  { m: '2025-02', rev: 120, prev: 100, ly: null, pct: null },
  { m: '2025-03', rev: 90, prev: 120, ly: null, pct: null },
  { m: '2026-01', rev: 130, prev: 90, ly: 100, pct: '30.0' },
  { m: '2026-02', rev: 150, prev: 130, ly: 120, pct: '25.0' },
  { m: '2026-03', rev: 135, prev: 150, ly: 90, pct: '50.0' },
];
const BY_MONTH = ['2025-01', '2026-01', '2025-02', '2026-02', '2025-03', '2026-03'].map((m) => ROWS.find((r) => r.m === m)!);
const PART_TONE: Record<string, Tone> = { '01': 'accent', '02': 'info', '03': 'success' };

const Q_MOM = `SELECT month, revenue,
  LAG(revenue) OVER (
    ORDER BY month) AS prev
FROM monthly_sales;`;
const Q_YOY = `SELECT month, revenue,
  LAG(revenue) OVER (
    PARTITION BY
      EXTRACT(MONTH FROM month)
    ORDER BY month)
    AS last_year
FROM monthly_sales;`;
const Q_PCT = `ROUND(
  100.0 * (revenue - last_year)
    / NULLIF(last_year, 0),
  1) AS yoy_pct`;
const Q_COHORT = `WITH firsts AS (
  SELECT customer_id,
    MIN(DATE_TRUNC('month',
                   ordered_on)) AS cohort
  FROM orders
  GROUP BY customer_id)
-- then: months since cohort per order,
-- distinct customers / cohort size`;

const TX = 545;
const TY = 170;
const RH = 44;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const code = c.pick<string>({ 0: Q_MOM, 3: Q_YOY, 4: Q_PCT, 6: Q_COHORT });
  const highlight = c.pick<number[]>({ 0: [], 1: [2, 3], 2: [2, 3], 3: [3, 4], 4: [2, 3], 5: [2], 6: [3, 4], 7: [], 8: [] });

  const grouped = c.during(3, 5);
  const base = grouped ? BY_MONTH : ROWS;
  let columns = ['month', 'revenue'];
  let rows: (string | number | null)[][] = base.map((r) => [r.m, r.rev]);
  let colW = [120, 110];
  if (c.during(1, 2)) {
    columns = ['month', 'revenue', 'prev'];
    rows = base.map((r) => [r.m, r.rev, r.prev]);
    colW = [120, 110, 90];
  } else if (s === 3) {
    columns = ['month', 'revenue', 'last_year'];
    rows = base.map((r) => [r.m, r.rev, r.ly]);
    colW = [120, 110, 120];
  } else if (c.during(4, 5)) {
    columns = ['month', 'revenue', 'last_year', 'yoy_pct'];
    rows = base.map((r) => [r.m, r.rev, r.ly, r.pct]);
    colW = [120, 100, 120, 100];
  }
  const tint: Record<number, Tone> = {};
  const cols: Record<number, Tone> = {};
  if (s === 1) cols[2] = 'accent';
  if (s === 2) tint[3] = 'danger';
  if (grouped) base.forEach((r, i) => (tint[i] = PART_TONE[r.m.slice(5)] ?? 'accent'));
  if (s === 4) cols[3] = 'accent';
  const salesShown = s <= 5;

  return (
    <>
      <SceneTitle sub="LAG compares each period with an earlier one; cohorts track who comes back">Growth and retention</SceneTitle>

      <CodeBlock x={20} y={130} w={s >= 6 ? 640 : 520} lineH={32} lang="sql" code={code} highlight={highlight} focus={highlight.length > 0} show={c.during(1, 7)} />

      <Table columns={columns} rows={rows} rowKeys={base.map((r) => r.m)} x={TX} y={TY} rowH={RH} colW={colW} label="monthly_sales (stored table)" highlightRows={tint} highlightCols={cols} show={salesShown} />

      <Label x={40} y={300} anchor="start" size="sm" tone="muted" wrap={480} show={s === 0}>
        how fast are we growing? compared with last month, and with the same month last year
      </Label>
      <Label x={20} y={330} anchor="start" size="sm" tone="accent" weight={650} wrap={520} show={s === 1}>
        prev = the revenue of the previous row in month order
      </Label>
      <Label x={20} y={330} anchor="start" size="sm" tone="danger" weight={650} wrap={520} show={s === 2}>
        2026-01 is compared with 2025-03: April to December are missing, and LAG reads the previous ROW
      </Label>
      <Label x={20} y={420} anchor="start" size="sm" tone="danger" wrap={520} show={s === 2}>
        check months are consecutive, or fill the gaps with a date spine first
      </Label>
      <Label x={20} y={420} anchor="start" size="sm" tone="ink" wrap={520} show={s === 3}>
        one partition per calendar month: the previous row is the same month last year
      </Label>
      <Label x={20} y={330} anchor="start" size="sm" tone="accent" weight={650} wrap={520} show={s === 4}>
        (135 − 90) / 90 = 0.5, so March grew 50.0%
      </Label>
      <Label x={20} y={330} anchor="start" size="sm" tone="danger" weight={650} wrap={520} show={s === 5}>
        with integer columns, (135 − 90) / 90 = 0: integer division drops the fraction
      </Label>
      <Label x={20} y={460} anchor="start" size="sm" tone="success" weight={650} wrap={520} show={s === 5}>
        multiply by 100.0 first; NULLIF(last_year, 0) avoids dividing by zero
      </Label>

      <Table
        columns={['cohort', 'size', 'month 0', 'month 1', 'month 2']}
        rows={[
          ['Jan 2026', 3, '100%', '33%', '33%'],
          ['Feb 2026', 2, '100%', '50%', null],
        ]}
        x={40}
        y={480}
        rowH={50}
        colW={[150, 90, 130, 130, 130]}
        label="retention by cohort (illustrative shop data)"
        highlightRows={s === 6 ? { 0: 'accent' } : {}}
        highlightCols={s === 7 ? { 3: 'accent' } : {}}
        show={c.during(6, 7)}
      />
      <Label x={720} y={260} anchor="start" size="sm" tone="ink" wrap={270} show={s === 6}>
        cohort = customers whose first order was in that month
      </Label>
      <Label x={720} y={380} anchor="start" size="sm" tone="muted" wrap={270} show={s === 6}>
        Jan: 3 started, 1 ordered again a month later
      </Label>
      <Label x={720} y={300} anchor="start" size="sm" tone="accent" weight={650} wrap={270} show={s === 7}>
        down a column: cohorts at the same age. Feb keeps 50% vs Jan 33%.
      </Label>

      <Label x={500} y={430} size="md" tone="accent" weight={650} wrap={860} show={s === 8}>
        LAG for the earlier period (partition by calendar month for YoY), 100.0 * (new − old) / old; cohorts by first month for retention.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Compare each period with an earlier one',
  steps: [
    { caption: 'Monthly revenue for two years (the months between are not in the table). Growth questions compare each month with **an earlier one**: last month, or the same month last year.' },
    { caption: '**Month over month**: `LAG(revenue) OVER (ORDER BY month)` reads the previous row\'s revenue. February 2025 sees 100, March sees 120.' },
    { caption: 'The trap: LAG reads the previous **row**, not the previous month. With April to December missing, January 2026 is compared with March 2025, and nothing warns you.', duration: 8500 },
    { caption: '**Year over year** compares with the same month last year, which removes seasonal swings. `PARTITION BY` the calendar month puts both Januaries together, so the previous row is last year\'s January.', duration: 9000 },
    {
      caption: 'Growth percent is `100.0 * (new − old) / old`. January grew 30%, February 25%, March 50%. The first year has nothing to compare with, so its growth is NULL.',
      duration: 8500,
      checkpoint: {
        prompt: 'March 2026 is 135 and March 2025 was 90. What is the year-over-year growth?',
        options: ['33.3%', '45%', '50%'],
        answer: 2,
        explanation: '(135 − 90) / 90 = 45 / 90 = 0.5, which is 50%. Dividing by the new value (giving 33.3%) is a common slip.',
      },
    },
    { caption: 'Second trap: with integer columns, `/` drops the fraction, so 45 / 90 is 0. Multiplying by `100.0` first keeps decimals, and `NULLIF(old, 0)` avoids dividing by zero.', duration: 8000 },
    { caption: '**Retention** asks who comes back. A **cohort** is the customers whose first order was in the same month. Each row is a cohort; each column is months since that start; each cell is the share still ordering.', duration: 9500 },
    { caption: 'Reading **down a column** compares cohorts at the same age: one month in, the February cohort kept 50% and January only 33%. Newer customers are sticking around better.', duration: 8000 },
    { caption: 'The interview line: compare periods with **LAG** (partition by calendar month for year over year), compute `100.0 * (new − old) / old`, check for missing periods, and build retention as a **cohort grid**.' },
  ],
  Scene,
});
