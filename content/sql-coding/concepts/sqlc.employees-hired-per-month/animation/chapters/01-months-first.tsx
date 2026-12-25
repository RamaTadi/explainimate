'use client';
import { CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

// Roles: info = a hire, accent = the list of months, success = a correct count, danger = a wrong match or a missing month.
const spine = (on: string) => `WITH months AS (
  SELECT generate_series(DATE '2026-01-01', DATE '2026-04-01',
    INTERVAL '1 month')::date AS month
)
SELECT m.month, COUNT(e.id) AS hires
FROM months m
LEFT JOIN employees e
  ON ${on}
GROUP BY m.month ORDER BY m.month;`;
const QUERY = spine("DATE_TRUNC('month', e.hired_on) = m.month");
const WRONG = spine('EXTRACT(MONTH FROM e.hired_on) = EXTRACT(MONTH FROM m.month)').replace('EXTRACT(MONTH FROM m.month)', '\n     EXTRACT(MONTH FROM m.month)').replace('= \n', '=\n');

const EMP = [
  ['Ana', '2026-01-05', '2026-01-01'],
  ['Ben', '2026-01-19', '2026-01-01'],
  ['Cara', '2026-03-02', '2026-03-01'],
  ['Dev', '2025-01-13', '2025-01-01'],
  ['Eli', '2026-03-23', '2026-03-01'],
  ['Fay', '2026-04-06', '2026-04-01'],
] as const;
const MONTHS = ['2026-01-01', '2026-02-01', '2026-03-01', '2026-04-01'];
const COUNTS = [2, 0, 2, 1];
/** Hire → [month row, slot in that row]. */
const LANDS: Record<string, [number, number]> = { Ana: [0, 0], Ben: [0, 1], Cara: [2, 0], Eli: [2, 1], Fay: [3, 0] };

const TY = 418;
const RH = 41;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const EX = 24;
const MX = 480;
const SLOT_X = (n: number) => MX + 275 + 42 + n * 78;
const COUNT_X = MX + 170 + 14;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const trap = s === 5;
  const final = s === 6;
  const eTint: Record<number, Tone> = {};
  if (s === 2) EMP.forEach((_, i) => (eTint[i] = 'info'));
  if (s === 3) EMP.forEach((e, i) => (eTint[i] = LANDS[e[0]] ? 'info' : 'danger'));
  if (trap) eTint[3] = 'danger';
  const mTint: Record<number, Tone> = s === 1 ? { 0: 'accent', 1: 'accent', 2: 'accent', 3: 'accent' } : s === 4 ? { 1: 'accent' } : trap ? { 0: 'danger' } : final ? { 0: 'success', 1: 'success', 2: 'success', 3: 'success' } : {};

  return (
    <>
      <SceneTitle>{trap ? 'The trap: comparing only the month number' : 'New hires per month, zeros included'}</SceneTitle>
      <CodeBlock x={24} y={86} w={952} lineH={trap ? 26 : 29} lang="sql" code={trap ? WRONG : QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [2, 3], 2: [8], 3: [6, 7, 8], 4: [5, 9], 5: [8, 9], 6: [] })} highlightTone={trap ? 'danger' : 'accent'} />

      <Table label="employees" columns={c.during(2, 5) ? ['name', 'hired_on', 'its month'] : ['name', 'hired_on']} rows={EMP.map((e) => (c.during(2, 5) ? [e[0], e[1], ''] : [e[0], e[1]]))} x={EX} y={TY} rowH={RH} colW={c.during(2, 5) ? [82, 168, 168] : [82, 168]} highlightRows={eTint} dimRows={final ? [0, 1, 2, 3, 4, 5] : []} />
      {EMP.map((e, i) => (
        <Label key={e[0]} x={EX + 82 + 168 + 14} y={rowY(i)} anchor="start" mono size="sm" weight={600} tone={trap && i === 3 ? 'danger' : 'info'} show={c.during(2, 5)} delay={s === 2 ? 0.8 + i * 0.2 : 0}>
          {trap ? String(Number(e[2].slice(5, 7))) : e[2]}
        </Label>
      ))}

      <Table label={final ? 'result' : 'months'} columns={s >= 4 ? ['month', 'hires'] : ['month']} rows={MONTHS.map((m) => (s >= 4 ? [m, ''] : [m]))} x={MX} y={TY} rowH={RH} colW={s >= 4 ? [170, 90] : [170]} highlightRows={mTint} show={s >= 1} stagger={s === 1 ? 0.35 : 0.05} />
      {MONTHS.map((m, i) => (
        <Label key={`${m}${trap && i === 0}`} x={COUNT_X} y={rowY(i)} anchor="start" mono size="sm" weight={700} tone={trap && i === 0 ? 'danger' : i === 1 ? 'accent' : 'ink'} show={s >= 4} delay={s === 4 ? 0.6 + i * 0.35 : trap && i === 0 ? 1.9 : 0}>
          {String(trap && i === 0 ? 3 : COUNTS[i])}
        </Label>
      ))}
      {Object.entries(LANDS).map(([name, [r, n]], i) => (
        <Label key={`l${name}`} x={SLOT_X(n)} y={rowY(r)} size="sm" mono weight={650} tone="info" show={c.during(3, 5)} delay={s === 3 ? 1.4 + i * 0.3 : 0}>
          {name}
        </Label>
      ))}
      <Label key={`d${s}`} x={SLOT_X(trap ? 2 : 0) + (trap ? 0 : 20)} y={rowY(trap ? 0 : 1)} size="sm" mono weight={650} tone={trap ? 'danger' : 'muted'} show={c.during(3, 5)} delay={trap ? 1.7 : s === 3 ? 3 : 0}>
        {trap ? 'Dev' : 'nobody'}
      </Label>
      {s === 3 &&
        Object.entries(LANDS).map(([name, [r, n]], i) => (
          <Travel key={`t${name}`} path={[[EX + 40, rowY(EMP.findIndex((e) => e[0] === name))], [SLOT_X(n), rowY(r)]]} label={name} tone="info" delay={0.4 + i * 0.3} duration={1.1} absorb />
        ))}
      {trap && <Travel key="dev" path={[[EX + 40, rowY(3)], [SLOT_X(2), rowY(0)]]} label="Dev" tone="danger" delay={0.6} duration={1.2} absorb />}

      <Label key={`n${s}`} x={s === 0 ? 340 : MX} y={s === 0 ? rowY(2) : 668} anchor="start" weight={650} tone={trap ? 'danger' : final ? 'success' : 'accent'} wrap={s === 0 ? 600 : 490} delay={s === 3 ? 3 : trap ? 2.1 : 0.3}>
        {c.pick<string>({
          0: 'Nobody was hired in February 2026. How can the result show a row for it?',
          1: 'First build a list of all the months',
          2: 'Turn each date into the first day of its month',
          3: 'February stays, but empty. Dev (2025) matches no month.',
          4: 'COUNT(e.id) skips NULL, so February gets 0',
          5: 'January 2025 is also month 1, so Dev is counted by mistake',
          6: 'Four months, four rows',
        })}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Count new hires per month, including months with none',
  steps: [
    { caption: 'Count the hires for January to April 2026. A plain `GROUP BY` can only make groups from rows that exist, so **February would be missing**.' },
    { caption: 'So we start with the months. `generate_series` returns one row for each step of one month, from January to April.' },
    { caption: '`DATE_TRUNC(\'month\', ...)` cuts a date back to the first day of its month. Now a hire date can be compared with our list.' },
    { caption: '`LEFT JOIN` keeps **every month** and attaches the hires that match. February finds nobody and gets `NULL`, which means "no value".', duration: 9500 },
    {
      caption: '`COUNT(e.id)` counts only rows with an employee id. February has one row, but its id is `NULL`, so the count is **0**.',
      duration: 8500,
      checkpoint: {
        prompt: 'After the LEFT JOIN, February has one row whose employee columns are NULL. What does `COUNT(e.id)` give?',
        options: ['0', '1', 'NULL'],
        answer: 0,
        explanation: '`COUNT(column)` skips NULL values. `COUNT(*)` would count the row itself and give 1.',
      },
    },
    { caption: 'A tempting shortcut compares only the month **number**. But January 2025 and January 2026 are both month 1, so Dev lands in the wrong year.', duration: 10000 },
    { caption: 'Every month has its row. Say it as: *I build the list of months, left join the hires by month and year, and count the employee id*.', duration: 8500 },
  ],
  Scene,
});
