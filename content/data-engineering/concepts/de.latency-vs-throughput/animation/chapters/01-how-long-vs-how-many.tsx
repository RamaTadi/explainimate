'use client';
import { Box, Counter, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the pipe (the processing step) info · items in flight warning
 *   latency (time for one item) accent · throughput (items per second) success
 *   waiting for a batch to fill danger
 */

const PIPE_X0 = 220;
const PIPE_X1 = 780;
const PIPE_MID = (PIPE_X0 + PIPE_X1) / 2;
const ONE_Y = 330;
const LANES = [240, 300, 360, 420];
const IN_X = 130;
const OUT_X = 870;
// Travel duration at 1x: the animated item really takes 2 s, matching the illustrative 2 s per item.
const PASS = 2;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const wide = s === 3;
  const batch = s === 4;
  const pipe = s <= 4;

  const latency = c.pick<number>({ 0: 0, 1: 2, 4: 60 });
  const perMin = c.pick<number>({ 0: 0, 2: 30, 3: 120, 4: 600 });

  return (
    <>
      <SceneTitle sub="how long one item takes vs how many get through">Latency vs throughput</SceneTitle>

      {/* the processing step, drawn as a pipe that can widen */}
      <Box x={PIPE_MID} y={wide ? 330 : ONE_Y} w={PIPE_X1 - PIPE_X0} h={wide ? 250 : 80} tone="info" fill="soft" show={pipe}>
        <Label y={wide ? -150 : -65} size="xs" tone="info">{wide ? '4 workers in parallel' : batch ? 'one run: 100 items together' : 'one worker: 2 s per item'}</Label>
      </Box>

      {LANES.map((y, k) => (
        <Label key={`w-${k}`} x={PIPE_X0 + 20} y={y} anchor="start" size="xs" tone="faint" show={wide} delay={0.3}>{`worker ${k + 1}`}</Label>
      ))}

      {/* step 1: one item, timed */}
      <Travel path={[[IN_X, ONE_Y], [OUT_X, ONE_Y]]} label="item" size="xs" tone="warning" glow show={s === 1} delay={0.5} duration={PASS} />

      {/* step 2: one after another */}
      {[0, 1, 2, 3].map((k) => (
        <Travel key={`seq-${k}`} path={[[IN_X, ONE_Y], [OUT_X, ONE_Y]]} label={`#${k + 1}`} size="xs" tone="warning" absorb show={s === 2} delay={0.3 + k * PASS} duration={PASS} />
      ))}

      {/* step 3: four lanes at once */}
      {[0, 1].flatMap((wave) =>
        LANES.map((y, k) => <Travel key={`par-${wave}-${k}`} path={[[IN_X, y], [OUT_X, y]]} label={`#${wave * 4 + k + 1}`} size="xs" tone="warning" absorb show={wide} delay={0.4 + wave * PASS} duration={PASS} />),
      )}

      {/* step 4: wait for 100, then go together */}
      <Box x={IN_X - 10} y={ONE_Y - 105} w={180} h={50} label="waiting to fill" labelSize="xs" tone="danger" fill="soft" show={batch} delay={0.3} />
      <Counter x={IN_X - 10} y={ONE_Y - 40} value={batch ? 100 : 0} size="md" tone="danger" format={(v) => `${Math.round(v)} / 100`} show={batch} delay={0.4} />
      <Travel path={[[IN_X, ONE_Y + 10], [OUT_X, ONE_Y + 10]]} label="100 items" size="xs" tone="warning" w={170} h={50} absorb show={batch} delay={2.2} duration={PASS} />

      {/* the two meters */}
      <Counter x={300} y={590} value={latency} size="xl" tone="accent" format={(v) => (latency === 0 ? '?' : `${Math.round(v)} s`)} label="latency: time for one item" show={pipe} delay={s === 1 ? 2.5 : s === 4 ? 4.2 : 0} />
      <Counter x={700} y={590} value={perMin} size="xl" tone="success" format={(v) => (perMin === 0 ? '?' : `${Math.round(v)}/min`)} label="throughput: items per minute" show={pipe} delay={s === 2 ? 4.5 : s === 3 ? 2.6 : s === 4 ? 4.2 : 0} />
      <Label x={300} y={695} size="xs" tone="muted" show={wide} delay={2.6}>unchanged</Label>
      <Label x={700} y={695} size="xs" tone="muted" show={wide} delay={2.6}>4x</Label>
      <Label x={500} y={700} size="xs" tone="faint" wrap={880} show={batch} delay={4.4}>illustrative: items arrive 2 per second; one run handles 100 in 10 s</Label>

      {/* step 5: batch vs streaming */}
      <Table
        x={60}
        y={200}
        columns={['', 'latency', 'throughput', 'good for']}
        colW={[190, 200, 210, 280]}
        rowH={64}
        rows={[
          ['streaming', 'seconds', 'lower', 'fraud checks'],
          ['batch', 'hours', 'high', 'nightly loads'],
        ]}
        highlightCols={{ 1: 'accent', 2: 'success' }}
        show={s >= 5}
      />
      <Box x={500} y={500} w={880} h={70} tone="muted" fill="surface" show={s >= 5} delay={0.6}>
        <Label size="sm" wrap={840}>parallel workers raise throughput, not latency; batching raises throughput and latency</Label>
      </Box>
    </>
  );
}

export default defineChapter({
  title: 'How long vs how many',
  steps: [
    { caption: 'A processing step, drawn as a pipe. Two different questions: how long does **one** item take to get through, and how **many** items get through per minute?', duration: 7500 },
    { caption: '**Latency** is the time one item takes from entering to leaving. Here one worker needs 2 seconds per item (illustrative), so latency is 2 seconds.', duration: 8000 },
    { caption: '**Throughput** is how many items finish per unit of time. One item every 2 seconds is 0.5 per second: 30 items per minute.', duration: 10000 },
    {
      caption: 'Widen the pipe: **4 workers in parallel**. Four items finish every 2 seconds, so throughput rises to 120 per minute. But each item still takes 2 seconds: latency is **unchanged**.',
      duration: 10000,
      checkpoint: {
        prompt: 'We add three more workers, so four items are processed in parallel. What happens to latency, the time for one item?',
        options: ['It drops to 0.5 s', 'It stays 2 s; only throughput goes up'],
        answer: 1,
        explanation: 'Like adding lanes to a motorway: more cars per hour, same travel time per car. Parallel work raises throughput, not latency.',
      },
    },
    { caption: '**Batching** goes further: collect 100 items, then process them together. Shared start-up costs make throughput much higher, but every item first **waits for the batch to fill**, so latency grows to about a minute.', duration: 11500 },
    { caption: 'The interview answer: latency is time per item, throughput is items per second. Batch favours throughput, streaming favours latency; choose by whether someone is waiting on each result.', duration: 9500 },
  ],
  Scene,
});
