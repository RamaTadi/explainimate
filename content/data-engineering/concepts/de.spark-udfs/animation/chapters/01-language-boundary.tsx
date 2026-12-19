'use client';
import { Arrow, Box, CodeBlock, Label, Meter, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   Spark engine (JVM) info · Python worker warning · rows in flight ink→accent
 *   boundary crossings danger · faster path success · the optimizer muted
 * Times are illustrative.
 */

const CODE = '@F.udf("string")\ndef shout(s):\n    return s.upper() if s else None\n\ndf.select(shout("name"))     # Python UDF\ndf.select(F.upper("name"))   # built-in';

const TOP = 250; // built-in lane centre
const BOT = 500; // UDF lane centre
const JVM_X = 250;
const PY_X = 760;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s >= 1 && s <= 5;

  return (
    <>
      <SceneTitle sub="same result, very different path">UDFs vs built-in functions</SceneTitle>

      <CodeBlock x={70} y={160} w={860} code={CODE} highlight={[5, 6]} show={s === 0} />
      <Label x={500} y={500} size="sm" tone="muted" wrap={840} show={s === 0} delay={0.3}>
        UDF = user-defined function: your own Python, applied to each row
      </Label>

      {/* built-in lane */}
      <Swimlane x={40} y={150} w={920} h={200} title="built-in: F.upper" tone="success" active={s === 1} dim={s === 2 || s === 4} show={lanes} />
      <Box x={500} y={TOP + 15} w={600} h={90} tone="info" fill="soft" show={lanes} />
      <Label x={320} y={TOP + 15} size="sm" tone="info" show={lanes}>
        executor JVM
      </Label>
      <Box x={630} y={TOP + 15} w={200} h={54} label="upper" labelSize="sm" mono tone="info" show={lanes} />
      {s === 1 && [0, 1, 2, 3].map((i) => <Travel key={`b${i}`} path={[[420, TOP + 15], [780, TOP + 15]]} label="row" tone="success" delay={0.2 + i * 0.25} duration={0.8} absorb />)}
      <Label x={500} y={TOP + 80} size="xs" tone="success" show={s === 1} delay={0.6}>
        stays in Spark&apos;s binary rows; fused with neighbouring steps
      </Label>

      {/* UDF lane */}
      <Swimlane x={40} y={370} w={920} h={260} title="Python UDF: shout" tone="warning" active={s === 2} dim={s === 1} show={lanes} />
      <Box x={JVM_X} y={BOT} w={300} h={110} tone="info" fill="soft" label="executor JVM" labelSize="sm" show={lanes} />
      <Box x={PY_X} y={BOT} w={300} h={110} tone="warning" fill="soft" label="Python worker" labelSize="sm" sub="shout(row)" show={lanes} />
      <Arrow from={[505, 420]} to={[505, 565]} head="none" dashed tone="danger" show={lanes} />
      <Label x={505} y={400} size="xs" tone="danger" show={lanes}>
        language boundary
      </Label>
      {s === 2 &&
        [0, 1, 2].map((i) => (
          <Travel key={`u${i}`} path={[[400, BOT - 25], [610, BOT - 25], [610, BOT + 25], [400, BOT + 25]]} label="row" tone="danger" delay={0.2 + i * 1.4} duration={1.3} absorb />
        ))}
      <Label x={505} y={BOT + 85} size="xs" tone="danger" show={s === 2} delay={0.4}>
        convert, send, call once per row, send back, convert
      </Label>

      {/* timing */}
      <Meter x={60} y={672} w={150} h={14} value={s >= 3 ? 1 : 0} duration={0.6} delay={0.3} tone="success" label="built-in (illustrative time)" show={s === 3} />
      <Meter x={60} y={722} w={880} h={14} value={s >= 3 ? 1 : 0} duration={3} delay={0.3} tone="danger" label="Python UDF" show={s === 3} />

      {/* black box to the optimizer */}
      <Box x={PY_X} y={BOT} w={300} h={110} tone="muted" fill="surface" dashed label="?" labelSize="xl" show={s === 4} delay={0.3} />
      <Label x={500} y={680} size="sm" tone="muted" wrap={880} show={s === 4} delay={0.6}>
        Catalyst cannot see inside: no simplifying, no pushing a filter on its result down to the scan
      </Label>

      {/* pandas UDF */}
      {s === 5 && <Travel key="batch" path={[[400, BOT], [610, BOT]]} label="10,000 rows" tone="warning" w={150} delay={0.2} duration={0.9} absorb />}
      {s === 5 && <Travel key="back" path={[[610, BOT + 30], [400, BOT + 30]]} label="results" tone="warning" w={120} delay={1.3} duration={0.9} absorb />}
      <Label x={500} y={680} size="sm" tone="warning" wrap={880} show={s === 5} delay={0.4}>
        pandas UDF: big columnar batches, whole-column work in Python; far fewer crossings
      </Label>

      {/* rule of thumb */}
      <Table
        x={80}
        y={190}
        columns={['choice', 'cost']}
        colW={[360, 480]}
        rowH={64}
        rows={[
          ['1. built-in function / SQL', 'stays in the engine, optimizable'],
          ['2. pandas UDF', 'crosses in large batches'],
          ['3. Python UDF', 'crosses once per row, black box'],
        ]}
        highlightRows={{ 0: 'success', 1: 'warning', 2: 'danger' }}
        show={s >= 6}
      />
      <Label x={500} y={510} size="sm" tone="muted" wrap={840} show={s >= 7} delay={0.3}>
        Built-ins run where the rows are; a UDF ships every row to Python and back.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Crossing the language boundary',
  steps: [
    { caption: 'A **UDF** (user-defined function) runs your own Python on each row. Here `shout` uppercases a name. The built-in `F.upper` gives exactly the same result.', duration: 9000 },
    { caption: 'Spark\'s engine runs in the **JVM** (Java virtual machine) on every executor. `F.upper` is an expression the engine knows, so it runs right where the rows are, on Spark\'s compact binary rows, fused with neighbouring steps.', duration: 11500 },
    { caption: 'Your Python function cannot run inside the JVM. For **every row**, Spark converts it, sends it across the **language boundary** to a separate Python worker, calls `shout` once, sends the result back and converts it again.', duration: 12000 },
    {
      caption: 'The uppercase itself is cheap; the **trips** are what cost. The UDF version is many times slower than the built-in (times illustrative).',
      duration: 9000,
      checkpoint: {
        prompt: 'Both versions uppercase the same million names. Which is faster, and why?',
        options: ['The UDF: Python string methods are fast', 'The built-in: rows never leave the engine', 'Same speed: the work is identical'],
        answer: 1,
        explanation: 'The UDF pays a conversion, a trip to the Python process and a function call for every row; the built-in pays none of that.',
      },
    },
    { caption: 'A UDF is also a **black box** to the Catalyst optimizer. It cannot simplify it, push a filter on its result down to the scan, or estimate what it returns.', duration: 9500 },
    { caption: 'If you really need Python, a **pandas UDF** (vectorized UDF) sends rows in large columnar batches and runs your code on whole columns at once. It still crosses the boundary, but rarely.', duration: 10500 },
    { caption: 'The order to reach for: a **built-in function** or SQL expression first, then a **pandas UDF**, and a plain row-by-row Python UDF only as the last resort.', duration: 8500 },
    { caption: 'Interview answer: a UDF runs custom Python per row. Built-ins run in the JVM on Spark\'s binary rows and the optimizer understands them; a Python UDF ships every row to a Python worker and back and is a black box. Prefer built-ins, then pandas UDFs.', duration: 12500 },
  ],
  Scene,
});
