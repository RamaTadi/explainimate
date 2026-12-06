'use client';
import { Arrow, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const RH = 40;
const E = { x: 40, y: 430, w: [50, 80, 100, 150] };
const M = { x: 560, y: 430, w: [50, 80, 100] };
const R = { x: 600, y: 180 };
const BOTTOM = 722;

const EMP = [
  [1, 'Ana', 9000, null],
  [2, 'Ben', 6000, 1],
  [3, 'Cy', 4000, 2],
  [4, 'Di', 6500, 2],
  [5, 'Eve', 5000, 1],
] as const;
const PAIRS = EMP.filter((r) => r[3] !== null).map((r) => ({ e: r, m: EMP.find((x) => x[0] === r[3])! }));

const Q = 'SELECT e.name AS employee,\n       m.name AS manager\nFROM employees AS e\nJOIN employees AS m\n  ON e.manager_id = m.id;';
const Q_MORE = 'SELECT e.name AS employee,\n       m.name AS manager\nFROM employees AS e\nJOIN employees AS m\n  ON e.manager_id = m.id\nWHERE e.salary > m.salary;';

const rowY = (top: number, i: number) => top + RH * (i + 1) + RH / 2;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const twoCopies = s >= 1;
  const more = s >= 4;
  const result = more ? PAIRS.filter((p) => p.e[2] > p.m[2]) : PAIRS;
  const eTint: Record<number, Tone> = {};
  if (s === 0) eTint[0] = 'warning';
  if (s === 3) eTint[0] = 'danger';
  if (s === 4) eTint[3] = 'success';
  return (
    <>
      <SceneTitle sub="the same table, used twice under two aliases">Self join</SceneTitle>

      <CodeBlock x={40} y={130} w={530} lineH={36} lang="sql" code={more ? Q_MORE : Q} highlight={c.pick<number[]>({ 0: [], 1: [3, 4], 2: [5], 3: [], 4: [6], 5: [] })} show={s >= 1} />
      <Label x={40} y={220} anchor="start" size="sm" tone="muted" wrap={520} show={s === 0}>
        manager_id is the id of this employee&apos;s manager: another row of the same table.
      </Label>

      <Table x={E.x} y={E.y} columns={['id', 'name', 'salary', 'manager_id']} colW={E.w} rowH={RH} rows={EMP} label={twoCopies ? 'employees AS e (the employee)' : 'employees (stored table)'} highlightCols={s === 0 || s === 2 ? { 3: 'accent' } : {}} highlightRows={eTint} dimRows={s === 3 ? [0] : []} />
      <Table x={M.x} y={M.y} columns={['id', 'name', 'salary']} colW={M.w} rowH={RH} rows={EMP.map((r) => [r[0], r[1], r[2]])} label="employees AS m (the manager)" highlightCols={s === 2 ? { 0: 'accent' } : {}} highlightRows={s === 4 ? { 1: 'success' } : {}} show={twoCopies} delay={0.2} />
      <Label x={620} y={250} anchor="start" size="sm" tone="muted" wrap={360} show={s === 1}>
        not a copy: both aliases read the same stored rows
      </Label>

      {PAIRS.map((p, k) => {
        const ei = EMP.indexOf(p.e);
        const mi = EMP.indexOf(p.m);
        const hot = s === 4 && p.e[1] === 'Di';
        return <Arrow key={p.e[0]} from={[E.x + 380, rowY(E.y, ei)]} to={[M.x, rowY(M.y, mi)]} tone={hot ? 'success' : 'accent'} show={s === 2 || hot} delay={0.2 + k * 0.15} draw />;
      })}

      <Table x={R.x} y={R.y} columns={['employee', 'manager']} colW={[150, 140]} rowH={40} rows={result.map((p) => [p.e[1], p.m[1]])} rowKeys={result.map((p) => p.e[0])} label="result (temporary)" stagger={0.15} show={s >= 2 && s !== 1} delay={s === 2 ? 0.6 : 0} />

      <Label x={500} y={BOTTOM} size="sm" tone="danger" wrap={900} show={s === 3}>
        Ana&apos;s NULL manager_id matches no id: dropped
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="success" wrap={900} show={s === 4}>
        only Di: 6500 &gt; Ben&apos;s 6000
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="muted" wrap={900} show={s === 5}>
        self join = an ordinary join where both sides are the same table
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One table, two roles',
  steps: [
    { caption: 'Every manager is also an employee, so the shop keeps them in **one** table. `manager_id` holds the `id` of the employee\'s manager. Ana\'s is NULL: she is the boss.', duration: 8000 },
    { caption: 'To show each employee next to their manager\'s name we need **two rows** of the same table side by side. So we list `employees` twice, with two aliases: `e` plays the **employee**, `m` plays the **manager**.', duration: 9500 },
    { caption: '`ON e.manager_id = m.id` is an ordinary join condition: each employee row is matched to the row whose `id` is its `manager_id`. Ben and Eve point at Ana; Cy and Di point at Ben.', duration: 9000 },
    { caption: 'Four rows. **Ana is missing**: her `manager_id` is NULL, which matches no `id`, so the inner join drops her. A `LEFT JOIN` would keep her with a NULL manager.', duration: 8500 },
    {
      caption: 'Now both people sit in one result row, so we can **compare** them: `WHERE e.salary > m.salary`. Only **Di** earns more than her manager: 6500 against Ben\'s 6000.',
      checkpoint: {
        prompt: 'Salaries: Ana 9000, Ben 6000, Cy 4000, Di 6500, Eve 5000. Who earns more than their own manager?',
        options: ['Nobody', 'Di', 'Ben and Di', 'Eve'],
        answer: 1,
        explanation: 'Ben (6000) and Eve (5000) report to Ana (9000); Cy (4000) and Di (6500) report to Ben (6000). Only 6500 > 6000.',
      },
      duration: 9000,
    },
    { caption: 'The interview line: a self join joins a table to itself with **two aliases**, so one table plays two roles. It is how you compare rows **within one table**, such as employees against their managers.' },
  ],
  Scene,
});
