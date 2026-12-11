'use client';
import { Arrow, Box, Label, Place, SceneTitle, Sweep, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   users (dots) info · the prediction from past spend warning · adjusted (CUPED) result success
 *   raw interval muted · zero line faint
 * Simulated (seeded): 2,000 users per group, spend before (x) and during (y) the test, true lift +$1.50.
 * θ = cov(x, y) / var(x) = 0.80, correlation 0.70. Raw lift +$1.25, 95% CI −0.15 to +2.65;
 * CUPED lift +$1.42, 95% CI +0.42 to +2.41. The 24 dots are a separate illustrative sample drawn the same way.
 */

const PTS: readonly (readonly [number, number])[] = [[76, 94], [51, 39], [28, 33], [30, 11], [54, 55], [61, 44], [50, 49], [20, 35], [56, 93], [54, 51], [75, 73], [68, 59], [54, 70], [64, 63], [28, 40], [52, 63], [54, 71], [49, 52], [63, 43], [42, 36], [90, 80], [63, 70], [44, 21], [69, 59]];
const THETA = 0.8;
const MX = PTS.reduce((a, p) => a + p[0], 0) / PTS.length; // 54.0
const MY = PTS.reduce((a, p) => a + p[1], 0) / PTS.length; // 54.3
const RAW = { lift: 1.25, lo: -0.15, hi: 2.65 };
const CUPED = { lift: 1.42, lo: 0.42, hi: 2.41 };

const px = (x: number) => 110 + (x / 100) * 420;
const py = (y: number) => 560 - (y / 110) * 360;
const cx = (d: number) => 640 + (d + 1) * 75; // lift in dollars → stage x (−1 … +3)
const money = (v: number) => `${v < 0 ? '−' : '+'}$${Math.abs(v).toFixed(2)}`;

function Interval({ y, ci, tone, label, show }: { y: number; ci: { lift: number; lo: number; hi: number }; tone: 'muted' | 'success'; label: string; show: boolean }) {
  return (
    <Place show={show}>
      <Arrow from={[cx(ci.lo), y]} to={[cx(ci.hi), y]} head="none" tone={tone} width="bold" />
      <Box x={cx(ci.lift)} y={y} w={18} h={18} radius={9} fill="solid" tone={tone} />
      <Label x={cx(ci.lift)} y={y - 30} size="xs" mono tone={tone}>{`${label} ${money(ci.lift)}`}</Label>
      <Label x={cx(ci.lo)} y={y + 26} size="xs" mono tone="faint">{money(ci.lo)}</Label>
      <Label x={cx(ci.hi)} y={y + 26} size="xs" mono tone="faint">{money(ci.hi)}</Label>
    </Place>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const scatter = c.during(1, 5);
  const adjusting = c.at(3);
  const panel = c.during(0, 0) || c.during(4, 6);

  return (
    <>
      <SceneTitle sub="remove the part of each user's metric that past data predicts">CUPED</SceneTitle>

      {/* scatter: spend before vs during */}
      <Place show={scatter}>
        <Arrow from={[px(0), py(0)]} to={[px(100), py(0)]} head="none" tone="faint" width="hair" draw={false} />
        <Arrow from={[px(0), py(0)]} to={[px(0), py(110)]} head="none" tone="faint" width="hair" draw={false} />
        <Label x={px(50)} y={py(0) + 30} size="xs" tone="faint">spend in the 4 weeks BEFORE the test ($)</Label>
        <Label x={px(0) - 12} y={py(110) - 22} anchor="start" size="xs" tone="faint">{adjusting ? 'spend during the test, adjusted ($)' : 'spend during the test ($)'}</Label>
      </Place>
      <Sweep values={adjusting ? [0, 1] : [0]} duration={2.6} delay={0.8}>
        {(v) => (
          <Place show={scatter}>
            {c.at(2) && <Arrow from={[px(15), py(MY + THETA * (1 - v) * (15 - MX))]} to={[px(95), py(MY + THETA * (1 - v) * (95 - MX))]} head="none" tone="warning" width="bold" draw={false} />}
            {PTS.map(([x, y], i) => (
              <Box key={i} x={px(x)} y={py(y - v * THETA * (x - MX))} w={16} h={16} radius={8} fill="solid" tone="info" strokeWidth="hair" />
            ))}
          </Place>
        )}
      </Sweep>
      <Label x={px(98)} y={py(MY + THETA * (98 - MX)) - 24} anchor="end" size="sm" tone="warning" show={c.during(2, 2)} delay={0.4}>prediction from past spend</Label>
      <Label x={330} y={640} size="sm" tone="success" show={c.during(3, 5)} delay={3.2}>
        adjusted = during − 0.80 × (before − its average)
      </Label>
      <Label x={330} y={680} size="sm" tone="success" show={c.during(3, 5)} delay={3.4}>
        spread of the dots: $20 → $14
      </Label>
      <Label x={330} y={640} size="sm" tone="muted" show={c.during(1, 1)} delay={0.6}>
        big spenders before stay big spenders during
      </Label>

      <Label x={320} y={330} size="md" wrap={460} show={s === 0}>Spend per user varies a lot from person to person</Label>
      <Label x={320} y={440} size="sm" tone="muted" wrap={460} show={s === 0} delay={0.4}>That spread between people is noise that hides the feature's effect.</Label>

      {/* the result panel */}
      <Place show={panel}>
        <Label x={cx(1)} y={170} size="sm" tone="muted">lift in spend per user, 95% CI</Label>
        <Arrow from={[cx(0), 210]} to={[cx(0), 520]} head="none" dashed tone="faint" width="hair" draw={false} />
        <Label x={cx(0)} y={540} size="xs" mono tone="faint">0</Label>
      </Place>
      <Interval y={300} ci={RAW} tone="muted" label="raw" show={panel} />
      <Interval y={430} ci={CUPED} tone="success" label="CUPED" show={c.during(5, 6)} />
      <Label x={cx(1)} y={590} size="sm" tone="danger" show={c.during(0, 0)} wrap={330} delay={0.8}>crosses 0: can't tell</Label>
      <Label x={cx(1)} y={590} size="sm" tone="success" show={c.during(5, 6)} wrap={330} delay={0.8}>width 2.8 → 2.0: excludes 0</Label>
      <Box x={cx(1) - 10} y={670} w={370} h={84} tone="success" fill="soft" label="variance × (1 − 0.7²) ≈ 0.51" sub="about half the users needed" labelSize="sm" show={c.during(6, 6)} glow />

      {/* the rule */}
      {s === 7 &&
        [['Use data from BEFORE the test starts', 'the change cannot affect it, so the estimate stays unbiased', 'success'], ['Best covariate: the same metric, earlier', 'higher correlation → more variance removed', 'warning'], ['No history (new users)?', 'nothing to subtract: no gain for them', 'ink']].map(([a, b, t], i) => (
          <Box key={a} x={500} y={240 + i * 140} w={840} h={110} tone={t as 'ink'} fill="soft" label={a} sub={b} labelSize="sm" delay={i * 0.25} />
        ))}

      <Box x={500} y={400} w={840} h={220} tone="accent" fill="soft" show={c.at(8)} />
      <Label x={500} y={355} size="md" weight={650} wrap={760} show={c.at(8)}>
        Subtract what pre-test data predicts; keep the effect
      </Label>
      <Label x={500} y={440} size="sm" tone="muted" wrap={760} show={c.at(8)} delay={0.2}>
        Variance falls by the squared correlation, so intervals narrow and fewer users are needed.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Subtract what you could predict',
  steps: [
    { caption: 'A test measures **spend per user**. Spend varies hugely between people, so the metric is noisy. The new feature lifts spend by +$1.25, but the 95% confidence interval, −$0.15 to +$2.65, crosses zero. We can\'t tell. (Simulated, 2,000 users per group.)', duration: 13000 },
    { caption: 'Plot each user: spend in the 4 weeks **before** the test across, spend **during** the test up. Big spenders before are big spenders during. Their **correlation** (how tightly the two move together, from −1 to 1) is 0.7.', duration: 11500 },
    { caption: 'So much of each user\'s spend is **predictable** from their past: the line predicts "during" from "before" with slope 0.80. That predictable part has nothing to do with the feature. It is just who the user is.', duration: 11000 },
    { caption: '**CUPED** (Controlled-experiment Using Pre-Experiment Data) subtracts it: adjusted = during − 0.80 × (before − average before). The dots slide onto a flat band; their spread drops from about $20 to $14.', duration: 13000 },
    {
      caption: 'Does the adjustment change the lift? No. "Before" spend was measured before the test, so the feature could not affect it, and random assignment gives both groups the same average "before". The subtraction removes noise, not the effect: the lift estimate is +$1.42.',
      checkpoint: {
        prompt: 'We subtract 0.80 × (spend before − its average) from every user. Does that bias the estimated lift?',
        options: ['Yes, it shrinks the lift', 'No: pre-test spend is unaffected by the feature and balanced by randomization, so only noise is removed', 'Yes, it inflates the lift'],
        answer: 1,
        explanation: 'The covariate is fixed before treatment starts, and randomization equalises its average across groups, so the adjustment leaves the expected lift unchanged while removing predictable variation.',
      },
      duration: 14500,
    },
    { caption: 'With the noise gone, the 95% interval narrows from 2.8 to 2.0 dollars wide: **+$0.42 to +$2.41**. It excludes zero. Same users, same test, now a clear answer.', duration: 10500 },
    { caption: 'How much it helps depends on the correlation ρ between before and during: variance is multiplied by 1 − ρ². With ρ = 0.7 that is about 0.51, so the test needs only about **half the users** for the same power.', duration: 12000 },
    { caption: 'The rule: the covariate must come from **before** the test starts, so the change cannot touch it. The best one is usually the same metric from an earlier period. Users with no history get no benefit.', duration: 11000 },
    { caption: 'Interview answer: CUPED adjusts each user\'s metric by subtracting what their pre-experiment data predicts. Because that data is unaffected by the treatment, the lift stays unbiased while variance falls by the squared correlation: narrower intervals, fewer users.', duration: 12000 },
  ],
  Scene,
});
