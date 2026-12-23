'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Timeline, Travel, defineChapter, useLessonClock, type Lane } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   client ink · services muted/ink · X-Ray accent · the trace ID in flight warning
 *   segments sent to X-Ray info · the slow hop danger · fast hops success
 * Timings are illustrative (ms). Payments share computed: 980 / 1200 = 82%.
 */

const Y = 230;
const CLIENT: [number, number] = [80, Y];
const GW: [number, number] = [250, Y];
const FN: [number, number] = [430, Y];
const DB: [number, number] = [640, 172];
const PAY: [number, number] = [640, 292];
const XR: [number, number] = [880, Y];

const lanes = (slow: boolean): Lane[] => [
  { id: 'gw', label: 'API Gateway', segments: [{ start: 0, end: 1200, tone: 'muted', label: '1200 ms' }] },
  { id: 'fn', label: 'Lambda', segments: [{ start: 30, end: 1180, tone: 'muted', label: '1150 ms' }] },
  { id: 'db', label: '  DynamoDB', segments: [{ start: 60, end: 100, tone: slow ? 'success' : 'muted' }] },
  { id: 'pay', label: '  payments API', segments: [{ start: 120, end: 1100, tone: slow ? 'danger' : 'muted', label: '980 ms' }] },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const nodes = s <= 6;
  const waterfall = s >= 3 && s <= 6;
  const reveal = s >= 5 && s <= 6;

  return (
    <>
      <SceneTitle sub="follow one request through every hop">Distributed tracing</SceneTitle>

      <NetNode kind="client" x={CLIENT[0]} y={CLIENT[1]} size={70} label="client" show={nodes} />
      <NetNode kind="lb" x={GW[0]} y={GW[1]} size={80} label="API Gateway" show={nodes} />
      <NetNode kind="function" x={FN[0]} y={FN[1]} size={80} label="Lambda" show={nodes} />
      <NetNode kind="db" x={DB[0]} y={DB[1]} size={70} label="DynamoDB" tone={reveal ? 'success' : 'ink'} show={nodes} />
      <NetNode kind="cloud" x={PAY[0]} y={PAY[1]} size={70} label="payments API" tone={reveal ? 'danger' : 'ink'} glow={s === 5} show={nodes} />
      <Arrow from={[CLIENT[0] + 40, Y]} to={[GW[0] - 45, Y]} tone="muted" show={nodes} />
      <Arrow from={[GW[0] + 45, Y]} to={[FN[0] - 45, Y]} tone="muted" show={nodes} />
      <Arrow from={[FN[0] + 45, Y - 10]} to={[DB[0] - 42, DB[1]]} tone="muted" show={nodes} />
      <Arrow from={[FN[0] + 45, Y + 10]} to={[PAY[0] - 42, PAY[1]]} tone="muted" show={nodes} />
      <Label x={330} y={440} size="sm" tone="danger" show={s === 0} delay={0.8} wrap={600}>
        1.2 s for one checkout. Which hop is slow?
      </Label>

      {/* the trace ID travels with the request */}
      {s === 1 && (
        <>
          <Travel key="t1" path={[[CLIENT[0] + 40, Y], [GW[0], Y], [FN[0], Y], [DB[0] - 42, DB[1]]]} label="trace-id: abc" size="xs" tone="warning" glow duration={3} delay={0.3} />
          <Travel key="t2" path={[[FN[0], Y], [PAY[0] - 42, PAY[1]]]} label="trace-id: abc" size="xs" tone="warning" duration={1.2} delay={2.6} />
        </>
      )}

      {/* X-Ray collects segments */}
      <NetNode kind="cloud" x={XR[0]} y={XR[1]} size={90} tone="accent" label="X-Ray" glow={s === 2 || s === 3} show={s >= 2 && nodes} />
      {s === 2 &&
        [GW, FN, DB, PAY].map((p, i) => (
          <Travel key={`seg${i}`} path={[[p[0], p[1] + 45], [p[0], 390], [XR[0], 390], [XR[0], XR[1] + 50]]} label={i >= 2 ? 'subsegment' : 'segment'} size="xs" tone="info" absorb delay={0.4 + i * 0.5} duration={2} />
        ))}

      {/* the waterfall */}
      <Timeline x={30} y={440} w={900} laneH={62} labelW={230} domain={[0, 1200]} ticks={[0, 300, 600, 900, 1200]} tickFormat={(v) => `${v} ms`} lanes={lanes(reveal)} show={waterfall} />
      <Label x={640} y={408} size="xs" tone="accent" show={s === 3} delay={0.8}>
        trace abc: one bar per segment, shared timeline
      </Label>
      <Label x={640} y={408} size="sm" tone="danger" show={s === 5} delay={0.6}>
        payments: 980 of 1200 ms (82%)
      </Label>
      <Label x={640} y={408} size="xs" tone="muted" show={s === 6} wrap={600}>
        only a sample of requests is traced, to limit cost
      </Label>

      <Box x={500} y={435} w={960} h={590} fill="surface" tone="accent" show={s === 7} />
      <Label x={500} y={435} size="md" wrap={800} show={s === 7} delay={0.2}>
        Metrics say something is slow; logs say what each service did; traces say where the time went. X-Ray: trace ID in every hop, timed segments, a waterfall and a service map.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Where did the time go?',
  steps: [
    { caption: 'A checkout request passes through API Gateway, a Lambda function, DynamoDB and an outside payments API, and takes 1.2 seconds. Metrics say it is slow; each service\'s logs show only its own work. Which hop is to blame?', duration: 13000 },
    { caption: '**Distributed tracing** follows one request. At the entrance, **X-Ray** gives it a **trace ID**, a unique label, which travels in a header with every downstream call.', duration: 11000 },
    { caption: 'Each service records a **segment**: when its work started and ended. Calls it makes, like the database query, become **subsegments** with their own timings. All of it is sent to X-Ray.', duration: 12000 },
    { caption: 'X-Ray groups the pieces by trace ID and draws a **waterfall**: one bar per segment on a shared timeline. Nested bars show which call happened inside which.', duration: 11000 },
    {
      caption: 'Look at the bars before deciding what to optimise.',
      duration: 7500,
      checkpoint: {
        prompt: 'Where would you spend effort to make this request faster?',
        options: ['DynamoDB, databases are always the bottleneck', 'The payments API call', 'API Gateway, it has the longest bar'],
        answer: 1,
        explanation: 'API Gateway and Lambda bars are long only because they wait for their children. The payments call alone is 980 of the 1200 ms; DynamoDB is 40 ms.',
      },
    },
    { caption: 'The payments call takes **980 of 1200 ms**, about 82%. DynamoDB takes 40 ms. The outer bars are long only because they wait. The fix belongs at the payments call: a tighter timeout, a cache, or making it asynchronous.', duration: 14000 },
    { caption: 'X-Ray also draws a **service map** of who calls whom, coloured by latency and errors. To limit cost it traces only a **sample** of requests: enough for patterns, not a guarantee for one specific request.', duration: 12500 },
    { caption: 'The interview answer: metrics tell you something is slow, logs tell you what happened, traces tell you where the time went. X-Ray passes a trace ID through every hop, collects timed segments, and shows a waterfall and a service map.', duration: 13500 },
  ],
  Scene,
});
