'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   a table (data asset) info · a task (unit of work) accent
 *   built and fresh success · stale (input changed since it was built) warning
 *   Prefect flow ink · managed / cloud options muted
 */

const AIRFLOW = `extract = PythonOperator(
    task_id="extract", ...)
clean = PythonOperator(
    task_id="clean", ...)
aggregate = PythonOperator(
    task_id="aggregate", ...)
extract >> clean >> aggregate`;

const DAGSTER = `@asset
def raw_orders():
    return read_api()

@asset
def clean_orders(raw_orders):
    return dedupe(raw_orders)

@asset
def daily_revenue(clean_orders):
    return total_by_day(clean_orders)`;

const PREFECT = `@flow
def daily_revenue():
    raw = extract()
    cleaned = clean(raw)
    aggregate(cleaned)`;

const NX = 780;
const NY = [230, 370, 510];
const NW = 290;
const TABLES = ['raw_orders', 'clean_orders', 'daily_revenue'];
const TASKS = ['extract', 'clean', 'aggregate'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const graph = s <= 4;
  const taskView = s === 1 || s === 4;
  const assetView = s === 2 || s === 3;

  const node = (i: number): { label: string; sub: string; tone: Tone } => {
    if (taskView) return { label: TASKS[i]!, sub: s === 4 ? 'a plain function call' : 'task · success 02:14', tone: s === 4 ? 'ink' : 'accent' };
    if (s === 3) return i === 0 ? { label: TABLES[i]!, sub: 'new data at 09:00', tone: 'success' } : { label: TABLES[i]!, sub: 'stale: input changed', tone: 'warning' };
    if (s === 2) return { label: TABLES[i]!, sub: 'asset · built 02:14', tone: 'info' };
    return { label: TABLES[i]!, sub: 'a table', tone: 'info' };
  };

  return (
    <>
      <SceneTitle sub="same job, three ways to describe it">Tasks or tables?</SceneTitle>

      <Label x={40} y={300} size="md" tone="muted" anchor="start" wrap={520} show={s === 0}>
        The job: read orders from an API, clean them, sum revenue per day. Three tables, each built from the one before.
      </Label>

      <CodeBlock x={40} y={150} w={520} lineH={34} size="xs" title="Airflow: tasks" code={AIRFLOW} highlight={[7]} show={s === 1} />
      <CodeBlock x={40} y={140} w={520} lineH={30} size="xs" title="Dagster: assets" code={DAGSTER} highlight={c.pick({ 2: [6, 10], 3: [] })} show={assetView} />
      <CodeBlock x={40} y={150} w={520} lineH={36} size="xs" title="Prefect: a flow" code={PREFECT} highlight={[3, 4, 5]} show={s === 4} />

      {/* the graph on the right */}
      {[0, 1, 2].map((i) => {
        const n = node(i);
        return (
          <Box key={`n${i}`} x={NX} y={NY[i]} w={NW} h={78} label={n.label} sub={n.sub} labelSize="sm" mono tone={n.tone} fill="soft" glow={s === 3 && i > 0} glowTone="warning" show={graph} delay={s === 0 ? 0.4 + i * 0.4 : 0} />
        );
      })}
      {[0, 1].map((i) => (
        <Arrow key={`a${i}`} from={[NX, NY[i]! + 39]} to={[NX, NY[i + 1]! - 39]} trim={[4, 4]} tone={s === 2 ? 'info' : s === 3 ? 'warning' : 'faint'} width={s === 2 ? 'bold' : 'base'} draw={s === 2} show={graph} delay={s === 2 ? 1.6 + i * 0.6 : 0} />
      ))}

      <Label x={NX} y={620} size="xs" tone="muted" wrap={380} show={s === 1} delay={0.8}>
        knows the tasks ran; the tables are side effects
      </Label>
      <Label x={NX} y={620} size="xs" tone="info" wrap={380} show={s === 2} delay={2.8}>
        arrows come from the function inputs
      </Label>
      <Label x={NX} y={620} size="xs" tone="warning" wrap={380} show={s === 3} delay={0.8}>
        it knows what is stale: rebuild just those two
      </Label>
      <Label x={NX} y={620} size="xs" tone="muted" wrap={380} show={s === 4} delay={0.8}>
        order = order of the calls; easy to make dynamic
      </Label>

      {/* step 5: managed and cloud options */}
      <Box x={500} y={250} w={820} h={90} label="managed Airflow" sub="the cloud runs the scheduler and workers for you" labelSize="sm" tone="muted" fill="soft" show={s === 5} delay={0.2} />
      <Box x={500} y={370} w={820} h={90} label="cloud workflow services" sub="chain cloud functions and jobs as steps" labelSize="sm" tone="muted" fill="soft" show={s === 5} delay={0.8} />
      <Box x={500} y={490} w={820} h={90} label="cron" sub="one script, a clock, no dependencies" labelSize="sm" tone="muted" fill="soft" show={s === 5} delay={1.4} />
      <Label x={500} y={610} size="sm" tone="accent" wrap={880} show={s === 5} delay={2.2}>
        choose by team skills, integrations and whether you need lineage
      </Label>

      <Box x={500} y={420} w={880} h={230} tone="accent" fill="soft" show={s === 6}>
        <Label y={-72} size="sm">all of them: a DAG on a schedule, retries, run history</Label>
        <Label y={-30} size="sm" tone="muted">Airflow wires tasks: a &gt;&gt; b &gt;&gt; c</Label>
        <Label y={6} size="sm" tone="muted">Dagster declares tables; inputs make the arrows</Label>
        <Label y={42} size="sm" tone="muted">Prefect runs a plain Python flow</Label>
        <Label y={82} size="sm" tone="accent">pick by team and needs, not by fashion</Label>
      </Box>
    </>
  );
}

export default defineChapter({
  title: 'Tasks or tables',
  steps: [
    { caption: 'One job: read orders from an API, clean them, sum revenue per day. It produces three tables, each built from the one before. Every orchestrator can run it; they differ in how you describe it.', duration: 10000 },
    { caption: 'In **Airflow** the graph is made of **tasks**, units of work, and you wire their order yourself with `>>`. Airflow knows "task clean succeeded at 02:14"; the tables the tasks write are side effects it does not track.', duration: 12500 },
    {
      caption: 'In **Dagster** the graph is made of **assets**, the tables you want to exist, each with the function that builds it. `clean_orders(raw_orders)` takes raw_orders as its input, and that input *is* the arrow.',
      duration: 13000,
      checkpoint: {
        prompt: 'In an asset-centric tool you write `def clean_orders(raw_orders): ...` and never write `>>`. Where does the arrow between the two tables come from?',
        options: ['From the order of the functions in the file', 'From each function\'s inputs: clean_orders(raw_orders) depends on raw_orders', 'From the schedule'],
        answer: 1,
        explanation: 'A function that takes raw_orders as a parameter needs that table first, so the graph is inferred from the inputs.',
      },
    },
    { caption: 'Because it tracks tables, an asset-centric orchestrator knows that raw_orders got new data at 09:00 after the others were built, so clean_orders and daily_revenue are **stale**. It can rebuild just those, and show **lineage**: which table is built from which.', duration: 13000 },
    { caption: 'In **Prefect** a **flow** is an ordinary Python function with a decorator. The order of the steps is simply the order of the calls, which makes dynamic work easy, like one task per file found at run time.', duration: 11500 },
    { caption: 'You can also let someone else run it. Cloud providers offer **managed Airflow** and their own workflow services. For a single script with no dependencies, plain **cron**, a clock-based scheduler built into most servers, is enough.', duration: 11500 },
    { caption: 'The interview answer: all orchestrators run DAGs on a schedule with retries. Airflow wires tasks; Dagster declares tables and infers the graph, so it knows what is stale; Prefect runs plain Python flows. Pick by team skills and needs.', duration: 11500 },
  ],
  Scene,
});
