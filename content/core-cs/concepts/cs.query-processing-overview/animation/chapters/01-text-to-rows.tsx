'use client';
import { Arrow, Box, Label, Pipeline, SceneTitle, Travel, Tree, defineChapter, useLessonClock, type StageStatus, type TreeNode } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the current stage accent (Pipeline "running") · finished stages success
 *   rejected plan danger · chosen plan success · rows in flight warning
 * Costs are illustrative page counts, not benchmarks.
 */

const SQL = "SELECT name FROM users WHERE email = 'a@x.com'";

const PARSE: TreeNode = {
  id: 'q',
  keys: ['SELECT'],
  children: [
    { id: 'cols', keys: ['name'] },
    { id: 'from', keys: ['users'] },
    { id: 'where', keys: ['='], children: [{ id: 'col', keys: ['email'] }, { id: 'val', keys: ["'a@x.com'"] }] },
  ],
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const st = (i: number): StageStatus => (s <= 0 ? 'idle' : s > [1, 3, 4][i]! ? 'done' : s >= [1, 2, 4][i]! ? 'running' : 'idle');
  const flow = s <= 4;

  return (
    <>
      <SceneTitle sub="SQL says what you want; the database decides how">Query processing</SceneTitle>

      <Pipeline
        x={60}
        y={200}
        colGap={300}
        w={240}
        h={70}
        stages={[
          { id: 'p', label: 'parse + check', col: 0, status: st(0) },
          { id: 'o', label: 'optimise', col: 1, status: st(1) },
          { id: 'e', label: 'execute', col: 2, status: st(2) },
        ]}
        edges={[
          ['p', 'o'],
          ['o', 'e'],
        ]}
        show={flow}
      />

      <Box x={500} y={330} w={860} h={60} label={SQL} mono labelSize="sm" tone="ink" fill="surface" show={s <= 1} />
      <Label x={500} y={440} size="sm" tone="muted" wrap={760} show={s === 0} delay={0.8}>
        no word here says &quot;use the index&quot; or &quot;read the whole table&quot;
      </Label>

      {/* step 1: parse tree */}
      <Tree root={PARSE} x={500} y={440} levelGap={110} nodeGap={30} keyW={150} show={s === 1} delay={0.4} />
      <Label x={830} y={440} size="xs" tone="muted" wrap={240} show={s === 1} delay={1.4}>
        catalog check: users exists, has name and email
      </Label>

      {/* steps 2-3: candidate plans */}
      <Box x={270} y={400} w={400} h={110} label="plan A: sequential scan" sub="read every row, keep matching email" labelSize="sm" tone={s === 3 ? 'danger' : 'ink'} fill="soft" show={s === 2 || s === 3} delay={s === 2 ? 0.4 : 0} />
      <Box x={730} y={400} w={400} h={110} label="plan B: index scan" sub="search the B+ tree on email, fetch 1 row" labelSize="sm" tone={s === 3 ? 'success' : 'ink'} fill="soft" show={s === 2 || s === 3} delay={s === 2 ? 1 : 0} glow={s === 3} glowTone="success" />
      <Box x={500} y={560} w={700} h={70} label="statistics: users ≈ 1,000,000 rows · email values all distinct" labelSize="sm" tone="info" fill="soft" show={s === 2 || s === 3} delay={s === 2 ? 1.8 : 0} />
      <Label x={270} y={650} size="md" tone="danger" show={s === 3} delay={0.6}>
        ≈ 10,000 pages
      </Label>
      <Label x={730} y={650} size="md" tone="success" show={s === 3} delay={1.2}>
        ≈ 4 pages
      </Label>
      <Label x={500} y={712} size="xs" tone="faint" show={s === 3} delay={1.6}>
        estimated costs, illustrative
      </Label>

      {/* step 4: the executor's operator tree */}
      <Box x={500} y={340} w={360} h={64} label="client" labelSize="sm" tone="ink" fill="surface" show={s === 4} />
      <Box x={500} y={460} w={360} h={64} label="Project" sub="keep only name" labelSize="sm" tone="accent" fill="soft" show={s === 4} delay={0.2} />
      <Box x={500} y={600} w={360} h={64} label="Index Scan" sub="users_email_idx" labelSize="sm" tone="accent" fill="soft" show={s === 4} delay={0.4} />
      <Arrow from={[300, 440]} to={[300, 600]} tone="faint" label="next row?" labelSize="xs" labelOffset={-50} show={s === 4} delay={0.8} />
      {s === 4 && <Travel key="row1" path={[[500, 568], [500, 492]]} label="row" size="xs" tone="warning" absorb duration={1} delay={1.4} />}
      {s === 4 && <Travel key="row2" path={[[500, 428], [500, 372]]} label="'Asha'" size="xs" tone="warning" absorb duration={1} delay={2.6} />}
      <Label x={830} y={530} size="xs" tone="muted" wrap={220} show={s === 4} delay={3.4}>
        rows stream up one at a time
      </Label>

      {/* step 5: seeing the plan */}
      <Box x={500} y={260} w={800} h={60} label="EXPLAIN SELECT name FROM users WHERE email = …" mono labelSize="sm" tone="ink" fill="surface" show={s === 5} />
      <Box x={500} y={380} w={800} h={90} label="Index Scan using users_email_idx on users" sub="estimated rows = 1" mono labelSize="sm" tone="success" fill="soft" show={s === 5} delay={0.8} />
      <Label x={500} y={500} size="sm" tone="muted" wrap={800} show={s === 5} delay={1.6}>
        EXPLAIN ANALYZE also runs it and shows actual rows
      </Label>
      <Label x={500} y={580} size="sm" tone="danger" wrap={800} show={s === 5} delay={2.4}>
        stale statistics → wrong estimates → a bad plan
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 6} delay={0.2}>
        Parse into a tree and check names; the optimiser costs candidate plans using statistics and picks the cheapest; the executor runs a tree of operators that stream rows upward.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'From SQL text to rows',
  steps: [
    { caption: 'SQL describes **what** you want, never **how**. Turning this sentence into actual disk reads takes three stages: **parse**, **optimise**, **execute**.', duration: 9000 },
    { caption: 'The **parser** builds a **parse tree**: what to return, from which table, under which condition. Typos fail here. Then every name is checked against the **catalog**, the database\'s record of its own tables and columns.', duration: 12500 },
    { caption: 'The **optimiser** lists **plans** that give the same answer: read the whole table and filter, or search the B+ tree index on email. It consults **statistics** about the table: row counts, distinct values.', duration: 12000 },
    {
      caption: 'It estimates each plan\'s **cost**, mostly pages read. One matching row out of a million: the index scan needs a handful of pages, the full scan thousands. The **cheapest plan wins**.',
      duration: 11500,
      checkpoint: {
        prompt: 'users has about a million rows and each email is unique. Which plan will the optimiser pick?',
        options: ['Sequential scan: always safest', 'Index scan on email', 'Whichever is written first in the SQL'],
        answer: 1,
        explanation: 'Its estimate says the index scan reads a few pages against thousands. If most rows matched, the full scan could win instead.',
      },
    },
    { caption: 'The **executor** runs the plan as a tree of **operators**. Each asks the one below for its **next row**, does its bit, and passes the row up. Rows stream to you one at a time.', duration: 11500 },
    { caption: '`EXPLAIN` prints the chosen plan with estimated rows; `EXPLAIN ANALYZE` runs it and adds the actual rows. If the statistics are stale, the estimates are wrong and the plan can be bad.', duration: 11000 },
    { caption: 'The interview answer: the query is parsed and checked against the catalog, the optimiser compares candidate plans by estimated cost from statistics and picks the cheapest, and the executor runs it as an operator tree that streams rows.', duration: 12000 },
  ],
  Scene,
});
