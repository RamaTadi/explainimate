'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

const Q_TEMP = 'CREATE TEMP TABLE big_orders AS\nSELECT id, amount FROM orders\nWHERE amount > 20;\nSELECT COUNT(*) FROM big_orders;\nSELECT SUM(amount) FROM big_orders;';
const Q_CTE = 'WITH big AS (\n  SELECT id FROM orders\n  WHERE amount > 20\n)\nSELECT COUNT(*) FROM big;\nSELECT * FROM big;';
const BIG = [
  [101, '30.00'],
  [104, '45.00'],
];
const LIFE = [
  ['CTE (WITH)', 'one statement', 'that statement'],
  ['temp table', 'one session', 'that session'],
  ['normal table', 'until DROP', 'every session'],
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const inSession = s <= 4;
  const code = s >= 3 ? Q_CTE : Q_TEMP;
  const hl = c.pick<number[]>({ 0: [1, 2, 3], 1: [4, 5], 2: [], 3: [1, 2, 3, 4, 5], 4: [6] });
  return (
    <>
      <SceneTitle sub="private to your session, dropped when it ends">Temporary tables</SceneTitle>

      {/* session A */}
      <Box x={500} y={s >= 3 ? 380 : 345} w={920} h={s >= 3 ? 460 : 390} dashed fill="none" tone={s === 5 ? 'faint' : 'accent'} show={s <= 5} />
      <Label x={60} y={170} anchor="start" size="sm" mono tone={s === 5 ? 'faint' : 'accent'} show={s <= 5}>
        {s === 5 ? 'session A: disconnected' : 'session A (your connection)'}
      </Label>
      <CodeBlock x={60} y={200} w={560} lineH={40} lang="sql" code={code} highlight={hl} highlightTone={s === 4 ? 'danger' : 'accent'} focus={s === 4} show={inSession} />

      <Table x={660} y={250} colW={[90, 120]} rowH={46} columns={['id', 'amount']} rows={BIG} rowKeys={[101, 104]} highlightRows={s === 1 ? { 0: 'accent', 1: 'accent' } : {}} label="big_orders (temp)" show={inSession} />
      <Label x={660} y={420} anchor="start" size="sm" mono tone="accent" show={s === 1}>
        count 2 · sum 75.00
      </Label>
      <Label x={660} y={470} anchor="start" size="sm" tone="muted" wrap={280} show={s === 1}>
        reused by statement after statement
      </Label>

      {/* step 3-4: the CTE */}
      <Table x={660} y={440} colW={[90]} rowH={46} columns={['id']} rows={BIG.map((r) => [r[0]!])} rowKeys={[101, 104]} label="big (CTE)" show={s === 3} />
      <Label x={660} y={420} anchor="start" size="sm" tone="danger" weight={650} wrap={290} show={s === 4}>
        big ended with its statement
      </Label>
      <Label x={60} y={500} anchor="start" size="sm" mono tone="danger" show={s === 4}>
        ERROR: relation &quot;big&quot; does not exist
      </Label>
      <Label x={660} y={510} anchor="start" size="sm" tone="success" wrap={290} show={s === 4}>
        big_orders is still here
      </Label>

      {/* step 2: session B */}
      <Box x={500} y={640} w={920} h={140} dashed fill="none" tone="info" show={s === 2} />
      <Label x={60} y={600} anchor="start" size="sm" mono tone="info" show={s === 2}>
        session B (someone else)
      </Label>
      <Label x={60} y={645} anchor="start" size="sm" mono tone="ink" show={s === 2}>
        SELECT * FROM big_orders;
      </Label>
      <Label x={60} y={685} anchor="start" size="sm" mono tone="danger" show={s === 2}>
        ERROR: relation &quot;big_orders&quot; does not exist
      </Label>

      {/* step 5: session ends */}
      <Label x={500} y={380} size="md" weight={650} tone="muted" show={s === 5}>
        big_orders: dropped automatically
      </Label>

      {/* step 6: lifetimes */}
      <Table x={80} y={260} colW={[250, 260, 300]} rowH={60} columns={['kind', 'lives for', 'seen by']} rows={LIFE} rowKeys={LIFE.map((r) => r[0]!)} highlightRows={{ 1: 'accent' }} label="how long each one lives" show={s === 6} />
    </>
  );
}

export default defineChapter({
  title: 'A scratch table for one session',
  steps: [
    { caption: 'A **session** is one connection to the database, from connect to disconnect. `CREATE TEMP TABLE ... AS SELECT` creates a scratch table inside it and fills it with the query\'s rows.', duration: 8500 },
    { caption: 'It behaves like any table. The next statement counts its rows, the one after sums them: one intermediate result, **reused** by statement after statement.', duration: 7500 },
    { caption: 'It is **private**. Another session asking for `big_orders` gets an error: each session has its own temp tables.', duration: 7000 },
    { caption: 'Compare a **CTE** (common table expression): a named query written with `WITH name AS (...)` at the top of one statement. Here `big` is used by the `SELECT` right below it.', duration: 8500 },
    {
      caption: 'The next statement asks for `big` again, and fails. A CTE lives **only inside its own statement**. The temp table, meanwhile, is still there.',
      duration: 8000,
      checkpoint: {
        prompt: 'The WITH statement has finished. The next statement is SELECT * FROM big; What happens?',
        options: ['It returns the 2 rows again', 'ERROR: relation "big" does not exist', 'It returns 0 rows'],
        answer: 1,
        explanation: 'A CTE exists only inside the statement that defines it. Once that statement ends, the name big is gone.',
      },
    },
    { caption: 'When session A disconnects, its temp tables are **dropped automatically**. No one has to clean up.' },
    { caption: 'Interview line: a CTE lives for **one statement**, a temp table for **one session** and only you see it, a normal table until it is dropped. Reach for a temp table when several statements reuse or inspect the same intermediate result.', duration: 9500 },
  ],
  Scene,
});
