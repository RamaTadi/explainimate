'use client';
import { Arrow, Box, Label, Meter, SceneTitle, Timeline, defineChapter, useLessonClock, type Lane } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   On-Demand info · Savings Plan / Reserved success · Spot warning · reclaim (AWS takes it back) danger
 * Scenario: one server over a year; it is not needed in months 4 to 6.
 * Prices are illustrative relative values, not AWS prices.
 * Steps: 0 hook · 1 On-Demand · 2 commit · 3 Spot (checkpoint) · 4 reclaim · 5 good vs bad fit · 6 mix · 7 summary
 */

const TX = 60;
const TY = 175;
const TW = 880;
const LABEL_W = 200;
const LANE_H = 86;
const sx = (m: number) => TX + LABEL_W + (m / 12) * (TW - LABEL_W);

const ON_DEMAND: Lane = {
  id: 'od',
  label: 'On-Demand',
  segments: [
    { start: 0, end: 4, tone: 'info', label: 'running' },
    { start: 4, end: 6, ghost: true, label: 'off' },
    { start: 6, end: 12, tone: 'info', label: 'running' },
  ],
};
const COMMIT: Lane = {
  id: 'sp',
  label: 'Savings Plan',
  segments: [
    { start: 0, end: 4, tone: 'success', label: 'running' },
    { start: 4, end: 6, ghost: true, tone: 'success', label: 'paid' },
    { start: 6, end: 12, tone: 'success', label: 'running' },
  ],
};
const SPOT_CALM: Lane = { id: 'spot', label: 'Spot', segments: [{ start: 0, end: 12, tone: 'warning', label: 'running' }] };
const SPOT_RECLAIM: Lane = {
  id: 'spot',
  label: 'Spot',
  segments: [
    { start: 0, end: 3, tone: 'warning', label: 'running' },
    { start: 3, end: 4, ghost: true, tone: 'danger', label: 'gone' },
    { start: 4, end: 8, tone: 'warning', label: 'new one' },
    { start: 8, end: 9, ghost: true, tone: 'danger', label: 'gone' },
    { start: 9, end: 12, tone: 'warning', label: 'new one' },
  ],
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const timeline = s >= 1 && s <= 4;
  const lanes: Lane[] = [ON_DEMAND];
  if (s >= 2) lanes.push(COMMIT);
  if (s >= 3) lanes.push(s >= 4 ? SPOT_RECLAIM : SPOT_CALM);
  const meterY = 560;

  return (
    <>
      <SceneTitle sub="same server, different promise, different price">Paying for EC2</SceneTitle>

      {/* hook */}
      <Box x={500} y={330} w={260} h={110} label="one EC2 server" tone="ink" show={s === 0} />
      <Label x={500} y={480} size="md" wrap={760} show={s === 0} delay={0.5}>
        Pay full price, promise to stay, or take spare capacity that can vanish?
      </Label>

      <Timeline x={TX} y={TY} w={TW} laneH={LANE_H} labelW={LABEL_W} domain={[0, 12]} ticks={[0, 6, 12]} tickFormat={(v) => `month ${v}`} lanes={lanes} show={timeline} />

      {/* reclaim markers */}
      {[3, 8].map((m, i) => (
        <Arrow key={`rc${m}`} from={[sx(m), TY + 3 * LANE_H + 62]} to={[sx(m), TY + 3 * LANE_H - 10]} tone="danger" show={s === 4} delay={0.6 + i * 0.5} />
      ))}
      <Label x={sx(5.5)} y={TY + 3 * LANE_H + 85} size="xs" tone="danger" show={s === 4} delay={1.4}>
        AWS reclaims it: two-minute warning
      </Label>

      {/* relative price per hour */}
      <Label x={TX} y={meterY - 60} size="xs" tone="faint" anchor="start" show={timeline && s !== 4}>
        price per running hour (illustrative)
      </Label>
      <Meter x={TX} y={meterY} w={260} value={1} tone="info" label="On-Demand" valueLabel="full" show={timeline} />
      <Meter x={TX + 310} y={meterY} w={260} value={0.5} tone="success" label="Savings Plan" valueLabel="low" show={timeline && s >= 2} />
      <Meter x={TX + 620} y={meterY} w={260} value={0.25} tone="warning" label="Spot" valueLabel="lowest" show={timeline && s >= 3} />
      <Label x={500} y={660} size="sm" wrap={860} tone="info" show={s === 1} delay={0.6}>
        stop it in months 4 to 6 and you pay nothing for those months
      </Label>
      <Label x={500} y={660} size="sm" wrap={860} tone="success" show={s === 2} delay={0.6}>
        1- or 3-year promise: the idle months are paid too
      </Label>
      <Label x={500} y={660} size="sm" wrap={860} tone="danger" show={s === 4} delay={1.6}>
        your software must survive an instance disappearing
      </Label>

      {/* good vs bad fit for Spot */}
      <Box x={270} y={420} w={400} h={330} tone="success" fill="soft" tag="Spot works" show={s === 5} />
      <Label x={270} y={420} size="sm" wrap={340} show={s === 5} delay={0.3}>
        {'stateless web workers behind a load balancer\n\nbatch jobs that save progress\n\ntest and build machines'}
      </Label>
      <Box x={730} y={420} w={400} h={330} tone="danger" fill="soft" tag="Spot hurts" show={s === 5} delay={0.4} />
      <Label x={730} y={420} size="sm" wrap={340} show={s === 5} delay={0.7}>
        {'a single database server\n\na stateful service with no copy\n\na long job that cannot resume'}
      </Label>

      {/* the mix: capacity layers over a day */}
      <Box x={500} y={600} w={800} h={110} tone="success" fill="soft" label="steady base, all day: Savings Plan" labelSize="sm" show={s === 6} />
      <Box x={500} y={480} w={520} h={100} tone="info" fill="soft" label="daily peak: On-Demand" labelSize="sm" show={s === 6} delay={0.5} />
      <Box x={500} y={370} w={340} h={90} tone="warning" fill="soft" label="batch work: Spot" labelSize="sm" show={s === 6} delay={1} />
      <Label x={130} y={300} size="xs" tone="faint" anchor="start" show={s === 6}>
        capacity you need
      </Label>

      <Label x={500} y={420} size="md" wrap={820} show={s === 7} delay={0.2}>
        On-Demand: full price, no promise. Savings Plan: big discount for a 1- or 3-year promise, paid even when idle. Spot: cheapest, but reclaimable with two minutes' notice.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Three ways to pay for one server',
  steps: [
    { caption: 'The same EC2 server can be paid for in three ways. They differ in **how long you promise to use it** and **whether AWS may take it back**.', duration: 8500 },
    { caption: '**On-Demand**: full price per second, no promise. Say the server is not needed in months 4 to 6: you stop it and pay nothing for those months.', duration: 11000 },
    { caption: '**Savings Plans** and **Reserved Instances**: promise 1 or 3 years of use and get a large discount. But you pay every hour of the promise, **even when the server sits idle**.', duration: 12000 },
    {
      caption: '**Spot**: AWS rents out its spare, unused servers at the lowest price, with no promise from you. It looks like the best deal.',
      duration: 9000,
      checkpoint: {
        prompt: 'Spot is the cheapest option. What is the catch?',
        options: ['It needs a 3-year commitment', 'AWS can take the instance back when it needs the capacity', 'It runs on slower hardware'],
        answer: 1,
        explanation: 'Spot is spare capacity. When AWS needs it back, your instance is reclaimed with a two-minute warning.',
      },
    },
    { caption: 'When AWS needs the capacity back, it **reclaims** your Spot instance with a **two-minute warning**. A replacement may come later. Your software must survive an instance disappearing.', duration: 12500 },
    { caption: 'So Spot fits work that can be interrupted: stateless workers, batch jobs that save progress, build machines. It hurts anything that cannot: a single database, a stateful service with no copy, a long job that cannot resume.', duration: 13000 },
    { caption: 'Real systems **mix** them. The steady base that runs all day goes on a Savings Plan. Daily peaks are added and removed as On-Demand. Interruptible batch work runs on Spot.', duration: 12000 },
    { caption: 'The interview answer: On-Demand is full price with no commitment. Savings Plans and Reserved Instances give a big discount for a 1- or 3-year commitment you pay even when idle. Spot is cheapest but can be reclaimed with two minutes\' notice, so use it only for interruptible work.', duration: 14000 },
  ],
  Scene,
});
