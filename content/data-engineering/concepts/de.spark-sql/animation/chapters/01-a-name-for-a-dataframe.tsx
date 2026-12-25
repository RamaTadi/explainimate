'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the DataFrame accent · the session catalog (names) muted · the view name in flight warning
 *   SQL and DataFrame code ink · the shared plan success · the session ending danger
 */

const SETUP = 'df = spark.read.parquet("orders")\ndf.createOrReplaceTempView("orders")';
const SQL = 'SELECT city, SUM(amount)\nFROM orders\nGROUP BY city';
const API = 'df.groupBy("city")\n  .sum("amount")';

const DF: [number, number] = [200, 330];
const CAT: [number, number] = [700, 330];
const SQL_X = 50;
const API_X = 520;
const CODE_Y = 410;
const PLAN: [number, number] = [500, 668];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const ended = s === 6;

  return (
    <>
      <SceneTitle sub="register a DataFrame under a name, then query it with SQL">Spark SQL and temp views</SceneTitle>

      <CodeBlock x={60} y={140} w={880} code={SETUP} highlight={c.pick({ 0: [1], 1: [2], 2: [] })} reveal={s === 0 ? 1 : 2} />

      {/* the DataFrame */}
      <Box x={DF[0]} y={DF[1]} w={260} h={90} label="df" sub="a DataFrame" mono tone="accent" fill="soft" glow={s === 0} opacity={ended ? 0.3 : 1} />

      {/* the session catalog */}
      <Box x={CAT[0]} y={CAT[1]} w={380} h={90} tone={ended ? 'danger' : 'muted'} fill="surface" dashed={ended} show={s >= 1} tag="names in this session">
        <Label y={0} size="sm" mono tone={ended ? 'danger' : 'ink'} show={s >= 1} delay={s === 1 ? 1.3 : 0}>
          {ended ? 'session ended: no names' : 'orders → df'}
        </Label>
      </Box>
      {s === 1 && <Travel path={[[DF[0] + 130, DF[1]], [CAT[0] - 190, CAT[1]]]} label="orders" tone="warning" duration={1.1} delay={0.2} absorb />}
      <Arrow from={[CAT[0] - 190, CAT[1]]} to={[DF[0] + 130, DF[1]]} tone="muted" dashed trim={6} show={s >= 1 && !ended} delay={s === 1 ? 1.3 : 0} label="points at" labelOffset={-22} />

      {/* SQL and DataFrame API */}
      <CodeBlock x={SQL_X} y={CODE_Y} w={430} lang="sql" code={SQL} title="spark.sql(...)" highlight={s === 2 ? [2] : []} show={s >= 2 && s <= 5} />
      {s === 2 && <Travel path={[[CAT[0] - 100, CAT[1] + 45], [CAT[0] - 100, 390], [SQL_X + 250, 390], [SQL_X + 250, CODE_Y + 70]]} label="orders = df" tone="warning" duration={1.3} delay={0.6} absorb />}
      <CodeBlock x={API_X} y={CODE_Y} w={430} code={API} title="the DataFrame API" show={s >= 3 && s <= 5} />

      {/* one plan */}
      <Arrow from={[SQL_X + 215, CODE_Y + 196]} to={[PLAN[0] - 120, PLAN[1] - 36]} tone="success" trim={6} show={s >= 4 && s <= 5} />
      <Arrow from={[API_X + 215, CODE_Y + 154]} to={[PLAN[0] + 120, PLAN[1] - 36]} tone="success" trim={6} show={s >= 4 && s <= 5} />
      <Box x={PLAN[0]} y={PLAN[1]} w={640} h={70} labelSize="sm" label="one plan: scan orders → sum per city" tone="success" fill="soft" glow={s === 4} show={s >= 4 && s <= 5} delay={s === 4 ? 0.8 : 0} />
      <Label x={PLAN[0]} y={PLAN[1] + 58} size="sm" tone="success" show={s === 5} delay={0.4} mono>
        spark.sql(...) returns a DataFrame → .filter(...)
      </Label>

      <Label x={500} y={540} size="sm" tone="danger" wrap={760} show={ended} delay={0.6}>
        The view was never saved anywhere. To keep a table for other jobs, write the data out as a table.
      </Label>

      <Label x={500} y={560} size="md" tone="ink" wrap={860} show={s === 7} delay={0.3}>
        A temp view is a session-scoped name, not a copy. SQL and the DataFrame API compile to the same plan.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A name for a DataFrame',
  steps: [
    { caption: 'You have a DataFrame `df` read from the `orders` files. SQL cannot see Python variables, so a query cannot say `FROM df` yet.', duration: 8500 },
    {
      caption: '`createOrReplaceTempView("orders")` stores a **name** in the current session: `orders` now points at `df`. It copies no data; it is only a label for the DataFrame and the steps that build it.',
      duration: 11000,
      checkpoint: {
        prompt: 'What does `createOrReplaceTempView("orders")` do to the data?',
        options: ['Copies it into a new SQL table', 'Saves it to storage so other jobs can read it', 'Nothing: it only gives the DataFrame a name'],
        answer: 2,
        explanation: 'A temp view is a name in the session that points at the DataFrame. No rows are copied or written.',
      },
    },
    { caption: '`spark.sql(...)` runs a normal SQL query. When Spark meets `FROM orders`, it looks the name up and finds `df`.', duration: 9000 },
    { caption: 'The same question written with the **DataFrame API**: group the rows by city and sum the amounts.', duration: 7500 },
    { caption: 'Before anything runs, Spark turns both versions into the **same plan**: read the orders, sum per city. Same work, same speed, same result. Pick whichever is clearer to read.', duration: 11000 },
    { caption: '`spark.sql` gives back a DataFrame, so you can keep chaining DataFrame methods on it, or register it as another view. Many pipelines mix SQL and DataFrame code this way.', duration: 10000 },
    { caption: 'A temp view lives only in the **session**, your running Spark program. When the program ends, the name `orders` is gone, because nothing was ever saved.', duration: 9500 },
    { caption: 'Interview answer: register the DataFrame with `createOrReplaceTempView`, then call `spark.sql`. The view is a session-scoped name, not a copy. SQL and the DataFrame API compile to the same plan, and `spark.sql` returns a DataFrame, so they mix freely.', duration: 12000 },
  ],
  Scene,
});
