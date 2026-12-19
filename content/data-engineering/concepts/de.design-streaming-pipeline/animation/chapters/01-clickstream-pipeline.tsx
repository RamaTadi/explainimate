'use client';
import { Arrow, Box, Cells, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   app and sink ink · Kafka topic warning · stream job accent · archive info
 *   events in flight warning · failure points danger · fixes / correct counts success
 */

const APP: Point = [110, 240];
const KAFKA: Point = [345, 240];
const JOB: Point = [600, 240];
const SINK: Point = [860, 240];
const ARCHIVE: Point = [345, 360];

const NODES: { id: string; at: Point; label: string; sub: string; tone: Tone; from: number }[] = [
  { id: 'app', at: APP, label: 'app', sub: 'producer', tone: 'ink', from: 1 },
  { id: 'kafka', at: KAFKA, label: 'Kafka topic', sub: 'clicks', tone: 'warning', from: 1 },
  { id: 'job', at: JOB, label: 'stream job', sub: 'consumer group', tone: 'accent', from: 2 },
  { id: 'sink', at: SINK, label: 'serving table', sub: 'dashboard reads', tone: 'ink', from: 5 },
];
const focus: Record<number, string[]> = { 1: ['app', 'kafka'], 2: ['job'], 3: ['job'], 4: ['job'], 5: ['sink'] };

// failure points, numbered on the diagram in step 7
const FAILS: { n: string; at: Point }[] = [
  { n: '1', at: [APP[0] + 70, 180] },
  { n: '2', at: [JOB[0] - 70, 180] },
  { n: '3', at: [JOB[0], 180] },
  { n: '4', at: [JOB[0] + 70, 180] },
  { n: '5', at: [KAFKA[0] + 70, 180] },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const chain = s >= 1 && s <= 7;
  const fails = s === 7;

  return (
    <>
      <SceneTitle sub="follow one event, then name every failure point">Designing a clickstream pipeline</SceneTitle>

      {/* step 0: requirements */}
      <Table
        x={90}
        y={170}
        label="0. clarify first (illustrative answers)"
        columns={['question', 'answer']}
        colW={[300, 520]}
        rowH={62}
        rows={[
          ['peak rate', '20,000 clicks a second'],
          ['freshness', 'dashboard within a minute'],
          ['accuracy', 'no double counting'],
          ['history', 'replay any past day'],
        ]}
        show={s === 0}
      />
      <Label x={500} y={540} size="sm" tone="muted" wrap={820} show={s === 0} delay={0.8}>
        a one-minute freshness target is why this is streaming, not a nightly batch
      </Label>

      {/* the chain */}
      {NODES.map((n) => (
        <Box
          key={n.id}
          x={n.at[0]}
          y={n.at[1]}
          w={190}
          h={84}
          tone={n.tone}
          fill={s >= n.from ? 'soft' : 'surface'}
          dashed={s < n.from}
          label={n.label}
          sub={n.sub}
          labelSize="sm"
          glow={(focus[s] ?? []).includes(n.id)}
          glowTone={n.tone}
          show={chain}
        />
      ))}
      <Arrow from={APP} to={KAFKA} trim={[97, 99]} tone="muted" show={chain} />
      <Arrow from={KAFKA} to={JOB} trim={[97, 99]} tone={s >= 2 ? 'muted' : 'faint'} show={chain} />
      <Arrow from={JOB} to={SINK} trim={[97, 99]} tone={s >= 5 ? 'muted' : 'faint'} show={chain} />
      <Box x={ARCHIVE[0]} y={ARCHIVE[1]} w={190} h={60} tone="info" fill="soft" label="raw archive (lake)" labelSize="xs" show={chain && s >= 6} glow={s === 6} glowTone="info" />
      <Arrow from={KAFKA} to={ARCHIVE} trim={[44, 32]} tone="info" show={chain && s >= 6} />
      <Travel path={[APP, KAFKA, JOB, SINK]} label="click" tone="warning" absorb show={s >= 1 && s <= 5} delay={0.3} duration={2.4} until={s === 1 ? 0.33 : s <= 4 ? 0.66 : 1} />

      {/* step 1: the event and the partitions */}
      <Box x={250} y={490} w={400} h={170} tone="warning" fill="surface" show={s === 1} delay={0.6}>
        <Label x={-170} y={-50} anchor="start" size="xs" mono>event_id: e-81f2</Label>
        <Label x={-170} y={-16} anchor="start" size="xs" mono>user_id: u42</Label>
        <Label x={-170} y={18} anchor="start" size="xs" mono>page: /pricing</Label>
        <Label x={-170} y={52} anchor="start" size="xs" mono>event_time: 10:00:41</Label>
      </Box>
      <Cells values={['p0', 'p1', 'p2', 'p3']} x={540} y={450} indices={false} label="partitions, keyed by user_id" highlight={{ 2: 'warning' }} show={s === 1} delay={1} />
      <Label x={700} y={560} size="xs" tone="muted" wrap={360} show={s === 1} delay={1.4}>
        one user&apos;s clicks stay in order; partitions are read in parallel
      </Label>

      {/* step 2: validate, dead-letter */}
      <Box x={600} y={470} w={300} h={70} tone="danger" fill="soft" label="dead-letter topic" sub="events that fail to parse" labelSize="sm" show={s === 2} delay={0.6} />
      <Arrow from={JOB} to={[600, 470]} trim={[44, 37]} tone="danger" dashed show={s === 2} delay={0.6} />
      <Label x={500} y={590} size="sm" tone="muted" wrap={860} show={s === 2} delay={1.2}>
        a malformed event is set aside with its error; the job keeps going, someone is alerted
      </Label>

      {/* step 3: windows */}
      <Cells values={['412', '389', '...']} keys={['w0', 'w1', 'w2']} x={260} y={450} cell={150} gap={10} indices={false} label="/pricing views per 1-minute window" highlight={{ 0: 'accent' }} show={s === 3 || s === 4} />
      {['10:00', '10:01', '10:02'].map((t, i) => (
        <Label key={t} x={335 + i * 160} y={560} size="xs" mono tone="muted" show={s === 3 || s === 4}>
          {t}
        </Label>
      ))}
      <Label x={500} y={620} size="sm" tone="muted" wrap={860} show={s === 3}>
        windows use event time: when the click happened, not when it arrived
      </Label>

      {/* step 4: watermark */}
      <Label x={500} y={620} size="sm" tone="accent" weight={650} wrap={860} show={s === 4}>
        watermark = latest event time seen − 2 minutes
      </Label>
      <Label x={500} y={670} size="xs" tone="muted" wrap={860} show={s === 4} delay={0.6}>
        a window is final once the watermark passes its end; later clicks go to a late-data output
      </Label>

      {/* step 5: idempotent sink after a crash */}
      <Table
        x={150}
        y={420}
        label="serving table, keyed by (page, window_start)"
        columns={['page', 'window_start', 'views']}
        colW={[220, 260, 220]}
        rowH={56}
        rows={[['/pricing', '10:00', '412']]}
        highlightRows={{ 0: 'success' }}
        show={s === 5}
      />
      <Label x={500} y={580} size="sm" tone="success" weight={650} wrap={860} show={s === 5} delay={0.8}>
        crash, restart from checkpoint, rewrite 10:00: upsert replaces 412 with 412
      </Label>
      <Label x={500} y={630} size="xs" tone="danger" wrap={860} show={s === 5} delay={1.4}>
        an append-only sink would now hold 824
      </Label>

      {/* step 6: archive */}
      <Label x={660} y={470} size="sm" tone="info" wrap={560} show={s === 6} delay={0.6}>
        Kafka keeps events for a limited time; the lake keeps them for replay and batch analysis
      </Label>

      {/* step 7: failure points */}
      {FAILS.map((f, i) => (
        <Box key={f.n} x={f.at[0]} y={f.at[1]} w={44} h={44} radius={22} tone="danger" fill="solid" label={f.n} labelSize="sm" show={fails} delay={0.2 + i * 0.15} />
      ))}
      <Table
        x={60}
        y={420}
        columns={['#', 'failure', 'fix']}
        colW={[60, 380, 440]}
        rowH={50}
        rows={[
          ['1', 'retry sends a click twice', 'event_id + upsert'],
          ['2', 'malformed event', 'dead-letter topic + alert'],
          ['3', 'click arrives very late', 'watermark, late output'],
          ['4', 'job crashes', 'checkpoint + upsert'],
          ['5', 'job falls behind (lag)', 'alert on lag, scale out'],
        ]}
        show={fails}
        delay={0.6}
      />

      {/* step 8: summary */}
      <Box x={500} y={260} w={860} h={64} tone="ink" fill="soft" label="clarify: rate, freshness, accuracy, history" labelSize="sm" show={s >= 8} />
      <Box x={500} y={340} w={860} h={64} tone="warning" fill="soft" label="app → partitioned Kafka topic (id + event time)" labelSize="sm" show={s >= 8} delay={0.15} />
      <Box x={500} y={420} w={860} h={64} tone="accent" fill="soft" label="stream job: validate, windows, watermark, checkpoints" labelSize="sm" show={s >= 8} delay={0.3} />
      <Box x={500} y={500} w={860} h={64} tone="success" fill="soft" label="idempotent upsert sink + raw archive" labelSize="sm" show={s >= 8} delay={0.45} />
      <Box x={500} y={580} w={860} h={64} tone="danger" fill="soft" label="name each failure point and its fix" labelSize="sm" show={s >= 8} delay={0.6} />
    </>
  );
}

export default defineChapter({
  title: 'A clickstream pipeline',
  steps: [
    {
      caption: 'Design a clickstream pipeline for a live dashboard of page views. Clarify first: the peak rate, how fresh the numbers must be, whether they must be exact, and how far back you must replay.',
      duration: 10000,
    },
    {
      caption: 'The app, the **producer**, sends each click with a unique `event_id` and its **event time**. It lands in a Kafka topic, in the partition chosen by `user_id`, so each user\'s clicks stay in order.',
      duration: 10500,
    },
    {
      caption: 'A **stream job**, running as a consumer group, reads the partitions in parallel and validates each event. One that cannot be parsed goes to a **dead-letter topic**, a side topic for failed events, instead of crashing the job.',
      duration: 11000,
    },
    {
      caption: 'The job counts views per page in **1-minute windows** by event time, when the click happened, not when it arrived.',
      duration: 8000,
    },
    {
      caption: 'Clicks arrive late, so a **watermark** makes each window wait 2 minutes past its end before its count is final. A longer wait is more accurate but makes results later.',
      duration: 9500,
    },
    {
      caption: 'The job crashes after writing the 10:00 count but before its **checkpoint**. On restart it rewrites the window, and because the sink **upserts** by `(page, window_start)`, the count stays 412.',
      duration: 12000,
      checkpoint: {
        prompt: 'The job wrote the 10:00 count of 412, then crashed before saving its checkpoint. After restart it processes those clicks again. What does the dashboard show?',
        options: ['824: the window is counted twice', '412: the upsert replaces the row with the same key', 'Nothing: the window is lost'],
        answer: 1,
        explanation: 'The sink is keyed by (page, window_start), so the rewritten count replaces the old one. Replays become harmless.',
      },
    },
    {
      caption: 'Raw events are also copied to a **raw archive** in the data lake. Kafka keeps them only for a limited time; the archive lets you replay any day or analyse it in batch.',
      duration: 9500,
    },
    {
      caption: 'Now name the **failure points**: duplicate sends, malformed events, very late clicks, crashes, and the job falling behind, called consumer lag. Each one has a fix in the design.',
      duration: 11500,
    },
    {
      caption: 'The interview answer: clarify, then follow one event: partitioned Kafka topic, a stream job with validation, windows, a watermark and checkpoints, an idempotent sink and a raw archive. Then walk the failure points.',
      duration: 10500,
    },
  ],
  Scene,
});
