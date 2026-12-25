'use client';
import { Counter, Label, LineChart, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   SLI (what we measure) info · SLO (our target) warning · SLA (the contract) danger
 *   error budget remaining success · budget burned by incidents danger · the decision accent
 * All numbers are illustrative; the budget arithmetic is exact.
 */

// daily SLI (%) over 30 days, last month
const SLI_DAYS: [number, number][] = [
  [1, 99.96], [3, 99.97], [5, 99.95], [7, 99.97], [9, 99.96], [11, 99.94], [13, 99.97], [15, 99.96],
  [17, 99.95], [19, 99.97], [21, 99.96], [23, 99.95], [25, 99.97], [27, 99.96], [29, 99.96],
];

// remaining error budget (%) by day, this month
const BUDGET: [number, number][] = [
  [0, 100], [11, 89], [12, 49], [19, 42], [20, 12], [24, 0], [30, 0],
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const levels = s === 1 || s === 2;
  const drain = s === 4 || s === 5;
  const budgetPts = s === 4 ? BUDGET.filter(([d]) => d <= 19) : BUDGET;

  return (
    <>
      <SceneTitle sub="measure · target · promise · budget">SLI, SLO, SLA, error budget</SceneTitle>

      {/* step 0: the SLI */}
      <Label x={500} y={190} size="sm" tone="muted" show={s === 0}>
        SLI = good requests / all requests (good = succeeded in under 300 ms)
      </Label>
      <Counter x={260} y={330} value={s === 0 ? 9995800 : 0} label="GOOD CHECKOUTS" size="xl" tone="info" show={s === 0} />
      <Counter x={740} y={330} value={s === 0 ? 10000000 : 0} label="ALL CHECKOUTS" size="xl" tone="ink" show={s === 0} />
      <Label x={500} y={330} size="xl" tone="faint" show={s === 0}>/</Label>
      <Label x={500} y={500} size="xl" weight={650} mono tone="info" show={s === 0} delay={1.4}>
        SLI = 99.958%
      </Label>

      {/* steps 1-2: SLI against SLO and SLA */}
      <LineChart
        x={120}
        y={190}
        w={720}
        h={380}
        xDomain={[0, 30]}
        yDomain={[99.4, 100]}
        xLabel="day of the month"
        yLabel="% good requests"
        series={[
          { id: 'sli', points: SLI_DAYS, tone: 'info', label: 'SLI' },
          { id: 'slo', points: [[0, 99.9], [30, 99.9]], tone: 'warning', dashed: true, label: 'SLO 99.9%' },
          ...(s === 2 ? [{ id: 'sla', points: [[0, 99.5], [30, 99.5]] as [number, number][], tone: 'danger' as const, dashed: true, label: 'SLA 99.5%' }] : []),
        ]}
        show={levels}
      />
      <Label x={480} y={650} size="sm" tone={s === 2 ? 'danger' : 'warning'} wrap={860} show={levels} delay={1}>
        {s === 2 ? 'SLA: the contract, with refunds if broken. Set looser than the SLO.' : 'SLO: our own target, 99.9% good over 30 days.'}
      </Label>

      <Label x={105} y={190} size="xs" mono tone="faint" anchor="end" show={levels}>100</Label>
      <Label x={105} y={570} size="xs" mono tone="faint" anchor="end" show={levels}>99.4</Label>
      <Label x={105} y={190} size="xs" mono tone="faint" anchor="end" show={drain}>100</Label>
      <Label x={105} y={550} size="xs" mono tone="faint" anchor="end" show={drain}>0</Label>

      {/* step 3: the budget arithmetic */}
      <Table
        x={110}
        y={190}
        columns={['error budget for a 99.9% SLO', '']}
        colW={[480, 300]}
        rowH={70}
        rows={[
          ['100% − 99.9%', '0.1%'],
          ['of 10,000,000 requests', '10,000 may fail'],
          ['of 30 days (43,200 minutes)', '≈ 43 minutes down'],
        ]}
        highlightCols={{ 1: 'success' }}
        show={s === 3}
      />

      {/* steps 4-5: the budget draining */}
      <LineChart
        x={120}
        y={190}
        w={720}
        h={360}
        xDomain={[0, 30]}
        yDomain={[0, 100]}
        xLabel="day of the month"
        yLabel="error budget left (%)"
        series={[{ id: 'b', points: budgetPts, tone: s === 5 ? 'danger' : 'success', label: s === 4 ? '42% left' : 'empty' }]}
        show={drain}
      />
      <Label x={120 + (12 / 30) * 720 + 10} y={190 + 360 - 0.7 * 360} size="sm" tone="danger" anchor="start" show={drain} delay={1}>
        day 12: outage burns 40%
      </Label>
      <Label x={120 + (20 / 30) * 720 - 10} y={190 + 360 - 0.25 * 360} size="sm" tone="danger" anchor="end" show={s === 5} delay={1}>
        day 20: bad deploy
      </Label>
      <Label x={480} y={640} size="md" tone="accent" weight={650} wrap={860} show={s === 5} delay={2}>
        budget gone on day 24: freeze risky releases, fix reliability
      </Label>

      {/* step 6: summary */}
      <Table
        x={60}
        y={180}
        columns={['term', 'is', 'example']}
        colW={[160, 380, 340]}
        rowH={66}
        rows={[
          ['SLI', 'what we measure', 'good / all = 99.958%'],
          ['SLO', 'our internal target', '99.9% over 30 days'],
          ['SLA', 'contract, with penalties', '99.5%, credits'],
          ['budget', '100% − SLO, to spend', '10,000 requests'],
        ]}
        highlightRows={{ 0: 'info', 1: 'warning', 2: 'danger', 3: 'success' }}
        show={s === 6}
      />
    </>
  );
}

export default defineChapter({
  title: 'Measure, target, promise, budget',
  steps: [
    {
      caption: 'Start with what users experience. An **SLI**, service level indicator, is a measured ratio: good events over all events. Last month, 9,995,800 of 10 million checkouts succeeded in under 300 ms: 99.958%.',
      duration: 12500,
    },
    {
      caption: 'An **SLO**, service level objective, is the target the team sets for that SLI over a window: at least 99.9% good over 30 days. The daily SLI line stays above it.',
      duration: 10500,
    },
    {
      caption: 'An **SLA**, service level agreement, is a promise in a contract with customers, with refunds or credits if it is broken. It sits looser, at 99.5%, so the team reacts long before the contract is at risk.',
      duration: 12000,
    },
    {
      caption: 'The gap between 100% and the SLO is the **error budget**: 0.1% of requests may fail. Of 10 million requests that is 10,000; in time, about 43 minutes of full downtime in 30 days.',
      duration: 12000,
    },
    {
      caption: 'This month the team tracks the budget left. Normal small failures spend a little each day. An outage on day 12 burns 40% at once. By day 19, 42% is left.',
      duration: 11000,
    },
    {
      caption: 'On day 20 a bad deploy burns another 30%, and by day 24 the budget is gone with six days left. The team freezes risky releases and works on reliability until it recovers.',
      duration: 12500,
      checkpoint: {
        prompt: 'The error budget hits zero on day 24, with six days left in the window. What should the team do?',
        options: ['Keep shipping; the SLA is still met', 'Freeze risky releases and spend the time on reliability', 'Lower the SLO to 99%'],
        answer: 1,
        explanation: 'The budget is the agreed amount of failure. Once it is spent, more risk would break the SLO, so changes slow down and reliability work comes first.',
      },
    },
    {
      caption: 'The interview line: the SLI is what you measure, the SLO is your internal target, the SLA is the looser contractual promise. The error budget, 100% minus the SLO, is spent on change; when it runs out, you fix reliability.',
      duration: 12500,
    },
  ],
  Scene,
});
