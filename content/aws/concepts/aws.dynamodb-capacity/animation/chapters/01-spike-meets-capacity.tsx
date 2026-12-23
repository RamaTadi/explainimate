'use client';
import { Box, Label, LineChart, Meter, SceneTitle, defineChapter, useLessonClock, type Series } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   traffic (requests asked for) warning · provisioned capacity accent
 *   auto scaling capacity info · on-demand capacity success · throttled requests danger
 * Traffic, capacity and minutes are illustrative.
 */

const TRAFFIC: Series = { id: 'traffic', label: 'traffic', tone: 'warning', points: [[0, 60], [10, 65], [20, 70], [24, 70], [25, 250], [35, 240], [36, 80], [60, 70]] };
const FIXED: Series = { id: 'fixed', label: 'provisioned', tone: 'accent', dashed: true, points: [[0, 100], [60, 100]] };
const AUTO: Series = { id: 'auto', label: 'auto scaling', tone: 'info', points: [[0, 100], [30, 100], [32, 260], [50, 260], [52, 110], [60, 110]] };
const ONDEMAND: Series = { id: 'od', label: 'on-demand', tone: 'success', points: [[0, 75], [10, 85], [20, 95], [24, 100], [25, 260], [35, 250], [36, 100], [60, 108]] };

const CH = { x: 110, y: 230, w: 640, h: 330 };
const sx = (m: number) => CH.x + (m / 60) * CH.w;
const sy = (v: number) => CH.y + CH.h - (v / 300) * CH.h;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const units = s === 0;
  const chart = s >= 2 && s <= 4;
  const series: Series[] = [TRAFFIC, ...(s === 2 ? [FIXED] : []), ...(s === 3 ? [AUTO] : []), ...(s === 4 ? [ONDEMAND] : [])];

  return (
    <>
      <SceneTitle sub="reserve units per second, or pay per request">DynamoDB capacity</SceneTitle>

      {/* step 0: the units */}
      <Box x={500} y={250} w={860} h={96} label="1 RCU = 1 strongly consistent read per second, item up to 4 KB" sub="an eventually consistent read costs half" labelSize="sm" tone="ink" show={units} />
      <Box x={500} y={390} w={860} h={96} label="1 WCU = 1 write per second, item up to 1 KB" sub="bigger items use more units" labelSize="sm" tone="ink" show={units} delay={0.5} />
      <Label x={500} y={520} size="sm" tone="muted" wrap={820} show={units} delay={1.2}>
        a 6 KB item: 2 RCU per strongly consistent read, 1 RCU per eventually consistent read
      </Label>

      {/* step 1: provisioned at steady traffic */}
      <Box x={500} y={250} w={720} h={70} label="provisioned: you set 100 WCU (illustrative)" labelSize="sm" tone="accent" fill="soft" show={s === 1} />
      <Meter x={160} y={380} w={680} value={0.6} tone="warning" label="writes asked for: 60 per second" valueLabel="60 / 100" duration={1.2} delay={0.6} show={s === 1} />
      <Label x={500} y={480} size="sm" wrap={780} show={s === 1} delay={1.6}>
        you pay for all 100 units every hour, whether they are used or not
      </Label>

      {/* steps 2-4: the spike */}
      <LineChart key={`ch${s}`} series={series} x={CH.x} y={CH.y} w={CH.w} h={CH.h} xDomain={[0, 60]} yDomain={[0, 300]} xLabel="minutes" yLabel="writes per second" show={chart} />
      <Box x={(sx(25) + sx(35)) / 2} y={(sy(240) + sy(100)) / 2} w={sx(35) - sx(25) - 6} h={sy(100) - sy(245)} label="throttled" labelSize="xs" tone="danger" fill="soft" dashed show={s === 2} delay={1.4} />
      <Box x={(sx(25) + sx(32)) / 2} y={(sy(240) + sy(100)) / 2} w={sx(32) - sx(25) - 4} h={sy(100) - sy(245)} tone="danger" fill="soft" dashed show={s === 3} delay={1.4} />
      <Label x={sx(28.5)} y={sy(275)} size="xs" tone="danger" show={s === 3} delay={1.6}>
        throttled until it catches up
      </Label>
      <Label x={500} y={650} size="sm" tone="danger" wrap={820} show={s === 2} delay={1.8}>
        writes above 100 per second are refused with an error; the SDK retries, users wait or fail
      </Label>
      <Label x={500} y={650} size="sm" tone="info" wrap={820} show={s === 3} delay={1.8}>
        auto scaling raises the setting, but only after minutes of high metrics
      </Label>
      <Label x={500} y={650} size="sm" tone="success" wrap={820} show={s === 4} delay={1.8}>
        on-demand: nothing to set, capacity follows traffic, you pay per request
      </Label>

      {/* step 5: choosing */}
      <Label x={270} y={220} size="md" tone="accent" show={s === 5}>
        provisioned
      </Label>
      <Label x={730} y={220} size="md" tone="success" show={s === 5}>
        on-demand
      </Label>
      {['steady, predictable traffic', 'cheaper per request', 'spikes throttle first'].map((t, i) => (
        <Box key={`p${i}`} x={270} y={310 + i * 100} w={420} h={76} label={t} labelSize="sm" tone={i < 2 ? 'accent' : 'danger'} fill="soft" show={s === 5} delay={i * 0.3} />
      ))}
      {['new, spiky or idle traffic', 'absorbs spikes', 'higher price per request'].map((t, i) => (
        <Box key={`o${i}`} x={730} y={310 + i * 100} w={420} h={76} label={t} labelSize="sm" tone={i < 2 ? 'success' : 'warning'} fill="soft" show={s === 5} delay={1 + i * 0.3} />
      ))}
      <Label x={500} y={650} size="sm" tone="muted" wrap={820} show={s === 5} delay={2}>
        neither mode fixes a hot partition key
      </Label>

      <Label x={500} y={420} size="md" wrap={820} show={s === 6} delay={0.2}>
        Provisioned reserves units per second: cheap for steady load, throttles on spikes. On-demand bills per request and absorbs spikes at a higher unit price.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A spike meets each mode',
  steps: [
    { caption: 'DynamoDB measures work in **capacity units**. A **strongly consistent** read is guaranteed to see the latest write; an **eventually consistent** read may be a moment behind and costs half. Bigger items use more units.', duration: 14000 },
    { caption: 'In **provisioned** mode you choose the units per second, say 100 write units (WCU). Traffic of 60 writes a second fits easily. You pay for all 100 every hour, used or not.', duration: 11500 },
    {
      caption: 'A sale starts and traffic jumps to 250 writes a second. Everything above the 100 you provisioned is **throttled**: DynamoDB refuses it with an error, and the SDK, the AWS library in your code, retries after a pause.',
      duration: 14000,
      checkpoint: {
        prompt: 'You provisioned 100 WCU and traffic jumps to 250 writes per second. What happens to the extra writes?',
        options: ['They queue inside DynamoDB and all succeed later', 'They are throttled: refused with an error, and the SDK retries', 'The table switches itself to on-demand'],
        answer: 1,
        explanation: 'Provisioned capacity is a hard ceiling per second. Requests above it are rejected; retries help only if capacity frees up.',
      },
    },
    { caption: '**Auto scaling** raises the setting for you, but it reacts to metrics measured over minutes. The first minutes of a sudden spike are still throttled.', duration: 11000 },
    { caption: 'In **on-demand** mode you set nothing. Capacity follows the traffic, the spike is absorbed, and you pay per request. Only a jump far beyond anything the table has served before can still briefly throttle.', duration: 12500 },
    { caption: 'So choose by traffic shape. Steady and predictable: provisioned with auto scaling, cheaper per request. New, spiky or often idle: on-demand. Neither fixes a **hot partition**, one key taking most of the traffic.', duration: 13000 },
    { caption: 'The interview answer: provisioned mode reserves read and write units per second, cheaper for steady load, but spikes above it are throttled while auto scaling catches up. On-demand bills per request and absorbs spikes at a higher unit price.', duration: 12500 },
  ],
  Scene,
});
