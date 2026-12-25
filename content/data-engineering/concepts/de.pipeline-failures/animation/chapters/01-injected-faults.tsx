'use client';
import { Arrow, Box, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   pipeline stages ink · rows in flight info · the output table and dashboard accent
 *   a fault and its symptom danger · a remedy success · quarantined rows warning
 */

const Y = 250;
const STAGE = [
  { k: 'file', x: 90, label: 'file' },
  { k: 'extract', x: 270, label: 'extract' },
  { k: 'transform', x: 450, label: 'transform' },
  { k: 'load', x: 630, label: 'load' },
  { k: 'table', x: 850, label: 'daily_sales' },
];
const START: Point = [160, Y];
const at = (i: number): Point => [STAGE[i]!.x, Y];
const ROWS = ['r1', 'r2', 'r3', 'r4', 'r5', 'r6'];

/** What each step shows under the table and on the dashboard. */
const TABLE: Record<number, string> = { 0: '6 rows', 1: '3 rows', 2: '6 rows', 3: '0 rows', 4: '5 rows', 5: '3 of 6 rows', 6: '6 rows' };
const BAD_TOTAL = [1, 3, 5];
const SYMPTOM: Record<number, string> = {
  1: 'the run succeeds, but the total is too low: a silent failure',
  3: 'one bad row: the job crashes, or quietly loads garbage',
  5: 'half a table is visible; a blind rerun may add rows twice',
};
const REMEDY: Record<number, string> = {
  2: 'remedy: wait for complete input; rerun if rows arrive late',
  4: 'remedy: validate, quarantine bad rows, alert; stop if too many',
  6: 'remedy: write all-or-nothing, and make reruns safe',
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 6;
  const stageTone = (i: number): Tone => (s === 3 && i === 2) || (s === 5 && i === 3) ? 'danger' : s === 4 && i === 2 ? 'success' : 'ink';
  const stageLabel = (i: number) => (s === 4 && i === 2 ? 'validate' : STAGE[i]!.label);
  const sendCount = s === 1 ? 3 : 6;
  const rowDelay = (i: number) => (s === 2 ? 1.6 : 0.2) + i * 0.35;
  const tableTone: Tone = BAD_TOTAL.includes(s) ? 'danger' : 'accent';

  return (
    <>
      <SceneTitle sub="a nightly job at 02:00, with faults injected">Why pipelines fail</SceneTitle>

      {STAGE.map((st, i) => (
        <Box
          key={st.k}
          x={st.x}
          y={Y}
          w={i === 4 ? 200 : 140}
          h={76}
          label={stageLabel(i)}
          sub={(i === 3 && s === 5) || (i === 2 && s === 3) ? 'crashed' : undefined}
          mono={i === 4}
          labelSize="sm"
          tone={i === 4 ? tableTone : i === 0 && s === 1 ? 'danger' : stageTone(i)}
          fill={i === 4 ? 'soft' : 'surface'}
          glow={(s === 3 && i === 2) || (s === 5 && i === 3)}
          glowTone="danger"
          show={diagram}
          delay={(s === 3 && i === 2) || (s === 5 && i === 3) ? 1.6 : 0}
        />
      ))}
      {STAGE.slice(1).map((st, i) => (
        <Arrow key={`a${st.k}`} from={at(i)} to={at(i + 1)} trim={[72, i === 3 ? 102 : 72]} tone="muted" show={diagram} />
      ))}
      <Label key={`tc${s}`} x={850} y={318} size="sm" mono tone={tableTone} show={diagram} delay={s === 2 || s === 6 ? 3.6 : 2.4}>
        {TABLE[s] ?? ''}
      </Label>

      <Label x={90} y={318} size="sm" tone="danger" show={s === 1}>
        3 of 6 rows
      </Label>

      {/* rows in flight */}
      {diagram &&
        ROWS.slice(0, sendCount).map((r, i) => {
          const bad = (s === 3 || s === 4) && i === 3;
          if (bad) {
            const path: Point[] = s === 3 ? [START, [378, Y]] : [START, at(2), [450, 430]];
            return <Travel key={`${s}-${r}`} path={path} label="abc" tone={s === 3 ? 'danger' : 'warning'} absorb={s === 4} delay={0.2 + i * 0.35} duration={1.4} />;
          }
          if (s === 3) return <Travel key={`${s}-${r}`} path={[START, at(2)]} label={r} tone="info" absorb delay={0.2 + i * 0.35} duration={1.2} />;
          const stopAtLoad = s === 5 && i >= 3;
          const path: Point[] = s === 6 ? [START, at(3), [630, 430]] : stopAtLoad ? [START, at(3)] : [START, [760, Y]];
          return <Travel key={`${s}-${r}`} path={path} label={r} tone="info" absorb delay={rowDelay(i)} duration={1.8} />;
        })}

      {/* late data remedy: a done marker */}
      <Box x={100} y={420} w={170} h={70} label="done marker" labelSize="sm" tone="success" fill="soft" show={s === 2} delay={0.3} />
      <Arrow from={[100, 420]} to={[270, Y]} trim={[50, 44]} tone="success" label="start only when present" labelSize="xs" show={s === 2} delay={0.8} />

      {/* bad data remedy: quarantine */}
      <Box x={450} y={430} w={220} h={70} label="quarantine table" labelSize="sm" tone="warning" fill="soft" show={s === 4} delay={0.2} />

      {/* partial write remedy: a hidden output, then one switch */}
      <Box x={630} y={430} w={200} h={70} label="hidden output" sub="nobody reads it yet" labelSize="sm" tone="success" fill="soft" dashed show={s === 6} delay={0.2} />
      <Arrow from={[730, 420]} to={[790, 290]} trim={[0, 0]} bend={0.15} tone="success" label="one switch" labelSize="xs" show={s === 6} delay={3.2} />

      {/* the dashboard */}
      <Box x={850} y={480} w={200} h={70} label="dashboard" labelSize="sm" tone={tableTone} fill="surface" show={diagram} />
      <Arrow from={[850, 340]} to={[850, 480]} trim={[0, 40]} tone="muted" show={diagram} />

      {/* symptom or remedy */}
      <Label x={480} y={610} size="sm" tone="danger" wrap={900} show={!!SYMPTOM[s]} delay={2.6}>
        {SYMPTOM[s] ?? ''}
      </Label>
      <Label x={480} y={610} size="sm" tone="success" wrap={900} show={!!REMEDY[s]} delay={3.4}>
        {REMEDY[s] ?? ''}
      </Label>

      {/* summary */}
      <Table
        x={60}
        y={170}
        columns={['fault', 'symptom', 'remedy']}
        colW={[250, 290, 340]}
        rowH={64}
        rows={[
          ['late data', 'too few rows', 'check input, rerun'],
          ['bad data', 'crash or garbage', 'validate, quarantine'],
          ['partial write', 'half a table', 'all-or-nothing write'],
          ['transient error', 'random failure', 'retry with backoff'],
        ]}
        highlightCols={{ 2: 'success' }}
        show={s >= 7}
      />
      <Label x={500} y={540} size="sm" tone="muted" wrap={860} show={s >= 7} delay={0.3}>
        Fail loudly: alert on failures and check row counts, totals and freshness.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One pipeline, three faults',
  steps: [
    { caption: 'A healthy run: at 02:00 the job reads yesterday\'s orders file, extracts, transforms and loads all 6 rows into `daily_sales`, and the dashboard reads that table.', duration: 9000 },
    { caption: 'Fault one, **late data**: the upstream system is slow, so at 02:00 the file holds only 3 of the 6 rows. The job loads 3 and reports success. The total is too low, and nobody is told.', duration: 11000 },
    { caption: 'Remedy: start only when the input is complete, for example when a **done marker** file appears or the expected row count is reached. If rows still arrive late, rerun that day.', duration: 10500 },
    { caption: 'Fault two, **bad data**: one row has `abc` in the amount column. The transform step crashes, or worse, loads garbage without complaint.', duration: 9500 },
    { caption: 'Remedy: **validate** every row. Rows that fail go to a **quarantine table**, a side table for rejected rows, and someone is alerted. Good rows carry on. If too many rows fail, stop the whole load.', duration: 11500 },
    {
      caption: 'Fault three, a **partial write**: the load step crashes after writing 3 of 6 rows. The table and the dashboard now show half the day, and a blind rerun could add the first 3 rows twice.',
      duration: 11500,
      checkpoint: {
        prompt: 'The load crashes after writing 3 of the 6 rows. Until someone notices, what does the dashboard show?',
        options: ['An error message', 'Yesterday\'s numbers, unchanged', 'A total built from half the rows'],
        answer: 2,
        explanation: 'The 3 rows already written are visible to every reader. Nothing marks them as incomplete, so the dashboard quietly shows a wrong total.',
      },
    },
    { caption: 'Remedy: write the output somewhere **hidden** first, then switch readers over in **one step**, so they see all of it or none of it. And make reruns safe: running twice must give the same table.', duration: 11500 },
    { caption: 'Add short-lived errors such as network blips, which a **retry** usually fixes. The rule behind all four: fail loudly. Alert on failures, and also check outputs: row counts, totals and freshness.', duration: 11000 },
    { caption: 'The interview answer: late input, bad rows, partial writes and transient errors. Check inputs, quarantine bad rows, write all-or-nothing, make reruns safe, retry transient errors, and alert on anything unexpected.', duration: 10500 },
  ],
  Scene,
});
