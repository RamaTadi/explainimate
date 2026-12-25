'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

const FORMS: { code: string; hl: number[]; box: string; sub: string; tone: Tone }[] = [
  {
    code: 'SELECT *\nFROM (\n  SELECT customer_id,\n         SUM(amount) AS total\n  FROM orders\n  GROUP BY customer_id\n) AS totals\nWHERE total > 20;',
    hl: [3, 4, 5, 6],
    box: 'subquery',
    sub: 'inline, no name · this statement',
    tone: 'muted',
  },
  {
    code: 'WITH totals AS (\n  SELECT customer_id,\n         SUM(amount) AS total\n  FROM orders\n  GROUP BY customer_id\n)\nSELECT * FROM totals\nWHERE total > 20;',
    hl: [1, 7],
    box: 'CTE',
    sub: 'named · this statement only',
    tone: 'accent',
  },
  {
    code: 'CREATE TEMP TABLE totals AS\nSELECT customer_id,\n       SUM(amount) AS total\nFROM orders\nGROUP BY customer_id;\nSELECT * FROM totals\nWHERE total > 20;',
    hl: [1],
    box: 'temp table',
    sub: 'stores rows · your session',
    tone: 'info',
  },
  {
    code: 'CREATE VIEW customer_totals AS\nSELECT customer_id,\n       SUM(amount) AS total\nFROM orders\nGROUP BY customer_id;\nSELECT * FROM customer_totals\nWHERE total > 20;',
    hl: [1],
    box: 'view',
    sub: 'stores the query · everyone',
    tone: 'success',
  },
];
const SUMMARY = [
  ['subquery', 'no', 'one statement', 'nothing'],
  ['CTE', 'yes', 'one statement', 'nothing'],
  ['temp table', 'yes', 'your session', 'rows (only you)'],
  ['view', 'yes', 'until DROP', 'query (everyone)'],
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const f = FORMS[Math.min(s, 3)]!;
  const rows = SUMMARY.slice(0, Math.min(s, 3) + 1);
  const hlRows: Record<number, Tone> = s <= 3 ? { [s]: 'accent' } : s === 4 ? { 1: 'accent', 2: 'info', 3: 'success' } : {};
  return (
    <>
      <SceneTitle sub="where the helper result lives, and for how long">One query, four ways</SceneTitle>

      <CodeBlock x={40} y={140} w={540} lineH={36} lang="sql" code={f.code} highlight={f.hl} show={s <= 3} />

      <Table x={640} y={190} colW={[160, 120]} rowH={40} columns={['customer_id', 'total']} rows={[[2, '45.00'], [1, '38.00']]} rowKeys={[2, 1]} highlightRows={{ 0: 'success', 1: 'success' }} label="result (temporary)" show={s <= 3} />
      <Label x={640} y={330} anchor="start" size="sm" tone="muted" show={s <= 3}>
        same rows every time
      </Label>
      <Box x={790} y={410} w={340} h={92} tone={f.tone} fill="soft" label={f.box} sub={f.sub} show={s <= 3} />

      <Table x={40} y={s <= 3 ? 510 : 200} colW={[200, 130, 240, 330]} rowH={s <= 3 ? 40 : 52} columns={['form', 'named?', 'lives for', 'stores']} rows={rows} rowKeys={rows.map((r) => r[0]!)} highlightRows={hlRows} label="what each one is" show={s <= 4} />
      <Label x={60} y={560} anchor="start" size="sm" tone="muted" show={s === 4}>
        {'one query → CTE\nreused by several statements in your session → temp table\nshared logic for everyone → view'}
      </Label>

      <Label x={500} y={260} size="md" weight={650} tone="accent" wrap={820} show={s === 5}>
        CTE vs subquery: same lifetime, same plan when used once.
      </Label>
      <Label x={500} y={360} size="md" tone="ink" wrap={820} show={s === 5}>
        The CTE wins on readability: a name, read top to bottom, reusable inside the statement.
      </Label>
      <Label x={500} y={470} size="md" tone="ink" wrap={820} show={s === 5}>
        Temp table and view outlive the statement: one for your session, one for everyone.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One query written four ways',
  steps: [
    {
      caption: 'The helper result is each customer\'s total spend. As a **subquery** it is written inline, right where it is used, and has no name of its own. It lives only inside this one statement.',
      duration: 9000,
    },
    {
      caption: 'As a **CTE** (common table expression) the same subquery moves to the top under a name, `totals`. It still lives for **one statement**, but it reads top to bottom and can be used more than once in it.',
      duration: 9500,
    },
    {
      caption: 'As a **temp table** the rows are computed once and **stored** for your session. Later statements reuse them without recomputing, and only you can see them.',
      duration: 9000,
      checkpoint: {
        prompt: 'You will run five more queries on these totals in this session. Which form computes them only once and keeps them between statements?',
        options: ['A subquery', 'A CTE', 'A temp table'],
        answer: 2,
        explanation: 'Subqueries and CTEs vanish when their statement ends, so each new statement recomputes them. A temp table stores the rows until your session ends.',
      },
    },
    {
      caption: 'As a **view** the database stores the **query** permanently, for everyone with access. Each read reruns it, so it is always current.',
      duration: 8000,
    },
    {
      caption: 'Side by side: the difference is **lifetime and sharing**. One query: CTE. Several statements in your session: temp table. Logic everyone reuses: view.',
      duration: 9000,
    },
    {
      caption: 'Interview line: a subquery and a CTE both live inside one statement, and a CTE used once is planned like the subquery, so choose it for **readability**. A temp table keeps rows for your session; a view keeps the query for everyone.',
      duration: 10000,
    },
  ],
  Scene,
});
