'use client';
import { CodeBlock, Label, Meter, NetNode, SceneTitle, Swimlane, Table, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   pandas (one machine) muted · Spark executors info · data size accent
 *   memory that fits success / tight warning / overflow danger
 */

const WX = [170, 390, 610, 830];
const MEM = 16; // GB per machine, illustrative
const FACTOR = 3; // memory needed ≈ 3 × file size, illustrative
const SIZE: Record<number, number> = { 1: 1, 2: 4, 3: 10, 4: 10 };

const PANDAS = `# pandas: one machine
df = pd.read_parquet("sales.parquet")
df.groupby("city")["amount"].sum()`;
const SPARK = `# PySpark: a cluster
df = spark.read.parquet("s3://shop/sales/")
df.groupBy("city").sum("amount").show()`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const size = SIZE[s] ?? 0;
  const need = size * FACTOR;
  const lanes = s >= 1 && s <= 4;
  const pFill = Math.min(1, need / MEM);
  const pTone: Tone = need > MEM ? 'danger' : need / MEM > 0.6 ? 'warning' : 'success';
  const perExec = need / 4;
  const sparkOn = s === 1 || s === 4;

  return (
    <>
      <SceneTitle sub="same code, different place for the data">pandas or Spark?</SceneTitle>

      {/* same job twice */}
      <CodeBlock x={40} y={165} w={920} size="sm" lineH={40} lineNumbers={false} code={PANDAS} show={s === 0} />
      <CodeBlock x={40} y={340} w={920} size="sm" lineH={40} lineNumbers={false} code={SPARK} show={s === 0} delay={0.3} />
      <Label x={500} y={560} size="sm" tone="muted" wrap={860} show={s === 0} delay={0.8}>
        The code looks alike. What differs is where the data lives: one machine&apos;s memory, or partitions spread over many machines.
      </Label>

      {/* data size */}
      <Label x={960} y={150} size="md" mono tone="accent" anchor="end" show={lanes}>
        {`file: ${size} GB`}
      </Label>

      {/* pandas lane */}
      <Swimlane x={30} y={180} w={940} h={200} title="pandas: one machine, 16 GB memory" tone="muted" active={s === 2 || s === 3} dim={s === 4} show={lanes} />
      <NetNode kind="client" x={110} y={300} size={76} tone={s === 3 ? 'danger' : 'muted'} glow={s === 3} show={lanes} />
      <Meter x={200} y={300} w={720} h={20} value={lanes ? pFill : 0} duration={1.4} delay={0.3} tone={pTone} label="memory needed (illustrative: ~3 × file size)" valueLabel={need > MEM ? `${need} GB > 16 GB` : `${need} of 16 GB`} show={lanes} />
      <Label x={560} y={350} size="sm" tone="success" show={s === 1} delay={1}>
        fits easily, done in seconds
      </Label>
      <Label x={560} y={350} size="sm" tone="danger" show={s === 3} delay={1.6}>
        MemoryError, or the process is killed
      </Label>

      {/* Spark lane */}
      <Swimlane x={30} y={410} w={940} h={315} title="Spark: 4 executors × 16 GB" tone="info" active={s === 4} dim={s === 2 || s === 3} show={lanes} />
      {WX.map((x, i) => (
        <NetNode key={i} kind="server" x={x} y={520} size={70} tone="info" label={`executor ${i + 1}`} show={lanes} />
      ))}
      {WX.map((x, i) => (
        <Meter key={`m${i}`} x={x - 80} y={645} w={160} h={14} value={sparkOn ? perExec / MEM : 0} duration={1.2} delay={0.4 + i * 0.1} tone="success" valueLabel={sparkOn ? `${perExec} GB` : undefined} show={lanes} />
      ))}
      <Label x={500} y={692} size="sm" tone="muted" show={s === 1} delay={1.2}>
        but first: start executors, plan, coordinate → slower here
      </Label>
      <Label x={500} y={692} size="sm" tone="success" show={s === 4} delay={1.6}>
        30 GB spread out: 7.5 GB each. Need more? Add machines.
      </Label>

      {/* before reaching for Spark */}
      <Label x={500} y={200} size="md" tone="ink" show={s === 5} delay={0.2}>
        Before reaching for Spark, try:
      </Label>
      <Label x={500} y={280} size="md" tone="muted" show={s === 5} delay={0.5}>
        read only the columns and rows you need
      </Label>
      <Label x={500} y={340} size="md" tone="muted" show={s === 5} delay={0.8}>
        process the file in chunks
      </Label>
      <Label x={500} y={400} size="md" tone="muted" show={s === 5} delay={1.1}>
        one bigger machine
      </Label>

      {/* rule */}
      <Table
        x={70}
        y={200}
        columns={['', 'pandas', 'Spark']}
        colW={[250, 300, 310]}
        rowH={64}
        rows={[
          ['data lives in', 'one machine', 'many machines'],
          ['small data', 'fast', 'start-up overhead'],
          ['too big for one', 'crashes', 'add machines'],
        ]}
        highlightRows={{ 1: 'muted', 2: 'accent' }}
        show={s === 6}
      />
      <Label x={500} y={490} size="sm" tone="accent" wrap={860} show={s === 6} delay={0.5}>
        Fits comfortably on one machine, and will stay that way? pandas. Otherwise, Spark.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Does it fit?',
  steps: [
    { caption: 'The same job, total sales per city, in **pandas** and in **PySpark**. The code looks alike. The difference is where the data lives: pandas loads the whole table into **one machine\'s memory**; Spark splits it into partitions spread over many machines.', duration: 11500 },
    { caption: 'A 1 GB file. In memory a table takes more space than on disk: files expand, text is costly, operations make copies. With an illustrative 3×, pandas needs about 3 GB of 16: easy and fast. Spark must first start executors and coordinate them, so it is slower here.', duration: 13000 },
    { caption: 'The file grows to 4 GB, so pandas needs about 12 of its 16 GB. It still works, but it is tight: one more temporary copy and it runs out.', duration: 9000 },
    {
      caption: 'At 10 GB, pandas would need about 30 GB on a 16 GB machine. It does not fit: pandas raises a **MemoryError**, the system kills the process, or the machine crawls as it swaps memory to disk.',
      duration: 11000,
      checkpoint: {
        prompt: 'The file is now 10 GB, so pandas needs about 30 GB of memory. The laptop has 16 GB. What happens?',
        options: ['pandas quietly uses the disk and finishes at the same speed', 'It fails or crawls: MemoryError, killed process, or heavy swapping', 'pandas automatically spreads the data over other machines'],
        answer: 1,
        explanation: 'pandas works only in one machine\'s memory; when the data does not fit, it runs out of memory.',
      },
    },
    { caption: 'Spark spreads the same 30 GB over 4 executors: about 7.5 GB each, well within 16 GB. When the data keeps growing, you add machines instead of buying a bigger one.', duration: 10000 },
    { caption: 'Before reaching for a cluster, shrink the problem: read only the columns and rows you need, process the file in chunks, or use one bigger machine. Spark is harder to run and to debug.', duration: 10000 },
    { caption: 'Interview answer: pandas holds all data in one machine\'s memory, so it is simple and fast until the data, plus its copies, no longer fits. Spark spreads partitions over a cluster and scales with machines, but pays start-up and coordination costs that make it slower on small data.', duration: 12500 },
  ],
  Scene,
});
