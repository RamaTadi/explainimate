'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const GOOD = "SELECT name\nFROM customers\nWHERE city = 'Pune'\nORDER BY name;";
const TYPO = "SELECT name\nFROM customers\nWHERE city = 'Pune'\nORDR BY name;";

const STATIONS = [
  { id: 'parse', x: 190, title: '1  parse', sub: 'valid? what is asked?' },
  { id: 'plan', x: 500, title: '2  plan', sub: 'cheapest way?' },
  { id: 'exec', x: 810, title: '3  execute', sub: 'run the plan' },
] as const;
const SY = 370;

const PARTS = [
  { label: 'SELECT', sub: 'name', x: 140 },
  { label: 'FROM', sub: 'customers', x: 380 },
  { label: 'WHERE', sub: "city = 'Pune'", x: 620 },
  { label: 'ORDER BY', sub: 'name', x: 860 },
] as const;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const active = c.pick<number>({ 0: -1, 1: 0, 3: 1, 5: 2, 6: -1 });
  const final = c.at(7);
  const planX = c.pick({ 4: 500, 5: 280 });

  const stationTone = (i: number): Tone => {
    if (s === 2) return i === 0 ? 'danger' : 'faint';
    if (i === active) return 'accent';
    if (active > i) return 'success';
    return 'ink';
  };

  return (
    <>
      <SceneTitle sub="what happens between Enter and the rows">Parse, plan, execute</SceneTitle>

      <CodeBlock x={40} y={130} w={500} lineH={38} lang="sql" code={s === 2 ? TYPO : GOOD} highlight={s === 2 ? [4] : []} highlightTone="danger" show={!final} />
      <Label x={580} y={200} anchor="start" size="sm" tone="muted" wrap={380} show={c.during(0, 0)}>
        You press Enter and two names come back. What happened in between?
      </Label>

      {/* stations */}
      {STATIONS.map((st, i) => (
        <Box key={st.id} x={st.x} y={SY} w={250} h={84} label={st.title} sub={st.sub} labelSize="md" tone={stationTone(i)} fill={i === active || (s === 2 && i === 0) ? 'soft' : 'surface'} glow={i === active && (s === 4 || s === 5)} show={!final} delay={i * 0.12} />
      ))}
      <Arrow from={[315, SY]} to={[375, SY]} tone="faint" show={!final} trim={[2, 2]} />
      <Arrow from={[625, SY]} to={[685, SY]} tone="faint" show={!final} trim={[2, 2]} />

      {/* parse tree */}
      <Box x={500} y={490} w={180} h={60} label="query" mono labelSize="sm" tone="accent" fill="soft" show={c.during(1, 1)} />
      {PARTS.map((p, i) => (
        <Box key={p.label} x={p.x} y={630} w={220} h={90} label={p.label} sub={p.sub} mono labelSize="sm" fill="surface" show={c.during(1, 1)} delay={0.1 + i * 0.1} />
      ))}
      {PARTS.map((p, i) => (
        <Arrow key={`a-${p.label}`} from={[500, 520]} to={[p.x, 585]} tone="faint" head="none" show={c.during(1, 1)} delay={0.1 + i * 0.1} />
      ))}
      <Label x={60} y={710} anchor="start" size="xs" tone="faint" show={c.during(1, 1)}>
        parse tree · names checked: customers, name, city all exist
      </Label>

      {/* error */}
      <Label x={60} y={520} anchor="start" size="sm" mono weight={600} tone="danger" show={c.during(2, 2)}>
        ERROR:  syntax error at or near "ORDR"
      </Label>
      <Label x={60} y={600} anchor="start" size="sm" tone="muted" wrap={880} show={c.during(2, 2)}>
        Stopped at parse: no plan is made and no row is read. A misspelled column fails here too: column "nme" does not exist.
      </Label>

      {/* candidate plans */}
      <Box x={280} y={560} w={420} h={190} tone={s === 3 ? 'success' : 'ink'} fill="soft" show={c.during(3, 3)}>
        <Label y={-45} size="sm" weight={650} wrap={370}>
          A: read every row, keep Pune, sort
        </Label>
        <Label y={45} size="sm" tone="success" wrap={370}>
          estimated cost: low (4 rows in the table)
        </Label>
      </Box>
      <Box x={720} y={560} w={420} h={190} tone="faint" fill="surface" show={c.during(3, 3)} delay={0.15}>
        <Label y={-45} size="sm" weight={650} tone="muted" wrap={370}>
          B: look up Pune in an index on city
        </Label>
        <Label y={45} size="sm" tone="muted" wrap={370}>
          not possible: no index on city
        </Label>
      </Box>
      <Label x={500} y={705} size="xs" tone="faint" show={c.during(3, 3)}>
        costs are estimated from statistics: row counts and how values are spread
      </Label>

      {/* plan tree */}
      <Box x={planX} y={500} w={340} h={70} label="Sort" sub="by name" labelSize="sm" tone={s === 5 ? 'accent' : 'ink'} fill="soft" show={c.during(4, 5)} />
      <Box x={planX} y={650} w={340} h={80} label="Seq Scan on customers" sub="filter: city = 'Pune'" labelSize="sm" tone={s === 5 ? 'accent' : 'ink'} fill="soft" show={c.during(4, 5)} />
      <Arrow from={[planX, 610]} to={[planX, 535]} tone={s === 5 ? 'accent' : 'faint'} show={c.during(4, 5)} trim={[2, 4]} />
      <Label x={720} y={520} anchor="start" size="sm" tone="muted" wrap={260} show={c.during(4, 4)}>
        the plan: a tree of steps. EXPLAIN shows it.
      </Label>
      <Label x={720} y={640} anchor="start" size="xs" tone="faint" wrap={260} show={c.during(4, 4)}>
        Seq Scan = sequential scan: read every row
      </Label>

      {/* execute */}
      <Label x={490} y={650} anchor="start" size="sm" tone="accent" show={c.during(5, 5)}>
        4 rows read → 2 kept
      </Label>
      <Label x={490} y={500} anchor="start" size="sm" tone="accent" show={c.during(5, 5)}>
        sorted →
      </Label>
      <Table x={700} y={480} label="result (temporary)" columns={['name']} colW={[200]} rowH={46} rows={[['Asha'], ['Chen']]} highlightRows={{ 0: 'success', 1: 'success' }} show={c.during(5, 5)} delay={0.4} />

      {/* what vs how */}
      <Label x={60} y={500} anchor="start" size="md" weight={650} show={c.during(6, 6)}>
        SQL says what. The plan says how.
      </Label>
      <Label x={60} y={580} anchor="start" size="sm" tone="muted" wrap={880} show={c.during(6, 6)}>
        The logical order (FROM, WHERE, SELECT, ORDER BY) gives the meaning. The plan may do the work differently, for example using an index to apply WHERE while reading, as long as the result is the same.
      </Label>
      <Label x={60} y={680} anchor="start" size="sm" weight={620} tone="success" wrap={880} show={c.during(6, 6)}>
        Slow query? Read its plan with EXPLAIN before rewriting the SQL.
      </Label>

      {/* summary */}
      {STATIONS.map((st, i) => (
        <Box key={`f-${st.id}`} x={st.x} y={330} w={270} h={200} tone="accent" fill="soft" show={final} delay={i * 0.15}>
          <Label y={-60} size="md" weight={650}>
            {st.title}
          </Label>
          <Label y={20} size="sm" wrap={230}>
            {['check grammar and names; build a parse tree', 'estimate costs; pick the cheapest plan', 'run the plan; stream rows back'][i]!}
          </Label>
        </Box>
      ))}
      <Label x={500} y={540} size="sm" weight={620} tone="muted" show={final} delay={0.5}>
        Errors in the text stop at parse. Speed is decided by the plan.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Three stations between text and rows',
  steps: [
    { caption: 'You send this query and get back Asha and Chen. Between the text and the rows, the database does three jobs in order: **parse**, **plan**, **execute**.', duration: 7000 },
    { caption: '**Parse** reads the text, checks the grammar and builds a **parse tree**: one branch per part of the query. It also checks that the table and columns exist.', duration: 8000 },
    {
      caption: 'A typo never gets further than parse: the query is rejected before any plan is made or any row is read.',
      checkpoint: {
        prompt: 'The query says `ORDR BY name`. Which stage rejects it?',
        options: ['parse', 'plan', 'execute'],
        answer: 0,
        explanation: 'The grammar is checked first, so the syntax error stops the query at parse and no data is touched.',
      },
      duration: 7500,
    },
    { caption: '**Plan**: SQL says what you want, not how. The **planner** (also called the optimizer) lists the ways to get the same rows and estimates each one\'s cost from **statistics**: stored row counts and how values are spread.', duration: 9500 },
    { caption: 'It picks the cheapest and the result is a **plan**, a tree of steps: sort the rows that a full scan of customers keeps. `EXPLAIN` prints this tree.', duration: 8000 },
    { caption: '**Execute**: the executor runs the plan from the bottom up. The scan reads 4 rows, the filter keeps 2, the sort orders them, and the rows stream back.', duration: 8000 },
    { caption: 'The SQL text gives the meaning; the plan decides the speed. The same query can be fast with one plan and slow with another, so with a slow query, read the plan first.', duration: 8500 },
    { caption: 'Interview answer: parse checks the text and builds a tree, the planner picks the cheapest plan from estimated costs, the executor runs it and streams rows. SQL says what; the plan says how.', duration: 8500 },
  ],
  Scene,
});
