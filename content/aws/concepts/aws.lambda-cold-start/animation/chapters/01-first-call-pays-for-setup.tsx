'use client';
import { Arrow, CodeBlock, Label, SceneTitle, Table, Timeline, defineChapter, useLessonClock, type Lane, type Segment } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   INIT (setup: download code, start runtime, run code outside the handler) warning
 *   handler running accent · idle / shut down ghost · request arrivals info
 * Times on the axis are illustrative units, not measurements.
 */

const CODE = 'import boto3\ns3 = boto3.client("s3")        # once per environment\n\ndef handler(event, context):   # every request\n    obj = s3.get_object(Bucket="photos", Key=event["key"])\n    return {"size": obj["ContentLength"]}';

const TX = 60;
const TY = 466;
const TW = 880;
const LW = 140;
const LANE_H = 64;
const DOMAIN: [number, number] = [0, 14];
const sx = (v: number) => TX + LW + ((v - DOMAIN[0]) / (DOMAIN[1] - DOMAIN[0])) * (TW - LW);

const INIT = (a: number): Segment => ({ start: a, end: a + 2.6, tone: 'warning', label: 'INIT' });
const RUN = (a: number): Segment => ({ start: a, end: a + 0.9, tone: 'accent', label: 'run' });

const ARRIVALS = [
  { id: 'r1', t: 0, label: 'req 1', at: 1 },
  { id: 'r2', t: 5, label: 'req 2', at: 2 },
  { id: 'r3', t: 7.5, label: '3 at once', at: 3 },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanesOn = s >= 1 && s <= 4;

  const env1: Segment[] = [INIT(0), RUN(2.6)];
  if (s >= 2) env1.push(RUN(5));
  if (s >= 3) env1.push(RUN(7.5));
  const lanes: Lane[] = [{ id: 'e1', label: 'env 1', segments: env1 }];
  if (s >= 3) {
    const tail: Segment[] = s >= 4 ? [{ start: 11, end: 13.6, ghost: true, label: 'idle' }] : [];
    lanes.push({ id: 'e2', label: 'env 2', segments: [INIT(7.5), RUN(10.1), ...tail] });
    lanes.push({ id: 'e3', label: 'env 3', segments: [INIT(7.5), RUN(10.1), ...tail] });
  }

  const hl = c.pick({ 0: [1, 2, 4, 5, 6], 1: [2], 2: [5, 6], 3: [2], 4: [] }) as number[];

  return (
    <>
      <SceneTitle sub="setup once per environment, then reuse">Cold starts</SceneTitle>

      <CodeBlock x={60} y={140} w={880} lineH={s === 0 ? 46 : 36} code={CODE} highlight={hl} focus={s >= 1} show={s <= 4} />
      <Label x={500} y={500} size="sm" tone="muted" wrap={820} show={s === 0} delay={0.8}>
        Line 2 sits outside the handler. Lines 5 and 6 sit inside it. When does each one run?
      </Label>

      <Timeline x={TX} y={TY} w={TW} laneH={LANE_H} labelW={LW} domain={DOMAIN} lanes={lanes} show={lanesOn} />
      <Label x={TX + TW} y={TY + lanes.length * LANE_H + 64} size="xs" tone="faint" anchor="end" show={lanesOn}>
        time (illustrative units)
      </Label>

      {ARRIVALS.map((a) => (
        <g key={a.id}>
          <Arrow from={[sx(a.t), TY - 38]} to={[sx(a.t), TY + 6]} tone="info" show={lanesOn && s >= a.at} delay={s === a.at ? 0.2 : 0} />
          <Label x={sx(a.t)} y={TY - 54} size="xs" tone="info" show={lanesOn && s >= a.at} delay={s === a.at ? 0.2 : 0}>
            {a.label}
          </Label>
        </g>
      ))}

      <Label x={sx(1.3)} y={TY + LANE_H + 30} size="xs" tone="warning" show={s === 1} delay={1.2}>
        cold start
      </Label>
      <Label x={sx(5.45)} y={TY + LANE_H + 30} size="xs" tone="accent" show={s === 2} delay={1}>
        warm: setup skipped
      </Label>
      <Label x={sx(8.8)} y={TY + 3 * LANE_H + 30} size="xs" tone="warning" show={s === 3} delay={1.4}>
        two new cold starts
      </Label>
      <Label x={sx(12.3)} y={TY - 54} size="xs" tone="danger" show={s === 4} delay={1}>
        shut down
      </Label>

      <Table
        x={60}
        y={180}
        columns={['fix', 'effect']}
        colW={[440, 440]}
        rowH={66}
        rows={[
          ['small package, few imports', 'shorter INIT'],
          ['clients outside the handler', 'reused by warm requests'],
          ['provisioned concurrency', 'pre-warmed, paid while idle'],
          ['keep-warm ping', 'myth: warms about one env'],
        ]}
        highlightRows={{ 2: 'accent', 3: 'danger' }}
        show={s === 5}
      />

      <Label x={500} y={390} size="md" wrap={860} show={s === 6} delay={0.2}>
        A cold start is the setup a new environment does before its first request. Warm environments skip it; bursts and idle time bring it back.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The first call pays for setup',
  steps: [
    { caption: 'A tiny function: line 2 creates an S3 client **outside** the handler; the handler reads one object. The question is when each part runs.', duration: 8500 },
    { caption: 'Request 1 arrives and no environment exists. Lambda creates an **execution environment** (a small isolated virtual machine), downloads the code, starts Python and runs line 2. This setup is **INIT**; only then does the handler run. That slow first call is a **cold start**.', duration: 15000 },
    {
      caption: 'Request 2 arrives while environment 1 sits idle. Lambda **reuses** it: no INIT, only the handler, and the `s3` client from line 2 is still there. This is a **warm start**.',
      duration: 11500,
      checkpoint: {
        prompt: 'Request 2 arrives while environment 1 is idle. What runs this time?',
        options: ['INIT again, then the handler', 'Only the handler: the environment is reused', 'Nothing: the result is cached'],
        answer: 1,
        explanation: 'A warm environment keeps everything created during INIT, so only the handler runs.',
      },
    },
    { caption: 'Now three requests arrive **at once**. One environment handles one request at a time, so Lambda creates two more, and each of them pays for INIT: two new cold starts.', duration: 11500 },
    { caption: 'Environments that sit **idle** for a while are shut down. The next request after a quiet period starts cold again.', duration: 8500 },
    { caption: 'Fixes: keep INIT small; create clients outside the handler so warm calls reuse them; for strict latency, **provisioned concurrency** keeps environments initialised in advance, at a cost. Keep-warm pings warm only about one environment.', duration: 13500 },
    { caption: 'The interview answer: a cold start is the INIT a new execution environment needs before its first request. Warm ones are reused; cold starts return on bursts and after idle.', duration: 9500 },
  ],
  Scene,
});
