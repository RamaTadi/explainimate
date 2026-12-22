'use client';
import { Arrow, Box, CodeBlock, Label, LineChart, NetNode, SceneTitle, Table, Timeline, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   services ink · the request in flight accent · logs info · metrics warning · traces success
 *   the slow hop (payments) danger
 * All times are illustrative, chosen to be consistent across the three views.
 */

const SVC = [
  { k: 'gateway', x: 160, y: 360 },
  { k: 'orders', x: 430, y: 360 },
  { k: 'inventory', x: 740, y: 250 },
  { k: 'payments', x: 740, y: 480 },
];

const LOGS = `10:02:07.120 gateway   POST /checkout user=42
10:02:07.620 orders    stock reserved
10:02:08.720 payments  WARN bank timeout, retrying
10:02:10.320 gateway   POST /checkout 200 in 3200 ms`;

// p95 checkout latency in seconds, one point per minute from 10:00 (illustrative)
const P95: [number, number][] = [[0, 0.4], [1, 0.42], [2, 3.1], [3, 3.2], [4, 3.3], [5, 3.2], [6, 3.4], [7, 3.2], [8, 3.3], [9, 3.1], [10, 3.2]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const views = s === 4;

  return (
    <>
      <SceneTitle sub="logs say why · metrics say whether · traces say where">Logs, metrics and traces</SceneTitle>

      {/* step 0: the request and the services */}
      {SVC.map((v, i) => (
        <NetNode key={v.k} kind="server" x={v.x} y={v.y} size={96} label={v.k} tone="ink" show={s === 0} delay={i * 0.15} />
      ))}
      <Arrow from={[215, 360]} to={[375, 360]} tone="faint" show={s === 0} />
      <Arrow from={[485, 340]} to={[685, 260]} tone="faint" show={s === 0} />
      <Arrow from={[485, 380]} to={[685, 470]} tone="faint" show={s === 0} />
      {s === 0 && <Travel key="req" path={[[60, 300], [430, 300], [700, 420]]} label="POST /checkout" size="xs" tone="accent" delay={0.4} duration={2.4} absorb />}
      <Label x={500} y={640} size="md" tone="danger" weight={650} show={s === 0} delay={2.8}>
        users: checkout takes over 3 seconds
      </Label>

      {/* step 1: logs */}
      <CodeBlock x={50} y={170} w={900} code={LOGS} lang="text" title="logs from all services, merged by time" highlight={[3]} highlightTone="warning" show={s === 1} />
      <Label x={500} y={480} size="sm" tone="info" wrap={860} show={s === 1} delay={0.8}>
        Rich detail about single events. But each service keeps its own, and linking one request&apos;s lines is hard.
      </Label>

      {/* step 2: metrics */}
      <LineChart x={120} y={200} w={760} h={330} xDomain={[0, 10]} yDomain={[0, 4]} xLabel="minutes after 10:00" yLabel="p95 checkout latency (s)" series={[{ id: 'p95', points: P95, tone: 'warning', label: 'p95' }]} show={s === 2} />
      <Label x={200} y={465} size="xs" mono tone="muted" show={s === 2} delay={0.8}>
        0.4 s
      </Label>
      <Label x={430} y={230} size="xs" mono tone="warning" show={s === 2} delay={1}>
        about 3.2 s from 10:02
      </Label>
      <Label x={500} y={620} size="sm" tone="warning" wrap={860} show={s === 2} delay={1.2}>
        Cheap numbers over time, perfect for alerts. They say something is slow, not which request or why.
      </Label>

      {/* step 3: a trace waterfall */}
      <Timeline
        x={60}
        y={200}
        w={880}
        laneH={74}
        labelW={170}
        domain={[0, 3.2]}
        ticks={[0, 1, 2, 3]}
        tickFormat={(v) => `${v} s`}
        lanes={[
          { id: 'gw', label: 'gateway', segments: [{ start: 0, end: 3.2, tone: 'success', label: '3.2 s' }] },
          { id: 'or', label: 'orders', segments: [{ start: 0.1, end: 3.1, tone: 'success', label: '3.0 s' }] },
          { id: 'in', label: 'inventory', segments: [{ start: 0.2, end: 0.5, tone: 'success', label: '0.3' }] },
          { id: 'pa', label: 'payments', segments: [{ start: 0.6, end: 3.0, tone: s >= 3 ? 'danger' : 'success', label: '2.4 s' }] },
        ]}
        show={s === 3}
      />
      <Label x={500} y={590} size="sm" tone="success" wrap={860} show={s === 3} delay={1.6}>
        One request&apos;s journey: each bar is a span. Payments takes 2.4 of the 3.2 seconds.
      </Label>

      {/* step 4: the three together */}
      {[
        { k: 'm', x: 190, tone: 'warning' as const, t: '1 · metric', q: 'is something wrong?' },
        { k: 't', x: 500, tone: 'success' as const, t: '2 · trace', q: 'where?' },
        { k: 'l', x: 810, tone: 'info' as const, t: '3 · logs', q: 'why?' },
      ].map((b, i) => (
        <Box key={b.k} x={b.x} y={300} w={270} h={130} label={b.t} sub={b.q} labelSize="md" tone={b.tone} fill="soft" show={views} delay={i * 0.9} />
      ))}
      {views &&
        [190, 500, 810].map((x, i) => (
          <Label key={x} x={x} y={410} size="sm" mono tone={i === 2 ? 'danger' : 'ink'} show delay={0.5 + i * 0.9}>
            {['p95 jumped at 10:02', 'payments: 2.4 s', 'bank timeout, retry'][i] ?? ''}
          </Label>
        ))}
      <Arrow from={[330, 300]} to={[360, 300]} tone="faint" show={views} delay={0.8} />
      <Arrow from={[640, 300]} to={[670, 300]} tone="faint" show={views} delay={1.7} />

      {/* step 5: the summary */}
      <Table
        x={60}
        y={180}
        columns={['view', 'what it is', 'answers']}
        colW={[170, 450, 260]}
        rowH={66}
        rows={[
          ['metrics', 'numbers over time, cheap', 'is it wrong?'],
          ['traces', 'one request across services', 'where?'],
          ['logs', 'detailed event records', 'why?'],
        ]}
        highlightRows={{ 0: 'warning', 1: 'success', 2: 'info' }}
        show={s === 5}
      />
    </>
  );
}

export default defineChapter({
  title: 'One slow request, three views',
  steps: [
    {
      caption: 'A checkout request passes through four services: gateway, orders, inventory and payments. Users complain that checkout takes over three seconds. How do you find out why?',
      duration: 10000,
    },
    {
      caption: '**Logs**: each service writes timestamped lines about single events. They hold the most detail, including a warning from payments. But they are scattered across services and bulky.',
      duration: 11000,
    },
    {
      caption: '**Metrics**: numbers aggregated over time. This graph shows **p95** checkout latency, the time 95% of requests beat. It jumps at 10:02. Cheap and great for alerts, but it cannot say which request or why.',
      duration: 13000,
    },
    {
      caption: 'A **trace** follows one request through every service. Each bar is a **span**, a piece of work with a start and a duration, drawn as a waterfall. The payments span takes 2.4 of the 3.2 seconds.',
      duration: 13000,
      checkpoint: {
        prompt: 'The trace shows gateway 3.2 s, orders 3.0 s, inventory 0.3 s, payments 2.4 s. Gateway and orders are long too. Which service is the slow hop?',
        options: ['gateway: it has the longest bar', 'payments: the outer spans are long only because they wait for it', 'inventory'],
        answer: 1,
        explanation: 'Gateway and orders wrap the calls below them, so their bars include the waiting. Payments has no slow child, so its own time is the delay.',
      },
    },
    {
      caption: 'Used together: a **metric** alert says something is wrong, a **trace** shows where, and the payments **logs** for that request explain why: the bank timed out and the call was retried.',
      duration: 12000,
    },
    {
      caption: 'The interview line: metrics are cheap numbers that tell you something is wrong, traces follow one request to show where, and logs are the detailed records that explain why.',
      duration: 10000,
    },
  ],
  Scene,
});
