'use client';
import { Arrow, Box, Label, Meter, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   producer muted · Firehose accent · records in flight warning · S3 files success
 *   your own consumer code (Data Streams) info · problems danger
 * Buffer limits (5 MB or 60 s) and traffic numbers are illustrative.
 */

const PROD: [number, number] = [110, 390];
const FH: [number, number] = [450, 390];
const S3: [number, number] = [840, 330];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const fh = s >= 1 && s <= 6;

  const fill = c.pick({ 1: 0, 2: 0.6, 3: 1, 4: 0.2, 5: 0.2 });
  const mb = c.pick({ 1: '0 MB', 2: '3 MB', 3: '5 MB: full', 4: '1 MB', 5: '1 MB' });
  const clock = c.pick({ 1: '', 2: 't = 12 s', 3: 't = 20 s', 4: 't = 45 s', 5: 't = 60 s: time up' });
  const flushed = s === 3 || s === 5;
  const files = s >= 6 ? 2 : s >= 5 ? 2 : s >= 3 ? 1 : 0;

  return (
    <>
      <SceneTitle sub="buffered, then written in batches, with no consumer code">Firehose: managed delivery</SceneTitle>

      {/* step 0: Data Streams needs your consumer */}
      <NetNode kind="server" x={100} y={380} size={84} label="producer" tone="muted" show={s === 0} />
      <Box x={330} y={380} w={190} h={150} label="Data Stream" sub="sized in shards" labelSize="sm" tone="ink" show={s === 0} />
      <Box x={600} y={380} w={210} h={150} label="consumer" sub="your code" tone="info" show={s === 0} delay={0.4} />
      <NetNode kind="storage" x={870} y={380} size={90} label="S3" tone="success" show={s === 0} />
      <Arrow from={[140, 380]} to={[235, 380]} tone="muted" show={s === 0} />
      <Arrow from={[425, 380]} to={[495, 380]} tone="muted" show={s === 0} />
      <Arrow from={[705, 380]} to={[825, 380]} tone="muted" show={s === 0} />
      <Label x={600} y={540} size="sm" tone="info" wrap={420} show={s === 0} delay={1}>
        read, batch, retry, write files, scale: all yours
      </Label>

      {/* steps 1-6: Firehose */}
      <NetNode kind="server" x={PROD[0]} y={PROD[1]} size={84} label="producer" sub="app logs, clicks" tone="muted" show={fh} />
      <Box x={FH[0]} y={FH[1]} w={340} h={210} tone="accent" glow={flushed} show={fh} />
      <Label x={FH[0]} y={FH[1] - 70} size="md" weight={650} tone="accent" show={fh}>
        Firehose
      </Label>
      <Label x={FH[0]} y={FH[1] - 35} size="xs" tone="muted" show={fh && s <= 5}>
        flush at 5 MB or 60 s (illustrative)
      </Label>
      <Meter x={FH[0] - 120} y={FH[1] + 20} w={240} h={22} value={fill} tone={flushed ? 'success' : 'warning'} label="buffer" valueLabel={mb} show={s >= 1 && s <= 5} />
      <Label x={FH[0]} y={FH[1] + 75} size="sm" mono tone={s === 5 ? 'danger' : 'ink'} show={s >= 2 && s <= 5}>
        {clock}
      </Label>
      <Label x={FH[0]} y={FH[1] + 15} size="sm" tone="ink" show={s === 6}>
        {'1. Lambda cleans records\n2. JSON to Parquet\n3. date prefixes'}
      </Label>
      <NetNode kind="storage" x={S3[0]} y={S3[1]} size={96} label="S3" tone="success" show={fh} />
      <Arrow from={[160, 390]} to={[275, 390]} tone="muted" show={fh} />
      <Arrow from={[625, 370]} to={[785, 340]} tone="success" show={fh} />

      {/* records flowing in */}
      {(s === 2 || s === 3) && [0, 1, 2, 3].map((i) => (
        <Travel key={`r${s}-${i}`} path={[[150, 390], [280, 390]]} label="rec" size="xs" tone="warning" absorb delay={0.2 + i * 0.45} duration={0.7} />
      ))}
      {s === 4 && <Travel key="r4" path={[[150, 390], [280, 390]]} label="rec" size="xs" tone="warning" absorb delay={0.4} duration={1.2} />}
      {s === 3 && <Travel key="f1" path={[[625, 370], [785, 340]]} label="file 1" size="xs" tone="success" absorb glow delay={2.2} duration={1} />}
      {s === 5 && <Travel key="f2" path={[[625, 370], [785, 340]]} label="file 2" size="xs" tone="success" absorb glow delay={1} duration={1} />}

      <Box x={S3[0]} y={460} w={190} h={46} label="file 1: 5 MB" mono labelSize="sm" tone="success" show={fh && files >= 1} delay={s === 3 ? 3.1 : 0} />
      <Box x={S3[0]} y={520} w={190} h={46} label="file 2: 1 MB" mono labelSize="sm" tone="success" show={fh && files >= 2} delay={s === 5 ? 1.9 : 0} />
      <Label x={S3[0]} y={590} size="xs" mono tone="muted" show={s === 6} delay={0.6}>
        clicks/dt=2026-12-23/
      </Label>
      <Label x={500} y={650} size="sm" tone="danger" wrap={820} show={s === 5} delay={2.2}>
        the record that arrived at 0 s waited a whole minute: near real time, not instant
      </Label>

      <Table
        x={60}
        y={180}
        columns={['', 'Data Streams', 'Firehose']}
        colW={[290, 290, 320]}
        rowH={64}
        rows={[
          ['consumer code', 'you write it', 'none'],
          ['capacity', 'you size shards', 'scales by itself'],
          ['latency', 'under a second', 'up to the interval'],
          ['replay, many readers', 'yes', 'no'],
          ['its job', 'process a stream', 'deliver it somewhere'],
        ]}
        highlightCols={{ 2: 'accent' }}
        show={s === 7}
      />
      <Label x={500} y={650} size="sm" tone="muted" wrap={840} show={s === 7} delay={0.8}>
        analysing the stream while it flows (counts per minute, alerts)? run a Managed Service for Apache Flink app, formerly Kinesis Data Analytics
      </Label>

      <Label x={500} y={400} size="md" wrap={840} show={s === 8} delay={0.2}>
        Firehose buffers records and writes them in batches to S3, Redshift or OpenSearch when a size or time limit is hit. No consumer code or shards, but near-real-time delivery and no replay.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Buffer, then deliver',
  steps: [
    { caption: 'With **Kinesis Data Streams**, getting records into S3 means writing a **consumer**: code that reads the stream, groups records, retries failures, writes files and scales with the shards.', duration: 10500 },
    { caption: '**Firehose** replaces all of that. You create a delivery stream, point it at a destination such as S3, and producers send records to it. It holds them in a **buffer** and scales by itself.', duration: 11000 },
    { caption: 'Busy traffic: records pour in. The buffer fills toward its size limit, here 5 MB, with the clock at 12 seconds.', duration: 8000 },
    { caption: 'At 20 seconds the buffer hits 5 MB. Firehose writes the whole batch as **one file** in S3 and starts a fresh buffer. The size limit came first.', duration: 10000 },
    {
      caption: 'Now traffic is quiet: after 45 seconds only 1 MB has arrived.',
      duration: 7000,
      checkpoint: {
        prompt: 'The buffer limits are 5 MB or 60 seconds. With only 1 MB so far, when is it written to S3?',
        options: ['Never, until 5 MB arrives', 'At 60 seconds, as a 1 MB file', 'Immediately, one file per record'],
        answer: 1,
        explanation: 'Whichever limit is reached first triggers delivery. With quiet traffic, the time limit wins.',
      },
    },
    { caption: 'At 60 seconds the time limit fires and Firehose writes a smaller 1 MB file. A record can wait up to the interval, so delivery is **near real time**. Shorter intervals mean fresher data but many small files.', duration: 12000 },
    { caption: 'On the way, Firehose can call a Lambda function to clean each record, convert JSON to Parquet, and write files under date prefixes, ready for Athena to query.', duration: 10000 },
    { caption: 'Side by side: Data Streams is for processing a stream with your own code, with replay and many readers. Firehose is for delivering it somewhere with no code. For live analysis, run a stream-processing app on the stream.', duration: 12500 },
    { caption: 'The interview answer: Firehose is managed, buffered delivery into S3, Redshift or OpenSearch. You trade instant delivery and replay for zero consumer code.', duration: 9000 },
  ],
  Scene,
});
