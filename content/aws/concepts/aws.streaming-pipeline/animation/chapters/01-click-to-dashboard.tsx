'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   users muted · Kinesis stream info · Firehose accent · S3 / catalog ink
 *   Athena + dashboard success · click events in flight warning · fast alert branch danger
 * Buffer interval and latency figures are illustrative.
 */

const Y = 330;
const USERS: Point = [80, Y];
const KDS: Point = [250, Y];
const FH: Point = [420, Y];
const S3: Point = [590, Y];
const ATH: Point = [760, Y];
const DASH: Point = [920, Y];
const R = 46;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const pipe = s >= 1 && s <= 6;
  const fhOn = s >= 2;
  const queryOn = s >= 3;

  const seg = (a: Point, b: Point): Point[] => [[a[0] + R, a[1]], [b[0] - R, b[1]]];

  return (
    <>
      <SceneTitle sub="click → stream → Firehose → S3 → Athena → dashboard">Clickstream analytics pipeline</SceneTitle>

      {/* step 0: requirements */}
      <Box x={500} y={250} w={760} h={74} label="millions of click events a day" tone="muted" show={s === 0} />
      <Box x={500} y={350} w={760} h={74} label="dashboard of clicks per page, a few minutes fresh" tone="success" show={s === 0} delay={0.4} />
      <Box x={500} y={450} w={760} h={74} label="full history kept cheaply" tone="ink" show={s === 0} delay={0.8} />
      <Box x={500} y={550} w={760} h={74} label="alert within seconds when checkout errors spike" tone="danger" show={s === 0} delay={1.2} />

      {/* the pipeline */}
      <NetNode kind="user" x={USERS[0]} y={Y} size={80} label="browsers" tone="muted" show={pipe} />
      <NetNode kind="queue" x={KDS[0]} y={Y} size={84} label="Kinesis" sub="stream" tone="info" show={pipe} />
      <NetNode kind="function" x={FH[0]} y={Y} size={84} label="Firehose" tone="accent" show={pipe && fhOn} />
      <NetNode kind="storage" x={S3[0]} y={Y} size={84} label="S3" sub="Parquet" tone="ink" show={pipe && fhOn} />
      <NetNode kind="server" x={ATH[0]} y={Y} size={84} label="Athena" sub="SQL" tone="success" show={pipe && queryOn} />
      <NetNode kind="client" x={DASH[0]} y={Y} size={80} label="dashboard" tone="success" glow={s === 5} show={pipe && queryOn} />
      <Arrow from={seg(USERS, KDS)[0]!} to={seg(USERS, KDS)[1]!} tone="faint" show={pipe} />
      <Arrow from={seg(KDS, FH)[0]!} to={seg(KDS, FH)[1]!} tone="faint" show={pipe && fhOn} />
      <Arrow from={seg(FH, S3)[0]!} to={seg(FH, S3)[1]!} tone="faint" show={pipe && fhOn} />
      <Arrow from={seg(S3, ATH)[0]!} to={seg(S3, ATH)[1]!} tone="faint" show={pipe && queryOn} />
      <Arrow from={seg(ATH, DASH)[0]!} to={seg(ATH, DASH)[1]!} tone="faint" show={pipe && queryOn} />
      <Box x={675} y={520} w={300} h={66} label="Glue catalog table" sub="columns + date partitions" labelSize="sm" tone="ink" show={pipe && (s === 3 || s === 4)} delay={0.3} />

      {/* motion */}
      {s === 1 && [0, 1, 2].map((i) => <Travel key={`c1-${i}`} path={seg(USERS, KDS)} label="click" size="xs" tone="warning" absorb delay={0.3 + i * 0.5} duration={0.8} />)}
      {s === 2 && <Travel key="c2" path={seg(KDS, FH)} label="events" size="xs" tone="warning" absorb delay={0.3} duration={0.9} />}
      {s === 2 && <Travel key="f2" path={seg(FH, S3)} label="file" size="xs" tone="accent" absorb delay={1.8} duration={0.9} />}
      {s === 3 && <Travel key="q3" path={seg(S3, ATH)} label="scan" size="xs" tone="success" absorb delay={0.6} duration={0.9} />}
      {s === 3 && <Travel key="d3" path={seg(ATH, DASH)} label="rows" size="xs" tone="success" absorb delay={1.7} duration={0.8} />}
      {s === 5 && (
        <Travel key="all" path={[[USERS[0] + R, Y - 70], [DASH[0] - R, Y - 70]]} label="one click" size="xs" tone="warning" glow delay={0.3} duration={3.2} />
      )}

      <Label x={500} y={540} size="sm" tone="info" wrap={820} show={s === 1} delay={1.6}>
        the stream absorbs bursts, and several readers can consume the same events
      </Label>
      <Label x={500} y={540} size="sm" tone="accent" wrap={820} show={s === 2} delay={2.6}>
        Firehose waits for its buffer, then writes one Parquet file under today&apos;s date prefix
      </Label>

      {/* step 5: where the minutes go */}
      <Table
        x={150}
        y={450}
        columns={['stage', 'adds (illustrative)']}
        colW={[360, 340]}
        rowH={50}
        rows={[
          ['Kinesis stream', 'under a second'],
          ['Firehose buffer', 'up to 60 s'],
          ['Athena query', 'a few seconds'],
          ['dashboard refresh', 'up to its interval'],
        ]}
        highlightRows={{ 1: 'accent', 3: 'accent' }}
        show={s === 5}
        delay={0.4}
      />

      {/* step 6: the fast branch */}
      <Box x={250} y={540} w={260} h={80} label="stream app" sub="Flink or Lambda" tone="danger" show={s === 6} />
      <Box x={620} y={540} w={300} h={80} label="alert: checkout errors" sub="seconds, no files" labelSize="sm" tone="danger" show={s === 6} delay={0.4} />
      <Arrow from={[KDS[0], Y + 100]} to={[KDS[0], 495]} tone="danger" show={s === 6} />
      <Arrow from={[385, 540]} to={[465, 540]} tone="danger" show={s === 6} delay={0.4} />
      {s === 6 && <Travel key="fast" path={[[KDS[0], Y + 100], [KDS[0], 495]]} label="errors" size="xs" tone="danger" absorb delay={0.8} duration={0.8} />}

      <Table
        x={60}
        y={190}
        columns={['choice', 'why']}
        colW={[380, 500]}
        rowH={70}
        rows={[
          ['short Firehose buffer', 'fresher, but many small files'],
          ['Parquet + date partitions', 'queries read only needed data'],
          ['raw events kept in S3', 'recompute any metric later'],
          ['stream before Firehose', 'room for a second, fast reader'],
        ]}
        highlightCols={{ 0: 'accent' }}
        show={s === 7}
      />
      <Label x={500} y={400} size="md" wrap={840} show={s === 8} delay={0.2}>
        Clicks go into a Kinesis stream; Firehose batches them into date-partitioned Parquet in S3; a Glue table and Athena feed a dashboard that is minutes fresh. A second stream reader handles alerts that need seconds.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'From click to dashboard',
  steps: [
    { caption: 'The brief: millions of clicks a day, a dashboard of clicks per page that is a few minutes fresh, cheap full history, and an alert within seconds when checkout errors spike.', duration: 11000 },
    { caption: '**Ingest.** Each click is a small JSON event sent to a **Kinesis data stream**. The stream soaks up bursts and lets several readers consume the same events.', duration: 10000 },
    { caption: '**Deliver.** **Firehose** reads the stream, buffers events, converts them to Parquet, a column-based file format, and writes files into S3 under date prefixes.', duration: 10500 },
    { caption: '**Query.** A Glue catalog table describes the files and their date partitions. **Athena** runs SQL on them, and the dashboard reruns its query every few minutes.', duration: 10500 },
    {
      caption: 'A user clicks right now.',
      duration: 6000,
      checkpoint: {
        prompt: 'Roughly when does this click show up on the dashboard?',
        options: ['Instantly', 'Within a few minutes', 'Tomorrow, after a nightly job'],
        answer: 1,
        explanation: 'Each stage adds a little delay, and the Firehose buffer and dashboard refresh add the most. The result is minutes fresh, not instant.',
      },
    },
    { caption: 'The click crosses every stage. The stream adds under a second, but the **Firehose buffer** and the **dashboard refresh** each add up to their interval. Minutes fresh, not instant.', duration: 12000 },
    { caption: 'The checkout alert cannot wait minutes. A second reader on the same stream, a **stream-processing app**, counts errors per minute and alerts in seconds. This is why the stream sits in front of Firehose.', duration: 12000 },
    { caption: 'The trade-offs: a shorter buffer is fresher but makes many small files that slow Athena. Parquet and date partitions cut how much each query scans, and Athena bills by data scanned.', duration: 11500 },
    { caption: 'The interview answer: stream, Firehose, S3, Glue, Athena for minutes-fresh analytics and cheap history, plus a streaming branch for anything that needs seconds.', duration: 9500 },
  ],
  Scene,
});
