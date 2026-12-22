'use client';
import { Arrow, BarChart, Box, Cells, Label, NetNode, SceneTitle, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   servers ink · time blocks ink, the block being written accent · downsampled points info
 *   a metric point in flight warning · a query in flight success · expired data danger
 * Times, values and the retention plan are illustrative; point counts are computed for
 * one series: 10-second points = 8,640/day; 7 d raw = 60,480; 30 d of 1-min = 43,200;
 * 1 y of 1-h = 8,760; total 112,440 vs 3,153,600 raw for a year (about 28x fewer).
 */

const SRV_X = 100;
const SRV_Y = [250, 380, 510];
const BLOCK_Y = 380;
const BLOCKS = ['09:00', '10:00', '11:00', '12:00'];
const blockX = (i: number) => 360 + i * 150;
const RAW = [40, 44, 42, 47, 39, 40];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const ingest = s <= 3;
  const nowX = blockX(3);

  return (
    <>
      <SceneTitle sub="fine-grained now, coarse later, deleted at the end">Time-series storage</SceneTitle>

      {/* steps 0-3: servers send points that land in time blocks */}
      {SRV_Y.map((y, i) => (
        <NetNode key={`s${i}`} kind="server" x={SRV_X} y={y} size={72} label={`web${i + 1}`} tone="ink" show={ingest} delay={i * 0.15} />
      ))}
      {s <= 1 && SRV_Y.map((y, i) => <Travel key={`p${i}-${s}`} path={[[SRV_X + 40, y], [nowX - 60, y], [nowX - 60, BLOCK_Y]]} label={`cpu ${[41, 63, 38][i]}%`} size="xs" tone="warning" delay={0.4 + i * 0.4} duration={1.2} absorb />)}
      {BLOCKS.map((b, i) => (
        <Box key={b} x={blockX(i)} y={BLOCK_Y} w={130} h={100} label={b} sub={i === 3 ? 'writing' : 'closed'} mono labelSize="sm" tone={i === 3 ? 'accent' : 'ink'} fill={i === 3 ? 'soft' : 'surface'} show={ingest && s >= 1} delay={0.2 + i * 0.15} />
      ))}
      <Box x={600} y={230} w={560} h={70} label='cpu{host="web1"} · 12:04:10 · 41' mono labelSize="sm" tone="warning" fill="soft" show={s === 0} delay={1.8} />
      <Label x={600} y={290} size="sm" tone="muted" show={s === 0} delay={2.2}>
        series name + labels · time · value
      </Label>
      <Arrow from={[360, 470]} to={[nowX + 40, 470]} tone="muted" label="time →" labelSize="xs" labelOffset={-18} show={ingest && s >= 1} delay={0.8} />
      <Label x={600} y={540} size="sm" tone="muted" show={s === 1} delay={1.6} wrap={560}>
        Writes only ever land at the end. Old blocks never change.
      </Label>
      {s === 2 && <Travel key="q" path={[[600, 650], [nowX, 650], [nowX, BLOCK_Y + 55]]} label="web1 cpu, last hour" tone="success" delay={0.3} duration={1.3} absorb />}
      <Label x={600} y={560} size="sm" tone="success" show={s === 2} delay={1.6}>
        a time-range query reads only the blocks in that range
      </Label>
      <Box x={600} y={600} w={700} h={90} label="1 point every 10 s = 8,640 points per day" sub="for ONE series, times every metric on every server" labelSize="sm" tone="danger" fill="soft" show={s === 3} delay={0.4} />

      {/* step 4: downsampling */}
      <Cells values={RAW} x={140} y={300} cell={72} indices={false} label="one minute of raw 10 s points (cpu %)" show={s === 4} />
      <Arrow from={[370, 350]} to={[370, 440]} tone="info" show={s === 4} delay={0.8} />
      <Box x={370} y={500} w={420} h={90} label="1-minute point: avg 42" sub="also keep min 39, max 47" mono labelSize="sm" tone="info" fill="soft" glow glowTone="info" show={s === 4} delay={1.2} />
      <Label x={790} y={400} size="sm" tone="muted" show={s === 4} delay={1.8} wrap={300}>
        6 points become 1, and old charts still look right
      </Label>

      {/* steps 5-7: tiers along a time line, oldest on the left */}
      <Box x={185} y={340} w={150} h={110} label="> 1 year" sub="expired" labelSize="sm" tone="danger" fill="soft" dashed show={s === 5 || s === 6} delay={0.6} />
      <Box x={440} y={340} w={330} h={110} label="1-hour points" sub="kept for 1 year" labelSize="sm" tone="info" fill="soft" show={s >= 5 && s <= 7} delay={0.3} />
      <Box x={705} y={340} w={170} h={110} label="1-minute" sub="30 days" labelSize="sm" tone="info" fill="soft" show={s >= 5 && s <= 7} delay={0.15} />
      <Box x={865} y={340} w={120} h={110} label="raw" sub="7 days" labelSize="sm" tone="accent" fill="soft" show={s >= 5 && s <= 7} />
      <Arrow from={[120, 450]} to={[930, 450]} tone="muted" label="older ← → now" labelSize="xs" labelOffset={20} show={s >= 5 && s <= 7} />
      <Label x={500} y={560} size="sm" tone="muted" show={s === 5} delay={1} wrap={800}>
        Recent data stays detailed for debugging; old data keeps the trend.
      </Label>
      <Label x={185} y={340} size="sm" tone="danger" show={s === 7} delay={0.6} wrap={150}>
        whole block dropped
      </Label>
      <Label x={500} y={560} size="sm" tone="success" show={s === 7} delay={1} wrap={800}>
        Data is stored by time block, so expiry deletes whole files: no row-by-row search.
      </Label>

      {/* step 8: what it saves, for one series over a year */}
      <BarChart
        x={220}
        y={270}
        w={560}
        h={290}
        bars={[
          { label: 'raw for a year', value: 3153600, tone: 'danger' },
          { label: 'tiered plan', value: 112440, tone: 'info' },
        ]}
        format={(v) => v.toLocaleString('en-US')}
        show={s === 8}
      />
      <Label x={500} y={200} size="sm" tone="faint" show={s === 8}>
        points stored for one series over a year (computed)
      </Label>
      <Label x={500} y={650} size="sm" tone="muted" show={s === 8} delay={0.8}>
        about 28× fewer points for the same year of charts
      </Label>

      <Label x={500} y={400} size="md" wrap={820} show={s === 9} delay={0.2}>
        A time-series store appends points into time blocks, keeps recent data at full detail, downsamples older data to averages, and drops whole expired blocks.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Fine now, coarse later',
  steps: [
    { caption: 'Every server reports metrics, like CPU use, every few seconds. Each report is a **point**: a **series** (metric name plus labels, such as host web1), a time, and a value. Data like this is **time-series** data.', duration: 12000 },
    { caption: 'A time-series store groups points into **blocks** by time window, say one per hour. New points always land in the newest block, and old blocks never change. Writing is a fast **append**.', duration: 11500 },
    { caption: 'Most queries ask for a time range: "web1\'s CPU over the last hour". The store reads only the blocks in that range and skips the rest.', duration: 10000 },
    { caption: 'The problem is volume. One point every 10 seconds is 8,640 points a day, for **one** series. Multiply by every metric on a million servers and keeping everything forever is not affordable.', duration: 12000 },
    { caption: '**Downsampling** replaces many fine points with one summary point. Six 10-second points become one 1-minute point holding the average, plus the min and max so spikes are not lost.', duration: 12000 },
    { caption: 'A **retention plan** sets how long each detail level lives: raw points for 7 days, 1-minute points for 30 days, 1-hour points for a year. Recent data stays detailed for debugging; old data keeps the trend.', duration: 13000 },
    {
      caption: 'Now data older than a year must go. There may be billions of such points.',
      duration: 8000,
      checkpoint: {
        prompt: 'How does a time-series store delete data older than a year cheaply?',
        options: ['Find and delete each old point one by one', 'Drop the whole oldest blocks', 'It cannot, data is kept forever'],
        answer: 1,
        explanation: 'Points are stored in blocks by time, so everything older than the cut-off sits in whole blocks that can be deleted at once.',
      },
    },
    { caption: 'Because data is stored in blocks by time, expired data sits in whole blocks. The store **drops the whole block** at once: no searching for individual old points.', duration: 10500 },
    { caption: 'For one series over a year, keeping every raw point means 3,153,600 points. The tiered plan keeps 112,440: about 28 times fewer, and the year-long chart still looks the same.', duration: 12000 },
    { caption: 'Interview answer: a time-series store appends points into time blocks, keeps recent data at full detail, **downsamples** older data into averages, min and max, and enforces **retention** by dropping whole expired blocks.', duration: 12000 },
  ],
  Scene,
});
