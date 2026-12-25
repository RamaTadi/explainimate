'use client';
import { Box, Label, LineChart, Meter, Place, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   servers info · Savings Plan (committed) success · On-Demand warning · Spot accent
 *   storage tiers muted → cold data success · waste danger
 * All sizes, percentages and price ratios are illustrative.
 */

const LANE_Y = 140;
const LANE_H = 540;
const L1 = 20;
const L2 = 345;
const L3 = 670;
const LW = 310;

// a day of load: steady baseline of 4 servers plus a daytime peak
const LOAD: [number, number][] = [
  [0, 4], [3, 4], [6, 4.5], [8, 6], [10, 8], [12, 9], [14, 8.5], [16, 7], [18, 6], [20, 4.5], [22, 4], [24, 4],
];
const BASE: [number, number][] = [[0, 4], [24, 4]];

const TIERS = [
  { k: 'std', name: 'Standard', sub: 'read often · priciest per GB', y: 300 },
  { k: 'ia', name: 'Infrequent Access', sub: 'cheaper · pay per read', y: 420 },
  { k: 'arc', name: 'Archive', sub: 'cheapest · slow to read', y: 540 },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lane = (n: number) => s === 0 || s === 6 || (n === 1 && (s === 1 || s === 2)) || (n === 2 && (s === 3 || s === 4)) || (n === 3 && s === 5);
  const small = s >= 2;
  const fileTier = s === 5 ? 2 : 0;

  return (
    <>
      <SceneTitle sub="match how you pay to how a resource is really used">Three cost levers</SceneTitle>

      <Swimlane x={L1} y={LANE_Y} w={LW} h={LANE_H} title="1. rightsize" tone="info" active={s === 1 || s === 2} />
      <Swimlane x={L2} y={LANE_Y} w={LW} h={LANE_H} title="2. pricing model" tone="success" active={s === 3 || s === 4} dim={!lane(2)} />
      <Swimlane x={L3} y={LANE_Y} w={LW} h={LANE_H} title="3. storage tier" tone="muted" active={s === 5} dim={!lane(3)} />

      {/* ── lane 1: an oversized server shrinks ── */}
      <Place show={s >= 1} opacity={lane(1) ? 1 : 0.3}>
      <Box
        x={L1 + LW / 2}
        y={small ? 330 : 300}
        w={small ? 120 : 230}
        h={small ? 90 : 150}
        tone={small ? 'info' : 'danger'}
        fill="soft"
        label={small ? 'small' : 'large'}
        sub={small ? '2 vCPU' : '8 vCPU'}
        labelSize="sm"
        delay={s === 2 ? 0.4 : 0}
        glow={s === 2}
        glowTone="info"
      />
      <Meter x={L1 + 30} y={460} w={LW - 60} value={small ? 0.48 : 0.12} tone={small ? 'info' : 'danger'} label="CPU busy" valueLabel={small ? '48%' : '12%'} delay={s === 2 ? 0.8 : 0} />
      <Meter x={L1 + 30} y={540} w={LW - 60} value={small ? 0.25 : 1} tone="warning" label="cost" valueLabel={small ? '0.25×' : '1×'} delay={s === 2 ? 1.2 : 0} />
      <Label x={L1 + LW / 2} y={620} size="xs" tone="muted" wrap={LW - 40} show={s >= 1}>
        same work, a quarter of the price
      </Label>

      </Place>

      {/* ── lane 2: steady baseline committed, peaks flexible ── */}
      <Place show={s >= 3} opacity={lane(2) ? 1 : 0.3}>
      <LineChart
        x={L2 + 30}
        y={230}
        w={LW - 70}
        h={200}
        xDomain={[0, 24]}
        yDomain={[0, 10]}
        xLabel="one day"
        yLabel="servers needed"
        series={s >= 4 ? [{ id: 'load', points: LOAD, tone: 'warning' }, { id: 'base', points: BASE, tone: 'success', dashed: true }] : [{ id: 'load', points: LOAD, tone: 'ink' }]}
      />
      <Box x={L2 + LW / 2} y={500} w={LW - 40} h={50} tone="success" fill="soft" label="baseline: Savings Plan" labelSize="xs" show={s >= 4} delay={0.4} />
      <Box x={L2 + LW / 2} y={565} w={LW - 40} h={50} tone="warning" fill="soft" label="peaks: On-Demand" labelSize="xs" show={s >= 4} delay={0.8} />
      <Box x={L2 + LW / 2} y={630} w={LW - 40} h={50} tone="accent" fill="soft" label="batch jobs: Spot" labelSize="xs" show={s >= 4} delay={1.2} />

      </Place>

      {/* ── lane 3: cold data moves down the tiers ── */}
      <Place show={s >= 5} opacity={lane(3) ? 1 : 0.3}>
      {TIERS.map((t, i) => (
        <Box key={t.k} x={L3 + LW / 2} y={t.y} w={LW - 40} h={84} tone={fileTier === i && s === 5 ? 'success' : 'muted'} fill="soft" label={t.name} sub={t.sub} labelSize="sm" glow={s === 5 && i === 2} glowTone="success" />
      ))}
      <Label x={L3 + LW / 2} y={230} size="xs" mono tone="muted" show={lane(3)}>
        logs from January
      </Label>
      {s === 5 && <Travel key="age" path={[[L3 + LW / 2, 255], [L3 + LW / 2, 300], [L3 + LW / 2, 420], [L3 + LW / 2, 540]]} label="logs" tone="success" duration={3} delay={0.4} absorb />}
      <Label x={L3 + 30} y={360} size="xs" tone="success" anchor="start" show={s === 5} delay={1.4}>
        after 30 days
      </Label>
      <Label x={L3 + 30} y={480} size="xs" tone="success" anchor="start" show={s === 5} delay={2.4}>
        after 90 days
      </Label>
      <Label x={L3 + LW / 2} y={630} size="xs" tone="muted" wrap={LW - 40} show={s >= 5} delay={s === 5 ? 3 : 0}>
        a lifecycle rule moves it for you
      </Label>

      </Place>

      <Label x={500} y={715} size="sm" tone="ink" weight={650} show={s === 6}>
        order: delete idle → rightsize → commit → tier
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Three levers',
  steps: [
    {
      caption: 'Most AWS waste comes from paying for resources in a way that does not match how they are used. Three levers fix that: the **size** of servers, the **pricing model** you pay with, and the **storage tier** your data sits in.',
      duration: 12000,
    },
    {
      caption: 'Lever 1. A large server with 8 vCPUs (virtual processors) is busy only 12% of the time. You pay for all 8, all day. It is oversized.',
      duration: 9000,
    },
    {
      caption: '**Rightsizing** moves it to a smaller size with 2 vCPUs. Now it is busy about half the time, still with room to spare. Price scales with size, so the same work costs roughly a quarter.',
      duration: 11500,
    },
    {
      caption: 'Lever 2. Over a day, the app needs about 4 servers all the time, plus more at the daytime peak. Paying the flexible **On-Demand** price (by the second, no promise) for everything is the most expensive way.',
      duration: 12000,
    },
    {
      caption: 'Commit the steady baseline to a **Savings Plan** (promise a steady spend for 1 or 3 years, get a big discount). Leave the peaks On-Demand. Batch jobs that can be stopped and retried run on **Spot**: spare capacity, deeply discounted, but AWS can take it back at short notice.',
      duration: 15000,
      checkpoint: {
        prompt: 'The app needs 4 servers around the clock and up to 9 at midday. What should the Savings Plan cover?',
        options: ['9 servers, to be safe', 'The 4 that always run', 'Nothing; On-Demand is always cheapest'],
        answer: 1,
        explanation: 'A commitment saves money only if you use all of it. The 4 always-on servers use it fully; the peak servers would leave it idle most of the day.',
      },
    },
    {
      caption: 'Lever 3. Logs are read often in their first weeks, then almost never. A **lifecycle rule** moves them to cheaper **storage tiers** as they age. Each tier is cheaper to store but slower or costlier to read back.',
      duration: 13000,
    },
    {
      caption: 'The interview answer: match spend to use. Rightsize oversized servers, commit only the steady baseline, put interruptible work on Spot, and tier cold data. Delete idle things and rightsize first, so you never commit to paying for waste.',
      duration: 13000,
    },
  ],
  Scene,
});
