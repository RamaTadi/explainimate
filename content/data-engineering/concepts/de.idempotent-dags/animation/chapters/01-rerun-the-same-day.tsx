'use client';
import { Arrow, Box, CodeBlock, Counter, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   a day partition of the sales table info · the run being (re)run accent
 *   wrong or duplicated data danger · correct, stable data success
 *   the clock (CURRENT_DATE) warning
 * Row counts are illustrative.
 */

const BAD = `INSERT INTO sales
SELECT * FROM raw_orders
WHERE order_date = CURRENT_DATE - 1;`;

const PARAM = `INSERT INTO sales
SELECT * FROM raw_orders
WHERE order_date = '{{ ds }}';`;

const GOOD = `BEGIN;
DELETE FROM sales
WHERE order_date = '{{ ds }}';
INSERT INTO sales
SELECT * FROM raw_orders
WHERE order_date = '{{ ds }}';
COMMIT;`;

const PX = 790;
const PW = 300;
const DAYS = [17, 18, 19, 20];
const py = (i: number) => 220 + i * 95;

/** rows per day partition at each step (illustrative) */
function rows(s: number): Record<number, number> {
  if (s === 0) return { 17: 110, 18: 120 };
  if (s === 1 || s === 2) return { 17: 110, 18: 120, 19: 102, 20: 190 };
  if (s === 3) return { 17: 110, 18: 238, 19: 102, 20: 95 };
  return { 17: 110, 18: 118, 19: 102, 20: 95 };
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 6;
  const code = s <= 2 ? BAD : s === 3 ? PARAM : GOOD;
  const r = rows(s);

  const toneOf = (d: number): Tone => {
    if ((s === 1 || s === 2) && d === 20) return 'danger';
    if ((s === 1 || s === 2) && d === 18) return 'warning';
    if (s === 3 && d === 18) return 'danger';
    if (s >= 4 && d === 18) return 'success';
    return 'info';
  };
  const runLabel = s === 0 ? 'run for 18 Dec · started 19 Dec' : s === 6 ? 'backfill: one run per day' : s === 5 ? 'rerun of 18 Dec · 2nd, 3rd time…' : 'rerun of 18 Dec · started 21 Dec';

  return (
    <>
      <SceneTitle sub="rerun a day any number of times, get the same table">Idempotent DAG runs</SceneTitle>

      <CodeBlock x={40} y={150} w={560} lineH={36} size="xs" code={code} highlight={c.pick({ 0: [], 2: [1, 3], 3: [3], 4: [1, 2, 3, 7], 5: [], 6: [] })} highlightTone={s === 2 ? 'danger' : 'accent'} show={main} />

      <Box x={320} y={s <= 2 ? 360 : s === 3 ? 360 : 500} w={480} h={64} label={runLabel} sub={s === 6 ? 'any order, in parallel' : 'logical date 18 Dec'} labelSize="sm" tone="accent" fill="soft" show={main} />

      {/* the sales table, one partition per day */}
      <Label x={PX} y={160} size="xs" tone="muted" show={main}>sales, one partition per day</Label>
      {DAYS.map((d, i) => (
        <Box key={d} x={PX} y={py(i)} w={PW} h={76} tone={toneOf(d)} fill="soft" glow={(s === 5 && d === 18) || ((s === 1 || s === 3) && toneOf(d) === 'danger')} glowTone={s === 5 ? 'success' : 'danger'} show={main && r[d] !== undefined} />
      ))}
      {DAYS.map((d, i) => (
        <Label key={`l${d}`} x={PX} y={py(i) - 16} size="xs" mono show={main && r[d] !== undefined}>{`order_date = ${d} Dec`}</Label>
      ))}
      {DAYS.map((d, i) => (
        <Counter key={`n${d}`} x={PX} y={py(i) + 16} value={r[d] ?? 0} size="sm" tone={toneOf(d)} format={(v) => `${Math.round(v)} rows`} show={main && r[d] !== undefined} />
      ))}

      {/* where the run wrote */}
      <Arrow from={[560, 360]} to={[PX - PW / 2, py(1)]} trim={[2, 8]} tone="success" show={s === 0} delay={0.6} />
      <Arrow from={[560, 360]} to={[PX - PW / 2, py(3)]} trim={[2, 8]} tone="danger" show={s === 1} delay={0.6} />
      <Arrow from={[560, 360]} to={[PX - PW / 2, py(1)]} trim={[2, 8]} tone="danger" show={s === 3} delay={0.6} />
      <Arrow from={[560, 500]} to={[PX - PW / 2, py(1)]} trim={[2, 8]} tone="success" show={s === 4 || s === 5} delay={0.6} />
      {s === 6 && DAYS.map((d, i) => <Arrow key={`b${d}`} from={[560, 500]} to={[PX - PW / 2, py(i)]} trim={[2, 8]} tone="success" delay={0.3 + i * 0.3} />)}

      <Label x={320} y={470} size="sm" tone="danger" wrap={540} show={s === 1} delay={1.2}>
        CURRENT_DATE - 1 = 20 Dec: wrong day, appended twice
      </Label>
      <Label x={320} y={450} size="sm" tone="warning" wrap={560} show={s === 2}>
        bug 1: reads the clock, not the run's date
      </Label>
      <Label x={320} y={530} size="sm" tone="danger" wrap={560} show={s === 2} delay={0.6}>
        bug 2: INSERT appends instead of replacing
      </Label>
      <Label x={320} y={470} size="sm" tone="danger" wrap={540} show={s === 3} delay={1.2}>
        right day now, but 120 old + 118 new rows = 238
      </Label>
      <Label x={320} y={620} size="sm" tone="success" wrap={540} show={s === 4} delay={1}>
        the day is replaced in one transaction: 118 rows
      </Label>
      <Label x={320} y={620} size="sm" tone="success" wrap={540} show={s === 5} delay={0.4}>
        rerun again, and again: still 118
      </Label>

      <Box x={500} y={430} w={880} h={230} tone="accent" fill="soft" show={s === 7}>
        <Label y={-72} size="sm">1. parameterise by the logical date ({'{{ ds }}'})</Label>
        <Label y={-36} size="sm" tone="muted">a rerun of 18 Dec always reads 18 Dec</Label>
        <Label y={6} size="sm">2. replace the slice the run owns</Label>
        <Label y={42} size="sm" tone="muted">delete + insert in a transaction, or overwrite</Label>
        <Label y={84} size="sm" tone="accent">retries, reruns and backfills become safe</Label>
      </Box>
    </>
  );
}

export default defineChapter({
  title: 'Rerun the same day',
  steps: [
    { caption: 'A daily task loads yesterday\'s orders with `CURRENT_DATE - 1`. The run for 18 Dec starts just after midnight on 19 Dec, so "yesterday" is 18 Dec, and the 18 Dec partition gets its rows. (Row counts are illustrative.)', duration: 12000 },
    {
      caption: 'On 21 Dec upstream fixes 18 Dec\'s data, so you rerun the 18 Dec run. `CURRENT_DATE - 1` is now 20 Dec: it loads 20 Dec again and appends, doubling 20 Dec to 190 rows. 18 Dec stays wrong.',
      duration: 13000,
      checkpoint: {
        prompt: 'On 21 Dec you rerun the 18 Dec DAG run. The query uses `CURRENT_DATE - 1` and `INSERT`. What happens?',
        options: ['18 Dec is reloaded correctly', '20 Dec is loaded again and duplicated; 18 Dec is not fixed', 'Nothing: the rows already exist'],
        answer: 1,
        explanation: 'The query reads the clock, so "yesterday" is 20 Dec on 21 Dec, and INSERT appends rows that are already there.',
      },
    },
    { caption: 'Two bugs. The task reads the **clock** instead of the day the run is for, and it **appends** instead of replacing. Either one alone breaks reruns.', duration: 9500 },
    { caption: 'Fix 1, rewinding the table first: use the run\'s **logical date**, the template `{{ ds }}`. The rerun now reads 18 Dec whenever it runs. But INSERT still appends: 120 old rows plus 118 corrected rows gives 238.', duration: 13000 },
    { caption: 'Fix 2: the run owns one day, so it **replaces** that day. DELETE the day, INSERT it again, inside one **transaction**, a group of statements that takes effect all at once, so no reader sees the day half-written. 18 Dec now holds the 118 corrected rows.', duration: 14000 },
    { caption: 'Rerun it again, and again: 18 Dec still holds 118 rows. That is **idempotent**: running it many times gives the same result as running it once. In a data lake, overwriting the day\'s partition does the same.', duration: 11500 },
    { caption: 'The payoff: a **backfill** of many days is just many independent runs, each writing only its own day. They can go in any order or in parallel, and a retry can never duplicate data.', duration: 11000 },
    { caption: 'The interview answer: each run owns one slice chosen by its logical date, never the clock, and overwrites that slice instead of appending. Keep the logic deterministic. Then retries, reruns and backfills are safe.', duration: 11000 },
  ],
  Scene,
});
