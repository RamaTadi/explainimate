'use client';
import { Box, CodeBlock, Label, Meter, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   input table ink · new rows of this micro-batch warning · the query info
 *   result and saved state success · checkpoint muted · old rows not re-read faint (dimmed)
 */

const CODE = `clicks = (spark.readStream
          .schema("user STRING, page STRING")
          .json("/landing/clicks/"))

counts = clicks.groupBy("page").count()

query = (counts.writeStream
         .outputMode("complete")
         .format("console")
         .option("checkpointLocation", "/chk/clicks")
         .trigger(processingTime="10 seconds")
         .start())`;

const BATCH1 = [
  ['u1', '/home'],
  ['u2', '/cart'],
  ['u3', '/home'],
];
const BATCH2 = [
  ['u4', '/home'],
  ['u5', '/pay'],
];
const RESULT1 = [
  ['/home', '2'],
  ['/cart', '1'],
];
const RESULT2 = [
  ['/home', '3'],
  ['/cart', '1'],
  ['/pay', '1'],
];

const IN_X = 60;
const IN_Y = 230;
const Q: [number, number] = [470, 330];
const OUT_X = 650;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const flow = (s >= 2 && s <= 3) || s === 0;
  const input = s === 0 ? [] : s === 2 ? BATCH1 : [...BATCH1, ...BATCH2];
  const result = s === 2 ? RESULT1 : RESULT2;
  const batch = c.pick({ 0: '', 2: 'trigger at 10s: micro-batch 1', 3: 'trigger at 20s: micro-batch 2' });

  return (
    <>
      <SceneTitle sub="a stream as a table that never stops growing">Structured Streaming</SceneTitle>

      {/* the unbounded input table */}
      <Table
        x={IN_X}
        y={IN_Y}
        columns={['user', 'page']}
        colW={[120, 170]}
        rowH={44}
        rows={input}
        rowKeys={input.map((r) => r[0]!)}
        highlightRows={s === 2 ? { 0: 'warning', 1: 'warning', 2: 'warning' } : s === 3 ? { 3: 'warning', 4: 'warning' } : {}}
        dimRows={s === 3 ? [0, 1, 2] : []}
        label="unbounded input table"
        show={flow}
        delay={s >= 2 ? 0.2 : 0}
      />
      <Box x={IN_X + 145} y={s === 0 ? IN_Y + 90 : IN_Y + 44 * (input.length + 1) + 40} w={290} h={56} dashed fill="none" tone="faint" show={flow}>
        <Label size="xs" tone="muted">
          new rows keep arriving…
        </Label>
      </Box>
      <Label x={500} y={560} size="sm" tone="muted" wrap={860} show={s === 0} delay={0.8}>
        every new event becomes a new row at the bottom; the table never ends
      </Label>

      <Label x={940} y={175} anchor="end" size="sm" mono tone="warning" weight={650} show={s === 2 || s === 3}>
        {batch}
      </Label>

      {/* the query */}
      <Box x={Q[0]} y={Q[1]} w={200} h={80} label="query" sub="count per page" tone="info" fill="soft" show={s === 2 || s === 3} />
      <Travel key={`in${s}`} path={[[IN_X + 300, Q[1]], [Q[0] - 105, Q[1]]]} label={s === 2 ? '3 new rows' : '2 new rows'} size="xs" tone="warning" absorb show={s === 2 || s === 3} delay={0.8} duration={0.9} />
      <Travel key={`out${s}`} path={[[Q[0] + 105, Q[1]], [OUT_X - 10, Q[1]]]} tone="success" w={26} h={26} absorb show={s === 2 || s === 3} delay={1.9} duration={0.6} />

      {/* result and state */}
      <Table
        x={OUT_X}
        y={IN_Y}
        columns={['page', 'count']}
        colW={[170, 120]}
        rowH={44}
        rows={result}
        rowKeys={result.map((r) => r[0]!)}
        highlightRows={s === 3 ? { 0: 'success', 2: 'success' } : { 0: 'success', 1: 'success' }}
        label="result (state kept)"
        show={s === 2 || s === 3}
        delay={2.4}
      />
      <Label x={500} y={650} size="sm" tone="muted" wrap={860} show={s === 3} delay={2.8}>
        old rows are not re-read: the new rows are added to the saved counts
      </Label>

      {/* step 1: the code */}
      <CodeBlock x={60} y={150} w={880} code={CODE} lineH={40} highlight={[1, 5, 7]} show={s === 1} />

      {/* step 4: output modes */}
      <Table
        x={60}
        y={180}
        columns={['output mode', 'written after batch 2']}
        colW={[260, 620]}
        rowH={66}
        rows={[
          ['complete', '/home 3, /cart 1, /pay 1 (everything)'],
          ['update', '/home 3, /pay 1 (only changed rows)'],
          ['append', 'only rows that will never change'],
        ]}
        highlightRows={{ 0: 'success' }}
        show={s === 4}
      />
      <Label x={500} y={500} size="sm" tone="muted" wrap={860} show={s === 4} delay={0.8}>
        append is the default; a running count keeps changing, so this query uses complete
      </Label>

      {/* step 5: checkpoint */}
      <Box x={500} y={300} w={620} h={150} tone="muted" fill="soft" dashed show={s === 5}>
        <Label y={-42} size="sm" tone="ink" weight={650}>
          checkpoint location
        </Label>
        <Label y={4} size="sm" mono tone="muted">
          batch 2 covered: files up to clicks_5
        </Label>
        <Label y={42} size="sm" mono tone="success">
          {'state: /home 3, /cart 1, /pay 1'}
        </Label>
      </Box>
      <Label x={500} y={460} size="sm" tone="danger" show={s === 5} delay={0.8}>
        crash, then restart
      </Label>
      <Label x={500} y={520} size="sm" tone="success" wrap={860} show={s === 5} delay={1.4}>
        Spark restores the state and starts at micro-batch 3
      </Label>

      {/* step 6: latency */}
      <Meter x={160} y={260} w={680} value={0.35} tone="info" label="micro-batch (default)" valueLabel="under a second to seconds" show={s === 6} delay={0.3} duration={1.2} />
      <Meter x={160} y={380} w={680} value={0.06} tone="muted" label="continuous mode" valueLabel="milliseconds, simple steps only" show={s === 6} delay={0.9} duration={0.6} />
      <Label x={500} y={480} size="sm" tone="muted" wrap={860} show={s === 6} delay={1.6}>
        bar length = typical delay (illustrative); micro-batch fits most pipelines
      </Label>

      {/* step 7: summary */}
      <Table
        x={60}
        y={180}
        columns={['idea', 'meaning']}
        colW={[300, 580]}
        rowH={64}
        rows={[
          ['unbounded table', 'the stream as rows that keep arriving'],
          ['micro-batch', 'each trigger processes only new rows'],
          ['state + checkpoint', 'running results survive restarts'],
        ]}
        highlightRows={{ 0: 'warning', 1: 'info', 2: 'success' }}
        show={s >= 7}
      />
    </>
  );
}

export default defineChapter({
  title: 'The unbounded table',
  steps: [
    { caption: 'Structured Streaming treats a stream as an **unbounded table**: every new event becomes a new row at the bottom, and the table never ends. You query it like any other DataFrame.', duration: 9500 },
    { caption: 'The code is ordinary DataFrame code. `readStream` replaces `read`, `writeStream` replaces `write`; the `groupBy("page").count()` in the middle is unchanged. The trigger says: check for new data every 10 seconds.', duration: 12000 },
    { caption: 'At 10 seconds the trigger fires **micro-batch 1**: three new rows are appended, and Spark runs a small batch job over them. The result: /home 2, /cart 1. Spark keeps these counts as **state**.', duration: 11000 },
    {
      caption: 'At 20 seconds, micro-batch 2 brings two rows: /home and /pay. Spark reads **only the new rows** and adds them to the saved counts: /home 3, /cart 1, /pay 1. The old rows are never re-read.',
      duration: 12000,
      checkpoint: {
        prompt: 'Micro-batch 2 brings one /home click and one /pay click. What is the /home count now, and does Spark re-read the first three rows?',
        options: ['1; it only counts this batch', '3; it adds the new rows to the saved count without re-reading old rows', '3; it re-reads all five rows'],
        answer: 1,
        explanation: 'For an aggregation Spark keeps the running counts as state and adds each batch to them: 2 + 1 = 3, with no re-read of earlier rows.',
      },
    },
    { caption: 'The **output mode** says what is written after each batch: **complete** writes the whole result, **update** only the rows that changed, **append** only rows that will never change again.', duration: 11000 },
    { caption: 'The **checkpoint location** records which input each batch covered, plus the state. After a crash, Spark restores both and continues with micro-batch 3, without losing or recounting clicks.', duration: 11000 },
    { caption: 'Micro-batches give delays from under a second to a few seconds, enough for most pipelines. A continuous mode reaches milliseconds but supports only simple steps and is rarely used.', duration: 10000 },
    { caption: 'The interview answer: Structured Streaming treats a stream as an unbounded table and runs a DataFrame query incrementally. Each micro-batch reads only new rows, updates saved state and writes the result, with a checkpoint for restarts.', duration: 11500 },
  ],
  Scene,
});
