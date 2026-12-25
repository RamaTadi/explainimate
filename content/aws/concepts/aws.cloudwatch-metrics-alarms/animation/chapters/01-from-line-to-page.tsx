'use client';
import { Box, CodeBlock, Label, LineChart, NetNode, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the CPU metric accent · threshold warning (dashed) · OK success · ALARM danger
 *   INSUFFICIENT_DATA muted · notification in flight info · SNS topic / on-call ink
 * CPU values are illustrative, one point per 5-minute period.
 */

const CPU = [40, 45, 50, 86, 60, 55, 70, 84, 88, 91, 62, 50];
const pts = (n: number) => CPU.slice(0, n).map((v, i) => [i + 1, v] as [number, number]);
// how many periods are visible at each step
const SHOWN = [7, 7, 7, 9, 10, 12, 12, 12];

const CX = 90;
const CY = 190;
const CW = 560;
const CH = 300;
const px = (p: number) => CX + ((p - 1) / 11) * CW;
const py = (v: number) => CY + CH - (v / 100) * CH;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const n = SHOWN[s]!;
  const state: { text: string; tone: Tone } = s === 4 ? { text: 'ALARM', tone: 'danger' } : s === 6 ? { text: 'INSUFFICIENT_DATA', tone: 'muted' } : { text: 'OK', tone: 'success' };
  const chart = s <= 5;
  const above = s >= 3 && s <= 5;

  return (
    <>
      <SceneTitle sub="a number over time, a rule, an action">CloudWatch alarms</SceneTitle>

      <LineChart
        x={CX}
        y={CY}
        w={CW}
        h={CH}
        xDomain={[1, 12]}
        yDomain={[0, 100]}
        yLabel="CPUUtilization % · web-1"
        xLabel="5-minute periods"
        series={[
          { id: 'thr', points: [[1, 80], [12, 80]], tone: 'warning', dashed: true },
          { id: 'cpu', points: pts(n), tone: 'accent' },
        ]}
        show={chart}
      />
      <Label x={CX + 8} y={py(80) - 18} size="xs" tone="warning" anchor="start" show={chart && s >= 1}>
        threshold 80%
      </Label>
      <Label x={px(4)} y={py(86) - 24} size="xs" tone="success" show={s === 2} delay={0.6}>
        1 period: ignored
      </Label>
      {[8, 9, 10].map((p) => (
        <Box key={p} x={px(p)} y={py(CPU[p - 1]!)} w={20} h={20} radius={10} fill="solid" tone={p === 10 && s === 3 ? 'faint' : 'danger'} show={above && p <= n} />
      ))}
      <Label x={px(9)} y={py(91) - 34} size="xs" tone="danger" show={s >= 4 && s <= 5}>
        3 in a row
      </Label>

      {/* the alarm's rule and its state */}
      <CodeBlock x={690} y={180} w={290} lang="text" lineNumbers={false} size="xs" lineH={34} title="alarm: web-1 high CPU" code={'average, 5 min\n> 80% for 3 periods\nthen notify on-call'} show={s >= 1 && s <= 6} />
      <Box x={835} y={450} w={290} h={80} label={state.text} labelSize={state.text.length > 5 ? 'sm' : 'lg'} mono tone={state.tone} fill="soft" glow={s === 4 || s === 5} glowTone={state.tone} tag="alarm state" show={s >= 1 && s <= 6} />

      {/* the action */}
      <NetNode kind="queue" x={735} y={600} size={80} label="SNS topic" show={s >= 4 && s <= 5} />
      <NetNode kind="client" x={915} y={600} size={80} label="on-call" show={s >= 4 && s <= 5} />
      {(s === 4 || s === 5) && (
        <Travel key={`n${s}`} path={[[835, 495], [735, 555], [735, 600], [870, 600]]} label={s === 4 ? 'ALARM' : 'OK again'} size="xs" tone="info" delay={1.4} duration={2.2} />
      )}
      <Label x={CX + CW / 2} y={600} size="xs" tone="muted" show={s === 4} delay={1} wrap={500}>
        or: run an Auto Scaling policy, reboot or recover the instance
      </Label>

      {/* insufficient data + memory gotcha */}
      <Label x={360} y={330} size="sm" tone="muted" show={s === 6} wrap={520}>
        instance stopped: no data points arrive, so the alarm cannot decide
      </Label>
      <Label x={360} y={480} size="sm" tone="warning" show={s === 6} delay={1.2} wrap={560}>
        memory is not a default metric: AWS sees CPU, network and disk from outside the instance. Install the CloudWatch agent to publish it.
      </Label>

      <Box x={500} y={435} w={960} h={590} fill="surface" tone="accent" show={s === 7} />
      <Label x={500} y={435} size="md" wrap={800} show={s === 7} delay={0.2}>
        CloudWatch collects metrics. An alarm watches one: breached for several periods in a row, it flips OK → ALARM and acts (notify SNS, scale, recover).
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'From a line on a graph to a page',
  steps: [
    { caption: '**CloudWatch** is AWS\'s monitoring service. EC2 publishes a **metric**, a named series of numbers over time, such as `CPUUtilization`. On a **dashboard** it is just a line on a graph.', duration: 11000 },
    { caption: 'An **alarm** watches one metric with a rule: average CPU per 5-minute period, above 80%, for **3 periods in a row**. Right now its state is **OK**.', duration: 11000 },
    { caption: 'One period spikes to 86%. The alarm stays OK: a single high reading is normal noise, and paging someone for it would teach the team to ignore alarms.', duration: 11000 },
    {
      caption: 'Now CPU stays high: 84%, then 88%. Two periods in a row above the threshold.',
      duration: 8500,
      checkpoint: {
        prompt: 'The next period averages 91%, the third in a row above 80%. What happens?',
        options: ['Nothing, alarms only fire on a single spike', 'The alarm goes to ALARM and runs its action', 'CloudWatch adds memory to the instance'],
        answer: 1,
        explanation: 'Three periods in a row meet the condition, so the state changes from OK to ALARM and the alarm runs its action.',
      },
    },
    { caption: 'The third period is 91%. The state flips to **ALARM** and the action runs: a message to an **SNS topic** (Simple Notification Service), which emails or pages the on-call engineer.', duration: 12000 },
    { caption: 'CPU falls back to 62%, the condition no longer holds, and the alarm returns to **OK**. You can notify on that change too, so the team knows it cleared.', duration: 10500 },
    { caption: 'The third state is **INSUFFICIENT_DATA**: no data to judge, for example a stopped instance. And a classic gotcha: **memory** is not a default EC2 metric. AWS sees CPU, network and disk from outside; memory needs the **CloudWatch agent**.', duration: 14000 },
    { caption: 'The interview answer: CloudWatch collects metrics and graphs them on dashboards. An alarm watches one metric; when the threshold is breached for several periods in a row it goes to ALARM and acts: notify SNS, scale or recover.', duration: 13000 },
  ],
  Scene,
});
