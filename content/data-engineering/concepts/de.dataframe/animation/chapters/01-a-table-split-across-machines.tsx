'use client';
import { CodeBlock, Label, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the DataFrame and its schema accent · executors info · rows kept success
 *   rows dropped danger · the SQL version muted until it is the subject
 */

const PY = 'df = spark.read.parquet("orders")\nbig = df.filter(df.amount > 100)\nout = big.select("city", "amount")';
const SQL = 'SELECT city, amount FROM orders WHERE amount > 100';

type Row = [number, string, number];
const P: Row[][] = [
  [
    [1, 'Pune', 250],
    [2, 'Delhi', 80],
    [3, 'Pune', 40],
  ],
  [
    [4, 'Goa', 120],
    [5, 'Delhi', 300],
    [6, 'Goa', 90],
  ],
];
const LANE_X = [40, 510];
const TABLE_Y = 408;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const filtered = s >= 4;
  const selected = s >= 5;

  const rowsOf = (part: Row[]) => (filtered ? part.filter((r) => r[2] > 100) : part);
  const cols = selected ? ['city', 'amount'] : ['id', 'city', 'amount'];
  const widths = selected ? [140, 140] : [80, 130, 130];

  return (
    <>
      <SceneTitle sub="named, typed columns · rows split across executors">A Spark DataFrame</SceneTitle>

      <CodeBlock x={60} y={140} w={880} code={PY} highlight={c.pick({ 0: [1], 1: [1], 3: [2], 5: [3], 6: [], 8: [] })} focus={s >= 3 && s <= 5} show={s <= 6} />

      {/* executors */}
      {[0, 1].map((e) => (
        <Swimlane key={e} x={LANE_X[e]!} y={320} w={450} h={300} title={`executor ${e + 1}`} sub={`holds partition ${e + 1}`} tone="info" active={s === 2 || s === 4} show={s >= 2} />
      ))}

      {/* partitions of the DataFrame */}
      {[0, 1].map((e) => {
        const rows = rowsOf(P[e]!);
        const keepHi: Record<number, Tone> = {};
        if (s === 3) P[e]!.forEach((r, i) => (keepHi[i] = r[2] > 100 ? 'success' : 'danger'));
        const dims = s === 3 ? P[e]!.map((r, i) => (r[2] > 100 ? -1 : i)).filter((i) => i >= 0) : [];
        return (
          <Table
            key={e}
            x={LANE_X[e]! + 50}
            y={TABLE_Y}
            columns={cols}
            colW={widths}
            rows={rows.map((r) => (selected ? [r[1], r[2]] : [...r]))}
            rowKeys={rows.map((r) => r[0])}
            highlightRows={keepHi}
            dimRows={dims}
            highlightCols={s === 1 ? { 0: 'accent', 1: 'accent', 2: 'accent' } : {}}
          />
        );
      })}

      <Label x={500} y={672} size="sm" tone="accent" show={s === 0} delay={0.6}>
        one DataFrame called df, 6 rows, 3 named columns
      </Label>
      <Label x={500} y={672} size="sm" mono tone="accent" show={s === 1} delay={0.4}>
        schema: id int · city string · amount int
      </Label>
      <Label x={500} y={672} size="sm" tone="info" show={s === 2} delay={0.6}>
        partitions: chunks of rows, each on a different executor
      </Label>
      <Label x={500} y={672} size="sm" tone="success" show={s === 4} delay={0.5}>
        each executor filters only its own rows, at the same time
      </Label>
      <Label x={500} y={672} size="sm" tone="accent" show={s === 5} delay={0.5}>
        id is gone: select keeps only city and amount
      </Label>

      {/* dropped rows leaving */}
      {s === 4 &&
        P.flatMap((part, e) =>
          part
            .map((r, i) => ({ r, i }))
            .filter(({ r }) => r[2] <= 100)
            .map(({ r, i }) => <Travel key={`${e}-${r[0]}`} path={[[LANE_X[e]! + 225, TABLE_Y + 75 + i * 50], [LANE_X[e]! + 420, TABLE_Y + 75 + i * 50]]} label={`${r[2]}`} tone="danger" duration={0.8} delay={0.1} absorb />),
        )}

      {/* the SQL version */}
      <CodeBlock x={60} y={636} w={880} lang="sql" code={SQL} highlight={[1]} show={s === 6} delay={0.3} title="the same query in SQL: same plan, same rows" />

      <Label x={500} y={190} size="md" tone="ink" show={s === 7} delay={0.3}>
        Dataset = a typed DataFrame (Scala and Java)
      </Label>
      <Label x={500} y={250} size="sm" tone="muted" show={s === 7} delay={0.6}>
        each row is an object of your class · Python uses DataFrames
      </Label>

      <Label x={500} y={235} size="md" tone="ink" wrap={860} show={s === 8} delay={0.3}>
        A DataFrame is a distributed table with a schema. Use the DataFrame API or SQL: both become the same plan.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A table split across machines',
  steps: [
    { caption: 'The first line reads an `orders` file into a **DataFrame** called `df`. On screen it looks like an ordinary table: rows, and columns with names.', duration: 8000 },
    { caption: 'Every DataFrame has a **schema**: the column names and their types. `id` and `amount` are whole numbers, `city` is text. Spark always knows what each column holds.', duration: 9000 },
    { caption: 'The rows do not sit in one place. They are cut into chunks called **partitions**, and each executor holds some of them. Here executor 1 holds rows 1 to 3 and executor 2 holds rows 4 to 6.', duration: 11000 },
    { caption: '`filter(df.amount > 100)` keeps the rows where the amount is over 100. Green rows pass; red rows fail.', duration: 8000 },
    { caption: 'Each executor drops the failing rows from **its own partition**, in parallel. No rows move between machines for a filter.', duration: 8500 },
    { caption: '`select("city", "amount")` keeps only the named columns. The `id` column disappears from every partition.', duration: 8000 },
    {
      caption: 'The same logic can be written in **SQL**. Spark turns both versions into the same plan, so they run the same way and return the same rows. A SQL query also returns a DataFrame, so you can mix the two.',
      duration: 12000,
      checkpoint: {
        prompt: 'You rewrite the three Python lines as one SQL query. How does its speed compare?',
        options: ['SQL is faster: databases are built for SQL', 'The DataFrame code is faster: no SQL text to parse', 'The same: both become the same plan'],
        answer: 2,
        explanation: 'Spark compiles SQL and DataFrame code into the same plan before running anything, so the work done is identical.',
      },
    },
    { caption: 'In Scala and Java there is also a **Dataset**: a DataFrame where each row is an object of a class you define, so type mistakes are caught before the program runs. In Python you only use DataFrames.', duration: 10000 },
    { caption: 'Interview answer: a DataFrame is a distributed table with a schema, named and typed columns, whose rows are split into partitions across executors. You transform it with the DataFrame API or SQL; both compile to the same plan. A Dataset is the typed form in Scala and Java.', duration: 12000 },
  ],
  Scene,
});
