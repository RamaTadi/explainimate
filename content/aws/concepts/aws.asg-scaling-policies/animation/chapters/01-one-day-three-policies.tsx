'use client';
import { Box, CodeBlock, Label, LineChart, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   no scaling / overload danger · target tracking accent · step scaling info · scheduled scaling success
 *   the CPU target line muted (dashed)
 * One illustrative weekday: the same traffic every time, computed in a script
 * (CPU = load / instances, capped at 100%; dynamic policies react one hour late).
 */

type Pts = [number, number][];
const FIXED: Pts = [[0, 50], [1, 50], [2, 50], [3, 50], [4, 50], [5, 50], [6, 50], [7, 50], [8, 80], [9, 100], [10, 100], [11, 100], [12, 100], [13, 100], [14, 100], [15, 100], [16, 100], [17, 100], [18, 80], [19, 50], [20, 50], [21, 50], [22, 50], [23, 50], [24, 50]];
const TT_N: Pts = [[0, 2], [1, 2], [2, 2], [3, 2], [4, 2], [5, 2], [6, 2], [7, 2], [8, 2], [9, 4], [10, 6], [11, 7], [12, 8], [13, 8], [14, 8], [15, 8], [16, 7], [17, 6], [18, 5], [19, 4], [20, 2], [21, 2], [22, 2], [23, 2], [24, 2]];
const TT_C: Pts = [[0, 50], [1, 50], [2, 50], [3, 50], [4, 50], [5, 50], [6, 50], [7, 50], [8, 80], [9, 65], [10, 57], [11, 54], [12, 50], [13, 48], [14, 45], [15, 42], [16, 43], [17, 37], [18, 32], [19, 25], [20, 50], [21, 50], [22, 50], [23, 50], [24, 50]];
const ST_N: Pts = [[0, 2], [1, 2], [2, 2], [3, 2], [4, 2], [5, 2], [6, 2], [7, 2], [8, 2], [9, 4], [10, 4], [11, 6], [12, 6], [13, 6], [14, 6], [15, 6], [16, 6], [17, 6], [18, 6], [19, 5], [20, 4], [21, 3], [22, 3], [23, 3], [24, 3]];
const ST_C: Pts = [[0, 50], [1, 50], [2, 50], [3, 50], [4, 50], [5, 50], [6, 50], [7, 50], [8, 80], [9, 65], [10, 85], [11, 63], [12, 67], [13, 63], [14, 60], [15, 57], [16, 50], [17, 37], [18, 27], [19, 20], [20, 25], [21, 33], [22, 33], [23, 33], [24, 33]];
const SC_N: Pts = [[0, 2], [1, 2], [2, 2], [3, 2], [4, 2], [5, 2], [6, 2], [7, 2], [8, 8], [9, 8], [10, 8], [11, 8], [12, 8], [13, 8], [14, 8], [15, 8], [16, 8], [17, 8], [18, 2], [19, 2], [20, 2], [21, 2], [22, 2], [23, 2], [24, 2]];
const SC_C: Pts = [[0, 50], [1, 50], [2, 50], [3, 50], [4, 50], [5, 50], [6, 50], [7, 50], [8, 20], [9, 32], [10, 42], [11, 48], [12, 50], [13, 48], [14, 45], [15, 42], [16, 38], [17, 28], [18, 80], [19, 50], [20, 50], [21, 50], [22, 50], [23, 50], [24, 50]];

const CX = 130;
const CW = 560;
const PX = 735;
const TARGET: Pts = [
  [0, 50],
  [24, 50],
];

interface Policy {
  id: string;
  tone: Tone;
  cpu: Pts;
  n: Pts;
  name: string;
}
const POLICIES: Record<string, Policy> = {
  fixed: { id: 'fixed', tone: 'danger', cpu: FIXED, n: [[0, 2], [24, 2]], name: 'no scaling' },
  tt: { id: 'tt', tone: 'accent', cpu: TT_C, n: TT_N, name: 'target tracking' },
  st: { id: 'st', tone: 'info', cpu: ST_C, n: ST_N, name: 'step' },
  sc: { id: 'sc', tone: 'success', cpu: SC_C, n: SC_N, name: 'scheduled' },
};
const BY_STEP = ['fixed', 'tt', 'tt', 'st', 'st', 'sc', 'sc', 'sc'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const p = POLICIES[BY_STEP[s]!]!;
  const charts = s <= 6;

  return (
    <>
      <SceneTitle sub="what changes the desired capacity, and when">Scaling policies</SceneTitle>

      <LineChart
        x={CX}
        y={180}
        w={CW}
        h={210}
        xDomain={[0, 24]}
        yDomain={[0, 100]}
        yLabel="average CPU %"
        series={[
          { id: 'target', points: TARGET, tone: 'muted', dashed: true },
          { id: `cpu-${p.id}`, points: p.cpu, tone: p.tone },
        ]}
        show={charts}
      />
      <Label x={CX + 10} y={268} size="xs" tone="muted" anchor="start" show={charts && s >= 1}>
        target 50%
      </Label>
      <LineChart x={CX} y={480} w={CW} h={170} xDomain={[0, 24]} yDomain={[0, 10]} yLabel="instances" series={[{ id: `n-${p.id}`, points: p.n, tone: p.tone }]} show={charts} />
      {[0, 6, 12, 18, 24].map((h) => (
        <Label key={h} x={CX + (h / 24) * CW} y={675} size="xs" tone="faint" show={charts}>
          {`${String(h).padStart(2, '0')}:00`}
        </Label>
      ))}

      {/* side panel: which policy, its rule, what to notice */}
      <Label x={PX + 125} y={190} size="sm" tone={p.tone} show={charts}>
        {p.name}
      </Label>
      <Label x={PX + 125} y={300} size="xs" tone="danger" show={s === 0} delay={1.2} wrap={240}>
        CPU stuck at 100% all day: requests slow down
      </Label>
      <Box x={PX + 125} y={290} w={250} h={92} fill="surface" tone="accent" show={s === 1} delay={1}>
        <Label x={0} y={-18} size="xs" mono>4 inst. at 65%</Label>
        <Label x={0} y={16} size="xs" mono tone="accent">4x65/50=5.2 → 6</Label>
      </Box>
      <Label x={PX + 125} y={420} size="xs" tone="accent" show={s === 2} delay={0.8} wrap={240}>
        one number to set; count follows traffic
      </Label>
      <CodeBlock x={PX} y={240} w={250} lang="text" lineNumbers={false} size="xs" lineH={34} code={'CPU > 70%: +2\nCPU > 85%: +3\nCPU < 30%: -1'} show={s === 3 || s === 4} delay={0.6} />
      <Label x={PX + 125} y={420} size="xs" tone="info" show={s === 3} delay={1.6} wrap={240}>
        moves in steps; you tune the numbers
      </Label>
      <Label x={PX + 125} y={420} size="xs" tone="danger" show={s === 4} delay={0.4} wrap={240}>
        reacts only after CPU has risen
      </Label>
      <CodeBlock x={PX} y={240} w={250} lang="text" lineNumbers={false} size="xs" lineH={34} code={'08:00: desired 8\n18:00: desired 2'} show={s === 5 || s === 6} delay={0.4} />
      <Label x={PX + 125} y={420} size="xs" tone="success" show={s === 5} delay={1.6} wrap={240}>
        ready before the rush: no morning spike
      </Label>
      <Label x={PX + 125} y={420} size="xs" tone="danger" show={s === 6} delay={0.6} wrap={240}>
        traffic runs late after 18:00: CPU jumps to 80%
      </Label>

      <Box x={500} y={435} w={960} h={590} fill="surface" tone="accent" show={s === 7} />
      <Label x={500} y={435} size="md" wrap={800} show={s === 7} delay={0.2}>
        Target tracking: a thermostat on one metric. Step: your own alarm thresholds. Scheduled: a calendar. Dynamic reacts after load rises; schedules prepare for known load. Combine them.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One day, three policies',
  steps: [
    { caption: 'One weekday of traffic: quiet at night, a rush from about 09:00 to 17:00. With a fixed 2 instances, average CPU is pinned at 100% all day and requests slow down. Something must change the **desired capacity**.', duration: 13000 },
    { caption: '**Target tracking** works like a thermostat. You pick a metric and a target: average CPU at 50%. Above target it adds instances roughly in proportion: 4 instances at 65% need about 6.', duration: 13000 },
    { caption: 'Over the day the instance count rises and falls with the traffic, and CPU settles back toward 50%. You set one number; AWS does the arithmetic. It is the usual default.', duration: 11500 },
    { caption: '**Step scaling** uses your own rules: an alarm watches CPU, and each band says how many instances to add or remove. The count moves in steps, and you must tune the numbers.', duration: 12000 },
    {
      caption: 'Both policies so far are **dynamic**: they react to a metric that has already risen, and a new instance takes minutes to boot. Every morning the rush hits before capacity catches up.',
      duration: 12000,
      checkpoint: {
        prompt: 'The rush starts at 09:00 every weekday. Which kind of policy can have instances ready before it starts?',
        options: ['Target tracking with a lower target', 'Scheduled scaling', 'Step scaling with bigger steps'],
        answer: 1,
        explanation: 'Dynamic policies always react after the metric moves. A schedule changes capacity at a set time, before the load arrives.',
      },
    },
    { caption: '**Scheduled scaling** is a calendar: at 08:00 set desired to 8, at 18:00 set it to 2. Capacity is ready **before** the rush, so CPU never spikes in the morning.', duration: 11500 },
    { caption: 'But a schedule is blind: traffic that runs late after 18:00 hits a shrunken group. That is why teams **combine** them: a schedule for known patterns, target tracking for surprises.', duration: 12000 },
    { caption: 'The interview answer: target tracking keeps a metric near a target; step scaling reacts to alarm thresholds with set amounts; scheduled scaling changes capacity at fixed times. Dynamic policies react, schedules prepare; combine them.', duration: 13000 },
  ],
  Scene,
});
