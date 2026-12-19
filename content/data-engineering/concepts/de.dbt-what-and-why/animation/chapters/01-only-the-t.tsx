'use client';
import { Arrow, Box, CodeBlock, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   other tools (extract, load) muted · dbt and what you write accent
 *   the warehouse info · SQL text in flight warning · the built result success
 */

const MODEL = `-- models/daily_revenue.sql
select order_date, sum(amount) as revenue
from raw.orders
group by order_date`;
const COMPILED = `create view analytics.daily_revenue as
select order_date, sum(amount) as revenue
from raw.orders
group by order_date`;

const ELT = [
  { key: 'E', x: 190, label: 'extract', sub: 'ingestion tool' },
  { key: 'L', x: 500, label: 'load', sub: 'ingestion tool' },
  { key: 'T', x: 810, label: 'transform', sub: 'dbt' },
];

const DBT_X = 870;
const DBT_Y = 260;
const WH_Y = 500;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const work = s >= 1 && s <= 3;

  return (
    <>
      <SceneTitle sub="data build tool: SQL files in, warehouse tables out">What dbt is</SceneTitle>

      {/* ELT: where dbt sits */}
      {ELT.map((st, i) => {
        const isT = st.key === 'T';
        const tone: Tone = isT ? 'accent' : 'muted';
        return <Box key={st.key} x={st.x} y={260} w={240} h={84} label={st.label} sub={st.sub} tone={tone} fill={isT ? 'soft' : 'surface'} glow={isT} show={s === 0} delay={i * 0.4} />;
      })}
      {[0, 1].map((i) => <Arrow key={i} from={[ELT[i]!.x, 260]} to={[ELT[i + 1]!.x, 260]} trim={124} tone="faint" show={s === 0} delay={0.4 + i * 0.4} />)}
      <Label x={500} y={400} size="md" tone="accent" show={s === 0} delay={1.6}>
        dbt does only the T, inside the warehouse
      </Label>
      <Label x={500} y={450} size="sm" tone="muted" wrap={820} show={s === 0} delay={2}>
        raw data is already loaded when dbt starts
      </Label>

      {/* what you write, and what dbt sends */}
      <CodeBlock x={30} y={170} w={700} lineH={40} lang="sql" title="you write" code={MODEL} highlight={c.pick({ 1: [2, 3, 4], 2: [], 3: [] })} show={work} />
      <CodeBlock x={30} y={430} w={700} lineH={40} lang="sql" title="dbt compiles" code={COMPILED} highlight={[1]} show={s >= 2 && s <= 3} delay={s === 2 ? 1 : 0} />
      <Label x={380} y={400} size="sm" tone="muted" show={s === 1} delay={0.8}>
        one SELECT, one file: a model
      </Label>

      <Box x={DBT_X} y={DBT_Y} w={200} h={84} label="dbt" sub={s === 1 ? 'reads models' : 'compiles, sends'} tone="accent" fill="soft" glow={s === 2} show={work} />
      <Arrow from={[730, DBT_Y]} to={[DBT_X - 100, DBT_Y]} trim={[4, 6]} tone="faint" label="dbt run" labelSize="xs" show={work} />
      <NetNode kind="db" x={DBT_X} y={WH_Y} size={96} label="warehouse" sub={s === 3 ? 'view built' : undefined} tone={s === 3 ? 'success' : 'info'} glow={s === 3} show={work} />
      {s === 3 && <Travel key="sql" path={[[DBT_X, DBT_Y + 42], [DBT_X, WH_Y - 60]]} label="SQL text" tone="warning" absorb duration={1.2} />}
      <Label x={500} y={700} size="sm" tone="info" wrap={900} show={s === 3} delay={1.4}>
        the warehouse reads and computes; rows never pass through dbt
      </Label>

      {/* why teams use it */}
      <Table
        x={100}
        y={200}
        label="why teams use dbt"
        columns={['before', 'with dbt']}
        colW={[360, 440]}
        rowH={68}
        rows={[
          ['scripts run by hand', 'model files in git, reviewed'],
          ['order kept in your head', 'order from dependencies'],
          ['checks done ad hoc', 'tests next to the SQL'],
          ['knowledge in people', 'generated docs'],
        ]}
        highlightCols={{ 1: 'accent' }}
        show={s === 4}
      />

      {/* summary */}
      <Box x={500} y={400} w={880} h={240} tone="accent" fill="soft" show={s === 5}>
        <Label y={-70} size="md">dbt = the T of ELT</Label>
        <Label y={-15} size="sm" tone="muted">you write SELECTs; dbt compiles them to CREATE VIEW / TABLE</Label>
        <Label y={25} size="sm" tone="info">the warehouse does the computing</Label>
        <Label y={65} size="sm" tone="muted">no extract, no load: other tools do those</Label>
      </Box>
    </>
  );
}

export default defineChapter({
  title: 'Only the T of ELT',
  steps: [
    { caption: 'In **ELT**, an ingestion tool extracts data from sources and loads it raw into the warehouse. **dbt** (data build tool) handles only the last letter: the **transform**.', duration: 10000 },
    { caption: 'You write each transformation as a single `SELECT` in its own `.sql` file. dbt calls that file a **model**. No `CREATE`, no `INSERT`: just what the result should contain.', duration: 10000 },
    { caption: 'On `dbt run`, dbt **compiles** the model: it wraps the `SELECT` in a statement that saves the result, named after the file: `create view analytics.daily_revenue as ...`.', duration: 10500 },
    {
      caption: 'dbt sends that SQL text to the warehouse, and the **warehouse** does the work: it reads `raw.orders`, computes the totals and saves the result. The rows never pass through dbt.',
      duration: 11000,
      checkpoint: {
        prompt: 'dbt has compiled the SQL. Where are the rows of raw.orders actually read and summed?',
        options: ['Inside dbt, on the machine that runs it', 'Inside the warehouse', 'In the ingestion tool'],
        answer: 1,
        explanation: 'dbt only sends SQL text. The warehouse executes it, so the data stays where it already is.',
      },
    },
    { caption: 'Why teams use it: SQL becomes **files in git** with review and history, dbt works out the **run order**, and **tests** and **docs** sit next to the SQL.', duration: 10000 },
    { caption: 'The interview answer: dbt is the transformation layer of ELT. You write SELECT models, dbt compiles them and the warehouse runs them. dbt never extracts or loads data.', duration: 9500 },
  ],
  Scene,
});
