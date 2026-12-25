'use client';
import { Fragment } from 'react';
import { Arrow, BarChart, Box, Label, NetNode, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   control group (A, old button) ink · treatment group (B, new button) info
 *   chance noise warning · the measured lift accent · confounder danger
 * Illustrative numbers. Conversion 1,000 / 10,000 vs 1,100 / 10,000; the two-proportion test
 * gives p ≈ 0.021 and a 95% interval for the lift of +0.15 to +1.85 points (computed below).
 */

const N = 10000;
const A_CONV = 1000;
const B_CONV = 1100;
const pa = A_CONV / N;
const pb = B_CONV / N;
const sePooled = Math.sqrt((((A_CONV + B_CONV) / (2 * N)) * (1 - (A_CONV + B_CONV) / (2 * N)) * 2) / N);
const z = (pb - pa) / sePooled; // ≈ 2.31, two-sided p ≈ 0.021
const seDiff = Math.sqrt((pa * (1 - pa)) / N + (pb * (1 - pb)) / N);
const NOISE = 1.96 * seDiff * 100; // ≈ 0.85 percentage points
const LIFT = (pb - pa) * 100; // 1.0 point

// 16 arriving users and the coin flip each one gets (0 = A, 1 = B).
const FLIPS = [1, 0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0];
const slot = (i: number) => {
  const side = FLIPS[i]!;
  const k = FLIPS.slice(0, i).filter((f) => f === side).length;
  return [(side ? 590 : 130) + (k % 4) * 90, 455 + Math.floor(k / 4) * 70] as const;
};
const dx = (pp: number) => 500 + pp * 160; // lift in percentage points → stage x

function Scene() {
  const c = useLessonClock();
  const lanes = c.during(1, 3);
  const results = c.during(4, 6);
  const band = c.during(5, 6);

  return (
    <>
      <SceneTitle sub="randomize, then compare the two groups">A/B testing</SceneTitle>

      {/* before / after trap */}
      <BarChart bars={[{ label: 'last week', value: 10 }, { label: 'this week (new button)', value: 11.5, tone: 'info' }]} x={200} y={230} w={600} h={300} max={14} format={(v) => `${v}%`} yLabel="purchase rate" show={c.during(0, 0)} />
      <Box x={560} y={165} w={400} h={60} tone="danger" fill="soft" label="…but a holiday sale started too" labelSize="sm" show={c.during(0, 0)} delay={1.2} />

      {/* random split */}
      <NetNode kind="user" x={500} y={200} size={80} label="each new user" show={lanes} />
      <Swimlane x={70} y={300} w={400} h={300} title="A · control" sub="old button" tone="ink" active={c.during(3, 3)} show={lanes} />
      <Swimlane x={530} y={300} w={400} h={300} title="B · treatment" sub="new button" tone="info" active={c.during(3, 3)} show={lanes} delay={0.1} />
      {lanes &&
        FLIPS.map((f, i) => {
          const [x, y] = slot(i);
          return <Travel key={i} path={[[500, 250], [500, 280], [x, y]]} tone={f ? 'info' : 'ink'} w={34} h={34} duration={0.9} delay={0.3 + i * 0.18} />;
        })}
      <Label x={500} y={655} size="sm" tone="muted" show={c.during(1, 1)} delay={3}>
        a coin flip per user decides the group
      </Label>
      {c.during(2, 2) && (
        <>
          <Label x={270} y={655} size="sm" mono>on phones 61% · new 30%</Label>
          <Label x={730} y={655} size="sm" mono tone="info">on phones 60% · new 31%</Label>
        </>
      )}
      <Label x={500} y={700} size="sm" tone="muted" show={c.during(2, 2)} delay={0.3}>
        alike on average: the button is the only systematic difference
      </Label>
      <Label x={500} y={655} size="sm" tone="accent" show={c.during(3, 3)}>
        same time, same traffic; measure purchase rate (decided in advance)
      </Label>

      {/* results */}
      <BarChart bars={[{ label: 'A: 1,000 / 10,000', value: pa * 100 }, { label: 'B: 1,100 / 10,000', value: pb * 100, tone: 'info' }]} x={250} y={190} w={500} h={190} max={12} format={(v) => `${v.toFixed(1)}%`} show={results} />

      {/* the lift on a difference axis with the chance band */}
      <Arrow from={[dx(-2.4), 560]} to={[dx(2.4), 560]} head="none" tone="faint" width="hair" draw={false} show={results} />
      {[-2, -1, 0, 1, 2].map((v) => (
        <Label key={v} x={dx(v)} y={590} size="xs" mono tone="faint" show={results}>
          {v > 0 ? `+${v}` : String(v)}
        </Label>
      ))}
      <Label x={500} y={622} size="xs" tone="faint" show={results}>
        B minus A, percentage points
      </Label>
      <Box x={dx(0)} y={560} w={NOISE * 2 * 160} h={56} radius={6} tone="warning" fill="soft" show={band} />
      <Label x={dx(0)} y={518} size="sm" tone="warning" show={band}>
        {`chance alone: ±${NOISE.toFixed(2)}`}
      </Label>
      <Box x={dx(LIFT)} y={560} w={26} h={26} radius={13} tone="accent" fill="solid" show={results} delay={0.6} glow={c.during(6, 6)} />
      <Label x={dx(LIFT) + 14} y={518} size="sm" weight={650} tone="accent" anchor="start" show={results} delay={0.6}>
        +1.0
      </Label>
      <Box x={500} y={680} w={720} h={56} tone="accent" fill="soft" label={`z = ${z.toFixed(2)} → p ≈ 0.02 · 95% CI for the lift: +0.15 to +1.85`} labelSize="sm" show={c.during(6, 6)} glow />

      {/* rules */}
      {c.during(7, 7) && (
        <>
          {['Pick the metric, sample size and duration before starting', 'Randomize per user, and keep each user in the same group', 'Run both versions at the same time', 'Compare with a significance test, not by eye'].map((t, i) => (
            <Fragment key={i}>
              <Box x={500} y={220 + i * 110} w={820} h={84} tone={i === 1 ? 'accent' : 'ink'} fill={i === 1 ? 'soft' : 'surface'} label={t} labelSize="sm" delay={i * 0.2} />
            </Fragment>
          ))}
        </>
      )}

      <Box x={500} y={400} w={840} h={220} tone="accent" fill="soft" show={c.at(8)} />
      <Label x={500} y={355} size="md" weight={650} wrap={760} show={c.at(8)}>
        Random split → the change is the only systematic difference
      </Label>
      <Label x={500} y={440} size="sm" tone="muted" wrap={760} show={c.at(8)} delay={0.2}>
        So a significant gap between control and treatment is caused by the change.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Split at random, then compare',
  steps: [
    { caption: 'We ship a new "Buy" button and purchases rise from 10% to 11.5%. Did the button do it? This week also had a holiday sale. A **before/after** comparison cannot separate the two causes.', duration: 11000 },
    { caption: 'An **A/B test** runs both versions at the same time. Each new user gets a coin flip: heads goes to **control** (A, the old button), tails to **treatment** (B, the new one).', duration: 11000 },
    { caption: 'Because the split is random, the groups end up alike in everything else: device, newness, mood, the sale. Any other cause hits both groups equally. This is why we **randomize**.', duration: 10500 },
    { caption: 'Both groups live through the same week with the same traffic. The only systematic difference is the button. We measure one metric chosen in advance: the **conversion rate**, the share of users who buy.', duration: 11000 },
    { caption: 'After 10,000 users each: A converts 10.0%, B converts 11.0%. That is a lift of **+1.0 percentage point**. Is it real?', duration: 8500 },
    { caption: 'Even two identical groups would differ a little by chance. With 10,000 users per group, chance alone produces gaps of up to about **±0.85 points** (the noise band). Our +1.0 sits just outside it.', duration: 11000 },
    {
      caption: 'A significance test makes it exact: **p ≈ 0.02**, below 0.05, and the 95% confidence interval for the lift, +0.15 to +1.85 points, excludes zero. We conclude the new button raises purchases.',
      checkpoint: {
        prompt: 'The lift is +1.0 point and chance alone gives up to about ±0.85. Is the result likely real?',
        options: ['Yes: it is outside the chance band, so a test should call it significant', 'No: any lift under 2 points is noise', 'We cannot tell without a before/after comparison'],
        answer: 0,
        explanation: 'The lift is larger than what chance typically produces at this sample size; the two-proportion test gives p ≈ 0.02.',
      },
      duration: 11500,
    },
    { caption: 'The ground rules: decide the metric, sample size and duration first; randomize per user and keep each user in the same group, so nobody sees both; run both versions at the same time; and let a test, not your eyes, decide.', duration: 12500 },
    { caption: 'Interview answer: an A/B test randomly splits users into control and treatment and runs both at once. Randomization makes the change the only systematic difference, so a statistically significant gap in the metric is caused by the change.', duration: 11500 },
  ],
  Scene,
});
