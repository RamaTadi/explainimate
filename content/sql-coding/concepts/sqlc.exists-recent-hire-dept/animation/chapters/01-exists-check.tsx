'use client';
import { CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

// Roles: accent = the department being checked, warning = right department but hired too early, success = match, danger = the trap.
const QUERY = `SELECT d.name
FROM departments d
WHERE EXISTS (
  SELECT 1 FROM employees e
  WHERE e.dept_id = d.id
    AND e.hire_date >= '2025-01-01')
ORDER BY d.name;`;
const JOIN = `SELECT d.name
FROM departments d
JOIN employees e ON e.dept_id = d.id
WHERE e.hire_date >= '2025-01-01'
ORDER BY d.name;`;

const DEPTS = [
  [1, 'HR'],
  [2, 'IT'],
  [3, 'Legal'],
] as const;
const EMPS = [
  ['Ana', 2, '2025-03-10'],
  ['Ben', 1, '2021-06-01'],
  ['Cara', 2, '2025-08-15'],
  ['Dev', 3, '2025-01-01'],
  ['Eli', 1, '2023-02-20'],
] as const;

const TX = 40;
const TY = 396;
const RH = 46;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const EX = 370;
const E_END = EX + 380;
const RX = 830;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const trap = s === 6;
  const current = c.pick<number | null>({ 0: null, 1: 0, 3: 1, 5: 2, 6: null });
  const empTint = c.pick<Record<number, Tone>>({ 0: {}, 1: { 1: 'warning', 4: 'warning' }, 2: { 1: 'danger', 4: 'danger' }, 3: { 0: 'success' }, 5: { 3: 'success' }, 6: { 0: 'danger', 2: 'danger', 3: 'success' }, 7: {} });
  const empDim = c.pick<number[]>({ 0: [], 1: [0, 2, 3], 3: [1, 2, 3, 4], 4: [1, 3, 4], 5: [0, 1, 2, 4], 6: [1, 4], 7: [] });
  const verdicts = ['FALSE', 'TRUE', 'TRUE'];
  const from = [2, 3, 5];

  return (
    <>
      <SceneTitle>Departments with a recent hire</SceneTitle>
      <CodeBlock x={40} y={90} w={640} lineH={32} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [4, 5], 2: [3, 6], 3: [3, 4], 5: [6], 7: [] })} show={!trap} />
      <CodeBlock x={40} y={90} w={640} lineH={32} lang="sql" code={JOIN} title="with a plain JOIN" highlight={[3]} highlightTone="danger" show={trap} />

      <Table label="departments d" columns={['id', 'name']} rows={DEPTS} x={TX} y={TY} rowH={RH} colW={[60, 110]} highlightRows={current === null ? {} : { [current]: 'accent' }} />
      <Label x={TX + 190} y={TY + RH / 2} anchor="start" size="xs" mono tone="muted" weight={650} show={s >= 1 && !trap}>
        EXISTS?
      </Label>
      {verdicts.map((v, i) => (
        <Label key={i} x={TX + 190} y={rowY(i)} anchor="start" size="sm" mono weight={700} tone={v === 'TRUE' ? 'success' : 'danger'} show={s >= from[i]! && !trap} delay={s === from[i] ? (i === 0 ? 0.6 : 1.5) : 0}>
          {v}
        </Label>
      ))}

      <Table label="employees e" columns={['name', 'dept_id', 'hire_date']} rows={EMPS} x={EX} y={TY} rowH={RH} colW={[90, 110, 180]} highlightRows={empTint} dimRows={empDim} />

      <Table label="result" columns={['name']} rows={trap ? [['IT'], ['IT'], ['Legal']] : s >= 5 ? [['IT'], ['']] : [['']]} rowKeys={trap ? ['t1', 't2', 't3'] : ['IT', 'Legal']} x={RX} y={TY} rowH={RH} colW={110} highlightRows={trap ? { 0: 'danger', 1: 'danger' } : s === 7 ? { 0: 'success', 1: 'success' } : {}} show={s >= 3} delay={0} />
      <Label x={RX + 14} y={rowY(0)} anchor="start" size="sm" mono show={c.during(3, 4)} delay={s === 3 ? 2.7 : 0}>
        IT
      </Label>
      <Label x={RX + 14} y={rowY(1)} anchor="start" size="sm" mono show={s === 5 || s === 7} delay={s === 5 ? 2.7 : 0}>
        Legal
      </Label>

      {s === 1 && [1, 4].map((r, n) => <Travel key={r} path={[[TX + 30, rowY(0)], [EX + 130, rowY(r)]]} label="1" tone="accent" delay={0.3 + n * 0.5} duration={1} absorb />)}
      {s === 3 && <Travel key="id2" path={[[TX + 30, rowY(1)], [EX + 130, rowY(0)]]} label="2" tone="accent" delay={0.3} duration={1} absorb />}
      {s === 5 && <Travel key="id3" path={[[TX + 30, rowY(2)], [EX + 130, rowY(3)]]} label="3" tone="accent" delay={0.3} duration={1} absorb />}
      {(s === 3 || s === 5) && <Travel key={`out${s}`} path={[[TX + 220, rowY(s === 3 ? 1 : 2)], [TX + 270, 712], [E_END + 30, 712], [RX + 50, rowY(s === 3 ? 0 : 1)]]} label={s === 3 ? 'IT' : 'Legal'} tone="success" delay={1.7} duration={1} absorb />}

      <Label x={710} y={180} anchor="start" size="sm" weight={650} tone={s === 2 || trap ? 'danger' : 'accent'} wrap={270} show={s >= 1 && s !== 7}>
        {c.pick<string>({ 0: '', 1: 'Check HR, id 1', 2: 'Both were hired before 2025', 3: 'Check IT: Ana is a match', 4: 'One match is enough, Cara changes nothing', 5: 'Check Legal: >= includes 1 January', 6: 'IT appears twice, once per recent hire', 7: '' })}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Departments that hired someone in 2025 or later',
  steps: [
    { caption: 'Three departments and five employees. Which departments hired **at least one** person in 2025 or later?' },
    { caption: 'The database checks one department at a time. For HR, the inner query looks for employees with `dept_id` **1** and finds Ben and Eli.', duration: 8000 },
    { caption: 'It also needs a hire date in 2025 or later. Ben and Eli joined earlier, so no row is left. `EXISTS` is **FALSE** and HR is left out.', duration: 8500 },
    { caption: 'For IT, Ana was hired in March 2025. A row was found, so `EXISTS` is **TRUE** and IT goes to the result.', duration: 8000 },
    {
      caption: 'Cara is also a recent IT hire, but the answer is already yes. One match is enough, so IT is listed only **once**.',
      checkpoint: {
        prompt: 'IT has two recent hires, Ana and Cara. How many times does IT appear in the result?',
        options: ['Once', 'Twice', 'Not at all'],
        answer: 0,
        explanation: 'EXISTS only answers yes or no for each department. It never adds extra rows.',
      },
    },
    { caption: 'Legal has Dev, hired exactly on 1 January 2025. The test is `>=`, so that day counts and Legal is in.', duration: 8000 },
    { caption: 'A plain `JOIN` returns one row for each matching **employee**. IT would be listed twice, and you would need `DISTINCT` to clean it up.', duration: 9000 },
    { caption: 'The result is IT and Legal, once each. Say it as: *for each department, does at least one recent hire exist?*' },
  ],
  Scene,
});
