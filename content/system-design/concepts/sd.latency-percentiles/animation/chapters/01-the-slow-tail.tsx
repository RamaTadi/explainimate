'use client';
import { Arrow, BarChart, Box, Brace, Callout, Cells, Counter, Label, Pointer, SceneTitle, Table, Travel, cellX, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   requests / buckets ink · the slow tail danger · the average warning
 *   percentile markers accent · the fan-out page info
 * Latencies and the 1,000-request histogram are illustrative.
 * Worked numbers (python3): mean of the ten = 127.2 ms; nearest-rank p50 = 5th = 41, p90 = 9th = 45;
 * histogram cumulative 620, 870, 960, 990, 998, 1000 -> p50 in 0-50, p95 in 100-200, p99 in 200-400;
 * 1 - 0.99**100 = 0.634.
 */

const RAW = [41, 38, 45, 40, 900, 39, 44, 43, 40, 42];
const KEYS = RAW.map((_, i) => `r${i}`);
const ORDER = RAW.map((v, i) => [v, i] as const)
  .sort((a, b) => a[0] - b[0] || a[1] - b[1])
  .map(([, i]) => i);
const CX = 113;
const CY = 300;

const BUCKETS = [
  { label: '0-50', value: 620 },
  { label: '50-100', value: 250 },
  { label: '100-200', value: 90 },
  { label: '200-400', value: 30 },
  { label: '400-800', value: 8 },
  { label: '800+', value: 2 },
];
const HX = 120;
const HY = 250;
const HW = 760;
const HH = 290;
const barX = (i: number) => HX + i * (HW / BUCKETS.length) + HW / BUCKETS.length / 2;

const CALLS = ['call 1', 'call 2', 'call 3', 'call 98', 'call 99', 'call 100'];
const CALL_Y = [200, 280, 360, 470, 550, 630];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const sorted = s >= 2;
  const vals = sorted ? ORDER.map((i) => RAW[i]!) : RAW;
  const keys = sorted ? ORDER.map((i) => KEYS[i]!) : KEYS;
  const tailIdx = vals.indexOf(900);
  const arr = s <= 3;
  const hist = s === 4;
  const fan = s === 5 || s === 6;

  return (
    <>
      <SceneTitle sub="how slow is it for most users, and for the unlucky ones?">Latency percentiles</SceneTitle>

      {/* steps 0-3: ten requests */}
      <Label x={CX} y={205} anchor="start" size="sm" tone="muted" show={arr}>
        {sorted ? 'the same ten latencies, sorted (ms)' : 'ten requests, latency in ms (illustrative)'}
      </Label>
      <Cells values={vals} keys={keys} x={CX} y={CY} highlight={s >= 1 ? { [tailIdx]: 'danger' } : {}} indices={false} show={arr} />

      <Counter x={500} y={460} value={s >= 1 ? 127 : 0} format={(v) => `average ≈ ${Math.round(v)} ms`} size="lg" tone="warning" show={s === 1} delay={0.3} />
      <Callout at={[500, 570]} text="Nine requests took about 40 ms, one took 900 ms. No request took 127 ms." tone="warning" width={620} show={s === 1} delay={1.2} />

      <Pointer x={cellX(CX, 4)} y={CY + 44} dir="up" label="p50 = 41" show={s === 3} delay={0.2} />
      <Pointer x={cellX(CX, 8)} y={CY + 44} dir="up" label="p90 = 45" show={s === 3} delay={0.8} />
      <Brace x1={cellX(CX, 9) - 36} x2={cellX(CX, 9) + 36} y={CY - 50} flip label="tail" tone="danger" show={s >= 2 && arr} delay={0.8} />
      <Label x={500} y={520} size="sm" tone="muted" wrap={760} show={s === 3} delay={1.4}>
        Half the requests were 41 ms or faster: that is the median. 9 of 10 were 45 ms or faster.
      </Label>

      {/* step 4: 1,000 requests as a histogram */}
      <BarChart bars={BUCKETS.map((b, i) => ({ ...b, tone: i >= 3 ? 'danger' : undefined }))} x={HX} y={HY} w={HW} h={HH} show={hist} />
      <Label x={HX} y={180} anchor="start" size="sm" tone="muted" show={hist}>
        1,000 requests per latency bucket in ms (illustrative)
      </Label>
      <Pointer x={barX(0)} y={HY + HH + 54} dir="up" label="p50" show={hist} delay={0.8} />
      <Pointer x={barX(2)} y={HY + HH + 54} dir="up" label="p95" show={hist} delay={1.4} />
      <Pointer x={barX(3)} y={HY + HH + 54} dir="up" label="p99" show={hist} delay={2} />
      <Label x={barX(4) + 40} y={HY + 140} size="sm" tone="danger" wrap={260} show={hist} delay={2.6}>
        the long tail: few requests, very slow
      </Label>

      {/* steps 5-6: one page fans out to 100 calls */}
      <Box x={200} y={415} w={190} h={90} label="one page" sub="waits for all calls" tone={s === 6 ? 'danger' : 'info'} fill="soft" glow={s === 6} glowTone="danger" show={fan} />
      {CALLS.map((name, i) => (
        <Box key={name} x={620} y={CALL_Y[i]!} w={170} h={58} label={name} mono labelSize="sm" tone={s === 6 && name === 'call 99' ? 'danger' : 'ink'} fill={s === 6 && name === 'call 99' ? 'soft' : 'surface'} show={fan} delay={0.1 + i * 0.08} />
      ))}
      <Label x={620} y={416} size="md" tone="muted" show={fan}>
        ⋮
      </Label>
      {CALL_Y.map((y, i) => (
        <Arrow key={`a${i}`} from={[295, 415]} to={[535, y]} tone="info" width="hair" show={fan} delay={0.3} />
      ))}
      <Label x={620} y={700} size="xs" tone="muted" show={s === 5} delay={0.8}>
        each call is slow 1% of the time
      </Label>
      {s === 6 && <Travel key="slow" path={[[535, 550], [300, 430]]} label="slow" size="xs" tone="danger" absorb delay={0.4} duration={1.2} />}
      <Counter x={865} y={390} value={s === 6 ? 63 : 0} format={(v) => `${Math.round(v)}%`} size="xl" tone="danger" show={s === 6} delay={1.6} />
      <Label x={865} y={460} size="sm" tone="muted" wrap={200} show={s === 6} delay={1.8}>
        of page loads hit a slow call
      </Label>
      <Label x={620} y={700} size="xs" tone="muted" mono show={s === 6} delay={2.2}>
        1 − 0.99¹⁰⁰ ≈ 0.63
      </Label>

      <Table
        x={70}
        y={180}
        columns={['number', 'what it tells you']}
        colW={[300, 560]}
        rowH={70}
        rows={[
          ['average', 'pulled by outliers, describes nobody'],
          ['p50 (median)', 'the typical request'],
          ['p95 / p99', 'the slow tail users feel'],
          ['p99 of two servers', 'recompute from raw data, never average'],
        ]}
        highlightRows={{ 2: 'accent' }}
        show={s === 7}
      />
      <Label x={500} y={400} size="md" wrap={840} show={s === 8} delay={0.2}>
        p99 is the latency 99% of requests beat. Track percentiles, not the average: the mean hides the slow tail, and pages that fan out hit the tail far more than 1% of the time.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The slow tail',
  steps: [
    { caption: 'Ten requests to a service and their **latency**: the time from sending a request to getting the response, in milliseconds (ms). Most took about 40 ms. One took 900 ms.', duration: 10000 },
    { caption: 'The **average** is 127 ms. But nine requests took about 40 ms and one took 900 ms: no request took anything like 127 ms. One slow request pulled the average up.', duration: 10500 },
    { caption: 'A **percentile** starts by sorting. Line the same ten latencies up from fastest to slowest. The slow end of the line is called the **tail**.', duration: 9000 },
    { caption: 'The value halfway along is **p50**, the median: half the requests were 41 ms or faster. The value 90% of the way along is p90 = 45 ms. In general, p99 is the value 99% of requests beat.', duration: 12000 },
    { caption: 'With 1,000 real requests the picture is a histogram: a tall pile of fast requests and a long, thin tail. p50 sits in the fast pile, p95 and p99 sit out in the tail. The average would hide that tail.', duration: 12500 },
    { caption: 'Why worry about 1 slow request in 100? Because one page usually waits for many backend calls. This page makes 100 calls, each slow 1% of the time, and it is only as fast as its slowest call.', duration: 11500 },
    {
      caption: 'About **63%** of page loads hit at least one slow call: 1 − 0.99¹⁰⁰. The p99 of each call becomes the typical experience of the page. That is why services set targets on p99, not the average.',
      duration: 12500,
      checkpoint: {
        prompt: 'A page makes 100 backend calls, each slow 1% of the time, and waits for all of them. Roughly how many page loads are slow?',
        options: ['About 1%', 'About 63%', 'Every single one'],
        answer: 1,
        explanation: 'The chance that all 100 calls are fast is 0.99 to the power 100, about 37%. So about 63% of pages include at least one slow call.',
      },
    },
    { caption: 'The rules: the average is pulled by outliers, p50 shows the typical request, p95 and p99 show the tail. And percentiles never average: to get the p99 of two servers, combine their raw measurements and compute it again.', duration: 12000 },
    { caption: 'The interview answer: p99 is the latency that 99% of requests beat. Track percentiles, not the average, because the mean hides the slow tail, and fan-out makes the tail common.', duration: 10000 },
  ],
  Scene,
});
