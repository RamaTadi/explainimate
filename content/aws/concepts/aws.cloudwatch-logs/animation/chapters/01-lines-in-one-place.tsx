'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   Lambda function info · EC2 instance ink · CloudWatch Logs accent · log lines in flight warning
 *   the error line danger · metric / alarm built from logs success
 * Times and messages are illustrative.
 */

const ROWS: { key: string; from: 'lambda' | 'ec2'; row: [string, string, string] }[] = [
  { key: 'l1', from: 'lambda', row: ['14:01:58', 'checkout', 'order 991 placed'] },
  { key: 'e1', from: 'ec2', row: ['14:02:03', 'web', 'GET /cart 200'] },
  { key: 'l2', from: 'lambda', row: ['14:02:07', 'checkout', 'ERROR payment timeout'] },
  { key: 'e2', from: 'ec2', row: ['14:02:09', 'web', 'GET /home 200'] },
  { key: 'l3', from: 'lambda', row: ['14:02:15', 'checkout', 'order 992 placed'] },
];
const ERR = 2;
const LAMBDA: [number, number] = [110, 280];
const EC2: [number, number] = [110, 500];
const TX = 300;
const TY = 230;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const hook = s === 0;
  const levels = s === 1;
  const table = s >= 2 && s <= 6;
  const visible = ROWS.filter((r) => (r.from === 'lambda' ? s >= 2 : s >= 3));
  const filtered = s >= 5 && s <= 6;
  const errIndex = visible.findIndex((r) => r.key === 'l2');

  return (
    <>
      <SceneTitle sub="log lines that outlive their servers">CloudWatch Logs</SceneTitle>

      {/* hook: logs on a server's own disk */}
      <NetNode kind="server" x={300} y={380} size={100} tone="danger" label="instance (terminated)" show={hook} />
      <Box x={600} y={380} w={300} h={90} label="app.log on its disk" sub="gone with the server" labelSize="sm" tone="danger" fill="soft" dashed show={hook} delay={0.8} />

      {/* three levels */}
      <Box x={500} y={420} w={820} h={440} fill="soft" tone="accent" tag="log group: /aws/lambda/checkout · retention 30 days" show={levels} />
      {[0, 1].map((i) => (
        <Box key={`st${i}`} x={500} y={330 + i * 190} w={740} h={150} fill="surface" tone="muted" tag={`log stream: execution environment ${i + 1}`} show={levels} delay={0.6 + i * 0.3} />
      ))}
      {[0, 1].map((i) => (
        <Box key={`ev${i}`} x={500} y={330 + i * 190} w={640} h={60} label={i === 0 ? '14:01:58  order 991 placed' : '14:02:15  order 992 placed'} mono labelSize="xs" tone="warning" fill="soft" show={levels} delay={1.4 + i * 0.3} />
      ))}
      <Label x={500} y={665} size="xs" tone="warning" show={levels} delay={2}>
        log event = one line + a timestamp
      </Label>

      {/* sources */}
      <NetNode kind="function" x={LAMBDA[0]} y={LAMBDA[1]} size={80} tone="info" label="Lambda" sub="checkout" show={table} />
      <NetNode kind="server" x={EC2[0]} y={EC2[1]} size={80} label="EC2 + agent" sub="web" show={table && s >= 3} />
      <Arrow from={[LAMBDA[0] + 45, LAMBDA[1]]} to={[TX - 10, LAMBDA[1]]} tone="muted" show={table} />
      <Arrow from={[EC2[0] + 45, EC2[1]]} to={[TX - 10, EC2[1]]} tone="muted" show={table && s >= 3} />
      {s === 2 && [0, 1].map((k) => <Travel key={`lt${k}`} path={[[LAMBDA[0] + 45, LAMBDA[1]], [TX - 10, LAMBDA[1]]]} label="print()" size="xs" tone="warning" absorb delay={0.3 + k * 1} duration={0.9} />)}
      {s === 3 && [0, 1].map((k) => <Travel key={`et${k}`} path={[[EC2[0] + 45, EC2[1]], [TX - 10, EC2[1]]]} label="app.log" size="xs" tone="warning" absorb delay={0.3 + k * 1} duration={0.9} />)}

      <Table
        x={TX}
        y={TY}
        colW={[140, 170, 370]}
        rowH={54}
        columns={['time', 'log group', 'message']}
        rows={visible.map((r) => r.row)}
        rowKeys={visible.map((r) => r.key)}
        highlightRows={filtered && errIndex >= 0 ? { [errIndex]: 'danger' } : {}}
        dimRows={filtered ? visible.map((_, i) => i).filter((i) => i !== errIndex) : []}
        label="CloudWatch Logs"
        show={table}
      />
      <Box x={640} y={600} w={420} h={56} label='filter: "ERROR"  14:00 to 14:05' mono labelSize="xs" tone="accent" fill="soft" show={s === 5} delay={0.2} />

      {/* metric filter → alarm */}
      <Box x={455} y={630} w={310} h={60} label="metric filter: count ERROR" labelSize="xs" tone="success" fill="soft" show={s === 6} delay={0.4} />
      <Arrow from={[610, 630]} to={[705, 630]} tone="success" show={s === 6} delay={0.8} />
      <Box x={830} y={630} w={250} h={60} label="alarm: > 5 in 5 min" labelSize="xs" tone="success" fill="soft" show={s === 6} delay={1} />

      <Box x={500} y={435} w={960} h={590} fill="surface" tone="accent" show={s === 7} />
      <Label x={500} y={435} size="md" wrap={800} show={s === 7} delay={0.2}>
        Events → streams → log groups (with retention). Lambda logs automatically; EC2 uses the agent. Search with filters or Logs Insights; metric filters turn lines into alarms.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Every line in one place',
  steps: [
    { caption: 'Logs written to a server\'s own disk die with it. When an Auto Scaling group terminates an instance, its `app.log` is gone, exactly when you need it to explain a crash.', duration: 10500 },
    { caption: '**CloudWatch Logs** keeps lines centrally, in three levels. A **log event** is one line with a timestamp. A **log stream** is the events from one source. A **log group** holds all streams of one app and sets **retention**: how long to keep them.', duration: 14500 },
    { caption: 'A **Lambda** function needs no setup: whatever it prints goes to its log group, `/aws/lambda/checkout`, as long as its permissions allow writing logs.', duration: 10500 },
    { caption: 'An **EC2** instance does not send its files by itself. You install the **CloudWatch agent**, which reads chosen log files and ships every new line to a log group.', duration: 11000 },
    {
      caption: 'A customer reports that checkout failed at about 14:02. Thousands of lines arrived around then.',
      duration: 8000,
      checkpoint: {
        prompt: 'How do you find the failing request without scrolling through every line?',
        options: ['Log in to each server and read its files', 'Filter the log groups for ERROR around 14:02', 'Wait for the next CloudWatch metric point'],
        answer: 1,
        explanation: 'Because every line is central and timestamped, one filter (or a Logs Insights query) over the time range finds it across all sources.',
      },
    },
    { caption: 'Filter for `ERROR` between 14:00 and 14:05: one line, `payment timeout`, from the checkout function. **Logs Insights**, a query language for logs, does the same across many log groups.', duration: 12000 },
    { caption: 'To be warned next time, add a **metric filter**: it counts lines matching `ERROR` and publishes the count as a metric. An ordinary alarm on that metric pages the on-call engineer.', duration: 12000 },
    { caption: 'The interview answer: CloudWatch Logs stores events in streams, grouped per app into log groups with retention. Lambda logs there automatically, EC2 through the CloudWatch agent. Search with filters or Logs Insights, and alarm via metric filters.', duration: 13500 },
  ],
  Scene,
});
