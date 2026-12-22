'use client';
import { CodeBlock, Label, LineChart, Meter, NetNode, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   metrics on the dashboard info · the error-rate line warning · the threshold danger (dashed)
 *   a page to a person accent · good alert success · noisy alert danger
 * All values are illustrative.
 */

const GAUGES = [
  { k: 'latency', v: 0.35, val: 'p95 280 ms' },
  { k: 'traffic', v: 0.6, val: '1,200 req/s' },
  { k: 'errors', v: 0.05, val: '0.3%' },
  { k: 'saturation', v: 0.55, val: 'CPU 55%' },
];

// error rate in % per minute
const ERR: [number, number][] = [
  [0, 0.3], [1, 0.4], [2, 0.3], [3, 4.0], [4, 0.4], [5, 0.3], [6, 0.4], [7, 0.3], [8, 0.4], [9, 0.3], [10, 0.4],
  [11, 0.5], [12, 2.6], [13, 3.1], [14, 3.4], [15, 3.2], [16, 3.5], [17, 3.6], [18, 3.3], [19, 3.4], [20, 3.5],
];

const RULE = `alert: CheckoutErrors
if:    error_rate > 2%
for:   5 minutes
then:  page on-call, link the runbook`;

const CX = 110;
const CY = 200;
const CW = 780;
const CH = 330;
const sx = (m: number) => CX + (m / 20) * CW;
const sy = (v: number) => CY + CH - (v / 6) * CH;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const chart = s === 2 || s === 3;
  const upTo = s === 2 ? 10 : 20;

  return (
    <>
      <SceneTitle sub="watch four signals; page a person only when users are hurt">Monitoring and alerting</SceneTitle>

      {/* step 0: the dashboard */}
      {GAUGES.map((g, i) => (
        <Meter key={g.k} x={120} y={220 + i * 110} w={760} h={22} value={g.v} tone="info" label={g.k} valueLabel={g.val} delay={0.3 + i * 0.3} duration={1.2} show={s === 0} />
      ))}

      {/* step 1: the rule */}
      <CodeBlock x={120} y={190} w={760} code={RULE} lang="text" title="alert rule" highlight={[2, 3]} highlightTone="danger" show={s === 1} />
      <Label x={500} y={460} size="sm" tone="muted" wrap={760} show={s === 1} delay={0.6}>
        a metric, a threshold, and how long it must stay bad
      </Label>

      {/* steps 2-3: the error rate against the threshold */}
      <LineChart
        x={CX}
        y={CY}
        w={CW}
        h={CH}
        xDomain={[0, 20]}
        yDomain={[0, 6]}
        xLabel="minutes"
        yLabel="checkout error rate (%)"
        series={[
          { id: 'thr', points: [[0, 2], [20, 2]], tone: 'danger', dashed: true, label: '2%' },
          { id: 'err', points: ERR.filter(([m]) => m <= upTo), tone: 'warning' },
        ]}
        show={chart}
      />
      <Label x={sx(3)} y={sy(4) - 30} size="sm" tone="muted" show={chart} delay={1}>
        1-minute spike
      </Label>
      <Label x={sx(3)} y={sy(0) + 60} size="sm" tone="success" weight={650} show={s === 2} delay={1.6}>
        no page: not 5 minutes
      </Label>
      <Label x={sx(15.5)} y={sy(1.3)} size="xs" tone="danger" show={s === 3} delay={1}>
        above 2% from minute 12…
      </Label>
      <NetNode kind="user" x={sx(17)} y={sy(5.4)} size={60} tone="accent" glow show={s === 3} delay={1.8} />
      <Label x={sx(17) - 50} y={sy(5.4)} size="sm" tone="accent" weight={650} anchor="end" show={s === 3} delay={1.8}>
        minute 17: page on-call
      </Label>

      {/* step 4: good vs noisy */}
      <Table
        x={60}
        y={180}
        columns={['', 'good alert', 'noisy alert']}
        colW={[180, 350, 350]}
        rowH={64}
        rows={[
          ['fires on', 'errors users see', 'CPU above 80%'],
          ['spikes', 'waits 5 minutes', 'fires on every blip'],
          ['action', 'runbook, clear step', 'nothing to do'],
          ['result', 'trusted pager', 'alert fatigue'],
        ]}
        highlightCols={{ 1: 'success', 2: 'danger' }}
        show={s === 4}
      />

      {/* step 5: severity */}
      <Table
        x={60}
        y={180}
        columns={['severity', 'when', 'example']}
        colW={[150, 370, 360]}
        rowH={66}
        rows={[
          ['page', 'users hurt now', 'checkout errors 3%'],
          ['ticket', 'can wait for work hours', 'disk 70%, filling slowly'],
        ]}
        highlightRows={{ 0: 'accent', 1: 'info' }}
        show={s === 5}
      />
      <Label x={500} y={450} size="sm" tone="muted" wrap={860} show={s === 5} delay={0.6}>
        Nobody acted on an alert last month? Delete it or make it a ticket.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A threshold and a duration',
  steps: [
    {
      caption: 'A dashboard shows the **four golden signals**: latency (how long requests take), traffic (how many arrive), errors (the share that fail) and saturation (how full the busiest resource is).',
      duration: 11500,
    },
    {
      caption: 'Nobody stares at a dashboard all night, so we write an **alert rule**: a metric, a threshold, and a **duration**. Here: page on-call if checkout errors stay above 2% for 5 minutes.',
      duration: 11000,
    },
    {
      caption: 'At minute 3 the error rate jumps to 4% for one minute, then recovers by itself. It crossed the threshold, but did not stay there for 5 minutes.',
      duration: 10500,
      checkpoint: {
        prompt: 'The rule is "error rate above 2% for 5 minutes". A one-minute spike to 4% recovers by itself. Does anyone get paged?',
        options: ['Yes, it crossed 2%', 'No, it did not stay above 2% for 5 minutes', 'Only if traffic is high'],
        answer: 1,
        explanation: 'The duration is there to ignore brief blips that fix themselves. Paging on every blip trains people to ignore the pager.',
      },
    },
    {
      caption: 'From minute 12 the error rate rises and stays above 2%. After five minutes, at minute 17, the alert fires and the on-call engineer is paged, with a link to the **runbook**, a short page of first steps.',
      duration: 12500,
    },
    {
      caption: 'A good alert fires on a **symptom users feel**, waits out blips, and has a clear action. A noisy one, like CPU above 80% while users notice nothing, causes **alert fatigue**: people stop trusting the pager and miss the real outage.',
      duration: 13500,
    },
    {
      caption: 'Match severity to urgency: page a person only when users are hurt now; open a ticket for what can wait. The interview line: watch the four golden signals, alert on symptoms with a threshold plus a duration, and make every page actionable.',
      duration: 13500,
    },
  ],
  Scene,
});
