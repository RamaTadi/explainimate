'use client';
import { CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

// Roles: warning = company average, info = department average, success = higher, danger = lower / wrong, muted = same.
const QUERY = `SELECT DISTINCT month, dept,
  CASE WHEN dept_avg > company_avg THEN 'higher'
       WHEN dept_avg < company_avg THEN 'lower'
       ELSE 'same' END AS vs_company
FROM (SELECT month, dept,
    AVG(pay) OVER (PARTITION BY month, dept) AS dept_avg,
    AVG(pay) OVER (PARTITION BY month) AS company_avg
  FROM salaries) AS averages
ORDER BY month, dept;`;

type Row = readonly [month: string, dept: string, name: string, pay: number, dept_avg: number, verdict: string];
const ROWS: Row[] = [
  ['2026-01', 'HR', 'Cara', 4000, 4000, 'lower'],
  ['2026-01', 'IT', 'Ana', 9000, 7000, 'higher'],
  ['2026-01', 'IT', 'Ben', 5000, 7000, 'higher'],
  ['2026-02', 'HR', 'Cara', 6000, 6000, 'same'],
  ['2026-02', 'IT', 'Ana', 7000, 6000, 'same'],
  ['2026-02', 'IT', 'Ben', 5000, 6000, 'same'],
];
const VT: Record<string, Tone> = { higher: 'success', lower: 'danger', same: 'muted' };
const TX = 40;
const TY = 408;
const RH = 41;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const done = s === 7;
  const cols = ['month', 'dept', 'name', 'pay'];
  const widths = [130, 80, 90, 90];
  if (c.at(1)) {
    cols.push('company_avg', 'dept_avg');
    widths.push(165, 130);
  }
  if (c.at(4)) {
    cols.push('vs_company');
    widths.push(155);
  }
  const tint: Record<number, Tone> = {};
  if (s === 1 || s === 6) [0, 1, 2].forEach((i) => (tint[i] = 'warning'));
  if (s === 2) [3, 4, 5].forEach((i) => (tint[i] = 'warning'));
  if (s === 3) [1, 2, 4, 5].forEach((i) => (tint[i] = 'info'));
  const note = c.pick<string>({
    0: 'Was each department above or below the company that month?',
    1: '(4000 + 9000 + 5000) / 3 = 6000',
    2: '(6000 + 7000 + 5000) / 3 = 6000',
    3: 'IT in January: (9000 + 5000) / 2 = 7000',
    4: 'January: 4000 < 6000 and 7000 > 6000',
    5: 'February: both departments equal the company average',
    6: 'Wrong: (4000 + 7000) / 2 = 5500. IT has two people, HR has one.',
    7: '',
  });

  return (
    <>
      <SceneTitle>Department average vs company average</SceneTitle>
      <CodeBlock x={40} y={84} w={915} lineH={28} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [7], 3: [6], 4: [2, 3, 4], 6: [7], 7: [1, 9] })} />

      <Table
        label="salaries"
        columns={cols}
        rows={ROWS.map((r) => cols.map((_, i) => (i < 4 ? r[i]! : '')))}
        x={TX}
        y={TY}
        rowH={RH}
        colW={widths}
        highlightRows={tint}
        dimRows={s === 6 ? [3, 4, 5] : []}
        show={!done}
      />
      {ROWS.map((r, i) => (
        <Label key={`c${i}`} x={TX + 404} y={rowY(i)} anchor="start" size="sm" mono weight={650} tone="warning" show={!done && c.at(i < 3 ? 1 : 2)} delay={(s === 1 && i < 3) || (s === 2 && i > 2) ? 0.9 + (i % 3) * 0.15 : 0} opacity={s === 6 && i > 2 ? 0.3 : 1}>
          6000
        </Label>
      ))}
      {ROWS.map((r, i) => (
        <Label key={`d${i}`} x={TX + 569} y={rowY(i)} anchor="start" size="sm" mono weight={650} tone="info" show={!done && c.at(3)} delay={s === 3 ? 0.4 + i * 0.25 : 0} opacity={s === 6 && i > 2 ? 0.3 : 1}>
          {String(r[4])}
        </Label>
      ))}
      {ROWS.map((r, i) => (
        <Label key={`v${i}`} x={TX + 699} y={rowY(i)} anchor="start" size="sm" mono weight={700} tone={VT[r[5]]!} show={!done && c.at(i < 3 ? 4 : 5)} delay={(s === 4 && i < 3) || (s === 5 && i > 2) ? 0.5 + (i % 3) * 0.35 : 0} opacity={s === 6 && i > 2 ? 0.3 : 1}>
          {r[5]}
        </Label>
      ))}
      <Label x={TX} y={722} anchor="start" size="sm" weight={650} tone={s === 6 ? 'danger' : s === 3 ? 'info' : s === 1 || s === 2 ? 'warning' : 'ink'} show={note !== ''} delay={s === 0 ? 0 : 0.3}>
        {note}
      </Label>

      <Table
        label="result"
        columns={['month', 'dept', 'vs_company']}
        rows={[['2026-01', 'HR', 'lower'], ['2026-01', 'IT', 'higher'], ['2026-02', 'HR', 'same'], ['2026-02', 'IT', 'same']]}
        x={TX}
        y={TY}
        rowH={46}
        colW={[150, 100, 170]}
        highlightRows={{ 0: 'danger', 1: 'success' }}
        show={done}
      />
      <Label x={530} y={500} anchor="start" size="sm" weight={650} tone="accent" wrap={420} show={done} delay={0.5}>
        Ana and Ben gave two equal IT rows each month. DISTINCT keeps one.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Two averages on every row, then compare',
  steps: [
    { caption: 'Three people in two departments, paid in two months. For each month we compare every **department average** with the **company average**.' },
    { caption: '`AVG(pay) OVER (PARTITION BY month)` averages all pay of one month and writes the answer on **every row** of that month. January gives 6000.', duration: 9000 },
    { caption: 'February is another partition, with its own average. It also happens to be 6000.' },
    { caption: 'The second average uses smaller groups: `month` **and** `dept`. Ana and Ben share the IT average of 7000 in January.', duration: 8500 },
    { caption: 'Both averages now stand side by side, so `CASE` can compare them row by row. In January, HR is **lower** and IT is **higher**.', duration: 8500 },
    { caption: 'In February both departments average 6000, equal to the company, so neither test is true and `ELSE` gives **same**.' },
    {
      caption: 'A common mistake is to average the department averages. That gives 5500, because one HR person counts as much as two IT people. Average **all the pay** instead.',
      duration: 10500,
      checkpoint: {
        prompt: 'In January the department averages are 4000 and 7000. Is the company average (4000 + 7000) / 2 = 5500?',
        options: ['Yes', 'No, it is 6000'],
        answer: 1,
        explanation: 'IT has two people and HR has one. The three payments 4000, 9000 and 5000 average to 6000.',
      },
    },
    { caption: '`DISTINCT` leaves one row per month and department. Say it as: *put both averages on each row with two windows, then compare with CASE*.', duration: 9000 },
  ],
  Scene,
});
