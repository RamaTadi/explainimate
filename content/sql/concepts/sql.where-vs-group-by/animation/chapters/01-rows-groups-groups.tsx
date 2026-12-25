'use client';
import { Box, CodeBlock, Label, Pipeline, SceneTitle, Table, defineChapter, useLessonClock, type PipelineStage, type Tone } from '@/lesson';

type Row = readonly [number, string, string, number];
const ALL: Row[] = [
  [1, 'Ana', 'Sales', 3000],
  [2, 'Ben', 'IT', 5000],
  [3, 'Cy', 'Sales', 4000],
  [4, 'Di', 'IT', 6000],
  [5, 'Eve', 'HR', 4500],
  [6, 'Fay', 'Sales', 2000],
];
const KEPT: Row[] = ALL.filter((r) => r[3] >= 3000);
const GROUPED: Row[] = [0, 2, 1, 3, 4].map((i) => KEPT[i]!);
const BUCKETS = [
  { dept: 'Sales', from: 0, n: 2, tone: 'accent' as Tone },
  { dept: 'IT', from: 2, n: 2, tone: 'info' as Tone },
  { dept: 'HR', from: 4, n: 1, tone: 'success' as Tone },
];

const Q = 'SELECT dept, COUNT(*) AS n FROM employees\nWHERE salary >= 3000 GROUP BY dept HAVING COUNT(*) >= 2;';
const Q_BAD = 'SELECT dept, COUNT(*) AS n FROM employees\nWHERE COUNT(*) >= 2 GROUP BY dept;';

const TX = 40;
const TY = 385;
const RH = 44;
const TW = 360;
const RX = 600;
const PY = 282;
const stageX = (i: number) => 180 + i * 320;

type Status = NonNullable<PipelineStage['status']>;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const rows = s <= 1 || s === 5 ? ALL : GROUPED;
  const st = c.pick<[Status, Status, Status]>({
    0: ['idle', 'idle', 'idle'],
    1: ['running', 'idle', 'idle'],
    2: ['done', 'running', 'idle'],
    4: ['done', 'done', 'running'],
    5: ['failed', 'idle', 'skipped'],
    6: ['done', 'done', 'done'],
  });
  const stages: PipelineStage[] = [
    { id: 'w', label: 'WHERE', sub: s === 5 ? 'COUNT(*) >= 2' : 'salary >= 3000', col: 0, status: st[0] },
    { id: 'g', label: 'GROUP BY', sub: 'dept', col: 1, status: st[1] },
    { id: 'h', label: 'HAVING', sub: s === 5 ? '(none)' : 'COUNT(*) >= 2', col: 2, status: st[2] },
  ];
  const grouped = c.at(2) && s !== 5;
  const tint: Record<number, Tone> = {};
  if (s === 1) tint[5] = 'danger';
  if (grouped) BUCKETS.forEach((b) => Array.from({ length: b.n }, (_, k) => (tint[b.from + k] = b.tone)));
  const hrGone = c.at(4) && s !== 5;
  const groupRows = hrGone ? BUCKETS.slice(0, 2) : BUCKETS;
  return (
    <>
      <SceneTitle sub="three steps, always in this order">WHERE, GROUP BY, HAVING</SceneTitle>

      <CodeBlock x={TX} y={130} w={920} lineH={36} lang="sql" code={s === 5 ? Q_BAD : Q} highlight={s === 5 ? [2] : []} highlightTone="danger" />

      <Pipeline stages={stages} edges={[['w', 'g'], ['g', 'h']]} x={TX} y={PY} colGap={320} w={280} h={64} />
      {['filters rows', 'forms groups', 'filters groups'].map((t, i) => (
        <Label key={t} x={stageX(i)} y={PY + 52} size="xs" tone="muted" weight={600}>
          {t}
        </Label>
      ))}

      <Table columns={['id', 'name', 'dept', 'salary']} rows={rows} rowKeys={rows.map((r) => r[0])} x={TX} y={TY} rowH={RH} colW={[60, 90, 100, 110]} label="employees" highlightRows={tint} dimRows={hrGone ? [4] : []} />
      <Label x={TX + TW + 20} y={TY + RH * 6 + RH / 2} anchor="start" size="sm" mono weight={650} tone="danger" show={s === 1}>
        2000 &lt; 3000: removed
      </Label>

      {BUCKETS.map((b, bi) => {
        const top = TY + RH * (b.from + 1);
        const h = b.n * RH;
        return <Box key={b.dept} x={TX + TW / 2} y={top + h / 2} w={TW + 16} h={h - 6} fill="none" dashed tone={b.dept === 'HR' && hrGone ? 'faint' : b.tone} show={grouped} delay={s === 2 ? 0.6 + bi * 0.15 : 0} />;
      })}
      <Label x={TX + TW + 30} y={TY + RH * 2} anchor="start" size="sm" weight={650} tone="accent" wrap={180} show={s === 2} delay={1}>
        Sales: 2 rows left, not 3
      </Label>

      <Table
        columns={['dept', 'n']}
        rows={groupRows.map((b) => [b.dept, b.n])}
        rowKeys={groupRows.map((b) => b.dept)}
        x={RX}
        y={TY}
        rowH={RH}
        colW={[110, 70]}
        label={hrGone ? 'result' : 'groups'}
        highlightRows={Object.fromEntries(groupRows.map((b, i) => [i, b.tone]))}
        stagger={0.15}
        show={c.during(3, 4) || s === 6}
      />
      <Label x={RX + 200} y={TY + RH * 3 + RH / 2} anchor="start" size="sm" mono weight={650} tone="danger" show={s === 4}>
        1 &gt;= 2? drop
      </Label>

      <Label x={RX + 160} y={TY + 120} size="sm" weight={650} tone="danger" wrap={380} show={s === 5}>
        blocked: WHERE runs before any group exists, so there is no COUNT(*) yet
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Filter rows, form groups, filter groups',
  steps: [
    { caption: 'This query uses all three clauses. They are three steps that always run **in the same order**: WHERE, then GROUP BY, then HAVING.' },
    { caption: 'Step 1: `WHERE` tests **one row at a time**. Fay earns 2000, which fails `salary >= 3000`.' },
    {
      caption: 'Her row is gone **before grouping**. Step 2: `GROUP BY` forms groups from the rows that are left.',
      duration: 6500,
      checkpoint: {
        prompt: 'Sales started with 3 employees, and WHERE removed Fay. What COUNT(*) will the Sales group get?',
        options: ['3', '2'],
        answer: 1,
        explanation: 'WHERE runs before GROUP BY, so removed rows never reach a group and are never counted.',
      },
    },
    { caption: 'Each group gets its count: Sales **2**, not 3, because rows removed by WHERE are never counted. IT 2, HR 1.' },
    { caption: 'Step 3: `HAVING` tests each **group** using its aggregate. HR has 1 and is dropped as a whole group. Sales and IT remain.' },
    { caption: 'Put the count test in `WHERE` instead and it is **blocked**: when WHERE runs, no groups exist, so there is no count. PostgreSQL rejects aggregates in WHERE.', duration: 8000 },
    { caption: 'The interview line: `WHERE` filters **rows** before grouping, `GROUP BY` forms groups from what is left, `HAVING` filters **groups** by their aggregates. Row test: WHERE. Group test: HAVING.' },
  ],
  Scene,
});
