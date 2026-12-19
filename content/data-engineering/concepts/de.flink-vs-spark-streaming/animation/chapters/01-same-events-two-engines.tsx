'use client';
import { Box, Label, Meter, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   events warning · Spark (micro-batch) info · Flink (per event) accent
 *   results success · waiting time danger
 * All times are illustrative: a 1 s trigger and 0.3 s of work per batch.
 */

const EVENTS = [0.2, 0.5, 0.9, 1.3, 1.7];
/** time axis: 0 s → x 200, 280 units per second */
const X = (t: number) => 200 + t * 280;
const SP = { y: 140, h: 255, row: 262, run: 330 };
const FL = { y: 420, h: 255, row: 540, out: 610 };
const RUN = 0.3;
const BATCHES = [
  { start: 0, end: 1, n: 3 },
  { start: 1, end: 2, n: 2 },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s <= 3;

  return (
    <>
      <SceneTitle sub="the same five events, processed two ways">Spark vs Flink streaming</SceneTitle>

      <Swimlane x={40} y={SP.y} w={920} h={SP.h} title="Spark: micro-batches" sub="collect, then run" tone="info" active={s === 1 || s === 2} dim={s === 3} show={lanes} />
      <Swimlane x={40} y={FL.y} w={920} h={FL.h} title="Flink: each event" sub="process on arrival" tone="accent" active={s === 3} dim={s === 1 || s === 2} show={lanes} delay={0.15} />

      {/* events arriving in both lanes */}
      {EVENTS.map((t, i) => (
        <Box key={`sp${t}`} x={X(t)} y={SP.row} w={54} h={30} mono labelSize="xs" label={`${t}s`} tone="warning" fill="surface" show={lanes} delay={s === 0 ? 0.4 + i * 0.4 : 0} />
      ))}
      {EVENTS.map((t, i) => (
        <Box key={`fl${t}`} x={X(t)} y={FL.row} w={54} h={30} mono labelSize="xs" label={`${t}s`} tone="warning" fill="surface" show={lanes} delay={s === 0 ? 0.4 + i * 0.4 : 0} />
      ))}

      {/* Spark: buckets fill until the trigger, then a short batch job runs */}
      {BATCHES.map((b, i) => (
        <Box key={`bucket${i}`} x={X((b.start + b.end) / 2)} y={SP.row} w={272} h={52} tone="info" fill="none" dashed show={lanes && s >= 1} delay={s === 1 ? 0.3 + i * 0.6 : 0} />
      ))}
      {BATCHES.map((b, i) => (
        <Box key={`run${i}`} x={X(b.end + RUN / 2)} y={SP.run} w={RUN * 280} h={40} label="run" labelSize="xs" tone="info" fill="soft" glow={s === 2} glowTone="info" show={lanes && s >= 2} delay={s === 2 ? 0.4 + i * 1.4 : 0} />
      ))}
      {BATCHES.map((b, i) => (
        <Label key={`out${i}`} x={X(b.end + RUN / 2)} y={SP.run + 44} size="xs" tone="success" anchor="middle" show={lanes && s >= 2} delay={s === 2 ? 1 + i * 1.4 : 0}>{`${b.n} results at ${b.end + RUN} s`}</Label>
      ))}
      <Label x={X(1)} y={SP.row - 40} size="xs" tone="info" anchor="middle" show={lanes && s >= 1} delay={s === 1 ? 1.2 : 0}>trigger 1 s</Label>
      <Label x={X(2)} y={SP.row - 40} size="xs" tone="info" anchor="middle" show={lanes && s >= 1} delay={s === 1 ? 1.2 : 0}>trigger 2 s</Label>
      <Label x={X(0.2)} y={SP.row - 40} size="xs" tone="danger" anchor="start" show={lanes && s >= 2} delay={s === 2 ? 1.6 : 0}>waited 1.1 s</Label>

      {/* Flink: each event goes straight through */}
      {s === 3 && EVENTS.map((t, i) => <Travel key={`f${t}`} path={[[X(t), FL.row + 16], [X(t), FL.out]]} tone="success" w={22} h={22} delay={0.3 + i * 0.5} duration={0.4} />)}
      {EVENTS.map((t, i) => (
        <Box key={`fo${t}`} x={X(t)} y={FL.out} w={22} h={22} tone="success" fill="solid" radius={11} show={lanes && s >= 3} delay={s === 3 ? 0.7 + i * 0.5 : 0} />
      ))}
      <Label x={X(2.3)} y={FL.out} size="xs" tone="success" anchor="middle" show={lanes && s >= 3} delay={s === 3 ? 3 : 0}>result each, in ms</Label>

      {[0, 0.5, 1, 1.5, 2, 2.5].map((t) => (
        <Label key={t} x={X(t)} y={700} size="xs" tone="faint" mono show={lanes}>{`${t} s`}</Label>
      ))}

      {/* latency compared */}
      <Label x={100} y={200} size="sm" tone="info" anchor="start" show={s === 4}>Spark, 1 s trigger: each event waits for the batch</Label>
      <Meter x={100} y={260} w={800} value={1.1 / 1.2} tone="danger" label="slowest event (0.2 s)" valueLabel="1.1 s" show={s === 4} delay={0.3} duration={1.4} />
      <Meter x={100} y={340} w={800} value={0.78 / 1.2} tone="info" label="average of the five" valueLabel="0.78 s" show={s === 4} delay={0.6} duration={1.2} />
      <Label x={100} y={430} size="sm" tone="accent" anchor="start" show={s === 4} delay={1}>Flink: no batch to wait for</Label>
      <Meter x={100} y={490} w={800} value={0.01} tone="success" label="every event" valueLabel="milliseconds" show={s === 4} delay={1.2} duration={0.4} />
      <Label x={500} y={590} size="sm" tone="muted" wrap={820} show={s === 4} delay={1.6}>
        illustrative numbers; Spark's lag is about the trigger interval plus the batch's run time
      </Label>

      {/* choosing */}
      <Table
        x={45}
        y={200}
        columns={['', 'Spark', 'Flink']}
        colW={[200, 355, 355]}
        rowH={56}
        rows={[
          ['model', 'micro-batches', 'one event at a time'],
          ['latency', 'sub-second to secs', 'milliseconds'],
          ['strength', 'one API with batch', 'fine state control'],
          ['choose if', 'seconds are fine', 'ms or complex state'],
        ]}
        highlightCols={{ 1: 'info', 2: 'accent' }}
        show={s >= 5}
      />
      <Box x={500} y={570} w={880} h={90} tone="success" fill="soft" show={s >= 5} delay={0.5}>
        <Label y={-16} size="sm">both keep state, use watermarks, recover from checkpoints</Label>
        <Label y={18} size="sm" tone="muted">pick by how fast the result must be acted on</Label>
      </Box>
      <Label x={500} y={680} size="sm" tone="accent" wrap={880} show={s === 6} delay={0.3}>
        Spark batches on a trigger; Flink streams each event
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Same events, two engines',
  steps: [
    { caption: 'The same five events arrive at both engines, at 0.2, 0.5, 0.9, 1.3 and 1.7 seconds. The numbers are illustrative.', duration: 8000 },
    { caption: 'Spark normally runs **micro-batches**. Events pile up until the next **trigger**, here every second; nothing is processed while they wait.', duration: 9000 },
    {
      caption: 'At each trigger Spark runs the collected events as one small batch job, taking 0.3 s. Three results appear at 1.3 s and two at 2.3 s. The event from 0.2 s waited **1.1 s**.',
      duration: 11000,
      checkpoint: {
        prompt: 'An event reaches Spark at 0.2 s. The trigger fires every second and each batch takes 0.3 s. When does its result come out?',
        options: ['About 0.2 s, straight away', 'At 1.3 s, after the first batch runs', 'At 2.3 s'],
        answer: 1,
        explanation: 'It waits in the micro-batch until the 1 s trigger, then the batch takes 0.3 s: result at 1.3 s.',
      },
    },
    { caption: 'Flink\'s operators run all the time. Each event goes through them the moment it arrives and its result follows within milliseconds. There is no batch to wait for.', duration: 9500 },
    { caption: 'Compare the delays. In Spark an event waits for the next trigger plus the batch\'s run time, here up to 1.1 s. In Flink every event is handled in milliseconds.', duration: 10000 },
    { caption: 'Why choose Spark anyway? It handles big volumes efficiently and uses the same DataFrame code as batch jobs. Flink wins when milliseconds matter or state and event-time logic get complex.', duration: 11000 },
    { caption: 'The interview answer: Spark Structured Streaming collects events into micro-batches, so latency is about the trigger interval; Flink processes each event as it arrives, in milliseconds. Pick by how fast someone must act.', duration: 10500 },
  ],
  Scene,
});
