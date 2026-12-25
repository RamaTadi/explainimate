'use client';
import { Cells, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

// user 1 logged in on these January days
const LOGINS = [1, 2, 3, 5, 6, 9];
const GRP: Record<number, string> = { 1: 'Dec 31', 2: 'Dec 31', 3: 'Dec 31', 5: 'Jan 1', 6: 'Jan 1', 9: 'Jan 3' };
const ISLAND_TONE: Record<string, Tone> = { 'Dec 31': 'accent', 'Jan 1': 'info', 'Jan 3': 'success' };
const GAP: Record<number, number | null> = { 1: null, 2: 1, 3: 1, 5: 2, 6: 1, 9: 3 };

const Q_LAG = `SELECT login_day,
  login_day - LAG(login_day)
    OVER (ORDER BY login_day)
    AS gap
FROM logins;`;
const Q_RN = `SELECT login_day,
  ROW_NUMBER() OVER (
    ORDER BY login_day) AS rn
FROM logins;`;
const Q_GRP = `SELECT login_day,
  login_day - ROW_NUMBER()
    OVER (ORDER BY login_day)::int
    AS grp
FROM logins;`;
const Q_GROUP = `-- numbered = the query above
SELECT MIN(login_day) AS start,
       COUNT(*) AS days
FROM numbered
GROUP BY grp
ORDER BY days DESC;`;
const Q_REAL = `login_day - ROW_NUMBER() OVER (
  PARTITION BY user_id
  ORDER BY login_day)::int AS grp
-- and GROUP BY user_id, grp`;

const SX = 170;
const SY = 200;
const TX = 600;
const TY = 310;
const RH = 42;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const code = c.pick<string>({ 0: Q_LAG, 2: Q_RN, 3: Q_GRP, 5: Q_GROUP, 6: Q_REAL });
  const highlight = c.pick<number[]>({ 0: [], 1: [2, 3], 2: [2, 3], 3: [2, 3, 4], 4: [2, 3, 4], 5: [5], 6: [2], 7: [] });

  const strip = Array.from({ length: 9 }, (_, i) => `${i + 1}`);
  const stripTint: Record<number, Tone> = {};
  LOGINS.forEach((d) => {
    stripTint[d - 1] = c.during(4, 5) ? (ISLAND_TONE[GRP[d] ?? ''] ?? 'accent') : 'accent';
  });
  if (s === 1) {
    stripTint[3] = 'danger';
    stripTint[6] = 'danger';
    stripTint[7] = 'danger';
  }
  const stripDim = Array.from({ length: 9 }, (_, i) => i).filter((i) => !LOGINS.includes(i + 1) && s !== 1);

  let columns: string[] = ['login_day'];
  let rows: (string | number | null)[][] = LOGINS.map((d) => [`Jan ${d}`]);
  let colW: number[] = [140];
  const tint: Record<number, Tone> = {};
  const cols: Record<number, Tone> = {};
  if (s === 1) {
    columns = ['login_day', 'gap'];
    rows = LOGINS.map((d) => [`Jan ${d}`, GAP[d] ?? null]);
    colW = [140, 90];
    LOGINS.forEach((d, i) => ((GAP[d] ?? 0) > 1 ? (tint[i] = 'danger') : null));
  } else if (s === 2) {
    columns = ['login_day', 'rn'];
    rows = LOGINS.map((d, i) => [`Jan ${d}`, i + 1]);
    colW = [140, 70];
    cols[1] = 'accent';
  } else if (c.during(3, 4)) {
    columns = ['login_day', 'rn', 'day - rn'];
    rows = LOGINS.map((d, i) => [`Jan ${d}`, i + 1, GRP[d] ?? '']);
    colW = [140, 70, 140];
    if (s === 3) cols[2] = 'accent';
    if (s === 4) LOGINS.forEach((d, i) => (tint[i] = ISLAND_TONE[GRP[d] ?? ''] ?? 'accent'));
  }
  const tableShown = c.during(0, 4);

  return (
    <>
      <SceneTitle sub="day minus row number stays constant inside a streak">Gaps and islands</SceneTitle>

      <Cells values={strip} x={SX} y={SY} cell={64} gap={10} indices={false} highlight={stripTint} dim={stripDim} label="January: days user 1 logged in" show={s !== 7} />

      <CodeBlock x={20} y={300} w={565} lineH={32} lang="sql" code={code} highlight={highlight} focus={highlight.length > 0} show={c.during(1, 6)} />

      <Table columns={columns} rows={rows} rowKeys={LOGINS} x={TX} y={TY} rowH={RH} colW={colW} label="logins (user 1)" highlightRows={tint} highlightCols={cols} show={tableShown} />

      <Label x={20} y={420} anchor="start" size="sm" tone="muted" wrap={520} show={s === 0}>
        island = a run of consecutive days; gap = a missed day. Longest streak?
      </Label>
      <Label x={20} y={530} anchor="start" size="sm" tone="danger" weight={650} wrap={520} show={s === 1}>
        gap &gt; 1 marks where a streak breaks: before Jan 5 and Jan 9
      </Label>
      <Label x={20} y={500} anchor="start" size="sm" tone="accent" weight={650} wrap={520} show={s === 2}>
        login number 1, 2, 3, ... in date order, ignoring the calendar
      </Label>
      <Label x={20} y={530} anchor="start" size="sm" tone="ink" wrap={520} show={s === 3}>
        inside a streak, date and rn both go up by 1, so their difference stays put
      </Label>
      <Label x={20} y={540} anchor="start" size="sm" tone="accent" weight={650} wrap={520} show={s === 4}>
        same difference = same island. The value is meaningless as a date; it is just a label.
      </Label>

      <Table
        columns={['start', 'days']}
        rows={[
          ['Jan 1', 3],
          ['Jan 5', 2],
          ['Jan 9', 1],
        ]}
        rowKeys={['a', 'b', 'c']}
        x={TX + 40}
        y={TY}
        rowH={RH}
        colW={[140, 90]}
        label="result (temporary)"
        highlightRows={{ 0: 'accent', 1: 'info', 2: 'success' }}
        stagger={0.2}
        show={s === 5}
      />
      <Label x={TX + 40} y={TY + RH * 4 + 40} anchor="start" size="sm" tone="accent" weight={650} wrap={340} show={s === 5}>
        longest streak: 3 days (Jan 1 to Jan 3)
      </Label>

      <Label x={600} y={330} anchor="start" size="sm" tone="ink" wrap={380} show={s === 6}>
        many users: number each user separately with PARTITION BY
      </Label>
      <Label x={600} y={430} anchor="start" size="sm" tone="warning" weight={650} wrap={380} show={s === 6}>
        two logins on one day? Use distinct days first, or rn rises without the date and breaks the streak
      </Label>

      <Label x={500} y={430} size="md" tone="accent" weight={650} wrap={860} show={s === 7}>
        Value minus ROW_NUMBER() is constant inside each run: GROUP BY it to get every island&apos;s start and length.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Day minus row number marks each streak',
  steps: [
    { caption: 'User 1 logged in on January 1, 2, 3, 5, 6 and 9. Runs of consecutive days are **islands**; missed days are **gaps**. The question: how long is each streak, and which is the longest?', duration: 8500 },
    { caption: '`LAG` gives the distance to the previous login. A distance above 1 is a **gap**: the streak breaks before Jan 5 and before Jan 9. That finds the breaks, but not yet a label for each island.', duration: 9000 },
    { caption: '`ROW_NUMBER()` numbers the login days 1, 2, 3, ... in date order. It counts logins, not calendar days, so it never skips.' },
    {
      caption: 'Now subtract: **day minus row number**. Jan 1 − 1, Jan 2 − 2 and Jan 3 − 3 all give Dec 31. Inside a streak both rise by one, so the difference stays the same.',
      duration: 9000,
      checkpoint: {
        prompt: 'Jan 5 is login number 4. What is Jan 5 minus 4 days?',
        options: ['Dec 31', 'Jan 1', 'Jan 4'],
        answer: 1,
        explanation: 'Jan 5 minus 4 days is Jan 1. It differs from the first streak\'s Dec 31 because the date jumped by 2 while the row number rose by 1.',
      },
    },
    { caption: 'After a gap the date jumps further than the row number, so the difference changes. Each island gets **its own constant**: Dec 31, Jan 1, Jan 3. It is not a real date, just a label.', duration: 8500 },
    { caption: '`GROUP BY` the label gives each island\'s start and length: 3 days, 2 days, 1 day. The **longest streak is 3**, from Jan 1 to Jan 3.', duration: 7500 },
    { caption: 'For real data: add `PARTITION BY user_id` so each user is numbered separately, and reduce to **distinct days** first, because a second login on the same day would break the streak.', duration: 8500 },
    { caption: 'The interview line: subtract **ROW_NUMBER** from the ordered value; the difference is constant inside each run, so grouping by it gives every island\'s start, end and length.' },
  ],
  Scene,
});
